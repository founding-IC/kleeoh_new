import { DataTypes, Model, Sequelize } from 'sequelize';
import { sequelize } from '../config/database.js';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

class User extends Model {
  // Instance methods for authentication and analytics

  /**
   * Validate password with timing analytics
   */
  async validatePassword(password) {
    const startTime = Date.now();

    try {
      const isValid = await bcrypt.compare(password, this.password_hash);
      const validationTime = Date.now() - startTime;

      // Log password validation metrics
      await this.logAuthenticationEvent({
        event_type: 'password_validation',
        success: isValid,
        timing_ms: validationTime,
        timestamp: new Date()
      });

      return isValid;
    } catch (error) {
      const validationTime = Date.now() - startTime;

      await this.logAuthenticationEvent({
        event_type: 'password_validation_error',
        success: false,
        timing_ms: validationTime,
        error: error.message,
        timestamp: new Date()
      });

      throw error;
    }
  }

  /**
   * Generate JWT token with comprehensive payload
   */
  generateJWT() {
    const payload = {
      user_id: this.id,
      org_id: this.org_id,
      role: this.role,
      permissions: this.permissions,
      feature_access: this.feature_access,
      session_id: crypto.randomUUID(),
      issued_at: Date.now()
    };

    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '15m',
      issuer: 'kleeoh-enterprise',
      audience: this.org_id.toString()
    });

    const refreshToken = jwt.sign(
      {
        user_id: this.id,
        org_id: this.org_id,
        session_id: payload.session_id,
        type: 'refresh'
      },
      process.env.JWT_REFRESH_SECRET,
      {
        expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
        issuer: 'kleeoh-enterprise'
      }
    );

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      token_type: 'Bearer',
      expires_in: 900, // 15 minutes in seconds
      session_id: payload.session_id
    };
  }

  /**
   * Check if user has access to specific feature
   */
  hasFeatureAccess(featureFlag) {
    // Check user-specific permissions
    if (this.feature_access && this.feature_access[featureFlag]) {
      return true;
    }

    // Check role-based permissions
    const roleFeatures = this.permissions?.features || [];
    if (roleFeatures.includes(featureFlag)) {
      return true;
    }

    // Check if organization has access (will be checked at org level)
    return false;
  }

  /**
   * Get user analytics and activity metrics
   */
  async getUserAnalytics(days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    // This would integrate with actual analytics tracking
    return {
      login_count: 0, // Count from auth logs
      last_login: this.last_login,
      session_duration_avg: 0, // Average session duration
      features_used: [], // List of features accessed
      api_calls_count: 0, // API calls made
      performance_metrics: {
        avg_response_time: 0,
        error_rate: 0
      },
      security_events: 0, // Security-related events
      productivity_score: 0 // Calculated productivity metric
    };
  }

  /**
   * Log authentication events for analytics
   */
  async logAuthenticationEvent(eventData) {
    // This would integrate with a proper logging/analytics system
    const logEntry = {
      user_id: this.id,
      org_id: this.org_id,
      event_type: eventData.event_type,
      success: eventData.success,
      timing_ms: eventData.timing_ms,
      ip_address: eventData.ip_address,
      user_agent: eventData.user_agent,
      location: eventData.location,
      timestamp: eventData.timestamp || new Date(),
      additional_data: eventData.additional_data || {}
    };

    // In production, this would go to a proper analytics/monitoring system
    console.log('AUTH_EVENT:', JSON.stringify(logEntry));

    return logEntry;
  }

  /**
   * Update last activity with performance tracking
   */
  async updateLastActivity(activityData = {}) {
    const updateData = {
      last_login: new Date(),
      login_attempts: 0, // Reset on successful activity
      ...activityData
    };

    // Track the update performance
    const startTime = Date.now();
    await this.update(updateData);
    const updateTime = Date.now() - startTime;

    await this.logAuthenticationEvent({
      event_type: 'activity_update',
      success: true,
      timing_ms: updateTime,
      additional_data: activityData
    });
  }

  /**
   * Check if account is locked due to failed attempts
   */
  isAccountLocked() {
    if (!this.locked_until) {
      return false;
    }
    return new Date() < new Date(this.locked_until);
  }

  /**
   * Lock account due to security concerns
   */
  async lockAccount(reason, durationMinutes = 30) {
    const lockUntil = new Date();
    lockUntil.setMinutes(lockUntil.getMinutes() + durationMinutes);

    await this.update({
      locked_until: lockUntil,
      status: 'suspended'
    });

    await this.logAuthenticationEvent({
      event_type: 'account_locked',
      success: false,
      additional_data: { reason, duration_minutes: durationMinutes }
    });
  }

  /**
   * Get comprehensive user profile with permissions
   */
  getProfileData() {
    return {
      id: this.id,
      org_id: this.org_id,
      employee_id: this.employee_id,
      username: this.username,
      email: this.email,
      full_name: `${this.title} ${this.first_name} ${this.middle_name || ''} ${this.last_name}`.trim(),
      role: this.role,
      department_id: this.department_id,
      specialization: this.specialization,
      permissions: this.permissions,
      feature_access: this.feature_access,
      can_access_modules: this.can_access_modules,
      status: this.status,
      last_login: this.last_login,
      account_locked: this.isAccountLocked(),
      profile_complete: this.isProfileComplete()
    };
  }

  /**
   * Check if user profile is complete
   */
  isProfileComplete() {
    const requiredFields = ['first_name', 'last_name', 'mobile_primary', 'role'];
    return requiredFields.every(field => this[field] && this[field].trim() !== '');
  }

  // Static methods for user management and analytics

  /**
   * Find user by credentials with comprehensive logging
   */
  static async findByCredentials(identifier, password, loginMetadata = {}) {
    const startTime = Date.now();
    let user = null;
    const authResult = {
      success: false,
      user_id: null,
      timing: {},
      security_events: []
    };

    try {
      // Find user by username or email
      const findStartTime = Date.now();
      user = await this.findOne({
        where: {
          [sequelize.Op.or]: [
            { username: identifier },
            { email: identifier }
          ],
          status: 'active'
        },
        include: ['Organization'] // Include organization for feature flag checking
      });

      authResult.timing.user_lookup_ms = Date.now() - findStartTime;

      if (!user) {
        authResult.security_events.push('user_not_found');
        throw new Error('Invalid credentials');
      }

      // Check if account is locked
      if (user.isAccountLocked()) {
        authResult.security_events.push('account_locked');
        throw new Error('Account is temporarily locked');
      }

      // Validate password
      const passwordStartTime = Date.now();
      const isValidPassword = await user.validatePassword(password);
      authResult.timing.password_validation_ms = Date.now() - passwordStartTime;

      if (!isValidPassword) {
        // Increment failed login attempts
        await user.increment('login_attempts');

        // Lock account after 5 failed attempts
        if (user.login_attempts >= 4) { // Will be 5 after increment
          await user.lockAccount('too_many_failed_attempts', 30);
          authResult.security_events.push('account_locked_failed_attempts');
        }

        authResult.security_events.push('invalid_password');
        throw new Error('Invalid credentials');
      }

      // Update user activity
      const activityStartTime = Date.now();
      await user.updateLastActivity({
        ip_address: loginMetadata.ip_address,
        user_agent: loginMetadata.user_agent,
        location: loginMetadata.location
      });
      authResult.timing.activity_update_ms = Date.now() - activityStartTime;

      authResult.success = true;
      authResult.user_id = user.id;
      authResult.timing.total_ms = Date.now() - startTime;

      // Log successful authentication
      await user.logAuthenticationEvent({
        event_type: 'login_success',
        success: true,
        timing_ms: authResult.timing.total_ms,
        ip_address: loginMetadata.ip_address,
        user_agent: loginMetadata.user_agent,
        location: loginMetadata.location
      });

      return { user, authResult };

    } catch (error) {
      authResult.timing.total_ms = Date.now() - startTime;
      authResult.error = error.message;

      // Log failed authentication
      if (user) {
        await user.logAuthenticationEvent({
          event_type: 'login_failure',
          success: false,
          timing_ms: authResult.timing.total_ms,
          ip_address: loginMetadata.ip_address,
          user_agent: loginMetadata.user_agent,
          location: loginMetadata.location,
          additional_data: {
            error: error.message,
            security_events: authResult.security_events
          }
        });
      }

      throw error;
    }
  }

  /**
   * Get user statistics for analytics dashboard
   */
  static async getUserStatistics(orgId, timeframe = '30d') {
    const timeframeDays = parseInt(timeframe.replace('d', ''));
    const since = new Date();
    since.setDate(since.getDate() - timeframeDays);

    const stats = await this.findAll({
      where: {
        org_id: orgId,
        created_at: {
          [sequelize.Op.gte]: since
        }
      },
      attributes: [
        'role',
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['role', 'status']
    });

    return {
      total_users: stats.reduce((sum, stat) => sum + parseInt(stat.dataValues.count), 0),
      by_role: stats.reduce((acc, stat) => {
        acc[stat.role] = (acc[stat.role] || 0) + parseInt(stat.dataValues.count);
        return acc;
      }, {}),
      by_status: stats.reduce((acc, stat) => {
        acc[stat.status] = (acc[stat.status] || 0) + parseInt(stat.dataValues.count);
        return acc;
      }, {}),
      timeframe: timeframe,
      generated_at: new Date().toISOString()
    };
  }
}

// Define the User model schema
User.init({
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },

  // Foreign Key to Organization
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    references: {
      model: 'organizations',
      key: 'id'
    }
  },

  employee_id: {
    type: DataTypes.STRING(50),
    validate: {
      len: [2, 50]
    }
  },

  // Authentication Credentials
  username: {
    type: DataTypes.STRING(100),
    unique: true,
    allowNull: false,
    validate: {
      len: [3, 100],
      is: /^[a-zA-Z0-9_]+$/
    }
  },

  email: {
    type: DataTypes.STRING(255),
    unique: true,
    allowNull: false,
    validate: {
      isEmail: true
    }
  },

  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: false
  },

  password_salt: {
    type: DataTypes.STRING(255)
  },

  password_changed_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },

  // Personal Information
  title: {
    type: DataTypes.ENUM('Dr.', 'Mr.', 'Mrs.', 'Miss', 'Ms.', 'Prof.'),
    allowNull: false
  },

  first_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      len: [2, 100],
      notEmpty: true
    }
  },

  middle_name: {
    type: DataTypes.STRING(100),
    validate: {
      len: [0, 100]
    }
  },

  last_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      len: [2, 100],
      notEmpty: true
    }
  },

  gender: {
    type: DataTypes.ENUM('Male', 'Female', 'Other')
  },

  date_of_birth: {
    type: DataTypes.DATEONLY
  },

  // Contact Information
  mobile_primary: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      is: /^[+]?[1-9][\d\s\-()]+$/
    }
  },

  mobile_secondary: {
    type: DataTypes.STRING(20),
    validate: {
      is: /^[+]?[1-9][\d\s\-()]+$/
    }
  },

  emergency_contact_name: {
    type: DataTypes.STRING(200)
  },

  emergency_contact_phone: {
    type: DataTypes.STRING(20)
  },

  // Address Information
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

  pincode: {
    type: DataTypes.STRING(10)
  },

  // Professional Information
  role: {
    type: DataTypes.ENUM(
      'super_admin', 'admin', 'doctor', 'dentist', 'pharmacist',
      'nurse', 'receptionist', 'billing_staff', 'lab_technician', 'radiologist'
    ),
    allowNull: false
  },

  department_id: {
    type: DataTypes.BIGINT
  },

  specialization: {
    type: DataTypes.STRING(200)
  },

  qualification: {
    type: DataTypes.STRING(500)
  },

  experience_years: {
    type: DataTypes.INTEGER,
    validate: {
      min: 0,
      max: 60
    }
  },

  license_number: {
    type: DataTypes.STRING(100)
  },

  registration_number: {
    type: DataTypes.STRING(100)
  },

  // System Permissions
  permissions: {
    type: DataTypes.JSON,
    defaultValue: {},
    comment: 'Module-wise permissions and access controls'
  },

  feature_access: {
    type: DataTypes.JSON,
    defaultValue: {},
    comment: 'Feature-specific access controls'
  },

  can_access_modules: {
    type: DataTypes.JSON,
    defaultValue: [],
    comment: 'Array of modules user can access: [hms, dental, pharmacy]'
  },

  // Professional Settings
  consultation_fee: {
    type: DataTypes.DECIMAL(10, 2),
    validate: {
      min: 0
    }
  },

  working_schedule: {
    type: DataTypes.JSON,
    defaultValue: {},
    comment: 'Weekly schedule with working hours'
  },

  appointment_duration: {
    type: DataTypes.INTEGER,
    defaultValue: 30,
    comment: 'Default appointment duration in minutes'
  },

  max_appointments_per_day: {
    type: DataTypes.INTEGER,
    defaultValue: 20
  },

  // Digital Assets
  digital_signature_path: {
    type: DataTypes.STRING(500)
  },

  stamp_image_path: {
    type: DataTypes.STRING(500)
  },

  signature_verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  // Session & Security Management
  last_login: {
    type: DataTypes.DATE
  },

  login_attempts: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },

  locked_until: {
    type: DataTypes.DATE
  },

  session_token: {
    type: DataTypes.STRING(500)
  },

  device_info: {
    type: DataTypes.JSON,
    defaultValue: {},
    comment: 'Last login device information'
  },

  // Professional Development
  certifications: {
    type: DataTypes.JSON,
    defaultValue: [],
    comment: 'Array of professional certifications'
  },

  training_records: {
    type: DataTypes.JSON,
    defaultValue: []
  },

  performance_metrics: {
    type: DataTypes.JSON,
    defaultValue: {}
  },

  // Communication Preferences
  notification_preferences: {
    type: DataTypes.JSON,
    defaultValue: {
      email: true,
      sms: false,
      push: true
    }
  },

  communication_preferences: {
    type: DataTypes.JSON,
    defaultValue: {}
  },

  // Status Management
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'suspended', 'on_leave'),
    defaultValue: 'active'
  },

  joining_date: {
    type: DataTypes.DATEONLY
  },

  leaving_date: {
    type: DataTypes.DATEONLY
  }

}, {
  sequelize,
  modelName: 'User',
  tableName: 'users',

  // Indexes for performance optimization
  indexes: [
    {
      name: 'idx_username',
      fields: ['username']
    },
    {
      name: 'idx_email',
      fields: ['email']
    },
    {
      name: 'idx_org_id',
      fields: ['org_id']
    },
    {
      name: 'idx_role',
      fields: ['role']
    },
    {
      name: 'idx_users_status',
      fields: ['status']
    },
    {
      name: 'idx_org_role',
      fields: ['org_id', 'role']
    },
    {
      name: 'idx_employee_id',
      fields: ['employee_id']
    }
  ],

  // Model hooks for automated operations
  hooks: {
    beforeCreate: async (user, options) => {
      // Hash password before storing
      if (user.password_hash && !user.password_hash.startsWith('$2a$')) {
        const salt = await bcrypt.genSalt(12);
        user.password_hash = await bcrypt.hash(user.password_hash, salt);
        user.password_salt = salt;
      }

      // Set joining date
      if (!user.joining_date) {
        user.joining_date = new Date();
      }

      // Generate employee ID if not provided
      if (!user.employee_id) {
        user.employee_id = await User.generateEmployeeId(user.org_id);
      }
    },

    beforeUpdate: async (user, options) => {
      // Hash password if it's being updated
      if (user.changed('password_hash') && !user.password_hash.startsWith('$2a$')) {
        const salt = await bcrypt.genSalt(12);
        user.password_hash = await bcrypt.hash(user.password_hash, salt);
        user.password_salt = salt;
        user.password_changed_at = new Date();
      }
    }
  }
});

// Define associations
User.associate = function(models) {
  User.belongsTo(models.Organization, {
    foreignKey: 'org_id',
    as: 'Organization'
  });
};

// Static helper methods
User.generateEmployeeId = async function(orgId) {
  const org = await sequelize.models.Organization.findByPk(orgId);
  const orgCode = org?.org_code || 'ORG';

  const userCount = await this.count({ where: { org_id: orgId } });
  return `${orgCode}EMP${String(userCount + 1).padStart(4, '0')}`;
};

export default User;
