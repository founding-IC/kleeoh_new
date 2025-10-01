/**
 * Protected routes for testing feature flag middleware
 */

import express from 'express';
import { requireFeatureFlag, requireAnyFeatureFlag, requireSubscriptionTier, checkUsageLimit, injectFeatureFlags } from '../middleware/featureFlag.js';
const router = express.Router();

// Mock middleware to simulate authenticated user
const mockAuth = (req, res, next) => {
  req.user = {
    id: 1,
    org_id: 1,
    username: 'testuser',
    role: 'doctor'
  };
  next();
};

// Inject feature flags into all protected routes
router.use(mockAuth);
router.use(injectFeatureFlags);

// Test basic feature flag protection
router.get('/test-basic-feature',
  requireFeatureFlag('CORE_DASHBOARD_PAGE'),
  (req, res) => {
    res.json({
      success: true,
      message: 'Access granted to basic feature',
      feature_flags: req.featureFlags
    });
  }
);

// Test professional tier feature
router.get('/test-professional-feature',
  requireFeatureFlag('PATIENT_PHOTO_UPLOAD'),
  (req, res) => {
    res.json({
      success: true,
      message: 'Access granted to professional feature',
      feature: 'Patient Photo Upload'
    });
  }
);

// Test enterprise AI feature
router.get('/test-ai-feature',
  requireFeatureFlag('AI_INSIGHTS_PAGE'),
  (req, res) => {
    res.json({
      success: true,
      message: 'Access granted to AI feature',
      feature: 'AI Insights Page'
    });
  }
);

// Test any feature flag requirement
router.get('/test-any-feature',
  requireAnyFeatureFlag(['HMS_OPD_PAGE', 'DENTAL_PROCEDURES_PAGE', 'PHARMACY_INVENTORY_PAGE']),
  (req, res) => {
    res.json({
      success: true,
      message: 'Access granted - has at least one module feature',
      available_modules: ['HMS', 'Dental', 'Pharmacy']
    });
  }
);

// Test subscription tier requirement
router.get('/test-tier-requirement',
  requireSubscriptionTier('professional'),
  (req, res) => {
    res.json({
      success: true,
      message: 'Access granted to professional tier feature',
      required_tier: 'professional'
    });
  }
);

// Test usage limit checking
router.post('/test-usage-limit',
  checkUsageLimit('patients'),
  (req, res) => {
    res.json({
      success: true,
      message: 'Usage limit check passed',
      action: 'Patient creation allowed'
    });
  }
);

// Test OCR feature with usage tracking
router.post('/test-ocr',
  requireFeatureFlag('OCR_INSURANCE_CARD_SCAN'),
  checkUsageLimit('ocr_credits'),
  (req, res) => {
    res.json({
      success: true,
      message: 'OCR processing allowed',
      feature: 'Insurance Card Scan',
      credits_used: 1
    });
  }
);

// Test AI feature with multiple requirements
router.post('/test-ai-diagnostics',
  requireFeatureFlag('AI_INSIGHTS_PAGE', {
    message: 'AI diagnostic suggestions require Enterprise subscription',
    requiredTier: 'enterprise'
  }),
  checkUsageLimit('ai_queries'),
  (req, res) => {
    res.json({
      success: true,
      message: 'AI diagnostic suggestions generated',
      suggestions: [
        'Consider additional blood work',
        'Monitor blood pressure',
        'Follow up in 2 weeks'
      ],
      confidence: 0.87
    });
  }
);

// Get current feature flags for organization
router.get('/feature-flags',
  (req, res) => {
    res.json({
      success: true,
      org_id: req.user.org_id,
      feature_flags: req.featureFlags
    });
  }
);

export default router;