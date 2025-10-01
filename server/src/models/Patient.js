import { DataTypes, Model, Op } from 'sequelize';
import { sequelize } from '../config/database.js';
import crypto from 'crypto';

class Patient extends Model {
  /**
   * Generate UHID for new patient
   */
  static generateUHID(orgCode = 'KLO') {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${orgCode}${timestamp}${random}`;
  }

  /**
   * Calculate age from date of birth
   */
  getAge() {
    if (!this.date_of_birth) {
      return null;
    }

    const today = new Date();
    const birthDate = new Date(this.date_of_birth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  }

  /**
   * Generate QR code hash for patient
   */
  generateQRHash() {
    const data = `${this.id}-${this.uhid}-${this.org_id}-${Date.now()}`;
    return crypto.createHash('sha256').update(data).digest('hex').substring(0, 32);
  }

  /**
   * Check if patient meets criteria for feature access
   */
  canAccessFeature(feature) {
    switch (feature) {
    case 'QR_HEALTH_RECORDS':
      return this.mobile_health_enabled && this.privacy_consent;
    case 'TELEMEDICINE':
      return this.status === 'active' && this.mobile_health_enabled;
    default:
      return true;
    }
  }

  /**
   * Get patient's risk score
   */
  calculateRiskScore() {
    let score = 0;

    // Age factor
    const age = this.getAge();
    if (age > 65) {
      score += 20;
    } else if (age > 45) {
      score += 10;
    }

    // Chronic conditions factor
    if (this.chronic_conditions && this.chronic_conditions.length > 0) {
      score += this.chronic_conditions.length * 15;
    }

    // Allergy factor
    if (this.allergies && this.allergies.length > 0) {
      score += this.allergies.length * 5;
    }

    // Emergency visits factor
    if (this.emergency_visits > 3) {
      score += 25;
    } else if (this.emergency_visits > 1) {
      score += 10;
    }

    return Math.min(score, 100); // Cap at 100
  }

  /**
   * Get patient summary for QR code
   */
  getEmergencyInfo() {
    return {
      uhid: this.uhid,
      firstName: this.first_name,
      lastName: this.last_name,
      bloodGroup: this.blood_group,
      allergies: this.allergies || [],
      chronicConditions: this.chronic_conditions || [],
      emergencyContact: this.emergency_contact,
      medicalAlerts: this.medical_alerts || []
    };
  }
}

// Define the Patient model schema
Patient.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  // Organization reference
  org_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'organizations',
      key: 'id'
    }
  },

  // Unique Health ID
  uhid: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },

  // Personal Information
  first_name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },

  last_name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },

  date_of_birth: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },

  gender: {
    type: DataTypes.ENUM('Male', 'Female', 'Other'),
    allowNull: false
  },

  blood_group: {
    type: DataTypes.ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'),
    allowNull: true
  },

  // Contact Information
  mobile_primary: {
    type: DataTypes.STRING(20),
    allowNull: false
  },

  mobile_secondary: {
    type: DataTypes.STRING(20),
    allowNull: true
  },

  email: {
    type: DataTypes.STRING(255),
    allowNull: true,
    validate: {
      isEmail: true
    }
  },

  // Address Information
  address_line_1: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  address_line_2: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  city: {
    type: DataTypes.STRING(100),
    allowNull: true
  },

  state: {
    type: DataTypes.STRING(100),
    allowNull: true
  },

  pincode: {
    type: DataTypes.STRING(10),
    allowNull: true
  },

  country: {
    type: DataTypes.STRING(100),
    allowNull: true,
    defaultValue: 'India'
  },

  // Emergency Contact
  emergency_contact: {
    type: DataTypes.JSON,
    allowNull: true
    // Structure: { name, relationship, phone, email }
  },

  // Medical Information
  allergies: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },

  chronic_conditions: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },

  medical_alerts: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },

  // Insurance Information
  insurance_provider: {
    type: DataTypes.STRING(255),
    allowNull: true
  },

  insurance_policy_number: {
    type: DataTypes.STRING(100),
    allowNull: true
  },

  insurance_expiry_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },

  // Patient Status
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'deceased'),
    allowNull: false,
    defaultValue: 'active'
  },

  patient_type: {
    type: DataTypes.ENUM('opd', 'ipd', 'emergency'),
    allowNull: true
  },

  // Photo and Documents
  photo_path: {
    type: DataTypes.STRING(500),
    allowNull: true
  },

  photo_uploaded_at: {
    type: DataTypes.DATE,
    allowNull: true
  },

  // QR Code and Digital Health
  qr_code_hash: {
    type: DataTypes.STRING(64),
    allowNull: true,
    unique: true
  },

  mobile_health_enabled: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },

  privacy_consent: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },

  // Analytics and Tracking
  last_visit_date: {
    type: DataTypes.DATE,
    allowNull: true
  },

  total_visits: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },

  emergency_visits: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },

  risk_score: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 0,
      max: 100
    }
  },

  // Registration Information
  registration_source: {
    type: DataTypes.ENUM('walk_in', 'online', 'referral', 'emergency'),
    allowNull: false,
    defaultValue: 'walk_in'
  },

  referring_doctor: {
    type: DataTypes.STRING(255),
    allowNull: true
  },

  // Preferences
  preferred_language: {
    type: DataTypes.STRING(50),
    allowNull: true,
    defaultValue: 'English'
  },

  communication_preferences: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {
      sms: true,
      email: true,
      whatsapp: false,
      push_notifications: true
    }
  },

  // Metadata
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },

  tags: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  }
}, {
  sequelize,
  modelName: 'Patient',
  tableName: 'patients',
  timestamps: true,
  paranoid: true, // Soft deletes
  underscored: true,

  // Indexes for performance
  indexes: [
    {
      fields: ['org_id']
    },
    {
      fields: ['uhid'],
      unique: true
    },
    {
      fields: ['mobile_primary']
    },
    {
      fields: ['email']
    },
    {
      fields: ['status']
    },
    {
      fields: ['last_visit_date']
    },
    {
      fields: ['qr_code_hash'],
      unique: true,
      where: {
        qr_code_hash: {
          [Op.ne]: null
        }
      }
    },
    {
      // Composite index for efficient searches
      fields: ['org_id', 'status', 'patient_type']
    }
  ],

  // Hooks for business logic
  hooks: {
    beforeCreate: async patient => {
      // Generate UHID if not provided
      if (!patient.uhid) {
        patient.uhid = Patient.generateUHID();
      }

      // Calculate initial risk score
      patient.risk_score = patient.calculateRiskScore();
    },

    beforeUpdate: async patient => {
      // Recalculate risk score if relevant fields changed
      if (patient.changed('chronic_conditions') ||
          patient.changed('allergies') ||
          patient.changed('emergency_visits')) {
        patient.risk_score = patient.calculateRiskScore();
      }
    }
  },

  // Validation
  validate: {
    // Ensure emergency contact has required fields if provided
    emergencyContactValid() {
      if (this.emergency_contact) {
        const contact = this.emergency_contact;
        if (!contact.name || !contact.phone) {
          throw new Error('Emergency contact must have name and phone');
        }
      }
    },

    // Ensure insurance policy number is provided if provider is set
    insuranceValid() {
      if (this.insurance_provider && !this.insurance_policy_number) {
        throw new Error('Insurance policy number required when provider is set');
      }
    }
  }
});

export default Patient;
