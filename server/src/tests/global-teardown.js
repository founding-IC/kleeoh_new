/**
 * Global Test Teardown - Real App Testing
 * Runs once after all tests
 */

import { createLogger } from '../utils/logger.js';

const logger = createLogger('global-test-teardown');

export default async function globalTeardown() {
  try {
    logger.info('🧹 Starting global test teardown...');

    // Clean up any global resources
    // Note: Individual test transactions are cleaned up in setup-real.js

    logger.info('✅ Global test teardown completed');
  } catch (error) {
    logger.error('❌ Global test teardown failed:', error);
    // Don't throw here to avoid masking test failures
  }
}