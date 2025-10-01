import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../database/connection.js';
import logger from '../utils/logger.js';
import emailService from './emailService.js';

class RegistrationTokenService {
    constructor() {
        this.tokenExpiry = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds
        this.maxAttempts = 3;
        this.cooldownPeriod = 24 * 60 * 60 * 1000; // 24 hours
    }

    /**
     * Generate secure registration token with enterprise-grade security
     */
    async generateRegistrationToken(organizationData) {
        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            // Generate cryptographically secure token
            const tokenId = uuidv4();
            const secretKey = crypto.randomBytes(32).toString('hex');
            const tokenHash = crypto.createHash('sha256').update(secretKey).digest('hex');

            // Create secure token payload
            const tokenPayload = {
                tokenId,
                organizationType: organizationData.type,
                subscriptionTier: organizationData.subscriptionTier,
                generatedAt: new Date().toISOString(),
                expiresAt: new Date(Date.now() + this.tokenExpiry).toISOString()
            };

            // Generate JWT for additional security layer
            const jwtToken = jwt.sign(tokenPayload, process.env.JWT_SECRET, {
                expiresIn: '7d',
                issuer: 'kleeoh-enterprise',
                audience: 'organization-registration'
            });

            // Insert into database
            const insertQuery = `
                INSERT INTO registration_tokens (
                    token_id,
                    token_hash,
                    jwt_token,
                    organization_name,
                    organization_type,
                    subscription_tier,
                    contact_email,
                    contact_phone,
                    invited_by_user_id,
                    expires_at,
                    organization_data,
                    security_metadata,
                    created_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW())
                RETURNING id, token_id, expires_at
            `;

            const securityMetadata = {
                ipAddress: organizationData.ipAddress || 'unknown',
                userAgent: organizationData.userAgent || 'unknown',
                deviceFingerprint: this.generateDeviceFingerprint(organizationData),
                generatedBy: organizationData.generatedBy || 'system',
                securityLevel: 'enterprise',
                encryptionMethod: 'SHA-256'
            };

            const values = [
                tokenId,
                tokenHash,
                jwtToken,
                organizationData.name,
                organizationData.type,
                organizationData.subscriptionTier,
                organizationData.contactEmail,
                organizationData.contactPhone,
                organizationData.invitedBy,
                new Date(Date.now() + this.tokenExpiry),
                JSON.stringify(organizationData),
                JSON.stringify(securityMetadata)
            ];

            const result = await client.query(insertQuery, values);

            await client.query('COMMIT');

            // Create registration URL with secure token
            const registrationUrl = `${process.env.CLIENT_URL}/register/${tokenId}?token=${secretKey}`;

            // Log token generation for audit
            logger.info('Registration token generated', {
                tokenId,
                organizationName: organizationData.name,
                subscriptionTier: organizationData.subscriptionTier,
                expiresAt: new Date(Date.now() + this.tokenExpiry),
                invitedBy: organizationData.invitedBy
            });

            return {
                success: true,
                tokenId,
                registrationUrl,
                expiresAt: new Date(Date.now() + this.tokenExpiry),
                organizationData: {
                    name: organizationData.name,
                    type: organizationData.type,
                    subscriptionTier: organizationData.subscriptionTier
                }
            };

        } catch (error) {
            await client.query('ROLLBACK');
            logger.error('Failed to generate registration token', {
                error: error.message,
                organizationName: organizationData.name,
                stack: error.stack
            });
            throw new Error('Failed to generate registration token: ' + error.message);
        } finally {
            client.release();
        }
    }

    /**
     * Validate registration token with comprehensive security checks
     */
    async validateRegistrationToken(tokenId, secretKey, requestMetadata = {}) {
        const client = await pool.connect();

        try {
            // First, check token existence and basic validation
            const tokenQuery = `
                SELECT
                    id,
                    token_id,
                    token_hash,
                    jwt_token,
                    organization_name,
                    organization_type,
                    subscription_tier,
                    contact_email,
                    expires_at,
                    is_used,
                    used_at,
                    access_attempts,
                    last_access_attempt,
                    organization_data,
                    security_metadata,
                    created_at
                FROM registration_tokens
                WHERE token_id = $1 AND is_active = true
            `;

            const tokenResult = await client.query(tokenQuery, [tokenId]);

            if (tokenResult.rows.length === 0) {
                await this.logSecurityEvent('token_not_found', tokenId, requestMetadata);
                return {
                    success: false,
                    error: 'Invalid registration token',
                    errorCode: 'TOKEN_NOT_FOUND'
                };
            }

            const tokenData = tokenResult.rows[0];

            // Check if token is already used
            if (tokenData.is_used) {
                await this.logSecurityEvent('token_already_used', tokenId, requestMetadata);
                return {
                    success: false,
                    error: 'Registration token has already been used',
                    errorCode: 'TOKEN_ALREADY_USED',
                    usedAt: tokenData.used_at
                };
            }

            // Check token expiry
            if (new Date() > new Date(tokenData.expires_at)) {
                await this.logSecurityEvent('token_expired', tokenId, requestMetadata);
                return {
                    success: false,
                    error: 'Registration token has expired',
                    errorCode: 'TOKEN_EXPIRED',
                    expiredAt: tokenData.expires_at
                };
            }

            // Check access attempts and rate limiting
            if (tokenData.access_attempts >= this.maxAttempts) {
                const lastAttempt = new Date(tokenData.last_access_attempt);
                const cooldownEnd = new Date(lastAttempt.getTime() + this.cooldownPeriod);

                if (new Date() < cooldownEnd) {
                    await this.logSecurityEvent('rate_limit_exceeded', tokenId, requestMetadata);
                    return {
                        success: false,
                        error: 'Too many access attempts. Please try again later.',
                        errorCode: 'RATE_LIMIT_EXCEEDED',
                        cooldownEndsAt: cooldownEnd
                    };
                }

                // Reset attempts after cooldown period
                await client.query(
                    'UPDATE registration_tokens SET access_attempts = 0 WHERE token_id = $1',
                    [tokenId]
                );
            }

            // Validate secret key against stored hash
            const providedTokenHash = crypto.createHash('sha256').update(secretKey).digest('hex');

            if (providedTokenHash !== tokenData.token_hash) {
                // Increment access attempts on invalid secret
                await client.query(`
                    UPDATE registration_tokens
                    SET access_attempts = access_attempts + 1, last_access_attempt = NOW()
                    WHERE token_id = $1
                `, [tokenId]);

                await this.logSecurityEvent('invalid_secret_key', tokenId, requestMetadata);
                return {
                    success: false,
                    error: 'Invalid registration token or secret key',
                    errorCode: 'INVALID_SECRET',
                    attemptsRemaining: this.maxAttempts - (tokenData.access_attempts + 1)
                };
            }

            // Validate JWT token
            try {
                const jwtPayload = jwt.verify(tokenData.jwt_token, process.env.JWT_SECRET, {
                    issuer: 'kleeoh-enterprise',
                    audience: 'organization-registration'
                });

                if (jwtPayload.tokenId !== tokenId) {
                    await this.logSecurityEvent('jwt_token_mismatch', tokenId, requestMetadata);
                    return {
                        success: false,
                        error: 'Token validation failed',
                        errorCode: 'JWT_MISMATCH'
                    };
                }
            } catch (jwtError) {
                await this.logSecurityEvent('jwt_validation_failed', tokenId, requestMetadata);
                return {
                    success: false,
                    error: 'Token validation failed',
                    errorCode: 'JWT_INVALID'
                };
            }

            // Enhanced security validation
            const securityValidation = await this.performSecurityValidation(
                tokenData,
                requestMetadata
            );

            if (!securityValidation.passed) {
                await this.logSecurityEvent('security_validation_failed', tokenId, requestMetadata);
                return {
                    success: false,
                    error: 'Security validation failed',
                    errorCode: 'SECURITY_CHECK_FAILED',
                    details: securityValidation.reasons
                };
            }

            // Update last access time for valid access
            await client.query(`
                UPDATE registration_tokens
                SET last_valid_access = NOW(), access_attempts = 0
                WHERE token_id = $1
            `, [tokenId]);

            await this.logSecurityEvent('token_validated_successfully', tokenId, requestMetadata);

            return {
                success: true,
                tokenData: {
                    tokenId: tokenData.token_id,
                    organizationName: tokenData.organization_name,
                    organizationType: tokenData.organization_type,
                    subscriptionTier: tokenData.subscription_tier,
                    contactEmail: tokenData.contact_email,
                    expiresAt: tokenData.expires_at,
                    organizationData: tokenData.organization_data,
                    createdAt: tokenData.created_at
                }
            };

        } catch (error) {
            logger.error('Token validation error', {
                error: error.message,
                tokenId,
                stack: error.stack
            });

            return {
                success: false,
                error: 'Token validation failed',
                errorCode: 'VALIDATION_ERROR'
            };
        } finally {
            client.release();
        }
    }

    /**
     * Mark token as used after successful registration
     */
    async markTokenAsUsed(tokenId, organizationId, userId) {
        const client = await pool.connect();

        try {
            const updateQuery = `
                UPDATE registration_tokens
                SET
                    is_used = true,
                    used_at = NOW(),
                    organization_id = $2,
                    registered_user_id = $3,
                    completion_metadata = $4
                WHERE token_id = $1
                RETURNING id, organization_name
            `;

            const completionMetadata = {
                organizationId,
                userId,
                completedAt: new Date().toISOString(),
                registrationFlow: 'enterprise'
            };

            const result = await client.query(updateQuery, [
                tokenId,
                organizationId,
                userId,
                JSON.stringify(completionMetadata)
            ]);

            if (result.rows.length === 0) {
                throw new Error('Token not found or already used');
            }

            logger.info('Registration token marked as used', {
                tokenId,
                organizationId,
                userId,
                organizationName: result.rows[0].organization_name
            });

            return {
                success: true,
                message: 'Token successfully marked as used'
            };

        } catch (error) {
            logger.error('Failed to mark token as used', {
                error: error.message,
                tokenId,
                organizationId,
                userId
            });
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Generate device fingerprint for security
     */
    generateDeviceFingerprint(metadata) {
        const fingerprint = crypto.createHash('sha256')
            .update([
                metadata.userAgent || '',
                metadata.ipAddress || '',
                metadata.language || '',
                metadata.timezone || '',
                metadata.screenResolution || ''
            ].join('|'))
            .digest('hex');

        return fingerprint;
    }

    /**
     * Perform comprehensive security validation
     */
    async performSecurityValidation(tokenData, requestMetadata) {
        const validationReasons = [];
        let passed = true;

        // Check for suspicious IP patterns
        if (requestMetadata.ipAddress) {
            const recentTokens = await this.getRecentTokensByIP(requestMetadata.ipAddress);
            if (recentTokens.length > 5) {
                validationReasons.push('Suspicious IP activity detected');
                passed = false;
            }
        }

        // Check time-based patterns
        const tokenAge = new Date() - new Date(tokenData.created_at);
        if (tokenAge < 60000) { // Less than 1 minute old
            validationReasons.push('Token accessed too quickly after generation');
            // This is a warning but not a failure for legitimate use
        }

        // Check for unusual access patterns
        if (requestMetadata.userAgent && tokenData.security_metadata) {
            const originalMetadata = JSON.parse(tokenData.security_metadata);
            const deviceMatch = this.compareDeviceFingerprints(
                originalMetadata,
                requestMetadata
            );

            if (!deviceMatch) {
                validationReasons.push('Device fingerprint mismatch detected');
                // This is a warning but not necessarily a failure
            }
        }

        return {
            passed,
            reasons: validationReasons,
            riskLevel: validationReasons.length > 2 ? 'high' :
                      validationReasons.length > 0 ? 'medium' : 'low'
        };
    }

    /**
     * Compare device fingerprints for security
     */
    compareDeviceFingerprints(original, current) {
        // This is a simplified comparison - in production, you'd want more sophisticated matching
        return original.userAgent === current.userAgent ||
               original.deviceFingerprint === this.generateDeviceFingerprint(current);
    }

    /**
     * Get recent tokens by IP for security analysis
     */
    async getRecentTokensByIP(ipAddress) {
        const client = await pool.connect();

        try {
            const query = `
                SELECT token_id, created_at
                FROM registration_tokens
                WHERE security_metadata->>'ipAddress' = $1
                AND created_at > NOW() - INTERVAL '24 hours'
                ORDER BY created_at DESC
            `;

            const result = await client.query(query, [ipAddress]);
            return result.rows;
        } finally {
            client.release();
        }
    }

    /**
     * Log security events for audit trail
     */
    async logSecurityEvent(eventType, tokenId, metadata) {
        const client = await pool.connect();

        try {
            const logQuery = `
                INSERT INTO security_audit_log (
                    event_type,
                    resource_type,
                    resource_id,
                    event_metadata,
                    ip_address,
                    user_agent,
                    severity_level,
                    created_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
            `;

            const severityMap = {
                'token_not_found': 'medium',
                'token_already_used': 'low',
                'token_expired': 'low',
                'rate_limit_exceeded': 'high',
                'invalid_secret_key': 'high',
                'jwt_token_mismatch': 'high',
                'jwt_validation_failed': 'high',
                'security_validation_failed': 'high',
                'token_validated_successfully': 'info'
            };

            await client.query(logQuery, [
                eventType,
                'registration_token',
                tokenId,
                JSON.stringify(metadata),
                metadata.ipAddress || null,
                metadata.userAgent || null,
                severityMap[eventType] || 'medium'
            ]);

            logger.info('Security event logged', {
                eventType,
                tokenId,
                severity: severityMap[eventType] || 'medium'
            });

        } catch (error) {
            logger.error('Failed to log security event', {
                error: error.message,
                eventType,
                tokenId
            });
        } finally {
            client.release();
        }
    }

    /**
     * Send registration invitation email with secure link
     */
    async sendRegistrationInvitation(tokenData) {
        try {
            const emailTemplate = {
                to: tokenData.organizationData.contactEmail,
                subject: 'Kleeoh Enterprise Registration - Secure Access Link',
                html: this.generateRegistrationEmailTemplate(tokenData),
                attachments: [
                    {
                        filename: 'kleeoh-enterprise-guide.pdf',
                        path: './assets/kleeoh-enterprise-guide.pdf' // Optional guide
                    }
                ]
            };

            const emailResult = await emailService.sendEmail(emailTemplate);

            // Log email sent event
            logger.info('Registration invitation email sent', {
                tokenId: tokenData.tokenId,
                organizationName: tokenData.organizationData.name,
                contactEmail: tokenData.organizationData.contactEmail,
                emailSent: emailResult.success
            });

            return emailResult;

        } catch (error) {
            logger.error('Failed to send registration invitation', {
                error: error.message,
                tokenId: tokenData.tokenId
            });
            throw error;
        }
    }

    /**
     * Generate professional registration email template
     */
    generateRegistrationEmailTemplate(tokenData) {
        const { organizationData, registrationUrl, expiresAt } = tokenData;

        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Kleeoh Enterprise Registration</title>
            <style>
                body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #1976d2, #42a5f5); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
                .button { display: inline-block; background: #1976d2; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                .security-notice { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
                .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🏥 Welcome to Kleeoh Enterprise</h1>
                    <p>Your secure registration link is ready</p>
                </div>

                <div class="content">
                    <h2>Hello ${organizationData.name},</h2>

                    <p>You have been invited to register for Kleeoh Enterprise - the comprehensive medical practice management platform trusted by healthcare providers across India.</p>

                    <h3>📋 Your Registration Details:</h3>
                    <ul>
                        <li><strong>Organization:</strong> ${organizationData.name}</li>
                        <li><strong>Type:</strong> ${organizationData.type}</li>
                        <li><strong>Subscription:</strong> ${organizationData.subscriptionTier}</li>
                        <li><strong>Expires:</strong> ${new Date(expiresAt).toLocaleDateString('en-IN', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                        })}</li>
                    </ul>

                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${registrationUrl}" class="button">🚀 Complete Registration</a>
                    </div>

                    <div class="security-notice">
                        <h4>🔒 Security Notice:</h4>
                        <p>This is a secure, private registration link that expires in 7 days. For your security:</p>
                        <ul>
                            <li>Do not share this link with anyone</li>
                            <li>Complete registration from a secure device</li>
                            <li>Contact support if you didn't request this registration</li>
                        </ul>
                    </div>

                    <h3>🌟 What's Included in Your Subscription:</h3>
                    <ul>
                        <li>Complete HMS (Hospital Management System)</li>
                        <li>Dental Practice Management</li>
                        <li>Pharmacy Inventory & Sales</li>
                        <li>AI-Powered Clinical Insights</li>
                        <li>OCR Document Processing</li>
                        <li>QR-Based Mobile Health Records</li>
                        <li>Advanced Analytics & Reporting</li>
                        <li>24/7 Enterprise Support</li>
                    </ul>

                    <p><strong>Questions?</strong> Contact our enterprise support team:</p>
                    <ul>
                        <li>📧 Email: enterprise@kleeoh.com</li>
                        <li>📱 Phone: +91-9999-KLEEOH (+91-9999-553364)</li>
                        <li>💬 WhatsApp: +91-9999-553364</li>
                    </ul>
                </div>

                <div class="footer">
                    <p>© 2024 Kleeoh Enterprise. All rights reserved.</p>
                    <p>This email was sent to ${organizationData.contactEmail}</p>
                    <p>If you didn't request this registration, please ignore this email or contact our security team.</p>
                </div>
            </div>
        </body>
        </html>
        `;
    }

    /**
     * Get token analytics and statistics
     */
    async getTokenAnalytics(timeframe = '30 days') {
        const client = await pool.connect();

        try {
            const analyticsQuery = `
                SELECT
                    COUNT(*) as total_tokens,
                    COUNT(*) FILTER (WHERE is_used = true) as used_tokens,
                    COUNT(*) FILTER (WHERE expires_at < NOW()) as expired_tokens,
                    COUNT(*) FILTER (WHERE is_active = true AND expires_at > NOW() AND is_used = false) as active_tokens,
                    AVG(EXTRACT(EPOCH FROM (used_at - created_at))/3600) as avg_completion_hours,
                    subscription_tier,
                    organization_type,
                    DATE_TRUNC('day', created_at) as creation_date
                FROM registration_tokens
                WHERE created_at > NOW() - INTERVAL '${timeframe}'
                GROUP BY subscription_tier, organization_type, DATE_TRUNC('day', created_at)
                ORDER BY creation_date DESC
            `;

            const result = await client.query(analyticsQuery);

            return {
                success: true,
                analytics: result.rows,
                summary: {
                    timeframe,
                    generatedAt: new Date().toISOString()
                }
            };

        } catch (error) {
            logger.error('Failed to get token analytics', {
                error: error.message,
                timeframe
            });
            throw error;
        } finally {
            client.release();
        }
    }
}

export default new RegistrationTokenService();