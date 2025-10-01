/**
 * Real App Testing Setup - Production-Ready Test Environment
 * Uses actual Express app with real database transactions for integration testing
 */

import { beforeAll, afterAll, beforeEach, afterEach } from '@jest/globals';
import { sequelize } from '../models/index.js';
import app from '../app.js';
import request from 'supertest';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('test-setup-real');

// Global test state
let testTransaction;
let testApp;

/**
 * Setup real app testing environment
 */
beforeAll(async () => {
  try {
    logger.info('Setting up real app testing environment...');

    // Set test environment
    process.env.NODE_ENV = 'test';
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;

    // Initialize test app (real Express app)
    testApp = app;

    // Initialize database connection
    await sequelize.authenticate();
    logger.info('✅ Database connection established for testing');

    // Sync database models (create tables if needed)
    await sequelize.sync({ force: false, alter: true });
    logger.info('✅ Database models synchronized for testing');

    logger.info('✅ Real app testing environment ready');
  } catch (error) {
    logger.error('❌ Failed to setup real app testing environment:', error);
    throw error;
  }
}, 30000);

/**
 * Setup transaction isolation for each test
 */
beforeEach(async () => {
  try {
    // Start a new transaction for test isolation
    testTransaction = await sequelize.transaction();

    // Monkey patch all models to use the test transaction
    const models = sequelize.models;
    Object.keys(models).forEach(modelName => {
      const model = models[modelName];
      const originalMethods = {};

      // Store original methods
      ['create', 'findAll', 'findOne', 'findByPk', 'update', 'destroy', 'bulkCreate'].forEach(method => {
        if (model[method]) {
          originalMethods[method] = model[method];
          model[method] = (...args) => {
            // Add transaction to options if not present
            const lastArg = args[args.length - 1];
            if (lastArg && typeof lastArg === 'object' && !Array.isArray(lastArg)) {
              lastArg.transaction = lastArg.transaction || testTransaction;
            } else {
              args.push({ transaction: testTransaction });
            }
            return originalMethods[method].apply(model, args);
          };
        }
      });

      // Store original methods for cleanup
      model._originalMethods = originalMethods;
    });

    logger.debug('✅ Test transaction started with model isolation');
  } catch (error) {
    logger.error('❌ Failed to setup test transaction:', error);
    throw error;
  }
});

/**
 * Cleanup after each test
 */
afterEach(async () => {
  try {
    // Restore original model methods
    const models = sequelize.models;
    Object.keys(models).forEach(modelName => {
      const model = models[modelName];
      if (model._originalMethods) {
        Object.keys(model._originalMethods).forEach(method => {
          model[method] = model._originalMethods[method];
        });
        delete model._originalMethods;
      }
    });

    // Rollback transaction to undo all test changes
    if (testTransaction && !testTransaction.finished) {
      await testTransaction.rollback();
      logger.debug('✅ Test transaction rolled back');
    }
    testTransaction = null;
  } catch (error) {
    logger.error('❌ Failed to cleanup test transaction:', error);
    // Don't throw here to avoid masking the original test failure
  }
});

/**
 * Cleanup testing environment
 */
afterAll(async () => {
  try {
    logger.info('Cleaning up real app testing environment...');

    // Close database connection
    if (sequelize) {
      await sequelize.close();
      logger.info('✅ Database connection closed');
    }

    logger.info('✅ Real app testing environment cleaned up');
  } catch (error) {
    logger.error('❌ Failed to cleanup testing environment:', error);
    // Don't throw here to avoid test suite failures
  }
});

/**
 * Helper function to get the test app
 */
export const getTestApp = () => {
  if (!testApp) {
    throw new Error('Test app not initialized. Make sure setup is complete.');
  }
  return testApp;
};

/**
 * Helper function to get current test transaction
 */
export const getTestTransaction = () => {
  return testTransaction;
};

/**
 * Helper function to create test data within transaction
 */
export const createTestData = async (model, data) => {
  if (!testTransaction) {
    throw new Error('Test transaction not available. Call this from within a test.');
  }

  return await model.create(data, { transaction: testTransaction });
};

/**
 * Helper function to make authenticated requests
 */
export const authenticatedRequest = async (method, endpoint, userData = {}, requestData = {}) => {
  const app = getTestApp();

  // First, create a test user if userData provided
  let authToken;
  if (userData.username && userData.password) {
    // Create user in test transaction
    const { User, Organization } = sequelize.models;

    // Create test organization if not exists
    let testOrg = await Organization.findOne({
      where: { org_code: userData.org_code || 'TEST001' },
      transaction: testTransaction
    });

    if (!testOrg) {
      testOrg = await Organization.create({
        org_code: userData.org_code || 'TEST001',
        org_name: userData.org_name || 'Test Organization',
        org_type: userData.org_type || 'clinic',
        subscription_tier: userData.subscription_tier || 'professional',
        subscription_status: 'active',
        phone: '+91-98765-99999',
        email: 'test@example.com',
        city: 'Test City',
        state: 'Test State',
        country: 'India'
      }, { transaction: testTransaction });
    }

    // Create test user
    const testUser = await User.create({
      org_id: testOrg.id,
      username: userData.username,
      email: userData.email || `${userData.username}@test.com`,
      password_hash: userData.password,
      title: userData.title || 'Dr.',
      first_name: userData.first_name || 'Test',
      last_name: userData.last_name || 'User',
      mobile_primary: userData.mobile_primary || '+91-98765-99999',
      role: userData.role || 'doctor',
      status: 'active'
    }, { transaction: testTransaction });

    // Mock login to get token (since we're testing with real app)
    const loginResponse = await request(app)
      .post('/api/auth/login/mock')
      .send({
        username: userData.username,
        password: userData.password
      });

    if (loginResponse.status === 200) {
      authToken = loginResponse.body.access_token;
    }
  }

  // Make the actual request
  let req = request(app)[method.toLowerCase()](endpoint);

  if (authToken) {
    req = req.set('Authorization', `Bearer ${authToken}`);
  }

  if (requestData && Object.keys(requestData).length > 0) {
    if (method.toUpperCase() === 'GET') {
      req = req.query(requestData);
    } else {
      req = req.send(requestData);
    }
  }

  return req;
};

/**
 * Helper function to seed test data
 */
export const seedTestData = async () => {
  const { User, Organization } = sequelize.models;

  // Create test organization
  const testOrg = await Organization.create({
    org_code: 'TESTORG',
    org_name: 'Test Medical Center',
    org_type: 'hospital',
    subscription_tier: 'enterprise',
    subscription_status: 'active',
    enabled_modules: ['hms', 'dental', 'pharmacy'],
    analytics_enabled: true,
    ai_enabled: true,
    phone: '+91-98765-11111',
    email: 'test@testmedical.com',
    city: 'Test City',
    state: 'Test State',
    country: 'India'
  }, { transaction: testTransaction });

  // Create test users
  const testUsers = await Promise.all([
    User.create({
      org_id: testOrg.id,
      username: 'test_admin',
      email: 'admin@testmedical.com',
      password_hash: 'TestAdmin123!',
      title: 'Dr.',
      first_name: 'Test',
      last_name: 'Admin',
      mobile_primary: '+91-98765-11111',
      role: 'admin',
      status: 'active'
    }, { transaction: testTransaction }),

    User.create({
      org_id: testOrg.id,
      username: 'test_doctor',
      email: 'doctor@testmedical.com',
      password_hash: 'TestDoctor123!',
      title: 'Dr.',
      first_name: 'Test',
      last_name: 'Doctor',
      mobile_primary: '+91-98765-11112',
      role: 'doctor',
      status: 'active'
    }, { transaction: testTransaction })
  ]);

  return {
    organization: testOrg,
    users: testUsers
  };
};

// Export for use in test files
export default {
  getTestApp,
  getTestTransaction,
  createTestData,
  authenticatedRequest,
  seedTestData
};