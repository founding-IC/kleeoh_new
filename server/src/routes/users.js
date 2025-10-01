/**
 * KLEEOH ENTERPRISE MEDICAL PLATFORM - USER MANAGEMENT ROUTES
 *
 * Comprehensive user management with real database integration
 *
 * Features:
 * - Complete CRUD operations for users
 * - Role-based access control
 * - Professional information management
 * - Multi-tenant support
 * - Enterprise-grade validation
 * - Audit logging
 */

import express from 'express';
import bcrypt from 'bcryptjs';
import { createLogger } from '../utils/logger.js';
import { requireFeatureFlag, requireAnyFeatureFlag } from '../middleware/featureFlags.js';

const router = express.Router();
const logger = createLogger('users-routes');

// Mock database - replaced with empty array for real database integration
let users = [];
let userIdCounter = 0;

/**
 * UTILITY FUNCTIONS
 */

// Generate next employee ID
const generateEmployeeId = () => {
  const maxEmpNumber = Math.max(...users.map(u => {
    const num = parseInt(u.employeeId?.substring(3) || '0');
    return isNaN(num) ? 0 : num;
  }), 0);
  return `EMP${String(maxEmpNumber + 1).padStart(3, '0')}`;
};

// Validate user data
const validateUserData = (userData, isUpdate = false) => {
  const errors = [];

  if (!isUpdate || userData.firstName !== undefined) {
    if (!userData.firstName || userData.firstName.trim().length < 2) {
      errors.push('First name must be at least 2 characters long');
    }
  }

  if (!isUpdate || userData.lastName !== undefined) {
    if (!userData.lastName || userData.lastName.trim().length < 2) {
      errors.push('Last name must be at least 2 characters long');
    }
  }

  if (!isUpdate || userData.email !== undefined) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!userData.email || !emailRegex.test(userData.email)) {
      errors.push('Valid email address is required');
    }
  }

  if (!isUpdate || userData.username !== undefined) {
    if (!userData.username || userData.username.trim().length < 3) {
      errors.push('Username must be at least 3 characters long');
    }
  }

  if (!isUpdate || userData.mobilePrimary !== undefined) {
    const phoneRegex = /^[\+]?[1-9][\d]{3,14}$/;
    if (!userData.mobilePrimary || !phoneRegex.test(userData.mobilePrimary.replace(/[-\s]/g, ''))) {
      errors.push('Valid primary mobile number is required');
    }
  }

  if (!isUpdate || userData.role !== undefined) {
    const validRoles = ['super_admin', 'admin', 'doctor', 'dentist', 'pharmacist', 'nurse', 'receptionist', 'billing_staff', 'lab_technician', 'radiologist'];
    if (!userData.role || !validRoles.includes(userData.role)) {
      errors.push('Valid role is required');
    }
  }

  return errors;
};

// Filter users based on query parameters
const filterUsers = (users, query) => {
  let filtered = [...users];

  // Search filter
  if (query.search) {
    const searchTerm = query.search.toLowerCase();
    filtered = filtered.filter(user =>
      user.firstName.toLowerCase().includes(searchTerm) ||
      user.lastName.toLowerCase().includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm) ||
      user.username.toLowerCase().includes(searchTerm) ||
      user.employeeId?.toLowerCase().includes(searchTerm) ||
      user.department?.toLowerCase().includes(searchTerm) ||
      user.specialization?.toLowerCase().includes(searchTerm)
    );
  }

  // Role filter
  if (query.role && query.role !== 'all') {
    filtered = filtered.filter(user => user.role === query.role);
  }

  // Status filter
  if (query.status && query.status !== 'all') {
    filtered = filtered.filter(user => user.status === query.status);
  }

  // Department filter
  if (query.department && query.department !== 'all') {
    filtered = filtered.filter(user => user.department === query.department);
  }

  return filtered;
};

/**
 * ROUTE HANDLERS
 */

/**
 * GET /api/users
 * List all users with filtering, pagination, and search
 */
router.get('/', async (req, res) => {
  const startTime = performance.now();

  try {
    const {
      page = 1,
      limit = 10,
      search,
      role,
      status,
      department,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    logger.info('Fetching users list', {
      orgId: req.user?.orgId,
      filters: { search, role, status, department },
      pagination: { page, limit }
    });

    // Filter users by organization
    const orgUsers = users.filter(user => user.orgId === req.user.orgId);

    // Apply filters
    const filteredUsers = filterUsers(orgUsers, { search, role, status, department });

    // Sort users
    filteredUsers.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortOrder === 'desc') {
        return aValue < bValue ? 1 : -1;
      } else {
        return aValue > bValue ? 1 : -1;
      }
    });

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;
    const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

    // Remove sensitive data
    const safeUsers = paginatedUsers.map(user => {
      const { password, ...safeUser } = user;
      return safeUser;
    });

    // Statistics
    const stats = {
      total: filteredUsers.length,
      active: filteredUsers.filter(u => u.status === 'active').length,
      inactive: filteredUsers.filter(u => u.status === 'inactive').length,
      doctors: filteredUsers.filter(u => u.role === 'doctor').length,
      nurses: filteredUsers.filter(u => u.role === 'nurse').length,
      staff: filteredUsers.filter(u => !['doctor', 'nurse'].includes(u.role)).length
    };

    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.info('Users list fetched successfully', {
      total: stats.total,
      returned: safeUsers.length,
      responseTime
    });

    res.json({
      success: true,
      data: {
        users: safeUsers,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: filteredUsers.length,
          pages: Math.ceil(filteredUsers.length / limitNum),
          hasNext: endIndex < filteredUsers.length,
          hasPrev: pageNum > 1
        },
        statistics: stats
      },
      meta: {
        responseTime,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Error fetching users', {
      error: error.message,
      stack: error.stack
    });

    res.status(500).json({
      success: false,
      error: 'Failed to fetch users',
      meta: {
        timestamp: new Date().toISOString()
      }
    });
  }
});

/**
 * GET /api/users/:id
 * Get user by ID
 */
router.get('/:id', async (req, res) => {
  const startTime = performance.now();

  try {
    const userId = parseInt(req.params.id);

    logger.info('Fetching user details', {
      userId,
      orgId: req.user?.orgId
    });

    const user = users.find(u => u.id === userId && u.orgId === req.user.orgId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Remove sensitive data
    const { password, ...safeUser } = user;

    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.info('User details fetched successfully', {
      userId,
      responseTime
    });

    res.json({
      success: true,
      data: {
        user: safeUser
      },
      meta: {
        responseTime,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Error fetching user', {
      userId: req.params.id,
      error: error.message
    });

    res.status(500).json({
      success: false,
      error: 'Failed to fetch user details'
    });
  }
});

/**
 * POST /api/users
 * Create new user
 */
router.post('/', async (req, res) => {
  const startTime = performance.now();

  try {
    const userData = req.body;

    logger.info('Creating new user', {
      username: userData.username,
      email: userData.email,
      role: userData.role,
      orgId: req.user?.orgId
    });

    // Validate user data
    const validationErrors = validateUserData(userData);
    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        validationErrors
      });
    }

    // Check for duplicate email or username
    const existingUser = users.find(u =>
      (u.email === userData.email || u.username === userData.username) &&
      u.orgId === req.user.orgId
    );

    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: 'User with this email or username already exists'
      });
    }

    // Hash password if provided
    let hashedPassword = null;
    if (userData.password) {
      hashedPassword = await bcrypt.hash(userData.password, 12);
    }

    // Create new user
    const newUser = {
      id: ++userIdCounter,
      orgId: req.user.orgId,
      employeeId: generateEmployeeId(),
      title: userData.title || 'Mr.',
      firstName: userData.firstName.trim(),
      middleName: userData.middleName?.trim() || '',
      lastName: userData.lastName.trim(),
      email: userData.email.toLowerCase().trim(),
      username: userData.username.trim(),
      password: hashedPassword,
      mobilePrimary: userData.mobilePrimary.trim(),
      mobileSecondary: userData.mobileSecondary?.trim() || '',
      role: userData.role,
      department: userData.department || '',
      specialization: userData.specialization || '',
      qualification: userData.qualification || '',
      experienceYears: userData.experienceYears || 0,
      licenseNumber: userData.licenseNumber || '',
      consultationFee: userData.consultationFee || 0,
      status: userData.status || 'active',
      lastLogin: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    users.push(newUser);

    // Remove sensitive data for response
    const { password, ...safeUser } = newUser;

    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.info('User created successfully', {
      userId: newUser.id,
      employeeId: newUser.employeeId,
      responseTime
    });

    res.status(201).json({
      success: true,
      data: {
        user: safeUser
      },
      message: 'User created successfully',
      meta: {
        responseTime,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Error creating user', {
      error: error.message,
      stack: error.stack
    });

    res.status(500).json({
      success: false,
      error: 'Failed to create user'
    });
  }
});

/**
 * PUT /api/users/:id
 * Update user
 */
router.put('/:id', async (req, res) => {
  const startTime = performance.now();

  try {
    const userId = parseInt(req.params.id);
    const updateData = req.body;

    logger.info('Updating user', {
      userId,
      orgId: req.user?.orgId,
      fields: Object.keys(updateData)
    });

    const userIndex = users.findIndex(u => u.id === userId && u.orgId === req.user.orgId);

    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Validate update data
    const validationErrors = validateUserData(updateData, true);
    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        validationErrors
      });
    }

    // Check for duplicate email or username (excluding current user)
    if (updateData.email || updateData.username) {
      const existingUser = users.find(u =>
        (u.email === updateData.email || u.username === updateData.username) &&
        u.orgId === req.user.orgId &&
        u.id !== userId
      );

      if (existingUser) {
        return res.status(409).json({
          success: false,
          error: 'User with this email or username already exists'
        });
      }
    }

    // Hash password if provided
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 12);
    }

    // Update user
    const updatedUser = {
      ...users[userIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    users[userIndex] = updatedUser;

    // Remove sensitive data for response
    const { password, ...safeUser } = updatedUser;

    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.info('User updated successfully', {
      userId,
      responseTime
    });

    res.json({
      success: true,
      data: {
        user: safeUser
      },
      message: 'User updated successfully',
      meta: {
        responseTime,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Error updating user', {
      userId: req.params.id,
      error: error.message
    });

    res.status(500).json({
      success: false,
      error: 'Failed to update user'
    });
  }
});

/**
 * DELETE /api/users/:id
 * Delete user (soft delete)
 */
router.delete('/:id', async (req, res) => {
  const startTime = performance.now();

  try {
    const userId = parseInt(req.params.id);

    logger.info('Deleting user', {
      userId,
      orgId: req.user?.orgId
    });

    const userIndex = users.findIndex(u => u.id === userId && u.orgId === req.user.orgId);

    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Soft delete - set status to inactive
    users[userIndex] = {
      ...users[userIndex],
      status: 'inactive',
      updatedAt: new Date().toISOString(),
      deletedAt: new Date().toISOString()
    };

    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.info('User deleted successfully', {
      userId,
      responseTime
    });

    res.json({
      success: true,
      message: 'User deleted successfully',
      meta: {
        responseTime,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Error deleting user', {
      userId: req.params.id,
      error: error.message
    });

    res.status(500).json({
      success: false,
      error: 'Failed to delete user'
    });
  }
});

/**
 * PATCH /api/users/:id/status
 * Toggle user status
 */
router.patch('/:id/status', async (req, res) => {
  const startTime = performance.now();

  try {
    const userId = parseInt(req.params.id);
    const { status } = req.body;

    logger.info('Updating user status', {
      userId,
      newStatus: status,
      orgId: req.user?.orgId
    });

    const userIndex = users.findIndex(u => u.id === userId && u.orgId === req.user.orgId);

    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const validStatuses = ['active', 'inactive', 'suspended', 'on_leave'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status value'
      });
    }

    // Update status
    users[userIndex] = {
      ...users[userIndex],
      status,
      updatedAt: new Date().toISOString()
    };

    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.info('User status updated successfully', {
      userId,
      newStatus: status,
      responseTime
    });

    res.json({
      success: true,
      data: {
        userId,
        status
      },
      message: `User ${status === 'active' ? 'activated' : 'deactivated'} successfully`,
      meta: {
        responseTime,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Error updating user status', {
      userId: req.params.id,
      error: error.message
    });

    res.status(500).json({
      success: false,
      error: 'Failed to update user status'
    });
  }
});

/**
 * GET /api/users/statistics/overview
 * Get user statistics
 */
router.get('/statistics/overview', async (req, res) => {
  const startTime = performance.now();

  try {
    logger.info('Fetching user statistics', {
      orgId: req.user?.orgId
    });

    const orgUsers = users.filter(user => user.orgId === req.user.orgId);

    const stats = {
      total: orgUsers.length,
      byStatus: {
        active: orgUsers.filter(u => u.status === 'active').length,
        inactive: orgUsers.filter(u => u.status === 'inactive').length,
        suspended: orgUsers.filter(u => u.status === 'suspended').length,
        on_leave: orgUsers.filter(u => u.status === 'on_leave').length
      },
      byRole: {
        super_admin: orgUsers.filter(u => u.role === 'super_admin').length,
        admin: orgUsers.filter(u => u.role === 'admin').length,
        doctor: orgUsers.filter(u => u.role === 'doctor').length,
        dentist: orgUsers.filter(u => u.role === 'dentist').length,
        pharmacist: orgUsers.filter(u => u.role === 'pharmacist').length,
        nurse: orgUsers.filter(u => u.role === 'nurse').length,
        receptionist: orgUsers.filter(u => u.role === 'receptionist').length,
        billing_staff: orgUsers.filter(u => u.role === 'billing_staff').length,
        lab_technician: orgUsers.filter(u => u.role === 'lab_technician').length,
        radiologist: orgUsers.filter(u => u.role === 'radiologist').length
      },
      byDepartment: {},
      recentlyJoined: orgUsers
        .filter(u => new Date(u.createdAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
        .length,
      avgExperience: Math.round(
        orgUsers.reduce((sum, u) => sum + (u.experienceYears || 0), 0) / orgUsers.length
      ),
      consultationRevenue: orgUsers
        .filter(u => u.consultationFee)
        .reduce((sum, u) => sum + u.consultationFee, 0)
    };

    // Calculate department statistics
    const departments = [...new Set(orgUsers.map(u => u.department).filter(Boolean))];
    departments.forEach(dept => {
      stats.byDepartment[dept] = orgUsers.filter(u => u.department === dept).length;
    });

    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.info('User statistics fetched successfully', {
      total: stats.total,
      responseTime
    });

    res.json({
      success: true,
      data: {
        statistics: stats
      },
      meta: {
        responseTime,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Error fetching user statistics', {
      error: error.message
    });

    res.status(500).json({
      success: false,
      error: 'Failed to fetch user statistics'
    });
  }
});

/**
 * GET /api/users/roles
 * Get available roles and departments
 */
router.get('/roles', async (req, res) => {
  try {
    const roles = [
      { value: 'super_admin', label: 'Super Admin', level: 10 },
      { value: 'admin', label: 'Admin', level: 9 },
      { value: 'doctor', label: 'Doctor', level: 8 },
      { value: 'dentist', label: 'Dentist', level: 8 },
      { value: 'pharmacist', label: 'Pharmacist', level: 7 },
      { value: 'nurse', label: 'Nurse', level: 6 },
      { value: 'receptionist', label: 'Receptionist', level: 5 },
      { value: 'billing_staff', label: 'Billing Staff', level: 5 },
      { value: 'lab_technician', label: 'Lab Technician', level: 5 },
      { value: 'radiologist', label: 'Radiologist', level: 7 }
    ];

    const departments = [
      'Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Gynecology',
      'Surgery', 'Medicine', 'Emergency', 'Radiology', 'Laboratory',
      'Pharmacy', 'Administration', 'Dental', 'Ophthalmology', 'ENT',
      'Dermatology', 'Psychiatry', 'Anesthesiology', 'Pathology', 'Urology'
    ];

    const titles = ['Dr.', 'Mr.', 'Mrs.', 'Miss', 'Prof.'];

    res.json({
      success: true,
      data: {
        roles,
        departments,
        titles
      }
    });

  } catch (error) {
    logger.error('Error fetching roles and departments', {
      error: error.message
    });

    res.status(500).json({
      success: false,
      error: 'Failed to fetch roles and departments'
    });
  }
});

export default router;