const express = require('express');
const router = express.Router();

// Import existing enterprise patient controller functions
// Note: Using dynamic imports to bridge ES modules with CommonJS
let patientController;

const initializeController = async () => {
  if (!patientController) {
    const module = await import('../controllers/patientController.js');
    patientController = module.default;
  }
  return patientController;
};

// Authentication middleware - simplified for development
const authenticateUser = async (req, res, next) => {
    try {
        // For development, we'll use mock authentication
        req.user = { id: 1, org_id: 1 };
        next();
    } catch (error) {
        return res.status(401).json({ success: false, message: 'Authentication failed' });
    }
};

// PATIENT MANAGEMENT ROUTES - Using Real Database

// Get all patients with filtering, search and pagination
router.get('/', authenticateUser, async (req, res) => {
    try {
        const controller = await initializeController();
        await controller.getPatients(req, res);
    } catch (error) {
        console.error('Error in patients route:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get single patient by ID with comprehensive details
router.get('/:id', authenticateUser, async (req, res) => {
    try {
        const controller = await initializeController();
        await controller.getPatientById(req, res);
    } catch (error) {
        console.error('Error in patient detail route:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Create new patient with comprehensive validation
router.post('/', authenticateUser, async (req, res) => {
    try {
        const controller = await initializeController();
        await controller.createPatient(req, res);
    } catch (error) {
        console.error('Error in patient creation route:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Update patient information
router.put('/:id', authenticateUser, async (req, res) => {
    try {
        const controller = await initializeController();
        await controller.updatePatient(req, res);
    } catch (error) {
        console.error('Error in patient update route:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get patient QR code information
router.get('/:id/qr-code', authenticateUser, async (req, res) => {
    try {
        const { id } = req.params;

        // Initialize Patient model
        const Patient = await import('../models/Patient.js');
        const PatientModel = Patient.default;

        const patient = await PatientModel.findOne({
            where: {
                id,
                org_id: req.user.org_id
            }
        });

        if (!patient) {
            return res.status(404).json({
                success: false,
                message: 'Patient not found'
            });
        }

        const qrData = {
            qr_code_hash: patient.qr_code_hash,
            patient_basic_info: {
                uhid: patient.uhid,
                name: patient.display_name,
                age: `${patient.age_years}Y`,
                gender: patient.gender,
                blood_group: patient.blood_group,
                mobile: patient.mobile_primary
            },
            emergency_info: {
                emergency_contacts: patient.emergency_contacts,
                allergies: patient.known_allergies,
                chronic_conditions: patient.chronic_conditions
            },
            access_url: `https://kleeoh.com/health-record/${patient.qr_code_hash}`,
            generated_at: new Date().toISOString(),
            expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
        };

        res.json({
            success: true,
            data: qrData
        });
    } catch (error) {
        console.error('Error generating QR code:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get patient statistics and analytics
router.get('/:id/statistics', authenticateUser, async (req, res) => {
    try {
        const controller = await initializeController();
        await controller.getPatientStats(req, res);
    } catch (error) {
        console.error('Error fetching patient statistics:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Search patients with advanced filters
router.post('/search', authenticateUser, async (req, res) => {
    try {
        const controller = await initializeController();
        await controller.searchPatients(req, res);
    } catch (error) {
        console.error('Error searching patients:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

module.exports = router;