import { User, Organization } from '../models/index.js';
import { createLogger } from '../utils/logger.js';
import { getClientInfo, getLocationFromIP, analyzeSecurityRisk, generateDeviceFingerprint } from '../utils/clientAnalytics.js';
import { validationResult } from 'express-validator';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const logger = createLogger('auth-controller');

/**
 * Enterprise-grade authentication controller with comprehensive analytics
 */

/**
 * User login with advanced security and analytics
 */
export const login = async (req, res) => {
  const startTime = Date.now();
  const requestId = req.headers['x-request-id'] || generateRequestId();

  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, {
        error: 'Validation failed',
        details: errors.array(),
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });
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

      return sendResponse(res, 403, {
        error: 'Login blocked due to security concerns',
        risk_level: securityAnalysis.risk_level,
        contact_support: true,
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });
    }

    // Attempt authentication with comprehensive timing
    const authStartTime = Date.now();
    const { user, authResult } = await User.findByCredentials(username, password, {
      ip_address: clientInfo.ip_address,
      user_agent: clientInfo.user_agent,
      location,
      device_fingerprint: deviceFingerprint,
      request_id: requestId
    });

    const authTime = Date.now() - authStartTime;

    // Generate JWT tokens
    const tokenStartTime = Date.now();
    const tokenData = user.generateJWT();
    const tokenTime = Date.now() - tokenStartTime;

    // Store session information for analytics
    const sessionData = {
      user_id: user.id,
      org_id: user.org_id,
      session_id: tokenData.session_id,
      device_fingerprint: deviceFingerprint,
      ip_address: clientInfo.ip_address,
      user_agent: clientInfo.user_agent,
      location,
      login_time: new Date(),
      expires_at: new Date(Date.now() + (remember_me ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000)), // 30 days or 1 day
      security_level: securityAnalysis.risk_level,
      client_info: clientInfo
    };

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
      feature_flags: user.Organization.feature_flags,
      subscription_details: user.Organization.getSubscriptionDetails()
    } : null;

    const totalTime = Date.now() - startTime;

    // Comprehensive login analytics
    const loginAnalytics = {
      request_id: requestId,
      event_type: 'login_success',
      user_id: user.id,
      org_id: user.org_id,
      session_id: tokenData.session_id,

      // Timing Analytics
      timing: {
        total_ms: totalTime,
        auth_ms: authTime,
        token_generation_ms: tokenTime,
        ...authResult.timing
      },

      // Security Analytics
      security: {
        device_fingerprint: deviceFingerprint,
        risk_level: securityAnalysis.risk_level,
        risk_score: securityAnalysis.risk_score,
        security_events: securityAnalysis.risks
      },

      // Client Analytics
      client_info: clientInfo,
      location,

      // Business Analytics
      subscription_tier: user.Organization?.subscription_tier,
      user_role: user.role,
      is_mobile_login: clientInfo.is_mobile,
      remember_me,

      timestamp: new Date().toISOString()
    };

    logger.auth('login_success', true, loginAnalytics);

    // Performance monitoring
    logger.performance('user_login', totalTime, {
      auth_time_ms: authTime,
      token_time_ms: tokenTime,
      user_id: user.id,
      org_id: user.org_id
    });

    // Track login for business analytics
    await trackLoginEvent(user, sessionData, loginAnalytics);

    // Response with comprehensive data
    return sendResponse(res, 200, {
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
        expires_at: sessionData.expires_at,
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

    return sendResponse(res, 500, {
      error: 'Authentication failed',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
      timing_ms: totalTime,
      request_id: requestId
    });
  }
};

/**
 * Token refresh with security validation
 */
export const refreshToken = async (req, res) => {
  const startTime = Date.now();
  const requestId = req.headers['x-request-id'] || generateRequestId();

  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return sendResponse(res, 400, {
        error: 'Refresh token required',
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });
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

      return sendResponse(res, 401, {
        error: 'Invalid refresh token',
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });
    }

    const tokenVerificationTime = Date.now() - tokenVerificationStart;

    // Fetch user with organization
    const userFetchStart = Date.now();
    const user = await User.findByPk(decoded.user_id, {
      include: ['Organization']
    });

    if (!user || user.status !== 'active') {
      return sendResponse(res, 401, {
        error: 'User not found or inactive',
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });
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

    return sendResponse(res, 200, {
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

    return sendResponse(res, 500, {
      error: 'Token refresh failed',
      timing_ms: totalTime,
      request_id: requestId
    });
  }
};

/**
 * User logout with session cleanup
 */
export const logout = async (req, res) => {
  const startTime = Date.now();
  const requestId = req.headers['x-request-id'] || generateRequestId();

  try {
    const user = req.user;
    const sessionId = req.authToken?.session_id;

    // Calculate session duration
    const sessionDuration = user.last_login ? Date.now() - new Date(user.last_login).getTime() : 0;

    // Log logout analytics
    const logoutAnalytics = {
      request_id: requestId,
      event_type: 'logout',
      user_id: user.id,
      org_id: user.org_id,
      session_id: sessionId,
      session_duration_ms: sessionDuration,
      client_info: getClientInfo(req),
      timestamp: new Date().toISOString()
    };

    logger.auth('logout_success', true, logoutAnalytics);

    // In a production system, you would:
    // 1. Invalidate the session in Redis
    // 2. Add the token to a blacklist
    // 3. Clean up any temporary data

    const totalTime = Date.now() - startTime;

    return sendResponse(res, 200, {
      message: 'Logout successful',
      session_analytics: {
        duration_ms: sessionDuration,
        duration_formatted: formatDuration(sessionDuration)
      },
      timing_ms: totalTime,
      request_id: requestId
    });

  } catch (error) {
    const totalTime = Date.now() - startTime;

    logger.error('Logout error', {
      request_id: requestId,
      error: error.message,
      timing_ms: totalTime
    });

    return sendResponse(res, 500, {
      error: 'Logout failed',
      timing_ms: totalTime,
      request_id: requestId
    });
  }
};

/**
 * Get current user profile with analytics
 */
export const getCurrentUser = async (req, res) => {
  const startTime = Date.now();
  const requestId = req.headers['x-request-id'] || generateRequestId();

  try {
    const user = req.user;
    const organization = req.organization;

    // Get user analytics
    const analyticsStart = Date.now();
    const userAnalytics = await user.getUserAnalytics();
    const analyticsTime = Date.now() - analyticsStart;

    // Get organization subscription details
    const subscriptionDetails = organization.getSubscriptionDetails();
    const usageAnalytics = await organization.getUsageAnalytics();

    const totalTime = Date.now() - startTime;

    logger.performance('get_current_user', totalTime, {
      analytics_time_ms: analyticsTime,
      user_id: user.id,
      org_id: organization.id
    });

    return sendResponse(res, 200, {
      user: user.getProfileData(),
      organization: {
        id: organization.id,
        org_code: organization.org_code,
        org_name: organization.org_name,
        subscription_tier: organization.subscription_tier,
        subscription_details: subscriptionDetails,
        usage_analytics: usageAnalytics
      },
      analytics: userAnalytics,
      timing_ms: totalTime,
      request_id: requestId
    });

  } catch (error) {
    const totalTime = Date.now() - startTime;

    logger.error('Get current user error', {
      request_id: requestId,
      error: error.message,
      timing_ms: totalTime
    });

    return sendResponse(res, 500, {
      error: 'Failed to get user profile',
      timing_ms: totalTime,
      request_id: requestId
    });
  }
};

/**
 * Password change with security validation
 */
export const changePassword = async (req, res) => {
  const startTime = Date.now();
  const requestId = req.headers['x-request-id'] || generateRequestId();

  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendResponse(res, 400, {
        error: 'Validation failed',
        details: errors.array(),
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });
    }

    const { current_password, new_password } = req.body;
    const user = req.user;

    // Verify current password
    const passwordValidationStart = Date.now();
    const isCurrentPasswordValid = await user.validatePassword(current_password);
    const passwordValidationTime = Date.now() - passwordValidationStart;

    if (!isCurrentPasswordValid) {
      logger.security('password_change_invalid_current', 'medium', {
        request_id: requestId,
        user_id: user.id,
        timing_ms: passwordValidationTime
      });

      return sendResponse(res, 400, {
        error: 'Current password is incorrect',
        timing_ms: Date.now() - startTime,
        request_id: requestId
      });
    }

    // Update password
    const passwordUpdateStart = Date.now();
    await user.update({
      password_hash: new_password, // Will be hashed by the model hook
      password_changed_at: new Date()
    });
    const passwordUpdateTime = Date.now() - passwordUpdateStart;

    const totalTime = Date.now() - startTime;

    // Log security event
    logger.security('password_changed', 'low', {
      request_id: requestId,
      user_id: user.id,
      org_id: user.org_id,
      timing: {
        total_ms: totalTime,
        validation_ms: passwordValidationTime,
        update_ms: passwordUpdateTime
      }
    });

    return sendResponse(res, 200, {
      message: 'Password changed successfully',
      timing_ms: totalTime,
      request_id: requestId
    });

  } catch (error) {
    const totalTime = Date.now() - startTime;

    logger.error('Password change error', {
      request_id: requestId,
      user_id: req.user?.id,
      error: error.message,
      timing_ms: totalTime
    });

    return sendResponse(res, 500, {
      error: 'Password change failed',
      timing_ms: totalTime,
      request_id: requestId
    });
  }
};

// Helper functions

/**
 * Send standardized response with analytics
 */
const sendResponse = (res, statusCode, data) => {
  const responseData = {
    success: statusCode < 400,
    status_code: statusCode,
    timestamp: new Date().toISOString(),
    ...data
  };

  return res.status(statusCode).json(responseData);
};

/**
 * Generate unique request ID
 */
const generateRequestId = () => {
  return `req_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
};

/**
 * Format duration in human-readable format
 */
const formatDuration = ms => {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  }
  return `${seconds}s`;
};

/**
 * Track login event for business analytics
 */
const trackLoginEvent = async (user, sessionData, analytics) => {
  // This would integrate with a proper analytics service
  // For now, we'll log it for demonstration

  const loginEvent = {
    event_type: 'user_login',
    user_id: user.id,
    org_id: user.org_id,
    subscription_tier: user.Organization?.subscription_tier,
    user_role: user.role,

    // Session data
    session_id: sessionData.session_id,
    device_type: sessionData.client_info.device_type,
    browser: sessionData.client_info.browser,
    location: sessionData.location,

    // Performance metrics
    login_time_ms: analytics.timing.total_ms,

    // Business metrics
    is_repeat_user: user.last_login !== null,
    days_since_last_login: user.last_login ?
      Math.floor((Date.now() - new Date(user.last_login).getTime()) / (1000 * 60 * 60 * 24)) : null,

    timestamp: new Date().toISOString()
  };

  logger.info('Login event tracked', { analytics_event: loginEvent });
};

export default {
  login,
  refreshToken,
  logout,
  getCurrentUser,
  changePassword
};
