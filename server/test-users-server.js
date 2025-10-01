/**
 * KLEEOH USER MANAGEMENT TEST SERVER
 * Simple test server for user management API without database dependency
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

const app = express();
const PORT = process.env.PORT || 4001;

// Basic middleware
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));
app.use(express.json());

// Mock users data - replaced with empty array for real test data
const users = [];
let userIdCounter = 0;

// Utility functions
const generateEmployeeId = () => {
  const maxEmpNumber = Math.max(...users.map(u => {
    const num = parseInt(u.employeeId?.substring(3) || '0');
    return isNaN(num) ? 0 : num;
  }), 0);
  return `EMP${String(maxEmpNumber + 1).padStart(3, '0')}`;
};

const filterUsers = (users, query) => {
  let filtered = [...users];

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

  if (query.role && query.role !== 'all') {
    filtered = filtered.filter(user => user.role === query.role);
  }

  if (query.status && query.status !== 'all') {
    filtered = filtered.filter(user => user.status === query.status);
  }

  if (query.department && query.department !== 'all') {
    filtered = filtered.filter(user => user.department === query.department);
  }

  return filtered;
};

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    message: 'KLEEOH User Management API',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API docs
app.get('/api/docs', (req, res) => {
  res.json({
    title: 'KLEEOH User Management API',
    version: '1.0.0',
    endpoints: {
      'GET /api/users': 'List all users with filtering and pagination',
      'GET /api/users/:id': 'Get user by ID',
      'POST /api/users': 'Create new user',
      'PUT /api/users/:id': 'Update user',
      'DELETE /api/users/:id': 'Delete user',
      'PATCH /api/users/:id/status': 'Toggle user status',
      'GET /api/users/statistics/overview': 'Get user statistics',
      'GET /api/users/roles': 'Get available roles and departments'
    }
  });
});

// Simple auth middleware for protected routes
const mockAuth = (req, res, next) => {
  req.user = { orgId: 1, id: 1, role: 'admin' };
  next();
};

// GET /api/users - List users with filtering and pagination
app.get('/api/users', mockAuth, (req, res) => {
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

  const orgUsers = users.filter(user => user.orgId === req.user.orgId);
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

  // Statistics
  const stats = {
    total: filteredUsers.length,
    active: filteredUsers.filter(u => u.status === 'active').length,
    inactive: filteredUsers.filter(u => u.status === 'inactive').length,
    doctors: filteredUsers.filter(u => u.role === 'doctor').length,
    nurses: filteredUsers.filter(u => u.role === 'nurse').length,
    staff: filteredUsers.filter(u => !['doctor', 'nurse'].includes(u.role)).length
  };

  res.json({
    success: true,
    data: {
      users: paginatedUsers,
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
      timestamp: new Date().toISOString()
    }
  });
});

// GET /api/users/:id - Get user by ID
app.get('/api/users/:id', mockAuth, (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId && u.orgId === req.user.orgId);

  if (!user) {
    return res.status(404).json({
      success: false,
      error: 'User not found'
    });
  }

  res.json({
    success: true,
    data: { user },
    meta: { timestamp: new Date().toISOString() }
  });
});

// POST /api/users - Create new user
app.post('/api/users', mockAuth, (req, res) => {
  const userData = req.body;

  // Basic validation
  if (!userData.firstName || !userData.lastName || !userData.email || !userData.username) {
    return res.status(400).json({
      success: false,
      error: 'Required fields missing',
      validationErrors: ['First name, last name, email, and username are required']
    });
  }

  // Check for duplicates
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
    mobilePrimary: userData.mobilePrimary?.trim() || '',
    mobileSecondary: userData.mobileSecondary?.trim() || '',
    role: userData.role || 'staff',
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

  res.status(201).json({
    success: true,
    data: { user: newUser },
    message: 'User created successfully',
    meta: { timestamp: new Date().toISOString() }
  });
});

// PUT /api/users/:id - Update user
app.put('/api/users/:id', mockAuth, (req, res) => {
  const userId = parseInt(req.params.id);
  const updateData = req.body;

  const userIndex = users.findIndex(u => u.id === userId && u.orgId === req.user.orgId);

  if (userIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'User not found'
    });
  }

  // Check for duplicates (excluding current user)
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

  // Update user
  const updatedUser = {
    ...users[userIndex],
    ...updateData,
    updatedAt: new Date().toISOString()
  };

  users[userIndex] = updatedUser;

  res.json({
    success: true,
    data: { user: updatedUser },
    message: 'User updated successfully',
    meta: { timestamp: new Date().toISOString() }
  });
});

// DELETE /api/users/:id - Delete user (soft delete)
app.delete('/api/users/:id', mockAuth, (req, res) => {
  const userId = parseInt(req.params.id);

  const userIndex = users.findIndex(u => u.id === userId && u.orgId === req.user.orgId);

  if (userIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'User not found'
    });
  }

  // Soft delete
  users[userIndex] = {
    ...users[userIndex],
    status: 'inactive',
    updatedAt: new Date().toISOString(),
    deletedAt: new Date().toISOString()
  };

  res.json({
    success: true,
    message: 'User deleted successfully',
    meta: { timestamp: new Date().toISOString() }
  });
});

// PATCH /api/users/:id/status - Toggle user status
app.patch('/api/users/:id/status', mockAuth, (req, res) => {
  const userId = parseInt(req.params.id);
  const { status } = req.body;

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

  users[userIndex] = {
    ...users[userIndex],
    status,
    updatedAt: new Date().toISOString()
  };

  res.json({
    success: true,
    data: { userId, status },
    message: `User ${status === 'active' ? 'activated' : 'deactivated'} successfully`,
    meta: { timestamp: new Date().toISOString() }
  });
});

// GET /api/users/statistics/overview - Get statistics
app.get('/api/users/statistics/overview', mockAuth, (req, res) => {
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
    avgExperience: Math.round(
      orgUsers.reduce((sum, u) => sum + (u.experienceYears || 0), 0) / orgUsers.length
    ),
    consultationRevenue: orgUsers
      .filter(u => u.consultationFee)
      .reduce((sum, u) => sum + u.consultationFee, 0)
  };

  res.json({
    success: true,
    data: { statistics: stats },
    meta: { timestamp: new Date().toISOString() }
  });
});

// GET /api/users/roles - Get roles and departments
app.get('/api/users/roles', (req, res) => {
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
    'Pharmacy', 'Administration', 'Dental', 'Ophthalmology', 'ENT'
  ];

  const titles = ['Dr.', 'Mr.', 'Mrs.', 'Miss', 'Prof.'];

  res.json({
    success: true,
    data: { roles, departments, titles }
  });
});

// Mock patients data
const patients = [];
let patientIdCounter = 0;

// Generate UHID
const generateUHID = () => {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const counter = String(patientIdCounter + 1).padStart(4, '0');
  return `UHID${year}${month}${counter}`;
};

// POST /api/patients - Create new patient
app.post('/api/patients', mockAuth, (req, res) => {
  const patientData = req.body;

  // Basic validation
  if (!patientData.firstName || !patientData.lastName || !patientData.dateOfBirth) {
    return res.status(400).json({
      success: false,
      error: 'Required fields missing',
      validationErrors: ['First name, last name, and date of birth are required']
    });
  }

  // Create new patient
  const newPatient = {
    id: ++patientIdCounter,
    orgId: req.user.orgId,
    uhid: generateUHID(),
    patientType: 'NEW',
    title: patientData.title || 'Mr.',
    firstName: patientData.firstName.trim(),
    middleName: patientData.middleName?.trim() || '',
    lastName: patientData.lastName.trim(),
    dateOfBirth: patientData.dateOfBirth,
    age: patientData.age || 0,
    gender: patientData.gender || 'Male',
    bloodGroup: patientData.bloodGroup || 'Unknown',
    height: patientData.height || null,
    weight: patientData.weight || null,
    mobile: patientData.mobile || '',
    email: patientData.email || '',
    address: patientData.address || {},
    emergencyContact: patientData.emergencyContact || {},
    maritalStatus: patientData.maritalStatus || 'Single',
    occupation: patientData.occupation || '',
    identificationType: patientData.identificationType || '',
    identificationNumber: patientData.identificationNumber || '',
    allergies: patientData.allergies || 'None',
    chronicConditions: patientData.chronicConditions || 'None',
    status: patientData.status || 'Active',
    registrationDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  patients.push(newPatient);

  res.status(201).json({
    success: true,
    data: { patient: newPatient },
    message: 'Patient created successfully',
    meta: { timestamp: new Date().toISOString() }
  });
});

// GET /api/patients - List patients
app.get('/api/patients', mockAuth, (req, res) => {
  const {
    page = 1,
    limit = 10,
    search
  } = req.query;

  let filteredPatients = patients.filter(p => p.orgId === req.user.orgId);

  if (search) {
    const searchTerm = search.toLowerCase();
    filteredPatients = filteredPatients.filter(p =>
      p.firstName.toLowerCase().includes(searchTerm) ||
      p.lastName.toLowerCase().includes(searchTerm) ||
      p.uhid.toLowerCase().includes(searchTerm) ||
      p.mobile.includes(searchTerm)
    );
  }

  // Pagination
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  const paginatedPatients = filteredPatients.slice(startIndex, endIndex);

  res.json({
    success: true,
    data: {
      patients: paginatedPatients,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: filteredPatients.length,
        pages: Math.ceil(filteredPatients.length / limitNum)
      }
    },
    meta: { timestamp: new Date().toISOString() }
  });
});

// GET /api/patients/:id - Get patient by ID
app.get('/api/patients/:id', mockAuth, (req, res) => {
  const patientId = parseInt(req.params.id);
  const patient = patients.find(p => p.id === patientId && p.orgId === req.user.orgId);

  if (!patient) {
    return res.status(404).json({
      success: false,
      error: 'Patient not found'
    });
  }

  res.json({
    success: true,
    data: { patient },
    meta: { timestamp: new Date().toISOString() }
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    requested: req.originalUrl
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 KLEEOH USER MANAGEMENT TEST SERVER`);
  console.log(`=========================================`);
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`✅ Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`✅ Health Check: http://localhost:${PORT}/health`);
  console.log(`✅ API Documentation: http://localhost:${PORT}/api/docs`);
  console.log(``);
  console.log(`👥 User Management API Endpoints:`);
  console.log(`   GET  /api/users`);
  console.log(`   GET  /api/users/:id`);
  console.log(`   POST /api/users`);
  console.log(`   PUT  /api/users/:id`);
  console.log(`   DELETE /api/users/:id`);
  console.log(`   PATCH /api/users/:id/status`);
  console.log(`   GET  /api/users/statistics/overview`);
  console.log(`   GET  /api/users/roles`);
  console.log(``);
  console.log(`🧪 Test Commands:`);
  console.log(`   curl -X GET http://localhost:${PORT}/health`);
  console.log(`   curl -X GET http://localhost:${PORT}/api/users`);
  console.log(`   curl -X GET http://localhost:${PORT}/api/users/1`);
  console.log(`   curl -X GET http://localhost:${PORT}/api/users/statistics/overview`);
  console.log(``);
  console.log(`Ready for user management testing! 🎉`);
});