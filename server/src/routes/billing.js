/**
 * BILLING ROUTES
 * Enterprise billing and payment management endpoints
 */

import express from 'express';
import { createLogger } from '../utils/logger.js';
import { requireFeatureFlag } from '../middleware/featureFlags.js';
import {
  // IPD Billing
  getIPDPatients,
  getIPDServices,
  createIPDBill,

  // OPD Health Checkup Billing
  getOPDPatients,
  getHealthCheckupPackages,
  createOPDHealthCheckupBill,

  // Common Billing
  getAllBills,
  getBillById,
  getCorporates,
  updateBillStatus,
  generateBillPDF,
  processPayment
} from '../controllers/billingController.js';

const router = express.Router();
const logger = createLogger('billing');

// ===== IPD BILLING ROUTES =====

/**
 * Get IPD patients for billing
 * GET /api/billing/ipd/patients
 */
router.get('/ipd/patients', requireFeatureFlag('HMS_IPD_PAGE'), getIPDPatients);

/**
 * Get IPD services by category
 * GET /api/billing/ipd/services/:category
 */
router.get('/ipd/services/:category', requireFeatureFlag('HMS_IPD_PAGE'), getIPDServices);

/**
 * Create IPD bill
 * POST /api/billing/ipd/bills
 */
router.post('/ipd/bills', requireFeatureFlag('HMS_IPD_PAGE'), createIPDBill);

// ===== OPD HEALTH CHECKUP BILLING ROUTES =====

/**
 * Get OPD patients for health checkup billing
 * GET /api/billing/opd/patients
 */
router.get('/opd/patients', requireFeatureFlag('HMS_OPD_PAGE'), getOPDPatients);

/**
 * Get health checkup packages
 * GET /api/billing/opd/packages
 */
router.get('/opd/packages', requireFeatureFlag('HMS_OPD_PAGE'), getHealthCheckupPackages);

/**
 * Create OPD health checkup bill
 * POST /api/billing/opd/health-checkup
 */
router.post('/opd/health-checkup', requireFeatureFlag('HMS_OPD_PAGE'), createOPDHealthCheckupBill);

// ===== COMMON BILLING ROUTES =====

/**
 * Get all bills with pagination and filters
 * GET /api/billing/bills?page=1&limit=10&type=IPD&status=Generated
 */
router.get('/bills', requireFeatureFlag('HMS_BILLING_PAGE'), getAllBills);

/**
 * Get bill by ID
 * GET /api/billing/bills/:id
 */
router.get('/bills/:id', requireFeatureFlag('HMS_BILLING_PAGE'), getBillById);

/**
 * Update bill status
 * PUT /api/billing/bills/:id/status
 */
router.put('/bills/:id/status', requireFeatureFlag('HMS_BILLING_PAGE'), updateBillStatus);

/**
 * Generate bill PDF
 * GET /api/billing/bills/:id/pdf
 */
router.get('/bills/:id/pdf', requireFeatureFlag('HMS_BILLING_PAGE'), generateBillPDF);

/**
 * Get corporate/insurance providers
 * GET /api/billing/corporates
 */
router.get('/corporates', requireFeatureFlag('HMS_BILLING_PAGE'), getCorporates);

/**
 * Process payment
 * POST /api/billing/payments
 */
router.post('/payments', requireFeatureFlag('ADVANCED_BILLING'), processPayment);

// ===== LEGACY COMPATIBILITY ROUTES =====

/**
 * Legacy billing list endpoint (for backward compatibility)
 * GET /api/billing/
 */
router.get('/', requireFeatureFlag('HMS_BILLING_PAGE'), (req, res) => {
  logger.info('Legacy billing endpoint accessed', { requestId: req.requestId });
  res.json({
    success: true,
    message: 'Billing API is ready. Use specific endpoints for IPD/OPD billing.',
    endpoints: {
      ipd: {
        patients: '/api/billing/ipd/patients',
        services: '/api/billing/ipd/services/:category',
        createBill: '/api/billing/ipd/bills'
      },
      opd: {
        patients: '/api/billing/opd/patients',
        packages: '/api/billing/opd/packages',
        createHealthCheckup: '/api/billing/opd/health-checkup'
      },
      common: {
        bills: '/api/billing/bills',
        corporates: '/api/billing/corporates',
        payments: '/api/billing/payments'
      }
    },
    requestId: req.requestId
  });
});

/**
 * Legacy create billing endpoint (for backward compatibility)
 * POST /api/billing/
 */
router.post('/', requireFeatureFlag('HMS_BILLING_PAGE'), (req, res) => {
  logger.info('Legacy create billing endpoint accessed', { requestId: req.requestId });
  res.json({
    success: true,
    message: 'Please use specific endpoints: /api/billing/ipd/bills or /api/billing/opd/health-checkup',
    requestId: req.requestId
  });
});

export default router;