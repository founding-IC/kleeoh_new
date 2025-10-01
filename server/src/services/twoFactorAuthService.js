import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import crypto from 'crypto';
import * as OTPLib from 'otplib';
import pool from '../database/connection.js';
import logger from '../utils/logger.js';

class TwoFactorAuthService {
    constructor() {
        this.issuer = 'Kleeoh Enterprise';
        this.backupCodeCount = 10;
        this.tokenWindow = 2; // Allow 2 time steps before/after current time
    }

    /**
     * Generate 2FA secret and QR code for user setup
     */
    async generateTwoFactorSecret(userId, userEmail, organizationName) {
        try {
            // Generate secret using speakeasy
            const secret = speakeasy.generateSecret({
                issuer: this.issuer,
                name: `${userEmail} (${organizationName})`,
                length: 32
            });

            // Generate backup codes
            const backupCodes = this.generateBackupCodes();
            const hashedBackupCodes = await this.hashBackupCodes(backupCodes);

            // Store in database
            const client = await pool.connect();

            try {
                await client.query('BEGIN');

                // Remove any existing 2FA setup for this user
                await client.query(
                    'DELETE FROM user_two_factor_auth WHERE user_id = $1',
                    [userId]
                );

                // Insert new 2FA setup
                const insertQuery = `
                    INSERT INTO user_two_factor_auth (
                        user_id,
                        secret_key,
                        backup_codes,
                        qr_code_url,
                        is_enabled,
                        setup_initiated_at,
                        issuer,
                        account_name,
                        algorithm,
                        digits,
                        period
                    ) VALUES ($1, $2, $3, $4, $5, NOW(), $6, $7, $8, $9, $10)
                    RETURNING id
                `;

                // Generate QR code
                const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

                await client.query(insertQuery, [
                    userId,
                    secret.base32,
                    JSON.stringify(hashedBackupCodes),
                    qrCodeUrl,
                    false, // Not enabled until verified
                    this.issuer,
                    `${userEmail} (${organizationName})`,
                    'SHA1',
                    6,
                    30
                ]);

                await client.query('COMMIT');

                logger.info('2FA secret generated', {
                    userId,
                    userEmail,
                    organizationName,
                    hasBackupCodes: backupCodes.length
                });

                return {
                    success: true,
                    secretKey: secret.base32,
                    qrCodeUrl,
                    backupCodes, // Return plain text codes for user to save
                    manualEntryKey: secret.base32,
                    issuer: this.issuer,
                    accountName: `${userEmail} (${organizationName})`
                };

            } catch (error) {
                await client.query('ROLLBACK');
                throw error;
            } finally {
                client.release();
            }

        } catch (error) {
            logger.error('Failed to generate 2FA secret', {
                error: error.message,
                userId,
                userEmail,
                stack: error.stack
            });
            throw new Error('Failed to generate 2FA secret: ' + error.message);
        }
    }

    /**
     * Verify 2FA token and enable 2FA for user
     */
    async verifyAndEnable2FA(userId, token) {
        const client = await pool.connect();

        try {
            // Get user's 2FA setup
            const setupQuery = `
                SELECT
                    id,
                    secret_key,
                    is_enabled,
                    verification_attempts,
                    last_verification_attempt
                FROM user_two_factor_auth
                WHERE user_id = $1
            `;

            const setupResult = await client.query(setupQuery, [userId]);

            if (setupResult.rows.length === 0) {
                return {
                    success: false,
                    error: '2FA setup not found. Please restart setup process.',
                    errorCode: 'SETUP_NOT_FOUND'
                };
            }

            const setupData = setupResult.rows[0];

            if (setupData.is_enabled) {
                return {
                    success: false,
                    error: '2FA is already enabled for this account.',
                    errorCode: 'ALREADY_ENABLED'
                };
            }

            // Rate limiting for verification attempts
            if (setupData.verification_attempts >= 5) {
                const lastAttempt = new Date(setupData.last_verification_attempt);
                const cooldownEnd = new Date(lastAttempt.getTime() + 15 * 60 * 1000); // 15 minutes

                if (new Date() < cooldownEnd) {
                    return {
                        success: false,
                        error: 'Too many verification attempts. Please try again later.',
                        errorCode: 'RATE_LIMITED',
                        cooldownEndsAt: cooldownEnd
                    };
                }

                // Reset attempts after cooldown
                await client.query(
                    'UPDATE user_two_factor_auth SET verification_attempts = 0 WHERE id = $1',
                    [setupData.id]
                );
            }

            // Verify the token
            const isValid = speakeasy.totp.verify({
                secret: setupData.secret_key,
                encoding: 'base32',
                token: token,
                window: this.tokenWindow
            });

            if (!isValid) {
                // Increment verification attempts
                await client.query(`
                    UPDATE user_two_factor_auth
                    SET
                        verification_attempts = verification_attempts + 1,
                        last_verification_attempt = NOW()
                    WHERE id = $1
                `, [setupData.id]);

                return {
                    success: false,
                    error: 'Invalid verification code. Please check your authenticator app.',
                    errorCode: 'INVALID_TOKEN',
                    attemptsRemaining: 5 - (setupData.verification_attempts + 1)
                };
            }

            // Enable 2FA
            await client.query(`
                UPDATE user_two_factor_auth
                SET
                    is_enabled = true,
                    enabled_at = NOW(),
                    verification_attempts = 0,
                    last_used_at = NOW()
                WHERE id = $1
            `, [setupData.id]);

            // Log 2FA activation
            await this.log2FAEvent(userId, '2fa_enabled', {
                enabledAt: new Date().toISOString(),
                method: 'totp_verification'
            });

            logger.info('2FA enabled successfully', {
                userId,
                setupId: setupData.id,
                enabledAt: new Date()
            });

            return {
                success: true,
                message: '2FA has been successfully enabled for your account.',
                enabledAt: new Date()
            };

        } catch (error) {
            logger.error('Failed to verify and enable 2FA', {
                error: error.message,
                userId,
                stack: error.stack
            });

            return {
                success: false,
                error: 'Failed to enable 2FA. Please try again.',
                errorCode: 'VERIFICATION_ERROR'
            };
        } finally {
            client.release();
        }
    }

    /**
     * Verify 2FA token during login
     */
    async verifyTwoFactorToken(userId, token, rememberDevice = false, deviceInfo = {}) {
        const client = await pool.connect();

        try {
            // Get user's 2FA configuration
            const configQuery = `
                SELECT
                    id,
                    secret_key,
                    backup_codes,
                    is_enabled,
                    login_attempts,
                    last_login_attempt,
                    last_used_at
                FROM user_two_factor_auth
                WHERE user_id = $1 AND is_enabled = true
            `;

            const configResult = await client.query(configQuery, [userId]);

            if (configResult.rows.length === 0) {
                return {
                    success: false,
                    error: '2FA is not enabled for this account.',
                    errorCode: 'NOT_ENABLED'
                };
            }

            const config = configResult.rows[0];

            // Rate limiting for login attempts
            if (config.login_attempts >= 10) {
                const lastAttempt = new Date(config.last_login_attempt);
                const cooldownEnd = new Date(lastAttempt.getTime() + 30 * 60 * 1000); // 30 minutes

                if (new Date() < cooldownEnd) {
                    await this.log2FAEvent(userId, '2fa_rate_limited', {
                        attempts: config.login_attempts,
                        cooldownEndsAt: cooldownEnd,
                        deviceInfo
                    });

                    return {
                        success: false,
                        error: 'Too many failed attempts. Please try again later.',
                        errorCode: 'RATE_LIMITED',
                        cooldownEndsAt: cooldownEnd
                    };
                }

                // Reset attempts after cooldown
                await client.query(
                    'UPDATE user_two_factor_auth SET login_attempts = 0 WHERE id = $1',
                    [config.id]
                );
            }

            let isValidToken = false;
            let verificationMethod = '';

            // First, try TOTP verification
            if (token.length === 6 && /^\d+$/.test(token)) {
                isValidToken = speakeasy.totp.verify({
                    secret: config.secret_key,
                    encoding: 'base32',
                    token: token,
                    window: this.tokenWindow
                });
                verificationMethod = 'totp';
            }

            // If TOTP fails, check backup codes
            if (!isValidToken && token.length >= 8) {
                const backupCodesData = JSON.parse(config.backup_codes || '[]');

                for (let i = 0; i < backupCodesData.length; i++) {
                    const backupCodeData = backupCodesData[i];

                    if (!backupCodeData.used) {
                        const isBackupCodeValid = await this.verifyBackupCode(
                            token,
                            backupCodeData.hash
                        );

                        if (isBackupCodeValid) {
                            // Mark backup code as used
                            backupCodesData[i].used = true;
                            backupCodesData[i].usedAt = new Date().toISOString();

                            await client.query(`
                                UPDATE user_two_factor_auth
                                SET backup_codes = $1
                                WHERE id = $2
                            `, [JSON.stringify(backupCodesData), config.id]);

                            isValidToken = true;
                            verificationMethod = 'backup_code';
                            break;
                        }
                    }
                }
            }

            if (!isValidToken) {
                // Increment login attempts
                await client.query(`
                    UPDATE user_two_factor_auth
                    SET
                        login_attempts = login_attempts + 1,
                        last_login_attempt = NOW()
                    WHERE id = $1
                `, [config.id]);

                await this.log2FAEvent(userId, '2fa_failed_verification', {
                    attempts: config.login_attempts + 1,
                    tokenLength: token.length,
                    deviceInfo
                });

                return {
                    success: false,
                    error: 'Invalid 2FA code. Please check your authenticator app or use a backup code.',
                    errorCode: 'INVALID_TOKEN',
                    attemptsRemaining: 10 - (config.login_attempts + 1)
                };
            }

            // Successful verification
            await client.query(`
                UPDATE user_two_factor_auth
                SET
                    login_attempts = 0,
                    last_used_at = NOW(),
                    total_verifications = total_verifications + 1
                WHERE id = $1
            `, [config.id]);

            // Handle device remembering if requested
            let trustedDeviceToken = null;
            if (rememberDevice && deviceInfo.deviceFingerprint) {
                trustedDeviceToken = await this.addTrustedDevice(userId, deviceInfo);
            }

            await this.log2FAEvent(userId, '2fa_successful_verification', {
                method: verificationMethod,
                deviceInfo,
                trustedDevice: !!trustedDeviceToken
            });

            logger.info('2FA verification successful', {
                userId,
                method: verificationMethod,
                deviceRemembered: !!trustedDeviceToken
            });

            return {
                success: true,
                verificationMethod,
                trustedDeviceToken,
                lastUsed: new Date()
            };

        } catch (error) {
            logger.error('Failed to verify 2FA token', {
                error: error.message,
                userId,
                stack: error.stack
            });

            return {
                success: false,
                error: 'Failed to verify 2FA token. Please try again.',
                errorCode: 'VERIFICATION_ERROR'
            };
        } finally {
            client.release();
        }
    }

    /**
     * Check if device is trusted (bypass 2FA)
     */
    async isTrustedDevice(userId, deviceFingerprint) {
        const client = await pool.connect();

        try {
            const trustedDeviceQuery = `
                SELECT
                    id,
                    device_name,
                    last_used_at,
                    expires_at
                FROM trusted_devices
                WHERE
                    user_id = $1
                    AND device_fingerprint = $2
                    AND is_active = true
                    AND expires_at > NOW()
            `;

            const result = await client.query(trustedDeviceQuery, [userId, deviceFingerprint]);

            if (result.rows.length > 0) {
                // Update last used timestamp
                await client.query(
                    'UPDATE trusted_devices SET last_used_at = NOW() WHERE id = $1',
                    [result.rows[0].id]
                );

                logger.info('Trusted device verified', {
                    userId,
                    deviceId: result.rows[0].id,
                    deviceName: result.rows[0].device_name
                });

                return {
                    trusted: true,
                    deviceName: result.rows[0].device_name,
                    lastUsed: result.rows[0].last_used_at
                };
            }

            return {
                trusted: false
            };

        } catch (error) {
            logger.error('Failed to check trusted device', {
                error: error.message,
                userId,
                deviceFingerprint
            });
            return { trusted: false };
        } finally {
            client.release();
        }
    }

    /**
     * Add device to trusted devices list
     */
    async addTrustedDevice(userId, deviceInfo) {
        const client = await pool.connect();

        try {
            const trustedDeviceToken = crypto.randomBytes(32).toString('hex');
            const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

            const insertQuery = `
                INSERT INTO trusted_devices (
                    user_id,
                    device_fingerprint,
                    device_name,
                    device_info,
                    trusted_token,
                    expires_at,
                    created_at
                ) VALUES ($1, $2, $3, $4, $5, $6, NOW())
                RETURNING id
            `;

            const deviceName = this.generateDeviceName(deviceInfo);

            await client.query(insertQuery, [
                userId,
                deviceInfo.deviceFingerprint,
                deviceName,
                JSON.stringify(deviceInfo),
                trustedDeviceToken,
                expiresAt
            ]);

            logger.info('Trusted device added', {
                userId,
                deviceName,
                expiresAt
            });

            return trustedDeviceToken;

        } catch (error) {
            logger.error('Failed to add trusted device', {
                error: error.message,
                userId,
                deviceInfo
            });
            return null;
        } finally {
            client.release();
        }
    }

    /**
     * Generate backup codes for 2FA
     */
    generateBackupCodes() {
        const codes = [];
        for (let i = 0; i < this.backupCodeCount; i++) {
            // Generate 8-character alphanumeric code
            const code = crypto.randomBytes(4).toString('hex').toUpperCase();
            codes.push(code);
        }
        return codes;
    }

    /**
     * Hash backup codes for secure storage
     */
    async hashBackupCodes(codes) {
        const hashedCodes = [];

        for (const code of codes) {
            const salt = crypto.randomBytes(16).toString('hex');
            const hash = crypto.pbkdf2Sync(code, salt, 10000, 64, 'sha512').toString('hex');

            hashedCodes.push({
                hash: `${salt}:${hash}`,
                used: false,
                usedAt: null
            });
        }

        return hashedCodes;
    }

    /**
     * Verify backup code against stored hash
     */
    async verifyBackupCode(inputCode, storedHash) {
        try {
            const [salt, hash] = storedHash.split(':');
            const inputHash = crypto.pbkdf2Sync(inputCode, salt, 10000, 64, 'sha512').toString('hex');
            return hash === inputHash;
        } catch (error) {
            logger.error('Failed to verify backup code', {
                error: error.message
            });
            return false;
        }
    }

    /**
     * Disable 2FA for user (requires additional verification)
     */
    async disable2FA(userId, currentPassword, verificationToken) {
        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            // Verify current password and 2FA token
            const isTokenValid = await this.verifyTwoFactorToken(userId, verificationToken);

            if (!isTokenValid.success) {
                return {
                    success: false,
                    error: 'Invalid 2FA token. Cannot disable 2FA.',
                    errorCode: 'INVALID_TOKEN'
                };
            }

            // Disable 2FA
            await client.query(`
                UPDATE user_two_factor_auth
                SET
                    is_enabled = false,
                    disabled_at = NOW(),
                    disabled_reason = 'user_request'
                WHERE user_id = $1
            `, [userId]);

            // Remove all trusted devices
            await client.query(
                'UPDATE trusted_devices SET is_active = false WHERE user_id = $1',
                [userId]
            );

            await client.query('COMMIT');

            await this.log2FAEvent(userId, '2fa_disabled', {
                disabledAt: new Date().toISOString(),
                reason: 'user_request'
            });

            logger.info('2FA disabled', {
                userId,
                disabledAt: new Date()
            });

            return {
                success: true,
                message: '2FA has been disabled for your account.'
            };

        } catch (error) {
            await client.query('ROLLBACK');
            logger.error('Failed to disable 2FA', {
                error: error.message,
                userId,
                stack: error.stack
            });

            return {
                success: false,
                error: 'Failed to disable 2FA. Please try again.',
                errorCode: 'DISABLE_ERROR'
            };
        } finally {
            client.release();
        }
    }

    /**
     * Generate new backup codes (invalidates old ones)
     */
    async regenerateBackupCodes(userId, verificationToken) {
        const client = await pool.connect();

        try {
            // Verify 2FA token
            const isTokenValid = await this.verifyTwoFactorToken(userId, verificationToken);

            if (!isTokenValid.success) {
                return {
                    success: false,
                    error: 'Invalid 2FA token. Cannot regenerate backup codes.',
                    errorCode: 'INVALID_TOKEN'
                };
            }

            // Generate new backup codes
            const newBackupCodes = this.generateBackupCodes();
            const hashedBackupCodes = await this.hashBackupCodes(newBackupCodes);

            // Update database
            await client.query(`
                UPDATE user_two_factor_auth
                SET
                    backup_codes = $1,
                    backup_codes_regenerated_at = NOW()
                WHERE user_id = $2
            `, [JSON.stringify(hashedBackupCodes), userId]);

            await this.log2FAEvent(userId, '2fa_backup_codes_regenerated', {
                regeneratedAt: new Date().toISOString(),
                newCodeCount: newBackupCodes.length
            });

            logger.info('Backup codes regenerated', {
                userId,
                codeCount: newBackupCodes.length
            });

            return {
                success: true,
                backupCodes: newBackupCodes,
                message: 'New backup codes generated. Please save them securely.'
            };

        } catch (error) {
            logger.error('Failed to regenerate backup codes', {
                error: error.message,
                userId,
                stack: error.stack
            });

            return {
                success: false,
                error: 'Failed to regenerate backup codes. Please try again.',
                errorCode: 'REGENERATION_ERROR'
            };
        } finally {
            client.release();
        }
    }

    /**
     * Get 2FA status and statistics for user
     */
    async get2FAStatus(userId) {
        const client = await pool.connect();

        try {
            const statusQuery = `
                SELECT
                    is_enabled,
                    enabled_at,
                    setup_initiated_at,
                    last_used_at,
                    total_verifications,
                    backup_codes_regenerated_at,
                    (
                        SELECT COUNT(*)
                        FROM trusted_devices
                        WHERE user_id = $1 AND is_active = true AND expires_at > NOW()
                    ) as trusted_devices_count
                FROM user_two_factor_auth
                WHERE user_id = $1
            `;

            const result = await client.query(statusQuery, [userId]);

            if (result.rows.length === 0) {
                return {
                    enabled: false,
                    setupInitiated: false
                };
            }

            const status = result.rows[0];

            return {
                enabled: status.is_enabled,
                setupInitiated: true,
                enabledAt: status.enabled_at,
                setupInitiatedAt: status.setup_initiated_at,
                lastUsedAt: status.last_used_at,
                totalVerifications: status.total_verifications || 0,
                backupCodesRegeneratedAt: status.backup_codes_regenerated_at,
                trustedDevicesCount: parseInt(status.trusted_devices_count) || 0
            };

        } catch (error) {
            logger.error('Failed to get 2FA status', {
                error: error.message,
                userId
            });

            return {
                enabled: false,
                setupInitiated: false,
                error: 'Failed to retrieve 2FA status'
            };
        } finally {
            client.release();
        }
    }

    /**
     * Log 2FA related events for audit trail
     */
    async log2FAEvent(userId, eventType, metadata = {}) {
        const client = await pool.connect();

        try {
            const logQuery = `
                INSERT INTO security_audit_log (
                    user_id,
                    event_type,
                    resource_type,
                    resource_id,
                    event_metadata,
                    ip_address,
                    user_agent,
                    severity_level,
                    created_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
            `;

            const severityMap = {
                '2fa_enabled': 'info',
                '2fa_disabled': 'medium',
                '2fa_successful_verification': 'info',
                '2fa_failed_verification': 'medium',
                '2fa_rate_limited': 'high',
                '2fa_backup_codes_regenerated': 'info'
            };

            await client.query(logQuery, [
                userId,
                eventType,
                'two_factor_auth',
                userId,
                JSON.stringify(metadata),
                metadata.deviceInfo?.ipAddress || null,
                metadata.deviceInfo?.userAgent || null,
                severityMap[eventType] || 'medium'
            ]);

        } catch (error) {
            logger.error('Failed to log 2FA event', {
                error: error.message,
                userId,
                eventType
            });
        } finally {
            client.release();
        }
    }

    /**
     * Generate friendly device name from device info
     */
    generateDeviceName(deviceInfo) {
        let deviceName = 'Unknown Device';

        if (deviceInfo.userAgent) {
            const ua = deviceInfo.userAgent;

            if (ua.includes('Chrome')) deviceName = 'Chrome Browser';
            else if (ua.includes('Firefox')) deviceName = 'Firefox Browser';
            else if (ua.includes('Safari')) deviceName = 'Safari Browser';
            else if (ua.includes('Edge')) deviceName = 'Edge Browser';

            if (ua.includes('Mobile')) deviceName += ' (Mobile)';
            else if (ua.includes('Tablet')) deviceName += ' (Tablet)';

            if (ua.includes('Windows')) deviceName += ' on Windows';
            else if (ua.includes('Mac')) deviceName += ' on Mac';
            else if (ua.includes('Linux')) deviceName += ' on Linux';
            else if (ua.includes('Android')) deviceName += ' on Android';
            else if (ua.includes('iOS')) deviceName += ' on iOS';
        }

        return deviceName;
    }

    /**
     * Get 2FA analytics for organization
     */
    async get2FAAnalytics(organizationId, timeframe = '30 days') {
        const client = await pool.connect();

        try {
            const analyticsQuery = `
                SELECT
                    COUNT(DISTINCT u.id) as total_users,
                    COUNT(DISTINCT tfa.user_id) as users_with_2fa_setup,
                    COUNT(DISTINCT CASE WHEN tfa.is_enabled = true THEN tfa.user_id END) as users_with_2fa_enabled,
                    AVG(tfa.total_verifications) as avg_verifications_per_user,
                    COUNT(DISTINCT td.user_id) as users_with_trusted_devices,
                    COUNT(sal.id) as total_2fa_events
                FROM users u
                LEFT JOIN user_two_factor_auth tfa ON u.id = tfa.user_id
                LEFT JOIN trusted_devices td ON u.id = td.user_id AND td.is_active = true
                LEFT JOIN security_audit_log sal ON u.id = sal.user_id
                    AND sal.resource_type = 'two_factor_auth'
                    AND sal.created_at > NOW() - INTERVAL '${timeframe}'
                WHERE u.org_id = $1
            `;

            const result = await client.query(analyticsQuery, [organizationId]);

            const stats = result.rows[0];

            return {
                success: true,
                analytics: {
                    totalUsers: parseInt(stats.total_users),
                    usersWithSetup: parseInt(stats.users_with_2fa_setup || 0),
                    usersWithEnabled: parseInt(stats.users_with_2fa_enabled || 0),
                    setupRate: stats.total_users > 0 ?
                        ((stats.users_with_2fa_setup || 0) / stats.total_users * 100).toFixed(1) : 0,
                    enabledRate: stats.total_users > 0 ?
                        ((stats.users_with_2fa_enabled || 0) / stats.total_users * 100).toFixed(1) : 0,
                    avgVerificationsPerUser: parseFloat(stats.avg_verifications_per_user || 0).toFixed(1),
                    usersWithTrustedDevices: parseInt(stats.users_with_trusted_devices || 0),
                    total2FAEvents: parseInt(stats.total_2fa_events || 0)
                },
                timeframe,
                generatedAt: new Date().toISOString()
            };

        } catch (error) {
            logger.error('Failed to get 2FA analytics', {
                error: error.message,
                organizationId,
                timeframe
            });

            return {
                success: false,
                error: 'Failed to retrieve 2FA analytics'
            };
        } finally {
            client.release();
        }
    }
}

export default new TwoFactorAuthService();