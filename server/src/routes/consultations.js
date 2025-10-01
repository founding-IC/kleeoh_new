/**
 * CONSULTATION MANAGEMENT API ROUTES
 * Enterprise-grade consultation system with AI integration
 *
 * Features:
 * - Complete CRUD operations for consultations
 * - AI-powered diagnostic suggestions
 * - Voice-to-text transcription
 * - Drug interaction warnings
 * - Advanced filtering and search
 * - Performance monitoring
 * - Feature flag protection
 */

import express from 'express';
import { body, query, param, validationResult } from 'express-validator';
import { createLogger } from '../utils/logger.js';
import { requireFeatureFlag, requireAnyFeatureFlag } from '../middleware/featureFlags.js';
import * as consultationController from '../controllers/consultationController.js';

const router = express.Router();
const logger = createLogger('consultations');

// Validation schemas for consultations
const consultationValidation = {
  create: [
    body('patient_id').isInt({ min: 1 }).withMessage('Valid patient ID is required'),
    body('consultation_type').isIn(['OPD', 'IPD', 'Emergency', 'Telemedicine', 'Home Visit', 'Follow-up']).withMessage('Valid consultation type is required'),
    body('visit_type').optional().isIn(['New', 'Follow-up', 'Emergency', 'Routine', 'Referred']),
    body('chief_complaint').optional().isString().isLength({ max: 2000 }),
    body('consultation_fee').optional().isDecimal({ decimal_digits: '0,2' }),
    body('vital_signs').optional().isObject(),
    body('medications_prescribed').optional().isArray()
  ],

  update: [
    param('id').isInt({ min: 1 }).withMessage('Valid consultation ID is required'),
    body('status').optional().isIn(['In Progress', 'Completed', 'Cancelled', 'Draft']),
    body('chief_complaint').optional().isString().isLength({ max: 2000 }),
    body('history_of_present_illness').optional().isString().isLength({ max: 5000 }),
    body('diagnosis').optional().isString().isLength({ max: 2000 }),
    body('treatment_plan').optional().isString().isLength({ max: 3000 }),
    body('medications_prescribed').optional().isArray(),
    body('vital_signs').optional().isObject(),
    body('follow_up_date').optional().isISO8601(),
    body('consultation_fee').optional().isDecimal({ decimal_digits: '0,2' })
  ],

  list: [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('patient_id').optional().isInt({ min: 1 }),
    query('doctor_id').optional().isInt({ min: 1 }),
    query('status').optional().isIn(['In Progress', 'Completed', 'Cancelled', 'Draft']),
    query('consultation_type').optional().isIn(['OPD', 'IPD', 'Emergency', 'Telemedicine', 'Home Visit', 'Follow-up']),
    query('date_from').optional().isISO8601(),
    query('date_to').optional().isISO8601(),
    query('search').optional().isString().isLength({ max: 100 })
  ],

  voiceTranscription: [
    param('id').isInt({ min: 1 }).withMessage('Valid consultation ID is required'),
    body('voice_data').notEmpty().withMessage('Voice data is required'),
    body('audio_format').optional().isIn(['wav', 'mp3', 'ogg', 'webm'])
  ]
};

/**
 * API ENDPOINTS - Connected to Production Database
 */

// GET /api/consultations - List consultations with filtering and pagination
router.get('/',
  consultationValidation.list,
  consultationController.getConsultations
);

// GET /api/consultations/:id - Get specific consultation with full details
router.get('/:id',
  param('id').isInt({ min: 1 }),
  consultationController.getConsultationById
);

// POST /api/consultations - Create new consultation
router.post('/',
  requireFeatureFlag('HMS_OPD_CONSULTATION'),
  consultationValidation.create,
  consultationController.createConsultation
);

// PUT /api/consultations/:id - Update consultation
router.put('/:id',
  consultationValidation.update,
  consultationController.updateConsultation
);

// POST /api/consultations/:id/complete - Complete consultation
router.post('/:id/complete',
  param('id').isInt({ min: 1 }),
  body('consultation_summary').optional().isString().isLength({ max: 3000 }),
  body('patient_satisfaction_score').optional().isDecimal({ min: 0, max: 5 }),
  consultationController.completeConsultation
);

// POST /api/consultations/:id/ai-suggestions - Generate AI diagnostic suggestions
router.post('/:id/ai-suggestions',
  requireFeatureFlag('AI_DIAGNOSTIC_SUGGESTIONS'),
  param('id').isInt({ min: 1 }),
  consultationController.generateAIDiagnosticSuggestions
);

// POST /api/consultations/:id/voice-transcription - Process voice-to-text
router.post('/:id/voice-transcription',
  requireFeatureFlag('VOICE_TO_TEXT_TRANSCRIPTION'),
  consultationValidation.voiceTranscription,
  consultationController.processVoiceTranscription
);

// GET /api/consultations/statistics/overview - Get consultation statistics
router.get('/statistics/overview',
  requireAnyFeatureFlag(['ADVANCED_ANALYTICS', 'HMS_ANALYTICS']),
  query('timeframe').optional().isIn(['7d', '30d', '90d']),
  query('doctor_id').optional().isInt({ min: 1 }),
  consultationController.getConsultationStats
);

export default router;