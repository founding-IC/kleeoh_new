import crypto from 'crypto';
import twilio from 'twilio';
import pool from '../database/connection.js';
import logger from '../utils/logger.js';

class SmsOtpService {
    constructor() {
        this.twilioClient = null;
        this.otpLength = 6;
        this.otpExpiry = 10 * 60 * 1000; // 10 minutes
        this.maxAttempts = 5;
        this.cooldownPeriod = 60 * 60 * 1000; // 1 hour
        this.initializeTwilio();
    }

    /**
     * Initialize Twilio client for SMS
     */
    initializeTwilio() {
        try {
            if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
                this.twilioClient = twilio(
                    process.env.TWILIO_ACCOUNT_SID,
                    process.env.TWILIO_AUTH_TOKEN
                );

                logger.info('Twilio SMS service initialized', {
                    accountSid: process.env.TWILIO_ACCOUNT_SID ? 'configured' : 'missing'
                });
            } else {
                logger.warn('Twilio credentials not configured - using mock SMS service');
                this.twilioClient = null;
            }
        } catch (error) {
            logger.error('Failed to initialize Twilio SMS service', {
                error: error.message
            });
        }
    }

    /**
     * Generate and send OTP to Indian mobile number
     */
    async sendOTP(mobileNumber, purpose = 'verification', organizationId = null) {
        const client = await pool.connect();

        try {
            // Validate Indian mobile number format
            const cleanMobile = this.cleanIndianMobileNumber(mobileNumber);
            if (!this.isValidIndianMobile(cleanMobile)) {
                return {
                    success: false,
                    error: 'Invalid Indian mobile number format',
                    errorCode: 'INVALID_MOBILE'
                };
            }

            // Check rate limiting
            const rateLimitCheck = await this.checkRateLimit(cleanMobile);
            if (!rateLimitCheck.allowed) {
                return {
                    success: false,
                    error: rateLimitCheck.message,
                    errorCode: 'RATE_LIMITED',
                    cooldownEndsAt: rateLimitCheck.cooldownEndsAt
                };
            }

            // Generate secure OTP
            const otp = this.generateOTP();
            const otpHash = this.hashOTP(otp);
            const expiresAt = new Date(Date.now() + this.otpExpiry);

            await client.query('BEGIN');

            // Store OTP in database
            const insertQuery = `
                INSERT INTO sms_otps (
                    mobile_number,
                    otp_hash,
                    purpose,
                    organization_id,
                    expires_at,
                    attempts_remaining,
                    created_at
                ) VALUES ($1, $2, $3, $4, $5, $6, NOW())
                RETURNING id, created_at
            `;

            const result = await client.query(insertQuery, [
                cleanMobile,
                otpHash,
                purpose,
                organizationId,
                expiresAt,
                this.maxAttempts
            ]);

            const otpId = result.rows[0].id;

            // Send SMS
            const smsResult = await this.sendSMS(cleanMobile, otp, purpose);

            if (!smsResult.success) {
                await client.query('ROLLBACK');
                return {
                    success: false,
                    error: 'Failed to send SMS',
                    errorCode: 'SMS_SEND_FAILED',
                    details: smsResult.error
                };
            }

            // Update with SMS details
            await client.query(`
                UPDATE sms_otps
                SET sms_sid = $1, sms_status = $2
                WHERE id = $3
            `, [smsResult.messageSid, smsResult.status, otpId]);

            await client.query('COMMIT');

            logger.info('OTP sent successfully', {
                otpId,
                mobileNumber: cleanMobile,
                purpose,
                organizationId,
                expiresAt
            });

            return {
                success: true,
                message: 'OTP sent successfully',
                data: {
                    otpId,
                    mobileNumber: this.maskMobileNumber(cleanMobile),
                    expiresAt,
                    attemptsRemaining: this.maxAttempts,
                    purpose
                }
            };

        } catch (error) {
            await client.query('ROLLBACK');
            logger.error('Failed to send OTP', {
                error: error.message,
                mobileNumber,
                purpose,
                stack: error.stack
            });

            return {
                success: false,
                error: 'Failed to send OTP',
                errorCode: 'OTP_SEND_ERROR'
            };
        } finally {
            client.release();
        }
    }

    /**
     * Verify OTP for Indian mobile number
     */
    async verifyOTP(mobileNumber, otp, purpose = 'verification') {
        const client = await pool.connect();

        try {
            const cleanMobile = this.cleanIndianMobileNumber(mobileNumber);

            // Get latest valid OTP
            const otpQuery = `
                SELECT
                    id, otp_hash, attempts_remaining, expires_at,
                    verification_attempts, is_verified
                FROM sms_otps
                WHERE mobile_number = $1
                AND purpose = $2
                AND expires_at > NOW()
                AND is_verified = false
                ORDER BY created_at DESC
                LIMIT 1
            `;

            const otpResult = await client.query(otpQuery, [cleanMobile, purpose]);

            if (otpResult.rows.length === 0) {
                return {
                    success: false,
                    error: 'No valid OTP found or OTP expired',
                    errorCode: 'OTP_NOT_FOUND'
                };
            }

            const otpRecord = otpResult.rows[0];

            // Check if attempts exhausted
            if (otpRecord.attempts_remaining <= 0) {
                return {
                    success: false,
                    error: 'Maximum verification attempts exceeded',
                    errorCode: 'MAX_ATTEMPTS_EXCEEDED'
                };
            }

            // Verify OTP
            const isValidOTP = this.verifyOTPHash(otp, otpRecord.otp_hash);

            if (!isValidOTP) {
                // Decrement attempts
                await client.query(`
                    UPDATE sms_otps
                    SET
                        attempts_remaining = attempts_remaining - 1,
                        verification_attempts = verification_attempts + 1,
                        last_attempt_at = NOW()
                    WHERE id = $1
                `, [otpRecord.id]);

                return {
                    success: false,
                    error: 'Invalid OTP',
                    errorCode: 'INVALID_OTP',
                    attemptsRemaining: otpRecord.attempts_remaining - 1
                };
            }

            // Mark OTP as verified
            await client.query(`
                UPDATE sms_otps
                SET
                    is_verified = true,
                    verified_at = NOW(),
                    verification_attempts = verification_attempts + 1
                WHERE id = $1
            `, [otpRecord.id]);

            logger.info('OTP verified successfully', {
                otpId: otpRecord.id,
                mobileNumber: cleanMobile,
                purpose,
                verificationAttempts: otpRecord.verification_attempts + 1
            });

            return {
                success: true,
                message: 'OTP verified successfully',
                data: {
                    otpId: otpRecord.id,
                    mobileNumber: this.maskMobileNumber(cleanMobile),
                    verifiedAt: new Date(),
                    purpose
                }
            };

        } catch (error) {
            logger.error('OTP verification failed', {
                error: error.message,
                mobileNumber,
                purpose,
                stack: error.stack
            });

            return {
                success: false,
                error: 'OTP verification failed',
                errorCode: 'VERIFICATION_ERROR'
            };
        } finally {
            client.release();
        }
    }

    /**
     * Send SMS using Twilio or mock service
     */
    async sendSMS(mobileNumber, otp, purpose) {
        try {
            const messageBody = this.generateSMSTemplate(otp, purpose);

            if (this.twilioClient) {
                // Send real SMS via Twilio
                const message = await this.twilioClient.messages.create({
                    body: messageBody,
                    from: process.env.TWILIO_PHONE_NUMBER || '+1234567890',
                    to: mobileNumber
                });

                return {
                    success: true,
                    messageSid: message.sid,
                    status: message.status,
                    provider: 'twilio'
                };
            } else {
                // Mock SMS service for development
                logger.info('Mock SMS sent', {
                    to: mobileNumber,
                    message: messageBody,
                    otp: process.env.NODE_ENV === 'development' ? otp : '[HIDDEN]'
                });

                return {
                    success: true,
                    messageSid: `mock_${Date.now()}`,
                    status: 'sent',
                    provider: 'mock'
                };
            }

        } catch (error) {
            logger.error('SMS sending failed', {
                error: error.message,
                mobileNumber,
                purpose
            });

            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Generate SMS template for Indian users
     */
    generateSMSTemplate(otp, purpose) {
        const templates = {
            verification: `🏥 Kleeoh Enterprise: आपका OTP ${otp} है। यह 10 मिनट में expire हो जाएगा। किसी के साथ share न करें। Your OTP is ${otp}. Expires in 10 minutes.`,
            registration: `🏥 Kleeoh Enterprise Registration: आपका verification OTP ${otp} है। 10 मिनट में expire। Your registration OTP: ${otp}. Expires in 10 mins.`,
            login: `🏥 Kleeoh Enterprise Login: आपका login OTP ${otp} है। 10 मिनट में expire। Your login OTP: ${otp}. Valid for 10 minutes.`,
            password_reset: `🏥 Kleeoh Enterprise: Password reset OTP ${otp} है। 10 मिनट में expire। Password reset OTP: ${otp}. Expires in 10 mins.`,
            payment: `🏥 Kleeoh Enterprise Payment: Transaction OTP ${otp} है। 10 मिनट में expire। Payment OTP: ${otp}. Valid for 10 minutes.`
        };

        return templates[purpose] || templates.verification;
    }

    /**
     * Generate 6-digit OTP
     */
    generateOTP() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    /**
     * Hash OTP for secure storage
     */
    hashOTP(otp) {
        return crypto.createHash('sha256').update(otp + process.env.OTP_SECRET || 'kleeoh-secret').digest('hex');
    }

    /**
     * Verify OTP against hash
     */
    verifyOTPHash(otp, hash) {
        const computedHash = this.hashOTP(otp);
        return computedHash === hash;
    }

    /**
     * Clean and format Indian mobile number
     */
    cleanIndianMobileNumber(mobileNumber) {
        // Remove all non-digits
        let cleaned = mobileNumber.replace(/\D/g, '');

        // Handle different Indian number formats
        if (cleaned.startsWith('91') && cleaned.length === 12) {
            // +91XXXXXXXXXX format
            return '+' + cleaned;
        } else if (cleaned.startsWith('0') && cleaned.length === 11) {
            // 0XXXXXXXXXX format
            return '+91' + cleaned.substring(1);
        } else if (cleaned.length === 10) {
            // XXXXXXXXXX format
            return '+91' + cleaned;
        } else if (cleaned.startsWith('91') && cleaned.length === 13) {
            // 91XXXXXXXXXXX format (with extra digit)
            return '+91' + cleaned.substring(2);
        }

        return '+91' + cleaned;
    }

    /**
     * Validate Indian mobile number
     */
    isValidIndianMobile(mobileNumber) {
        // Indian mobile number patterns
        const indianMobilePattern = /^\+91[6-9]\d{9}$/;
        return indianMobilePattern.test(mobileNumber);
    }

    /**
     * Mask mobile number for privacy
     */
    maskMobileNumber(mobileNumber) {
        if (mobileNumber.length >= 8) {
            const start = mobileNumber.substring(0, 4);
            const end = mobileNumber.substring(mobileNumber.length - 2);
            const middle = '*'.repeat(mobileNumber.length - 6);
            return start + middle + end;
        }
        return mobileNumber;
    }

    /**
     * Check rate limiting for mobile number
     */
    async checkRateLimit(mobileNumber) {
        const client = await pool.connect();

        try {
            // Check OTPs sent in last hour
            const rateLimitQuery = `
                SELECT COUNT(*) as otp_count, MAX(created_at) as last_otp_time
                FROM sms_otps
                WHERE mobile_number = $1
                AND created_at > NOW() - INTERVAL '1 hour'
            `;

            const result = await client.query(rateLimitQuery, [mobileNumber]);
            const { otp_count, last_otp_time } = result.rows[0];

            const maxOTPsPerHour = 5;

            if (parseInt(otp_count) >= maxOTPsPerHour) {
                const cooldownEndsAt = new Date(new Date(last_otp_time).getTime() + this.cooldownPeriod);

                return {
                    allowed: false,
                    message: `Too many OTP requests. Please try again after ${cooldownEndsAt.toLocaleTimeString('en-IN')}`,
                    cooldownEndsAt
                };
            }

            // Check minimum interval between OTPs (1 minute)
            if (last_otp_time) {
                const timeSinceLastOTP = Date.now() - new Date(last_otp_time).getTime();
                const minInterval = 60 * 1000; // 1 minute

                if (timeSinceLastOTP < minInterval) {
                    const nextAllowedTime = new Date(new Date(last_otp_time).getTime() + minInterval);
                    return {
                        allowed: false,
                        message: `Please wait ${Math.ceil((minInterval - timeSinceLastOTP) / 1000)} seconds before requesting another OTP`,
                        cooldownEndsAt: nextAllowedTime
                    };
                }
            }

            return { allowed: true };

        } catch (error) {
            logger.error('Rate limit check failed', {
                error: error.message,
                mobileNumber
            });
            return { allowed: true }; // Allow on error to not block users
        } finally {
            client.release();
        }
    }

    /**
     * Get OTP analytics for organization
     */
    async getOTPAnalytics(organizationId, timeframe = '30 days') {
        const client = await pool.connect();

        try {
            const analyticsQuery = `
                SELECT
                    COUNT(*) as total_otps_sent,
                    COUNT(*) FILTER (WHERE is_verified = true) as otps_verified,
                    COUNT(DISTINCT mobile_number) as unique_numbers,
                    AVG(verification_attempts) as avg_attempts,
                    purpose,
                    DATE_TRUNC('day', created_at) as date
                FROM sms_otps
                WHERE organization_id = $1
                AND created_at > NOW() - INTERVAL '${timeframe}'
                GROUP BY purpose, DATE_TRUNC('day', created_at)
                ORDER BY date DESC
            `;

            const result = await client.query(analyticsQuery, [organizationId]);

            return {
                success: true,
                analytics: result.rows,
                summary: {
                    organizationId,
                    timeframe,
                    generatedAt: new Date().toISOString()
                }
            };

        } catch (error) {
            logger.error('Failed to get OTP analytics', {
                error: error.message,
                organizationId,
                timeframe
            });
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Cleanup expired OTPs
     */
    async cleanupExpiredOTPs() {
        const client = await pool.connect();

        try {
            const deleteQuery = `
                DELETE FROM sms_otps
                WHERE expires_at < NOW() - INTERVAL '1 day'
            `;

            const result = await client.query(deleteQuery);

            logger.info('Expired OTPs cleaned up', {
                deletedCount: result.rowCount
            });

            return result.rowCount;

        } catch (error) {
            logger.error('Failed to cleanup expired OTPs', {
                error: error.message
            });
            throw error;
        } finally {
            client.release();
        }
    }
}

export default new SmsOtpService();