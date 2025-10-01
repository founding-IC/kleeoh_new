/**
 * ENTERPRISE FEATURE FLAG MIDDLEWARE
 *
 * Comprehensive feature flag system with subscription-based access control,
 * usage tracking, and dynamic feature enablement for the medical platform.
 */

import { createLogger } from '../utils/logger.js';

const logger = createLogger('feature-flags');

// Feature flag definitions (in production, this would come from database)
const FEATURE_FLAGS = {
  // Core platform features
  CORE_DASHBOARD_PAGE: {
    name: 'Core Dashboard Access',
    description: 'Access to basic dashboard functionality',
    tiers: ['starter', 'professional', 'enterprise', 'multi_location'],
    module: 'core',
    enabled: true,
    beta: false
  },
  CORE_PATIENTS_PAGE: {
    name: 'Patient Management',
    description: 'Access to patient management features',
    tiers: ['starter', 'professional', 'enterprise', 'multi_location'],
    module: 'core',
    enabled: true,
    beta: false
  },
  CORE_SETTINGS_PAGE: {
    name: 'Basic Settings',
    description: 'Access to basic system settings',
    tiers: ['starter', 'professional', 'enterprise', 'multi_location'],
    module: 'core',
    enabled: true,
    beta: false
  },

  // Patient management features
  PATIENT_PHOTO_UPLOAD: {
    name: 'Patient Photo Upload',
    description: 'Upload and manage patient photos',
    tiers: ['professional', 'enterprise', 'multi_location'],
    module: 'patients',
    enabled: true,
    beta: false
  },
  PATIENT_QR_CODE_GENERATION: {
    name: 'QR Health Records',
    description: 'Generate QR codes for mobile health access',
    tiers: ['professional', 'enterprise', 'multi_location'],
    module: 'qr',
    enabled: true,
    beta: false
  },
  PATIENT_AI_RISK_SCORE: {
    name: 'AI Risk Assessment',
    description: 'AI-powered patient risk scoring',
    tiers: ['enterprise', 'multi_location'],
    module: 'ai',
    enabled: true,
    beta: false
  },

  // HMS module features
  HMS_OPD_PAGE: {
    name: 'OPD Management',
    description: 'Outpatient department management',
    tiers: ['professional', 'enterprise', 'multi_location'],
    module: 'hms',
    enabled: true,
    beta: false
  },
  HMS_IPD_PAGE: {
    name: 'IPD Management',
    description: 'Inpatient department management',
    tiers: ['professional', 'enterprise', 'multi_location'],
    module: 'hms',
    enabled: true,
    beta: false
  },
  HMS_BILLING_PAGE: {
    name: 'HMS Billing',
    description: 'Hospital billing and invoicing',
    tiers: ['professional', 'enterprise', 'multi_location'],
    module: 'hms',
    enabled: true,
    beta: false
  },

  // Dental module features
  DENTAL_PROCEDURES_PAGE: {
    name: 'Dental Procedures',
    description: 'Dental procedure management',
    tiers: ['professional', 'enterprise', 'multi_location'],
    module: 'dental',
    enabled: true,
    beta: false
  },
  DENTAL_ORTHODONTICS_PAGE: {
    name: 'Orthodontics Management',
    description: 'Orthodontic treatment tracking',
    tiers: ['enterprise', 'multi_location'],
    module: 'dental',
    enabled: true,
    beta: false
  },

  // Pharmacy module features
  PHARMACY_INVENTORY_PAGE: {
    name: 'Pharmacy Inventory',
    description: 'Medicine inventory management',
    tiers: ['professional', 'enterprise', 'multi_location'],
    module: 'pharmacy',
    enabled: true,
    beta: false
  },
  PHARMACY_BULK_IMPORT: {
    name: 'Bulk Inventory Import',
    description: 'Bulk import of inventory data',
    tiers: ['enterprise', 'multi_location'],
    module: 'pharmacy',
    enabled: true,
    beta: false
  },

  // AI features
  AI_INSIGHTS_PAGE: {
    name: 'AI Insights Dashboard',
    description: 'AI-powered business and clinical insights',
    tiers: ['enterprise', 'multi_location'],
    module: 'ai',
    enabled: true,
    beta: false
  },
  AI_DIAGNOSTIC_SUGGESTIONS: {
    name: 'AI Diagnostic Support',
    description: 'AI-powered diagnostic suggestions',
    tiers: ['enterprise', 'multi_location'],
    module: 'ai',
    enabled: true,
    beta: true
  },
  VOICE_TO_TEXT_TRANSCRIPTION: {
    name: 'Voice Transcription',
    description: 'Voice-to-text conversion for notes',
    tiers: ['professional', 'enterprise', 'multi_location'],
    module: 'ai',
    enabled: true,
    beta: false
  },

  // OCR features
  OCR_INSURANCE_CARD_SCAN: {
    name: 'Insurance Card OCR',
    description: 'Extract data from insurance cards',
    tiers: ['professional', 'enterprise', 'multi_location'],
    module: 'ocr',
    enabled: true,
    beta: false
  },
  OCR_PRESCRIPTION_SCAN: {
    name: 'Prescription OCR',
    description: 'Extract data from prescription documents',
    tiers: ['enterprise', 'multi_location'],
    module: 'ocr',
    enabled: true,
    beta: false
  },
  OCR_AUTO_DATA_POPULATION: {
    name: 'Auto Data Population',
    description: 'Automatically populate forms from OCR data',
    tiers: ['enterprise', 'multi_location'],
    module: 'ocr',
    enabled: true,
    beta: false
  },

  // Analytics features
  ANALYTICS_ADVANCED_PAGE: {
    name: 'Advanced Analytics',
    description: 'Advanced business intelligence and reporting',
    tiers: ['enterprise', 'multi_location'],
    module: 'analytics',
    enabled: true,
    beta: false
  },
  DASHBOARD_ANALYTICS_WIDGET: {
    name: 'Analytics Widgets',
    description: 'Advanced dashboard analytics widgets',
    tiers: ['professional', 'enterprise', 'multi_location'],
    module: 'analytics',
    enabled: true,
    beta: false
  },
  CUSTOM_REPORT_BUILDER: {
    name: 'Custom Report Builder',
    description: 'Build custom reports and dashboards',
    tiers: ['enterprise', 'multi_location'],
    module: 'analytics',
    enabled: true,
    beta: false
  },

  // Billing features
  BILLING_MULTI_CURRENCY: {
    name: 'Multi-Currency Support',
    description: 'Support for multiple currencies in billing',
    tiers: ['enterprise', 'multi_location'],
    module: 'billing',
    enabled: true,
    beta: false
  },
  BILLING_BULK_OPERATIONS: {
    name: 'Bulk Billing Operations',
    description: 'Bulk billing and payment processing',
    tiers: ['professional', 'enterprise', 'multi_location'],
    module: 'billing',
    enabled: true,
    beta: false
  },

  // Telemedicine features
  TELEMEDICINE_VIDEO_CALLS: {
    name: 'Video Consultations',
    description: 'Video calling for remote consultations',
    tiers: ['enterprise', 'multi_location'],
    module: 'telemedicine',
    enabled: true,
    beta: true
  },
  TELEMEDICINE_RECORDING: {
    name: 'Session Recording',
    description: 'Record telemedicine sessions',
    tiers: ['enterprise', 'multi_location'],
    module: 'telemedicine',
    enabled: false,
    beta: true
  },

  // Administrative features
  WHITE_LABEL_BRANDING: {
    name: 'White Label Branding',
    description: 'Custom branding and white-labeling',
    tiers: ['multi_location'],
    module: 'admin',
    enabled: true,
    beta: false
  },
  API_ACCESS_ENABLED: {
    name: 'API Access',
    description: 'Full REST API access for integrations',
    tiers: ['enterprise', 'multi_location'],
    module: 'api',
    enabled: true,
    beta: false
  },
  MULTI_LOCATION_MANAGEMENT: {
    name: 'Multi-Location Management',
    description: 'Manage multiple clinic locations',
    tiers: ['multi_location'],
    module: 'admin',
    enabled: true,
    beta: false
  }
};

// Usage limits by subscription tier
const USAGE_LIMITS = {
  starter: {
    patients: 500,
    users: 2,
    api_calls_per_hour: 100,
    ocr_credits_per_month: 0,
    ai_queries_per_month: 0,
    storage_gb: 1
  },
  professional: {
    patients: 2000,
    users: 10,
    api_calls_per_hour: 1000,
    ocr_credits_per_month: 100,
    ai_queries_per_month: 0,
    storage_gb: 10
  },
  enterprise: {
    patients: -1, // unlimited
    users: -1, // unlimited
    api_calls_per_hour: 10000,
    ocr_credits_per_month: 500,
    ai_queries_per_month: 200,
    storage_gb: 100
  },
  multi_location: {
    patients: -1, // unlimited
    users: -1, // unlimited
    api_calls_per_hour: -1, // unlimited
    ocr_credits_per_month: -1, // unlimited
    ai_queries_per_month: -1, // unlimited
    storage_gb: -1 // unlimited
  }
};

// In-memory tracking (in production, use Redis)
const usageTracker = {
  apiCalls: new Map(), // orgId -> { hour: count }
  ocrUsage: new Map(), // orgId -> { month: count }
  aiUsage: new Map(), // orgId -> { month: count }
  featureUsage: new Map() // orgId -> { featureFlag: count }
};

/**
 * Feature flag middleware - checks and enforces feature access
 */
export const featureFlagMiddleware = (req, res, next) => {
  const startTime = performance.now();

  // Initialize feature flag context
  req.featureFlags = {
    enabled: [],
    disabled: [],
    limits: {},
    usage: {},
    subscription: {}
  };

  // Get organization subscription info (mock for now)
  const orgId = req.headers['x-org-id'] || req.user?.orgId || 'default';
  const subscriptionTier = getOrganizationSubscription(orgId);

  req.featureFlags.subscription = {
    tier: subscriptionTier,
    limits: USAGE_LIMITS[subscriptionTier] || USAGE_LIMITS.starter
  };

  // Check which features are enabled for this organization
  Object.entries(FEATURE_FLAGS).forEach(([flagName, flagConfig]) => {
    const isEnabled = checkFeatureAccess(flagName, flagConfig, subscriptionTier, orgId);

    if (isEnabled) {
      req.featureFlags.enabled.push(flagName);
    } else {
      req.featureFlags.disabled.push(flagName);
    }
  });

  // Track feature flag evaluation
  const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

  logger.debug('Feature flags evaluated', {
    orgId,
    subscriptionTier,
    enabledCount: req.featureFlags.enabled.length,
    disabledCount: req.featureFlags.disabled.length,
    responseTime,
    requestId: req.requestId
  });

  // Set feature flag headers
  res.setHeader('X-Feature-Flags-Count', req.featureFlags.enabled.length);
  res.setHeader('X-Subscription-Tier', subscriptionTier);

  next();
};

/**
 * Check if a specific feature is accessible
 */
function checkFeatureAccess(flagName, flagConfig, subscriptionTier, orgId) {
  // Check if feature is globally enabled
  if (!flagConfig.enabled) {
    return false;
  }

  // Check subscription tier access
  if (!flagConfig.tiers.includes(subscriptionTier)) {
    return false;
  }

  // Check usage limits (if applicable)
  if (!checkUsageLimits(flagName, flagConfig, subscriptionTier, orgId)) {
    return false;
  }

  // Check beta access (in production, this would check user beta permissions)
  if (flagConfig.beta && !hasBetaAccess(orgId)) {
    return false;
  }

  return true;
}

/**
 * Check usage limits for feature
 */
function checkUsageLimits(flagName, flagConfig, subscriptionTier, orgId) {
  const limits = USAGE_LIMITS[subscriptionTier];

  // If unlimited tier, skip checks
  if (subscriptionTier === 'multi_location') {
    return true;
  }

  // Check specific feature limits
  if (flagConfig.module === 'ocr') {
    const currentUsage = getOCRUsage(orgId);
    if (limits.ocr_credits_per_month !== -1 && currentUsage >= limits.ocr_credits_per_month) {
      logger.warn('OCR usage limit exceeded', {
        orgId,
        subscriptionTier,
        currentUsage,
        limit: limits.ocr_credits_per_month,
        flagName
      });
      return false;
    }
  }

  if (flagConfig.module === 'ai') {
    const currentUsage = getAIUsage(orgId);
    if (limits.ai_queries_per_month !== -1 && currentUsage >= limits.ai_queries_per_month) {
      logger.warn('AI usage limit exceeded', {
        orgId,
        subscriptionTier,
        currentUsage,
        limit: limits.ai_queries_per_month,
        flagName
      });
      return false;
    }
  }

  return true;
}

/**
 * Middleware to require specific feature flags
 */
export const requireFeatureFlag = (flagName) => {
  return (req, res, next) => {
    const startTime = performance.now();

    if (!req.featureFlags) {
      logger.error('Feature flags not initialized', {
        flagName,
        requestId: req.requestId,
        url: req.url
      });
      return res.status(500).json({
        success: false,
        error: 'Feature flag system not initialized',
        requestId: req.requestId
      });
    }

    const hasAccess = req.featureFlags.enabled.includes(flagName);

    if (!hasAccess) {
      const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

      logger.warn('Feature access denied', {
        flagName,
        orgId: req.headers['x-org-id'],
        subscriptionTier: req.featureFlags.subscription.tier,
        userId: req.user?.id,
        requestId: req.requestId,
        url: req.url,
        responseTime
      });

      // Track feature access attempts for analytics
      trackFeatureUsage(req.headers['x-org-id'] || 'default', flagName, false);

      return res.status(403).json({
        success: false,
        error: 'Feature not available',
        message: `This feature is not available on your current subscription plan.`,
        feature: {
          name: FEATURE_FLAGS[flagName]?.name || flagName,
          description: FEATURE_FLAGS[flagName]?.description,
          requiredTiers: FEATURE_FLAGS[flagName]?.tiers
        },
        upgrade: {
          message: 'Upgrade your subscription to access this feature',
          url: '/api/subscriptions/upgrade',
          contact: 'sales@kleeoh.com'
        },
        requestId: req.requestId,
        timestamp: new Date().toISOString()
      });
    }

    // Track successful feature usage
    trackFeatureUsage(req.headers['x-org-id'] || 'default', flagName, true);

    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;
    logger.debug('Feature access granted', {
      flagName,
      orgId: req.headers['x-org-id'],
      userId: req.user?.id,
      responseTime,
      requestId: req.requestId
    });

    next();
  };
};

/**
 * Middleware to require any of multiple feature flags
 */
export const requireAnyFeatureFlag = (flagNames) => {
  return (req, res, next) => {
    const hasAnyAccess = flagNames.some(flagName =>
      req.featureFlags?.enabled.includes(flagName)
    );

    if (!hasAnyAccess) {
      logger.warn('Multiple feature access denied', {
        flagNames,
        orgId: req.headers['x-org-id'],
        subscriptionTier: req.featureFlags?.subscription.tier,
        requestId: req.requestId
      });

      return res.status(403).json({
        success: false,
        error: 'Insufficient feature access',
        message: 'You need at least one of the required features to access this endpoint.',
        requiredFeatures: flagNames.map(flagName => ({
          name: FEATURE_FLAGS[flagName]?.name || flagName,
          description: FEATURE_FLAGS[flagName]?.description
        })),
        upgrade: {
          message: 'Upgrade your subscription to access these features',
          url: '/api/subscriptions/upgrade'
        },
        requestId: req.requestId
      });
    }

    next();
  };
};

/**
 * Get organization subscription tier (mock implementation)
 */
function getOrganizationSubscription(orgId) {
  // In production, this would query the database
  // For now, return a default based on orgId or environment
  const tier = process.env.DEFAULT_SUBSCRIPTION_TIER || 'professional';
  return tier;
}

/**
 * Check if organization has beta access
 */
function hasBetaAccess(orgId) {
  // In production, this would check database for beta program participation
  return process.env.NODE_ENV === 'development' || process.env.ENABLE_BETA === 'true';
}

/**
 * Get current OCR usage for organization
 */
function getOCRUsage(orgId) {
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
  const key = `${orgId}:${currentMonth}`;
  return usageTracker.ocrUsage.get(key) || 0;
}

/**
 * Get current AI usage for organization
 */
function getAIUsage(orgId) {
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
  const key = `${orgId}:${currentMonth}`;
  return usageTracker.aiUsage.get(key) || 0;
}

/**
 * Track feature usage for analytics
 */
function trackFeatureUsage(orgId, flagName, success) {
  const key = `${orgId}:${flagName}`;
  const currentCount = usageTracker.featureUsage.get(key) || 0;
  usageTracker.featureUsage.set(key, currentCount + 1);

  logger.feature(flagName, null, orgId, success, {
    usageCount: currentCount + 1,
    timestamp: new Date().toISOString()
  });
}

/**
 * Increment usage counters
 */
export const incrementOCRUsage = (orgId) => {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const key = `${orgId}:${currentMonth}`;
  const currentUsage = usageTracker.ocrUsage.get(key) || 0;
  usageTracker.ocrUsage.set(key, currentUsage + 1);

  logger.info('OCR usage incremented', {
    orgId,
    month: currentMonth,
    newUsage: currentUsage + 1
  });
};

export const incrementAIUsage = (orgId) => {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const key = `${orgId}:${currentMonth}`;
  const currentUsage = usageTracker.aiUsage.get(key) || 0;
  usageTracker.aiUsage.set(key, currentUsage + 1);

  logger.info('AI usage incremented', {
    orgId,
    month: currentMonth,
    newUsage: currentUsage + 1
  });
};

/**
 * Get feature flag statistics
 */
export const getFeatureFlagStats = () => {
  return {
    totalFlags: Object.keys(FEATURE_FLAGS).length,
    enabledFlags: Object.values(FEATURE_FLAGS).filter(f => f.enabled).length,
    betaFlags: Object.values(FEATURE_FLAGS).filter(f => f.beta).length,
    modules: [...new Set(Object.values(FEATURE_FLAGS).map(f => f.module))],
    subscriptionTiers: Object.keys(USAGE_LIMITS),
    usageTracking: {
      organizations: usageTracker.featureUsage.size,
      totalUsageEvents: Array.from(usageTracker.featureUsage.values()).reduce((a, b) => a + b, 0)
    },
    timestamp: new Date().toISOString()
  };
};

/**
 * Get organization's current usage and limits
 */
export const getOrganizationUsage = (orgId) => {
  const subscriptionTier = getOrganizationSubscription(orgId);
  const limits = USAGE_LIMITS[subscriptionTier];

  return {
    orgId,
    subscriptionTier,
    limits,
    currentUsage: {
      ocr: getOCRUsage(orgId),
      ai: getAIUsage(orgId),
      features: Object.fromEntries(
        Array.from(usageTracker.featureUsage.entries())
          .filter(([key]) => key.startsWith(`${orgId}:`))
          .map(([key, value]) => [key.split(':')[1], value])
      )
    },
    timestamp: new Date().toISOString()
  };
};

export default {
  featureFlagMiddleware,
  requireFeatureFlag,
  requireAnyFeatureFlag,
  incrementOCRUsage,
  incrementAIUsage,
  getFeatureFlagStats,
  getOrganizationUsage,
  FEATURE_FLAGS,
  USAGE_LIMITS
};