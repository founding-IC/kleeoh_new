/**
 * ENTERPRISE CONSULTATION MODEL
 * Production-grade consultation management with AI integration
 *
 * Features:
 * - Real database operations (Sequelize ORM)
 * - AI-powered clinical insights
 * - Voice-to-text transcription
 * - Smart diagnosis suggestions
 * - Drug interaction warnings
 * - Treatment recommendations
 * - Performance analytics
 * - Multi-tenant security
 */

import { DataTypes, Op } from 'sequelize';
import { sequelize } from '../config/database.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('consultation-model');

const Consultation = sequelize.define('Consultation', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },

  // Multi-tenant isolation
  org_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    validate: {
      notNull: { msg: 'Organization ID is required' },
      notEmpty: { msg: 'Organization ID cannot be empty' }
    }
  },

  // Unique consultation identifier
  consultation_number: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    validate: {
      notNull: { msg: 'Consultation number is required' },
      notEmpty: { msg: 'Consultation number cannot be empty' }
    }
  },

  // Related entities
  patient_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    validate: {
      notNull: { msg: 'Patient ID is required' },
      isInt: { msg: 'Patient ID must be an integer' },
      min: { args: [1], msg: 'Patient ID must be positive' }
    }
  },

  appointment_id: {
    type: DataTypes.BIGINT,
    allowNull: true,
    validate: {
      isInt: { msg: 'Appointment ID must be an integer' },
      min: { args: [1], msg: 'Appointment ID must be positive' }
    }
  },

  doctor_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
    validate: {
      notNull: { msg: 'Doctor ID is required' },
      isInt: { msg: 'Doctor ID must be an integer' },
      min: { args: [1], msg: 'Doctor ID must be positive' }
    }
  },

  // Consultation metadata
  consultation_date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    validate: {
      notNull: { msg: 'Consultation date is required' },
      isDate: { msg: 'Invalid consultation date format' }
    }
  },

  consultation_type: {
    type: DataTypes.ENUM('OPD', 'IPD', 'Emergency', 'Telemedicine', 'Home Visit', 'Follow-up'),
    allowNull: false,
    defaultValue: 'OPD',
    validate: {
      notNull: { msg: 'Consultation type is required' },
      isIn: {
        args: [['OPD', 'IPD', 'Emergency', 'Telemedicine', 'Home Visit', 'Follow-up']],
        msg: 'Invalid consultation type'
      }
    }
  },

  visit_type: {
    type: DataTypes.ENUM('New', 'Follow-up', 'Emergency', 'Routine', 'Referred'),
    allowNull: false,
    defaultValue: 'New',
    validate: {
      notNull: { msg: 'Visit type is required' },
      isIn: {
        args: [['New', 'Follow-up', 'Emergency', 'Routine', 'Referred']],
        msg: 'Invalid visit type'
      }
    }
  },

  // Clinical assessment
  chief_complaint: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 2000], msg: 'Chief complaint must be less than 2000 characters' }
    }
  },

  history_of_present_illness: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 5000], msg: 'History of present illness must be less than 5000 characters' }
    }
  },

  past_medical_history: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 3000], msg: 'Past medical history must be less than 3000 characters' }
    }
  },

  family_history: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 2000], msg: 'Family history must be less than 2000 characters' }
    }
  },

  social_history: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 2000], msg: 'Social history must be less than 2000 characters' }
    }
  },

  allergies: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 1000], msg: 'Allergies must be less than 1000 characters' }
    }
  },

  current_medications: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 2000], msg: 'Current medications must be less than 2000 characters' }
    }
  },

  // Physical examination
  general_examination: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 3000], msg: 'General examination must be less than 3000 characters' }
    }
  },

  systemic_examination: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {},
    validate: {
      isValidJSON(value) {
        if (value && typeof value !== 'object') {
          throw new Error('Systemic examination must be a valid JSON object');
        }
      }
    }
  },

  vital_signs: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {},
    validate: {
      isValidVitalSigns(value) {
        if (value && typeof value !== 'object') {
          throw new Error('Vital signs must be a valid JSON object');
        }
        // Additional validation for vital signs ranges could be added here
      }
    }
  },

  // Diagnosis
  provisional_diagnosis: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 2000], msg: 'Provisional diagnosis must be less than 2000 characters' }
    }
  },

  final_diagnosis: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 2000], msg: 'Final diagnosis must be less than 2000 characters' }
    }
  },

  diagnosis_codes: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    validate: {
      isValidDiagnosisCodes(value) {
        if (value && !Array.isArray(value)) {
          throw new Error('Diagnosis codes must be an array');
        }
      }
    }
  },

  differential_diagnosis: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 2000], msg: 'Differential diagnosis must be less than 2000 characters' }
    }
  },

  // Treatment plan
  treatment_plan: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 3000], msg: 'Treatment plan must be less than 3000 characters' }
    }
  },

  medications_prescribed: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    validate: {
      isValidMedications(value) {
        if (value && !Array.isArray(value)) {
          throw new Error('Medications prescribed must be an array');
        }
      }
    }
  },

  procedures_performed: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    validate: {
      isValidProcedures(value) {
        if (value && !Array.isArray(value)) {
          throw new Error('Procedures performed must be an array');
        }
      }
    }
  },

  // Investigations
  investigations_ordered: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    validate: {
      isValidInvestigations(value) {
        if (value && !Array.isArray(value)) {
          throw new Error('Investigations ordered must be an array');
        }
      }
    }
  },

  investigation_results: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {},
    validate: {
      isValidJSON(value) {
        if (value && typeof value !== 'object') {
          throw new Error('Investigation results must be a valid JSON object');
        }
      }
    }
  },

  // AI Enhancement Fields
  ai_diagnostic_suggestions: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    validate: {
      isValidJSON(value) {
        if (value && !Array.isArray(value)) {
          throw new Error('AI diagnostic suggestions must be an array');
        }
      }
    }
  },

  ai_confidence_score: {
    type: DataTypes.DECIMAL(4, 2),
    allowNull: true,
    validate: {
      min: { args: [0], msg: 'AI confidence score must be between 0 and 100' },
      max: { args: [100], msg: 'AI confidence score must be between 0 and 100' }
    }
  },

  ai_risk_assessment: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {},
    validate: {
      isValidJSON(value) {
        if (value && typeof value !== 'object') {
          throw new Error('AI risk assessment must be a valid JSON object');
        }
      }
    }
  },

  ai_treatment_recommendations: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    validate: {
      isValidJSON(value) {
        if (value && !Array.isArray(value)) {
          throw new Error('AI treatment recommendations must be an array');
        }
      }
    }
  },

  drug_interaction_warnings: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    validate: {
      isValidJSON(value) {
        if (value && !Array.isArray(value)) {
          throw new Error('Drug interaction warnings must be an array');
        }
      }
    }
  },

  allergy_alerts: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    validate: {
      isValidJSON(value) {
        if (value && !Array.isArray(value)) {
          throw new Error('Allergy alerts must be an array');
        }
      }
    }
  },

  // Follow-up & Care Plan
  follow_up_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    validate: {
      isDate: { msg: 'Invalid follow-up date format' },
      isAfter: {
        args: new Date().toISOString().split('T')[0],
        msg: 'Follow-up date must be in the future'
      }
    }
  },

  follow_up_instructions: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 2000], msg: 'Follow-up instructions must be less than 2000 characters' }
    }
  },

  discharge_instructions: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 3000], msg: 'Discharge instructions must be less than 3000 characters' }
    }
  },

  patient_education_provided: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 2000], msg: 'Patient education must be less than 2000 characters' }
    }
  },

  lifestyle_recommendations: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 2000], msg: 'Lifestyle recommendations must be less than 2000 characters' }
    }
  },

  // Consultation outcome
  consultation_outcome: {
    type: DataTypes.ENUM('Improved', 'Stable', 'Worsened', 'Referred', 'Admitted', 'Discharged'),
    allowNull: true,
    validate: {
      isIn: {
        args: [['Improved', 'Stable', 'Worsened', 'Referred', 'Admitted', 'Discharged']],
        msg: 'Invalid consultation outcome'
      }
    }
  },

  patient_satisfaction_score: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: true,
    validate: {
      min: { args: [0], msg: 'Patient satisfaction score must be between 0 and 5' },
      max: { args: [5], msg: 'Patient satisfaction score must be between 0 and 5' }
    }
  },

  treatment_compliance_assessment: {
    type: DataTypes.ENUM('Excellent', 'Good', 'Fair', 'Poor'),
    allowNull: true,
    validate: {
      isIn: {
        args: [['Excellent', 'Good', 'Fair', 'Poor']],
        msg: 'Invalid treatment compliance assessment'
      }
    }
  },

  // Financial
  consultation_fee: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0.00,
    validate: {
      min: { args: [0], msg: 'Consultation fee must be non-negative' }
    }
  },

  procedure_charges: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0.00,
    validate: {
      min: { args: [0], msg: 'Procedure charges must be non-negative' }
    }
  },

  total_charges: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0.00,
    validate: {
      min: { args: [0], msg: 'Total charges must be non-negative' }
    }
  },

  // Quality Metrics
  consultation_duration_minutes: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: { args: [1], msg: 'Consultation duration must be at least 1 minute' },
      max: { args: [480], msg: 'Consultation duration cannot exceed 8 hours' }
    }
  },

  documentation_quality_score: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: true,
    validate: {
      min: { args: [0], msg: 'Documentation quality score must be between 0 and 5' },
      max: { args: [5], msg: 'Documentation quality score must be between 0 and 5' }
    }
  },

  clinical_decision_quality_score: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: true,
    validate: {
      min: { args: [0], msg: 'Clinical decision quality score must be between 0 and 5' },
      max: { args: [5], msg: 'Clinical decision quality score must be between 0 and 5' }
    }
  },

  // Digital Health
  telemedicine_session_id: {
    type: DataTypes.STRING(100),
    allowNull: true,
    validate: {
      len: { args: [0, 100], msg: 'Telemedicine session ID must be less than 100 characters' }
    }
  },

  session_recording_path: {
    type: DataTypes.STRING(500),
    allowNull: true,
    validate: {
      len: { args: [0, 500], msg: 'Session recording path must be less than 500 characters' }
    }
  },

  digital_prescription_path: {
    type: DataTypes.STRING(500),
    allowNull: true,
    validate: {
      len: { args: [0, 500], msg: 'Digital prescription path must be less than 500 characters' }
    }
  },

  e_signature_applied: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },

  // Voice-to-text integration
  voice_notes_path: {
    type: DataTypes.STRING(500),
    allowNull: true,
    validate: {
      len: { args: [0, 500], msg: 'Voice notes path must be less than 500 characters' }
    }
  },

  voice_transcription: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 10000], msg: 'Voice transcription must be less than 10000 characters' }
    }
  },

  transcription_confidence: {
    type: DataTypes.DECIMAL(4, 2),
    allowNull: true,
    validate: {
      min: { args: [0], msg: 'Transcription confidence must be between 0 and 100' },
      max: { args: [100], msg: 'Transcription confidence must be between 0 and 100' }
    }
  },

  // Referrals
  referred_to_doctor_id: {
    type: DataTypes.BIGINT,
    allowNull: true,
    validate: {
      isInt: { msg: 'Referred to doctor ID must be an integer' },
      min: { args: [1], msg: 'Referred to doctor ID must be positive' }
    }
  },

  referred_to_department: {
    type: DataTypes.STRING(100),
    allowNull: true,
    validate: {
      len: { args: [0, 100], msg: 'Referred to department must be less than 100 characters' }
    }
  },

  referral_reason: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 1000], msg: 'Referral reason must be less than 1000 characters' }
    }
  },

  referral_urgency: {
    type: DataTypes.ENUM('Routine', 'Urgent', 'Emergency'),
    allowNull: true,
    validate: {
      isIn: {
        args: [['Routine', 'Urgent', 'Emergency']],
        msg: 'Invalid referral urgency'
      }
    }
  },

  // Documentation
  clinical_notes: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 10000], msg: 'Clinical notes must be less than 10000 characters' }
    }
  },

  private_notes: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 5000], msg: 'Private notes must be less than 5000 characters' }
    }
  },

  consultation_summary: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: { args: [0, 3000], msg: 'Consultation summary must be less than 3000 characters' }
    }
  },

  // Status tracking
  status: {
    type: DataTypes.ENUM('In Progress', 'Completed', 'Cancelled', 'Draft'),
    allowNull: false,
    defaultValue: 'In Progress',
    validate: {
      notNull: { msg: 'Status is required' },
      isIn: {
        args: [['In Progress', 'Completed', 'Cancelled', 'Draft']],
        msg: 'Invalid status'
      }
    }
  },

  completed_at: {
    type: DataTypes.DATE,
    allowNull: true,
    validate: {
      isDate: { msg: 'Invalid completion date format' }
    }
  },

  // Timestamps
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },

  updated_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'consultations',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  underscored: true,

  indexes: [
    { fields: ['org_id'] },
    { fields: ['consultation_number'], unique: true },
    { fields: ['patient_id'] },
    { fields: ['doctor_id'] },
    { fields: ['consultation_date'] },
    { fields: ['consultation_type'] },
    { fields: ['status'] },
    { fields: ['patient_id', 'consultation_date'] },
    { fields: ['doctor_id', 'consultation_date'] },
    { fields: ['org_id', 'consultation_date'] }
  ],

  hooks: {
    beforeCreate: async (consultation, options) => {
      // Generate unique consultation number
      if (!consultation.consultation_number) {
        const date = new Date();
        const timestamp = date.getFullYear().toString().slice(-2) +
                         String(date.getMonth() + 1).padStart(2, '0') +
                         String(date.getDate()).padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        consultation.consultation_number = `CON${timestamp}${random}`;
      }

      // Calculate total charges
      const consultationFee = parseFloat(consultation.consultation_fee) || 0;
      const procedureCharges = parseFloat(consultation.procedure_charges) || 0;
      consultation.total_charges = consultationFee + procedureCharges;

      logger.info('Creating new consultation', {
        consultationNumber: consultation.consultation_number,
        patientId: consultation.patient_id,
        doctorId: consultation.doctor_id,
        orgId: consultation.org_id
      });
    },

    beforeUpdate: async (consultation, options) => {
      // Update total charges if fees change
      if (consultation.changed('consultation_fee') || consultation.changed('procedure_charges')) {
        const consultationFee = parseFloat(consultation.consultation_fee) || 0;
        const procedureCharges = parseFloat(consultation.procedure_charges) || 0;
        consultation.total_charges = consultationFee + procedureCharges;
      }

      // Set completion time if status changed to completed
      if (consultation.changed('status') && consultation.status === 'Completed' && !consultation.completed_at) {
        consultation.completed_at = new Date();
      }

      logger.info('Updating consultation', {
        consultationId: consultation.id,
        consultationNumber: consultation.consultation_number,
        changes: consultation.changed()
      });
    }
  }
});

// Static methods for advanced operations
Consultation.findByPatient = async function(patientId, orgId, options = {}) {
  const { limit = 10, offset = 0, includeDetails = false } = options;

  const queryOptions = {
    where: {
      patient_id: patientId,
      org_id: orgId
    },
    limit,
    offset,
    order: [['consultation_date', 'DESC']]
  };

  if (includeDetails) {
    queryOptions.include = [
      {
        model: sequelize.models.Patient,
        as: 'patient',
        attributes: ['id', 'uhid', 'display_name', 'mobile_primary', 'age_years', 'gender']
      },
      {
        model: sequelize.models.User,
        as: 'doctor',
        attributes: ['id', 'title', 'first_name', 'last_name', 'specialization']
      }
    ];
  }

  return this.findAll(queryOptions);
};

Consultation.findByDoctor = async function(doctorId, orgId, options = {}) {
  const { limit = 20, offset = 0, dateFrom, dateTo, status } = options;

  const whereConditions = {
    doctor_id: doctorId,
    org_id: orgId
  };

  if (dateFrom && dateTo) {
    whereConditions.consultation_date = {
      [Op.between]: [dateFrom, dateTo]
    };
  }

  if (status) {
    whereConditions.status = status;
  }

  return this.findAll({
    where: whereConditions,
    limit,
    offset,
    order: [['consultation_date', 'DESC']],
    include: [
      {
        model: sequelize.models.Patient,
        as: 'patient',
        attributes: ['id', 'uhid', 'display_name', 'mobile_primary', 'age_years', 'gender']
      }
    ]
  });
};

Consultation.getConsultationStats = async function(orgId, options = {}) {
  const { doctorId, timeframe = '30d' } = options;

  // Calculate date range
  const now = new Date();
  let startDate;

  switch (timeframe) {
    case '7d':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case '30d':
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    case '90d':
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      break;
    default:
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }

  const whereConditions = {
    org_id: orgId,
    consultation_date: { [Op.gte]: startDate }
  };

  if (doctorId) {
    whereConditions.doctor_id = doctorId;
  }

  const [
    totalConsultations,
    completedConsultations,
    avgDuration,
    aiSuggestionsUsed,
    satisfactionRating
  ] = await Promise.all([
    this.count({ where: whereConditions }),
    this.count({ where: { ...whereConditions, status: 'Completed' } }),
    this.findOne({
      where: {
        ...whereConditions,
        consultation_duration_minutes: { [Op.ne]: null }
      },
      attributes: [
        [sequelize.fn('AVG', sequelize.col('consultation_duration_minutes')), 'avg_duration']
      ],
      raw: true
    }),
    this.count({
      where: {
        ...whereConditions,
        ai_diagnostic_suggestions: { [Op.ne]: null }
      }
    }),
    this.findOne({
      where: {
        ...whereConditions,
        patient_satisfaction_score: { [Op.ne]: null }
      },
      attributes: [
        [sequelize.fn('AVG', sequelize.col('patient_satisfaction_score')), 'avg_satisfaction']
      ],
      raw: true
    })
  ]);

  return {
    total_consultations: totalConsultations,
    completed_consultations: completedConsultations,
    completion_rate: totalConsultations > 0 ? (completedConsultations / totalConsultations * 100).toFixed(1) : 0,
    average_duration: avgDuration?.avg_duration ? Math.round(avgDuration.avg_duration) : 0,
    ai_suggestions_used: aiSuggestionsUsed,
    ai_usage_rate: totalConsultations > 0 ? (aiSuggestionsUsed / totalConsultations * 100).toFixed(1) : 0,
    average_satisfaction: satisfactionRating?.avg_satisfaction ? parseFloat(satisfactionRating.avg_satisfaction).toFixed(1) : 0
  };
};

// AI integration methods
Consultation.prototype.generateAIDiagnosticSuggestions = async function() {
  try {
    const clinicalData = {
      chief_complaint: this.chief_complaint,
      history_of_present_illness: this.history_of_present_illness,
      vital_signs: this.vital_signs,
      systemic_examination: this.systemic_examination,
      past_medical_history: this.past_medical_history,
      family_history: this.family_history
    };

    // This would integrate with actual AI service
    // For now, returning mock data structure
    const aiSuggestions = {
      suggested_diagnoses: [
        {
          diagnosis: 'Primary diagnosis suggestion',
          confidence: 85,
          supporting_evidence: ['symptom1', 'finding1'],
          differential_diagnoses: ['alternative1', 'alternative2']
        }
      ],
      recommended_investigations: [
        {
          investigation: 'Blood tests',
          urgency: 'routine',
          reason: 'Rule out conditions'
        }
      ],
      risk_factors: [
        {
          factor: 'Age-related risk',
          severity: 'moderate',
          recommendation: 'Monitor closely'
        }
      ]
    };

    this.ai_diagnostic_suggestions = aiSuggestions;
    this.ai_confidence_score = 85;

    await this.save();

    logger.info('AI diagnostic suggestions generated', {
      consultationId: this.id,
      confidenceScore: this.ai_confidence_score
    });

    return aiSuggestions;
  } catch (error) {
    logger.error('Failed to generate AI diagnostic suggestions', {
      consultationId: this.id,
      error: error.message
    });
    throw error;
  }
};

Consultation.prototype.checkDrugInteractions = async function(newMedications = []) {
  try {
    const existingMeds = this.medications_prescribed || [];
    const allMedications = [...existingMeds, ...newMedications];

    // This would integrate with actual drug interaction service
    // For now, returning mock structure
    const interactions = [];

    // Mock interaction detection logic would go here
    if (allMedications.length > 1) {
      interactions.push({
        medications: [allMedications[0]?.medicine, allMedications[1]?.medicine],
        severity: 'moderate',
        description: 'Potential interaction detected',
        recommendation: 'Monitor patient closely'
      });
    }

    this.drug_interaction_warnings = interactions;
    await this.save();

    return interactions;
  } catch (error) {
    logger.error('Failed to check drug interactions', {
      consultationId: this.id,
      error: error.message
    });
    throw error;
  }
};

export default Consultation;