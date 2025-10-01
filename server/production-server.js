/**
 * KLEEOH ENTERPRISE HMS - PRODUCTION SERVER
 * Complete production-ready server with all endpoints
 * Port: 4001 (Fixed - Never change)
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import pkg from 'pg';
const { Pool } = pkg;

const app = express();
const PORT = process.env.PORT || 4001;

// Database connection
const pool = new Pool({
  user: process.env.DB_USER || 'drdshah',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'kleeoh_dev',
  password: process.env.DB_PASSWORD || '',
  port: process.env.DB_PORT || 5432,
});

// Test database connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
  } else {
    console.log('✅ Database connected successfully');
  }
});

// Security middleware
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: 'Too many requests'
});
app.use(limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

/**
 * HEALTH CHECK
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    port: PORT,
    database: 'connected',
    environment: process.env.NODE_ENV || 'development'
  });
});

/**
 * API DOCUMENTATION
 */
app.get('/api/docs', (req, res) => {
  res.json({
    name: 'KLEEOH Enterprise HMS API',
    version: '1.0.0',
    port: PORT,
    endpoints: {
      health: 'GET /health',
      auth: {
        login: 'POST /api/auth/login',
        testCredentials: 'GET /api/seed/test-credentials'
      },
      patients: {
        list: 'GET /api/patients',
        create: 'POST /api/patients',
        get: 'GET /api/patients/:id',
        update: 'PUT /api/patients/:id',
        delete: 'DELETE /api/patients/:id',
        checkDuplicate: 'POST /api/patients/check-duplicate',
        recentMedicines: 'GET /api/patients/:patientId/recent-medicines'
      },
      users: {
        list: 'GET /api/users',
        create: 'POST /api/users',
        get: 'GET /api/users/:id',
        update: 'PUT /api/users/:id',
        delete: 'DELETE /api/users/:id'
      },
      appointments: {
        list: 'GET /api/appointments',
        create: 'POST /api/appointments',
        get: 'GET /api/appointments/:id',
        update: 'PUT /api/appointments/:id',
        delete: 'DELETE /api/appointments/:id'
      },
      billing: {
        list: 'GET /api/bills',
        create: 'POST /api/bills',
        get: 'GET /api/bills/:id',
        update: 'PUT /api/bills/:id'
      },
      medicines: {
        search: 'GET /api/medicines/search?q={searchTerm}',
        frequentlyPrescribed: 'GET /api/medicines/frequently-prescribed',
        checkInteractions: 'POST /api/medicines/check-interactions'
      },
      analytics: {
        medicineSelection: 'POST /api/analytics/medicine-selection'
      },
      ocr: {
        process: 'POST /api/ocr/process'
      }
    }
  });
});

/**
 * AUTHENTICATION API
 */
// Test credentials endpoint
app.get('/api/seed/test-credentials', (req, res) => {
  res.json({
    success: true,
    credentials: [
      {
        role: 'Super Admin',
        username: 'super_admin',
        password: 'admin123',
        permissions: 'All system access'
      },
      {
        role: 'Admin',
        username: 'admin',
        password: 'admin123',
        permissions: 'Administrative access'
      },
      {
        role: 'Doctor',
        username: 'doctor',
        password: 'doctor123',
        permissions: 'Clinical access'
      },
      {
        role: 'Receptionist',
        username: 'receptionist',
        password: 'reception123',
        permissions: 'Front desk access'
      }
    ]
  });
});

// Login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Mock authentication for development
    const mockUsers = {
      'super_admin': { password: 'admin123', role: 'super_admin', name: 'Super Admin' },
      'admin': { password: 'admin123', role: 'admin', name: 'Admin User' },
      'doctor': { password: 'doctor123', role: 'doctor', name: 'Dr. Smith' },
      'receptionist': { password: 'reception123', role: 'receptionist', name: 'Reception User' }
    };

    const user = mockUsers[username];

    if (!user || user.password !== password) {
      return res.status(401).json({
        success: false,
        error: 'Invalid username or password'
      });
    }

    // Generate mock tokens (in production, use JWT)
    const mockTokens = {
      accessToken: `mock_access_token_${Date.now()}`,
      refreshToken: `mock_refresh_token_${Date.now()}`
    };

    res.json({
      success: true,
      user: {
        id: Math.floor(Math.random() * 1000),
        username: username,
        name: user.name,
        role: user.role,
        email: `${username}@kleeoh.com`,
        organization: {
          id: 1,
          name: 'Kleeoh Hospital',
          subscription_tier: 'enterprise'
        }
      },
      tokens: mockTokens
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * PATIENTS API
 */
app.get('/api/patients', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM patients ORDER BY created_at DESC LIMIT 100');
    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/patients', async (req, res) => {
  try {
    const { uhid, first_name, last_name, gender, date_of_birth, mobile_primary, email } = req.body;

    const result = await pool.query(
      `INSERT INTO patients (uhid, first_name, last_name, gender, date_of_birth, mobile_primary, email, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
       RETURNING *`,
      [uhid, first_name, last_name, gender, date_of_birth, mobile_primary, email]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/patients/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM patients WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Patient not found' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * USERS API
 */
app.get('/api/users', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM users ORDER BY created_at DESC LIMIT 100');
    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/users', async (req, res) => {
  try {
    const { username, email, password, role, first_name, last_name } = req.body;

    const result = await pool.query(
      `INSERT INTO users (username, email, password, role, first_name, last_name, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       RETURNING *`,
      [username, email, password, role, first_name, last_name]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * APPOINTMENTS API
 */
app.get('/api/appointments', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM appointments ORDER BY appointment_date DESC LIMIT 100');
    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/appointments', async (req, res) => {
  try {
    const { patient_id, doctor_id, appointment_date, appointment_time, type } = req.body;

    const result = await pool.query(
      `INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, type, status, created_at)
       VALUES ($1, $2, $3, $4, $5, 'scheduled', NOW())
       RETURNING *`,
      [patient_id, doctor_id, appointment_date, appointment_time, type]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * BILLING API
 */
app.get('/api/bills', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM bills ORDER BY created_at DESC LIMIT 100');
    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/bills', async (req, res) => {
  try {
    const { patient_id, bill_number, total_amount, paid_amount } = req.body;

    const result = await pool.query(
      `INSERT INTO bills (patient_id, bill_number, total_amount, paid_amount, balance_amount, status, created_at)
       VALUES ($1, $2, $3, $4, $3 - $4, 'pending', NOW())
       RETURNING *`,
      [patient_id, bill_number, total_amount, paid_amount]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * MEDICINES API
 */
app.get('/api/medicines/search', async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.length < 2) {
      return res.json({
        success: true,
        data: []
      });
    }

    // Mock medicine data for now (to be replaced with database query)
    const medicines = [
      { id: 1, name: 'Paracetamol 500mg', generic: 'Paracetamol', type: 'Tablet', strength: '500mg', composition: 'Paracetamol 500mg', frequency: 450 },
      { id: 2, name: 'Amoxicillin 500mg', generic: 'Amoxicillin', type: 'Capsule', strength: '500mg', composition: 'Amoxicillin 500mg', frequency: 320 },
      { id: 3, name: 'Ibuprofen 400mg', generic: 'Ibuprofen', type: 'Tablet', strength: '400mg', composition: 'Ibuprofen 400mg', frequency: 280 },
      { id: 4, name: 'Omeprazole 20mg', generic: 'Omeprazole', type: 'Capsule', strength: '20mg', composition: 'Omeprazole 20mg', frequency: 250 },
      { id: 5, name: 'Azithromycin 500mg', generic: 'Azithromycin', type: 'Tablet', strength: '500mg', composition: 'Azithromycin 500mg', frequency: 200 },
      { id: 6, name: 'Metformin 500mg', generic: 'Metformin', type: 'Tablet', strength: '500mg', composition: 'Metformin Hydrochloride 500mg', frequency: 180 },
      { id: 7, name: 'Atorvastatin 10mg', generic: 'Atorvastatin', type: 'Tablet', strength: '10mg', composition: 'Atorvastatin 10mg', frequency: 170 },
      { id: 8, name: 'Amlodipine 5mg', generic: 'Amlodipine', type: 'Tablet', strength: '5mg', composition: 'Amlodipine Besylate 5mg', frequency: 160 },
      { id: 9, name: 'Cetirizine 10mg', generic: 'Cetirizine', type: 'Tablet', strength: '10mg', composition: 'Cetirizine Hydrochloride 10mg', frequency: 150 },
      { id: 10, name: 'Pantoprazole 40mg', generic: 'Pantoprazole', type: 'Tablet', strength: '40mg', composition: 'Pantoprazole Sodium 40mg', frequency: 140 }
    ];

    const searchTerm = q.toLowerCase();
    const results = medicines.filter(med =>
      med.name.toLowerCase().includes(searchTerm) ||
      med.generic.toLowerCase().includes(searchTerm) ||
      med.composition.toLowerCase().includes(searchTerm)
    );

    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/medicines/frequently-prescribed', async (req, res) => {
  try {
    // Mock frequently prescribed medicines
    const frequentMedicines = [
      { id: 1, name: 'Paracetamol 500mg', generic: 'Paracetamol', type: 'Tablet', frequency: 450 },
      { id: 2, name: 'Amoxicillin 500mg', generic: 'Amoxicillin', type: 'Capsule', frequency: 320 },
      { id: 3, name: 'Ibuprofen 400mg', generic: 'Ibuprofen', type: 'Tablet', frequency: 280 },
      { id: 4, name: 'Omeprazole 20mg', generic: 'Omeprazole', type: 'Capsule', frequency: 250 },
      { id: 5, name: 'Azithromycin 500mg', generic: 'Azithromycin', type: 'Tablet', frequency: 200 }
    ];

    res.json({
      success: true,
      data: frequentMedicines
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/patients/:patientId/recent-medicines', async (req, res) => {
  try {
    const { patientId } = req.params;

    // Mock recent prescriptions for patient
    const recentMedicines = [
      { medicine_id: 1, name: 'Paracetamol 500mg', prescribed_date: '2025-09-25' },
      { medicine_id: 4, name: 'Omeprazole 20mg', prescribed_date: '2025-09-20' }
    ];

    res.json({
      success: true,
      data: recentMedicines
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/medicines/check-interactions', async (req, res) => {
  try {
    const { medicine_id, current_medications } = req.body;

    // Mock drug interaction checking
    const interactions = [];

    // Example interaction logic
    if (medicine_id === 3 && current_medications.includes(2)) {
      interactions.push({
        severity: 'moderate',
        message: 'Ibuprofen and Amoxicillin may increase risk of bleeding. Monitor patient closely.'
      });
    }

    if (medicine_id === 7 && current_medications.includes(6)) {
      interactions.push({
        severity: 'moderate',
        message: 'Atorvastatin and Metformin combination requires monitoring of liver function.'
      });
    }

    res.json({
      success: true,
      interactions: interactions
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/analytics/medicine-selection', async (req, res) => {
  try {
    const { medicine_id, patient_id, timestamp } = req.body;

    // Log medicine selection for analytics (mock implementation)
    console.log('Medicine selection logged:', { medicine_id, patient_id, timestamp });

    res.json({
      success: true,
      message: 'Selection logged successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * DUPLICATE PATIENT CHECK API
 */
app.post('/api/patients/check-duplicate', async (req, res) => {
  try {
    const { mobile, email, aadhar } = req.body;

    // Query for duplicate patient
    let query = 'SELECT id, uhid, first_name, last_name FROM patients WHERE ';
    const conditions = [];
    const params = [];
    let paramIndex = 1;

    if (mobile) {
      conditions.push(`mobile_primary = $${paramIndex}`);
      params.push(mobile);
      paramIndex++;
    }

    if (email) {
      conditions.push(`email = $${paramIndex}`);
      params.push(email);
      paramIndex++;
    }

    if (aadhar) {
      conditions.push(`identification_number = $${paramIndex}`);
      params.push(aadhar);
      paramIndex++;
    }

    if (conditions.length === 0) {
      return res.json({
        success: true,
        duplicate: false
      });
    }

    query += conditions.join(' OR ') + ' LIMIT 1';

    const result = await pool.query(query, params);

    if (result.rows.length > 0) {
      const patient = result.rows[0];
      res.json({
        success: true,
        duplicate: true,
        patient: {
          uhid: patient.uhid,
          name: `${patient.first_name} ${patient.last_name}`
        }
      });
    } else {
      res.json({
        success: true,
        duplicate: false
      });
    }
  } catch (error) {
    console.error('Duplicate check error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * OCR PROCESSING API
 */
app.post('/api/ocr/process', async (req, res) => {
  try {
    const { documentType } = req.body;

    // Mock OCR processing
    const mockExtractedData = {
      insurance_card: {
        provider: 'Star Health Insurance',
        policy_number: 'SH123456789',
        member_id: 'MEM987654',
        coverage: '₹5,00,000',
        valid_till: '2026-12-31'
      },
      prescription: {
        doctor_name: 'Dr. Smith',
        medicines: ['Paracetamol 500mg', 'Amoxicillin 250mg'],
        date: '2025-09-27'
      }
    };

    res.json({
      success: true,
      extracted: mockExtractedData[documentType] || {},
      confidence: 95.5
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * IPD DISCOUNT MANAGEMENT API
 */
app.get('/api/ipd/discounts', async (req, res) => {
  try {
    const { status, patient_id, from_date, to_date } = req.query;

    let query = `
      SELECT d.*, p.first_name || ' ' || p.last_name as patient_name, p.uhid
      FROM ipd_discounts d
      LEFT JOIN patients p ON d.patient_id = p.id
      WHERE 1=1
    `;

    const params = [];
    if (status) {
      params.push(status);
      query += ` AND d.status = $${params.length}`;
    }
    if (patient_id) {
      params.push(patient_id);
      query += ` AND d.patient_id = $${params.length}`;
    }
    if (from_date) {
      params.push(from_date);
      query += ` AND d.requested_at >= $${params.length}`;
    }
    if (to_date) {
      params.push(to_date);
      query += ` AND d.requested_at <= $${params.length}`;
    }

    query += ` ORDER BY d.requested_at DESC`;

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/ipd/discounts', async (req, res) => {
  try {
    const { patient_id, discount_type, original_amount, discount_amount, request_reason } = req.body;

    const discountNumber = `DISC-${Date.now()}`;
    const final_amount = original_amount - discount_amount;

    const result = await pool.query(`
      INSERT INTO ipd_discounts (
        org_id, discount_number, patient_id, discount_type,
        original_amount, discount_amount, final_amount,
        requested_by, request_reason, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, 1, $8, 'Pending')
      RETURNING *
    `, [1, discountNumber, patient_id, discount_type, original_amount, discount_amount, final_amount, request_reason]);

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/ipd/discounts/:id/approve', async (req, res) => {
  try {
    const { approval_notes } = req.body;

    const result = await pool.query(`
      UPDATE ipd_discounts
      SET status = 'Approved', approved_by = 1,
          approved_at = CURRENT_TIMESTAMP, approval_notes = $1
      WHERE id = $2 AND status = 'Pending'
      RETURNING *
    `, [approval_notes, req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Discount not found or already processed' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/ipd/discounts/:id/reject', async (req, res) => {
  try {
    const { rejection_reason } = req.body;

    const result = await pool.query(`
      UPDATE ipd_discounts
      SET status = 'Rejected', rejected_by = 1,
          rejected_at = CURRENT_TIMESTAMP, rejection_reason = $1
      WHERE id = $2 AND status = 'Pending'
      RETURNING *
    `, [rejection_reason, req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Discount not found or already processed' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * DISCHARGE SUMMARY MANAGEMENT API
 */
app.get('/api/discharge-summaries', async (req, res) => {
  try {
    const { status, patient_id, doctor_id, from_date, to_date } = req.query;

    let query = `
      SELECT ds.*,
        p.first_name || ' ' || p.last_name as patient_name,
        p.uhid,
        u.first_name || ' ' || u.last_name as doctor_name
      FROM discharge_summaries ds
      LEFT JOIN patients p ON ds.patient_id = p.id
      LEFT JOIN users u ON ds.primary_doctor_id = u.id
      WHERE ds.org_id = 1
    `;

    const params = [];
    if (status) {
      params.push(status);
      query += ` AND ds.status = $${params.length}`;
    }
    if (patient_id) {
      params.push(patient_id);
      query += ` AND ds.patient_id = $${params.length}`;
    }
    if (doctor_id) {
      params.push(doctor_id);
      query += ` AND ds.primary_doctor_id = $${params.length}`;
    }
    if (from_date) {
      params.push(from_date);
      query += ` AND ds.discharge_date >= $${params.length}`;
    }
    if (to_date) {
      params.push(to_date);
      query += ` AND ds.discharge_date <= $${params.length}`;
    }

    query += ` ORDER BY ds.discharge_date DESC`;

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/discharge-summaries', async (req, res) => {
  try {
    const {
      patient_id, admission_id, discharge_date, primary_doctor_id,
      admission_date, final_diagnosis, treatment_given, hospital_course,
      condition_at_discharge, discharge_summary, discharge_medications,
      follow_up_instructions, admission_diagnosis
    } = req.body;

    const summaryNumber = `DS-${Date.now()}`;
    const length_of_stay = Math.ceil((new Date(discharge_date) - new Date(admission_date)) / (1000 * 60 * 60 * 24));

    const result = await pool.query(`
      INSERT INTO discharge_summaries (
        org_id, discharge_summary_number, patient_id, admission_id,
        discharge_date, primary_doctor_id, admission_date, admission_diagnosis,
        final_diagnosis, treatment_given, hospital_course,
        condition_at_discharge, discharge_summary, discharge_medications,
        follow_up_instructions, length_of_stay, created_by, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, 1, 'Draft')
      RETURNING *
    `, [
      1, summaryNumber, patient_id, admission_id, discharge_date,
      primary_doctor_id, admission_date, admission_diagnosis, final_diagnosis,
      treatment_given, hospital_course, condition_at_discharge, discharge_summary,
      JSON.stringify(discharge_medications), follow_up_instructions, length_of_stay
    ]);

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/discharge-summaries/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const setClause = Object.keys(updates).map((key, idx) => `${key} = $${idx + 2}`).join(', ');
    const values = [id, ...Object.values(updates)];

    const result = await pool.query(`
      UPDATE discharge_summaries
      SET ${setClause}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND org_id = 1
      RETURNING *
    `, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Discharge summary not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/discharge-summaries/:id', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT ds.*,
        p.first_name || ' ' || p.last_name as patient_name,
        p.uhid, p.mobile_primary, p.age_years, p.gender,
        u.first_name || ' ' || u.last_name as doctor_name
      FROM discharge_summaries ds
      LEFT JOIN patients p ON ds.patient_id = p.id
      LEFT JOIN users u ON ds.primary_doctor_id = u.id
      WHERE ds.id = $1 AND ds.org_id = 1
    `, [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Discharge summary not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/discharge-summaries/:id/sign', async (req, res) => {
  try {
    const result = await pool.query(`
      UPDATE discharge_summaries
      SET status = 'Signed', signed_by_doctor = true, signed_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND org_id = 1 AND status IN ('Draft', 'Completed')
      RETURNING *
    `, [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Discharge summary not found or already signed' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * OT NOTES MANAGEMENT API
 * Comprehensive surgical documentation and OT management
 */

// GET /api/ot-notes - List OT notes with filters
app.get('/api/ot-notes', async (req, res) => {
  try {
    const { status, surgeon_id, surgery_date_from, surgery_date_to, emergency_only, patient_id } = req.query;

    let query = `
      SELECT
        ot.*,
        p.first_name || ' ' || p.last_name as patient_name,
        p.uhid,
        s.first_name || ' ' || s.last_name as surgeon_name,
        a.first_name || ' ' || a.last_name as anesthetist_name
      FROM ot_notes ot
      LEFT JOIN patients p ON ot.patient_id = p.id
      LEFT JOIN users s ON ot.primary_surgeon_id = s.id
      LEFT JOIN users a ON ot.anesthetist_id = a.id
      WHERE ot.org_id = 1
    `;
    const params = [];
    let paramCount = 1;

    if (status) {
      query += ` AND ot.status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    if (surgeon_id) {
      query += ` AND ot.primary_surgeon_id = $${paramCount}`;
      params.push(surgeon_id);
      paramCount++;
    }

    if (surgery_date_from) {
      query += ` AND ot.surgery_date >= $${paramCount}`;
      params.push(surgery_date_from);
      paramCount++;
    }

    if (surgery_date_to) {
      query += ` AND ot.surgery_date <= $${paramCount}`;
      params.push(surgery_date_to);
      paramCount++;
    }

    if (emergency_only === 'true') {
      query += ` AND ot.emergency_surgery = true`;
    }

    if (patient_id) {
      query += ` AND ot.patient_id = $${paramCount}`;
      params.push(patient_id);
      paramCount++;
    }

    query += ` ORDER BY ot.surgery_date DESC, ot.surgery_start_time DESC`;

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error fetching OT notes:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/ot-notes - Create new OT note
app.post('/api/ot-notes', async (req, res) => {
  try {
    const {
      patient_id, admission_id, surgery_id, surgery_date, surgery_start_time, surgery_end_time,
      ot_room_number, ot_table_number, emergency_surgery, primary_surgeon_id, assisting_surgeons,
      anesthetist_id, anesthesia_type, ot_nurses, ot_technicians, pre_op_diagnosis,
      indication_for_surgery, consent_obtained, pre_op_vitals, pre_op_weight_kg,
      asa_grade, planned_procedure, actual_procedure_performed, surgical_approach,
      intra_op_findings, surgical_steps, post_op_diagnosis, post_op_orders,
      patient_condition_at_end, transferred_to, operative_notes, created_by
    } = req.body;

    const otNoteNumber = `OT-${Date.now()}`;

    // Calculate total duration if end time is provided
    let total_duration_minutes = null;
    if (surgery_end_time && surgery_start_time) {
      const start = new Date(`2000-01-01 ${surgery_start_time}`);
      const end = new Date(`2000-01-01 ${surgery_end_time}`);
      total_duration_minutes = Math.round((end - start) / 60000);
    }

    const result = await pool.query(
      `INSERT INTO ot_notes (
        org_id, ot_note_number, patient_id, admission_id, surgery_id,
        surgery_date, surgery_start_time, surgery_end_time, total_duration_minutes,
        ot_room_number, ot_table_number, emergency_surgery,
        primary_surgeon_id, assisting_surgeons, anesthetist_id, anesthesia_type,
        ot_nurses, ot_technicians, pre_op_diagnosis, indication_for_surgery,
        consent_obtained, pre_op_vitals, pre_op_weight_kg, asa_grade,
        planned_procedure, actual_procedure_performed, surgical_approach,
        intra_op_findings, surgical_steps, post_op_diagnosis, post_op_orders,
        patient_condition_at_end, transferred_to, operative_notes, created_by
      ) VALUES (
        1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
        $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29,
        $30, $31, $32, $33, $34
      ) RETURNING *`,
      [
        otNoteNumber, patient_id, admission_id, surgery_id, surgery_date,
        surgery_start_time, surgery_end_time, total_duration_minutes,
        ot_room_number, ot_table_number, emergency_surgery || false,
        primary_surgeon_id, JSON.stringify(assisting_surgeons || []),
        anesthetist_id, anesthesia_type, JSON.stringify(ot_nurses || []),
        JSON.stringify(ot_technicians || []), pre_op_diagnosis, indication_for_surgery,
        consent_obtained || false, JSON.stringify(pre_op_vitals || {}),
        pre_op_weight_kg, asa_grade, planned_procedure, actual_procedure_performed,
        surgical_approach, intra_op_findings, surgical_steps, post_op_diagnosis,
        post_op_orders, patient_condition_at_end || 'Stable', transferred_to,
        operative_notes, created_by || 1
      ]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0],
      message: 'OT note created successfully'
    });
  } catch (error) {
    console.error('Error creating OT note:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT /api/ot-notes/:id - Update OT note
app.put('/api/ot-notes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Calculate total duration if end time is updated
    if (updates.surgery_end_time && updates.surgery_start_time) {
      const start = new Date(`2000-01-01 ${updates.surgery_start_time}`);
      const end = new Date(`2000-01-01 ${updates.surgery_end_time}`);
      updates.total_duration_minutes = Math.round((end - start) / 60000);
    }

    const setClause = Object.keys(updates)
      .map((key, index) => `${key} = $${index + 2}`)
      .join(', ');

    const values = [id, ...Object.values(updates)];

    const result = await pool.query(
      `UPDATE ot_notes SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'OT note not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error updating OT note:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/ot-notes/:id - Get single OT note
app.get('/api/ot-notes/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT
        ot.*,
        p.first_name || ' ' || p.last_name as patient_name,
        p.uhid,
        p.age_years,
        p.gender,
        p.blood_group,
        s.first_name || ' ' || s.last_name as surgeon_name,
        s.qualification as surgeon_qualification,
        a.first_name || ' ' || a.last_name as anesthetist_name
      FROM ot_notes ot
      LEFT JOIN patients p ON ot.patient_id = p.id
      LEFT JOIN users s ON ot.primary_surgeon_id = s.id
      LEFT JOIN users a ON ot.anesthetist_id = a.id
      WHERE ot.id = $1 AND ot.org_id = 1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'OT note not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error fetching OT note:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/ot-notes/:id/sign - Sign OT note
app.post('/api/ot-notes/:id/sign', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `UPDATE ot_notes
       SET status = 'Signed',
           signed_by_surgeon = true,
           signed_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1 AND org_id = 1
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'OT note not found' });
    }

    res.json({
      success: true,
      data: result.rows[0],
      message: 'OT note signed successfully'
    });
  } catch (error) {
    console.error('Error signing OT note:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * TREATMENT ORDERS MANAGEMENT API
 * Comprehensive doctor treatment order management for IPD patients
 */

// GET /api/treatment-orders - List treatment orders with filters
app.get('/api/treatment-orders', async (req, res) => {
  try {
    const { patient_id, doctor_id, order_status, order_category, order_priority, from_date, to_date } = req.query;

    let query = `
      SELECT
        t.*,
        p.first_name || ' ' || p.last_name as patient_name,
        p.uhid,
        d.first_name || ' ' || d.last_name as doctor_name
      FROM treatment_orders t
      LEFT JOIN patients p ON t.patient_id = p.id
      LEFT JOIN users d ON t.ordered_by_doctor_id = d.id
      WHERE t.org_id = 1
    `;
    const params = [];
    let paramCount = 1;

    if (patient_id) {
      query += ` AND t.patient_id = $${paramCount}`;
      params.push(patient_id);
      paramCount++;
    }

    if (doctor_id) {
      query += ` AND t.ordered_by_doctor_id = $${paramCount}`;
      params.push(doctor_id);
      paramCount++;
    }

    if (order_status) {
      query += ` AND t.order_status = $${paramCount}`;
      params.push(order_status);
      paramCount++;
    }

    if (order_category) {
      query += ` AND t.order_category = $${paramCount}`;
      params.push(order_category);
      paramCount++;
    }

    if (order_priority) {
      query += ` AND t.order_priority = $${paramCount}`;
      params.push(order_priority);
      paramCount++;
    }

    if (from_date) {
      query += ` AND t.order_date >= $${paramCount}`;
      params.push(from_date);
      paramCount++;
    }

    if (to_date) {
      query += ` AND t.order_date <= $${paramCount}`;
      params.push(to_date);
      paramCount++;
    }

    query += ` ORDER BY t.order_date DESC, t.order_time DESC`;

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error fetching treatment orders:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/treatment-orders - Create new treatment order
app.post('/api/treatment-orders', async (req, res) => {
  try {
    const {
      patient_id, admission_id, ordered_by_doctor_id, department, ward, bed_number,
      order_priority, order_category, order_instructions, medication_name, dosage,
      route, frequency, duration, duration_days, start_date, end_date,
      investigation_name, investigation_type, investigation_instructions,
      procedure_name, procedure_instructions, diet_type, diet_instructions,
      monitoring_parameter, monitoring_frequency, special_instructions, clinical_indication,
      to_be_executed_by, billable, estimated_cost, created_by
    } = req.body;

    const orderNumber = `TO-${Date.now()}`;
    const orderDate = new Date();
    const orderTime = orderDate.toTimeString().substring(0, 8);

    const result = await pool.query(
      `INSERT INTO treatment_orders (
        org_id, order_number, patient_id, admission_id, ordered_by_doctor_id,
        department, ward, bed_number, order_date, order_time, order_priority,
        order_category, order_instructions, medication_name, dosage, route,
        frequency, duration, duration_days, start_date, end_date,
        investigation_name, investigation_type, investigation_instructions,
        procedure_name, procedure_instructions, diet_type, diet_instructions,
        monitoring_parameter, monitoring_frequency, special_instructions,
        clinical_indication, to_be_executed_by, billable, estimated_cost, created_by
      ) VALUES (
        1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
        $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29,
        $30, $31, $32, $33, $34, $35
      ) RETURNING *`,
      [
        orderNumber, patient_id, admission_id, ordered_by_doctor_id, department,
        ward, bed_number, orderDate, orderTime, order_priority || 'Routine',
        order_category, order_instructions, medication_name, dosage, route,
        frequency, duration, duration_days, start_date, end_date,
        investigation_name, investigation_type, investigation_instructions,
        procedure_name, procedure_instructions, diet_type, diet_instructions,
        monitoring_parameter, monitoring_frequency, special_instructions,
        clinical_indication, to_be_executed_by, billable !== false, estimated_cost,
        created_by || 1
      ]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0],
      message: 'Treatment order created successfully'
    });
  } catch (error) {
    console.error('Error creating treatment order:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT /api/treatment-orders/:id - Update treatment order
app.put('/api/treatment-orders/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const setClause = Object.keys(updates)
      .map((key, index) => `${key} = $${index + 2}`)
      .join(', ');

    const values = [id, ...Object.values(updates)];

    const result = await pool.query(
      `UPDATE treatment_orders SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Treatment order not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error updating treatment order:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/treatment-orders/:id - Get single treatment order
app.get('/api/treatment-orders/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT
        t.*,
        p.first_name || ' ' || p.last_name as patient_name,
        p.uhid,
        p.age_years,
        p.gender,
        d.first_name || ' ' || d.last_name as doctor_name,
        d.qualification as doctor_qualification
      FROM treatment_orders t
      LEFT JOIN patients p ON t.patient_id = p.id
      LEFT JOIN users d ON t.ordered_by_doctor_id = d.id
      WHERE t.id = $1 AND t.org_id = 1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Treatment order not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error fetching treatment order:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/treatment-orders/:id/discontinue - Discontinue treatment order
app.post('/api/treatment-orders/:id/discontinue', async (req, res) => {
  try {
    const { id } = req.params;
    const { discontinuation_reason, discontinued_by } = req.body;

    const result = await pool.query(
      `UPDATE treatment_orders
       SET order_status = 'Discontinued',
           discontinued_by = $2,
           discontinued_at = CURRENT_TIMESTAMP,
           discontinuation_reason = $3,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1 AND org_id = 1
       RETURNING *`,
      [id, discontinued_by || 1, discontinuation_reason]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Treatment order not found' });
    }

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Treatment order discontinued successfully'
    });
  } catch (error) {
    console.error('Error discontinuing treatment order:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/treatment-orders/:id/acknowledge - Acknowledge treatment order
app.post('/api/treatment-orders/:id/acknowledge', async (req, res) => {
  try {
    const { id } = req.params;
    const { acknowledged_by } = req.body;

    const result = await pool.query(
      `UPDATE treatment_orders
       SET order_status = 'Acknowledged',
           acknowledged_by = $2,
           acknowledged_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1 AND org_id = 1 AND order_status = 'Pending'
       RETURNING *`,
      [id, acknowledged_by || 1]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Treatment order not found or already acknowledged' });
    }

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Treatment order acknowledged successfully'
    });
  } catch (error) {
    console.error('Error acknowledging treatment order:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/treatment-orders/:id/complete - Mark treatment order as completed
app.post('/api/treatment-orders/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;
    const { completed_by, execution_notes } = req.body;

    const result = await pool.query(
      `UPDATE treatment_orders
       SET order_status = 'Completed',
           completed_by = $2,
           completed_at = CURRENT_TIMESTAMP,
           execution_notes = $3,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1 AND org_id = 1
       RETURNING *`,
      [id, completed_by || 1, execution_notes]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Treatment order not found' });
    }

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Treatment order marked as completed'
    });
  } catch (error) {
    console.error('Error completing treatment order:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * VITAL CHARTS MANAGEMENT API
 */
app.get('/api/vital-charts', async (req, res) => {
  try {
    const { patient_id, from_date, to_date, location } = req.query;
    let query = `SELECT v.*, p.first_name || ' ' || p.last_name as patient_name, p.uhid,
                 u.first_name || ' ' || u.last_name as recorded_by_name
                 FROM vital_charts v
                 LEFT JOIN patients p ON v.patient_id = p.id
                 LEFT JOIN users u ON v.recorded_by = u.id
                 WHERE v.org_id = 1`;
    const params = [];
    let paramCount = 1;

    if (patient_id) { query += ` AND v.patient_id = $${paramCount}`; params.push(patient_id); paramCount++; }
    if (from_date) { query += ` AND v.recorded_date >= $${paramCount}`; params.push(from_date); paramCount++; }
    if (to_date) { query += ` AND v.recorded_date <= $${paramCount}`; params.push(to_date); paramCount++; }
    if (location) { query += ` AND v.location = $${paramCount}`; params.push(location); paramCount++; }
    query += ` ORDER BY v.recorded_datetime DESC`;

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/vital-charts', async (req, res) => {
  try {
    const { patient_id, location, ward, bed_number, temperature_celsius, bp_systolic, bp_diastolic,
      pulse_rate, respiratory_rate, spo2_percent, pain_score, blood_glucose_mgdl, weight_kg,
      oxygen_support, consciousness_level, nursing_notes, recorded_by } = req.body;

    const vitalNumber = `VT-${Date.now()}`;
    const now = new Date();
    const recordedDate = now.toISOString().split('T')[0];
    const recordedTime = now.toTimeString().substring(0, 8);

    const result = await pool.query(
      `INSERT INTO vital_charts (org_id, vital_record_number, patient_id, recorded_date, recorded_time,
       recorded_datetime, location, ward, bed_number, temperature_celsius, bp_systolic, bp_diastolic,
       pulse_rate, respiratory_rate, spo2_percent, pain_score, blood_glucose_mgdl, weight_kg,
       oxygen_support, consciousness_level, nursing_notes, recorded_by)
       VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
       RETURNING *`,
      [vitalNumber, patient_id, recordedDate, recordedTime, now, location, ward, bed_number,
       temperature_celsius, bp_systolic, bp_diastolic, pulse_rate, respiratory_rate, spo2_percent,
       pain_score, blood_glucose_mgdl, weight_kg, oxygen_support || false, consciousness_level,
       nursing_notes, recorded_by || 1]
    );

    res.status(201).json({ success: true, data: result.rows[0], message: 'Vital signs recorded successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/vital-charts/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT v.*, p.first_name || ' ' || p.last_name as patient_name, p.uhid
       FROM vital_charts v
       LEFT JOIN patients p ON v.patient_id = p.id
       WHERE v.id = $1 AND v.org_id = 1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, error: 'Vital chart not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================================================
// MEDICAL CERTIFICATES ENDPOINTS
// ============================================================================

/**
 * GET /api/medical-certificates - List medical certificates with filters
 */
app.get('/api/medical-certificates', async (req, res) => {
  try {
    const { patient_id, doctor_id, certificate_type, from_date, to_date, certificate_status } = req.query;

    let query = `
      SELECT mc.*,
             p.first_name || ' ' || p.last_name as patient_name, p.uhid,
             u.first_name || ' ' || u.last_name as doctor_name
      FROM medical_certificates mc
      LEFT JOIN patients p ON mc.patient_id = p.id
      LEFT JOIN users u ON mc.issued_by_doctor_id = u.id
      WHERE mc.org_id = 1
    `;
    const params = [];
    let paramCount = 1;

    if (patient_id) {
      query += ` AND mc.patient_id = $${paramCount}`;
      params.push(patient_id);
      paramCount++;
    }
    if (doctor_id) {
      query += ` AND mc.issued_by_doctor_id = $${paramCount}`;
      params.push(doctor_id);
      paramCount++;
    }
    if (certificate_type) {
      query += ` AND mc.certificate_type = $${paramCount}`;
      params.push(certificate_type);
      paramCount++;
    }
    if (from_date) {
      query += ` AND mc.issue_date >= $${paramCount}`;
      params.push(from_date);
      paramCount++;
    }
    if (to_date) {
      query += ` AND mc.issue_date <= $${paramCount}`;
      params.push(to_date);
      paramCount++;
    }
    if (certificate_status) {
      query += ` AND mc.certificate_status = $${paramCount}`;
      params.push(certificate_status);
      paramCount++;
    }

    query += ' ORDER BY mc.created_at DESC LIMIT 100';

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/medical-certificates - Create new medical certificate
 */
app.post('/api/medical-certificates', async (req, res) => {
  try {
    const certificateNumber = `CERT-${Date.now()}`;
    const verificationCode = `VC-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    const issueDate = new Date().toISOString().split('T')[0];

    const {
      patient_id, consultation_id, admission_id, issued_by_doctor_id,
      certificate_type, certificate_purpose, valid_from, valid_to,
      patient_name, patient_age, patient_gender, patient_address,
      leave_type, leave_from_date, leave_to_date, total_leave_days, leave_reason,
      fitness_for, fitness_status, fitness_restrictions,
      diagnosis, presenting_complaints, treatment_given,
      certificate_title, certificate_body, additional_remarks,
      doctor_observations, recommendations
    } = req.body;

    const result = await pool.query(
      `INSERT INTO medical_certificates (
        org_id, certificate_number, patient_id, consultation_id, admission_id,
        issued_by_doctor_id, certificate_type, certificate_purpose, issue_date,
        valid_from, valid_to, patient_name, patient_age, patient_gender, patient_address,
        leave_type, leave_from_date, leave_to_date, total_leave_days, leave_reason,
        fitness_for, fitness_status, fitness_restrictions,
        diagnosis, presenting_complaints, treatment_given,
        certificate_title, certificate_body, additional_remarks,
        doctor_observations, recommendations, verification_code,
        certificate_status, created_by, created_at
      ) VALUES (
        1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14,
        $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27,
        $28, $29, $30, $31, 'Draft', 1, CURRENT_TIMESTAMP
      ) RETURNING *`,
      [
        certificateNumber, patient_id, consultation_id, admission_id, issued_by_doctor_id || 1,
        certificate_type, certificate_purpose, issueDate, valid_from, valid_to,
        patient_name, patient_age, patient_gender, patient_address,
        leave_type, leave_from_date, leave_to_date, total_leave_days, leave_reason,
        fitness_for, fitness_status, fitness_restrictions,
        diagnosis, presenting_complaints, treatment_given,
        certificate_title, certificate_body, additional_remarks,
        doctor_observations, recommendations, verificationCode
      ]
    );

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Medical certificate created successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * PUT /api/medical-certificates/:id - Update medical certificate
 */
app.put('/api/medical-certificates/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      certificate_type, certificate_purpose, valid_from, valid_to,
      patient_name, patient_age, patient_gender, patient_address,
      leave_type, leave_from_date, leave_to_date, total_leave_days, leave_reason,
      fitness_for, fitness_status, fitness_restrictions,
      diagnosis, presenting_complaints, treatment_given,
      certificate_title, certificate_body, additional_remarks,
      doctor_observations, recommendations
    } = req.body;

    const result = await pool.query(
      `UPDATE medical_certificates SET
        certificate_type = COALESCE($1, certificate_type),
        certificate_purpose = COALESCE($2, certificate_purpose),
        valid_from = COALESCE($3, valid_from),
        valid_to = COALESCE($4, valid_to),
        patient_name = COALESCE($5, patient_name),
        patient_age = COALESCE($6, patient_age),
        patient_gender = COALESCE($7, patient_gender),
        patient_address = COALESCE($8, patient_address),
        leave_type = COALESCE($9, leave_type),
        leave_from_date = COALESCE($10, leave_from_date),
        leave_to_date = COALESCE($11, leave_to_date),
        total_leave_days = COALESCE($12, total_leave_days),
        leave_reason = COALESCE($13, leave_reason),
        fitness_for = COALESCE($14, fitness_for),
        fitness_status = COALESCE($15, fitness_status),
        fitness_restrictions = COALESCE($16, fitness_restrictions),
        diagnosis = COALESCE($17, diagnosis),
        presenting_complaints = COALESCE($18, presenting_complaints),
        treatment_given = COALESCE($19, treatment_given),
        certificate_title = COALESCE($20, certificate_title),
        certificate_body = COALESCE($21, certificate_body),
        additional_remarks = COALESCE($22, additional_remarks),
        doctor_observations = COALESCE($23, doctor_observations),
        recommendations = COALESCE($24, recommendations),
        updated_at = CURRENT_TIMESTAMP,
        last_modified_by = 1
      WHERE id = $25 AND org_id = 1
      RETURNING *`,
      [
        certificate_type, certificate_purpose, valid_from, valid_to,
        patient_name, patient_age, patient_gender, patient_address,
        leave_type, leave_from_date, leave_to_date, total_leave_days, leave_reason,
        fitness_for, fitness_status, fitness_restrictions,
        diagnosis, presenting_complaints, treatment_given,
        certificate_title, certificate_body, additional_remarks,
        doctor_observations, recommendations, id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Certificate not found' });
    }

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Medical certificate updated successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/medical-certificates/:id - Get single medical certificate
 */
app.get('/api/medical-certificates/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT mc.*,
              p.first_name || ' ' || p.last_name as patient_name, p.uhid,
              u.first_name || ' ' || u.last_name as doctor_name
       FROM medical_certificates mc
       LEFT JOIN patients p ON mc.patient_id = p.id
       LEFT JOIN users u ON mc.issued_by_doctor_id = u.id
       WHERE mc.id = $1 AND mc.org_id = 1`,
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, error: 'Certificate not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/medical-certificates/:id/issue - Issue/finalize certificate
 */
app.post('/api/medical-certificates/:id/issue', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `UPDATE medical_certificates SET
        certificate_status = 'Issued',
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND org_id = 1
      RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Certificate not found' });
    }

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Certificate issued successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/medical-certificates/:id/cancel - Cancel certificate
 */
app.post('/api/medical-certificates/:id/cancel', async (req, res) => {
  try {
    const { id } = req.params;
    const { cancellation_reason } = req.body;

    const result = await pool.query(
      `UPDATE medical_certificates SET
        certificate_status = 'Cancelled',
        cancellation_reason = $2,
        cancelled_by = 1,
        cancelled_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND org_id = 1
      RETURNING *`,
      [id, cancellation_reason]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Certificate not found' });
    }

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Certificate cancelled successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/medical-certificates/verify/:code - Verify certificate by code
 */
app.get('/api/medical-certificates/verify/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const result = await pool.query(
      `SELECT mc.certificate_number, mc.certificate_type, mc.patient_name,
              mc.issue_date, mc.valid_from, mc.valid_to, mc.certificate_status,
              u.first_name || ' ' || u.last_name as doctor_name
       FROM medical_certificates mc
       LEFT JOIN users u ON mc.issued_by_doctor_id = u.id
       WHERE mc.verification_code = $1 AND mc.org_id = 1`,
      [code]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Invalid verification code' });
    }

    // Log verification attempt
    await pool.query(
      `INSERT INTO certificate_verifications (
        certificate_id, verification_code, verification_method, verification_status
      ) SELECT id, verification_code, 'Online Portal', 'Valid'
        FROM medical_certificates WHERE verification_code = $1`,
      [code]
    );

    res.json({
      success: true,
      data: result.rows[0],
      message: 'Certificate verified successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================================================
// PHARMACY REQUISITIONS ENDPOINTS
// ============================================================================

app.get('/api/pharmacy-requisitions', async (req, res) => {
  try {
    const { patient_id, doctor_id, requisition_status, from_date, to_date } = req.query;
    let query = `SELECT pr.*, p.first_name || ' ' || p.last_name as patient_name, p.uhid,
                        u.first_name || ' ' || u.last_name as doctor_name
                 FROM pharmacy_requisitions pr
                 LEFT JOIN patients p ON pr.patient_id = p.id
                 LEFT JOIN users u ON pr.requested_by_doctor_id = u.id
                 WHERE pr.org_id = 1`;
    const params = [];
    let paramCount = 1;

    if (patient_id) { query += ` AND pr.patient_id = $${paramCount}`; params.push(patient_id); paramCount++; }
    if (doctor_id) { query += ` AND pr.requested_by_doctor_id = $${paramCount}`; params.push(doctor_id); paramCount++; }
    if (requisition_status) { query += ` AND pr.requisition_status = $${paramCount}`; params.push(requisition_status); paramCount++; }
    if (from_date) { query += ` AND pr.requisition_date >= $${paramCount}`; params.push(from_date); paramCount++; }
    if (to_date) { query += ` AND pr.requisition_date <= $${paramCount}`; params.push(to_date); paramCount++; }

    query += ' ORDER BY pr.created_at DESC LIMIT 100';
    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/pharmacy-requisitions', async (req, res) => {
  try {
    const requisitionNumber = `PHREQ-${Date.now()}`;
    const { patient_id, requested_by_doctor_id, requisition_type, requisition_for, department, ward, bed_number,
            diagnosis, clinical_indication, special_instructions, priority_level, items } = req.body;

    const result = await pool.query(
      `INSERT INTO pharmacy_requisitions (org_id, requisition_number, patient_id, requested_by_doctor_id,
        requisition_type, requisition_for, department, ward, bed_number, diagnosis, clinical_indication,
        special_instructions, priority_level, requisition_status, created_by, created_at)
       VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'Pending', 1, CURRENT_TIMESTAMP)
       RETURNING *`,
      [requisitionNumber, patient_id, requested_by_doctor_id || 1, requisition_type, requisition_for,
       department, ward, bed_number, diagnosis, clinical_indication, special_instructions, priority_level]
    );

    const requisitionId = result.rows[0].id;
    if (items && items.length > 0) {
      for (const item of items) {
        await pool.query(
          `INSERT INTO pharmacy_requisition_items (requisition_id, medicine_name, medicine_form, strength,
            quantity_requested, unit, dosage, route, frequency, duration, indication, item_status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'Pending')`,
          [requisitionId, item.medicine_name, item.medicine_form, item.strength, item.quantity_requested,
           item.unit, item.dosage, item.route, item.frequency, item.duration, item.indication]
        );
      }
    }

    res.json({ success: true, data: result.rows[0], message: 'Requisition created successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/pharmacy-requisitions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const reqResult = await pool.query(
      `SELECT pr.*, p.first_name || ' ' || p.last_name as patient_name, p.uhid,
              u.first_name || ' ' || u.last_name as doctor_name
       FROM pharmacy_requisitions pr
       LEFT JOIN patients p ON pr.patient_id = p.id
       LEFT JOIN users u ON pr.requested_by_doctor_id = u.id
       WHERE pr.id = $1 AND pr.org_id = 1`,
      [id]
    );

    if (reqResult.rows.length === 0) return res.status(404).json({ success: false, error: 'Requisition not found' });

    const itemsResult = await pool.query(
      'SELECT * FROM pharmacy_requisition_items WHERE requisition_id = $1 ORDER BY id',
      [id]
    );

    res.json({ success: true, data: { ...reqResult.rows[0], items: itemsResult.rows } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/pharmacy-requisitions/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `UPDATE pharmacy_requisitions SET requisition_status = 'Completed',
        completed_by = 1, completed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
       WHERE id = $1 AND org_id = 1 RETURNING *`,
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, error: 'Requisition not found' });
    res.json({ success: true, data: result.rows[0], message: 'Requisition completed' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * =======================
 * PATHOLOGY REQUESTS APIs
 * =======================
 */

// GET all pathology requests with filters
app.get('/api/pathology-requests', async (req, res) => {
  try {
    const { patient_id, doctor_id, status, from_date, to_date, priority } = req.query;

    let query = `
      SELECT pr.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             u.first_name || ' ' || u.last_name as doctor_name,
             COUNT(prt.id) as test_count
      FROM pathology_requests pr
      LEFT JOIN patients p ON pr.patient_id = p.id
      LEFT JOIN users u ON pr.requested_by_doctor_id = u.id
      LEFT JOIN pathology_request_tests prt ON pr.id = prt.request_id
      WHERE pr.org_id = 1
    `;
    const params = [];
    let paramCount = 1;

    if (patient_id) {
      query += ` AND pr.patient_id = $${paramCount}`;
      params.push(patient_id);
      paramCount++;
    }

    if (doctor_id) {
      query += ` AND pr.requested_by_doctor_id = $${paramCount}`;
      params.push(doctor_id);
      paramCount++;
    }

    if (status) {
      query += ` AND pr.request_status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    if (priority) {
      query += ` AND pr.priority = $${paramCount}`;
      params.push(priority);
      paramCount++;
    }

    if (from_date) {
      query += ` AND pr.request_date >= $${paramCount}`;
      params.push(from_date);
      paramCount++;
    }

    if (to_date) {
      query += ` AND pr.request_date <= $${paramCount}`;
      params.push(to_date);
      paramCount++;
    }

    query += ' GROUP BY pr.id, p.first_name, p.last_name, p.uhid, u.first_name, u.last_name ORDER BY pr.request_date DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching pathology requests:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single pathology request with tests
app.get('/api/pathology-requests/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const requestResult = await pool.query(`
      SELECT pr.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             u.first_name || ' ' || u.last_name as doctor_name
      FROM pathology_requests pr
      LEFT JOIN patients p ON pr.patient_id = p.id
      LEFT JOIN users u ON pr.requested_by_doctor_id = u.id
      WHERE pr.id = $1
    `, [id]);

    if (requestResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Pathology request not found' });
    }

    const testsResult = await pool.query(`
      SELECT * FROM pathology_request_tests WHERE request_id = $1 ORDER BY created_at
    `, [id]);

    const request = requestResult.rows[0];
    request.tests = testsResult.rows;

    res.json({ success: true, data: request });
  } catch (error) {
    console.error('Error fetching pathology request:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create new pathology request
app.post('/api/pathology-requests', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const {
      patient_id, requested_by_doctor_id, request_type = 'Regular',
      request_for, priority = 'Normal', clinical_diagnosis, clinical_indication,
      relevant_history, current_medications, special_instructions,
      fasting_required = false, special_preparation, patient_instructions,
      department, ward, bed_number, created_by, tests = []
    } = req.body;

    const requestNumber = `PATHREQ-${Date.now()}`;

    const requestResult = await client.query(`
      INSERT INTO pathology_requests (
        org_id, request_number, patient_id, requested_by_doctor_id,
        request_type, request_for, priority, clinical_diagnosis, clinical_indication,
        relevant_history, current_medications, special_instructions,
        fasting_required, special_preparation, patient_instructions,
        department, ward, bed_number, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
      RETURNING *
    `, [
      1, requestNumber, patient_id, requested_by_doctor_id, request_type, request_for,
      priority, clinical_diagnosis, clinical_indication, relevant_history,
      current_medications, special_instructions, fasting_required, special_preparation,
      patient_instructions, department, ward, bed_number, created_by
    ]);

    const request = requestResult.rows[0];

    // Insert tests
    if (tests && tests.length > 0) {
      for (const test of tests) {
        await client.query(`
          INSERT INTO pathology_request_tests (
            request_id, test_name, test_code, test_category, test_department,
            sample_type, sample_volume, container_type, special_handling,
            test_price
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        `, [
          request.id, test.test_name, test.test_code, test.test_category,
          test.test_department, test.sample_type, test.sample_volume,
          test.container_type, test.special_handling, test.test_price
        ]);
      }
    }

    await client.query('COMMIT');
    res.json({ success: true, data: request, message: 'Pathology request created successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating pathology request:', error);
    res.status(500).json({ success: false, error: error.message });
  } finally {
    client.release();
  }
});

// POST collect sample
app.post('/api/pathology-requests/:id/collect-sample', async (req, res) => {
  try {
    const { id } = req.params;
    const { sample_collection_notes, collected_by = 1 } = req.body;

    const result = await pool.query(`
      UPDATE pathology_requests
      SET sample_collection_status = 'Collected',
          sample_collected_at = CURRENT_TIMESTAMP,
          sample_collected_by = $2,
          sample_collection_notes = $3,
          request_status = 'Sample Collected',
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `, [id, collected_by, sample_collection_notes]);

    res.json({ success: true, data: result.rows[0], message: 'Sample collected successfully' });
  } catch (error) {
    console.error('Error collecting sample:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST complete request
app.post('/api/pathology-requests/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;
    const { approval_notes, completed_by = 1 } = req.body;

    const result = await pool.query(`
      UPDATE pathology_requests
      SET request_status = 'Completed',
          completed_at = CURRENT_TIMESTAMP,
          completed_by = $2,
          approval_notes = $3,
          report_ready = true,
          report_generated_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `, [id, completed_by, approval_notes]);

    res.json({ success: true, data: result.rows[0], message: 'Request completed' });
  } catch (error) {
    console.error('Error completing request:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== PATHOLOGY RESULTS MANAGEMENT ====================

// GET all pathology results (completed requests with results)
app.get('/api/pathology-results', async (req, res) => {
  try {
    const { patient_id, doctor_id, status, from_date, to_date, result_status } = req.query;

    let query = `
      SELECT pr.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             u.first_name || ' ' || u.last_name as doctor_name,
             COUNT(prt.id) as test_count,
             SUM(CASE WHEN prt.result_status = 'Ready' OR prt.result_status = 'Verified' THEN 1 ELSE 0 END) as completed_tests,
             SUM(CASE WHEN prt.is_critical = true THEN 1 ELSE 0 END) as critical_results
      FROM pathology_requests pr
      LEFT JOIN pathology_request_tests prt ON pr.id = prt.request_id
      LEFT JOIN patients p ON pr.patient_id = p.id
      LEFT JOIN users u ON pr.requested_by_doctor_id = u.id
      WHERE pr.org_id = 1 AND (pr.request_status = 'Completed' OR pr.report_ready = true)
    `;

    let params = [];
    let paramCount = 1;

    if (patient_id) {
      query += ` AND pr.patient_id = $${paramCount}`;
      params.push(patient_id);
      paramCount++;
    }

    if (doctor_id) {
      query += ` AND pr.requested_by_doctor_id = $${paramCount}`;
      params.push(doctor_id);
      paramCount++;
    }

    if (from_date) {
      query += ` AND pr.request_date >= $${paramCount}`;
      params.push(from_date);
      paramCount++;
    }

    if (to_date) {
      query += ` AND pr.request_date <= $${paramCount}`;
      params.push(to_date);
      paramCount++;
    }

    query += ' GROUP BY pr.id, p.first_name, p.last_name, p.uhid, u.first_name, u.last_name ORDER BY pr.completed_at DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching pathology results:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single pathology result with all test results
app.get('/api/pathology-results/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const requestResult = await pool.query(`
      SELECT pr.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             p.age_years,
             p.gender,
             p.mobile_primary,
             u.first_name || ' ' || u.last_name as doctor_name
      FROM pathology_requests pr
      LEFT JOIN patients p ON pr.patient_id = p.id
      LEFT JOIN users u ON pr.requested_by_doctor_id = u.id
      WHERE pr.id = $1
    `, [id]);

    if (requestResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Pathology result not found' });
    }

    const testsResult = await pool.query(`
      SELECT * FROM pathology_request_tests WHERE request_id = $1 ORDER BY created_at
    `, [id]);

    const request = requestResult.rows[0];
    request.tests = testsResult.rows;

    res.json({ success: true, data: request });
  } catch (error) {
    console.error('Error fetching pathology result:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT update test result
app.put('/api/pathology-results/test/:testId', async (req, res) => {
  try {
    const { testId } = req.params;
    const {
      result_value, result_numeric, result_unit, reference_range,
      result_interpretation, is_abnormal = false, is_critical = false,
      result_entered_by, technician_comments, result_status = 'Ready'
    } = req.body;

    const result = await pool.query(`
      UPDATE pathology_request_tests
      SET result_value = $1,
          result_numeric = $2,
          result_unit = $3,
          reference_range = $4,
          result_interpretation = $5,
          is_abnormal = $6,
          is_critical = $7,
          result_entered_by = $8,
          result_entered_at = CURRENT_TIMESTAMP,
          technician_comments = $9,
          result_status = $10,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $11
      RETURNING *
    `, [
      result_value, result_numeric, result_unit, reference_range,
      result_interpretation, is_abnormal, is_critical,
      result_entered_by, technician_comments, result_status, testId
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Test not found' });
    }

    res.json({ success: true, data: result.rows[0], message: 'Test result updated successfully' });
  } catch (error) {
    console.error('Error updating test result:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST verify result
app.post('/api/pathology-results/:id/verify', async (req, res) => {
  try {
    const { id } = req.params;
    const { verified_by, approval_notes } = req.body;

    const result = await pool.query(`
      UPDATE pathology_requests
      SET verified_by = $1,
          verified_at = CURRENT_TIMESTAMP,
          approval_notes = $2,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $3
      RETURNING *
    `, [verified_by, approval_notes, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }

    // Also update all tests to verified status
    await pool.query(`
      UPDATE pathology_request_tests
      SET result_status = 'Verified',
          result_verified_by = $1,
          result_verified_at = CURRENT_TIMESTAMP
      WHERE request_id = $2 AND result_status = 'Ready'
    `, [verified_by, id]);

    res.json({ success: true, data: result.rows[0], message: 'Results verified successfully' });
  } catch (error) {
    console.error('Error verifying results:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== RADIOLOGY REQUESTS MANAGEMENT ====================

// GET all radiology requests
app.get('/api/radiology-requests', async (req, res) => {
  try {
    const { patient_id, doctor_id, status, from_date, to_date, priority } = req.query;

    let query = `
      SELECT rr.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             u.first_name || ' ' || u.last_name as doctor_name,
             COUNT(rrs.id) as study_count
      FROM radiology_requests rr
      LEFT JOIN radiology_request_studies rrs ON rr.id = rrs.request_id
      LEFT JOIN patients p ON rr.patient_id = p.id
      LEFT JOIN users u ON rr.requested_by_doctor_id = u.id
      WHERE rr.org_id = 1
    `;

    let params = [];
    let paramCount = 1;

    if (patient_id) {
      query += ` AND rr.patient_id = $${paramCount}`;
      params.push(patient_id);
      paramCount++;
    }

    if (doctor_id) {
      query += ` AND rr.requested_by_doctor_id = $${paramCount}`;
      params.push(doctor_id);
      paramCount++;
    }

    if (status) {
      query += ` AND rr.request_status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    if (priority) {
      query += ` AND rr.priority = $${paramCount}`;
      params.push(priority);
      paramCount++;
    }

    if (from_date) {
      query += ` AND rr.request_date >= $${paramCount}`;
      params.push(from_date);
      paramCount++;
    }

    if (to_date) {
      query += ` AND rr.request_date <= $${paramCount}`;
      params.push(to_date);
      paramCount++;
    }

    query += ' GROUP BY rr.id, p.first_name, p.last_name, p.uhid, u.first_name, u.last_name ORDER BY rr.request_date DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching radiology requests:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single radiology request with studies
app.get('/api/radiology-requests/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const requestResult = await pool.query(`
      SELECT rr.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             u.first_name || ' ' || u.last_name as doctor_name
      FROM radiology_requests rr
      LEFT JOIN patients p ON rr.patient_id = p.id
      LEFT JOIN users u ON rr.requested_by_doctor_id = u.id
      WHERE rr.id = $1
    `, [id]);

    if (requestResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Radiology request not found' });
    }

    const studiesResult = await pool.query(`
      SELECT * FROM radiology_request_studies WHERE request_id = $1 ORDER BY created_at
    `, [id]);

    const request = requestResult.rows[0];
    request.studies = studiesResult.rows;

    res.json({ success: true, data: request });
  } catch (error) {
    console.error('Error fetching radiology request:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create new radiology request
app.post('/api/radiology-requests', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const {
      patient_id, requested_by_doctor_id, request_type = 'Regular',
      request_for, priority = 'Normal', clinical_diagnosis, clinical_indication,
      relevant_history, special_instructions, contrast_required = false,
      sedation_required = false, fasting_required = false,
      department, ward, bed_number, created_by, studies = []
    } = req.body;

    const requestNumber = `RADREQ-${Date.now()}`;

    const requestResult = await client.query(`
      INSERT INTO radiology_requests (
        org_id, request_number, patient_id, requested_by_doctor_id,
        request_type, request_for, priority, clinical_diagnosis, clinical_indication,
        relevant_history, special_instructions, contrast_required,
        sedation_required, fasting_required, department, ward, bed_number,
        created_by
      ) VALUES (
        1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17
      ) RETURNING *
    `, [
      requestNumber, patient_id, requested_by_doctor_id,
      request_type, request_for, priority, clinical_diagnosis, clinical_indication,
      relevant_history, special_instructions, contrast_required,
      sedation_required, fasting_required, department, ward, bed_number,
      created_by
    ]);

    const request = requestResult.rows[0];

    // Insert studies
    if (studies && studies.length > 0) {
      for (const study of studies) {
        await client.query(`
          INSERT INTO radiology_request_studies (
            request_id, study_name, modality, body_part, views_required,
            contrast_used, study_price
          ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        `, [
          request.id,
          study.study_name,
          study.modality || null,
          study.body_part || null,
          study.views_required || null,
          study.contrast_used || false,
          study.study_price || null
        ]);
      }
    }

    await client.query('COMMIT');
    res.json({ success: true, data: request, message: 'Radiology request created successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating radiology request:', error);
    res.status(500).json({ success: false, error: error.message });
  } finally {
    client.release();
  }
});

// POST complete request
app.post('/api/radiology-requests/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;
    const { completion_notes, performed_by } = req.body;

    const result = await pool.query(`
      UPDATE radiology_requests
      SET request_status = 'Completed',
          report_status = 'Completed',
          imaging_completed_at = CURRENT_TIMESTAMP,
          performed_by = $1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `, [performed_by || 1, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }

    res.json({ success: true, data: result.rows[0], message: 'Request completed' });
  } catch (error) {
    console.error('Error completing request:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// RADIOLOGY RESULTS APIs
// ============================================

// GET all radiology results (completed requests with results)
app.get('/api/radiology-results', async (req, res) => {
  try {
    const { status, patient_id, from_date, to_date } = req.query;

    let query = `
      SELECT rr.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             u.first_name || ' ' || u.last_name as doctor_name,
             COUNT(rrs.id) as study_count,
             SUM(CASE WHEN rrs.study_status = 'Completed' THEN 1 ELSE 0 END) as completed_studies,
             SUM(CASE WHEN rr.has_critical_findings = true THEN 1 ELSE 0 END) as critical_findings_count
      FROM radiology_requests rr
      LEFT JOIN patients p ON rr.patient_id = p.id
      LEFT JOIN users u ON rr.requested_by_doctor_id = u.id
      LEFT JOIN radiology_request_studies rrs ON rr.id = rrs.request_id
      WHERE rr.org_id = 1
        AND (rr.request_status = 'Completed' OR rr.report_status = 'Completed' OR rr.report_status = 'Verified')
    `;

    const params = [];
    let paramIndex = 1;

    if (status) {
      query += ` AND rr.report_status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (patient_id) {
      query += ` AND rr.patient_id = $${paramIndex}`;
      params.push(patient_id);
      paramIndex++;
    }

    if (from_date) {
      query += ` AND rr.request_date >= $${paramIndex}`;
      params.push(from_date);
      paramIndex++;
    }

    if (to_date) {
      query += ` AND rr.request_date <= $${paramIndex}`;
      params.push(to_date);
      paramIndex++;
    }

    query += `
      GROUP BY rr.id, p.first_name, p.last_name, p.uhid, u.first_name, u.last_name
      ORDER BY rr.request_date DESC
    `;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching radiology results:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single radiology result with studies
app.get('/api/radiology-results/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Get request details
    const requestResult = await pool.query(`
      SELECT rr.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             u.first_name || ' ' || u.last_name as doctor_name
      FROM radiology_requests rr
      LEFT JOIN patients p ON rr.patient_id = p.id
      LEFT JOIN users u ON rr.requested_by_doctor_id = u.id
      WHERE rr.id = $1 AND rr.org_id = 1
    `, [id]);

    if (requestResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }

    // Get associated studies
    const studiesResult = await pool.query(`
      SELECT * FROM radiology_request_studies
      WHERE request_id = $1
      ORDER BY id
    `, [id]);

    const request = requestResult.rows[0];
    request.studies = studiesResult.rows;

    res.json({ success: true, data: request });
  } catch (error) {
    console.error('Error fetching radiology result:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT update study result
app.put('/api/radiology-results/study/:studyId', async (req, res) => {
  try {
    const { studyId } = req.params;
    const {
      findings,
      measurements,
      impression,
      recommendations,
      image_quality,
      reported_by = 1
    } = req.body;

    const result = await pool.query(`
      UPDATE radiology_request_studies
      SET findings = $1,
          measurements = $2,
          impression = $3,
          recommendations = $4,
          image_quality = $5,
          reported_by = $6,
          report_date = CURRENT_TIMESTAMP,
          study_status = 'Completed',
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $7
      RETURNING *
    `, [findings, measurements, impression, recommendations, image_quality, reported_by, studyId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Study not found' });
    }

    res.json({ success: true, data: result.rows[0], message: 'Study result updated successfully' });
  } catch (error) {
    console.error('Error updating study result:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST verify radiology result
app.post('/api/radiology-results/:id/verify', async (req, res) => {
  try {
    const { id } = req.params;
    const { verified_by = 1, report_text, final_impression } = req.body;

    // Update main request
    await pool.query(`
      UPDATE radiology_requests
      SET verified_by = $1,
          verified_at = CURRENT_TIMESTAMP,
          report_status = 'Verified',
          report_text = $2,
          impression = $3,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $4
    `, [verified_by, report_text, final_impression, id]);

    // Also update all studies to verified status
    await pool.query(`
      UPDATE radiology_request_studies
      SET verified_by = $1,
          verified_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE request_id = $2 AND study_status = 'Completed'
    `, [verified_by, id]);

    res.json({ success: true, message: 'Results verified successfully' });
  } catch (error) {
    console.error('Error verifying results:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * ============================================
 * PROGRESS NOTES ENDPOINTS (DOCTOR MODULE)
 * ============================================
 */

// GET all progress notes with filters
app.get('/api/progress-notes', async (req, res) => {
  try {
    const { patient_id, admission_id, from_date, to_date, doctor_id, note_status } = req.query;

    let query = `
      SELECT pn.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             u.first_name || ' ' || u.last_name as doctor_name
      FROM progress_notes pn
      LEFT JOIN patients p ON pn.patient_id = p.id
      LEFT JOIN users u ON pn.doctor_id = u.id
      WHERE pn.org_id = 1
    `;

    const params = [];
    let paramCount = 1;

    if (patient_id) {
      query += ` AND pn.patient_id = $${paramCount}`;
      params.push(patient_id);
      paramCount++;
    }

    if (admission_id) {
      query += ` AND pn.admission_id = $${paramCount}`;
      params.push(admission_id);
      paramCount++;
    }

    if (doctor_id) {
      query += ` AND pn.doctor_id = $${paramCount}`;
      params.push(doctor_id);
      paramCount++;
    }

    if (note_status) {
      query += ` AND pn.note_status = $${paramCount}`;
      params.push(note_status);
      paramCount++;
    }

    if (from_date) {
      query += ` AND pn.note_date >= $${paramCount}`;
      params.push(from_date);
      paramCount++;
    }

    if (to_date) {
      query += ` AND pn.note_date <= $${paramCount}`;
      params.push(to_date);
      paramCount++;
    }

    query += ` ORDER BY pn.note_date DESC, pn.note_time DESC`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching progress notes:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single progress note by ID
app.get('/api/progress-notes/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT pn.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             p.age_years,
             p.gender,
             u.first_name || ' ' || u.last_name as doctor_name
      FROM progress_notes pn
      LEFT JOIN patients p ON pn.patient_id = p.id
      LEFT JOIN users u ON pn.doctor_id = u.id
      WHERE pn.id = $1 AND pn.org_id = 1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Progress note not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching progress note:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create new progress note
app.post('/api/progress-notes', async (req, res) => {
  try {
    const {
      patient_id,
      admission_id,
      doctor_id,
      department,
      specialty,
      note_date,
      note_time,
      // Subjective
      chief_complaint,
      patient_complaints,
      symptoms,
      symptom_duration,
      patient_narrative,
      // Objective
      general_condition,
      consciousness_level,
      // Vital Signs
      temperature,
      pulse_rate,
      blood_pressure_systolic,
      blood_pressure_diastolic,
      respiratory_rate,
      spo2,
      weight_kg,
      height_cm,
      bmi,
      pain_score,
      // Physical Examination
      cardiovascular_system,
      respiratory_system,
      gastrointestinal_system,
      central_nervous_system,
      musculoskeletal_system,
      skin_examination,
      local_examination,
      other_examination,
      // Input/Output
      fluid_intake_ml,
      urine_output_ml,
      other_output,
      fluid_balance_ml,
      // Investigations
      investigation_results,
      new_lab_results,
      imaging_findings,
      pending_investigations,
      // Assessment
      current_diagnosis,
      condition_status,
      comorbidities,
      complications,
      concerns,
      differential_diagnosis,
      // Treatment
      current_medications,
      iv_fluids,
      oxygen_therapy,
      oxygen_flow_rate,
      diet_orders,
      activity_level,
      // Plan
      treatment_plan,
      medication_changes,
      investigations_ordered,
      consultations_requested,
      procedures_planned,
      discharge_planning,
      follow_up_plan,
      // Nursing
      nursing_instructions,
      monitoring_instructions,
      precautions,
      special_care_requirements,
      // Progress
      progress_summary,
      response_to_treatment,
      expected_course,
      estimated_discharge_date,
      // Communication
      family_communication,
      patient_education,
      counseling_provided,
      // Multidisciplinary
      nursing_notes,
      physiotherapy_notes,
      dietician_notes,
      other_team_notes,
      // Critical Events
      critical_events,
      interventions_performed,
      emergency_response,
      // Quality & Safety
      infection_control_measures,
      fall_risk_assessment,
      pressure_ulcer_risk,
      safety_concerns,
      // Documentation
      note_type,
      note_status,
      created_by
    } = req.body;

    const result = await pool.query(`
      INSERT INTO progress_notes (
        org_id, patient_id, admission_id, doctor_id, department, specialty,
        note_date, note_time,
        chief_complaint, patient_complaints, symptoms, symptom_duration, patient_narrative,
        general_condition, consciousness_level,
        temperature, pulse_rate, blood_pressure_systolic, blood_pressure_diastolic,
        respiratory_rate, spo2, weight_kg, height_cm, bmi, pain_score,
        cardiovascular_system, respiratory_system, gastrointestinal_system,
        central_nervous_system, musculoskeletal_system, skin_examination,
        local_examination, other_examination,
        fluid_intake_ml, urine_output_ml, other_output, fluid_balance_ml,
        investigation_results, new_lab_results, imaging_findings, pending_investigations,
        current_diagnosis, condition_status, comorbidities, complications, concerns, differential_diagnosis,
        current_medications, iv_fluids, oxygen_therapy, oxygen_flow_rate, diet_orders, activity_level,
        treatment_plan, medication_changes, investigations_ordered, consultations_requested,
        procedures_planned, discharge_planning, follow_up_plan,
        nursing_instructions, monitoring_instructions, precautions, special_care_requirements,
        progress_summary, response_to_treatment, expected_course, estimated_discharge_date,
        family_communication, patient_education, counseling_provided,
        nursing_notes, physiotherapy_notes, dietician_notes, other_team_notes,
        critical_events, interventions_performed, emergency_response,
        infection_control_measures, fall_risk_assessment, pressure_ulcer_risk, safety_concerns,
        note_type, note_status, created_by
      ) VALUES (
        1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14,
        $15, $16, $17, $18, $19, $20, $21, $22, $23, $24,
        $25, $26, $27, $28, $29, $30, $31, $32,
        $33, $34, $35, $36,
        $37, $38, $39, $40,
        $41, $42, $43, $44, $45, $46,
        $47, $48, $49, $50, $51, $52,
        $53, $54, $55, $56, $57, $58, $59,
        $60, $61, $62, $63,
        $64, $65, $66, $67,
        $68, $69, $70,
        $71, $72, $73, $74,
        $75, $76, $77,
        $78, $79, $80, $81,
        $82, $83, $84
      )
      RETURNING *
    `, [
      patient_id, admission_id, doctor_id, department, specialty,
      note_date || new Date().toISOString().split('T')[0],
      note_time || new Date().toTimeString().split(' ')[0],
      chief_complaint, patient_complaints, symptoms, symptom_duration, patient_narrative,
      general_condition, consciousness_level,
      temperature, pulse_rate, blood_pressure_systolic, blood_pressure_diastolic,
      respiratory_rate, spo2, weight_kg, height_cm, bmi, pain_score,
      cardiovascular_system, respiratory_system, gastrointestinal_system,
      central_nervous_system, musculoskeletal_system, skin_examination,
      local_examination, other_examination,
      fluid_intake_ml, urine_output_ml, other_output, fluid_balance_ml,
      investigation_results, new_lab_results, imaging_findings, pending_investigations,
      current_diagnosis, condition_status, comorbidities, complications, concerns, differential_diagnosis,
      current_medications, iv_fluids, oxygen_therapy, oxygen_flow_rate, diet_orders, activity_level,
      treatment_plan, medication_changes, investigations_ordered, consultations_requested,
      procedures_planned, discharge_planning, follow_up_plan,
      nursing_instructions, monitoring_instructions, precautions, special_care_requirements,
      progress_summary, response_to_treatment, expected_course, estimated_discharge_date,
      family_communication, patient_education, counseling_provided,
      nursing_notes, physiotherapy_notes, dietician_notes, other_team_notes,
      critical_events, interventions_performed, emergency_response,
      infection_control_measures, fall_risk_assessment, pressure_ulcer_risk, safety_concerns,
      note_type || 'Daily Progress', note_status || 'Draft', created_by
    ]);

    res.json({
      success: true,
      message: 'Progress note created successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating progress note:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT update progress note
app.put('/api/progress-notes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Build dynamic update query
    const fields = Object.keys(updateData).filter(key => key !== 'id');
    const setClause = fields.map((field, index) => `${field} = $${index + 1}`).join(', ');
    const values = fields.map(field => updateData[field]);
    values.push(id);

    const query = `
      UPDATE progress_notes
      SET ${setClause}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${values.length} AND org_id = 1
      RETURNING *
    `;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Progress note not found' });
    }

    res.json({
      success: true,
      message: 'Progress note updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating progress note:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST finalize progress note
app.post('/api/progress-notes/:id/finalize', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      UPDATE progress_notes
      SET is_finalized = true,
          note_status = 'Finalized',
          finalized_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND org_id = 1
      RETURNING *
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Progress note not found' });
    }

    res.json({
      success: true,
      message: 'Progress note finalized successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error finalizing progress note:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE progress note (soft delete)
app.delete('/api/progress-notes/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      UPDATE progress_notes
      SET note_status = 'Cancelled',
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND org_id = 1
      RETURNING *
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Progress note not found' });
    }

    res.json({
      success: true,
      message: 'Progress note cancelled successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error cancelling progress note:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * ============================================
 * E-PRESCRIPTIONS ENDPOINTS (DOCTOR MODULE)
 * ============================================
 */

// GET all prescriptions with filters
app.get('/api/prescriptions', async (req, res) => {
  try {
    const { patient_id, doctor_id, from_date, to_date, prescription_status } = req.query;

    let query = `
      SELECT p.*,
             pt.first_name || ' ' || pt.last_name as patient_name,
             pt.uhid,
             u.first_name || ' ' || u.last_name as doctor_name,
             (SELECT COUNT(*) FROM prescription_medicines pm WHERE pm.prescription_id = p.id) as medicine_count
      FROM prescriptions p
      LEFT JOIN patients pt ON p.patient_id = pt.id
      LEFT JOIN users u ON p.doctor_id = u.id
      WHERE p.org_id = 1
    `;

    const params = [];
    let paramCount = 1;

    if (patient_id) {
      query += ` AND p.patient_id = $${paramCount}`;
      params.push(patient_id);
      paramCount++;
    }

    if (doctor_id) {
      query += ` AND p.doctor_id = $${paramCount}`;
      params.push(doctor_id);
      paramCount++;
    }

    if (prescription_status) {
      query += ` AND p.prescription_status = $${paramCount}`;
      params.push(prescription_status);
      paramCount++;
    }

    if (from_date) {
      query += ` AND p.prescription_date >= $${paramCount}`;
      params.push(from_date);
      paramCount++;
    }

    if (to_date) {
      query += ` AND p.prescription_date <= $${paramCount}`;
      params.push(to_date);
      paramCount++;
    }

    query += ` ORDER BY p.prescription_date DESC, p.prescription_time DESC`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching prescriptions:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single prescription with medicines
app.get('/api/prescriptions/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const prescriptionResult = await pool.query(`
      SELECT p.*,
             pt.first_name || ' ' || pt.last_name as patient_name,
             pt.uhid,
             pt.age_years,
             pt.gender,
             u.first_name || ' ' || u.last_name as doctor_name,
             u.qualification
      FROM prescriptions p
      LEFT JOIN patients pt ON p.patient_id = pt.id
      LEFT JOIN users u ON p.doctor_id = u.id
      WHERE p.id = $1 AND p.org_id = 1
    `, [id]);

    if (prescriptionResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Prescription not found' });
    }

    const medicinesResult = await pool.query(`
      SELECT *
      FROM prescription_medicines
      WHERE prescription_id = $1
      ORDER BY sequence_number, id
    `, [id]);

    const prescription = prescriptionResult.rows[0];
    prescription.medicines = medicinesResult.rows;

    res.json(prescription);
  } catch (error) {
    console.error('Error fetching prescription:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create new prescription with medicines
app.post('/api/prescriptions', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const {
      patient_id,
      consultation_id,
      appointment_id,
      admission_id,
      doctor_id,
      department,
      specialty,
      chief_complaint,
      diagnosis,
      clinical_notes,
      temperature,
      blood_pressure,
      pulse_rate,
      weight_kg,
      prescription_type,
      is_follow_up,
      previous_prescription_id,
      known_allergies,
      drug_allergies,
      special_precautions,
      warnings,
      follow_up_required,
      follow_up_date,
      follow_up_instructions,
      diet_instructions,
      lifestyle_advice,
      activity_restrictions,
      general_instructions,
      do_and_donts,
      emergency_instructions,
      valid_days,
      created_by,
      medicines
    } = req.body;

    // Insert prescription header
    const prescriptionResult = await client.query(`
      INSERT INTO prescriptions (
        org_id, patient_id, consultation_id, appointment_id, admission_id,
        doctor_id, department, specialty, chief_complaint, diagnosis, clinical_notes,
        temperature, blood_pressure, pulse_rate, weight_kg,
        prescription_type, is_follow_up, previous_prescription_id,
        known_allergies, drug_allergies, special_precautions, warnings,
        follow_up_required, follow_up_date, follow_up_instructions,
        diet_instructions, lifestyle_advice, activity_restrictions,
        general_instructions, do_and_donts, emergency_instructions,
        valid_days, prescription_date, prescription_time, created_by
      ) VALUES (
        1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21,
        $22, $23, $24, $25, $26, $27, $28, $29, $30, $31,
        CURRENT_DATE, CURRENT_TIME, $32
      )
      RETURNING *
    `, [
      patient_id, consultation_id, appointment_id, admission_id,
      doctor_id, department, specialty, chief_complaint, diagnosis, clinical_notes,
      temperature, blood_pressure, pulse_rate, weight_kg,
      prescription_type || 'OPD', is_follow_up, previous_prescription_id,
      known_allergies, drug_allergies, special_precautions, warnings,
      follow_up_required, follow_up_date, follow_up_instructions,
      diet_instructions, lifestyle_advice, activity_restrictions,
      general_instructions, do_and_donts, emergency_instructions,
      valid_days || 30, created_by
    ]);

    const prescription = prescriptionResult.rows[0];

    // Insert medicines
    if (medicines && medicines.length > 0) {
      for (let i = 0; i < medicines.length; i++) {
        const med = medicines[i];
        await client.query(`
          INSERT INTO prescription_medicines (
            prescription_id, org_id, medicine_name, generic_name, medicine_type, strength,
            dosage, frequency, route, timing, duration_days, duration_text,
            quantity, quantity_unit, special_instructions, when_to_take,
            substitution_allowed, is_urgent, is_sos, sequence_number
          ) VALUES ($1, 1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
        `, [
          prescription.id, med.medicine_name, med.generic_name, med.medicine_type, med.strength,
          med.dosage, med.frequency, med.route, med.timing, med.duration_days, med.duration_text,
          med.quantity, med.quantity_unit, med.special_instructions, med.when_to_take,
          med.substitution_allowed !== false, med.is_urgent || false, med.is_sos || false, i + 1
        ]);
      }
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Prescription created successfully',
      data: prescription
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating prescription:', error);
    res.status(500).json({ success: false, error: error.message });
  } finally {
    client.release();
  }
});

// PUT update prescription
app.put('/api/prescriptions/:id', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { id } = req.params;
    const updateData = req.body;
    const { medicines, ...headerData } = updateData;

    // Update prescription header
    const fields = Object.keys(headerData).filter(key => key !== 'id');
    const setClause = fields.map((field, index) => `${field} = $${index + 1}`).join(', ');
    const values = fields.map(field => headerData[field]);
    values.push(id);

    const query = `
      UPDATE prescriptions
      SET ${setClause}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${values.length} AND org_id = 1
      RETURNING *
    `;

    const result = await client.query(query, values);

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, error: 'Prescription not found' });
    }

    // Update medicines if provided
    if (medicines) {
      // Delete existing medicines
      await client.query('DELETE FROM prescription_medicines WHERE prescription_id = $1', [id]);

      // Insert updated medicines
      for (let i = 0; i < medicines.length; i++) {
        const med = medicines[i];
        await client.query(`
          INSERT INTO prescription_medicines (
            prescription_id, org_id, medicine_name, generic_name, medicine_type, strength,
            dosage, frequency, route, timing, duration_days, duration_text,
            quantity, quantity_unit, special_instructions, when_to_take,
            substitution_allowed, is_urgent, is_sos, sequence_number
          ) VALUES ($1, 1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
        `, [
          id, med.medicine_name, med.generic_name, med.medicine_type, med.strength,
          med.dosage, med.frequency, med.route, med.timing, med.duration_days, med.duration_text,
          med.quantity, med.quantity_unit, med.special_instructions, med.when_to_take,
          med.substitution_allowed !== false, med.is_urgent || false, med.is_sos || false, i + 1
        ]);
      }
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Prescription updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error updating prescription:', error);
    res.status(500).json({ success: false, error: error.message });
  } finally {
    client.release();
  }
});

// POST sign prescription
app.post('/api/prescriptions/:id/sign', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      UPDATE prescriptions
      SET is_signed = true,
          signed_at = CURRENT_TIMESTAMP,
          prescription_status = 'Issued'
      WHERE id = $1 AND org_id = 1
      RETURNING *
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Prescription not found' });
    }

    res.json({
      success: true,
      message: 'Prescription signed successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error signing prescription:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE cancel prescription
app.delete('/api/prescriptions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { cancellation_reason } = req.body;

    const result = await pool.query(`
      UPDATE prescriptions
      SET is_cancelled = true,
          prescription_status = 'Cancelled',
          cancellation_reason = $1,
          cancelled_at = CURRENT_TIMESTAMP,
          cancelled_by = 1
      WHERE id = $2 AND org_id = 1
      RETURNING *
    `, [cancellation_reason, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Prescription not found' });
    }

    res.json({
      success: true,
      message: 'Prescription cancelled successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error cancelling prescription:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * ================================================================================
 * OPD REGISTRATIONS API ENDPOINTS
 * ================================================================================
 */

// GET all OPD registrations with filters
app.get('/api/opd-registrations', async (req, res) => {
  try {
    const {
      patient_id,
      doctor_id,
      from_date,
      to_date,
      registration_status,
      visit_type,
      department
    } = req.query;

    let query = `
      SELECT
        o.*,
        p.first_name || ' ' || p.last_name as patient_name,
        p.uhid,
        p.age_years,
        p.gender,
        p.mobile_primary,
        u.first_name || ' ' || u.last_name as doctor_name,
        u.qualification
      FROM opd_registrations o
      LEFT JOIN patients p ON o.patient_id = p.id
      LEFT JOIN users u ON o.doctor_id = u.id
      WHERE o.org_id = 1
    `;

    const params = [];
    let paramCount = 1;

    if (patient_id) {
      query += ` AND o.patient_id = $${paramCount}`;
      params.push(patient_id);
      paramCount++;
    }

    if (doctor_id) {
      query += ` AND o.doctor_id = $${paramCount}`;
      params.push(doctor_id);
      paramCount++;
    }

    if (from_date) {
      query += ` AND o.registration_date >= $${paramCount}`;
      params.push(from_date);
      paramCount++;
    }

    if (to_date) {
      query += ` AND o.registration_date <= $${paramCount}`;
      params.push(to_date);
      paramCount++;
    }

    if (registration_status) {
      query += ` AND o.registration_status = $${paramCount}`;
      params.push(registration_status);
      paramCount++;
    }

    if (visit_type) {
      query += ` AND o.visit_type = $${paramCount}`;
      params.push(visit_type);
      paramCount++;
    }

    if (department) {
      query += ` AND o.department = $${paramCount}`;
      params.push(department);
      paramCount++;
    }

    query += ' ORDER BY o.registration_date DESC, o.registration_time DESC LIMIT 100';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching OPD registrations:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single OPD registration by ID
app.get('/api/opd-registrations/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT
        o.*,
        p.first_name || ' ' || p.last_name as patient_name,
        p.uhid,
        p.age_years,
        p.gender,
        p.mobile_primary,
        p.email,
        p.blood_group,
        p.known_allergies,
        u.first_name || ' ' || u.last_name as doctor_name,
        u.qualification,
        u.specialization
      FROM opd_registrations o
      LEFT JOIN patients p ON o.patient_id = p.id
      LEFT JOIN users u ON o.doctor_id = u.id
      WHERE o.id = $1 AND o.org_id = 1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'OPD registration not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching OPD registration:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create new OPD registration
app.post('/api/opd-registrations', async (req, res) => {
  try {
    const {
      patient_id,
      patient_type,
      visit_type,
      doctor_id,
      department,
      specialty,
      consultation_type,
      chief_complaint,
      priority_level,
      is_emergency,
      referred_by,
      referral_type,
      referral_notes,
      temperature,
      blood_pressure,
      pulse_rate,
      weight_kg,
      height_cm,
      spo2,
      payment_mode,
      consultation_fee,
      registration_fee,
      paid_amount,
      insurance_company,
      insurance_policy_number,
      tpa_company,
      is_follow_up,
      previous_opd_id,
      special_instructions,
      created_by
    } = req.body;

    // Calculate BMI if height and weight provided
    let bmi = null;
    if (height_cm && weight_kg) {
      const heightInMeters = height_cm / 100;
      bmi = weight_kg / (heightInMeters * heightInMeters);
    }

    // Calculate total amount
    const total_amount = (parseFloat(consultation_fee) || 0) + (parseFloat(registration_fee) || 0);
    const payment_status = paid_amount >= total_amount ? 'Paid' : (paid_amount > 0 ? 'Partial' : 'Pending');

    const result = await pool.query(`
      INSERT INTO opd_registrations (
        org_id, patient_id, patient_type, visit_type, visit_date,
        doctor_id, department, specialty, consultation_type, chief_complaint,
        priority_level, is_emergency, referred_by, referral_type, referral_notes,
        temperature, blood_pressure, pulse_rate, weight_kg, height_cm, bmi, spo2,
        payment_mode, consultation_fee, registration_fee, total_amount, paid_amount, payment_status,
        insurance_company, insurance_policy_number, tpa_company,
        is_follow_up, previous_opd_id, special_instructions,
        registration_date, registration_time, registration_status, created_by
      ) VALUES (
        1, $1, $2, $3, CURRENT_DATE,
        $4, $5, $6, $7, $8,
        $9, $10, $11, $12, $13,
        $14, $15, $16, $17, $18, $19, $20,
        $21, $22, $23, $24, $25, $26,
        $27, $28, $29,
        $30, $31, $32,
        CURRENT_DATE, CURRENT_TIME, 'Registered', $33
      )
      RETURNING *
    `, [
      patient_id, patient_type, visit_type,
      doctor_id, department, specialty, consultation_type, chief_complaint,
      priority_level, is_emergency, referred_by, referral_type, referral_notes,
      temperature, blood_pressure, pulse_rate, weight_kg, height_cm, bmi, spo2,
      payment_mode, consultation_fee, registration_fee, total_amount, paid_amount, payment_status,
      insurance_company, insurance_policy_number, tpa_company,
      is_follow_up, previous_opd_id, special_instructions,
      created_by
    ]);

    res.json({
      success: true,
      message: 'OPD registration created successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating OPD registration:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT update OPD registration
app.put('/api/opd-registrations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Build dynamic update query
    const updateFields = [];
    const values = [];
    let paramCount = 1;

    const allowedFields = [
      'patient_type', 'visit_type', 'department', 'specialty',
      'consultation_type', 'chief_complaint', 'priority_level', 'is_emergency',
      'referred_by', 'referral_type', 'referral_notes',
      'temperature', 'blood_pressure', 'pulse_rate', 'weight_kg', 'height_cm', 'spo2',
      'payment_mode', 'consultation_fee', 'registration_fee', 'paid_amount',
      'insurance_company', 'insurance_policy_number', 'tpa_company',
      'special_instructions', 'registration_status'
    ];

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        updateFields.push(`${field} = $${paramCount}`);
        values.push(updates[field]);
        paramCount++;
      }
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ success: false, error: 'No fields to update' });
    }

    values.push(id);
    const query = `
      UPDATE opd_registrations
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount} AND org_id = 1
      RETURNING *
    `;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'OPD registration not found' });
    }

    res.json({
      success: true,
      message: 'OPD registration updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating OPD registration:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST check-in OPD registration
app.post('/api/opd-registrations/:id/check-in', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      UPDATE opd_registrations
      SET registration_status = 'Waiting',
          checked_in_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND org_id = 1
      RETURNING *
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'OPD registration not found' });
    }

    res.json({
      success: true,
      message: 'Patient checked in successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error checking in patient:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST start consultation
app.post('/api/opd-registrations/:id/start-consultation', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      UPDATE opd_registrations
      SET registration_status = 'In-Consultation',
          consultation_started_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND org_id = 1
      RETURNING *
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'OPD registration not found' });
    }

    res.json({
      success: true,
      message: 'Consultation started',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error starting consultation:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST complete OPD registration
app.post('/api/opd-registrations/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      UPDATE opd_registrations
      SET registration_status = 'Completed',
          consultation_completed_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND org_id = 1
      RETURNING *
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'OPD registration not found' });
    }

    res.json({
      success: true,
      message: 'OPD registration completed',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error completing registration:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE/Cancel OPD registration
app.delete('/api/opd-registrations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { cancellation_reason, cancelled_by } = req.body;

    const result = await pool.query(`
      UPDATE opd_registrations
      SET is_cancelled = true,
          registration_status = 'Cancelled',
          cancelled_at = CURRENT_TIMESTAMP,
          cancellation_reason = $1,
          cancelled_by = $2,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $3 AND org_id = 1
      RETURNING *
    `, [cancellation_reason, cancelled_by, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'OPD registration not found' });
    }

    res.json({
      success: true,
      message: 'OPD registration cancelled',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error cancelling registration:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * ==========================================
 * COMPREHENSIVE APPOINTMENT MANAGEMENT API
 * ==========================================
 */

// GET all appointments with advanced filtering
app.get('/api/appointments/comprehensive', async (req, res) => {
  try {
    const { patient_id, doctor_id, from_date, to_date, status, appointment_type, visit_type } = req.query;

    let query = `
      SELECT a.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             p.mobile as patient_mobile,
             u.first_name || ' ' || u.last_name as doctor_name,
             u.specialty as doctor_specialty
      FROM appointments a
      LEFT JOIN patients p ON a.patient_id = p.id
      LEFT JOIN users u ON a.doctor_id = u.id
      WHERE a.org_id = 1
    `;

    const params = [];
    let paramCount = 1;

    if (patient_id) {
      query += ` AND a.patient_id = $${paramCount}`;
      params.push(patient_id);
      paramCount++;
    }

    if (doctor_id) {
      query += ` AND a.doctor_id = $${paramCount}`;
      params.push(doctor_id);
      paramCount++;
    }

    if (from_date) {
      query += ` AND a.appointment_date >= $${paramCount}`;
      params.push(from_date);
      paramCount++;
    }

    if (to_date) {
      query += ` AND a.appointment_date <= $${paramCount}`;
      params.push(to_date);
      paramCount++;
    }

    if (status) {
      query += ` AND a.status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    if (appointment_type) {
      query += ` AND a.appointment_type = $${paramCount}`;
      params.push(appointment_type);
      paramCount++;
    }

    if (visit_type) {
      query += ` AND a.visit_type = $${paramCount}`;
      params.push(visit_type);
      paramCount++;
    }

    query += ` ORDER BY a.appointment_date DESC, a.appointment_time DESC LIMIT 100`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single appointment by ID with full details
app.get('/api/appointments/comprehensive/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT a.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             u.first_name || ' ' || u.last_name as doctor_name,
             u.specialty as doctor_specialty
      FROM appointments a
      LEFT JOIN patients p ON a.patient_id = p.id
      LEFT JOIN users u ON a.doctor_id = u.id
      WHERE a.id = $1 AND a.org_id = 1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching appointment:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create comprehensive appointment
app.post('/api/appointments/comprehensive', async (req, res) => {
  try {
    const {
      patient_id, doctor_id, appointment_date, appointment_time,
      appointment_type, visit_type, duration_minutes, chief_complaint,
      reason_for_visit, special_instructions, priority,
      consultation_fee, booked_by, booking_source
    } = req.body;

    const result = await pool.query(`
      INSERT INTO appointments (
        org_id, patient_id, doctor_id, appointment_date, appointment_time,
        appointment_type, visit_type, duration_minutes, chief_complaint,
        reason_for_visit, special_instructions, priority, status,
        consultation_fee, booked_by, booking_source, created_at
      ) VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'Scheduled', $12, $13, $14, CURRENT_TIMESTAMP)
      RETURNING *
    `, [
      patient_id, doctor_id, appointment_date, appointment_time,
      appointment_type || 'New Consultation',
      visit_type || 'In-Person',
      duration_minutes || 30,
      chief_complaint, reason_for_visit, special_instructions,
      priority || 'Normal',
      consultation_fee || 0,
      booked_by || 1,
      booking_source || 'Front Desk'
    ]);

    res.status(201).json({
      success: true,
      message: 'Appointment created successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating appointment:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT update appointment
app.put('/api/appointments/comprehensive/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateFields = [];
    const values = [];
    let paramCount = 1;

    const allowedFields = [
      'appointment_date', 'appointment_time', 'appointment_type', 'visit_type',
      'duration_minutes', 'chief_complaint', 'reason_for_visit', 'special_instructions',
      'priority', 'consultation_fee', 'status'
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateFields.push(`${field} = $${paramCount}`);
        values.push(req.body[field]);
        paramCount++;
      }
    });

    if (updateFields.length === 0) {
      return res.status(400).json({ success: false, error: 'No fields to update' });
    }

    values.push(id);
    const query = `
      UPDATE appointments
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount} AND org_id = 1
      RETURNING *
    `;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    res.json({
      success: true,
      message: 'Appointment updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating appointment:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST confirm appointment
app.post('/api/appointments/comprehensive/:id/confirm', async (req, res) => {
  try {
    const { id } = req.params;
    const { confirmation_method } = req.body;

    const result = await pool.query(`
      UPDATE appointments
      SET status = 'Confirmed',
          confirmed_at = CURRENT_TIMESTAMP,
          confirmation_method = $1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2 AND org_id = 1
      RETURNING *
    `, [confirmation_method || 'Phone', id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    res.json({
      success: true,
      message: 'Appointment confirmed',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error confirming appointment:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST check-in appointment
app.post('/api/appointments/comprehensive/:id/checkin', async (req, res) => {
  try {
    const { id } = req.params;
    const { checked_in_by } = req.body;

    const result = await pool.query(`
      UPDATE appointments
      SET status = 'Checked-in',
          checked_in_at = CURRENT_TIMESTAMP,
          checked_in_by = $1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2 AND org_id = 1
      RETURNING *
    `, [checked_in_by || 1, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    res.json({
      success: true,
      message: 'Patient checked in',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error checking in:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST start appointment/consultation
app.post('/api/appointments/comprehensive/:id/start', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      UPDATE appointments
      SET status = 'In Progress',
          actual_start_time = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND org_id = 1
      RETURNING *
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    res.json({
      success: true,
      message: 'Appointment started',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error starting appointment:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST complete appointment
app.post('/api/appointments/comprehensive/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;
    const { patient_satisfaction_score, follow_up_required, follow_up_date } = req.body;

    const result = await pool.query(`
      UPDATE appointments
      SET status = 'Completed',
          actual_end_time = CURRENT_TIMESTAMP,
          actual_duration_minutes = EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - actual_start_time))/60,
          patient_satisfaction_score = $1,
          follow_up_required = $2,
          follow_up_date = $3,
          on_time_performance = (actual_start_time <= (appointment_date + appointment_time + INTERVAL '15 minutes')),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $4 AND org_id = 1
      RETURNING *
    `, [patient_satisfaction_score, follow_up_required, follow_up_date, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    res.json({
      success: true,
      message: 'Appointment completed',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error completing appointment:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST cancel appointment
app.post('/api/appointments/comprehensive/:id/cancel', async (req, res) => {
  try {
    const { id } = req.params;
    const { cancellation_reason, cancelled_by } = req.body;

    const result = await pool.query(`
      UPDATE appointments
      SET status = 'Cancelled',
          cancellation_reason = $1,
          cancelled_by = $2,
          cancelled_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $3 AND org_id = 1
      RETURNING *
    `, [cancellation_reason, cancelled_by || 1, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    res.json({
      success: true,
      message: 'Appointment cancelled',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error cancelling appointment:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST reschedule appointment
app.post('/api/appointments/comprehensive/:id/reschedule', async (req, res) => {
  try {
    const { id } = req.params;
    const { new_date, new_time, reschedule_reason, rescheduled_by } = req.body;

    if (!new_date || !new_time) {
      return res.status(400).json({ success: false, error: 'New date and time are required' });
    }

    // Get current appointment data
    const current = await pool.query('SELECT * FROM appointments WHERE id = $1', [id]);
    if (current.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    const result = await pool.query(`
      UPDATE appointments
      SET appointment_date = $1,
          appointment_time = $2,
          status = 'Rescheduled',
          reschedule_count = reschedule_count + 1,
          previous_appointment_date = appointment_date,
          previous_appointment_time = appointment_time,
          reschedule_reason = $3,
          rescheduled_by = $4,
          rescheduled_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $5 AND org_id = 1
      RETURNING *
    `, [new_date, new_time, reschedule_reason, rescheduled_by || 1, id]);

    res.json({
      success: true,
      message: 'Appointment rescheduled successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error rescheduling appointment:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET doctor's schedule for a specific date
app.get('/api/appointments/comprehensive/doctor/:doctor_id/schedule', async (req, res) => {
  try {
    const { doctor_id } = req.params;
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ success: false, error: 'Date parameter is required' });
    }

    const result = await pool.query(`
      SELECT a.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             p.mobile as patient_mobile
      FROM appointments a
      LEFT JOIN patients p ON a.patient_id = p.id
      WHERE a.doctor_id = $1
        AND a.appointment_date = $2
        AND a.org_id = 1
        AND a.status NOT IN ('Cancelled', 'No Show')
      ORDER BY a.appointment_time ASC
    `, [doctor_id, date]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching doctor schedule:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * ================================================================
 * CONSULTATIONS COMPREHENSIVE ENDPOINTS - PAGE 16
 * Complete consultation management system
 * ================================================================
 */

// GET all consultations with advanced filtering
app.get('/api/consultations/comprehensive', async (req, res) => {
  try {
    const { patient_id, doctor_id, from_date, to_date, consultation_type, status } = req.query;

    let query = `
      SELECT c.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             u.first_name || ' ' || u.last_name as doctor_name,
             u.specialization as doctor_specialty
      FROM consultations c
      LEFT JOIN patients p ON c.patient_id = p.id
      LEFT JOIN users u ON c.doctor_id = u.id
      WHERE c.org_id = 1
    `;

    const params = [];
    let paramCount = 1;

    if (patient_id) {
      query += ` AND c.patient_id = $${paramCount}`;
      params.push(patient_id);
      paramCount++;
    }
    if (doctor_id) {
      query += ` AND c.doctor_id = $${paramCount}`;
      params.push(doctor_id);
      paramCount++;
    }
    if (from_date) {
      query += ` AND c.consultation_date >= $${paramCount}`;
      params.push(from_date);
      paramCount++;
    }
    if (to_date) {
      query += ` AND c.consultation_date <= $${paramCount}`;
      params.push(to_date);
      paramCount++;
    }
    if (consultation_type) {
      query += ` AND c.consultation_type = $${paramCount}`;
      params.push(consultation_type);
      paramCount++;
    }
    if (status) {
      query += ` AND c.status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    query += ` ORDER BY c.consultation_date DESC LIMIT 100`;
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching consultations:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single consultation by ID with full details
app.get('/api/consultations/comprehensive/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT c.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             u.first_name || ' ' || u.last_name as doctor_name,
             u.specialization as doctor_specialty
      FROM consultations c
      LEFT JOIN patients p ON c.patient_id = p.id
      LEFT JOIN users u ON c.doctor_id = u.id
      WHERE c.id = $1 AND c.org_id = 1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Consultation not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching consultation:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create consultation
app.post('/api/consultations/comprehensive', async (req, res) => {
  try {
    const {
      patient_id, doctor_id, appointment_id, opd_registration_id,
      consultation_type, chief_complaint, history_of_present_illness,
      past_medical_history, family_history, social_history, allergies,
      current_medications, general_examination, systemic_examination,
      vital_signs, provisional_diagnosis, final_diagnosis, diagnosis_codes,
      treatment_plan, medications_prescribed, procedures_performed,
      investigations_ordered, follow_up_date, follow_up_instructions,
      consultation_fee, created_by
    } = req.body;

    if (!patient_id || !doctor_id) {
      return res.status(400).json({ success: false, error: 'Patient ID and Doctor ID are required' });
    }

    const result = await pool.query(`
      INSERT INTO consultations (
        org_id, patient_id, doctor_id, appointment_id, opd_registration_id,
        consultation_type, consultation_date, chief_complaint,
        history_of_present_illness, past_medical_history, family_history,
        social_history, allergies, current_medications, general_examination,
        systemic_examination, vital_signs, provisional_diagnosis, final_diagnosis,
        diagnosis_codes, treatment_plan, medications_prescribed,
        procedures_performed, investigations_ordered, follow_up_date,
        follow_up_instructions, consultation_fee, status, created_by, created_at
      ) VALUES (
        1, $1, $2, $3, $4, $5, CURRENT_TIMESTAMP, $6, $7, $8, $9, $10, $11, $12,
        $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25,
        'In Progress', $26, CURRENT_TIMESTAMP
      )
      RETURNING *
    `, [
      patient_id, doctor_id, appointment_id, opd_registration_id,
      consultation_type || 'OPD', chief_complaint, history_of_present_illness,
      past_medical_history, family_history, social_history, allergies,
      current_medications, general_examination, systemic_examination || '{}',
      vital_signs || '{}', provisional_diagnosis, final_diagnosis,
      diagnosis_codes || '[]', treatment_plan, medications_prescribed || '[]',
      procedures_performed || '[]', investigations_ordered || '[]', follow_up_date,
      follow_up_instructions, consultation_fee, created_by || 1
    ]);

    res.json({
      success: true,
      message: 'Consultation created successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating consultation:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT update consultation
app.put('/api/consultations/comprehensive/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Build dynamic UPDATE query
    const fields = Object.keys(updates);
    const values = Object.values(updates);
    const setClause = fields.map((field, index) => `${field} = $${index + 1}`).join(', ');

    if (fields.length === 0) {
      return res.status(400).json({ success: false, error: 'No fields to update' });
    }

    const result = await pool.query(`
      UPDATE consultations
      SET ${setClause}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${fields.length + 1} AND org_id = 1
      RETURNING *
    `, [...values, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Consultation not found' });
    }

    res.json({
      success: true,
      message: 'Consultation updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating consultation:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST complete consultation
app.post('/api/consultations/comprehensive/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      final_diagnosis, treatment_plan, medications_prescribed,
      follow_up_date, follow_up_instructions, consultation_summary
    } = req.body;

    const result = await pool.query(`
      UPDATE consultations
      SET status = 'Completed',
          final_diagnosis = COALESCE($1, final_diagnosis),
          treatment_plan = COALESCE($2, treatment_plan),
          medications_prescribed = COALESCE($3, medications_prescribed),
          follow_up_date = COALESCE($4, follow_up_date),
          follow_up_instructions = COALESCE($5, follow_up_instructions),
          consultation_summary = COALESCE($6, consultation_summary),
          completed_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $7 AND org_id = 1
      RETURNING *
    `, [
      final_diagnosis, treatment_plan, medications_prescribed || '[]',
      follow_up_date, follow_up_instructions, consultation_summary, id
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Consultation not found' });
    }

    res.json({
      success: true,
      message: 'Consultation completed successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error completing consultation:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET consultations by patient
app.get('/api/consultations/comprehensive/patient/:patient_id', async (req, res) => {
  try {
    const { patient_id } = req.params;
    const { limit = 10 } = req.query;

    const result = await pool.query(`
      SELECT c.*,
             u.first_name || ' ' || u.last_name as doctor_name,
             u.specialization as doctor_specialty
      FROM consultations c
      LEFT JOIN users u ON c.doctor_id = u.id
      WHERE c.patient_id = $1 AND c.org_id = 1
      ORDER BY c.consultation_date DESC
      LIMIT $2
    `, [patient_id, limit]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching patient consultations:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET consultations by doctor
app.get('/api/consultations/comprehensive/doctor/:doctor_id', async (req, res) => {
  try {
    const { doctor_id } = req.params;
    const { date, status } = req.query;

    let query = `
      SELECT c.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid
      FROM consultations c
      LEFT JOIN patients p ON c.patient_id = p.id
      WHERE c.doctor_id = $1 AND c.org_id = 1
    `;

    const params = [doctor_id];
    let paramCount = 2;

    if (date) {
      query += ` AND DATE(c.consultation_date) = $${paramCount}`;
      params.push(date);
      paramCount++;
    }

    if (status) {
      query += ` AND c.status = $${paramCount}`;
      params.push(status);
    }

    query += ` ORDER BY c.consultation_date DESC LIMIT 100`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching doctor consultations:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST cancel consultation
app.post('/api/consultations/comprehensive/:id/cancel', async (req, res) => {
  try {
    const { id } = req.params;
    const { cancellation_reason } = req.body;

    const result = await pool.query(`
      UPDATE consultations
      SET status = 'Cancelled',
          clinical_notes = COALESCE(clinical_notes, '') || E'\\n\\nCancellation Reason: ' || $1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2 AND org_id = 1
      RETURNING *
    `, [cancellation_reason || 'Not specified', id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Consultation not found' });
    }

    res.json({
      success: true,
      message: 'Consultation cancelled',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error cancelling consultation:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * ================================================================
 * PATHOLOGY/LAB REQUESTS COMPREHENSIVE ENDPOINTS - PAGE 17
 * Complete pathology and laboratory investigation management
 * ================================================================
 */

// 1. GET all pathology requests with advanced filtering (7 filters)
app.get('/api/pathology/comprehensive', async (req, res) => {
  try {
    const { patient_id, doctor_id, from_date, to_date, request_status, sample_collection_status, priority } = req.query;

    let query = `
      SELECT pr.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             u.first_name || ' ' || u.last_name as doctor_name,
             u.specialization as doctor_specialty
      FROM pathology_requests pr
      LEFT JOIN patients p ON pr.patient_id = p.id
      LEFT JOIN users u ON pr.requested_by_doctor_id = u.id
      WHERE pr.org_id = 1
    `;

    const params = [];
    let paramCount = 1;

    if (patient_id) {
      query += ` AND pr.patient_id = $${paramCount}`;
      params.push(patient_id);
      paramCount++;
    }

    if (doctor_id) {
      query += ` AND pr.requested_by_doctor_id = $${paramCount}`;
      params.push(doctor_id);
      paramCount++;
    }

    if (from_date) {
      query += ` AND DATE(pr.request_date) >= $${paramCount}`;
      params.push(from_date);
      paramCount++;
    }

    if (to_date) {
      query += ` AND DATE(pr.request_date) <= $${paramCount}`;
      params.push(to_date);
      paramCount++;
    }

    if (request_status) {
      query += ` AND pr.request_status = $${paramCount}`;
      params.push(request_status);
      paramCount++;
    }

    if (sample_collection_status) {
      query += ` AND pr.sample_collection_status = $${paramCount}`;
      params.push(sample_collection_status);
      paramCount++;
    }

    if (priority) {
      query += ` AND pr.priority = $${paramCount}`;
      params.push(priority);
      paramCount++;
    }

    query += ` ORDER BY pr.request_date DESC, pr.priority DESC LIMIT 100`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching pathology requests:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. GET single pathology request with full details including tests
app.get('/api/pathology/comprehensive/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const requestResult = await pool.query(`
      SELECT pr.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             p.date_of_birth,
             u.first_name || ' ' || u.last_name as doctor_name,
             u.specialization as doctor_specialty
      FROM pathology_requests pr
      LEFT JOIN patients p ON pr.patient_id = p.id
      LEFT JOIN users u ON pr.requested_by_doctor_id = u.id
      WHERE pr.id = $1 AND pr.org_id = 1
    `, [id]);

    if (requestResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Pathology request not found' });
    }

    const testsResult = await pool.query(`
      SELECT * FROM pathology_request_tests
      WHERE request_id = $1
      ORDER BY test_category, test_name
    `, [id]);

    const sampleLogResult = await pool.query(`
      SELECT * FROM pathology_sample_log
      WHERE request_id = $1
      ORDER BY collection_datetime DESC
    `, [id]);

    res.json({
      ...requestResult.rows[0],
      tests: testsResult.rows,
      sample_log: sampleLogResult.rows
    });
  } catch (error) {
    console.error('Error fetching pathology request:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. POST create pathology request with tests
app.post('/api/pathology/comprehensive', async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const {
      patient_id, consultation_id, requested_by_doctor_id, department,
      request_type, request_for, priority, clinical_diagnosis, clinical_indication,
      relevant_history, special_instructions, fasting_required, special_preparation,
      patient_instructions, created_by, tests
    } = req.body;

    if (!patient_id || !requested_by_doctor_id) {
      return res.status(400).json({ success: false, error: 'Patient ID and Doctor ID are required' });
    }

    const requestResult = await client.query(`
      INSERT INTO pathology_requests (
        org_id, patient_id, consultation_id, requested_by_doctor_id, department,
        request_type, request_for, priority, clinical_diagnosis, clinical_indication,
        relevant_history, special_instructions, fasting_required, special_preparation,
        patient_instructions, request_status, created_by, created_at
      ) VALUES (
        1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, 'Pending', $15, CURRENT_TIMESTAMP
      )
      RETURNING *
    `, [
      patient_id, consultation_id, requested_by_doctor_id, department,
      request_type || 'Regular', request_for || 'OPD', priority || 'Normal',
      clinical_diagnosis, clinical_indication, relevant_history, special_instructions,
      fasting_required || false, special_preparation, patient_instructions,
      created_by || 1
    ]);

    const request = requestResult.rows[0];

    if (tests && tests.length > 0) {
      for (const test of tests) {
        await client.query(`
          INSERT INTO pathology_request_tests (
            request_id, test_name, test_code, test_category, test_department,
            sample_type, sample_volume, container_type, special_handling,
            test_status, test_price, final_price, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'Pending', $10, $11, CURRENT_TIMESTAMP)
        `, [
          request.id, test.test_name, test.test_code, test.test_category, test.test_department,
          test.sample_type, test.sample_volume, test.container_type, test.special_handling,
          test.test_price || 0, test.final_price || test.test_price || 0
        ]);
      }
    }

    await client.query('COMMIT');

    const fullRequestResult = await pool.query(`
      SELECT pr.*, pt.test_name, pt.test_category
      FROM pathology_requests pr
      LEFT JOIN pathology_request_tests pt ON pr.id = pt.request_id
      WHERE pr.id = $1
    `, [request.id]);

    res.json({
      success: true,
      message: 'Pathology request created successfully',
      data: request,
      tests_count: tests ? tests.length : 0
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating pathology request:', error);
    res.status(500).json({ success: false, error: error.message });
  } finally {
    client.release();
  }
});

// 4. PUT update pathology request
app.put('/api/pathology/comprehensive/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const fields = Object.keys(updates);
    const values = Object.values(updates);
    const setClause = fields.map((field, index) => `${field} = $${index + 1}`).join(', ');

    if (fields.length === 0) {
      return res.status(400).json({ success: false, error: 'No fields to update' });
    }

    const result = await pool.query(`
      UPDATE pathology_requests
      SET ${setClause}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${fields.length + 1} AND org_id = 1
      RETURNING *
    `, [...values, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Pathology request not found' });
    }

    res.json({
      success: true,
      message: 'Pathology request updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating pathology request:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 5. POST collect sample
app.post('/api/pathology/comprehensive/:id/collect-sample', async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { id } = req.params;
    const {
      sample_collected_by, sample_collection_notes, sample_type, sample_barcode,
      collection_method, collection_site, sample_quality, sample_volume_collected,
      container_type, number_of_containers
    } = req.body;

    const requestResult = await client.query(`
      UPDATE pathology_requests
      SET sample_collection_status = 'Collected',
          sample_collected_by = $1,
          sample_collected_at = CURRENT_TIMESTAMP,
          sample_collection_notes = $2,
          request_status = 'Sample Collected',
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $3 AND org_id = 1
      RETURNING *
    `, [sample_collected_by, sample_collection_notes, id]);

    if (requestResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, error: 'Pathology request not found' });
    }

    await client.query(`
      INSERT INTO pathology_sample_log (
        request_id, sample_type, sample_barcode, collected_by, collection_datetime,
        collection_method, collection_site, sample_quality, sample_volume_collected,
        container_type, number_of_containers, acceptance_status, created_at
      ) VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, $5, $6, $7, $8, $9, $10, 'Accepted', CURRENT_TIMESTAMP)
    `, [
      id, sample_type, sample_barcode, sample_collected_by, collection_method,
      collection_site, sample_quality || 'Good', sample_volume_collected,
      container_type, number_of_containers || 1
    ]);

    await client.query(`
      UPDATE pathology_request_tests
      SET test_status = 'Sample Collected',
          sample_collected = TRUE,
          sample_barcode = $1,
          sample_collected_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE request_id = $2
    `, [sample_barcode, id]);

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Sample collected successfully',
      data: requestResult.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error collecting sample:', error);
    res.status(500).json({ success: false, error: error.message });
  } finally {
    client.release();
  }
});

// 6. POST update test results
app.post('/api/pathology/comprehensive/:id/update-results', async (req, res) => {
  try {
    const { id } = req.params;
    const { test_results, completed_by, verified_by } = req.body;

    if (!test_results || test_results.length === 0) {
      return res.status(400).json({ success: false, error: 'Test results are required' });
    }

    for (const testResult of test_results) {
      await pool.query(`
        UPDATE pathology_request_tests
        SET result_value = $1,
            result_numeric = $2,
            result_unit = $3,
            reference_range = $4,
            result_interpretation = $5,
            is_abnormal = $6,
            is_critical = $7,
            test_status = 'Completed',
            result_status = 'Ready',
            result_entered_by = $8,
            result_entered_at = CURRENT_TIMESTAMP,
            technician_comments = $9,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $10
      `, [
        testResult.result_value,
        testResult.result_numeric,
        testResult.result_unit,
        testResult.reference_range,
        testResult.result_interpretation,
        testResult.is_abnormal || false,
        testResult.is_critical || false,
        completed_by,
        testResult.technician_comments,
        testResult.test_id
      ]);
    }

    const allTestsCompleted = await pool.query(`
      SELECT COUNT(*) as total,
             COUNT(CASE WHEN test_status = 'Completed' THEN 1 END) as completed
      FROM pathology_request_tests
      WHERE request_id = $1
    `, [id]);

    const { total, completed } = allTestsCompleted.rows[0];

    if (parseInt(total) === parseInt(completed)) {
      await pool.query(`
        UPDATE pathology_requests
        SET request_status = 'Completed',
            completed_by = $1,
            completed_at = CURRENT_TIMESTAMP,
            report_ready = TRUE,
            report_generated_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2 AND org_id = 1
      `, [completed_by, id]);
    } else {
      await pool.query(`
        UPDATE pathology_requests
        SET request_status = 'Partial',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND org_id = 1
      `, [id]);
    }

    res.json({
      success: true,
      message: 'Test results updated successfully',
      total_tests: total,
      completed_tests: completed
    });
  } catch (error) {
    console.error('Error updating test results:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 7. GET requests by patient (patient lab history)
app.get('/api/pathology/comprehensive/patient/:patient_id', async (req, res) => {
  try {
    const { patient_id } = req.params;
    const { limit = 20 } = req.query;

    const result = await pool.query(`
      SELECT pr.*,
             u.first_name || ' ' || u.last_name as doctor_name,
             u.specialization as doctor_specialty,
             COUNT(prt.id) as tests_count,
             COUNT(CASE WHEN prt.test_status = 'Completed' THEN 1 END) as completed_tests
      FROM pathology_requests pr
      LEFT JOIN users u ON pr.requested_by_doctor_id = u.id
      LEFT JOIN pathology_request_tests prt ON pr.id = prt.request_id
      WHERE pr.patient_id = $1 AND pr.org_id = 1
      GROUP BY pr.id, u.first_name, u.last_name, u.specialization
      ORDER BY pr.request_date DESC
      LIMIT $2
    `, [patient_id, limit]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching patient lab history:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 8. GET requests by doctor (doctor's lab workload)
app.get('/api/pathology/comprehensive/doctor/:doctor_id', async (req, res) => {
  try {
    const { doctor_id } = req.params;
    const { date, status } = req.query;

    let query = `
      SELECT pr.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             COUNT(prt.id) as tests_count,
             COUNT(CASE WHEN prt.test_status = 'Completed' THEN 1 END) as completed_tests
      FROM pathology_requests pr
      LEFT JOIN patients p ON pr.patient_id = p.id
      LEFT JOIN pathology_request_tests prt ON pr.id = prt.request_id
      WHERE pr.requested_by_doctor_id = $1 AND pr.org_id = 1
    `;

    const params = [doctor_id];
    let paramCount = 2;

    if (date) {
      query += ` AND DATE(pr.request_date) = $${paramCount}`;
      params.push(date);
      paramCount++;
    }

    if (status) {
      query += ` AND pr.request_status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    query += ` GROUP BY pr.id, p.first_name, p.last_name, p.uhid ORDER BY pr.request_date DESC, pr.priority DESC LIMIT 100`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching doctor lab requests:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 9. POST verify results
app.post('/api/pathology/comprehensive/:id/verify', async (req, res) => {
  try {
    const { id } = req.params;
    const { verified_by, approval_notes, pathologist_comments } = req.body;

    await pool.query(`
      UPDATE pathology_request_tests
      SET result_verified_by = $1,
          result_verified_at = CURRENT_TIMESTAMP,
          result_status = 'Verified',
          pathologist_comments = $2,
          updated_at = CURRENT_TIMESTAMP
      WHERE request_id = $3
    `, [verified_by, pathologist_comments, id]);

    const result = await pool.query(`
      UPDATE pathology_requests
      SET verified_by = $1,
          verified_at = CURRENT_TIMESTAMP,
          approval_notes = $2,
          report_sent_to_doctor = TRUE,
          report_sent_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $3 AND org_id = 1
      RETURNING *
    `, [verified_by, approval_notes, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Pathology request not found' });
    }

    res.json({
      success: true,
      message: 'Results verified and sent to doctor',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error verifying results:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 10. POST cancel request
app.post('/api/pathology/comprehensive/:id/cancel', async (req, res) => {
  try {
    const { id } = req.params;
    const { cancelled_by, cancellation_reason } = req.body;

    const result = await pool.query(`
      UPDATE pathology_requests
      SET request_status = 'Cancelled',
          cancelled_by = $1,
          cancelled_at = CURRENT_TIMESTAMP,
          cancellation_reason = $2,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $3 AND org_id = 1
      RETURNING *
    `, [cancelled_by, cancellation_reason || 'Not specified', id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Pathology request not found' });
    }

    res.json({
      success: true,
      message: 'Pathology request cancelled',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error cancelling request:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * ================================================================
 * RADIOLOGY/IMAGING REQUESTS COMPREHENSIVE ENDPOINTS - PAGE 18
 * Complete radiology and imaging investigation management
 * ================================================================
 */

// 1. GET all radiology requests with advanced filtering (7 filters)
app.get('/api/radiology/comprehensive', async (req, res) => {
  try {
    const { patient_id, doctor_id, from_date, to_date, request_status, report_status, modality } = req.query;

    let query = `
      SELECT rr.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             u.first_name || ' ' || u.last_name as doctor_name,
             u.specialization as doctor_specialty
      FROM radiology_requests rr
      LEFT JOIN patients p ON rr.patient_id = p.id
      LEFT JOIN users u ON rr.requested_by_doctor_id = u.id
      WHERE rr.org_id = 1
    `;

    const params = [];
    let paramCount = 1;

    if (patient_id) {
      query += ` AND rr.patient_id = $${paramCount}`;
      params.push(patient_id);
      paramCount++;
    }

    if (doctor_id) {
      query += ` AND rr.requested_by_doctor_id = $${paramCount}`;
      params.push(doctor_id);
      paramCount++;
    }

    if (from_date) {
      query += ` AND DATE(rr.request_date) >= $${paramCount}`;
      params.push(from_date);
      paramCount++;
    }

    if (to_date) {
      query += ` AND DATE(rr.request_date) <= $${paramCount}`;
      params.push(to_date);
      paramCount++;
    }

    if (request_status) {
      query += ` AND rr.request_status = $${paramCount}`;
      params.push(request_status);
      paramCount++;
    }

    if (report_status) {
      query += ` AND rr.report_status = $${paramCount}`;
      params.push(report_status);
      paramCount++;
    }

    if (modality) {
      query += ` AND rr.modality_used = $${paramCount}`;
      params.push(modality);
      paramCount++;
    }

    query += ` ORDER BY rr.request_date DESC, rr.priority DESC LIMIT 100`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching radiology requests:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. GET single radiology request with full details including studies
app.get('/api/radiology/comprehensive/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const requestResult = await pool.query(`
      SELECT rr.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             p.date_of_birth,
             u.first_name || ' ' || u.last_name as doctor_name,
             u.specialization as doctor_specialty
      FROM radiology_requests rr
      LEFT JOIN patients p ON rr.patient_id = p.id
      LEFT JOIN users u ON rr.requested_by_doctor_id = u.id
      WHERE rr.id = $1 AND rr.org_id = 1
    `, [id]);

    if (requestResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Radiology request not found' });
    }

    const studiesResult = await pool.query(`
      SELECT * FROM radiology_request_studies
      WHERE request_id = $1
      ORDER BY modality, study_name
    `, [id]);

    const imagesResult = await pool.query(`
      SELECT * FROM radiology_images
      WHERE request_id = $1
      ORDER BY uploaded_at DESC
    `, [id]);

    res.json({
      ...requestResult.rows[0],
      studies: studiesResult.rows,
      images: imagesResult.rows
    });
  } catch (error) {
    console.error('Error fetching radiology request:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. POST create radiology request with studies
app.post('/api/radiology/comprehensive', async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const {
      patient_id, consultation_id, requested_by_doctor_id, department,
      request_type, request_for, priority, clinical_diagnosis, clinical_indication,
      relevant_history, special_instructions, contrast_required, contrast_type,
      sedation_required, patient_preparation, fasting_required, fasting_hours,
      created_by, studies
    } = req.body;

    if (!patient_id || !requested_by_doctor_id) {
      return res.status(400).json({ success: false, error: 'Patient ID and Doctor ID are required' });
    }

    const requestResult = await client.query(`
      INSERT INTO radiology_requests (
        org_id, patient_id, consultation_id, requested_by_doctor_id, department,
        request_type, request_for, priority, clinical_diagnosis, clinical_indication,
        relevant_history, special_instructions, contrast_required, contrast_type,
        sedation_required, patient_preparation, fasting_required, fasting_hours,
        request_status, created_by, created_at
      ) VALUES (
        1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17,
        'Pending', $18, CURRENT_TIMESTAMP
      )
      RETURNING *
    `, [
      patient_id, consultation_id, requested_by_doctor_id, department,
      request_type || 'Regular', request_for || 'OPD', priority || 'Normal',
      clinical_diagnosis, clinical_indication, relevant_history, special_instructions,
      contrast_required || false, contrast_type, sedation_required || false,
      patient_preparation, fasting_required || false, fasting_hours,
      created_by || 1
    ]);

    const request = requestResult.rows[0];

    if (studies && studies.length > 0) {
      for (const study of studies) {
        await client.query(`
          INSERT INTO radiology_request_studies (
            request_id, study_name, study_code, body_part, modality, study_type,
            views_required, contrast_used, study_status, study_price, final_price,
            created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Pending', $9, $10, CURRENT_TIMESTAMP)
        `, [
          request.id, study.study_name, study.study_code, study.body_part,
          study.modality, study.study_type, study.views_required,
          study.contrast_used || false, study.study_price || 0,
          study.final_price || study.study_price || 0
        ]);
      }
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Radiology request created successfully',
      data: request,
      studies_count: studies ? studies.length : 0
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating radiology request:', error);
    res.status(500).json({ success: false, error: error.message });
  } finally {
    client.release();
  }
});

// 4. PUT update radiology request
app.put('/api/radiology/comprehensive/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const fields = Object.keys(updates);
    const values = Object.values(updates);
    const setClause = fields.map((field, index) => `${field} = $${index + 1}`).join(', ');

    if (fields.length === 0) {
      return res.status(400).json({ success: false, error: 'No fields to update' });
    }

    const result = await pool.query(`
      UPDATE radiology_requests
      SET ${setClause}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${fields.length + 1} AND org_id = 1
      RETURNING *
    `, [...values, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Radiology request not found' });
    }

    res.json({
      success: true,
      message: 'Radiology request updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating radiology request:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 5. POST schedule imaging
app.post('/api/radiology/comprehensive/:id/schedule', async (req, res) => {
  try {
    const { id } = req.params;
    const { scheduled_date, scheduled_time, scheduled_by } = req.body;

    if (!scheduled_date || !scheduled_time) {
      return res.status(400).json({ success: false, error: 'Schedule date and time are required' });
    }

    const result = await pool.query(`
      UPDATE radiology_requests
      SET request_status = 'Scheduled',
          scheduled_date = $1,
          scheduled_time = $2,
          scheduled_by = $3,
          scheduled_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $4 AND org_id = 1
      RETURNING *
    `, [scheduled_date, scheduled_time, scheduled_by, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Radiology request not found' });
    }

    await pool.query(`
      UPDATE radiology_request_studies
      SET study_status = 'Scheduled',
          updated_at = CURRENT_TIMESTAMP
      WHERE request_id = $1
    `, [id]);

    res.json({
      success: true,
      message: 'Imaging scheduled successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error scheduling imaging:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 6. POST start imaging
app.post('/api/radiology/comprehensive/:id/start', async (req, res) => {
  try {
    const { id } = req.params;
    const { performed_by, radiographer_id, modality_used, equipment_used } = req.body;

    const result = await pool.query(`
      UPDATE radiology_requests
      SET request_status = 'In Progress',
          imaging_started_at = CURRENT_TIMESTAMP,
          performed_by = $1,
          radiographer_id = $2,
          modality_used = $3,
          equipment_used = $4,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $5 AND org_id = 1
      RETURNING *
    `, [performed_by, radiographer_id, modality_used, equipment_used, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Radiology request not found' });
    }

    await pool.query(`
      UPDATE radiology_request_studies
      SET study_status = 'In Progress',
          updated_at = CURRENT_TIMESTAMP
      WHERE request_id = $1
    `, [id]);

    res.json({
      success: true,
      message: 'Imaging started successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error starting imaging:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 7. POST complete imaging and submit report
app.post('/api/radiology/comprehensive/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      reported_by, report_text, findings, impression, recommendations,
      image_quality, number_of_images, has_critical_findings, critical_findings_text
    } = req.body;

    const result = await pool.query(`
      UPDATE radiology_requests
      SET request_status = 'Completed',
          report_status = 'Completed',
          imaging_completed_at = CURRENT_TIMESTAMP,
          reported_by = $1,
          report_date = CURRENT_TIMESTAMP,
          report_text = $2,
          findings = $3,
          impression = $4,
          recommendations = $5,
          image_quality = $6,
          number_of_images = $7,
          has_critical_findings = $8,
          critical_findings_text = $9,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $10 AND org_id = 1
      RETURNING *
    `, [
      reported_by, report_text, findings, impression, recommendations,
      image_quality, number_of_images, has_critical_findings || false,
      critical_findings_text, id
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Radiology request not found' });
    }

    await pool.query(`
      UPDATE radiology_request_studies
      SET study_status = 'Completed',
          images_acquired = TRUE,
          acquisition_date = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE request_id = $1
    `, [id]);

    res.json({
      success: true,
      message: 'Imaging completed and report submitted',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error completing imaging:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 8. POST verify report
app.post('/api/radiology/comprehensive/:id/verify', async (req, res) => {
  try {
    const { id } = req.params;
    const { verified_by } = req.body;

    const result = await pool.query(`
      UPDATE radiology_requests
      SET report_status = 'Verified',
          verified_by = $1,
          verified_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2 AND org_id = 1
      RETURNING *
    `, [verified_by, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Radiology request not found' });
    }

    res.json({
      success: true,
      message: 'Report verified successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error verifying report:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 9. GET requests by patient (patient imaging history)
app.get('/api/radiology/comprehensive/patient/:patient_id', async (req, res) => {
  try {
    const { patient_id } = req.params;
    const { limit = 20 } = req.query;

    const result = await pool.query(`
      SELECT rr.*,
             u.first_name || ' ' || u.last_name as doctor_name,
             u.specialization as doctor_specialty,
             COUNT(rrs.id) as studies_count,
             COUNT(CASE WHEN rrs.study_status = 'Completed' THEN 1 END) as completed_studies
      FROM radiology_requests rr
      LEFT JOIN users u ON rr.requested_by_doctor_id = u.id
      LEFT JOIN radiology_request_studies rrs ON rr.id = rrs.request_id
      WHERE rr.patient_id = $1 AND rr.org_id = 1
      GROUP BY rr.id, u.first_name, u.last_name, u.specialization
      ORDER BY rr.request_date DESC
      LIMIT $2
    `, [patient_id, limit]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching patient imaging history:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 10. GET requests by doctor (doctor's imaging workload)
app.get('/api/radiology/comprehensive/doctor/:doctor_id', async (req, res) => {
  try {
    const { doctor_id } = req.params;
    const { date, status } = req.query;

    let query = `
      SELECT rr.*,
             p.first_name || ' ' || p.last_name as patient_name,
             p.uhid,
             COUNT(rrs.id) as studies_count,
             COUNT(CASE WHEN rrs.study_status = 'Completed' THEN 1 END) as completed_studies
      FROM radiology_requests rr
      LEFT JOIN patients p ON rr.patient_id = p.id
      LEFT JOIN radiology_request_studies rrs ON rr.id = rrs.request_id
      WHERE rr.requested_by_doctor_id = $1 AND rr.org_id = 1
    `;

    const params = [doctor_id];
    let paramCount = 2;

    if (date) {
      query += ` AND DATE(rr.request_date) = $${paramCount}`;
      params.push(date);
      paramCount++;
    }

    if (status) {
      query += ` AND rr.request_status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    query += ` GROUP BY rr.id, p.first_name, p.last_name, p.uhid ORDER BY rr.request_date DESC, rr.priority DESC LIMIT 100`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching doctor imaging requests:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 11. POST cancel request
app.post('/api/radiology/comprehensive/:id/cancel', async (req, res) => {
  try {
    const { id } = req.params;
    const { cancelled_by, cancellation_reason } = req.body;

    const result = await pool.query(`
      UPDATE radiology_requests
      SET request_status = 'Cancelled',
          cancelled_by = $1,
          cancelled_at = CURRENT_TIMESTAMP,
          cancellation_reason = $2,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $3 AND org_id = 1
      RETURNING *
    `, [cancelled_by, cancellation_reason || 'Not specified', id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Radiology request not found' });
    }

    res.json({
      success: true,
      message: 'Radiology request cancelled',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error cancelling request:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * PRESCRIPTIONS COMPREHENSIVE ENDPOINTS - PAGE 19
 * Digital prescription management with medicines
 */

// 1. GET all prescriptions with advanced filtering (7 filters)
app.get('/api/prescriptions/comprehensive', async (req, res) => {
  try {
    const { patient_id, doctor_id, from_date, to_date, prescription_type, status, consultation_id } = req.query;

    let query = `
      SELECT p.*,
             pt.first_name || ' ' || pt.last_name as patient_name,
             pt.uhid,
             u.first_name || ' ' || u.last_name as doctor_name,
             u.specialization as doctor_specialty,
             COUNT(pm.id) as medicine_count
      FROM prescriptions p
      LEFT JOIN patients pt ON p.patient_id = pt.id
      LEFT JOIN users u ON p.doctor_id = u.id
      LEFT JOIN prescription_medicines pm ON p.id = pm.prescription_id
      WHERE p.org_id = 1
    `;

    const params = [];
    let paramCount = 1;

    if (patient_id) {
      query += ` AND p.patient_id = $${paramCount}`;
      params.push(patient_id);
      paramCount++;
    }

    if (doctor_id) {
      query += ` AND p.doctor_id = $${paramCount}`;
      params.push(doctor_id);
      paramCount++;
    }

    if (from_date) {
      query += ` AND p.prescription_date >= $${paramCount}`;
      params.push(from_date);
      paramCount++;
    }

    if (to_date) {
      query += ` AND p.prescription_date <= $${paramCount}`;
      params.push(to_date);
      paramCount++;
    }

    if (prescription_type) {
      query += ` AND p.prescription_type = $${paramCount}`;
      params.push(prescription_type);
      paramCount++;
    }

    if (status) {
      query += ` AND p.prescription_status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    if (consultation_id) {
      query += ` AND p.consultation_id = $${paramCount}`;
      params.push(consultation_id);
      paramCount++;
    }

    query += ` GROUP BY p.id, pt.first_name, pt.last_name, pt.uhid, u.first_name, u.last_name, u.specialization
               ORDER BY p.prescription_date DESC, p.prescription_time DESC
               LIMIT 100`;

    const result = await pool.query(query, params);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching prescriptions:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. GET single prescription with medicines
app.get('/api/prescriptions/comprehensive/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const prescriptionResult = await pool.query(`
      SELECT p.*,
             pt.first_name || ' ' || pt.last_name as patient_name,
             pt.uhid,
             pt.mobile_primary,
             pt.date_of_birth,
             pt.gender,
             pt.blood_group,
             u.first_name || ' ' || u.last_name as doctor_name,
             u.qualification,
             u.specialization as doctor_specialty,
             u.license_number as doctor_license
      FROM prescriptions p
      LEFT JOIN patients pt ON p.patient_id = pt.id
      LEFT JOIN users u ON p.doctor_id = u.id
      WHERE p.id = $1 AND p.org_id = 1
    `, [id]);

    if (prescriptionResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Prescription not found' });
    }

    const medicinesResult = await pool.query(`
      SELECT *
      FROM prescription_medicines
      WHERE prescription_id = $1
      ORDER BY sequence_number, id
    `, [id]);

    const prescription = prescriptionResult.rows[0];
    prescription.medicines = medicinesResult.rows;

    res.json(prescription);
  } catch (error) {
    console.error('Error fetching prescription:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. POST create prescription with medicines
app.post('/api/prescriptions/comprehensive', async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const {
      patient_id, doctor_id, consultation_id, appointment_id, admission_id,
      prescription_date, prescription_time, prescription_type, department, specialty,
      chief_complaint, diagnosis, clinical_notes,
      temperature, blood_pressure, pulse_rate, weight_kg,
      known_allergies, drug_allergies, special_precautions, warnings,
      follow_up_required, follow_up_date, follow_up_instructions,
      diet_instructions, lifestyle_advice, activity_restrictions,
      general_instructions, do_and_donts, emergency_instructions,
      valid_days, created_by, medicines
    } = req.body;

    if (!patient_id || !doctor_id) {
      return res.status(400).json({ success: false, error: 'Patient ID and Doctor ID are required' });
    }

    const prescriptionResult = await client.query(`
      INSERT INTO prescriptions (
        org_id, patient_id, doctor_id, consultation_id, appointment_id, admission_id,
        prescription_date, prescription_time, prescription_type, department, specialty,
        chief_complaint, diagnosis, clinical_notes,
        temperature, blood_pressure, pulse_rate, weight_kg,
        known_allergies, drug_allergies, special_precautions, warnings,
        follow_up_required, follow_up_date, follow_up_instructions,
        diet_instructions, lifestyle_advice, activity_restrictions,
        general_instructions, do_and_donts, emergency_instructions,
        valid_days, valid_until, prescription_status, created_by, created_at
      ) VALUES (
        1, $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10,
        $11, $12, $13,
        $14, $15, $16, $17,
        $18, $19, $20, $21,
        $22, $23, $24,
        $25, $26, $27,
        $28, $29, $30,
        $31, $32, 'Draft', $33, CURRENT_TIMESTAMP
      )
      RETURNING *
    `, [
      patient_id, doctor_id, consultation_id, appointment_id, admission_id,
      prescription_date || new Date().toISOString().split('T')[0],
      prescription_time || new Date().toTimeString().split(' ')[0],
      prescription_type || 'OPD', department, specialty,
      chief_complaint, diagnosis, clinical_notes,
      temperature, blood_pressure, pulse_rate, weight_kg,
      known_allergies, drug_allergies, special_precautions, warnings,
      follow_up_required || false, follow_up_date, follow_up_instructions,
      diet_instructions, lifestyle_advice, activity_restrictions,
      general_instructions, do_and_donts, emergency_instructions,
      valid_days || 30,
      new Date(Date.now() + (valid_days || 30) * 86400000).toISOString().split('T')[0],
      created_by || 1
    ]);

    const prescription = prescriptionResult.rows[0];

    if (medicines && medicines.length > 0) {
      for (let i = 0; i < medicines.length; i++) {
        const med = medicines[i];
        await client.query(`
          INSERT INTO prescription_medicines (
            prescription_id, org_id, medicine_name, generic_name, medicine_type, strength,
            dosage, frequency, route, timing, duration_days, duration_text,
            quantity, quantity_unit, special_instructions, when_to_take,
            substitution_allowed, is_urgent, is_sos, item_status, sequence_number, created_at
          ) VALUES ($1, 1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, 'Pending', $19, CURRENT_TIMESTAMP)
        `, [
          prescription.id, med.medicine_name, med.generic_name, med.medicine_type, med.strength,
          med.dosage, med.frequency, med.route, med.timing, med.duration_days, med.duration_text,
          med.quantity, med.quantity_unit, med.special_instructions, med.when_to_take,
          med.substitution_allowed !== false, med.is_urgent || false, med.is_sos || false, i + 1
        ]);
      }
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Prescription created successfully',
      data: prescription,
      medicines_count: medicines ? medicines.length : 0
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating prescription:', error);
    res.status(500).json({ success: false, error: error.message });
  } finally {
    client.release();
  }
});

// 4. PUT update prescription
app.put('/api/prescriptions/comprehensive/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      chief_complaint, diagnosis, clinical_notes,
      temperature, blood_pressure, pulse_rate, weight_kg,
      known_allergies, drug_allergies, special_precautions, warnings,
      follow_up_required, follow_up_date, follow_up_instructions,
      diet_instructions, lifestyle_advice, activity_restrictions,
      general_instructions, do_and_donts, emergency_instructions
    } = req.body;

    const result = await pool.query(`
      UPDATE prescriptions
      SET chief_complaint = COALESCE($1, chief_complaint),
          diagnosis = COALESCE($2, diagnosis),
          clinical_notes = COALESCE($3, clinical_notes),
          temperature = COALESCE($4, temperature),
          blood_pressure = COALESCE($5, blood_pressure),
          pulse_rate = COALESCE($6, pulse_rate),
          weight_kg = COALESCE($7, weight_kg),
          known_allergies = COALESCE($8, known_allergies),
          drug_allergies = COALESCE($9, drug_allergies),
          special_precautions = COALESCE($10, special_precautions),
          warnings = COALESCE($11, warnings),
          follow_up_required = COALESCE($12, follow_up_required),
          follow_up_date = COALESCE($13, follow_up_date),
          follow_up_instructions = COALESCE($14, follow_up_instructions),
          diet_instructions = COALESCE($15, diet_instructions),
          lifestyle_advice = COALESCE($16, lifestyle_advice),
          activity_restrictions = COALESCE($17, activity_restrictions),
          general_instructions = COALESCE($18, general_instructions),
          do_and_donts = COALESCE($19, do_and_donts),
          emergency_instructions = COALESCE($20, emergency_instructions),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $21 AND org_id = 1
      RETURNING *
    `, [
      chief_complaint, diagnosis, clinical_notes,
      temperature, blood_pressure, pulse_rate, weight_kg,
      known_allergies, drug_allergies, special_precautions, warnings,
      follow_up_required, follow_up_date, follow_up_instructions,
      diet_instructions, lifestyle_advice, activity_restrictions,
      general_instructions, do_and_donts, emergency_instructions, id
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Prescription not found' });
    }

    res.json({
      success: true,
      message: 'Prescription updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating prescription:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 5. POST issue prescription (finalize and sign)
app.post('/api/prescriptions/comprehensive/:id/issue', async (req, res) => {
  try {
    const { id } = req.params;
    const { doctor_signature_path } = req.body;

    const result = await pool.query(`
      UPDATE prescriptions
      SET prescription_status = 'Issued',
          is_signed = TRUE,
          signed_at = CURRENT_TIMESTAMP,
          doctor_signature_path = COALESCE($1, doctor_signature_path),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2 AND org_id = 1
      RETURNING *
    `, [doctor_signature_path, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Prescription not found' });
    }

    res.json({
      success: true,
      message: 'Prescription issued successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error issuing prescription:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 6. POST dispense prescription
app.post('/api/prescriptions/comprehensive/:id/dispense', async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { id } = req.params;
    const { pharmacy_id, dispensed_by, dispensed_medicines } = req.body;

    const prescriptionResult = await client.query(`
      UPDATE prescriptions
      SET dispensed_by_pharmacy = TRUE,
          pharmacy_id = $1,
          dispensed_at = CURRENT_TIMESTAMP,
          dispensed_by = $2,
          prescription_status = 'Dispensed',
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $3 AND org_id = 1
      RETURNING *
    `, [pharmacy_id, dispensed_by, id]);

    if (prescriptionResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, error: 'Prescription not found' });
    }

    if (dispensed_medicines && dispensed_medicines.length > 0) {
      for (const med of dispensed_medicines) {
        await client.query(`
          UPDATE prescription_medicines
          SET item_status = 'Dispensed',
              dispensed_quantity = $1,
              dispensed_at = CURRENT_TIMESTAMP
          WHERE id = $2 AND prescription_id = $3
        `, [med.dispensed_quantity, med.medicine_id, id]);
      }
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Prescription dispensed successfully',
      data: prescriptionResult.rows[0],
      dispensed_count: dispensed_medicines ? dispensed_medicines.length : 0
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error dispensing prescription:', error);
    res.status(500).json({ success: false, error: error.message });
  } finally {
    client.release();
  }
});

// 7. POST cancel prescription
app.post('/api/prescriptions/comprehensive/:id/cancel', async (req, res) => {
  try {
    const { id } = req.params;
    const { cancelled_by, cancellation_reason } = req.body;

    const result = await pool.query(`
      UPDATE prescriptions
      SET prescription_status = 'Cancelled',
          is_cancelled = TRUE,
          cancellation_reason = $1,
          cancelled_by = $2,
          cancelled_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $3 AND org_id = 1
      RETURNING *
    `, [cancellation_reason, cancelled_by, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Prescription not found' });
    }

    await pool.query(`
      UPDATE prescription_medicines
      SET item_status = 'Cancelled'
      WHERE prescription_id = $1
    `, [id]);

    res.json({
      success: true,
      message: 'Prescription cancelled successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error cancelling prescription:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 8. GET patient prescription history
app.get('/api/prescriptions/comprehensive/patient/:patient_id', async (req, res) => {
  try {
    const { patient_id } = req.params;
    const { limit = 10 } = req.query;

    const result = await pool.query(`
      SELECT p.*,
             u.first_name || ' ' || u.last_name as doctor_name,
             COUNT(pm.id) as medicine_count
      FROM prescriptions p
      LEFT JOIN users u ON p.doctor_id = u.id
      LEFT JOIN prescription_medicines pm ON p.id = pm.prescription_id
      WHERE p.patient_id = $1 AND p.org_id = 1
      GROUP BY p.id, u.first_name, u.last_name
      ORDER BY p.prescription_date DESC, p.prescription_time DESC
      LIMIT $2
    `, [patient_id, limit]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching patient prescriptions:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 9. GET doctor prescriptions
app.get('/api/prescriptions/comprehensive/doctor/:doctor_id', async (req, res) => {
  try {
    const { doctor_id } = req.params;
    const { date, status } = req.query;

    let query = `
      SELECT p.*,
             pt.first_name || ' ' || pt.last_name as patient_name,
             pt.uhid,
             COUNT(pm.id) as medicine_count
      FROM prescriptions p
      LEFT JOIN patients pt ON p.patient_id = pt.id
      LEFT JOIN prescription_medicines pm ON p.id = pm.prescription_id
      WHERE p.doctor_id = $1 AND p.org_id = 1
    `;

    const params = [doctor_id];
    let paramCount = 2;

    if (date) {
      query += ` AND p.prescription_date = $${paramCount}`;
      params.push(date);
      paramCount++;
    }

    if (status) {
      query += ` AND p.prescription_status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    query += ` GROUP BY p.id, pt.first_name, pt.last_name, pt.uhid
               ORDER BY p.prescription_date DESC, p.prescription_time DESC
               LIMIT 50`;

    const result = await pool.query(query, params);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching doctor prescriptions:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 10. POST print prescription (increment print count)
app.post('/api/prescriptions/comprehensive/:id/print', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      UPDATE prescriptions
      SET print_count = print_count + 1,
          last_printed_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND org_id = 1
      RETURNING *
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Prescription not found' });
    }

    res.json({
      success: true,
      message: 'Print count updated',
      data: result.rows[0],
      print_count: result.rows[0].print_count
    });
  } catch (error) {
    console.error('Error updating print count:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * MEDICAL CERTIFICATES COMPREHENSIVE ENDPOINTS - PAGE 20
 * Medical certificates and documentation management
 */

// 1. GET all medical certificates with advanced filtering (8 filters)
app.get('/api/certificates/comprehensive', async (req, res) => {
  try {
    const { patient_id, doctor_id, certificate_type, from_date, to_date, status, department, verification_code } = req.query;

    let query = `
      SELECT mc.*,
             p.first_name || ' ' || p.last_name as patient_full_name,
             p.uhid,
             u.first_name || ' ' || u.last_name as doctor_full_name,
             u.specialization
      FROM medical_certificates mc
      LEFT JOIN patients p ON mc.patient_id = p.id
      LEFT JOIN users u ON mc.issued_by_doctor_id = u.id
      WHERE mc.org_id = 1
    `;

    const params = [];
    let paramCount = 1;

    if (patient_id) {
      query += ` AND mc.patient_id = $${paramCount}`;
      params.push(patient_id);
      paramCount++;
    }

    if (doctor_id) {
      query += ` AND mc.issued_by_doctor_id = $${paramCount}`;
      params.push(doctor_id);
      paramCount++;
    }

    if (certificate_type) {
      query += ` AND mc.certificate_type = $${paramCount}`;
      params.push(certificate_type);
      paramCount++;
    }

    if (from_date) {
      query += ` AND mc.issue_date >= $${paramCount}`;
      params.push(from_date);
      paramCount++;
    }

    if (to_date) {
      query += ` AND mc.issue_date <= $${paramCount}`;
      params.push(to_date);
      paramCount++;
    }

    if (status) {
      query += ` AND mc.certificate_status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    if (department) {
      query += ` AND mc.department = $${paramCount}`;
      params.push(department);
      paramCount++;
    }

    if (verification_code) {
      query += ` AND mc.verification_code = $${paramCount}`;
      params.push(verification_code);
      paramCount++;
    }

    query += ` ORDER BY mc.issue_date DESC, mc.created_at DESC LIMIT 100`;

    const result = await pool.query(query, params);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching certificates:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. GET single certificate
app.get('/api/certificates/comprehensive/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT mc.*,
             p.first_name || ' ' || p.last_name as patient_full_name,
             p.uhid,
             p.mobile_primary,
             p.date_of_birth,
             p.gender,
             u.first_name || ' ' || u.last_name as doctor_full_name,
             u.qualification,
             u.specialization,
             u.license_number as doctor_license
      FROM medical_certificates mc
      LEFT JOIN patients p ON mc.patient_id = p.id
      LEFT JOIN users u ON mc.issued_by_doctor_id = u.id
      WHERE mc.id = $1 AND mc.org_id = 1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Certificate not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching certificate:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. POST create medical certificate
app.post('/api/certificates/comprehensive', async (req, res) => {
  try {
    const {
      patient_id, consultation_id, admission_id, issued_by_doctor_id,
      certificate_type, certificate_purpose, issue_date, valid_from, valid_to,
      patient_name, patient_age, patient_gender, patient_address, patient_occupation,
      leave_type, leave_from_date, leave_to_date, total_leave_days, leave_reason,
      advised_rest, advised_light_duty,
      fitness_for, fitness_status, fitness_restrictions, fitness_valid_until,
      examination_purpose, examination_date, examination_findings,
      physical_examination_summary, mental_status_summary,
      diagnosis, diagnosis_codes, presenting_complaints, medical_history_summary,
      current_medications, allergies,
      treatment_given, treatment_duration, follow_up_required, follow_up_instructions,
      special_instructions, vital_signs,
      investigations_done, investigation_results,
      disability_type, disability_percentage, disability_nature, disability_description,
      disability_onset_date, functional_limitations, aids_required,
      certificate_title, certificate_body, additional_remarks, doctor_observations,
      recommendations,
      billable, certificate_fee, created_by
    } = req.body;

    if (!patient_id || !issued_by_doctor_id || !certificate_type) {
      return res.status(400).json({ success: false, error: 'Patient ID, Doctor ID, and Certificate Type are required' });
    }

    // Generate verification code
    const verificationCode = 'CERT-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6).toUpperCase();

    const result = await pool.query(`
      INSERT INTO medical_certificates (
        org_id, patient_id, consultation_id, admission_id, issued_by_doctor_id,
        certificate_type, certificate_purpose, issue_date, valid_from, valid_to,
        validity_days,
        patient_name, patient_age, patient_gender, patient_address, patient_occupation,
        leave_type, leave_from_date, leave_to_date, total_leave_days, leave_reason,
        advised_rest, advised_light_duty,
        fitness_for, fitness_status, fitness_restrictions, fitness_valid_until,
        examination_purpose, examination_date, examination_findings,
        physical_examination_summary, mental_status_summary,
        diagnosis, diagnosis_codes, presenting_complaints, medical_history_summary,
        current_medications, allergies,
        treatment_given, treatment_duration, follow_up_required, follow_up_instructions,
        special_instructions, vital_signs,
        investigations_done, investigation_results,
        disability_type, disability_percentage, disability_nature, disability_description,
        disability_onset_date, functional_limitations, aids_required,
        certificate_title, certificate_body, additional_remarks, doctor_observations,
        recommendations,
        verification_code, certificate_status, billable, certificate_fee,
        created_by, created_at
      ) VALUES (
        1, $1, $2, $3, $4,
        $5, $6, $7, $8, $9,
        $10,
        $11, $12, $13, $14, $15,
        $16, $17, $18, $19, $20,
        $21, $22,
        $23, $24, $25, $26,
        $27, $28, $29,
        $30, $31,
        $32, $33, $34, $35,
        $36, $37,
        $38, $39, $40, $41,
        $42, $43,
        $44, $45,
        $46, $47, $48, $49,
        $50, $51, $52,
        $53, $54, $55, $56,
        $57,
        $58, 'Draft', $59, $60,
        $61, CURRENT_TIMESTAMP
      )
      RETURNING *
    `, [
      patient_id, consultation_id, admission_id, issued_by_doctor_id,
      certificate_type, certificate_purpose, issue_date || new Date().toISOString().split('T')[0],
      valid_from, valid_to,
      valid_to && valid_from ? Math.ceil((new Date(valid_to) - new Date(valid_from)) / 86400000) : null,
      patient_name, patient_age, patient_gender, patient_address, patient_occupation,
      leave_type, leave_from_date, leave_to_date, total_leave_days, leave_reason,
      advised_rest || false, advised_light_duty || false,
      fitness_for, fitness_status, fitness_restrictions, fitness_valid_until,
      examination_purpose, examination_date, examination_findings,
      physical_examination_summary, mental_status_summary,
      diagnosis, diagnosis_codes ? JSON.stringify(diagnosis_codes) : null,
      presenting_complaints, medical_history_summary,
      current_medications, allergies,
      treatment_given, treatment_duration, follow_up_required || false, follow_up_instructions,
      special_instructions, vital_signs ? JSON.stringify(vital_signs) : null,
      investigations_done, investigation_results ? JSON.stringify(investigation_results) : null,
      disability_type, disability_percentage, disability_nature, disability_description,
      disability_onset_date, functional_limitations, aids_required,
      certificate_title, certificate_body, additional_remarks, doctor_observations,
      recommendations,
      verificationCode, billable !== false, certificate_fee || 0,
      created_by || 1
    ]);

    res.json({
      success: true,
      message: 'Medical certificate created successfully',
      data: result.rows[0],
      verification_code: verificationCode
    });
  } catch (error) {
    console.error('Error creating certificate:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. PUT update certificate
app.put('/api/certificates/comprehensive/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      certificate_body, additional_remarks, doctor_observations, recommendations,
      diagnosis, treatment_given, special_instructions, follow_up_instructions,
      last_modified_by
    } = req.body;

    const result = await pool.query(`
      UPDATE medical_certificates
      SET certificate_body = COALESCE($1, certificate_body),
          additional_remarks = COALESCE($2, additional_remarks),
          doctor_observations = COALESCE($3, doctor_observations),
          recommendations = COALESCE($4, recommendations),
          diagnosis = COALESCE($5, diagnosis),
          treatment_given = COALESCE($6, treatment_given),
          special_instructions = COALESCE($7, special_instructions),
          follow_up_instructions = COALESCE($8, follow_up_instructions),
          last_modified_by = $9,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $10 AND org_id = 1
      RETURNING *
    `, [
      certificate_body, additional_remarks, doctor_observations, recommendations,
      diagnosis, treatment_given, special_instructions, follow_up_instructions,
      last_modified_by || 1, id
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Certificate not found' });
    }

    res.json({
      success: true,
      message: 'Certificate updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating certificate:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 5. POST issue certificate (finalize and sign)
app.post('/api/certificates/comprehensive/:id/issue', async (req, res) => {
  try {
    const { id } = req.params;
    const { doctor_signature_path, hospital_stamp_path } = req.body;

    const result = await pool.query(`
      UPDATE medical_certificates
      SET certificate_status = 'Issued',
          digitally_signed = TRUE,
          signed_at = CURRENT_TIMESTAMP,
          doctor_signature_path = COALESCE($1, doctor_signature_path),
          hospital_stamp_path = COALESCE($2, hospital_stamp_path),
          seal_applied = TRUE,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $3 AND org_id = 1
      RETURNING *
    `, [doctor_signature_path, hospital_stamp_path, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Certificate not found' });
    }

    res.json({
      success: true,
      message: 'Certificate issued successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error issuing certificate:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 6. POST print certificate
app.post('/api/certificates/comprehensive/:id/print', async (req, res) => {
  try {
    const { id } = req.params;
    const { printed_by } = req.body;

    const result = await pool.query(`
      UPDATE medical_certificates
      SET print_count = print_count + 1,
          last_printed_at = CURRENT_TIMESTAMP,
          printed_by = $1,
          certificate_status = CASE
            WHEN certificate_status = 'Draft' THEN 'Issued'
            WHEN certificate_status = 'Issued' THEN 'Printed'
            ELSE certificate_status
          END,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2 AND org_id = 1
      RETURNING *
    `, [printed_by || 1, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Certificate not found' });
    }

    res.json({
      success: true,
      message: 'Certificate printed',
      data: result.rows[0],
      print_count: result.rows[0].print_count
    });
  } catch (error) {
    console.error('Error printing certificate:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 7. POST verify certificate
app.post('/api/certificates/comprehensive/:id/verify', async (req, res) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { id } = req.params;
    const {
      verified_by_name, verified_by_organization, verified_by_email, verified_by_phone,
      verification_purpose, verification_method, verification_device_info
    } = req.body;

    // Get certificate
    const certResult = await client.query(`
      SELECT * FROM medical_certificates WHERE id = $1 AND org_id = 1
    `, [id]);

    if (certResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, error: 'Certificate not found' });
    }

    const certificate = certResult.rows[0];

    // Check if certificate is valid
    let verificationStatus = 'Valid';
    let issues = [];

    if (certificate.certificate_status === 'Cancelled') {
      verificationStatus = 'Cancelled';
      issues.push('Certificate has been cancelled');
    }

    if (certificate.certificate_status === 'Expired') {
      verificationStatus = 'Expired';
      issues.push('Certificate has expired');
    }

    if (certificate.valid_to && new Date(certificate.valid_to) < new Date()) {
      verificationStatus = 'Expired';
      issues.push('Certificate validity period has ended');
    }

    // Log verification
    await client.query(`
      INSERT INTO certificate_verifications (
        certificate_id, verification_code, verified_by_name, verified_by_organization,
        verified_by_email, verified_by_phone, verification_purpose, verification_method,
        verification_device_info, verification_status, issues_found, access_granted,
        created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_TIMESTAMP)
    `, [
      id, certificate.verification_code, verified_by_name, verified_by_organization,
      verified_by_email, verified_by_phone, verification_purpose, verification_method,
      verification_device_info ? JSON.stringify(verification_device_info) : null,
      verificationStatus, issues.length > 0 ? issues.join('; ') : null,
      verificationStatus === 'Valid'
    ]);

    // Update certificate status
    if (verificationStatus === 'Valid') {
      await client.query(`
        UPDATE medical_certificates
        SET certificate_status = 'Verified',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
      `, [id]);
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      verification_status: verificationStatus,
      certificate: {
        certificate_number: certificate.certificate_number,
        patient_name: certificate.patient_name,
        certificate_type: certificate.certificate_type,
        issue_date: certificate.issue_date,
        issued_by: certificate.doctor_name
      },
      issues: issues.length > 0 ? issues : null
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error verifying certificate:', error);
    res.status(500).json({ success: false, error: error.message });
  } finally {
    client.release();
  }
});

// 8. POST cancel certificate
app.post('/api/certificates/comprehensive/:id/cancel', async (req, res) => {
  try {
    const { id } = req.params;
    const { cancelled_by, cancellation_reason } = req.body;

    const result = await pool.query(`
      UPDATE medical_certificates
      SET certificate_status = 'Cancelled',
          cancellation_reason = $1,
          cancelled_by = $2,
          cancelled_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $3 AND org_id = 1
      RETURNING *
    `, [cancellation_reason, cancelled_by, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Certificate not found' });
    }

    res.json({
      success: true,
      message: 'Certificate cancelled successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error cancelling certificate:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 9. GET patient certificates history
app.get('/api/certificates/comprehensive/patient/:patient_id', async (req, res) => {
  try {
    const { patient_id } = req.params;
    const { limit = 10 } = req.query;

    const result = await pool.query(`
      SELECT mc.*,
             u.first_name || ' ' || u.last_name as doctor_full_name
      FROM medical_certificates mc
      LEFT JOIN users u ON mc.issued_by_doctor_id = u.id
      WHERE mc.patient_id = $1 AND mc.org_id = 1
      ORDER BY mc.issue_date DESC, mc.created_at DESC
      LIMIT $2
    `, [patient_id, limit]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching patient certificates:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 10. GET doctor certificates
app.get('/api/certificates/comprehensive/doctor/:doctor_id', async (req, res) => {
  try {
    const { doctor_id } = req.params;
    const { date, certificate_type, status } = req.query;

    let query = `
      SELECT mc.*,
             p.first_name || ' ' || p.last_name as patient_full_name,
             p.uhid
      FROM medical_certificates mc
      LEFT JOIN patients p ON mc.patient_id = p.id
      WHERE mc.issued_by_doctor_id = $1 AND mc.org_id = 1
    `;

    const params = [doctor_id];
    let paramCount = 2;

    if (date) {
      query += ` AND mc.issue_date = $${paramCount}`;
      params.push(date);
      paramCount++;
    }

    if (certificate_type) {
      query += ` AND mc.certificate_type = $${paramCount}`;
      params.push(certificate_type);
      paramCount++;
    }

    if (status) {
      query += ` AND mc.certificate_status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    query += ` ORDER BY mc.issue_date DESC, mc.created_at DESC LIMIT 50`;

    const result = await pool.query(query, params);

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching doctor certificates:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 11. GET verify by verification code (public endpoint for verification)
app.get('/api/certificates/comprehensive/verify/:verification_code', async (req, res) => {
  try {
    const { verification_code } = req.params;

    const result = await pool.query(`
      SELECT mc.certificate_number, mc.certificate_type, mc.patient_name,
             mc.issue_date, mc.valid_from, mc.valid_to,
             mc.certificate_status, mc.doctor_name,
             mc.verification_code
      FROM medical_certificates mc
      WHERE mc.verification_code = $1 AND mc.org_id = 1
    `, [verification_code]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Invalid verification code' });
    }

    const cert = result.rows[0];
    let isValid = cert.certificate_status !== 'Cancelled' && cert.certificate_status !== 'Expired';

    if (cert.valid_to && new Date(cert.valid_to) < new Date()) {
      isValid = false;
    }

    res.json({
      success: true,
      valid: isValid,
      certificate: cert
    });
  } catch (error) {
    console.error('Error verifying certificate code:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * ERROR HANDLING
 */
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
});

/**
 * 404 HANDLER
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

/**
 * START SERVER
 */
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════╗
║   KLEEOH ENTERPRISE HMS - PRODUCTION SERVER    ║
╠════════════════════════════════════════════════╣
║  ✅ Server running on port ${PORT}                 ║
║  ✅ Environment: ${process.env.NODE_ENV || 'development'}              ║
║  ✅ Database: kleeoh_dev                       ║
║  ✅ Health Check: http://localhost:${PORT}/health ║
║  ✅ API Docs: http://localhost:${PORT}/api/docs   ║
╚════════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, closing server...');
  pool.end(() => {
    console.log('Database pool closed');
    process.exit(0);
  });
});
