/**
 * Feature Flag Middleware
 * Protects API endpoints based on subscription tiers and feature flags
 */

import featureFlagService from '../services/featureFlagService.js';

/**
 * Middleware to require a specific feature flag
 */
const requireFeatureFlag = (flagName, options = {}) => {
  return async (req, res, next) => {
    try {
      const orgId = req.user?.org_id;

      if (!orgId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Organization ID not found in request'
        });
      }

      const hasAccess = await featureFlagService.hasFeatureAccess(orgId, flagName);

      if (!hasAccess) {
        // Track attempted access to blocked feature
        await featureFlagService.trackFeatureUsage(orgId, flagName, {
          blocked: true,
          endpoint: req.originalUrl,
          method: req.method,
          ip: req.ip,
          user_agent: req.get('User-Agent')
        });

        return res.status(403).json({
          error: 'Feature not available',
          feature: flagName,
          message: options.message || `This feature requires a higher subscription tier.`,
          upgrade_url: '/billing/upgrade',
          required_tier: options.requiredTier || 'professional'
        });
      }

      // Track successful feature usage
      await featureFlagService.trackFeatureUsage(orgId, flagName, {
        endpoint: req.originalUrl,
        method: req.method,
        ip: req.ip
      });

      next();
    } catch (error) {
      console.error('Feature flag middleware error:', error);
      res.status(500).json({
        error: 'Feature flag check failed',
        message: 'Unable to verify feature access'
      });
    }
  };
};

/**
 * Middleware to require ANY of the provided feature flags
 */
const requireAnyFeatureFlag = (flagNames, options = {}) => {
  return async (req, res, next) => {
    try {
      const orgId = req.user?.org_id;

      if (!orgId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Organization ID not found in request'
        });
      }

      const hasAccess = await featureFlagService.hasAnyFeatureAccess(orgId, flagNames);

      if (!hasAccess) {
        return res.status(403).json({
          error: 'Insufficient permissions',
          required_features: flagNames,
          message: options.message || `This feature requires one of: ${flagNames.join(', ')}`,
          upgrade_url: '/billing/upgrade'
        });
      }

      next();
    } catch (error) {
      console.error('Feature flag middleware error:', error);
      res.status(500).json({
        error: 'Feature flag check failed'
      });
    }
  };
};

/**
 * Middleware to check subscription tier
 */
const requireSubscriptionTier = (minTier, options = {}) => {
  const tierHierarchy = {
    'starter': 1,
    'professional': 2,
    'enterprise': 3,
    'multi_location': 4
  };

  return async (req, res, next) => {
    try {
      const orgId = req.user?.org_id;

      if (!orgId) {
        return res.status(401).json({
          error: 'Unauthorized'
        });
      }

      const featureFlags = await featureFlagService.getOrgFeatureFlags(orgId);
      const currentTierLevel = tierHierarchy[featureFlags.tier] || 0;
      const requiredTierLevel = tierHierarchy[minTier] || 99;

      if (currentTierLevel < requiredTierLevel) {
        return res.status(403).json({
          error: 'Subscription tier insufficient',
          current_tier: featureFlags.tier,
          required_tier: minTier,
          upgrade_url: '/billing/upgrade'
        });
      }

      next();
    } catch (error) {
      console.error('Subscription tier middleware error:', error);
      res.status(500).json({
        error: 'Subscription check failed'
      });
    }
  };
};

/**
 * Middleware to inject feature flags into request
 */
const injectFeatureFlags = async (req, res, next) => {
  try {
    const orgId = req.user?.org_id;

    if (orgId) {
      req.featureFlags = await featureFlagService.getOrgFeatureFlags(orgId);
    } else {
      req.featureFlags = {
        orgId: null,
        tier: null,
        flags: {},
        limits: {}
      };
    }

    next();
  } catch (error) {
    console.error('Feature flag injection error:', error);
    req.featureFlags = {
      orgId: null,
      tier: null,
      flags: {},
      limits: {},
      error: error.message
    };
    next();
  }
};

/**
 * Middleware to check usage limits
 */
const checkUsageLimit = (limitType, options = {}) => {
  return async (req, res, next) => {
    try {
      const orgId = req.user?.org_id;

      if (!orgId) {
        return res.status(401).json({
          error: 'Unauthorized'
        });
      }

      const featureFlags = await featureFlagService.getOrgFeatureFlags(orgId);
      const limits = featureFlags.limits;

      // Check if limit exists and is not unlimited
      if (limits[limitType] && limits[limitType] !== 'unlimited') {
        // Get current usage (this would need to be implemented based on the specific limit type)
        const currentUsage = await getCurrentUsage(orgId, limitType);
        const limit = parseInt(limits[limitType]);

        if (currentUsage >= limit) {
          return res.status(429).json({
            error: 'Usage limit exceeded',
            limit_type: limitType,
            current_usage: currentUsage,
            limit: limit,
            upgrade_url: '/billing/upgrade'
          });
        }
      }

      next();
    } catch (error) {
      console.error('Usage limit check error:', error);
      res.status(500).json({
        error: 'Usage limit check failed'
      });
    }
  };
};

/**
 * Helper function to get current usage for different limit types
 */
const getCurrentUsage = async (orgId, limitType) => {
  const { query } = await import('../config/database.js');

  try {
    switch (limitType) {
      case 'patients':
        const patientResult = await query(
          'SELECT COUNT(*) as count FROM patients WHERE org_id = $1 AND status != $2',
          [orgId, 'deleted']
        );
        return parseInt(patientResult.rows[0].count);

      case 'users':
        const userResult = await query(
          'SELECT COUNT(*) as count FROM users WHERE org_id = $1 AND status = $2',
          [orgId, 'active']
        );
        return parseInt(userResult.rows[0].count);

      case 'ocr_credits':
        const ocrResult = await query(
          `SELECT COUNT(*) as count FROM feature_usage_log
           WHERE org_id = $1
           AND flag_name LIKE 'OCR_%'
           AND used_at >= DATE_TRUNC('month', CURRENT_DATE)`,
          [orgId]
        );
        return parseInt(ocrResult.rows[0].count);

      case 'ai_queries':
        const aiResult = await query(
          `SELECT COUNT(*) as count FROM feature_usage_log
           WHERE org_id = $1
           AND (flag_name LIKE 'AI_%' OR flag_name = 'VOICE_TO_TEXT_TRANSCRIPTION')
           AND used_at >= DATE_TRUNC('month', CURRENT_DATE)`,
          [orgId]
        );
        return parseInt(aiResult.rows[0].count);

      case 'locations':
        const locationResult = await query(
          'SELECT COUNT(*) as count FROM locations WHERE org_id = $1 AND status = $2',
          [orgId, 'active']
        );
        return parseInt(locationResult.rows[0].count);

      default:
        console.warn(`Unknown limit type: ${limitType}`);
        return 0;
    }
  } catch (error) {
    console.error(`Error getting current usage for ${limitType}:`, error);
    return 0;
  }
};

/**
 * Express middleware for feature flag debugging (development only)
 */
const debugFeatureFlags = (req, res, next) => {
  if (process.env.NODE_ENV === 'development' && req.query.debug_flags === 'true') {
    console.log('🚩 Feature Flags Debug:', {
      orgId: req.user?.org_id,
      featureFlags: req.featureFlags,
      endpoint: req.originalUrl,
      method: req.method
    });
  }
  next();
};

export {
  requireFeatureFlag,
  requireAnyFeatureFlag,
  requireSubscriptionTier,
  injectFeatureFlags,
  checkUsageLimit,
  debugFeatureFlags
};