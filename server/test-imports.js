#!/usr/bin/env node

/**
 * IMPORT TEST - Isolate which imports are causing issues
 */

console.log('🔍 Testing imports one by one...\n');

try {
    console.log('1. Testing express...');
    const express = await import('express');
    console.log('✅ Express imported successfully');
} catch (error) {
    console.error('❌ Express import failed:', error.message);
}

try {
    console.log('2. Testing cors...');
    const cors = await import('cors');
    console.log('✅ CORS imported successfully');
} catch (error) {
    console.error('❌ CORS import failed:', error.message);
}

try {
    console.log('3. Testing helmet...');
    const helmet = await import('helmet');
    console.log('✅ Helmet imported successfully');
} catch (error) {
    console.error('❌ Helmet import failed:', error.message);
}

try {
    console.log('4. Testing dotenv...');
    const dotenv = await import('dotenv');
    console.log('✅ Dotenv imported successfully');
} catch (error) {
    console.error('❌ Dotenv import failed:', error.message);
}

try {
    console.log('5. Testing registration token service...');
    const service = await import('./src/services/registrationTokenService.js');
    console.log('✅ Registration token service imported successfully');
} catch (error) {
    console.error('❌ Registration token service import failed:', error.message);
}

try {
    console.log('6. Testing email service...');
    const emailService = await import('./src/services/emailService.js');
    console.log('✅ Email service imported successfully');
} catch (error) {
    console.error('❌ Email service import failed:', error.message);
}

try {
    console.log('7. Testing 2FA service...');
    const twoFactorAuth = await import('./src/services/twoFactorAuthService.js');
    console.log('✅ 2FA service imported successfully');
} catch (error) {
    console.error('❌ 2FA service import failed:', error.message);
}

try {
    console.log('8. Testing Google OAuth service...');
    const googleOAuth = await import('./src/services/googleOAuthService.js');
    console.log('✅ Google OAuth service imported successfully');
} catch (error) {
    console.error('❌ Google OAuth service import failed:', error.message);
}

try {
    console.log('9. Testing SMS OTP service...');
    const smsOtp = await import('./src/services/smsOtpService.js');
    console.log('✅ SMS OTP service imported successfully');
} catch (error) {
    console.error('❌ SMS OTP service import failed:', error.message);
}

try {
    console.log('10. Testing logger...');
    const logger = await import('./src/utils/logger.js');
    console.log('✅ Logger imported successfully');
} catch (error) {
    console.error('❌ Logger import failed:', error.message);
}

console.log('\n🎯 Import testing completed!');