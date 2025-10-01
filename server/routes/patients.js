/**
 * Patient management routes for Kleeoh Enterprise Medical Platform
 * Feature-flag protected patient CRUD operations with analytics
 */

import express from 'express';
import { query } from '../config/database.js';
import { authenticateToken } from './auth.js';
import { requireFeatureFlag, injectFeatureFlags, checkUsageLimit } from '../middleware/featureFlag.js';

const router = express.Router();

// Apply authentication and feature flags to all routes
router.use(authenticateToken);
router.use(injectFeatureFlags);

// Generate unique UHID for new patients
const generateUHID = async (orgId) => {
  const result = await query(
    'SELECT COUNT(*) as count FROM patients WHERE org_id = $1',
    [orgId]
  );
  const count = parseInt(result.rows[0].count) + 1;
  return `UHID${orgId.toString().padStart(3, '0')}${count.toString().padStart(6, '0')}`;
};

// Get patients list with pagination and search
router.get('/',
  requireFeatureFlag('CORE_PATIENTS_PAGE'),
  async (req, res) => {
    try {
      const {
        page = 1,
        limit = 20,
        search = '',
        gender = '',
        status = 'Active',
        sortBy = 'created_at',
        sortOrder = 'DESC'
      } = req.query;

      const offset = (parseInt(page) - 1) * parseInt(limit);
      const orgId = req.user.org_id;

      // Build search conditions
      let searchConditions = 'WHERE p.org_id = $1';
      const queryParams = [orgId];
      let paramIndex = 2;

      if (search) {
        searchConditions += ` AND (
          p.first_name ILIKE $${paramIndex} OR
          p.last_name ILIKE $${paramIndex} OR
          p.uhid ILIKE $${paramIndex} OR
          p.mobile_primary ILIKE $${paramIndex} OR
          p.email ILIKE $${paramIndex}
        )`;
        queryParams.push(`%${search}%`);
        paramIndex++;
      }

      if (gender) {
        searchConditions += ` AND p.gender = $${paramIndex}`;
        queryParams.push(gender);
        paramIndex++;
      }

      if (status) {
        searchConditions += ` AND p.status = $${paramIndex}`;
        queryParams.push(status);
        paramIndex++;
      }

      // Get total count
      const countQuery = `
        SELECT COUNT(*) as total
        FROM patients p
        ${searchConditions}
      `;
      const countResult = await query(countQuery, queryParams);
      const totalPatients = parseInt(countResult.rows[0].total);

      // Get patients with pagination
      const patientsQuery = `
        SELECT
          p.id,
          p.uhid,
          p.title,
          p.first_name,
          p.middle_name,
          p.last_name,
          p.date_of_birth,
          p.gender,
          p.mobile_primary,
          p.email,
          p.blood_group,
          p.patient_type,
          p.status,
          p.total_visits,
          p.last_visit_date,
          p.registration_date,
          p.risk_score,
          p.qr_code_hash,
          p.photo_path
        FROM patients p
        ${searchConditions}
        ORDER BY p.${sortBy} ${sortOrder}
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;

      queryParams.push(parseInt(limit), offset);
      const patientsResult = await query(patientsQuery, queryParams);

      // Calculate pagination info
      const totalPages = Math.ceil(totalPatients / parseInt(limit));
      const hasNextPage = parseInt(page) < totalPages;
      const hasPrevPage = parseInt(page) > 1;

      res.json({
        success: true,
        data: {
          patients: patientsResult.rows,
          pagination: {
            currentPage: parseInt(page),
            totalPages,
            totalPatients,
            limit: parseInt(limit),
            hasNextPage,
            hasPrevPage
          }
        }
      });

    } catch (error) {
      console.error('Get patients error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch patients',
        message: error.message
      });
    }
  }
);

// Get single patient by ID
router.get('/:id',
  requireFeatureFlag('CORE_PATIENTS_PAGE'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const orgId = req.user.org_id;

      const patientQuery = `
        SELECT
          p.*,
          COUNT(ph.id) as health_events_count
        FROM patients p
        LEFT JOIN patient_health_timeline ph ON p.id = ph.patient_id
        WHERE p.id = $1 AND p.org_id = $2
        GROUP BY p.id
      `;

      const result = await query(patientQuery, [id, orgId]);

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Patient not found',
          message: 'Patient not found or access denied'
        });
      }

      res.json({
        success: true,
        data: {
          patient: result.rows[0]
        }
      });

    } catch (error) {
      console.error('Get patient error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch patient',
        message: error.message
      });
    }
  }
);

// Create new patient
router.post('/',
  requireFeatureFlag('CORE_PATIENTS_PAGE'),
  checkUsageLimit('patients'),
  async (req, res) => {
    try {
      const orgId = req.user.org_id;
      const {
        title,
        firstName,
        middleName,
        lastName,
        dateOfBirth,
        gender,
        mobilePrimary,
        mobileSecondary,
        email,
        bloodGroup,
        patientType = 'NEW',
        addressCurrent = {},
        emergencyContacts = [],
        knownAllergies = [],
        chronicConditions = [],
        currentMedications = []
      } = req.body;

      // Validate required fields
      if (!title || !firstName || !lastName || !dateOfBirth || !gender || !mobilePrimary) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields',
          message: 'Title, first name, last name, date of birth, gender, and primary mobile are required'
        });
      }

      // Check for duplicate mobile number in same organization
      const duplicateCheck = await query(
        'SELECT id FROM patients WHERE org_id = $1 AND mobile_primary = $2 AND status != $3',
        [orgId, mobilePrimary, 'Deleted']
      );

      if (duplicateCheck.rows.length > 0) {
        return res.status(409).json({
          success: false,
          error: 'Duplicate patient',
          message: 'A patient with this mobile number already exists'
        });
      }

      // Generate UHID
      const uhid = await generateUHID(orgId);

      // Calculate age
      const birthDate = new Date(dateOfBirth);
      const today = new Date();
      const ageYears = today.getFullYear() - birthDate.getFullYear();
      const ageMonths = today.getMonth() - birthDate.getMonth();
      const ageDays = today.getDate() - birthDate.getDate();

      // Insert patient
      const insertQuery = `
        INSERT INTO patients (
          org_id, uhid, title, first_name, middle_name, last_name,
          date_of_birth, age_years, age_months, age_days, gender,
          mobile_primary, mobile_secondary, email, blood_group,
          patient_type, address_current, emergency_contacts,
          known_allergies, chronic_conditions, current_medications,
          status, registration_date, age_calculated_date
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14,
          $15, $16, $17, $18, $19, $20, $21, $22, NOW(), NOW()
        ) RETURNING *
      `;

      const insertParams = [
        orgId, uhid, title, firstName, middleName, lastName,
        dateOfBirth, ageYears, ageMonths, ageDays, gender,
        mobilePrimary, mobileSecondary, email, bloodGroup,
        patientType, JSON.stringify(addressCurrent), JSON.stringify(emergencyContacts),
        JSON.stringify(knownAllergies), JSON.stringify(chronicConditions),
        JSON.stringify(currentMedications), 'Active'
      ];

      const result = await query(insertQuery, insertParams);
      const newPatient = result.rows[0];

      // Create initial health timeline entry
      await query(
        `INSERT INTO patient_health_timeline (
          patient_id, event_type, event_date, event_title, event_description
        ) VALUES ($1, $2, NOW(), $3, $4)`,
        [
          newPatient.id,
          'registration',
          'Patient Registration',
          `Patient registered in the system with UHID: ${uhid}`
        ]
      );

      res.status(201).json({
        success: true,
        message: 'Patient created successfully',
        data: {
          patient: newPatient
        }
      });

    } catch (error) {
      console.error('Create patient error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create patient',
        message: error.message
      });
    }
  }
);

// Update patient
router.put('/:id',
  requireFeatureFlag('CORE_PATIENTS_PAGE'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const orgId = req.user.org_id;
      const updateData = req.body;

      // Check if patient exists and belongs to organization
      const existingPatient = await query(
        'SELECT * FROM patients WHERE id = $1 AND org_id = $2',
        [id, orgId]
      );

      if (existingPatient.rows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Patient not found',
          message: 'Patient not found or access denied'
        });
      }

      // Build update query dynamically
      const updateFields = [];
      const updateValues = [];
      let paramIndex = 1;

      const allowedFields = [
        'title', 'first_name', 'middle_name', 'last_name', 'date_of_birth',
        'gender', 'mobile_primary', 'mobile_secondary', 'email', 'blood_group',
        'address_current', 'emergency_contacts', 'known_allergies',
        'chronic_conditions', 'current_medications', 'status'
      ];

      for (const [key, value] of Object.entries(updateData)) {
        const dbField = key.replace(/([A-Z])/g, '_$1').toLowerCase();
        if (allowedFields.includes(dbField)) {
          updateFields.push(`${dbField} = $${paramIndex}`);
          updateValues.push(
            ['address_current', 'emergency_contacts', 'known_allergies', 'chronic_conditions', 'current_medications'].includes(dbField)
              ? JSON.stringify(value)
              : value
          );
          paramIndex++;
        }
      }

      if (updateFields.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'No valid fields to update',
          message: 'Please provide valid fields to update'
        });
      }

      updateFields.push(`updated_at = NOW()`);
      updateValues.push(id, orgId);

      const updateQuery = `
        UPDATE patients
        SET ${updateFields.join(', ')}
        WHERE id = $${paramIndex} AND org_id = $${paramIndex + 1}
        RETURNING *
      `;

      const result = await query(updateQuery, updateValues);

      res.json({
        success: true,
        message: 'Patient updated successfully',
        data: {
          patient: result.rows[0]
        }
      });

    } catch (error) {
      console.error('Update patient error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update patient',
        message: error.message
      });
    }
  }
);

// Generate QR code for patient (feature-flag protected)
router.post('/:id/qr-code',
  requireFeatureFlag('PATIENT_QR_CODE_GENERATION'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const orgId = req.user.org_id;
      const { qrType = 'Basic_Info', expiryDays = 365 } = req.body;

      // Check if patient exists
      const patientResult = await query(
        'SELECT * FROM patients WHERE id = $1 AND org_id = $2',
        [id, orgId]
      );

      if (patientResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Patient not found'
        });
      }

      // Generate QR code hash
      const qrHash = `QR_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + expiryDays);

      // Insert QR code record
      const qrInsertQuery = `
        INSERT INTO patient_qr_codes (
          patient_id, qr_code_hash, qr_code_data, qr_type,
          expiry_date, generated_by
        ) VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `;

      const qrData = JSON.stringify({
        patientId: id,
        uhid: patientResult.rows[0].uhid,
        name: `${patientResult.rows[0].first_name} ${patientResult.rows[0].last_name}`,
        dob: patientResult.rows[0].date_of_birth,
        mobile: patientResult.rows[0].mobile_primary,
        orgId: orgId
      });

      const qrResult = await query(qrInsertQuery, [
        id, qrHash, qrData, qrType, expiryDate, req.user.id
      ]);

      // Update patient with QR code reference
      await query(
        'UPDATE patients SET qr_code_hash = $1, qr_code_generated_at = NOW() WHERE id = $2',
        [qrHash, id]
      );

      res.status(201).json({
        success: true,
        message: 'QR code generated successfully',
        data: {
          qrCode: qrResult.rows[0],
          qrUrl: `${req.protocol}://${req.get('host')}/qr/${qrHash}`
        }
      });

    } catch (error) {
      console.error('Generate QR code error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate QR code',
        message: error.message
      });
    }
  }
);

// Upload patient photo (feature-flag protected)
router.post('/:id/photo',
  requireFeatureFlag('PATIENT_PHOTO_UPLOAD'),
  async (req, res) => {
    try {
      // This would typically handle file upload
      // For now, return a mock response
      res.json({
        success: true,
        message: 'Photo upload endpoint (file upload not implemented in this demo)',
        data: {
          photoUrl: '/uploads/patients/mock-photo.jpg'
        }
      });
    } catch (error) {
      console.error('Upload photo error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to upload photo',
        message: error.message
      });
    }
  }
);

// Get patient analytics (professional+ feature)
router.get('/:id/analytics',
  requireFeatureFlag('DASHBOARD_REVENUE_WIDGET'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const orgId = req.user.org_id;

      // Mock analytics data
      const analytics = {
        totalVisits: 15,
        totalSpent: 12500,
        averageVisitCost: 833,
        lastVisit: '2024-09-20',
        riskScore: 0.25,
        complianceScore: 0.85,
        satisfactionRating: 4.2,
        visitTrend: [
          { month: 'Jan', visits: 2 },
          { month: 'Feb', visits: 1 },
          { month: 'Mar', visits: 3 },
          { month: 'Apr', visits: 2 },
          { month: 'May', visits: 1 },
          { month: 'Jun', visits: 3 }
        ]
      };

      res.json({
        success: true,
        data: { analytics }
      });

    } catch (error) {
      console.error('Get patient analytics error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch patient analytics',
        message: error.message
      });
    }
  }
);

// Delete patient (soft delete)
router.delete('/:id',
  requireFeatureFlag('CORE_PATIENTS_PAGE'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const orgId = req.user.org_id;

      const result = await query(
        'UPDATE patients SET status = $1, updated_at = NOW() WHERE id = $2 AND org_id = $3 RETURNING id',
        ['Deleted', id, orgId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Patient not found',
          message: 'Patient not found or access denied'
        });
      }

      res.json({
        success: true,
        message: 'Patient deleted successfully'
      });

    } catch (error) {
      console.error('Delete patient error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete patient',
        message: error.message
      });
    }
  }
);

export default router;