import express from 'express';
import { body, header } from 'express-validator';
import authController from '../controllers/authController.js';
import { authenticateToken, rateLimitWithAnalytics } from '../middleware/auth.js';
import { createLogger } from '../utils/logger.js';
import User from '../models/User.js';

const router = express.Router();
const logger = createLogger('auth-routes');

/**
 * Enterprise-grade authentication routes with comprehensive validation
 */

// Rate limiting for authentication endpoints
const authRateLimit = rateLimitWithAnalytics({
  requests: 10, // 10 requests per window
  window: 15 * 60 * 1000, // 15 minutes
  skipSuccessfulRequests: true
});

const strictRateLimit = rateLimitWithAnalytics({
  requests: 5, // 5 requests per window for sensitive operations
  window: 15 * 60 * 1000, // 15 minutes
  skipSuccessfulRequests: false
});

// Validation middleware
const loginValidation = [
  body('username')
    .notEmpty()
    .withMessage('Username is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Username must be between 3 and 100 characters')
    .matches(/^[a-zA-Z0-9._-]+$/)
    .withMessage('Username can only contain letters, numbers, dots, underscores, and hyphens'),

  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long'),

  body('remember_me')
    .optional()
    .isBoolean()
    .withMessage('Remember me must be a boolean value'),

  // Security headers validation
  header('user-agent')
    .notEmpty()
    .withMessage('User-Agent header is required')
    .isLength({ min: 10 })
    .withMessage('Invalid User-Agent header')
];

const refreshTokenValidation = [
  body('refresh_token')
    .notEmpty()
    .withMessage('Refresh token is required')
    .isJWT()
    .withMessage('Invalid refresh token format')
];

const changePasswordValidation = [
  body('current_password')
    .notEmpty()
    .withMessage('Current password is required'),

  body('new_password')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('New password must contain at least one lowercase letter, one uppercase letter, one number, and one special character'),

  body('confirm_password')
    .custom((value, { req }) => {
      if (value !== req.body.new_password) {
        throw new Error('Password confirmation does not match');
      }
      return true;
    })
];

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and return JWT tokens
 * @access  Public
 * @analytics Comprehensive login analytics with timing, security, and business metrics
 */
router.post('/login',
  authRateLimit,
  loginValidation,
  async (req, res, next) => {
    const startTime = Date.now();

    // Log login attempt for analytics
    logger.auth('login_attempt', true, {
      username: req.body.username,
      ip_address: req.ip,
      user_agent: req.get('User-Agent'),
      timestamp: new Date().toISOString()
    });

    // Add timing middleware
    req.startTime = startTime;
    next();
  },
  authController.login
);

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token using refresh token
 * @access  Public (requires valid refresh token)
 * @analytics Token refresh timing and security analytics
 */
router.post('/refresh',
  authRateLimit,
  refreshTokenValidation,
  async (req, res, next) => {
    const startTime = Date.now();

    logger.auth('token_refresh_attempt', true, {
      ip_address: req.ip,
      user_agent: req.get('User-Agent'),
      timestamp: new Date().toISOString()
    });

    req.startTime = startTime;
    next();
  },
  authController.refreshToken
);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user and invalidate session
 * @access  Private
 * @analytics Session duration and logout analytics
 */
router.post('/logout',
  authenticateToken,
  async (req, res, next) => {
    const startTime = Date.now();

    logger.auth('logout_attempt', true, {
      user_id: req.user?.id,
      org_id: req.organization?.id,
      session_id: req.authToken?.session_id,
      ip_address: req.ip,
      timestamp: new Date().toISOString()
    });

    req.startTime = startTime;
    next();
  },
  authController.logout
);

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile with analytics
 * @access  Private
 * @analytics User profile access timing and feature usage
 */
router.get('/me',
  authenticateToken,
  async (req, res, next) => {
    const startTime = Date.now();

    logger.api('GET', '/auth/me', 200, 0, {
      user_id: req.user?.id,
      org_id: req.organization?.id,
      subscription_tier: req.organization?.subscription_tier
    });

    req.startTime = startTime;
    next();
  },
  authController.getCurrentUser
);

/**
 * @route   PUT /api/auth/password
 * @desc    Change user password
 * @access  Private
 * @analytics Password change security events and timing
 */
router.put('/password',
  strictRateLimit,
  authenticateToken,
  changePasswordValidation,
  async (req, res, next) => {
    const startTime = Date.now();

    logger.security('password_change_attempt', 'medium', {
      user_id: req.user?.id,
      org_id: req.organization?.id,
      ip_address: req.ip,
      user_agent: req.get('User-Agent'),
      timestamp: new Date().toISOString()
    });

    req.startTime = startTime;
    next();
  },
  authController.changePassword
);

/**
 * @route   GET /api/auth/session
 * @desc    Get current session information with analytics
 * @access  Private
 * @analytics Session analytics and security monitoring
 */
router.get('/session',
  authenticateToken,
  async (req, res) => {
    const startTime = Date.now();

    try {
      const user = req.user;
      const organization = req.organization;
      const authToken = req.authToken;

      // Calculate session duration
      const sessionDuration = user.last_login ? Date.now() - new Date(user.last_login).getTime() : 0;

      // Get token expiry information
      const tokenExpiry = new Date(authToken.exp * 1000);
      const timeUntilExpiry = tokenExpiry.getTime() - Date.now();

      const sessionInfo = {
        session_id: authToken.session_id,
        user_id: user.id,
        org_id: organization.id,

        // Session timing
        session_start: user.last_login,
        session_duration_ms: sessionDuration,
        session_duration_formatted: formatDuration(sessionDuration),

        // Token information
        token_issued_at: new Date(authToken.iat * 1000),
        token_expires_at: tokenExpiry,
        time_until_expiry_ms: timeUntilExpiry,
        time_until_expiry_formatted: formatDuration(timeUntilExpiry),

        // Security information
        ip_address: req.ip,
        user_agent: req.get('User-Agent'),
        last_activity: new Date(),

        // Organization context
        subscription_tier: organization.subscription_tier,
        organization_status: organization.status,

        // Session health
        is_active: timeUntilExpiry > 0,
        needs_refresh: timeUntilExpiry < 5 * 60 * 1000, // Less than 5 minutes

        timestamp: new Date().toISOString()
      };

      const totalTime = Date.now() - startTime;

      logger.api('GET', '/auth/session', 200, totalTime, {
        user_id: user.id,
        org_id: organization.id,
        session_duration_ms: sessionDuration
      });

      res.json({
        success: true,
        session: sessionInfo,
        timing_ms: totalTime,
        request_id: req.requestId
      });

    } catch (error) {
      const totalTime = Date.now() - startTime;

      logger.error('Session info error', {
        error: error.message,
        user_id: req.user?.id,
        timing_ms: totalTime
      });

      res.status(500).json({
        success: false,
        error: 'Failed to get session information',
        timing_ms: totalTime,
        request_id: req.requestId
      });
    }
  }
);

/**
 * @route   GET /api/auth/analytics
 * @desc    Get authentication analytics for the organization
 * @access  Private (Admin only)
 * @analytics Comprehensive authentication metrics and insights
 */
router.get('/analytics',
  authenticateToken,
  async (req, res) => {
    const startTime = Date.now();

    try {
      // Check if user has admin privileges
      if (!['admin', 'super_admin'].includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          error: 'Admin access required',
          timing_ms: Date.now() - startTime
        });
      }

      const orgId = req.organization.id;
      const timeframe = req.query.timeframe || '30d';

      // Get user statistics
      const userStats = await User.getUserStatistics(orgId, timeframe);

      // Get login analytics (would be from actual analytics service)
      const loginAnalytics = {
        total_logins: 0, // Would be calculated from logs
        unique_users: 0,
        avg_session_duration: 0,
        failed_login_attempts: 0,
        security_incidents: 0,
        device_breakdown: {},
        location_breakdown: {},
        time_breakdown: {}
      };

      const analyticsData = {
        organization: {
          id: orgId,
          name: req.organization.org_name,
          subscription_tier: req.organization.subscription_tier
        },
        timeframe: timeframe,
        user_statistics: userStats,
        login_analytics: loginAnalytics,
        generated_at: new Date().toISOString(),
        timing_ms: Date.now() - startTime
      };

      logger.api('GET', '/auth/analytics', 200, Date.now() - startTime, {
        admin_user_id: req.user.id,
        org_id: orgId,
        timeframe
      });

      res.json({
        success: true,
        analytics: analyticsData,
        timing_ms: Date.now() - startTime,
        request_id: req.requestId
      });

    } catch (error) {
      const totalTime = Date.now() - startTime;

      logger.error('Analytics error', {
        error: error.message,
        user_id: req.user?.id,
        timing_ms: totalTime
      });

      res.status(500).json({
        success: false,
        error: 'Failed to get analytics',
        timing_ms: totalTime,
        request_id: req.requestId
      });
    }
  }
);

// Helper function for duration formatting
const formatDuration = ms => {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days}d ${hours % 24}h`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  }
  return `${seconds}s`;
};

// Error handling middleware for authentication routes
router.use((err, req, res, next) => {
  const totalTime = req.startTime ? Date.now() - req.startTime : 0;

  logger.error('Authentication route error', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    user_id: req.user?.id,
    timing_ms: totalTime
  });

  res.status(500).json({
    success: false,
    error: 'Authentication service error',
    timing_ms: totalTime,
    request_id: req.requestId
  });
});

export default router;
