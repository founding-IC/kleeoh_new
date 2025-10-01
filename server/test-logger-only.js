#!/usr/bin/env node

/**
 * LOGGER ONLY TEST - Test just the logger functionality
 */

console.log('🔍 Testing logger only...\n');

try {
    console.log('1. Testing logger import...');
    const logger = await import('./src/utils/logger.js');
    console.log('✅ Logger imported successfully');
    console.log('   - Default export type:', typeof logger.default);
    console.log('   - Has error method:', typeof logger.default?.error);
    console.log('   - Has info method:', typeof logger.default?.info);

    // Test the logger
    console.log('\n2. Testing logger functionality...');
    logger.default.info('Test info message', { test: true });
    logger.default.error('Test error message', { test: true });
    console.log('✅ Logger functionality working');

} catch (error) {
    console.error('❌ Logger test failed:', error.message);
    console.error('Stack:', error.stack);
}

console.log('\n🎯 Logger testing completed!');