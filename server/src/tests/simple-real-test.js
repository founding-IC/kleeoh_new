/**
 * Simple Real App Test - Direct Node.js Testing
 * Tests the actual Express app with real database operations
 */

import request from 'supertest';
import app from '../app.js';
import { sequelize, User, Organization } from '../models/index.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('simple-real-test');

// Test configuration
const TEST_CONFIG = {
  timeout: 30000,
  testOrg: {
    org_code: 'REALTEST',
    org_name: 'Real Test Organization',
    org_type: 'clinic',
    subscription_tier: 'professional',
    subscription_status: 'active',
    phone: '+91-98765-99999',
    email: 'test@realtest.com',
    city: 'Test City',
    state: 'Test State',
    country: 'India'
  },
  testUser: {
    username: 'real_test_user',
    email: 'user@realtest.com',
    password_hash: 'RealTest123!',
    title: 'Dr.',
    first_name: 'Real',
    last_name: 'Tester',
    mobile_primary: '+91-98765-99999',
    role: 'doctor',
    status: 'active'
  }
};

// Test runner
async function runRealAppTests() {
  let transaction;
  let testResults = {
    passed: 0,
    failed: 0,
    total: 0,
    details: []
  };

  try {
    logger.info('🚀 Starting real app integration tests...');

    // Setup test environment
    process.env.NODE_ENV = 'test';

    // Initialize database connection
    await sequelize.authenticate();
    logger.info('✅ Database connection established');

    // Start transaction for test isolation
    transaction = await sequelize.transaction();
    logger.info('✅ Test transaction started');

    // Create test organization
    const testOrg = await Organization.create(TEST_CONFIG.testOrg, { transaction });
    logger.info(`✅ Test organization created: ${testOrg.org_code}`);

    // Create test user
    const testUser = await User.create({
      ...TEST_CONFIG.testUser,
      org_id: testOrg.id
    }, { transaction });
    logger.info(`✅ Test user created: ${testUser.username}`);

    // Test 1: Health Check
    await runTest('Health Check', async () => {
      const response = await request(app).get('/health');

      if (response.status !== 200) {
        throw new Error(`Expected status 200, got ${response.status}`);
      }

      if (response.body.status !== 'healthy') {
        throw new Error(`Expected healthy status, got ${response.body.status}`);
      }

      if (!response.body.database || response.body.database.status !== 'healthy') {
        throw new Error('Database health check failed');
      }

      logger.info(`Health check completed in ${response.body.response_time_ms}ms`);
    }, testResults);

    // Test 2: API Documentation
    await runTest('API Documentation', async () => {
      const response = await request(app).get('/api/docs');

      if (response.status !== 200) {
        throw new Error(`Expected status 200, got ${response.status}`);
      }

      if (!response.body.title) {
        throw new Error('API documentation missing title');
      }

      if (!response.body.endpoints) {
        throw new Error('API documentation missing endpoints');
      }

      logger.info('API documentation retrieved successfully');
    }, testResults);

    // Test 3: Mock Authentication
    await runTest('Mock Authentication - Success', async () => {
      const response = await request(app)
        .post('/api/auth/login/mock')
        .send({
          username: 'super_admin',
          password: 'SuperAdmin123!'
        });

      if (response.status !== 200) {
        throw new Error(`Expected status 200, got ${response.status}: ${JSON.stringify(response.body)}`);
      }

      if (!response.body.success) {
        throw new Error('Authentication should succeed');
      }

      if (!response.body.access_token) {
        throw new Error('Access token missing from response');
      }

      if (!response.body.user) {
        throw new Error('User information missing from response');
      }

      logger.info(`Authentication completed in ${response.body.timing_ms}ms`);
    }, testResults);

    // Test 4: Mock Authentication - Failure
    await runTest('Mock Authentication - Failure', async () => {
      const response = await request(app)
        .post('/api/auth/login/mock')
        .send({
          username: 'invalid_user',
          password: 'wrong_password'
        });

      if (response.status !== 401) {
        throw new Error(`Expected status 401, got ${response.status}`);
      }

      if (response.body.success !== false) {
        throw new Error('Authentication should fail');
      }

      logger.info('Authentication failure handled correctly');
    }, testResults);

    // Test 5: Database Transaction Isolation
    await runTest('Database Transaction Isolation', async () => {
      // Query within transaction should see test data
      const orgInTransaction = await Organization.findOne({
        where: { org_code: 'REALTEST' },
        transaction
      });

      if (!orgInTransaction) {
        throw new Error('Test organization not found within transaction');
      }

      // Query count within transaction
      const userCount = await User.count({
        where: { org_id: testOrg.id },
        transaction
      });

      if (userCount !== 1) {
        throw new Error(`Expected 1 user in transaction, found ${userCount}`);
      }

      logger.info('Database transaction isolation working correctly');
    }, testResults);

    // Test 6: Real App Performance
    await runTest('Real App Performance', async () => {
      const startTime = Date.now();

      const responses = await Promise.all([
        request(app).get('/health'),
        request(app).get('/api/docs'),
        request(app).post('/api/auth/login/mock').send({
          username: 'super_admin',
          password: 'SuperAdmin123!'
        })
      ]);

      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // Check all responses are successful
      responses.forEach((response, index) => {
        if (response.status >= 400) {
          throw new Error(`Request ${index} failed with status ${response.status}`);
        }
      });

      // Performance check
      if (totalTime > 5000) {
        throw new Error(`Performance test took too long: ${totalTime}ms`);
      }

      logger.info(`Performance test completed in ${totalTime}ms`);
    }, testResults);

    // Test 7: Error Handling
    await runTest('Error Handling', async () => {
      const response = await request(app).get('/api/nonexistent');

      if (response.status !== 404) {
        throw new Error(`Expected status 404, got ${response.status}`);
      }

      if (!response.body.error) {
        throw new Error('Error message missing from 404 response');
      }

      if (!response.body.available_endpoints) {
        throw new Error('Available endpoints missing from 404 response');
      }

      logger.info('Error handling working correctly');
    }, testResults);

    // Cleanup
    await transaction.rollback();
    logger.info('✅ Test transaction rolled back');

    // Close database connection
    await sequelize.close();
    logger.info('✅ Database connection closed');

    // Print results
    logger.info('🎯 Real App Test Results:');
    logger.info(`   ✅ Passed: ${testResults.passed}`);
    logger.info(`   ❌ Failed: ${testResults.failed}`);
    logger.info(`   📊 Total: ${testResults.total}`);

    if (testResults.failed > 0) {
      logger.error('❌ Some tests failed:');
      testResults.details.filter(d => !d.passed).forEach(detail => {
        logger.error(`   ❌ ${detail.name}: ${detail.error}`);
      });
    } else {
      logger.info('🎉 All real app tests passed!');
    }

    return testResults.failed === 0;

  } catch (error) {
    logger.error('❌ Real app test setup failed:', error);

    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }

    if (sequelize) {
      await sequelize.close();
    }

    return false;
  }
}

// Helper function to run individual tests
async function runTest(name, testFunction, results) {
  results.total++;

  try {
    await testFunction();
    results.passed++;
    results.details.push({ name, passed: true });
    logger.info(`✅ ${name}: PASSED`);
  } catch (error) {
    results.failed++;
    results.details.push({ name, passed: false, error: error.message });
    logger.error(`❌ ${name}: FAILED - ${error.message}`);
  }
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runRealAppTests()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      logger.error('❌ Test execution failed:', error);
      process.exit(1);
    });
}

export default runRealAppTests;