/**
 * Patient Management Controller
 * Enterprise-grade patient management with comprehensive analytics and features
 */

import { validationResult } from 'express-validator';
import { createLogger } from '../utils/logger.js';
import Patient from '../models/Patient.js';
import { Op } from 'sequelize';

const logger = createLogger('patient-controller');

/**
 * Create a new patient with comprehensive validation and analytics
 */
export const createPatient = async (req, res) => {
  const startTime = Date.now();

  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
        timing_ms: Date.now() - startTime
      });
    }

    const {
      patient_type = 'NEW',
      title,
      first_name,
      middle_name,
      last_name,
      date_of_birth,
      gender,
      blood_group,
      height_cm,
      weight_kg,
      mobile_primary,
      mobile_secondary,
      email,
      marital_status,
      occupation,
      address_current,
      address_permanent,
      same_as_current = true,
      emergency_contacts = [],
      known_allergies = [],
      chronic_conditions = [],
      current_medications = [],
      insurance_details = [],
      identification_type,
      identification_number,
      registration_source = 'Manual Entry'
    } = req.body;

    // Check for duplicate mobile number in organization
    const existingPatient = await Patient.findOne({
      where: {
        org_id: req.user.org_id,
        mobile_primary,
        status: 'Active'
      }
    });

    if (existingPatient) {
      return res.status(409).json({
        success: false,
        error: 'Patient with this mobile number already exists',
        existing_patient: {
          uhid: existingPatient.uhid,
          name: existingPatient.display_name
        },
        timing_ms: Date.now() - startTime
      });
    }

    // Prepare patient data
    const patientData = {
      org_id: req.user.org_id,
      patient_type,
      title,
      first_name,
      middle_name,
      last_name,
      date_of_birth,
      gender,
      blood_group,
      height_cm,
      weight_kg,
      mobile_primary,
      mobile_secondary,
      email,
      marital_status,
      occupation,
      address_current,
      address_permanent: same_as_current ? address_current : address_permanent,
      same_as_current,
      emergency_contacts,
      known_allergies,
      chronic_conditions,
      current_medications,
      insurance_details,
      identification_type,
      identification_number,
      registration_source,
      last_updated_by: req.user.id
    };

    // Create patient
    const patient = await Patient.create(patientData);

    const responseTime = Date.now() - startTime;

    // Log patient creation
    logger.info('Patient created successfully', {
      patient_id: patient.id,
      uhid: patient.uhid,
      org_id: req.user.org_id,
      created_by: req.user.id,
      timing_ms: responseTime
    });

    res.status(201).json({
      success: true,
      message: 'Patient created successfully',
      patient: {
        id: patient.id,
        uhid: patient.uhid,
        display_name: patient.display_name,
        mobile_primary: patient.mobile_primary,
        age_years: patient.age_years,
        gender: patient.gender,
        blood_group: patient.blood_group,
        status: patient.status
      },
      timing_ms: responseTime
    });

  } catch (error) {
    const responseTime = Date.now() - startTime;

    logger.error('Patient creation failed', {
      error: error.message,
      org_id: req.user?.org_id,
      user_id: req.user?.id,
      timing_ms: responseTime
    });

    res.status(500).json({
      success: false,
      error: 'Failed to create patient',
      timing_ms: responseTime
    });
  }
};

/**
 * Get patients with advanced search and filtering
 */
export const getPatients = async (req, res) => {
  const startTime = Date.now();

  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      gender,
      blood_group,
      age_min,
      age_max,
      status = 'Active',
      sort_by = 'created_at',
      sort_order = 'DESC'
    } = req.query;

    // Build search conditions
    const whereConditions = {
      org_id: req.user.org_id,
      status
    };

    // Text search across multiple fields
    if (search) {
      whereConditions[Op.or] = [
        { first_name: { [Op.iLike]: `%${search}%` } },
        { last_name: { [Op.iLike]: `%${search}%` } },
        { mobile_primary: { [Op.iLike]: `%${search}%` } },
        { uhid: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ];
    }

    // Filter by gender
    if (gender) {
      whereConditions.gender = gender;
    }

    // Filter by blood group
    if (blood_group) {
      whereConditions.blood_group = blood_group;
    }

    // Filter by age range
    if (age_min || age_max) {
      const ageConditions = {};
      if (age_min) ageConditions[Op.gte] = parseInt(age_min);
      if (age_max) ageConditions[Op.lte] = parseInt(age_max);
      whereConditions.age_years = ageConditions;
    }

    // Calculate pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Query patients
    const { count, rows: patients } = await Patient.findAndCountAll({
      where: whereConditions,
      limit: parseInt(limit),
      offset,
      order: [[sort_by, sort_order.toUpperCase()]],
      attributes: [
        'id', 'uhid', 'title', 'first_name', 'middle_name', 'last_name',
        'display_name', 'gender', 'age_years', 'blood_group', 'mobile_primary',
        'email', 'last_visit_date', 'total_visits', 'status', 'created_at'
      ]
    });

    const responseTime = Date.now() - startTime;

    // Calculate pagination metadata
    const totalPages = Math.ceil(count / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;

    logger.info('Patients retrieved', {
      org_id: req.user.org_id,
      total_count: count,
      page: parseInt(page),
      limit: parseInt(limit),
      search_term: search,
      timing_ms: responseTime
    });

    res.json({
      success: true,
      data: patients,
      pagination: {
        current_page: parseInt(page),
        total_pages: totalPages,
        total_count: count,
        has_next_page: hasNextPage,
        has_prev_page: hasPrevPage,
        limit: parseInt(limit)
      },
      timing_ms: responseTime
    });

  } catch (error) {
    const responseTime = Date.now() - startTime;

    logger.error('Failed to retrieve patients', {
      error: error.message,
      org_id: req.user?.org_id,
      timing_ms: responseTime
    });

    res.status(500).json({
      success: false,
      error: 'Failed to retrieve patients',
      timing_ms: responseTime
    });
  }
};

/**
 * Get patient by ID with full details
 */
export const getPatientById = async (req, res) => {
  const startTime = Date.now();

  try {
    const { id } = req.params;

    const patient = await Patient.findOne({
      where: {
        id,
        org_id: req.user.org_id
      }
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        error: 'Patient not found',
        timing_ms: Date.now() - startTime
      });
    }

    const responseTime = Date.now() - startTime;

    logger.info('Patient retrieved by ID', {
      patient_id: patient.id,
      uhid: patient.uhid,
      org_id: req.user.org_id,
      accessed_by: req.user.id,
      timing_ms: responseTime
    });

    res.json({
      success: true,
      patient,
      timing_ms: responseTime
    });

  } catch (error) {
    const responseTime = Date.now() - startTime;

    logger.error('Failed to retrieve patient', {
      error: error.message,
      patient_id: req.params.id,
      org_id: req.user?.org_id,
      timing_ms: responseTime
    });

    res.status(500).json({
      success: false,
      error: 'Failed to retrieve patient',
      timing_ms: responseTime
    });
  }
};

/**
 * Update patient information
 */
export const updatePatient = async (req, res) => {
  const startTime = Date.now();

  try {
    const { id } = req.params;

    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
        timing_ms: Date.now() - startTime
      });
    }

    const patient = await Patient.findOne({
      where: {
        id,
        org_id: req.user.org_id
      }
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        error: 'Patient not found',
        timing_ms: Date.now() - startTime
      });
    }

    // Update patient data
    const updateData = {
      ...req.body,
      last_updated_by: req.user.id
    };

    await patient.update(updateData);

    const responseTime = Date.now() - startTime;

    logger.info('Patient updated successfully', {
      patient_id: patient.id,
      uhid: patient.uhid,
      org_id: req.user.org_id,
      updated_by: req.user.id,
      timing_ms: responseTime
    });

    res.json({
      success: true,
      message: 'Patient updated successfully',
      patient: {
        id: patient.id,
        uhid: patient.uhid,
        display_name: patient.display_name,
        mobile_primary: patient.mobile_primary,
        age_years: patient.age_years,
        gender: patient.gender,
        blood_group: patient.blood_group,
        status: patient.status
      },
      timing_ms: responseTime
    });

  } catch (error) {
    const responseTime = Date.now() - startTime;

    logger.error('Patient update failed', {
      error: error.message,
      patient_id: req.params.id,
      org_id: req.user?.org_id,
      timing_ms: responseTime
    });

    res.status(500).json({
      success: false,
      error: 'Failed to update patient',
      timing_ms: responseTime
    });
  }
};

/**
 * Get patient statistics for dashboard
 */
export const getPatientStats = async (req, res) => {
  const startTime = Date.now();

  try {
    const { timeframe = '30d' } = req.query;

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
      case '1y':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // Get comprehensive statistics
    const [
      totalPatients,
      activePatients,
      newPatients,
      genderDistribution,
      ageDistribution,
      bloodGroupDistribution
    ] = await Promise.all([
      // Total patients
      Patient.count({
        where: { org_id: req.user.org_id }
      }),

      // Active patients
      Patient.count({
        where: {
          org_id: req.user.org_id,
          status: 'Active'
        }
      }),

      // New patients in timeframe
      Patient.count({
        where: {
          org_id: req.user.org_id,
          created_at: { [Op.gte]: startDate }
        }
      }),

      // Gender distribution
      Patient.findAll({
        where: { org_id: req.user.org_id, status: 'Active' },
        attributes: [
          'gender',
          [Patient.sequelize.fn('COUNT', Patient.sequelize.col('id')), 'count']
        ],
        group: ['gender'],
        raw: true
      }),

      // Age distribution
      Patient.findAll({
        where: { org_id: req.user.org_id, status: 'Active' },
        attributes: [
          [Patient.sequelize.literal(`
            CASE
              WHEN age_years < 18 THEN 'Under 18'
              WHEN age_years BETWEEN 18 AND 30 THEN '18-30'
              WHEN age_years BETWEEN 31 AND 50 THEN '31-50'
              WHEN age_years BETWEEN 51 AND 70 THEN '51-70'
              ELSE 'Over 70'
            END
          `), 'age_group'],
          [Patient.sequelize.fn('COUNT', Patient.sequelize.col('id')), 'count']
        ],
        group: ['age_group'],
        raw: true
      }),

      // Blood group distribution
      Patient.findAll({
        where: {
          org_id: req.user.org_id,
          status: 'Active',
          blood_group: { [Op.ne]: null }
        },
        attributes: [
          'blood_group',
          [Patient.sequelize.fn('COUNT', Patient.sequelize.col('id')), 'count']
        ],
        group: ['blood_group'],
        raw: true
      })
    ]);

    const responseTime = Date.now() - startTime;

    const stats = {
      overview: {
        total_patients: totalPatients,
        active_patients: activePatients,
        new_patients: newPatients,
        inactive_patients: totalPatients - activePatients
      },
      demographics: {
        gender: genderDistribution.reduce((acc, item) => {
          acc[item.gender] = parseInt(item.count);
          return acc;
        }, {}),
        age_groups: ageDistribution.reduce((acc, item) => {
          acc[item.age_group] = parseInt(item.count);
          return acc;
        }, {}),
        blood_groups: bloodGroupDistribution.reduce((acc, item) => {
          acc[item.blood_group] = parseInt(item.count);
          return acc;
        }, {})
      },
      timeframe,
      generated_at: new Date().toISOString()
    };

    logger.info('Patient statistics generated', {
      org_id: req.user.org_id,
      timeframe,
      total_patients: totalPatients,
      timing_ms: responseTime
    });

    res.json({
      success: true,
      statistics: stats,
      timing_ms: responseTime
    });

  } catch (error) {
    const responseTime = Date.now() - startTime;

    logger.error('Failed to generate patient statistics', {
      error: error.message,
      org_id: req.user?.org_id,
      timing_ms: responseTime
    });

    res.status(500).json({
      success: false,
      error: 'Failed to generate statistics',
      timing_ms: responseTime
    });
  }
};

/**
 * Search patients with advanced filters
 */
export const searchPatients = async (req, res) => {
  const startTime = Date.now();

  try {
    const { q: searchTerm, limit = 10 } = req.query;

    if (!searchTerm || searchTerm.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Search term must be at least 2 characters',
        timing_ms: Date.now() - startTime
      });
    }

    const patients = await Patient.findAll({
      where: {
        org_id: req.user.org_id,
        status: 'Active',
        [Op.or]: [
          { first_name: { [Op.iLike]: `%${searchTerm}%` } },
          { last_name: { [Op.iLike]: `%${searchTerm}%` } },
          { mobile_primary: { [Op.iLike]: `%${searchTerm}%` } },
          { uhid: { [Op.iLike]: `%${searchTerm}%` } },
          { email: { [Op.iLike]: `%${searchTerm}%` } }
        ]
      },
      limit: parseInt(limit),
      attributes: [
        'id', 'uhid', 'display_name', 'mobile_primary', 'age_years', 'gender'
      ],
      order: [['first_name', 'ASC']]
    });

    const responseTime = Date.now() - startTime;

    res.json({
      success: true,
      results: patients,
      count: patients.length,
      search_term: searchTerm,
      timing_ms: responseTime
    });

  } catch (error) {
    const responseTime = Date.now() - startTime;

    logger.error('Patient search failed', {
      error: error.message,
      search_term: req.query.q,
      org_id: req.user?.org_id,
      timing_ms: responseTime
    });

    res.status(500).json({
      success: false,
      error: 'Search failed',
      timing_ms: responseTime
    });
  }
};

export default {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
  getPatientStats,
  searchPatients
};