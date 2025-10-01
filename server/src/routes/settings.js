import express from 'express';
import settingsController from '../controllers/settingsController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

// Organization Settings
router.get('/organization', settingsController.getOrganizationSettings);
router.put('/organization', settingsController.updateOrganizationSettings);

// Role Management
router.get('/roles', settingsController.getRoles);
router.post('/roles', settingsController.createRole);
router.put('/roles/:id', settingsController.updateRole);
router.delete('/roles/:id', settingsController.deleteRole);

// Report Templates
router.get('/report-templates', settingsController.getReportTemplates);
router.post('/report-templates', settingsController.createReportTemplate);
router.put('/report-templates/:id', settingsController.updateReportTemplate);
router.delete('/report-templates/:id', settingsController.deleteReportTemplate);

// Diagnosis Codes
router.get('/diagnosis-codes', settingsController.getDiagnosisCodes);
router.post('/diagnosis-codes', settingsController.createDiagnosisCode);
router.put('/diagnosis-codes/:id', settingsController.updateDiagnosisCode);

// Feature Flags
router.get('/feature-flags', settingsController.getFeatureFlags);
router.post('/feature-flags', settingsController.createFeatureFlag);
router.put('/feature-flags/:id', settingsController.updateFeatureFlag);

// White Label Settings
router.get('/white-label', settingsController.getWhiteLabelSettings);
router.put('/white-label', settingsController.updateWhiteLabelSettings);

// Report Settings
router.get('/reports', settingsController.getReportSettings);
router.put('/reports', settingsController.updateReportSettings);

// Diagnosis Settings
router.get('/diagnosis', settingsController.getDiagnosisSettings);
router.put('/diagnosis', settingsController.updateDiagnosisSettings);

export default router;