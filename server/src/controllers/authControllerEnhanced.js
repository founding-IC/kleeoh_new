import { User, Organization } from '../models/index.js';
import { createLogger } from '../utils/logger.js';
import { getClientInfo, getLocationFromIP, analyzeSecurityRisk, generateDeviceFingerprint } from '../utils/clientAnalytics.js';
import { validationResult } from 'express-validator';
import {
  createErrorResponse,
  createValidationErrorResponse,
  createSecurityErrorResponse,
  AUTH_ERROR_CODES
} from '../utils/errorCodes.js';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

const logger = createLogger('auth-controller-enhanced');

/**
 * User registration with comprehensive validation and error handling
 */
export const register = async (req, res) => {
  const startTime = Date.now();
  const requestId = req.headers['x-request-id'] || generateRequestId();

  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const { statusCode, response } = createValidationErrorResponse(errors.array(), {
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });
      return res.status(statusCode).json(response);
    }

    const {
      username,
      email,
      password,
      first_name,
      last_name,
      mobile_primary,
      org_code,
      role = 'user'
    } = req.body;

    // Collect client analytics
    const clientInfo = getClientInfo(req);
    const location = await getLocationFromIP(clientInfo.ip_address);
    const securityAnalysis = analyzeSecurityRisk(clientInfo, location);
    const deviceFingerprint = generateDeviceFingerprint(clientInfo);

    // Log registration attempt
    logger.auth('registration_attempt_start', true, {
      request_id: requestId,
      username,
      email,
      org_code,
      client_info: clientInfo,
      location,
      security_analysis: securityAnalysis,
      device_fingerprint: deviceFingerprint
    });

    // Security check: Block high-risk registrations
    if (securityAnalysis.risk_level === 'high') {
      logger.security('high_risk_registration_blocked', 'high', {
        request_id: requestId,
        username,
        email,
        risk_score: securityAnalysis.risk_score,
        risks: securityAnalysis.risks,
        client_info: clientInfo,
        location
      });

      const { statusCode, response } = createSecurityErrorResponse('SUSPICIOUS_ACTIVITY', {
        riskLevel: securityAnalysis.risk_level,
        deviceFingerprint,
        ipAddress: clientInfo.ip_address,
        userAgent: clientInfo.user_agent,
        location,
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });

      return res.status(statusCode).json(response);
    }

    // Check if organization exists and is active
    const orgStartTime = Date.now();
    const organization = await Organization.findOne({
      where: { org_code, status: 'active' }
    });
    const orgLookupTime = Date.now() - orgStartTime;

    if (!organization) {
      logger.security('registration_org_not_found', 'medium', {
        request_id: requestId,
        org_code,
        username,
        email,
        client_info: clientInfo
      });

      const { statusCode, response } = createErrorResponse('ORGANIZATION_NOT_FOUND', {
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });

      return res.status(statusCode).json(response);
    }

    // Check if organization is inactive
    if (organization.status !== 'active') {
      const { statusCode, response } = createErrorResponse('ORGANIZATION_INACTIVE', {
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });

      return res.status(statusCode).json(response);
    }

    // Check if username already exists
    const usernameCheckStart = Date.now();
    const existingUserByUsername = await User.findOne({
      where: { username }
    });
    const usernameCheckTime = Date.now() - usernameCheckStart;

    if (existingUserByUsername) {
      logger.security('registration_username_taken', 'low', {
        request_id: requestId,
        username,
        client_info: clientInfo
      });

      const { statusCode, response } = createErrorResponse('USERNAME_TAKEN', {
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });

      return res.status(statusCode).json(response);
    }

    // Check if email already exists
    const emailCheckStart = Date.now();
    const existingUserByEmail = await User.findOne({
      where: { email }
    });
    const emailCheckTime = Date.now() - emailCheckStart;

    if (existingUserByEmail) {
      logger.security('registration_email_taken', 'low', {
        request_id: requestId,
        email,
        client_info: clientInfo
      });

      const { statusCode, response } = createErrorResponse('EMAIL_TAKEN', {
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });

      return res.status(statusCode).json(response);
    }

    // Check subscription limits
    const userCountStart = Date.now();
    const currentUserCount = await User.count({
      where: { org_id: organization.id, status: 'active' }
    });
    const userCountTime = Date.now() - userCountStart;

    if (currentUserCount >= organization.usage_limits.users) {
      const { statusCode, response } = createErrorResponse('SUBSCRIPTION_LIMIT_EXCEEDED', {
        timing_ms: Date.now() - startTime,
        request_id: requestId,
        currentUsers: currentUserCount,
        limit: organization.usage_limits.users
      });

      return res.status(statusCode).json(response);
    }

    // Create user
    const userCreateStart = Date.now();
    const user = await User.create({
      org_id: organization.id,
      username,
      email,
      password_hash: password, // Will be hashed by model hook
      first_name,
      last_name,
      mobile_primary,
      role,
      status: 'active',
      device_info: clientInfo
    });
    const userCreateTime = Date.now() - userCreateStart;

    // Generate JWT tokens
    const tokenStartTime = Date.now();
    const tokenData = user.generateJWT();
    const tokenTime = Date.now() - tokenStartTime;

    const totalTime = Date.now() - startTime;

    // Registration analytics
    const registrationAnalytics = {
      request_id: requestId,
      event_type: 'registration_success',
      user_id: user.id,
      org_id: organization.id,
      timing: {
        total_ms: totalTime,
        org_lookup_ms: orgLookupTime,
        username_check_ms: usernameCheckTime,
        email_check_ms: emailCheckTime,
        user_count_check_ms: userCountTime,
        user_create_ms: userCreateTime,
        token_generation_ms: tokenTime
      },
      security: {
        device_fingerprint: deviceFingerprint,
        risk_level: securityAnalysis.risk_level,
        risk_score: securityAnalysis.risk_score
      },
      client_info: clientInfo,
      location,
      subscription_tier: organization.subscription_tier,
      timestamp: new Date().toISOString()
    };

    logger.auth('registration_success', true, registrationAnalytics);

    // Response
    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      user: user.getProfileData(),
      organization: {
        id: organization.id,
        org_code: organization.org_code,
        org_name: organization.org_name,
        subscription_tier: organization.subscription_tier
      },
      tokens: {
        access_token: tokenData.access_token,
        refresh_token: tokenData.refresh_token,
        token_type: tokenData.token_type,
        expires_in: tokenData.expires_in
      },
      analytics: {
        device_fingerprint: deviceFingerprint,
        location: {
          country: location.country,
          city: location.city
        },
        performance: {
          response_time_ms: totalTime,
          category: totalTime < 500 ? 'fast' : totalTime < 1000 ? 'moderate' : 'slow'
        }
      },
      timing_ms: totalTime,
      request_id: requestId
    });

  } catch (error) {
    const totalTime = Date.now() - startTime;

    logger.error('Registration error', {
      request_id: requestId,
      error: error.message,
      stack: error.stack,
      timing_ms: totalTime,
      username: req.body.username,
      email: req.body.email
    });

    // Handle specific database errors
    if (error.name === 'SequelizeUniqueConstraintError') {
      const field = error.errors[0]?.path;
      if (field === 'username') {
        const { statusCode, response } = createErrorResponse('USERNAME_TAKEN', {
          timing_ms: totalTime,
          request_id: requestId
        });
        return res.status(statusCode).json(response);
      } else if (field === 'email') {
        const { statusCode, response } = createErrorResponse('EMAIL_TAKEN', {
          timing_ms: totalTime,
          request_id: requestId
        });
        return res.status(statusCode).json(response);
      }
    }

    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const validationErrors = error.errors.map(err => ({
        field: err.path,
        message: err.message,
        value: err.value
      }));

      const { statusCode, response } = createValidationErrorResponse(validationErrors, {
        timing_ms: totalTime,
        request_id: requestId
      });

      return res.status(statusCode).json(response);
    }

    // Generic error response
    const { statusCode, response } = createErrorResponse('INTERNAL_SERVER_ERROR', {
      timing_ms: totalTime,
      request_id: requestId
    });

    return res.status(statusCode).json(response);
  }
};

/**
 * Enhanced user login with comprehensive error handling
 */
export const login = async (req, res) => {
  const startTime = Date.now();
  const requestId = req.headers['x-request-id'] || generateRequestId();

  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const { statusCode, response } = createValidationErrorResponse(errors.array(), {
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });
      return res.status(statusCode).json(response);
    }

    const { username, password, remember_me = false } = req.body;

    // Collect client analytics
    const clientInfo = getClientInfo(req);
    const location = await getLocationFromIP(clientInfo.ip_address);
    const securityAnalysis = analyzeSecurityRisk(clientInfo, location);
    const deviceFingerprint = generateDeviceFingerprint(clientInfo);

    // Log login attempt start
    logger.auth('login_attempt_start', true, {
      request_id: requestId,
      username,
      client_info: clientInfo,
      location,
      security_analysis: securityAnalysis,
      device_fingerprint: deviceFingerprint
    });

    // Security check: Block high-risk requests
    if (securityAnalysis.risk_level === 'high') {
      logger.security('high_risk_login_blocked', 'high', {
        request_id: requestId,
        username,
        risk_score: securityAnalysis.risk_score,
        risks: securityAnalysis.risks,
        client_info: clientInfo,
        location
      });

      const { statusCode, response } = createSecurityErrorResponse('SUSPICIOUS_ACTIVITY', {
        riskLevel: securityAnalysis.risk_level,
        deviceFingerprint,
        ipAddress: clientInfo.ip_address,
        userAgent: clientInfo.user_agent,
        location,
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });

      return res.status(statusCode).json(response);
    }

    // Attempt authentication with comprehensive timing
    const authStartTime = Date.now();
    let user, authResult;

    try {
      const result = await User.findByCredentials(username, password, {
        ip_address: clientInfo.ip_address,
        user_agent: clientInfo.user_agent,
        location,
        device_fingerprint: deviceFingerprint,
        request_id: requestId
      });
      user = result.user;
      authResult = result.authResult;
    } catch (authError) {
      const authTime = Date.now() - authStartTime;

      // Handle specific authentication errors
      if (authError.message === 'Invalid credentials') {
        logger.security('login_invalid_credentials', 'medium', {
          request_id: requestId,
          username,
          client_info: clientInfo,
          timing_ms: authTime
        });

        const { statusCode, response } = createErrorResponse('INVALID_CREDENTIALS', {
          timing_ms: Date.now() - startTime,
          request_id: requestId
        });

        return res.status(statusCode).json(response);
      }

      if (authError.message === 'Account is temporarily locked') {
        logger.security('login_account_locked', 'high', {
          request_id: requestId,
          username,
          client_info: clientInfo,
          timing_ms: authTime
        });

        const { statusCode, response } = createErrorResponse('ACCOUNT_LOCKED', {
          timing_ms: Date.now() - startTime,
          request_id: requestId
        });

        return res.status(statusCode).json(response);
      }

      // Generic authentication error
      const { statusCode, response } = createErrorResponse('INVALID_CREDENTIALS', {
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });

      return res.status(statusCode).json(response);
    }

    const authTime = Date.now() - authStartTime;

    // Check if user account is active
    if (user.status !== 'active') {
      let errorCode = 'ACCOUNT_INACTIVE';
      if (user.status === 'suspended') {
        errorCode = 'ACCOUNT_SUSPENDED';
      }

      logger.security('login_account_inactive', 'medium', {
        request_id: requestId,
        user_id: user.id,
        status: user.status,
        client_info: clientInfo
      });

      const { statusCode, response } = createErrorResponse(errorCode, {
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });

      return res.status(statusCode).json(response);
    }

    // Generate JWT tokens
    const tokenStartTime = Date.now();
    const tokenData = user.generateJWT();
    const tokenTime = Date.now() - tokenStartTime;

    // Update user's last activity and device info
    await user.update({
      last_login: new Date(),
      device_info: clientInfo,
      login_attempts: 0 // Reset failed attempts on successful login
    });

    // Prepare user profile data
    const userProfile = user.getProfileData();
    const orgData = user.Organization ? {
      id: user.Organization.id,
      org_code: user.Organization.org_code,
      org_name: user.Organization.org_name,
      subscription_tier: user.Organization.subscription_tier,
      feature_flags: user.Organization.feature_flags
    } : null;

    const totalTime = Date.now() - startTime;

    // Comprehensive login analytics
    const loginAnalytics = {
      request_id: requestId,
      event_type: 'login_success',
      user_id: user.id,
      org_id: user.org_id,
      timing: {
        total_ms: totalTime,
        auth_ms: authTime,
        token_generation_ms: tokenTime,
        ...authResult.timing
      },
      security: {
        device_fingerprint: deviceFingerprint,
        risk_level: securityAnalysis.risk_level,
        risk_score: securityAnalysis.risk_score,
        security_events: authResult.security_events
      },
      client_info: clientInfo,
      location,
      subscription_tier: user.Organization?.subscription_tier,
      user_role: user.role,
      is_mobile_login: clientInfo.is_mobile,
      remember_me,
      timestamp: new Date().toISOString()
    };

    logger.auth('login_success', true, loginAnalytics);

    // Response with comprehensive data
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      tokens: {
        access_token: tokenData.access_token,
        refresh_token: tokenData.refresh_token,
        token_type: tokenData.token_type,
        expires_in: tokenData.expires_in
      },
      user: userProfile,
      organization: orgData,
      session: {
        session_id: tokenData.session_id,
        expires_at: new Date(Date.now() + (remember_me ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000)),
        security_level: securityAnalysis.risk_level
      },
      analytics: {
        device_fingerprint: deviceFingerprint,
        location: {
          country: location.country,
          city: location.city
        },
        performance: {
          response_time_ms: totalTime,
          category: totalTime < 500 ? 'fast' : totalTime < 1000 ? 'moderate' : 'slow'
        }
      },
      timing_ms: totalTime,
      request_id: requestId
    });

  } catch (error) {
    const totalTime = Date.now() - startTime;

    logger.error('Login error', {
      request_id: requestId,
      error: error.message,
      stack: error.stack,
      timing_ms: totalTime,
      username: req.body.username
    });

    // Handle database errors
    if (error.name === 'SequelizeConnectionError') {
      const { statusCode, response } = createErrorResponse('DATABASE_ERROR', {
        timing_ms: totalTime,
        request_id: requestId
      });

      return res.status(statusCode).json(response);
    }

    // Generic error response
    const { statusCode, response } = createErrorResponse('INTERNAL_SERVER_ERROR', {
      timing_ms: totalTime,
      request_id: requestId
    });

    return res.status(statusCode).json(response);
  }
};

/**
 * Enhanced token refresh with comprehensive error handling
 */
export const refreshToken = async (req, res) => {
  const startTime = Date.now();
  const requestId = req.headers['x-request-id'] || generateRequestId();

  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      const { statusCode, response } = createErrorResponse('TOKEN_INVALID', {
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });

      return res.status(statusCode).json(response);
    }

    // Verify refresh token
    const tokenVerificationStart = Date.now();
    let decoded;

    try {
      decoded = jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET);
    } catch (jwtError) {
      logger.security('invalid_refresh_token', 'medium', {
        request_id: requestId,
        error: jwtError.message,
        ip_address: req.ip
      });

      const { statusCode, response } = createErrorResponse('REFRESH_TOKEN_INVALID', {
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });

      return res.status(statusCode).json(response);
    }

    const tokenVerificationTime = Date.now() - tokenVerificationStart;

    // Check if token is expired
    if (decoded.exp && decoded.exp < Date.now() / 1000) {
      const { statusCode, response } = createErrorResponse('REFRESH_TOKEN_EXPIRED', {
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });

      return res.status(statusCode).json(response);
    }

    // Fetch user with organization
    const userFetchStart = Date.now();
    const user = await User.findByPk(decoded.user_id, {
      include: ['Organization']
    });

    if (!user) {
      const { statusCode, response } = createErrorResponse('TOKEN_INVALID', {
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });

      return res.status(statusCode).json(response);
    }

    if (user.status !== 'active') {
      let errorCode = 'ACCOUNT_INACTIVE';
      if (user.status === 'suspended') {
        errorCode = 'ACCOUNT_SUSPENDED';
      }

      const { statusCode, response } = createErrorResponse(errorCode, {
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });

      return res.status(statusCode).json(response);
    }

    const userFetchTime = Date.now() - userFetchStart;

    // Generate new access token
    const tokenGenStart = Date.now();
    const newTokenData = user.generateJWT();
    const tokenGenTime = Date.now() - tokenGenStart;

    const totalTime = Date.now() - startTime;

    // Log token refresh analytics
    logger.auth('token_refresh_success', true, {
      request_id: requestId,
      user_id: user.id,
      org_id: user.org_id,
      session_id: decoded.session_id,
      timing: {
        total_ms: totalTime,
        token_verification_ms: tokenVerificationTime,
        user_fetch_ms: userFetchTime,
        token_generation_ms: tokenGenTime
      }
    });

    return res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      tokens: {
        access_token: newTokenData.access_token,
        token_type: newTokenData.token_type,
        expires_in: newTokenData.expires_in
      },
      timing_ms: totalTime,
      request_id: requestId
    });

  } catch (error) {
    const totalTime = Date.now() - startTime;

    logger.error('Token refresh error', {
      request_id: requestId,
      error: error.message,
      timing_ms: totalTime
    });

    const { statusCode, response } = createErrorResponse('INTERNAL_SERVER_ERROR', {
      timing_ms: totalTime,
      request_id: requestId
    });

    return res.status(statusCode).json(response);
  }
};

// Helper functions
const generateRequestId = () => {
  return `req_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
};

export default {
  register,
  login,
  refreshToken
};
