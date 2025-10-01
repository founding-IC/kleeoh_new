import jwt from 'jsonwebtoken';
import { User, Organization } from '../models/index.js';
import { createLogger } from '../utils/logger.js';
import { getClientInfo, getLocationFromIP } from '../utils/clientAnalytics.js';

const logger = createLogger('auth-middleware');

/**
 * Enterprise-grade authentication middleware with comprehensive analytics
 */

/**
 * JWT Token verification with timing analytics
 */
export const authenticateToken = async (req, res, next) => {
  const startTime = Date.now();
  const requestId = req.headers['x-request-id'] || generateRequestId();

  // Add request ID for tracing
  req.requestId = requestId;

  try {
    // Extract token from Authorization header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return sendAuthError(res, 'Access token required', 401, {
        timing_ms: Date.now() - startTime,
        request_id: requestId,
        error_type: 'missing_token'
      });
    }

    // Verify JWT token
    const tokenVerificationStart = Date.now();
    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtError) {
      const errorType = jwtError.name === 'TokenExpiredError' ? 'token_expired' : 'invalid_token';

      return sendAuthError(res, 'Invalid or expired token', 401, {
        timing_ms: Date.now() - startTime,
        token_verification_ms: Date.now() - tokenVerificationStart,
        request_id: requestId,
        error_type: errorType,
        jwt_error: jwtError.message
      });
    }

    const tokenVerificationTime = Date.now() - tokenVerificationStart;

    // Fetch user with organization data
    const userFetchStart = Date.now();
    const user = await User.findByPk(decoded.user_id, {
      include: [{
        model: Organization,
        as: 'Organization',
        attributes: ['id', 'org_code', 'org_name', 'subscription_tier', 'feature_flags', 'status']
      }]
    });

    if (!user) {
      return sendAuthError(res, 'User not found', 401, {
        timing_ms: Date.now() - startTime,
        token_verification_ms: tokenVerificationTime,
        user_fetch_ms: Date.now() - userFetchStart,
        request_id: requestId,
        error_type: 'user_not_found',
        user_id: decoded.user_id
      });
    }

    const userFetchTime = Date.now() - userFetchStart;

    // Check user and organization status
    if (user.status !== 'active') {
      return sendAuthError(res, 'User account is not active', 403, {
        timing_ms: Date.now() - startTime,
        request_id: requestId,
        error_type: 'user_inactive',
        user_status: user.status
      });
    }

    if (!user.Organization || user.Organization.status !== 'active') {
      return sendAuthError(res, 'Organization is not active', 403, {
        timing_ms: Date.now() - startTime,
        request_id: requestId,
        error_type: 'organization_inactive',
        org_status: user.Organization?.status
      });
    }

    // Check if account is locked
    if (user.isAccountLocked()) {
      return sendAuthError(res, 'Account is temporarily locked', 423, {
        timing_ms: Date.now() - startTime,
        request_id: requestId,
        error_type: 'account_locked',
        locked_until: user.locked_until
      });
    }

    // Collect client analytics
    const clientInfo = getClientInfo(req);
    const location = await getLocationFromIP(clientInfo.ip_address);

    // Add user and organization data to request
    req.user = user;
    req.organization = user.Organization;
    req.authToken = decoded;
    req.clientInfo = clientInfo;
    req.location = location;

    // Log successful authentication with comprehensive analytics
    const totalTime = Date.now() - startTime;
    const authAnalytics = {
      request_id: requestId,
      user_id: user.id,
      org_id: user.org_id,
      event_type: 'authentication_success',
      timing: {
        total_ms: totalTime,
        token_verification_ms: tokenVerificationTime,
        user_fetch_ms: userFetchTime
      },
      client_info: clientInfo,
      location: location,
      endpoint: req.path,
      method: req.method,
      session_id: decoded.session_id,
      timestamp: new Date().toISOString()
    };

    logger.info('Authentication successful', authAnalytics);

    // Track API usage for analytics
    await trackAPIUsage(user.org_id, req.path, req.method, totalTime);

    next();

  } catch (error) {
    const totalTime = Date.now() - startTime;

    logger.error('Authentication error', {
      request_id: requestId,
      error: error.message,
      stack: error.stack,
      timing_ms: totalTime,
      endpoint: req.path,
      method: req.method
    });

    return sendAuthError(res, 'Authentication failed', 500, {
      timing_ms: totalTime,
      request_id: requestId,
      error_type: 'internal_error'
    });
  }
};

/**
 * Feature flag authorization middleware
 */
export const requireFeatureFlag = (flagName, options = {}) => {
  return async (req, res, next) => {
    const startTime = Date.now();
    const { fallback = 'upgrade', strict = true } = options;

    try {
      if (!req.user || !req.organization) {
        return sendAuthError(res, 'Authentication required', 401, {
          timing_ms: Date.now() - startTime,
          error_type: 'not_authenticated'
        });
      }

      // Check organization-level feature access
      const hasOrgAccess = req.organization.hasFeatureAccess(flagName);

      // Check user-level feature access
      const hasUserAccess = req.user.hasFeatureAccess(flagName);

      const hasAccess = hasOrgAccess || hasUserAccess;

      if (!hasAccess) {
        const subscription = req.organization.getSubscriptionDetails();

        // Log feature access denial for analytics
        logger.warn('Feature access denied', {
          request_id: req.requestId,
          user_id: req.user.id,
          org_id: req.organization.id,
          feature_flag: flagName,
          subscription_tier: req.organization.subscription_tier,
          endpoint: req.path,
          timing_ms: Date.now() - startTime
        });

        // Track feature access attempts for upselling analytics
        await trackFeatureAccessAttempt(req.organization.id, flagName, false);

        if (fallback === 'upgrade') {
          return res.status(403).json({
            error: 'Feature not available',
            feature: flagName,
            current_tier: subscription.name,
            upgrade_required: true,
            upgrade_url: '/billing/upgrade',
            available_in: getFeatureAvailability(flagName),
            timing_ms: Date.now() - startTime
          });
        } else {
          return sendAuthError(res, 'Access denied', 403, {
            timing_ms: Date.now() - startTime,
            error_type: 'feature_access_denied',
            feature_flag: flagName
          });
        }
      }

      // Log successful feature access
      logger.info('Feature access granted', {
        request_id: req.requestId,
        user_id: req.user.id,
        org_id: req.organization.id,
        feature_flag: flagName,
        timing_ms: Date.now() - startTime
      });

      // Track feature usage for analytics
      await trackFeatureUsage(req.organization.id, flagName, req.path);

      req.authorizedFeature = flagName;
      next();

    } catch (error) {
      logger.error('Feature authorization error', {
        request_id: req.requestId,
        feature_flag: flagName,
        error: error.message,
        timing_ms: Date.now() - startTime
      });

      return sendAuthError(res, 'Authorization failed', 500, {
        timing_ms: Date.now() - startTime,
        error_type: 'authorization_error'
      });
    }
  };
};

/**
 * Role-based authorization middleware
 */
export const requireRole = roles => {
  const roleArray = Array.isArray(roles) ? roles : [roles];

  return async (req, res, next) => {
    const startTime = Date.now();

    try {
      if (!req.user) {
        return sendAuthError(res, 'Authentication required', 401, {
          timing_ms: Date.now() - startTime,
          error_type: 'not_authenticated'
        });
      }

      if (!roleArray.includes(req.user.role)) {
        logger.warn('Role access denied', {
          request_id: req.requestId,
          user_id: req.user.id,
          user_role: req.user.role,
          required_roles: roleArray,
          endpoint: req.path,
          timing_ms: Date.now() - startTime
        });

        return sendAuthError(res, 'Insufficient permissions', 403, {
          timing_ms: Date.now() - startTime,
          error_type: 'role_access_denied',
          required_roles: roleArray,
          user_role: req.user.role
        });
      }

      logger.info('Role access granted', {
        request_id: req.requestId,
        user_id: req.user.id,
        user_role: req.user.role,
        timing_ms: Date.now() - startTime
      });

      next();

    } catch (error) {
      logger.error('Role authorization error', {
        request_id: req.requestId,
        required_roles: roleArray,
        error: error.message,
        timing_ms: Date.now() - startTime
      });

      return sendAuthError(res, 'Authorization failed', 500, {
        timing_ms: Date.now() - startTime,
        error_type: 'role_authorization_error'
      });
    }
  };
};

/**
 * Multi-tenant data isolation middleware
 */
export const enforceDataIsolation = (req, res, next) => {
  const startTime = Date.now();

  try {
    if (!req.user || !req.organization) {
      return sendAuthError(res, 'Authentication required', 401, {
        timing_ms: Date.now() - startTime,
        error_type: 'not_authenticated'
      });
    }

    // Add organization filter to all database queries
    req.orgFilter = { org_id: req.organization.id };

    // Override query methods to automatically include org filter
    req.secureQuery = (model, options = {}) => {
      return model.findAll({
        ...options,
        where: {
          ...options.where,
          org_id: req.organization.id
        }
      });
    };

    logger.debug('Data isolation enforced', {
      request_id: req.requestId,
      org_id: req.organization.id,
      timing_ms: Date.now() - startTime
    });

    next();

  } catch (error) {
    logger.error('Data isolation error', {
      request_id: req.requestId,
      error: error.message,
      timing_ms: Date.now() - startTime
    });

    return sendAuthError(res, 'Data isolation failed', 500, {
      timing_ms: Date.now() - startTime,
      error_type: 'data_isolation_error'
    });
  }
};

/**
 * Rate limiting with analytics
 */
export const rateLimitWithAnalytics = (options = {}) => {
  const { requests = 100, window = 15 * 60 * 1000, skipSuccessfulRequests = false } = options;

  return async (req, res, next) => {
    const startTime = Date.now();
    const key = `rate_limit:${req.user?.id || req.ip}:${Math.floor(Date.now() / window)}`;

    try {
      // This would integrate with Redis for distributed rate limiting
      // For now, we'll log the rate limiting attempt

      logger.info('Rate limit check', {
        request_id: req.requestId,
        user_id: req.user?.id,
        ip: req.ip,
        endpoint: req.path,
        window_ms: window,
        max_requests: requests,
        timing_ms: Date.now() - startTime
      });

      // Track API usage for rate limiting analytics
      await trackRateLimitUsage(req.user?.org_id, req.ip, req.path);

      next();

    } catch (error) {
      logger.error('Rate limiting error', {
        request_id: req.requestId,
        error: error.message,
        timing_ms: Date.now() - startTime
      });

      next(); // Continue on rate limiting errors
    }
  };
};

// Helper functions

function sendAuthError(res, message, statusCode, analytics = {}) {
  logger.warn('Authentication error', {
    message,
    status_code: statusCode,
    ...analytics
  });

  res.status(statusCode).json({
    error: message,
    timestamp: new Date().toISOString(),
    ...analytics
  });
}

function generateRequestId() {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function getFeatureAvailability(flagName) {
  // Mapping of features to subscription tiers
  const featureMapping = {
    'HMS_OPD_PAGE': ['professional', 'enterprise', 'multi_location'],
    'AI_INSIGHTS_PAGE': ['enterprise', 'multi_location'],
    'WHITE_LABEL_BRANDING': ['multi_location'],
    'VOICE_TO_TEXT_TRANSCRIPTION': ['enterprise', 'multi_location']
  };

  return featureMapping[flagName] || ['professional', 'enterprise', 'multi_location'];
}

// Analytics tracking functions (would integrate with actual analytics service)

async function trackAPIUsage(orgId, endpoint, method, responseTime) {
  // This would integrate with analytics service
  logger.info('API usage tracked', {
    org_id: orgId,
    endpoint,
    method,
    response_time_ms: responseTime,
    timestamp: new Date().toISOString()
  });
}

async function trackFeatureAccessAttempt(orgId, featureFlag, success) {
  // This would integrate with analytics service for upselling insights
  logger.info('Feature access attempt', {
    org_id: orgId,
    feature_flag: featureFlag,
    success,
    timestamp: new Date().toISOString()
  });
}

async function trackFeatureUsage(orgId, featureFlag, endpoint) {
  // This would integrate with feature usage analytics
  logger.info('Feature usage tracked', {
    org_id: orgId,
    feature_flag: featureFlag,
    endpoint,
    timestamp: new Date().toISOString()
  });
}

async function trackRateLimitUsage(orgId, ip, endpoint) {
  // This would integrate with rate limiting analytics
  logger.debug('Rate limit usage tracked', {
    org_id: orgId,
    ip,
    endpoint,
    timestamp: new Date().toISOString()
  });
}

export default {
  authenticateToken,
  requireFeatureFlag,
  requireRole,
  enforceDataIsolation,
  rateLimitWithAnalytics
};
