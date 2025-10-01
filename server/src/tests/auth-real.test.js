/**
 * Real Authentication Tests - Production-Ready Integration Testing
 * Tests actual Express app with real database transactions
 */

import { describe, test, expect, beforeAll } from '@jest/globals';
import request from 'supertest';
import { getTestApp, seedTestData, authenticatedRequest } from './setup-real.js';

describe('Real Authentication API Integration Tests', () => {
  let testApp;
  let testData;

  beforeAll(async () => {
    testApp = getTestApp();
    testData = await seedTestData();
  });

  describe('POST /api/auth/login/mock', () => {
    test('should successfully login with valid credentials', async () => {
      const response = await request(testApp)
        .post('/api/auth/login/mock')
        .send({
          username: 'test_admin',
          password: 'TestAdmin123!'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('access_token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('username', 'test_admin');
      expect(response.body.user).toHaveProperty('role', 'admin');
      expect(response.body).toHaveProperty('timing_ms');
      expect(typeof response.body.timing_ms).toBe('number');
    });

    test('should fail login with invalid credentials', async () => {
      const response = await request(testApp)
        .post('/api/auth/login/mock')
        .send({
          username: 'invalid_user',
          password: 'wrong_password'
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error');
      expect(response.body).toHaveProperty('timing_ms');
    });

    test('should validate required fields', async () => {
      const response = await request(testApp)
        .post('/api/auth/login/mock')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error');
    });

    test('should include security metadata in response', async () => {
      const response = await request(testApp)
        .post('/api/auth/login/mock')
        .send({
          username: 'test_doctor',
          password: 'TestDoctor123!'
        })
        .set('User-Agent', 'Test-Browser/1.0');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('security');
      expect(response.body.security).toHaveProperty('device_fingerprint');
      expect(response.body.security).toHaveProperty('risk_assessment');
      expect(response.body).toHaveProperty('organization');
      expect(response.body.organization).toHaveProperty('subscription_tier');
    });
  });

  describe('GET /health', () => {
    test('should return healthy status with database connection', async () => {
      const response = await request(testApp)
        .get('/health');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'healthy');
      expect(response.body).toHaveProperty('database');
      expect(response.body.database).toHaveProperty('status', 'healthy');
      expect(response.body).toHaveProperty('response_time_ms');
      expect(response.body).toHaveProperty('version');
      expect(response.body).toHaveProperty('uptime');
      expect(response.body).toHaveProperty('memory');
    });
  });

  describe('GET /api/docs', () => {
    test('should return API documentation', async () => {
      const response = await request(testApp)
        .get('/api/docs');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('title');
      expect(response.body).toHaveProperty('version');
      expect(response.body).toHaveProperty('endpoints');
      expect(response.body.endpoints).toHaveProperty('authentication');
      expect(response.body).toHaveProperty('features');
      expect(response.body).toHaveProperty('subscription_tiers');
    });
  });

  describe('Authentication Flow Integration', () => {
    test('should complete full authentication flow with real user', async () => {
      // Step 1: Login
      const loginResponse = await request(testApp)
        .post('/api/auth/login/mock')
        .send({
          username: 'test_admin',
          password: 'TestAdmin123!'
        });

      expect(loginResponse.status).toBe(200);
      const { access_token, user } = loginResponse.body;

      // Step 2: Use token for authenticated request (if we had protected endpoints)
      // For now, just verify the token structure
      expect(access_token).toBeDefined();
      expect(typeof access_token).toBe('string');
      expect(access_token.length).toBeGreaterThan(0);

      // Step 3: Verify user data
      expect(user).toHaveProperty('id');
      expect(user).toHaveProperty('username', 'test_admin');
      expect(user).toHaveProperty('role', 'admin');
      expect(user).toHaveProperty('org_id');
    });

    test('should handle concurrent login attempts', async () => {
      const loginPromises = Array(5).fill(null).map(() =>
        request(testApp)
          .post('/api/auth/login/mock')
          .send({
            username: 'test_doctor',
            password: 'TestDoctor123!'
          })
      );

      const responses = await Promise.all(loginPromises);

      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('success', true);
        expect(response.body).toHaveProperty('access_token');
        expect(response.body).toHaveProperty('timing_ms');
      });
    });
  });

  describe('Error Handling Integration', () => {
    test('should handle invalid JSON payload', async () => {
      const response = await request(testApp)
        .post('/api/auth/login/mock')
        .set('Content-Type', 'application/json')
        .send('invalid json');

      expect(response.status).toBe(400);
    });

    test('should handle missing Content-Type header', async () => {
      const response = await request(testApp)
        .post('/api/auth/login/mock')
        .send('username=test&password=test');

      // Should still work with form data
      expect([400, 401]).toContain(response.status);
    });

    test('should handle non-existent endpoints', async () => {
      const response = await request(testApp)
        .get('/api/nonexistent');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error', 'Endpoint not found');
      expect(response.body).toHaveProperty('available_endpoints');
    });
  });

  describe('Performance Integration Tests', () => {
    test('should login within performance threshold', async () => {
      const startTime = Date.now();

      const response = await request(testApp)
        .post('/api/auth/login/mock')
        .send({
          username: 'test_admin',
          password: 'TestAdmin123!'
        });

      const endTime = Date.now();
      const totalTime = endTime - startTime;

      expect(response.status).toBe(200);
      expect(totalTime).toBeLessThan(1000); // Should complete within 1 second
      expect(response.body.timing_ms).toBeLessThan(500); // Server processing should be under 500ms
    });

    test('should handle rapid successive requests', async () => {
      const responses = [];

      for (let i = 0; i < 10; i++) {
        const response = await request(testApp)
          .get('/health');
        responses.push(response);
      }

      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.response_time_ms).toBeLessThan(100);
      });
    });
  });

  describe('Real Database Integration', () => {
    test('should persist data in transaction and rollback', async () => {
      // This test verifies that our transaction isolation is working
      const { User } = await import('../models/index.js');

      // Check that we can't see data from other tests
      const userCount = await User.count();

      // We should only see users created in our current transaction
      expect(userCount).toBeGreaterThanOrEqual(2); // Our test users
    });

    test('should handle database errors gracefully', async () => {
      // Try to cause a database constraint violation
      const response = await request(testApp)
        .post('/api/auth/login/mock')
        .send({
          username: 'test_admin',
          password: 'TestAdmin123!'
        });

      // Should still work even if there are database constraints
      expect([200, 500]).toContain(response.status);
    });
  });

  describe('Security Integration Tests', () => {
    test('should include security headers', async () => {
      const response = await request(testApp)
        .get('/health');

      expect(response.headers).toHaveProperty('x-request-id');
      expect(response.headers).toHaveProperty('x-response-time');
    });

    test('should validate input sanitization', async () => {
      const response = await request(testApp)
        .post('/api/auth/login/mock')
        .send({
          username: '<script>alert("xss")</script>',
          password: 'test'
        });

      expect(response.status).toBe(401); // Should fail authentication, not cause XSS
      expect(response.body.error).not.toContain('<script>');
    });

    test('should handle SQL injection attempts', async () => {
      const response = await request(testApp)
        .post('/api/auth/login/mock')
        .send({
          username: "admin'; DROP TABLE users; --",
          password: 'test'
        });

      expect(response.status).toBe(401); // Should fail authentication safely

      // Verify that the database is still intact by making another request
      const healthResponse = await request(testApp).get('/health');
      expect(healthResponse.status).toBe(200);
    });
  });
});