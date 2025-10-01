/**
 * Patient Management Routes
 * Enterprise-grade patient management with comprehensive features
 */

import express from 'express';
import { authenticateToken, rateLimitWithAnalytics } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validation.js';
import {
  createPatientValidation,
  updatePatientValidation,
  patientIdValidation,
  searchPatientsValidation,
  patientStatsValidation
} from '../middleware/patientValidation.js';
import {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
  getPatientStats,
  searchPatients
} from '../controllers/patientController.js';
import { createLogger } from '../utils/logger.js';

const router = express.Router();
const logger = createLogger('patient-routes');

/**
 * Rate limiting for patient operations
 */
const patientRateLimit = rateLimitWithAnalytics({
  requests: 100, // 100 requests per window
  window: 15 * 60 * 1000, // 15 minutes
  skipSuccessfulRequests: false
});

const searchRateLimit = rateLimitWithAnalytics({
  requests: 200, // Higher limit for search operations
  window: 15 * 60 * 1000, // 15 minutes
  skipSuccessfulRequests: true
});

/**
 * @route   POST /api/patients
 * @desc    Create a new patient
 * @access  Private (Doctor, Admin, Receptionist)
 * @analytics Patient creation timing and validation metrics
 */
router.post('/',
  patientRateLimit,
  authenticateToken,
  createPatientValidation,
  handleValidationErrors,
  async (req, res, next) => {
    const startTime = Date.now();

    // Log patient creation attempt
    logger.info('Patient creation attempt', {
      user_id: req.user?.id,
      org_id: req.user?.org_id,
      ip_address: req.ip,
      user_agent: req.get('User-Agent'),
      patient_type: req.body.patient_type,
      timestamp: new Date().toISOString()
    });

    req.startTime = startTime;
    next();
  },
  createPatient
);

/**
 * @route   GET /api/patients
 * @desc    Get patients with filtering and pagination
 * @access  Private (All authenticated users)
 * @analytics Patient listing timing and filter usage
 */
router.get('/',
  searchRateLimit,
  authenticateToken,
  searchPatientsValidation,
  handleValidationErrors,
  async (req, res, next) => {
    const startTime = Date.now();

    logger.info('Patient listing request', {
      user_id: req.user?.id,
      org_id: req.user?.org_id,
      filters: {
        search: req.query.search,
        gender: req.query.gender,
        blood_group: req.query.blood_group,
        age_min: req.query.age_min,
        age_max: req.query.age_max,
        status: req.query.status
      },
      pagination: {
        page: req.query.page,
        limit: req.query.limit
      },
      timestamp: new Date().toISOString()
    });

    req.startTime = startTime;
    next();
  },
  getPatients
);

/**
 * @route   GET /api/patients/search
 * @desc    Quick search patients for autocomplete
 * @access  Private (All authenticated users)
 * @analytics Search performance and usage patterns
 */
router.get('/search',
  searchRateLimit,
  authenticateToken,
  async (req, res, next) => {
    const startTime = Date.now();

    logger.info('Patient search request', {
      user_id: req.user?.id,
      org_id: req.user?.org_id,
      search_term: req.query.q,
      limit: req.query.limit,
      timestamp: new Date().toISOString()
    });

    req.startTime = startTime;
    next();
  },
  searchPatients
);

/**
 * @route   GET /api/patients/statistics
 * @desc    Get patient statistics for dashboard
 * @access  Private (Doctor, Admin)
 * @analytics Statistics generation timing and scope
 */
router.get('/statistics',
  patientRateLimit,
  authenticateToken,
  patientStatsValidation,
  handleValidationErrors,
  async (req, res, next) => {
    const startTime = Date.now();

    // Check user permissions for statistics
    if (!['admin', 'super_admin', 'doctor'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions to view statistics',
        timing_ms: Date.now() - startTime
      });
    }

    logger.info('Patient statistics request', {
      user_id: req.user?.id,
      org_id: req.user?.org_id,
      role: req.user?.role,
      timeframe: req.query.timeframe,
      timestamp: new Date().toISOString()
    });

    req.startTime = startTime;
    next();
  },
  getPatientStats
);

/**
 * @route   GET /api/patients/:id
 * @desc    Get patient by ID
 * @access  Private (All authenticated users)
 * @analytics Patient profile access timing and frequency
 */
router.get('/:id',
  searchRateLimit,
  authenticateToken,
  patientIdValidation,
  handleValidationErrors,
  async (req, res, next) => {
    const startTime = Date.now();

    logger.info('Patient profile access', {
      user_id: req.user?.id,
      org_id: req.user?.org_id,
      patient_id: req.params.id,
      ip_address: req.ip,
      timestamp: new Date().toISOString()
    });

    req.startTime = startTime;
    next();
  },
  getPatientById
);

/**
 * @route   PUT /api/patients/:id
 * @desc    Update patient information
 * @access  Private (Doctor, Admin, Receptionist)
 * @analytics Patient update timing and field modification patterns
 */
router.put('/:id',
  patientRateLimit,
  authenticateToken,
  updatePatientValidation,
  handleValidationErrors,
  async (req, res, next) => {
    const startTime = Date.now();

    // Check user permissions for patient updates
    if (!['admin', 'super_admin', 'doctor', 'receptionist'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions to update patient',
        timing_ms: Date.now() - startTime
      });
    }

    logger.info('Patient update attempt', {
      user_id: req.user?.id,
      org_id: req.user?.org_id,
      patient_id: req.params.id,
      role: req.user?.role,
      updated_fields: Object.keys(req.body),
      timestamp: new Date().toISOString()
    });

    req.startTime = startTime;
    next();
  },
  updatePatient
);

/**
 * Error handling middleware for patient routes
 */
router.use((err, req, res, next) => {
  const totalTime = req.startTime ? Date.now() - req.startTime : 0;

  logger.error('Patient route error', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    user_id: req.user?.id,
    org_id: req.user?.org_id,
    timing_ms: totalTime
  });

  res.status(err.statusCode || 500).json({
    success: false,
    error: 'Patient operation failed',
    timing_ms: totalTime,
    request_id: req.headers['x-request-id']
  });
});

export default router;