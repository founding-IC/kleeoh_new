/**
 * Settings Models for Kleeoh Enterprise Medical Platform
 * Comprehensive settings management with multi-tenant support
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/connection');

// Organization Settings Model
const OrganizationSettings = sequelize.define('OrganizationSettings', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 'organizations',
      key: 'id'
    }
  },
  // Branding Settings
  logo_url: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  logo_width: {
    type: DataTypes.INTEGER,
    defaultValue: 180
  },
  logo_height: {
    type: DataTypes.INTEGER,
    defaultValue: 60
  },
  logo_position: {
    type: DataTypes.ENUM('left', 'center', 'right'),
    defaultValue: 'left'
  },
  primary_color: {
    type: DataTypes.STRING(7),
    defaultValue: '#1976d2'
  },
  secondary_color: {
    type: DataTypes.STRING(7),
    defaultValue: '#dc004e'
  },
  accent_color: {
    type: DataTypes.STRING(7),
    defaultValue: '#ff9800'
  },
  font_family: {
    type: DataTypes.STRING(100),
    defaultValue: 'Roboto'
  },
  font_size: {
    type: DataTypes.ENUM('small', 'medium', 'large'),
    defaultValue: 'medium'
  },
  // System Settings
  timezone: {
    type: DataTypes.STRING(50),
    defaultValue: 'Asia/Kolkata'
  },
  date_format: {
    type: DataTypes.STRING(20),
    defaultValue: 'DD/MM/YYYY'
  },
  time_format: {
    type: DataTypes.ENUM('12h', '24h'),
    defaultValue: '12h'
  },
  currency: {
    type: DataTypes.STRING(3),
    defaultValue: 'INR'
  },
  language: {
    type: DataTypes.STRING(10),
    defaultValue: 'en'
  },
  // Working Hours
  working_hours: {
    type: DataTypes.JSON,
    defaultValue: {
      monday: { start: '09:00', end: '18:00' },
      tuesday: { start: '09:00', end: '18:00' },
      wednesday: { start: '09:00', end: '18:00' },
      thursday: { start: '09:00', end: '18:00' },
      friday: { start: '09:00', end: '18:00' },
      saturday: { start: '09:00', end: '13:00' },
      sunday: { start: 'closed', end: 'closed' }
    }
  },
  // Notification Settings
  email_notifications: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  sms_notifications: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  push_notifications: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  // Security Settings
  session_timeout: {
    type: DataTypes.INTEGER,
    defaultValue: 30
  },
  max_login_attempts: {
    type: DataTypes.INTEGER,
    defaultValue: 5
  },
  password_expiry_days: {
    type: DataTypes.INTEGER,
    defaultValue: 90
  },
  enable_two_factor: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  // Custom Settings
  custom_css: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  enable_custom_css: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  favicon_url: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  apple_touch_icon_url: {
    type: DataTypes.STRING(500),
    allowNull: true
  }
}, {
  tableName: 'organization_settings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// User Roles Model
const UserRole = sequelize.define('UserRole', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 'organizations',
      key: 'id'
    }
  },
  role_code: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  role_name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  permissions: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  is_system_role: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  color: {
    type: DataTypes.STRING(7),
    defaultValue: '#2196f3'
  },
  created_by: {
    type: DataTypes.BIGINT,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'user_roles',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['org_id', 'role_code']
    }
  ]
});

// Report Templates Model
const ReportTemplate = sequelize.define('ReportTemplate', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 'organizations',
      key: 'id'
    }
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  category: {
    type: DataTypes.ENUM('Clinical', 'Financial', 'Pharmacy', 'Administrative', 'Analytics', 'Compliance'),
    allowNull: false
  },
  format: {
    type: DataTypes.ENUM('PDF', 'Excel', 'CSV', 'Chart'),
    defaultValue: 'PDF'
  },
  schedule: {
    type: DataTypes.ENUM('Manual', 'Daily', 'Weekly', 'Monthly', 'Quarterly', 'Custom'),
    defaultValue: 'Manual'
  },
  schedule_config: {
    type: DataTypes.JSON,
    allowNull: true
  },
  recipients: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  parameters: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  template_config: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  last_generated: {
    type: DataTypes.DATE,
    allowNull: true
  },
  usage_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  created_by: {
    type: DataTypes.BIGINT,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'report_templates',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Diagnosis Codes Model
const DiagnosisCode = sequelize.define('DiagnosisCode', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 'organizations',
      key: 'id'
    }
  },
  code: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  name: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  category: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  common_symptoms: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  related_tests: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  medications: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  severity: {
    type: DataTypes.ENUM('Mild', 'Moderate', 'Severe'),
    defaultValue: 'Moderate'
  },
  is_favorite: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  usage_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  last_used: {
    type: DataTypes.DATE,
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  is_custom: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  created_by: {
    type: DataTypes.BIGINT,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'diagnosis_codes',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['org_id', 'code']
    },
    {
      fields: ['category']
    },
    {
      fields: ['usage_count']
    }
  ]
});

// Feature Flags Model
const FeatureFlag = sequelize.define('FeatureFlag', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 'organizations',
      key: 'id'
    }
  },
  flag_name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  display_name: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  category: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  is_enabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  rollout_percentage: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0,
      max: 100
    }
  },
  target_audience: {
    type: DataTypes.STRING(100),
    defaultValue: 'all_users'
  },
  environments: {
    type: DataTypes.JSON,
    defaultValue: {
      development: false,
      staging: false,
      production: false
    }
  },
  dependencies: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  usage_stats: {
    type: DataTypes.JSON,
    defaultValue: {
      active_users: 0,
      total_usage: 0,
      error_rate: 0
    }
  },
  impact: {
    type: DataTypes.ENUM('low', 'medium', 'high'),
    defaultValue: 'low'
  },
  status: {
    type: DataTypes.ENUM('stable', 'experimental', 'testing', 'deprecated'),
    defaultValue: 'experimental'
  },
  created_by: {
    type: DataTypes.BIGINT,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'feature_flags',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['org_id', 'flag_name']
    },
    {
      fields: ['category']
    },
    {
      fields: ['is_enabled']
    }
  ]
});

// White Label Settings Model
const WhiteLabelSettings = sequelize.define('WhiteLabelSettings', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 'organizations',
      key: 'id'
    }
  },
  // Domain Settings
  custom_domain: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  subdomain_prefix: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  enable_custom_domain: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  ssl_certificate: {
    type: DataTypes.ENUM('auto', 'custom'),
    defaultValue: 'auto'
  },
  domain_verification_status: {
    type: DataTypes.ENUM('pending', 'verified', 'failed'),
    defaultValue: 'pending'
  },
  // SEO Settings
  meta_title: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  meta_description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  meta_keywords: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  robots_txt: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // Analytics
  google_analytics_id: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  facebook_pixel_id: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  custom_analytics_code: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // Legal
  terms_of_service_url: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  privacy_policy_url: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  cookie_policy_url: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  copyright_text: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // Footer
  custom_footer_text: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  show_powered_by: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  // Social Media
  social_media: {
    type: DataTypes.JSON,
    defaultValue: {}
  }
}, {
  tableName: 'white_label_settings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Report Settings Model
const ReportSettings = sequelize.define('ReportSettings', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 'organizations',
      key: 'id'
    }
  },
  default_format: {
    type: DataTypes.ENUM('PDF', 'Excel', 'CSV', 'Chart'),
    defaultValue: 'PDF'
  },
  default_schedule: {
    type: DataTypes.ENUM('Manual', 'Daily', 'Weekly', 'Monthly', 'Quarterly'),
    defaultValue: 'Manual'
  },
  auto_email_reports: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  include_company_logo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  include_timestamp: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  report_timeout: {
    type: DataTypes.INTEGER,
    defaultValue: 300
  },
  max_file_size: {
    type: DataTypes.INTEGER,
    defaultValue: 50
  },
  retention_days: {
    type: DataTypes.INTEGER,
    defaultValue: 90
  },
  enable_watermark: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  theme: {
    type: DataTypes.ENUM('professional', 'medical', 'corporate', 'modern'),
    defaultValue: 'professional'
  }
}, {
  tableName: 'report_settings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Diagnosis Settings Model
const DiagnosisSettings = sequelize.define('DiagnosisSettings', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 'organizations',
      key: 'id'
    }
  },
  auto_suggest_diagnosis: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  show_icd_codes: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  enable_favorites: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  default_view: {
    type: DataTypes.ENUM('grid', 'list', 'table'),
    defaultValue: 'grid'
  },
  sort_by: {
    type: DataTypes.ENUM('usage', 'alphabetical', 'category', 'recent'),
    defaultValue: 'usage'
  },
  show_severity_colors: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  enable_quick_add: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  require_confirmation: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  enable_diagnosis_history: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  max_recent_diagnoses: {
    type: DataTypes.INTEGER,
    defaultValue: 10
  }
}, {
  tableName: 'diagnosis_settings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Define associations
OrganizationSettings.belongsTo(sequelize.models.Organization, { foreignKey: 'org_id' });
UserRole.belongsTo(sequelize.models.Organization, { foreignKey: 'org_id' });
ReportTemplate.belongsTo(sequelize.models.Organization, { foreignKey: 'org_id' });
DiagnosisCode.belongsTo(sequelize.models.Organization, { foreignKey: 'org_id' });
FeatureFlag.belongsTo(sequelize.models.Organization, { foreignKey: 'org_id' });
WhiteLabelSettings.belongsTo(sequelize.models.Organization, { foreignKey: 'org_id' });
ReportSettings.belongsTo(sequelize.models.Organization, { foreignKey: 'org_id' });
DiagnosisSettings.belongsTo(sequelize.models.Organization, { foreignKey: 'org_id' });

module.exports = {
  OrganizationSettings,
  UserRole,
  ReportTemplate,
  DiagnosisCode,
  FeatureFlag,
  WhiteLabelSettings,
  ReportSettings,
  DiagnosisSettings
};