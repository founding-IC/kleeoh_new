/**
 * Global Test Setup - Real App Testing
 * Runs once before all tests
 */

import { createLogger } from '../utils/logger.js';

const logger = createLogger('global-test-setup');

export default async function globalSetup() {
  try {
    logger.info('🚀 Starting global test setup for real app testing...');

    // Set test environment variables
    process.env.NODE_ENV = 'test';
    process.env.LOG_LEVEL = 'error'; // Reduce log noise during testing

    // Set test database URL if not already set
    if (!process.env.TEST_DATABASE_URL) {
      process.env.TEST_DATABASE_URL = process.env.DATABASE_URL;
    }

    logger.info('✅ Global test setup completed');
  } catch (error) {
    logger.error('❌ Global test setup failed:', error);
    throw error;
  }
}