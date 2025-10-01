import express from 'express';
import { body, param, query, validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import registrationTokenService from '../services/registrationTokenService.js';
import emailService from '../services/emailService.js';
import twoFactorAuthService from '../services/twoFactorAuthService.js';
import googleOAuthService from '../services/googleOAuthService.js';
import pool from '../database/connection.js';
import logger from '../utils/logger.js';
import rateLimit from 'express-rate-limit';

const router = express.Router();

// Rate limiting for registration endpoints
const registrationRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 attempts per window
    message: {
        error: 'Too many registration attempts. Please try again in 15 minutes.',
        errorCode: 'RATE_LIMITED'
    },
    standardHeaders: true,
    legacyHeaders: false
});

const tokenValidationRateLimit = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 10, // 10 attempts per window
    message: {
        error: 'Too many token validation attempts. Please try again in 5 minutes.',
        errorCode: 'RATE_LIMITED'
    }
});

/**
 * @swagger
 * /api/enterprise-registration/generate-invitation:
 *   post:
 *     summary: Generate enterprise registration invitation
 *     description: Creates a secure private registration link for an organization
 *     tags: [Enterprise Registration]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - organizationName
 *               - organizationType
 *               - subscriptionTier
 *               - contactEmail
 *             properties:
 *               organizationName:
 *                 type: string
 *                 example: "Apollo Hospitals"
 *               organizationType:
 *                 type: string
 *                 enum: [hospital, clinic, dental_practice, pharmacy, multi_specialty]
 *               subscriptionTier:
 *                 type: string
 *                 enum: [starter, professional, enterprise, multi_location]
 *               contactEmail:
 *                 type: string
 *                 format: email
 *               contactPhone:
 *                 type: string
 *               additionalInfo:
 *                 type: object
 *     responses:
 *       200:
 *         description: Registration invitation generated successfully
 *       400:
 *         description: Invalid request data
 *       429:
 *         description: Rate limit exceeded
 */
router.post('/generate-invitation',
    registrationRateLimit,
    [
        body('organizationName')
            .isLength({ min: 2, max: 200 })
            .withMessage('Organization name must be between 2 and 200 characters'),
        body('organizationType')
            .isIn(['hospital', 'clinic', 'dental_practice', 'pharmacy', 'multi_specialty'])
            .withMessage('Invalid organization type'),
        body('subscriptionTier')
            .isIn(['starter', 'professional', 'enterprise', 'multi_location'])
            .withMessage('Invalid subscription tier'),
        body('contactEmail')
            .isEmail()
            .normalizeEmail()
            .withMessage('Valid email address is required'),
        body('contactPhone')
            .optional()
            .isMobilePhone('en-IN')
            .withMessage('Valid Indian mobile number required')
    ],
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    error: 'Validation failed',
                    details: errors.array()
                });
            }

            const {
                organizationName,
                organizationType,
                subscriptionTier,
                contactEmail,
                contactPhone,
                additionalInfo = {}
            } = req.body;

            // Get requester information for audit
            const requestMetadata = {
                ipAddress: req.ip || req.connection.remoteAddress,
                userAgent: req.get('User-Agent'),
                generatedBy: req.user?.id || 'system',
                timestamp: new Date().toISOString()
            };

            const organizationData = {
                name: organizationName,
                type: organizationType,
                subscriptionTier,
                contactEmail,
                contactPhone,
                additionalInfo,
                invitedBy: req.user?.id,
                ...requestMetadata
            };

            // Generate registration token
            const tokenResult = await registrationTokenService.generateRegistrationToken(organizationData);

            if (!tokenResult.success) {
                return res.status(500).json({
                    success: false,
                    error: 'Failed to generate registration token',
                    errorCode: 'TOKEN_GENERATION_FAILED'
                });
            }

            // Send invitation email
            const emailResult = await emailService.sendRegistrationInvitation(
                organizationData,
                tokenResult.registrationUrl,
                tokenResult.expiresAt
            );

            logger.info('Enterprise registration invitation generated', {
                tokenId: tokenResult.tokenId,
                organizationName,
                contactEmail,
                subscriptionTier,
                emailSent: emailResult.success,
                invitedBy: req.user?.id
            });

            res.json({
                success: true,
                message: 'Registration invitation sent successfully',
                data: {
                    tokenId: tokenResult.tokenId,
                    organizationName,
                    subscriptionTier,
                    contactEmail,
                    expiresAt: tokenResult.expiresAt,
                    emailSent: emailResult.success,
                    registrationUrl: process.env.NODE_ENV === 'development' ? tokenResult.registrationUrl : undefined
                }
            });

        } catch (error) {
            logger.error('Failed to generate registration invitation', {
                error: error.message,
                body: req.body,
                stack: error.stack
            });

            res.status(500).json({
                success: false,
                error: 'Internal server error',
                errorCode: 'INVITATION_GENERATION_ERROR'
            });
        }
    }
);

/**
 * @swagger
 * /api/enterprise-registration/validate-token/{tokenId}:
 *   get:
 *     summary: Validate registration token
 *     description: Validates a registration token and returns organization details
 *     tags: [Enterprise Registration]
 *     parameters:
 *       - in: path
 *         name: tokenId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Token validation result
 *       400:
 *         description: Invalid token
 *       429:
 *         description: Rate limit exceeded
 */
router.get('/validate-token/:tokenId',
    tokenValidationRateLimit,
    [
        param('tokenId')
            .isUUID()
            .withMessage('Valid token ID is required'),
        query('token')
            .isLength({ min: 32, max: 128 })
            .withMessage('Valid token is required')
    ],
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    error: 'Validation failed',
                    details: errors.array()
                });
            }

            const { tokenId } = req.params;
            const { token } = req.query;

            const requestMetadata = {
                ipAddress: req.ip || req.connection.remoteAddress,
                userAgent: req.get('User-Agent'),
                timestamp: new Date().toISOString()
            };

            const validationResult = await registrationTokenService.validateRegistrationToken(
                tokenId,
                token,
                requestMetadata
            );

            if (!validationResult.success) {
                return res.status(400).json(validationResult);
            }

            res.json({
                success: true,
                message: 'Token validation successful',
                data: validationResult.tokenData
            });

        } catch (error) {
            logger.error('Token validation error', {
                error: error.message,
                tokenId: req.params.tokenId,
                stack: error.stack
            });

            res.status(500).json({
                success: false,
                error: 'Token validation failed',
                errorCode: 'VALIDATION_ERROR'
            });
        }
    }
);

/**
 * @swagger
 * /api/enterprise-registration/complete:
 *   post:
 *     summary: Complete enterprise registration
 *     description: Complete the registration process with organization and admin user details
 *     tags: [Enterprise Registration]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - tokenId
 *               - token
 *               - adminUser
 *               - organizationDetails
 *             properties:
 *               tokenId:
 *                 type: string
 *               token:
 *                 type: string
 *               adminUser:
 *                 type: object
 *                 required:
 *                   - email
 *                   - password
 *                   - firstName
 *                   - lastName
 *                 properties:
 *                   email:
 *                     type: string
 *                     format: email
 *                   password:
 *                     type: string
 *                     minLength: 8
 *                   firstName:
 *                     type: string
 *                   lastName:
 *                     type: string
 *                   title:
 *                     type: string
 *                     enum: ['Dr.', 'Mr.', 'Mrs.', 'Miss', 'Prof.']
 *                   mobile:
 *                     type: string
 *               organizationDetails:
 *                 type: object
 *                 properties:
 *                   address:
 *                     type: object
 *                   timezone:
 *                     type: string
 *                   language:
 *                     type: string
 *     responses:
 *       200:
 *         description: Registration completed successfully
 *       400:
 *         description: Invalid request data
 */
router.post('/complete',
    registrationRateLimit,
    [
        body('tokenId')
            .isUUID()
            .withMessage('Valid token ID is required'),
        body('token')
            .isLength({ min: 32, max: 128 })
            .withMessage('Valid token is required'),
        body('adminUser.email')
            .isEmail()
            .normalizeEmail()
            .withMessage('Valid email address is required'),
        body('adminUser.password')
            .isLength({ min: 8 })
            .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
            .withMessage('Password must be at least 8 characters with uppercase, lowercase, number and special character'),
        body('adminUser.firstName')
            .isLength({ min: 1, max: 100 })
            .withMessage('First name is required'),
        body('adminUser.lastName')
            .isLength({ min: 1, max: 100 })
            .withMessage('Last name is required'),
        body('adminUser.title')
            .optional()
            .isIn(['Dr.', 'Mr.', 'Mrs.', 'Miss', 'Prof.'])
            .withMessage('Invalid title'),
        body('adminUser.mobile')
            .optional()
            .isMobilePhone('en-IN')
            .withMessage('Valid Indian mobile number required')
    ],
    async (req, res) => {
        const client = await pool.connect();

        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    error: 'Validation failed',
                    details: errors.array()
                });
            }

            const { tokenId, token, adminUser, organizationDetails = {} } = req.body;

            const requestMetadata = {
                ipAddress: req.ip || req.connection.remoteAddress,
                userAgent: req.get('User-Agent'),
                timestamp: new Date().toISOString()
            };

            // Validate registration token
            const tokenValidation = await registrationTokenService.validateRegistrationToken(
                tokenId,
                token,
                requestMetadata
            );

            if (!tokenValidation.success) {
                return res.status(400).json(tokenValidation);
            }

            const tokenData = tokenValidation.tokenData;

            await client.query('BEGIN');

            // Generate organization code
            const orgCode = `ORG${Date.now().toString().slice(-6)}${Math.random().toString(36).substr(2, 3).toUpperCase()}`;

            // Create organization
            const organizationQuery = `
                INSERT INTO organizations (
                    org_code,
                    org_name,
                    org_type,
                    subscription_tier,
                    subscription_status,
                    trial_ends_at,
                    subscription_starts_at,
                    enabled_modules,
                    feature_flags,
                    usage_limits,
                    address_line1,
                    address_line2,
                    city,
                    state,
                    country,
                    pincode,
                    phone,
                    email,
                    timezone,
                    languages_supported,
                    status,
                    created_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, NOW())
                RETURNING id, org_code
            `;

            // Set feature flags based on subscription tier
            const featureFlags = this.getFeatureFlagsForTier(tokenData.subscriptionTier);
            const enabledModules = this.getModulesForTier(tokenData.subscriptionTier);
            const usageLimits = this.getUsageLimitsForTier(tokenData.subscriptionTier);

            const trialEndDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days trial

            const orgResult = await client.query(organizationQuery, [
                orgCode,
                tokenData.organizationName,
                tokenData.organizationType,
                tokenData.subscriptionTier,
                'trial',
                trialEndDate,
                new Date(),
                JSON.stringify(enabledModules),
                JSON.stringify(featureFlags),
                JSON.stringify(usageLimits),
                organizationDetails.address?.line1 || '',
                organizationDetails.address?.line2 || '',
                organizationDetails.address?.city || '',
                organizationDetails.address?.state || '',
                organizationDetails.address?.country || 'India',
                organizationDetails.address?.pincode || '',
                tokenData.organizationData?.contactPhone || '',
                tokenData.contactEmail,
                organizationDetails.timezone || 'Asia/Kolkata',
                JSON.stringify(organizationDetails.languages || ['en']),
                'active'
            ]);

            const organizationId = orgResult.rows[0].id;
            const organizationCode = orgResult.rows[0].org_code;

            // Generate username from email
            const username = adminUser.email.split('@')[0];
            const hashedPassword = await bcrypt.hash(adminUser.password, 12);

            // Create admin user
            const userQuery = `
                INSERT INTO users (
                    org_id,
                    username,
                    email,
                    password_hash,
                    title,
                    first_name,
                    last_name,
                    mobile_primary,
                    role,
                    permissions,
                    feature_access,
                    can_access_modules,
                    status,
                    joining_date,
                    created_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW())
                RETURNING id, email
            `;

            const adminPermissions = {
                organization: ['read', 'write', 'delete'],
                users: ['read', 'write', 'delete'],
                patients: ['read', 'write', 'delete'],
                billing: ['read', 'write', 'delete'],
                reports: ['read', 'write'],
                settings: ['read', 'write']
            };

            const userResult = await client.query(userQuery, [
                organizationId,
                username,
                adminUser.email,
                hashedPassword,
                adminUser.title || 'Dr.',
                adminUser.firstName,
                adminUser.lastName,
                adminUser.mobile || '',
                'super_admin',
                JSON.stringify(adminPermissions),
                JSON.stringify(featureFlags),
                JSON.stringify(enabledModules),
                'active',
                new Date()
            ]);

            const userId = userResult.rows[0].id;

            // Mark token as used
            await registrationTokenService.markTokenAsUsed(tokenId, organizationId, userId);

            await client.query('COMMIT');

            // Send welcome email
            try {
                await emailService.sendWelcomeEmail(
                    {
                        name: tokenData.organizationName,
                        orgCode: organizationCode,
                        contactEmail: adminUser.email
                    },
                    {
                        email: adminUser.email,
                        name: `${adminUser.firstName} ${adminUser.lastName}`
                    }
                );
            } catch (emailError) {
                logger.error('Failed to send welcome email', {
                    error: emailError.message,
                    organizationId,
                    userId
                });
                // Continue despite email failure
            }

            logger.info('Enterprise registration completed', {
                organizationId,
                organizationCode,
                userId,
                organizationName: tokenData.organizationName,
                subscriptionTier: tokenData.subscriptionTier,
                adminEmail: adminUser.email
            });

            res.json({
                success: true,
                message: 'Registration completed successfully',
                data: {
                    organization: {
                        id: organizationId,
                        code: organizationCode,
                        name: tokenData.organizationName,
                        type: tokenData.organizationType,
                        subscriptionTier: tokenData.subscriptionTier,
                        trialEndsAt: trialEndDate
                    },
                    adminUser: {
                        id: userId,
                        email: adminUser.email,
                        name: `${adminUser.firstName} ${adminUser.lastName}`,
                        role: 'super_admin'
                    },
                    nextSteps: [
                        'Complete organization profile setup',
                        'Set up two-factor authentication (recommended)',
                        'Add team members and assign roles',
                        'Configure organization preferences',
                        'Schedule onboarding session with our team'
                    ]
                }
            });

        } catch (error) {
            await client.query('ROLLBACK');

            logger.error('Registration completion failed', {
                error: error.message,
                tokenId: req.body.tokenId,
                stack: error.stack
            });

            res.status(500).json({
                success: false,
                error: 'Registration completion failed',
                errorCode: 'COMPLETION_ERROR'
            });
        } finally {
            client.release();
        }
    }
);

/**
 * @swagger
 * /api/enterprise-registration/setup-2fa:
 *   post:
 *     summary: Setup two-factor authentication
 *     description: Generate 2FA secret and QR code for the user
 *     tags: [Enterprise Registration, 2FA]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 2FA setup details
 *       401:
 *         description: Unauthorized
 */
router.post('/setup-2fa',
    async (req, res) => {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    error: 'Authentication required',
                    errorCode: 'UNAUTHORIZED'
                });
            }

            const { id: userId, email, org_id: organizationId } = req.user;

            // Get organization name for 2FA setup
            const client = await pool.connect();
            const orgQuery = 'SELECT org_name FROM organizations WHERE id = $1';
            const orgResult = await client.query(orgQuery, [organizationId]);
            client.release();

            const organizationName = orgResult.rows[0]?.org_name || 'Kleeoh Enterprise';

            const setupResult = await twoFactorAuthService.generateTwoFactorSecret(
                userId,
                email,
                organizationName
            );

            if (!setupResult.success) {
                return res.status(500).json({
                    success: false,
                    error: 'Failed to setup 2FA',
                    errorCode: '2FA_SETUP_ERROR'
                });
            }

            res.json({
                success: true,
                message: '2FA setup initiated successfully',
                data: {
                    secretKey: setupResult.secretKey,
                    qrCodeUrl: setupResult.qrCodeUrl,
                    backupCodes: setupResult.backupCodes,
                    manualEntryKey: setupResult.manualEntryKey,
                    issuer: setupResult.issuer,
                    accountName: setupResult.accountName
                }
            });

        } catch (error) {
            logger.error('2FA setup failed', {
                error: error.message,
                userId: req.user?.id,
                stack: error.stack
            });

            res.status(500).json({
                success: false,
                error: 'Failed to setup 2FA',
                errorCode: '2FA_SETUP_ERROR'
            });
        }
    }
);

/**
 * @swagger
 * /api/enterprise-registration/verify-2fa:
 *   post:
 *     summary: Verify and enable 2FA
 *     description: Verify 2FA token and enable two-factor authentication
 *     tags: [Enterprise Registration, 2FA]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *                 description: 6-digit TOTP token from authenticator app
 *     responses:
 *       200:
 *         description: 2FA enabled successfully
 *       400:
 *         description: Invalid token
 *       401:
 *         description: Unauthorized
 */
router.post('/verify-2fa',
    [
        body('token')
            .isLength({ min: 6, max: 6 })
            .isNumeric()
            .withMessage('6-digit numeric token is required')
    ],
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    error: 'Validation failed',
                    details: errors.array()
                });
            }

            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    error: 'Authentication required',
                    errorCode: 'UNAUTHORIZED'
                });
            }

            const { token } = req.body;
            const userId = req.user.id;

            const verificationResult = await twoFactorAuthService.verifyAndEnable2FA(userId, token);

            if (!verificationResult.success) {
                return res.status(400).json(verificationResult);
            }

            res.json({
                success: true,
                message: '2FA has been successfully enabled for your account',
                data: {
                    enabledAt: verificationResult.enabledAt,
                    recommendation: 'Save your backup codes in a secure location'
                }
            });

        } catch (error) {
            logger.error('2FA verification failed', {
                error: error.message,
                userId: req.user?.id,
                stack: error.stack
            });

            res.status(500).json({
                success: false,
                error: 'Failed to verify 2FA',
                errorCode: '2FA_VERIFICATION_ERROR'
            });
        }
    }
);

/**
 * @swagger
 * /api/enterprise-registration/google-oauth/url:
 *   get:
 *     summary: Get Google OAuth authorization URL
 *     description: Generate Google OAuth URL for enterprise SSO
 *     tags: [Enterprise Registration, OAuth]
 *     parameters:
 *       - in: query
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: OAuth URL generated
 *       400:
 *         description: Invalid organization ID
 */
router.get('/google-oauth/url',
    [
        query('organizationId')
            .isNumeric()
            .withMessage('Valid organization ID is required')
    ],
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    error: 'Validation failed',
                    details: errors.array()
                });
            }

            const { organizationId } = req.query;
            const userId = req.user?.id || null;

            const urlResult = googleOAuthService.generateAuthURL(
                parseInt(organizationId),
                userId
            );

            if (!urlResult.success) {
                return res.status(500).json({
                    success: false,
                    error: 'Failed to generate OAuth URL',
                    errorCode: 'OAUTH_URL_ERROR'
                });
            }

            res.json({
                success: true,
                data: {
                    authUrl: urlResult.authUrl,
                    state: urlResult.state,
                    scopes: urlResult.scopes
                }
            });

        } catch (error) {
            logger.error('Failed to generate OAuth URL', {
                error: error.message,
                organizationId: req.query.organizationId,
                stack: error.stack
            });

            res.status(500).json({
                success: false,
                error: 'Failed to generate OAuth URL',
                errorCode: 'OAUTH_URL_ERROR'
            });
        }
    }
);

/**
 * @swagger
 * /api/enterprise-registration/google-oauth/callback:
 *   get:
 *     summary: Handle Google OAuth callback
 *     description: Process Google OAuth callback and authenticate user
 *     tags: [Enterprise Registration, OAuth]
 *     parameters:
 *       - in: query
 *         name: code
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: state
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: OAuth authentication successful
 *       400:
 *         description: OAuth authentication failed
 */
router.get('/google-oauth/callback',
    [
        query('code')
            .notEmpty()
            .withMessage('Authorization code is required'),
        query('state')
            .notEmpty()
            .withMessage('State parameter is required'),
        query('organizationId')
            .isNumeric()
            .withMessage('Valid organization ID is required')
    ],
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    error: 'Validation failed',
                    details: errors.array()
                });
            }

            const { code, state, organizationId } = req.query;

            const callbackResult = await googleOAuthService.handleOAuthCallback(
                code,
                state,
                parseInt(organizationId)
            );

            if (!callbackResult.success) {
                return res.status(400).json(callbackResult);
            }

            // Set secure HTTP-only cookies for tokens
            res.cookie('accessToken', callbackResult.tokens.accessToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 15 * 60 * 1000 // 15 minutes
            });

            res.cookie('refreshToken', callbackResult.tokens.refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
            });

            res.json({
                success: true,
                message: 'Google OAuth authentication successful',
                data: {
                    user: callbackResult.user,
                    isNewUser: callbackResult.user.isNewUser,
                    redirectUrl: '/dashboard'
                }
            });

        } catch (error) {
            logger.error('OAuth callback error', {
                error: error.message,
                query: req.query,
                stack: error.stack
            });

            res.status(500).json({
                success: false,
                error: 'OAuth authentication failed',
                errorCode: 'OAUTH_CALLBACK_ERROR'
            });
        }
    }
);

// Helper methods for feature flags and modules
const getFeatureFlagsForTier = (tier) => {
    const baseFlagss = {
        CORE_DASHBOARD_PAGE: true,
        CORE_PATIENTS_PAGE: true,
        CORE_SETTINGS_PAGE: true
    };

    switch (tier) {
        case 'starter':
            return {
                ...baseFlagss,
                PATIENT_LIMIT_500: true,
                USER_LIMIT_2: true
            };
        case 'professional':
            return {
                ...baseFlagss,
                HMS_OPD_PAGE: true,
                DENTAL_PROCEDURES_PAGE: true,
                PHARMACY_INVENTORY_PAGE: true,
                PATIENT_PHOTO_UPLOAD: true,
                PATIENT_QR_CODE_GENERATION: true,
                PATIENT_LIMIT_2000: true,
                USER_LIMIT_10: true
            };
        case 'enterprise':
            return {
                ...baseFlagss,
                AI_INSIGHTS_PAGE: true,
                ANALYTICS_ADVANCED_PAGE: true,
                PATIENT_AI_RISK_SCORE: true,
                VOICE_TO_TEXT_TRANSCRIPTION: true,
                OCR_AUTO_DATA_POPULATION: true,
                TELEMEDICINE_VIDEO_CALLS: true,
                PATIENT_LIMIT_UNLIMITED: true,
                USER_LIMIT_UNLIMITED: true
            };
        case 'multi_location':
            return {
                ...baseFlagss,
                WHITE_LABEL_BRANDING: true,
                API_ACCESS_ENABLED: true,
                MULTI_LOCATION_MANAGEMENT: true,
                CUSTOM_INTEGRATIONS: true
            };
        default:
            return baseFlagss;
    }
};

const getModulesForTier = (tier) => {
    switch (tier) {
        case 'starter':
            return ['core'];
        case 'professional':
            return ['core', 'hms', 'dental', 'pharmacy'];
        case 'enterprise':
            return ['core', 'hms', 'dental', 'pharmacy', 'ai', 'telemedicine', 'analytics'];
        case 'multi_location':
            return ['all'];
        default:
            return ['core'];
    }
};

const getUsageLimitsForTier = (tier) => {
    const limits = {
        starter: {
            patients: 500,
            users: 2,
            ocrCredits: 0,
            aiQueries: 0,
            storageGB: 1
        },
        professional: {
            patients: 2000,
            users: 10,
            ocrCredits: 100,
            aiQueries: 0,
            storageGB: 10
        },
        enterprise: {
            patients: 'unlimited',
            users: 'unlimited',
            ocrCredits: 500,
            aiQueries: 200,
            storageGB: 100
        },
        multi_location: {
            patients: 'unlimited',
            users: 'unlimited',
            ocrCredits: 'unlimited',
            aiQueries: 'unlimited',
            storageGB: 'unlimited'
        }
    };

    return limits[tier] || limits.starter;
};

export default router;