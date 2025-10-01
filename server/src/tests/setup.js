import { jest } from '@jest/globals';

// Mock logger to avoid ES module issues with import.meta.url
jest.unstable_mockModule('../utils/logger.js', () => ({
  createLogger: jest.fn(() => ({
    error: jest.fn(),
    warn: jest.fn(),
    info: jest.fn(),
    debug: jest.fn()
  })),
  requestLogger: jest.fn((req, res, next) => next()),
  errorLogger: jest.fn((err, req, res, next) => next())
}));

// Mock other utilities that might use ES module features
jest.unstable_mockModule('../utils/clientAnalytics.js', () => ({
  getClientInfo: jest.fn(() => ({})),
  getLocationFromIP: jest.fn(() => ({})),
  analyzeSecurityRisk: jest.fn(() => ({ risk_level: 'low' }))
}));

jest.unstable_mockModule('../models/index.js', () => ({
  initializeDatabase: jest.fn().mockResolvedValue(true),
  seedDatabase: jest.fn().mockResolvedValue(true),
  healthCheck: jest.fn().mockResolvedValue({ status: 'healthy' }),
  getDatabaseStats: jest.fn().mockReturnValue({})
}));

// Mock environment variables for testing
process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'kleeoh_test';
process.env.DB_USER = 'postgres';
process.env.DB_PASSWORD = 'password';
process.env.DB_HOST = 'localhost';
process.env.DB_PORT = '5432';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.ENCRYPTION_KEY = 'test-encryption-key-32-chars-long!!';

// Mock Sequelize for testing
const mockSequelize = {
  authenticate: jest.fn().mockResolvedValue(true),
  query: jest.fn(),
  sync: jest.fn().mockResolvedValue(true),
  transaction: jest.fn(),
  close: jest.fn(),
  connectionManager: {
    pool: {
      size: 5,
      used: 2,
      available: 3,
      pending: 0,
      max: 10,
      min: 2
    }
  }
};

// Mock models
const mockUser = {
  init: jest.fn(),
  findOne: jest.fn(),
  findAll: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  destroy: jest.fn(),
  belongsTo: jest.fn(),
  hasMany: jest.fn(),
  prototype: {
    validatePassword: jest.fn(),
    generateJWT: jest.fn(),
    logAuthenticationEvent: jest.fn()
  }
};

const mockOrganization = {
  init: jest.fn(),
  findOne: jest.fn(),
  findAll: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  destroy: jest.fn(),
  hasMany: jest.fn(),
  prototype: {
    getSubscriptionDetails: jest.fn(),
    hasFeatureAccess: jest.fn(),
    getUsageAnalytics: jest.fn()
  }
};

const mockPatient = {
  init: jest.fn(),
  findOne: jest.fn(),
  findAll: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  destroy: jest.fn(),
  belongsTo: jest.fn(),
  hasMany: jest.fn()
};

// Global test setup
global.mockSequelize = mockSequelize;
global.mockUser = mockUser;
global.mockOrganization = mockOrganization;
global.mockPatient = mockPatient;

// Mock the database module
jest.unstable_mockModule('../config/database.js', () => ({
  sequelize: mockSequelize,
  testConnection: jest.fn().mockResolvedValue(true),
  healthCheck: jest.fn().mockResolvedValue({ status: 'healthy' }),
  getConnectionStats: jest.fn().mockReturnValue(mockSequelize.connectionManager.pool)
}));

// Mock the models
jest.unstable_mockModule('../models/User.js', () => ({
  default: mockUser
}));

jest.unstable_mockModule('../models/Organization.js', () => ({
  default: mockOrganization
}));

jest.unstable_mockModule('../models/Patient.js', () => ({
  default: mockPatient
}));

// Console setup for tests
console.log('✅ Test environment setup complete');
