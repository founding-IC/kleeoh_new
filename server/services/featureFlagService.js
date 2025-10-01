/**
 * Feature Flag Service - Core feature flag management
 * Implements subscription-based feature access control
 */

import { query } from '../config/database.js';

class FeatureFlagService {
  constructor() {
    // Feature flag definitions as per CLAUDE.md specifications
    this.FLAGS = {
      // Page-Level Flags
      PAGES: {
        'CORE_DASHBOARD_PAGE': ['starter', 'professional', 'enterprise', 'multi_location'],
        'CORE_PATIENTS_PAGE': ['starter', 'professional', 'enterprise', 'multi_location'],
        'CORE_SETTINGS_PAGE': ['starter', 'professional', 'enterprise', 'multi_location'],
        'HMS_OPD_PAGE': ['hms_module', 'professional', 'enterprise', 'multi_location'],
        'HMS_IPD_PAGE': ['hms_module', 'professional', 'enterprise', 'multi_location'],
        'HMS_BILLING_PAGE': ['hms_module', 'professional', 'enterprise', 'multi_location'],
        'DENTAL_PROCEDURES_PAGE': ['dental_module', 'professional', 'enterprise', 'multi_location'],
        'DENTAL_ORTHODONTICS_PAGE': ['dental_module', 'professional', 'enterprise', 'multi_location'],
        'PHARMACY_INVENTORY_PAGE': ['pharmacy_module', 'professional', 'enterprise', 'multi_location'],
        'AI_INSIGHTS_PAGE': ['ai_assistant', 'enterprise', 'multi_location'],
        'ANALYTICS_ADVANCED_PAGE': ['advanced_analytics', 'enterprise', 'multi_location'],
        'ADMIN_WHITE_LABEL_PAGE': ['white_label', 'multi_location']
      },

      // Component-Level Flags
      COMPONENTS: {
        'DASHBOARD_REVENUE_WIDGET': ['professional', 'enterprise', 'multi_location'],
        'DASHBOARD_AI_INSIGHTS_WIDGET': ['ai_assistant', 'enterprise', 'multi_location'],
        'DASHBOARD_ANALYTICS_WIDGET': ['advanced_analytics', 'enterprise', 'multi_location'],
        'PATIENT_PHOTO_UPLOAD': ['professional', 'enterprise', 'multi_location'],
        'PATIENT_QR_CODE_GENERATION': ['qr_health_records', 'professional', 'enterprise', 'multi_location'],
        'PATIENT_AI_RISK_SCORE': ['ai_assistant', 'enterprise', 'multi_location'],
        'BILLING_MULTI_CURRENCY': ['enterprise', 'multi_location'],
        'BILLING_BULK_OPERATIONS': ['professional', 'enterprise', 'multi_location'],
        'BILLING_ADVANCED_DISCOUNTS': ['professional', 'enterprise', 'multi_location'],
        'OCR_INSURANCE_CARD_SCAN': ['ocr_pro', 'professional', 'enterprise', 'multi_location'],
        'OCR_PRESCRIPTION_SCAN': ['ocr_pro', 'enterprise', 'multi_location'],
        'OCR_AUTO_DATA_POPULATION': ['ocr_pro', 'enterprise', 'multi_location']
      },

      // Feature-Level Flags
      FEATURES: {
        'VOICE_TO_TEXT_TRANSCRIPTION': ['voice_to_text', 'ai_assistant', 'enterprise', 'multi_location'],
        'MULTI_LANGUAGE_SUPPORT': ['multi_language', 'professional', 'enterprise', 'multi_location'],
        'API_ACCESS_ENABLED': ['api_access', 'enterprise', 'multi_location'],
        'PATIENT_LIMIT_500': ['starter'],
        'PATIENT_LIMIT_2000': ['professional'],
        'PATIENT_LIMIT_UNLIMITED': ['enterprise', 'multi_location'],
        'USER_LIMIT_2': ['starter'],
        'USER_LIMIT_10': ['professional'],
        'USER_LIMIT_UNLIMITED': ['enterprise', 'multi_location'],
        'TELEMEDICINE_VIDEO_CALLS': ['telemedicine', 'enterprise', 'multi_location'],
        'WHITE_LABEL_BRANDING': ['white_label', 'multi_location'],
        'CUSTOM_REPORT_BUILDER': ['custom_reports', 'enterprise', 'multi_location']
      }
    };

    // Subscription tier configurations
    this.SUBSCRIPTION_TIERS = {
      starter: {
        enabled_flags: [
          'CORE_DASHBOARD_PAGE',
          'CORE_PATIENTS_PAGE',
          'CORE_SETTINGS_PAGE',
          'PATIENT_LIMIT_500',
          'USER_LIMIT_2'
        ],
        modules: ['choice_of_one'],
        limits: {
          patients: 500,
          users: 2,
          ocr_credits: 0,
          ai_queries: 0
        }
      },
      professional: {
        enabled_flags: [
          'CORE_DASHBOARD_PAGE',
          'CORE_PATIENTS_PAGE',
          'CORE_SETTINGS_PAGE',
          'HMS_OPD_PAGE',
          'DENTAL_PROCEDURES_PAGE',
          'PHARMACY_INVENTORY_PAGE',
          'PATIENT_PHOTO_UPLOAD',
          'PATIENT_QR_CODE_GENERATION',
          'BILLING_BULK_OPERATIONS',
          'OCR_INSURANCE_CARD_SCAN',
          'DASHBOARD_REVENUE_WIDGET',
          'PATIENT_LIMIT_2000',
          'USER_LIMIT_10'
        ],
        modules: ['hms', 'dental', 'pharmacy'],
        limits: {
          patients: 2000,
          users: 10,
          ocr_credits: 100,
          ai_queries: 0
        }
      },
      enterprise: {
        enabled_flags: [
          // All flags enabled for enterprise
          ...Object.keys(this.FLAGS.PAGES),
          ...Object.keys(this.FLAGS.COMPONENTS),
          ...Object.keys(this.FLAGS.FEATURES).filter(f => !f.includes('LIMIT_') || f.includes('UNLIMITED'))
        ],
        modules: ['all'],
        limits: {
          patients: 'unlimited',
          users: 'unlimited',
          ocr_credits: 500,
          ai_queries: 200
        }
      },
      multi_location: {
        enabled_flags: [
          // All enterprise flags plus multi-location specific
          'WHITE_LABEL_BRANDING',
          'API_ACCESS_ENABLED',
          'ADMIN_WHITE_LABEL_PAGE'
        ],
        modules: ['all'],
        limits: {
          patients: 'unlimited',
          users: 'unlimited',
          locations: 'unlimited',
          ocr_credits: 'unlimited',
          ai_queries: 'unlimited'
        }
      }
    };
  }

  /**
   * Get organization's feature flags from database
   */
  async getOrgFeatureFlags(orgId) {
    try {
      // Get organization's subscription info
      const orgQuery = `
        SELECT
          o.subscription_tier,
          o.enabled_modules,
          o.feature_flags as custom_flags,
          s.active_addons
        FROM organizations o
        LEFT JOIN subscriptions s ON o.id = s.org_id
        WHERE o.id = $1 AND o.status = 'active'
      `;

      const result = await query(orgQuery, [orgId]);

      if (result.rows.length === 0) {
        throw new Error(`Organization ${orgId} not found or inactive`);
      }

      const org = result.rows[0];
      const tier = org.subscription_tier;
      const enabledModules = org.enabled_modules || [];
      const customFlags = org.custom_flags || {};
      const activeAddons = org.active_addons || [];

      // Get base flags for subscription tier
      const baseFlags = this.SUBSCRIPTION_TIERS[tier]?.enabled_flags || [];

      // Combine all enabled flags
      const allEnabledFlags = new Set([
        ...baseFlags,
        ...this.getFlagsForModules(enabledModules),
        ...this.getFlagsForAddons(activeAddons),
        ...Object.keys(customFlags).filter(flag => customFlags[flag] === true)
      ]);

      // Convert to object format
      const featureFlags = {};

      // Check all possible flags
      const allFlags = [
        ...Object.keys(this.FLAGS.PAGES),
        ...Object.keys(this.FLAGS.COMPONENTS),
        ...Object.keys(this.FLAGS.FEATURES)
      ];

      allFlags.forEach(flag => {
        featureFlags[flag] = allEnabledFlags.has(flag);
      });

      return {
        orgId,
        tier,
        enabledModules,
        limits: this.SUBSCRIPTION_TIERS[tier]?.limits || {},
        flags: featureFlags,
        customFlags
      };

    } catch (error) {
      console.error('Error getting org feature flags:', error);
      throw error;
    }
  }

  /**
   * Get flags enabled by specific modules
   */
  getFlagsForModules(modules) {
    const moduleFlags = [];

    modules.forEach(module => {
      switch (module) {
        case 'hms':
          moduleFlags.push('HMS_OPD_PAGE', 'HMS_IPD_PAGE', 'HMS_BILLING_PAGE');
          break;
        case 'dental':
          moduleFlags.push('DENTAL_PROCEDURES_PAGE', 'DENTAL_ORTHODONTICS_PAGE');
          break;
        case 'pharmacy':
          moduleFlags.push('PHARMACY_INVENTORY_PAGE');
          break;
        case 'ai':
          moduleFlags.push('AI_INSIGHTS_PAGE', 'DASHBOARD_AI_INSIGHTS_WIDGET', 'PATIENT_AI_RISK_SCORE');
          break;
        case 'telemedicine':
          moduleFlags.push('TELEMEDICINE_VIDEO_CALLS');
          break;
        case 'ocr':
          moduleFlags.push('OCR_INSURANCE_CARD_SCAN', 'OCR_PRESCRIPTION_SCAN', 'OCR_AUTO_DATA_POPULATION');
          break;
      }
    });

    return moduleFlags;
  }

  /**
   * Get flags enabled by add-ons
   */
  getFlagsForAddons(addons) {
    const addonFlags = [];

    addons.forEach(addon => {
      if (addon.module === 'ai_assistant') {
        addonFlags.push('AI_INSIGHTS_PAGE', 'VOICE_TO_TEXT_TRANSCRIPTION', 'PATIENT_AI_RISK_SCORE');
      } else if (addon.module === 'ocr_pro') {
        addonFlags.push('OCR_INSURANCE_CARD_SCAN', 'OCR_PRESCRIPTION_SCAN', 'OCR_AUTO_DATA_POPULATION');
      } else if (addon.module === 'advanced_analytics') {
        addonFlags.push('ANALYTICS_ADVANCED_PAGE', 'DASHBOARD_ANALYTICS_WIDGET', 'CUSTOM_REPORT_BUILDER');
      }
    });

    return addonFlags;
  }

  /**
   * Check if organization has access to specific feature
   */
  async hasFeatureAccess(orgId, flagName) {
    try {
      const featureFlags = await this.getOrgFeatureFlags(orgId);
      return featureFlags.flags[flagName] === true;
    } catch (error) {
      console.error(`Error checking feature access for ${flagName}:`, error);
      return false;
    }
  }

  /**
   * Check if organization has access to any of the provided features
   */
  async hasAnyFeatureAccess(orgId, flagNames) {
    try {
      const featureFlags = await this.getOrgFeatureFlags(orgId);
      return flagNames.some(flag => featureFlags.flags[flag] === true);
    } catch (error) {
      console.error('Error checking any feature access:', error);
      return false;
    }
  }

  /**
   * Track feature usage for analytics and billing
   */
  async trackFeatureUsage(orgId, flagName, metadata = {}) {
    try {
      const usageQuery = `
        INSERT INTO feature_usage_log (org_id, flag_name, used_at, metadata)
        VALUES ($1, $2, NOW(), $3)
      `;

      await query(usageQuery, [orgId, flagName, JSON.stringify(metadata)]);
    } catch (error) {
      console.error('Error tracking feature usage:', error);
      // Don't throw error for usage tracking failures
    }
  }

  /**
   * Get usage statistics for an organization
   */
  async getUsageStats(orgId, startDate, endDate) {
    try {
      const statsQuery = `
        SELECT
          flag_name,
          COUNT(*) as usage_count,
          DATE_TRUNC('day', used_at) as usage_date
        FROM feature_usage_log
        WHERE org_id = $1
          AND used_at >= $2
          AND used_at <= $3
        GROUP BY flag_name, DATE_TRUNC('day', used_at)
        ORDER BY usage_date DESC, usage_count DESC
      `;

      const result = await query(statsQuery, [orgId, startDate, endDate]);
      return result.rows;
    } catch (error) {
      console.error('Error getting usage stats:', error);
      return [];
    }
  }
}

export default new FeatureFlagService();