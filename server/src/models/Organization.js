import { DataTypes, Model, Sequelize } from 'sequelize';
import { sequelize } from '../config/database.js';
import crypto from 'crypto';

class Organization extends Model {
  // Instance methods for analytics and business logic

  /**
   * Get subscription tier details with feature flags
   */
  getSubscriptionDetails() {
    const tierMapping = {
      starter: {
        name: 'Starter',
        price: 49,
        features: ['CORE_DASHBOARD_PAGE', 'CORE_PATIENTS_PAGE', 'CORE_SETTINGS_PAGE'],
        limits: { patients: 500, users: 2, ocr_credits: 0, ai_queries: 0 }
      },
      professional: {
        name: 'Professional',
        price: 149,
        features: ['HMS_OPD_PAGE', 'DENTAL_PROCEDURES_PAGE', 'PHARMACY_INVENTORY_PAGE', 'PATIENT_PHOTO_UPLOAD'],
        limits: { patients: 2000, users: 10, ocr_credits: 100, ai_queries: 50 }
      },
      enterprise: {
        name: 'Enterprise',
        price: 299,
        features: ['AI_INSIGHTS_PAGE', 'VOICE_TO_TEXT_TRANSCRIPTION', 'OCR_AUTO_DATA_POPULATION'],
        limits: { patients: 'unlimited', users: 'unlimited', ocr_credits: 500, ai_queries: 200 }
      },
      multi_location: {
        name: 'Multi-Location',
        price: 499,
        features: ['WHITE_LABEL_BRANDING', 'API_ACCESS_ENABLED', 'MULTI_LOCATION_MANAGEMENT'],
        limits: { patients: 'unlimited', users: 'unlimited', ocr_credits: 'unlimited', ai_queries: 'unlimited' }
      }
    };

    return tierMapping[this.subscription_tier] || tierMapping.starter;
  }

  /**
   * Check if organization has access to a specific feature
   */
  hasFeatureAccess(featureFlag) {
    const subscription = this.getSubscriptionDetails();
    const enabledModules = this.enabled_modules || [];
    const customFeatures = this.feature_flags || {};

    // Check subscription tier features
    if (subscription.features.includes(featureFlag)) {
      return true;
    }

    // Check enabled modules
    if (enabledModules.some(module => featureFlag.includes(module.toUpperCase()))) {
      return true;
    }

    // Check custom feature flags
    return customFeatures[featureFlag] === true;
  }

  /**
   * Get usage analytics for the organization
   */
  async getUsageAnalytics() {
    // This would integrate with actual usage tracking
    const subscription = this.getSubscriptionDetails();
    const currentUsage = {
      patients_count: 0, // Would be calculated from actual data
      users_count: 0,
      api_calls_today: 0,
      ocr_credits_used: 0,
      ai_queries_used: 0,
      storage_used_mb: 0
    };

    return {
      limits: subscription.limits,
      current_usage: currentUsage,
      usage_percentage: this.calculateUsagePercentage(subscription.limits, currentUsage),
      next_billing_date: this.subscription_ends_at,
      days_until_renewal: this.getDaysUntilRenewal()
    };
  }

  /**
   * Calculate usage percentage for limits
   */
  calculateUsagePercentage(limits, usage) {
    const percentages = {};

    Object.keys(limits).forEach(key => {
      const limit = limits[key];
      const used = usage[`${key}_count`] || usage[`${key}_used`] || 0;

      if (limit === 'unlimited' || limit === 0) {
        percentages[key] = 0;
      } else {
        percentages[key] = Math.round((used / limit) * 100);
      }
    });

    return percentages;
  }

  /**
   * Get days until subscription renewal
   */
  getDaysUntilRenewal() {
    if (!this.subscription_ends_at) {
      return null;
    }

    const now = new Date();
    const endDate = new Date(this.subscription_ends_at);
    const diffTime = endDate - now;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * Generate organization-specific encryption key
   */
  generateEncryptionKey() {
    return crypto.createHash('sha256')
      .update(this.org_code + process.env.ENCRYPTION_SECRET)
      .digest('hex');
  }

  /**
   * Validate organization status for operations
   */
  isOperational() {
    return this.status === 'active' &&
           this.subscription_status === 'active' &&
           (!this.subscription_ends_at || new Date(this.subscription_ends_at) > new Date());
  }

  // Static methods for organization management

  /**
   * Find organization by code with caching
   */
  static async findByOrgCode(orgCode) {
    return await this.findOne({
      where: { org_code: orgCode },
      attributes: { exclude: ['encryption_keys'] } // Don't expose sensitive data
    });
  }

  /**
   * Get organizations requiring renewal alerts
   */
  static async getExpiringSubscriptions(daysThreshold = 7) {
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() + daysThreshold);

    return await this.findAll({
      where: {
        subscription_ends_at: {
          [sequelize.Op.lte]: thresholdDate,
          [sequelize.Op.gt]: new Date()
        },
        subscription_status: 'active'
      }
    });
  }
}

// Define the Organization model schema
Organization.init({
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },

  // Organization Identity
  org_code: {
    type: DataTypes.STRING(20),
    unique: true,
    allowNull: false,
    validate: {
      isAlphanumeric: true,
      len: [3, 20]
    }
  },

  org_name: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      len: [2, 200],
      notEmpty: true
    }
  },

  org_type: {
    type: DataTypes.ENUM('hospital', 'clinic', 'dental_practice', 'pharmacy', 'multi_specialty'),
    allowNull: false,
    defaultValue: 'clinic'
  },

  // Subscription Management
  subscription_tier: {
    type: DataTypes.ENUM('starter', 'professional', 'enterprise', 'multi_location'),
    allowNull: false,
    defaultValue: 'starter'
  },

  subscription_status: {
    type: DataTypes.ENUM('active', 'suspended', 'cancelled', 'trial'),
    defaultValue: 'trial'
  },

  trial_ends_at: {
    type: DataTypes.DATE,
    defaultValue: () => {
      const trialEnd = new Date();
      trialEnd.setDate(trialEnd.getDate() + 14); // 14-day trial
      return trialEnd;
    }
  },

  subscription_starts_at: {
    type: DataTypes.DATE
  },

  subscription_ends_at: {
    type: DataTypes.DATE
  },

  // Feature Access Control
  enabled_modules: {
    type: DataTypes.JSON,
    defaultValue: [],
    comment: 'Array of enabled modules: [hms, dental, pharmacy, ai, telemedicine]'
  },

  feature_flags: {
    type: DataTypes.JSON,
    defaultValue: {},
    comment: 'Object with feature flags: {ocr: true, voice_to_text: true}'
  },

  usage_limits: {
    type: DataTypes.JSON,
    defaultValue: { patients: 500, users: 2, ocr_credits: 0 },
    comment: 'Usage limits based on subscription tier'
  },

  // Analytics & AI Settings
  analytics_enabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  ai_enabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  ai_credits_remaining: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },

  ocr_credits_remaining: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },

  // Branding & Customization
  logo_url: {
    type: DataTypes.STRING(500)
  },

  primary_color: {
    type: DataTypes.STRING(7),
    validate: {
      is: /^#[0-9A-F]{6}$/i
    }
  },

  secondary_color: {
    type: DataTypes.STRING(7),
    validate: {
      is: /^#[0-9A-F]{6}$/i
    }
  },

  custom_branding: {
    type: DataTypes.JSON,
    defaultValue: {}
  },

  qr_code_base_url: {
    type: DataTypes.STRING(200)
  },

  // Contact & Location Information
  address_line1: {
    type: DataTypes.TEXT
  },

  address_line2: {
    type: DataTypes.TEXT
  },

  city: {
    type: DataTypes.STRING(100)
  },

  state: {
    type: DataTypes.STRING(100)
  },

  country: {
    type: DataTypes.STRING(100),
    defaultValue: 'India'
  },

  pincode: {
    type: DataTypes.STRING(10)
  },

  phone: {
    type: DataTypes.STRING(20),
    validate: {
      is: /^[+]?[1-9][\d\s\-()]+$/
    }
  },

  email: {
    type: DataTypes.STRING(255),
    validate: {
      isEmail: true
    }
  },

  website: {
    type: DataTypes.STRING(255),
    validate: {
      isUrl: true
    }
  },

  // Compliance & Certifications
  license_number: {
    type: DataTypes.STRING(100)
  },

  accreditation: {
    type: DataTypes.JSON,
    defaultValue: [],
    comment: 'Array of accreditations: NABH, JCI, etc.'
  },

  compliance_settings: {
    type: DataTypes.JSON,
    defaultValue: {}
  },

  // Operational Settings
  timezone: {
    type: DataTypes.STRING(50),
    defaultValue: 'Asia/Kolkata'
  },

  working_hours: {
    type: DataTypes.JSON,
    defaultValue: {
      monday: { start: '09:00', end: '18:00' },
      tuesday: { start: '09:00', end: '18:00' },
      wednesday: { start: '09:00', end: '18:00' },
      thursday: { start: '09:00', end: '18:00' },
      friday: { start: '09:00', end: '18:00' },
      saturday: { start: '09:00', end: '14:00' },
      sunday: { closed: true }
    }
  },

  languages_supported: {
    type: DataTypes.JSON,
    defaultValue: ['en'],
    comment: 'Array of language codes: [en, hi, gu]'
  },

  // Security & Encryption
  encryption_keys: {
    type: DataTypes.JSON,
    defaultValue: {},
    comment: 'Encrypted storage of organization-specific keys'
  },

  // Performance & Analytics Tracking
  last_activity_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },

  monthly_api_calls: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },

  monthly_storage_used_mb: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  },

  // Status Management
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'suspended'),
    defaultValue: 'active'
  }

}, {
  sequelize,
  modelName: 'Organization',
  tableName: 'organizations',

  // Indexes for performance
  indexes: [
    {
      name: 'idx_org_code',
      fields: ['org_code']
    },
    {
      name: 'idx_org_type',
      fields: ['org_type']
    },
    {
      name: 'idx_subscription_tier',
      fields: ['subscription_tier']
    },
    {
      name: 'idx_subscription_status',
      fields: ['subscription_status']
    },
    {
      name: 'idx_organizations_status',
      fields: ['status']
    },
    {
      name: 'idx_subscription_expires',
      fields: ['subscription_ends_at']
    }
  ],

  // Hooks for automated operations
  hooks: {
    beforeCreate: async (organization, options) => {
      // Generate unique org_code if not provided
      if (!organization.org_code) {
        organization.org_code = await Organization.generateUniqueOrgCode();
      }

      // Set default feature flags based on subscription tier
      organization.feature_flags = Organization.getDefaultFeatureFlags(organization.subscription_tier);
    },

    afterUpdate: async (organization, options) => {
      // Log subscription changes for analytics
      if (organization.changed('subscription_tier')) {
        console.log(`Organization ${organization.org_code} subscription changed to ${organization.subscription_tier}`);
      }
    }
  }
});

// Static helper methods
Organization.generateUniqueOrgCode = async function() {
  let orgCode;
  let exists = true;

  while (exists) {
    orgCode = 'ORG' + Math.random().toString(36).substr(2, 6).toUpperCase();
    const existing = await this.findOne({ where: { org_code: orgCode } });
    exists = !!existing;
  }

  return orgCode;
};

Organization.getDefaultFeatureFlags = function(tier) {
  const defaults = {
    starter: {
      'CORE_DASHBOARD_PAGE': true,
      'CORE_PATIENTS_PAGE': true,
      'CORE_SETTINGS_PAGE': true
    },
    professional: {
      'CORE_DASHBOARD_PAGE': true,
      'CORE_PATIENTS_PAGE': true,
      'CORE_SETTINGS_PAGE': true,
      'HMS_OPD_PAGE': true,
      'PATIENT_PHOTO_UPLOAD': true,
      'PATIENT_QR_CODE_GENERATION': true
    },
    enterprise: {
      'CORE_DASHBOARD_PAGE': true,
      'CORE_PATIENTS_PAGE': true,
      'CORE_SETTINGS_PAGE': true,
      'HMS_OPD_PAGE': true,
      'AI_INSIGHTS_PAGE': true,
      'VOICE_TO_TEXT_TRANSCRIPTION': true,
      'OCR_AUTO_DATA_POPULATION': true
    },
    multi_location: {
      'CORE_DASHBOARD_PAGE': true,
      'CORE_PATIENTS_PAGE': true,
      'CORE_SETTINGS_PAGE': true,
      'HMS_OPD_PAGE': true,
      'AI_INSIGHTS_PAGE': true,
      'WHITE_LABEL_BRANDING': true,
      'API_ACCESS_ENABLED': true
    }
  };

  return defaults[tier] || defaults.starter;
};

export default Organization;
