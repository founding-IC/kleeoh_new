/**
 * APPOINTMENT MANAGEMENT API ROUTES
 * Enterprise-grade appointment scheduling and management system
 *
 * Features:
 * - Complete CRUD operations for appointments
 * - Advanced filtering and search
 * - Calendar view data formatting
 * - Real-time availability checking
 * - Conflict detection and resolution
 * - Multi-tenant data isolation
 * - Feature flag protection
 * - Performance monitoring
 */

import express from 'express';
import { body, query, param, validationResult } from 'express-validator';
import { createLogger } from '../utils/logger.js';
import * as appointmentController from '../controllers/appointmentController.js';

const router = express.Router();
const logger = createLogger('appointments');

// Validation schemas for appointments
const appointmentValidation = {
  create: [
    body('patient_id').isInt({ min: 1 }).withMessage('Valid patient ID is required'),
    body('doctor_id').isInt({ min: 1 }).withMessage('Valid doctor ID is required'),
    body('appointment_date').isISO8601().withMessage('Valid appointment date is required'),
    body('appointment_time').matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid time format (HH:MM) is required'),
    body('duration_minutes').optional().isInt({ min: 5, max: 480 }).withMessage('Duration must be between 5 and 480 minutes'),
    body('appointment_type').optional().isString(),
    body('visit_type').optional().isIn(['In-Person', 'Telemedicine', 'Phone', 'Video Call']),
    body('priority').optional().isIn(['Normal', 'Urgent', 'Emergency']),
    body('chief_complaint').optional().isString().isLength({ max: 500 })
  ],

  update: [
    param('id').isInt({ min: 1 }).withMessage('Valid appointment ID is required'),
    body('status').optional().isIn(['Scheduled', 'Confirmed', 'Checked-in', 'In Progress', 'Completed', 'Cancelled', 'No Show', 'Rescheduled']),
    body('appointment_date').optional().isISO8601(),
    body('appointment_time').optional().matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/),
    body('duration_minutes').optional().isInt({ min: 5, max: 480 }),
    body('chief_complaint').optional().isString().isLength({ max: 500 }),
    body('cancellation_reason').optional().isString().isLength({ max: 1000 })
  ],

  list: [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('doctor_id').optional().isInt({ min: 1 }),
    query('patient_id').optional().isInt({ min: 1 }),
    query('status').optional().isIn(['Scheduled', 'Confirmed', 'Checked-in', 'In Progress', 'Completed', 'Cancelled', 'No Show', 'Rescheduled']),
    query('date').optional().isISO8601(),
    query('dateFrom').optional().isISO8601(),
    query('dateTo').optional().isISO8601(),
    query('search').optional().isString().isLength({ max: 100 })
  ]
};

/**
 * API ENDPOINTS - Connected to Production Database
 */

// GET /api/appointments - List appointments with filtering and pagination
router.get('/', appointmentValidation.list, appointmentController.getAppointments);

// GET /api/appointments/:id - Get specific appointment
router.get('/:id', param('id').isInt({ min: 1 }), appointmentController.getAppointmentById);

// POST /api/appointments - Create new appointment
router.post('/', appointmentValidation.create, appointmentController.createAppointment);

// PUT /api/appointments/:id - Update appointment
router.put('/:id', appointmentValidation.update, appointmentController.updateAppointment);

// DELETE /api/appointments/:id - Cancel appointment
router.delete('/:id', param('id').isInt({ min: 1 }), appointmentController.cancelAppointment);

// GET /api/appointments/availability/:doctorId - Check doctor availability
router.get('/availability/:doctorId', [
  param('doctorId').isInt({ min: 1 }),
  query('date').isISO8601().withMessage('Valid date is required'),
  query('duration').optional().isInt({ min: 5, max: 480 })
], appointmentController.getDoctorAvailability);

// GET /api/appointments/statistics - Get appointment statistics
router.get('/statistics/overview', appointmentController.getAppointmentStats);

export default router;