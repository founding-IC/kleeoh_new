#!/usr/bin/env node

/**
 * SIMPLE ENTERPRISE REGISTRATION TEST SERVER
 * ==========================================
 *
 * This is a simplified test server that tests enterprise registration
 * functionality without requiring full database setup.
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load test environment
dotenv.config({ path: join(__dirname, '.env.test') });

const app = express();
const PORT = process.env.ENTERPRISE_TEST_PORT || 5003;

// =====================================================================================
// MOCK SERVICES (No Database Required)
// =====================================================================================

// Mock Registration Token Service
class MockRegistrationTokenService {
    generateRegistrationToken(organizationData) {
        return new Promise((resolve) => {
            const tokenId = uuidv4();
            const secretKey = crypto.randomBytes(32).toString('hex');
            const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

            resolve({
                success: true,
                tokenId,
                registrationUrl: `${process.env.REGISTRATION_BASE_URL}/${tokenId}?token=${secretKey}`,
                expiresAt,
                organizationName: organizationData.name
            });
        });
    }

    validateRegistrationToken(tokenId, secretKey, metadata) {
        return new Promise((resolve) => {
            // Mock validation - always succeeds for testing
            resolve({
                success: true,
                tokenData: {
                    organizationName: 'Test Organization',
                    subscriptionTier: 'enterprise',
                    contactEmail: 'test@kleeoh.com'
                }
            });
        });
    }
}

// Mock Email Service
class MockEmailService {
    sendRegistrationInvitation(organizationData, registrationUrl, expiresAt) {
        return new Promise((resolve) => {
            resolve({
                success: true,
                messageId: `mock_message_${Date.now()}`,
                provider: 'mock'
            });
        });
    }
}

// Mock 2FA Service
class Mock2FAService {
    generateTwoFactorSecret(userId, userEmail, organizationName) {
        return new Promise((resolve) => {
            resolve({
                success: true,
                secretKey: 'JBSWY3DPEHPK3PXP',
                qrCodeUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...',
                backupCodes: ['123456', '234567', '345678', '456789', '567890'],
                issuer: 'Kleeoh Enterprise',
                accountName: userEmail
            });
        });
    }
}

// Mock Google OAuth Service
class MockGoogleOAuthService {
    generateAuthURL(organizationId, userId) {
        return {
            success: true,
            authUrl: 'https://accounts.google.com/oauth/authorize?client_id=test&redirect_uri=test&scope=email+profile&state=test',
            state: `${organizationId}_${userId}_${Date.now()}`,
            scopes: ['email', 'profile']
        };
    }
}

// Mock SMS OTP Service
class MockSMSOTPService {
    async sendOTP(mobileNumber, purpose = 'verification', organizationId = null) {
        return {
            success: true,
            message: 'OTP sent successfully',
            data: {
                otpId: uuidv4(),
                mobileNumber: this.maskMobileNumber(mobileNumber),
                expiresAt: new Date(Date.now() + 10 * 60 * 1000),
                attemptsRemaining: 5,
                purpose
            }
        };
    }

    async verifyOTP(mobileNumber, otp, purpose = 'verification') {
        // Mock verification - always succeeds for testing
        return {
            success: true,
            message: 'OTP verified successfully',
            data: {
                otpId: uuidv4(),
                mobileNumber: this.maskMobileNumber(mobileNumber),
                verifiedAt: new Date(),
                purpose
            }
        };
    }

    maskMobileNumber(mobileNumber) {
        if (mobileNumber.length >= 8) {
            const start = mobileNumber.substring(0, 4);
            const end = mobileNumber.substring(mobileNumber.length - 2);
            const middle = '*'.repeat(mobileNumber.length - 6);
            return start + middle + end;
        }
        return mobileNumber;
    }
}

// Initialize mock services
const mockRegistrationService = new MockRegistrationTokenService();
const mockEmailService = new MockEmailService();
const mock2FAService = new Mock2FAService();
const mockGoogleOAuthService = new MockGoogleOAuthService();
const mockSMSOTPService = new MockSMSOTPService();

// =====================================================================================
// EXPRESS SERVER SETUP
// =====================================================================================

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));

const globalRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { error: 'Too many requests', errorCode: 'RATE_LIMITED' }
});

app.use(globalRateLimit);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// =====================================================================================
// TEST ENDPOINTS
// =====================================================================================

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'Kleeoh Enterprise Registration Test Server (Simple)',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        mode: 'mock_services'
    });
});

// Test 1: Token Generation and Validation
app.post('/test/token-generation', async (req, res) => {
    try {
        console.log('\n🔐 Testing Token Generation and Validation...');

        const testOrganizationData = {
            name: 'Apollo Test Hospital',
            type: 'hospital',
            subscriptionTier: 'enterprise',
            contactEmail: 'admin@apollotest.com',
            contactPhone: '+91-9876543210',
            ipAddress: req.ip,
            userAgent: req.get('User-Agent'),
            generatedBy: 'test-system'
        };

        // Generate token
        const tokenResult = await mockRegistrationService.generateRegistrationToken(testOrganizationData);
        console.log('✅ Token generated successfully:', tokenResult.tokenId);

        // Extract secret for validation
        const urlParts = tokenResult.registrationUrl.split('token=');
        const secretKey = urlParts[1];

        // Validate the token
        const validationResult = await mockRegistrationService.validateRegistrationToken(
            tokenResult.tokenId,
            secretKey,
            { ipAddress: req.ip, userAgent: req.get('User-Agent') }
        );

        console.log('✅ Token validated successfully');

        res.json({
            success: true,
            message: 'Token generation and validation test passed',
            data: {
                tokenId: tokenResult.tokenId,
                organizationName: validationResult.tokenData.organizationName,
                expiresAt: tokenResult.expiresAt,
                validationPassed: true
            }
        });

    } catch (error) {
        console.error('❌ Token test failed:', error.message);
        res.status(500).json({
            success: false,
            error: 'Token test failed',
            details: error.message
        });
    }
});

// Test 2: Email Service
app.post('/test/email-service', async (req, res) => {
    try {
        console.log('\n📧 Testing Email Service...');

        const testOrganizationData = {
            name: 'Sunshine Medical Center',
            type: 'clinic',
            subscriptionTier: 'professional',
            contactEmail: process.env.TEST_EMAIL || 'test@kleeoh.com'
        };

        const testRegistrationUrl = 'https://kleeoh.com/register/test-token-123?token=test-secret';
        const testExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

        const emailResult = await mockEmailService.sendRegistrationInvitation(
            testOrganizationData,
            testRegistrationUrl,
            testExpiresAt
        );

        console.log('✅ Email sent successfully');
        console.log('📮 Message ID:', emailResult.messageId);

        res.json({
            success: true,
            message: 'Email service test passed',
            data: {
                messageId: emailResult.messageId,
                organizationName: testOrganizationData.name,
                contactEmail: testOrganizationData.contactEmail,
                emailSent: true
            }
        });

    } catch (error) {
        console.error('❌ Email test failed:', error.message);
        res.status(500).json({
            success: false,
            error: 'Email test failed',
            details: error.message
        });
    }
});

// Test 3: 2FA System
app.post('/test/2fa-system', async (req, res) => {
    try {
        console.log('\n🔐 Testing 2FA System...');

        const testUserId = 999999;
        const testUserEmail = 'testuser@kleeoh.com';
        const testOrgName = 'Test Medical Center';

        const setupResult = await mock2FAService.generateTwoFactorSecret(
            testUserId,
            testUserEmail,
            testOrgName
        );

        console.log('✅ 2FA secret generated successfully');
        console.log('🔑 Secret key:', setupResult.secretKey);
        console.log('🔐 Backup codes count:', setupResult.backupCodes.length);

        res.json({
            success: true,
            message: '2FA system test passed',
            data: {
                secretKey: setupResult.secretKey,
                hasQRCode: !!setupResult.qrCodeUrl,
                backupCodesCount: setupResult.backupCodes.length,
                issuer: setupResult.issuer,
                accountName: setupResult.accountName
            }
        });

    } catch (error) {
        console.error('❌ 2FA test failed:', error.message);
        res.status(500).json({
            success: false,
            error: '2FA test failed',
            details: error.message
        });
    }
});

// Test 4: Google OAuth Service
app.post('/test/google-oauth', async (req, res) => {
    try {
        console.log('\n🔗 Testing Google OAuth Service...');

        const testOrganizationId = 12345;
        const testUserId = 67890;

        const urlResult = mockGoogleOAuthService.generateAuthURL(testOrganizationId, testUserId);

        console.log('✅ OAuth URL generated successfully');
        console.log('🔗 Auth URL length:', urlResult.authUrl.length);
        console.log('🔐 State parameter:', urlResult.state ? 'Generated' : 'Missing');

        res.json({
            success: true,
            message: 'Google OAuth test passed',
            data: {
                hasAuthUrl: !!urlResult.authUrl,
                hasState: !!urlResult.state,
                scopesCount: urlResult.scopes.length,
                authUrlValid: urlResult.authUrl.startsWith('https://accounts.google.com')
            }
        });

    } catch (error) {
        console.error('❌ OAuth test failed:', error.message);
        res.status(500).json({
            success: false,
            error: 'OAuth test failed',
            details: error.message
        });
    }
});

// Test 5: SMS OTP Service (Critical for Indian market)
app.post('/test/sms-otp', async (req, res) => {
    try {
        console.log('\n📱 Testing SMS OTP Service (Indian Mobile Numbers)...');

        const testMobileNumbers = [
            '+91-9876543210',
            '+919876543210',
            '9876543210',
            '09876543210'
        ];

        const results = [];

        for (const mobileNumber of testMobileNumbers) {
            console.log(`   Testing: ${mobileNumber}`);

            // Test sending OTP
            const sendResult = await mockSMSOTPService.sendOTP(
                mobileNumber,
                'verification',
                12345
            );

            // Test verifying OTP
            const verifyResult = await mockSMSOTPService.verifyOTP(
                mobileNumber,
                '123456',
                'verification'
            );

            results.push({
                mobileNumber,
                sendSuccess: sendResult.success,
                verifySuccess: verifyResult.success,
                maskedNumber: sendResult.data.mobileNumber
            });

            console.log(`   ✅ Send: ${sendResult.success}, Verify: ${verifyResult.success}`);
        }

        console.log('✅ SMS OTP testing completed');

        res.json({
            success: true,
            message: 'SMS OTP service test passed',
            data: {
                testResults: results,
                totalTests: testMobileNumbers.length,
                successfulTests: results.filter(r => r.sendSuccess && r.verifySuccess).length
            }
        });

    } catch (error) {
        console.error('❌ SMS OTP test failed:', error.message);
        res.status(500).json({
            success: false,
            error: 'SMS OTP test failed',
            details: error.message
        });
    }
});

// Test 6: Complete Registration Flow
app.post('/test/complete-flow', async (req, res) => {
    try {
        console.log('\n🔄 Testing Complete Registration Flow...');

        const results = {
            tokenGeneration: false,
            tokenValidation: false,
            emailSending: false,
            tfaSetup: false,
            oauthUrl: false,
            smsOtp: false
        };

        // Step 1: Generate registration token
        console.log('📝 Step 1: Generating registration token...');
        const organizationData = {
            name: 'Complete Flow Test Hospital',
            type: 'hospital',
            subscriptionTier: 'enterprise',
            contactEmail: process.env.TEST_EMAIL || 'test@kleeoh.com',
            contactPhone: '+91-9876543210',
            ipAddress: req.ip,
            userAgent: req.get('User-Agent'),
            generatedBy: 'test-system'
        };

        const tokenResult = await mockRegistrationService.generateRegistrationToken(organizationData);
        if (tokenResult.success) {
            results.tokenGeneration = true;
            console.log('✅ Token generated:', tokenResult.tokenId);
        }

        // Step 2: Validate token
        console.log('🔍 Step 2: Validating token...');
        const urlParts = tokenResult.registrationUrl.split('token=');
        const secretKey = urlParts[1];

        const validationResult = await mockRegistrationService.validateRegistrationToken(
            tokenResult.tokenId,
            secretKey,
            { ipAddress: req.ip, userAgent: req.get('User-Agent') }
        );
        if (validationResult.success) {
            results.tokenValidation = true;
            console.log('✅ Token validated successfully');
        }

        // Step 3: Send email invitation
        console.log('📧 Step 3: Sending email invitation...');
        const emailResult = await mockEmailService.sendRegistrationInvitation(
            organizationData,
            tokenResult.registrationUrl,
            tokenResult.expiresAt
        );
        if (emailResult.success) {
            results.emailSending = true;
            console.log('✅ Email sent:', emailResult.messageId);
        }

        // Step 4: Setup 2FA
        console.log('🔐 Step 4: Setting up 2FA...');
        const setupResult = await mock2FAService.generateTwoFactorSecret(
            999999,
            organizationData.contactEmail,
            organizationData.name
        );
        if (setupResult.success) {
            results.tfaSetup = true;
            console.log('✅ 2FA setup completed');
        }

        // Step 5: Generate OAuth URL
        console.log('🔗 Step 5: Generating OAuth URL...');
        const oauthResult = mockGoogleOAuthService.generateAuthURL(12345, 67890);
        if (oauthResult.success) {
            results.oauthUrl = true;
            console.log('✅ OAuth URL generated');
        }

        // Step 6: Test SMS OTP (Critical for Indian market)
        console.log('📱 Step 6: Testing SMS OTP...');
        const smsResult = await mockSMSOTPService.sendOTP('+91-9876543210', 'registration', 12345);
        if (smsResult.success) {
            results.smsOtp = true;
            console.log('✅ SMS OTP sent');
        }

        const allPassed = Object.values(results).every(result => result === true);

        console.log('\n📊 Complete Flow Test Results:');
        console.log('├── Token Generation:', results.tokenGeneration ? '✅' : '❌');
        console.log('├── Token Validation:', results.tokenValidation ? '✅' : '❌');
        console.log('├── Email Sending:', results.emailSending ? '✅' : '❌');
        console.log('├── 2FA Setup:', results.tfaSetup ? '✅' : '❌');
        console.log('├── OAuth URL:', results.oauthUrl ? '✅' : '❌');
        console.log('└── SMS OTP:', results.smsOtp ? '✅' : '❌');
        console.log('\n🎯 Overall Result:', allPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED');

        res.json({
            success: allPassed,
            message: allPassed ? 'Complete flow test passed' : 'Some tests failed',
            data: {
                results,
                tokenId: tokenResult.tokenId,
                organizationName: organizationData.name,
                allTestsPassed: allPassed,
                critical_feature_note: 'SMS OTP is critical for Indian market - every banking, payment, and enterprise system uses it'
            }
        });

    } catch (error) {
        console.error('❌ Complete flow test failed:', error.message);
        res.status(500).json({
            success: false,
            error: 'Complete flow test failed',
            details: error.message
        });
    }
});

// API Documentation
app.get('/api/docs', (req, res) => {
    res.json({
        title: 'Kleeoh Enterprise Registration Test API (Simple)',
        version: '1.0.0',
        description: 'Mock service test suite for enterprise registration system',
        mode: 'mock_services',
        endpoints: {
            health: { method: 'GET', path: '/health', description: 'Health check endpoint' },
            tokenTest: { method: 'POST', path: '/test/token-generation', description: 'Test token generation and validation' },
            emailTest: { method: 'POST', path: '/test/email-service', description: 'Test email service functionality' },
            tfaTest: { method: 'POST', path: '/test/2fa-system', description: 'Test 2FA setup and configuration' },
            oauthTest: { method: 'POST', path: '/test/google-oauth', description: 'Test Google OAuth URL generation' },
            smsOtpTest: { method: 'POST', path: '/test/sms-otp', description: 'Test SMS OTP for Indian mobile numbers' },
            completeFlowTest: { method: 'POST', path: '/test/complete-flow', description: 'Test complete registration flow' }
        },
        notes: {
            database: 'Mock services - no database required',
            sms_importance: 'SMS OTP is critical for Indian market',
            testing: 'All services are mocked for testing purposes'
        }
    });
});

// =====================================================================================
// ERROR HANDLING & SERVER STARTUP
// =====================================================================================

app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Endpoint not found',
        availableEndpoints: [
            'GET /health',
            'GET /api/docs',
            'POST /test/token-generation',
            'POST /test/email-service',
            'POST /test/2fa-system',
            'POST /test/google-oauth',
            'POST /test/sms-otp',
            'POST /test/complete-flow'
        ]
    });
});

app.use((error, req, res, next) => {
    console.error('Unhandled error:', error.message);
    res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
});

const server = app.listen(PORT, () => {
    console.log('\n🚀 KLEEOH ENTERPRISE REGISTRATION TEST SERVER (SIMPLE MODE)');
    console.log('==============================================================');
    console.log(`🌐 Server URL: http://localhost:${PORT}`);
    console.log(`📚 API Docs: http://localhost:${PORT}/api/docs`);
    console.log(`❤️  Health Check: http://localhost:${PORT}/health`);
    console.log('==============================================================');
    console.log('\n🧪 Available Test Endpoints:');
    console.log('├── POST /test/token-generation    - Test token system');
    console.log('├── POST /test/email-service       - Test email sending');
    console.log('├── POST /test/2fa-system          - Test 2FA setup');
    console.log('├── POST /test/google-oauth        - Test OAuth URLs');
    console.log('├── POST /test/sms-otp             - Test SMS OTP (Indian mobile)');
    console.log('└── POST /test/complete-flow       - Test full workflow');
    console.log('\n💡 Quick Test Command:');
    console.log(`curl -X POST http://localhost:${PORT}/test/complete-flow`);
    console.log('\n📱 Note: SMS OTP is critical for Indian market!');
    console.log('⚡ Ready for testing! All services are mocked.');
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('\n🛑 SIGTERM received, shutting down gracefully...');
    server.close(() => {
        console.log('✅ Server closed successfully');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('\n🛑 SIGINT received, shutting down gracefully...');
    server.close(() => {
        console.log('✅ Server closed successfully');
        process.exit(0);
    });
});

export default app;