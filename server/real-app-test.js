/**
 * Quick Real App Test - Production Validation
 * Tests the actual Express app with real database operations
 */

import request from 'supertest';
import app from './src/app.js';
import { sequelize } from './src/models/index.js';

console.log('🚀 Starting Real App Production Test...');

let passed = 0;
let failed = 0;

async function test(name, testFn) {
  try {
    await testFn();
    console.log(`✅ ${name}: PASSED`);
    passed++;
  } catch (error) {
    console.log(`❌ ${name}: FAILED - ${error.message}`);
    failed++;
  }
}

async function runTests() {
  try {
    // Test 1: Health Check
    await test('Health Check', async () => {
      const response = await request(app).get('/health');
      if (response.status !== 200) throw new Error(`Status: ${response.status}`);
      if (response.body.status !== 'healthy') throw new Error('Not healthy');
    });

    // Test 2: API Documentation
    await test('API Documentation', async () => {
      const response = await request(app).get('/api/docs');
      if (response.status !== 200) throw new Error(`Status: ${response.status}`);
      if (!response.body.title) throw new Error('Missing title');
    });

    // Test 3: Mock Authentication Success
    await test('Mock Auth Success', async () => {
      const response = await request(app)
        .post('/api/auth/login/mock')
        .send({ username: 'super_admin', password: 'SuperAdmin123!' });
      if (response.status !== 200) throw new Error(`Status: ${response.status}`);
      if (!response.body.access_token) throw new Error('Missing token');
    });

    // Test 4: Mock Authentication Failure
    await test('Mock Auth Failure', async () => {
      const response = await request(app)
        .post('/api/auth/login/mock')
        .send({ username: 'invalid', password: 'wrong' });
      if (response.status !== 401) throw new Error(`Expected 401, got ${response.status}`);
    });

    // Test 5: 404 Handling
    await test('404 Handling', async () => {
      const response = await request(app).get('/api/nonexistent');
      if (response.status !== 404) throw new Error(`Expected 404, got ${response.status}`);
      if (!response.body.error) throw new Error('Missing error message');
    });

    // Test 6: Database Connection
    await test('Database Connection', async () => {
      await sequelize.authenticate();
    });

    console.log('\n🎯 Real App Test Results:');
    console.log(`✅ Passed: ${passed}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`📊 Total: ${passed + failed}`);

    if (failed === 0) {
      console.log('🎉 All real app tests passed! Production ready.');
    } else {
      console.log('⚠️  Some tests failed. Review issues above.');
    }

    // Cleanup
    await sequelize.close();

    return failed === 0;

  } catch (error) {
    console.error('❌ Test setup failed:', error.message);

    if (sequelize) {
      try { await sequelize.close(); } catch (e) {}
    }

    return false;
  }
}

// Run the tests
runTests().then(success => {
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('❌ Test execution failed:', error.message);
  process.exit(1);
});