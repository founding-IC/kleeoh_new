#!/usr/bin/env node

/**
 * KLEEOH Enterprise Medical Platform
 * Contact Management Test Server
 *
 * A simplified test server specifically for testing the enterprise-grade
 * contact management system (Phone Directory and Emergency Contacts)
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 5002;

// Basic middleware
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? ['https://kleeoh.com', 'https://www.kleeoh.com']
    : ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Mock authentication middleware - simplified for testing
const mockAuth = (req, res, next) => {
  // For testing, we'll just add a mock user
  req.user = {
    id: 'user-123',
    org_id: 'org-456',
    name: 'Test User',
    role: 'admin'
  };
  next();
};

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'KLEEOH Contact Management Test Server',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Mount the contacts routes
const contactsRouter = require('./src/routes/contacts-cjs.cjs');
app.use('/api/contacts', mockAuth, contactsRouter);

// Mount the patients routes
const patientsRouter = require('./src/routes/patients-cjs.cjs');
app.use('/api/patients', mockAuth, patientsRouter);

// API documentation endpoint
app.get('/api/docs', (req, res) => {
  res.json({
    title: 'KLEEOH Contact Management API',
    version: '1.0.0',
    description: 'Enterprise-grade contact management system',
    endpoints: {
      // Contact Management
      'GET /api/contacts/staff': 'Get staff directory with filtering and pagination',
      'GET /api/contacts/staff/:id': 'Get single staff member by ID',
      'POST /api/contacts/staff': 'Create new staff member',
      'PUT /api/contacts/staff/:id': 'Update staff member',
      'GET /api/contacts/emergency': 'Get emergency contacts with filtering',
      'GET /api/contacts/emergency/priority/:level': 'Get emergency contacts by priority',
      'POST /api/contacts/emergency': 'Create new emergency contact',
      'PUT /api/contacts/emergency/:id': 'Update emergency contact',
      'GET /api/contacts/favorites': 'Get user favorite contacts',
      'POST /api/contacts/favorites': 'Add contact to favorites',

      // Patient Management
      'GET /api/patients': 'Get patient list with advanced filtering and pagination',
      'GET /api/patients/:id': 'Get single patient details by ID or UHID',
      'POST /api/patients': 'Register new patient with comprehensive data',
      'PUT /api/patients/:id': 'Update patient information',
      'GET /api/patients/:id/qr-code': 'Get patient QR code for mobile health records',
      'GET /api/patients/:id/statistics': 'Get patient analytics and statistics',
      'POST /api/patients/search': 'Advanced patient search with multiple filters'
    },
    examples: {
      // Contact Examples
      staff_directory: 'GET /api/contacts/staff?search=john&role=doctor&page=1&limit=10',
      emergency_priority: 'GET /api/contacts/emergency/priority/1',

      // Patient Examples
      patient_search: 'GET /api/patients?search=sharma&blood_group=O+&page=1&limit=10',
      patient_details: 'GET /api/patients/PAT001',
      patient_qr: 'GET /api/patients/1/qr-code',
      advanced_search: 'POST /api/patients/search {"search_term": "diabetes", "filters": {"age_range": {"min": 30, "max": 60}}}'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    requested: req.originalUrl
  });
});

// Start server
app.listen(PORT, () => {
  console.log('\n🚀 KLEEOH CONTACT MANAGEMENT TEST SERVER');
  console.log('=========================================');
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`✅ Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`✅ Health Check: http://localhost:${PORT}/health`);
  console.log(`✅ API Documentation: http://localhost:${PORT}/api/docs`);
  console.log('\n📞 Contact Management API Endpoints:');
  console.log('   GET  /api/contacts/staff');
  console.log('   GET  /api/contacts/staff/:id');
  console.log('   POST /api/contacts/staff');
  console.log('   PUT  /api/contacts/staff/:id');
  console.log('   GET  /api/contacts/emergency');
  console.log('   GET  /api/contacts/emergency/priority/:level');
  console.log('   POST /api/contacts/emergency');
  console.log('   PUT  /api/contacts/emergency/:id');
  console.log('   GET  /api/contacts/favorites');
  console.log('   POST /api/contacts/favorites');

  console.log('\n🏥 Patient Management API Endpoints:');
  console.log('   GET  /api/patients');
  console.log('   GET  /api/patients/:id');
  console.log('   POST /api/patients');
  console.log('   PUT  /api/patients/:id');
  console.log('   GET  /api/patients/:id/qr-code');
  console.log('   GET  /api/patients/:id/statistics');
  console.log('   POST /api/patients/search');
  console.log('\n🧪 Test Commands:');
  console.log('   curl -X GET http://localhost:' + PORT + '/health');
  console.log('   curl -X GET http://localhost:' + PORT + '/api/contacts/staff');
  console.log('   curl -X GET http://localhost:' + PORT + '/api/contacts/emergency');
  console.log('   curl -X GET http://localhost:' + PORT + '/api/patients');
  console.log('   curl -X GET http://localhost:' + PORT + '/api/patients/PAT001');
  console.log('   curl -X GET http://localhost:' + PORT + '/api/patients/1/qr-code');
  console.log('\nReady for contact management testing! 🎉');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n📴 SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n📴 SIGINT received, shutting down gracefully...');
  process.exit(0);
});