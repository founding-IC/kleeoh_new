const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Get all IPD discounts with filters
router.get('/', async (req, res) => {
  try {
    const { status, patient_id, admission_id, from_date, to_date, discount_type } = req.query;

    let query = `
      SELECT
        d.*,
        p.first_name || ' ' || p.last_name as patient_name,
        p.uhid,
        u.full_name as requested_by_name,
        approver.full_name as approved_by_name
      FROM ipd_discounts d
      LEFT JOIN patients p ON d.patient_id = p.id
      LEFT JOIN users u ON d.requested_by = u.id
      LEFT JOIN users approver ON d.approved_by = approver.id
      WHERE d.org_id = $1
    `;

    const params = [req.user.org_id];
    let paramCount = 1;

    if (status) {
      paramCount++;
      query += ` AND d.status = $${paramCount}`;
      params.push(status);
    }

    if (patient_id) {
      paramCount++;
      query += ` AND d.patient_id = $${paramCount}`;
      params.push(patient_id);
    }

    if (admission_id) {
      paramCount++;
      query += ` AND d.admission_id = $${paramCount}`;
      params.push(admission_id);
    }

    if (discount_type) {
      paramCount++;
      query += ` AND d.discount_type = $${paramCount}`;
      params.push(discount_type);
    }

    if (from_date) {
      paramCount++;
      query += ` AND d.requested_at >= $${paramCount}`;
      params.push(from_date);
    }

    if (to_date) {
      paramCount++;
      query += ` AND d.requested_at <= $${paramCount}`;
      params.push(to_date);
    }

    query += ` ORDER BY d.requested_at DESC`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching IPD discounts:', error);
    res.status(500).json({ error: 'Failed to fetch IPD discounts', details: error.message });
  }
});

// Get single discount by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        d.*,
        p.first_name || ' ' || p.last_name as patient_name,
        p.uhid,
        p.mobile_primary,
        u.full_name as requested_by_name,
        approver.full_name as approved_by_name,
        rejector.full_name as rejected_by_name
      FROM ipd_discounts d
      LEFT JOIN patients p ON d.patient_id = p.id
      LEFT JOIN users u ON d.requested_by = u.id
      LEFT JOIN users approver ON d.approved_by = approver.id
      LEFT JOIN users rejector ON d.rejected_by = rejector.id
      WHERE d.id = $1 AND d.org_id = $2
    `, [req.params.id, req.user.org_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Discount not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching discount:', error);
    res.status(500).json({ error: 'Failed to fetch discount', details: error.message });
  }
});

// Create new discount request
router.post('/', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const {
      admission_id,
      patient_id,
      bill_id,
      discount_type,
      original_amount,
      discount_percentage,
      discount_amount,
      request_reason,
      supporting_documents,
      scheme_name,
      scheme_code,
      patient_category
    } = req.body;

    // Validate required fields
    if (!patient_id || !discount_type || !original_amount || !discount_amount || !request_reason) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Generate discount number
    const discountNumber = `DISC-${Date.now()}`;

    const final_amount = original_amount - discount_amount;

    const result = await client.query(`
      INSERT INTO ipd_discounts (
        org_id, discount_number, admission_id, patient_id, bill_id,
        discount_type, original_amount, discount_percentage, discount_amount,
        final_amount, requested_by, request_reason, supporting_documents,
        scheme_name, scheme_code, patient_category, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
      RETURNING *
    `, [
      req.user.org_id, discountNumber, admission_id, patient_id, bill_id,
      discount_type, original_amount, discount_percentage, discount_amount,
      final_amount, req.user.id, request_reason, JSON.stringify(supporting_documents || []),
      scheme_name, scheme_code, patient_category, 'Pending'
    ]);

    await client.query('COMMIT');
    res.status(201).json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating discount:', error);
    res.status(500).json({ error: 'Failed to create discount request', details: error.message });
  } finally {
    client.release();
  }
});

// Approve discount
router.post('/:id/approve', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { approval_notes, approval_level } = req.body;

    // Update discount status
    const result = await client.query(`
      UPDATE ipd_discounts
      SET
        status = 'Approved',
        approved_by = $1,
        approved_at = CURRENT_TIMESTAMP,
        approval_notes = $2,
        approval_level = $3,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $4 AND org_id = $5 AND status = 'Pending'
      RETURNING *
    `, [req.user.id, approval_notes, approval_level, req.params.id, req.user.org_id]);

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Discount not found or already processed' });
    }

    // Record approval history
    await client.query(`
      INSERT INTO ipd_discount_approvals (
        discount_id, approver_id, approver_role, approval_level,
        action, comments, previous_status, new_status, approved_amount
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `, [
      req.params.id, req.user.id, req.user.role, approval_level,
      'Approved', approval_notes, 'Pending', 'Approved', result.rows[0].discount_amount
    ]);

    await client.query('COMMIT');
    res.json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error approving discount:', error);
    res.status(500).json({ error: 'Failed to approve discount', details: error.message });
  } finally {
    client.release();
  }
});

// Reject discount
router.post('/:id/reject', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rejection_reason } = req.body;

    if (!rejection_reason) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Rejection reason is required' });
    }

    const result = await client.query(`
      UPDATE ipd_discounts
      SET
        status = 'Rejected',
        rejected_by = $1,
        rejected_at = CURRENT_TIMESTAMP,
        rejection_reason = $2,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $3 AND org_id = $4 AND status = 'Pending'
      RETURNING *
    `, [req.user.id, rejection_reason, req.params.id, req.user.org_id]);

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Discount not found or already processed' });
    }

    // Record rejection history
    await client.query(`
      INSERT INTO ipd_discount_approvals (
        discount_id, approver_id, approver_role, action,
        comments, previous_status, new_status, rejected_amount
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `, [
      req.params.id, req.user.id, req.user.role, 'Rejected',
      rejection_reason, 'Pending', 'Rejected', result.rows[0].discount_amount
    ]);

    await client.query('COMMIT');
    res.json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error rejecting discount:', error);
    res.status(500).json({ error: 'Failed to reject discount', details: error.message });
  } finally {
    client.release();
  }
});

// Get discount analytics
router.get('/analytics/summary', async (req, res) => {
  try {
    const { from_date, to_date } = req.query;

    let query = `
      SELECT
        COUNT(*) as total_requests,
        COUNT(CASE WHEN status = 'Approved' THEN 1 END) as approved_count,
        COUNT(CASE WHEN status = 'Rejected' THEN 1 END) as rejected_count,
        COUNT(CASE WHEN status = 'Pending' THEN 1 END) as pending_count,
        SUM(CASE WHEN status = 'Approved' THEN discount_amount ELSE 0 END) as total_approved_amount,
        AVG(CASE WHEN status = 'Approved' THEN discount_percentage END) as avg_discount_percentage,
        discount_type,
        COUNT(*) as type_count
      FROM ipd_discounts
      WHERE org_id = $1
    `;

    const params = [req.user.org_id];

    if (from_date) {
      params.push(from_date);
      query += ` AND requested_at >= $${params.length}`;
    }

    if (to_date) {
      params.push(to_date);
      query += ` AND requested_at <= $${params.length}`;
    }

    query += ` GROUP BY discount_type ORDER BY type_count DESC`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics', details: error.message });
  }
});

module.exports = router;
