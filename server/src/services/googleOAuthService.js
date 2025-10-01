import { google } from 'googleapis';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import pool from '../database/connection.js';
import logger from '../utils/logger.js';

class GoogleOAuthService {
    constructor() {
        this.oauth2Client = null;
        this.scopes = [
            'https://www.googleapis.com/auth/userinfo.email',
            'https://www.googleapis.com/auth/userinfo.profile',
            'https://www.googleapis.com/auth/calendar.readonly', // For future calendar integration
            'https://www.googleapis.com/auth/drive.readonly' // For future drive integration
        ];
        this.initializeOAuth();
    }

    /**
     * Initialize Google OAuth client
     */
    initializeOAuth() {
        try {
            this.oauth2Client = new google.auth.OAuth2(
                process.env.GOOGLE_CLIENT_ID,
                process.env.GOOGLE_CLIENT_SECRET,
                process.env.GOOGLE_REDIRECT_URI || `${process.env.SERVER_URL}/api/auth/google/callback`
            );

            logger.info('Google OAuth service initialized', {
                clientId: process.env.GOOGLE_CLIENT_ID ? 'configured' : 'missing',
                redirectUri: this.oauth2Client.redirectUri
            });

        } catch (error) {
            logger.error('Failed to initialize Google OAuth', {
                error: error.message
            });
        }
    }

    /**
     * Generate Google OAuth authorization URL with state parameter
     */
    generateAuthURL(organizationId, userId, additionalScopes = []) {
        try {
            // Generate secure state parameter to prevent CSRF
            const state = this.generateStateParameter(organizationId, userId);

            const allScopes = [...this.scopes, ...additionalScopes];

            const authUrl = this.oauth2Client.generateAuthUrl({
                access_type: 'offline', // Request refresh token
                scope: allScopes,
                state: state,
                prompt: 'consent', // Force consent screen to get refresh token
                include_granted_scopes: true
            });

            logger.info('Google OAuth URL generated', {
                organizationId,
                userId,
                scopes: allScopes.length,
                hasState: !!state
            });

            return {
                success: true,
                authUrl,
                state,
                scopes: allScopes
            };

        } catch (error) {
            logger.error('Failed to generate Google OAuth URL', {
                error: error.message,
                organizationId,
                userId
            });

            return {
                success: false,
                error: 'Failed to generate OAuth URL'
            };
        }
    }

    /**
     * Handle Google OAuth callback and exchange code for tokens
     */
    async handleOAuthCallback(code, state, organizationId) {
        const client = await pool.connect();

        try {
            // Verify state parameter
            const stateValidation = await this.verifyStateParameter(state, organizationId);
            if (!stateValidation.valid) {
                return {
                    success: false,
                    error: 'Invalid state parameter. Possible CSRF attack.',
                    errorCode: 'INVALID_STATE'
                };
            }

            // Exchange authorization code for tokens
            const { tokens } = await this.oauth2Client.getToken(code);
            this.oauth2Client.setCredentials(tokens);

            // Get user information from Google
            const oauth2 = google.oauth2({ version: 'v2', auth: this.oauth2Client });
            const userInfoResponse = await oauth2.userinfo.get();
            const googleUserInfo = userInfoResponse.data;

            // Verify that the email belongs to the organization
            const emailValidation = await this.validateEmailForOrganization(
                googleUserInfo.email,
                organizationId
            );

            if (!emailValidation.valid) {
                return {
                    success: false,
                    error: 'Email address not authorized for this organization.',
                    errorCode: 'EMAIL_NOT_AUTHORIZED'
                };
            }

            await client.query('BEGIN');

            // Check if Google account is already linked
            const existingLinkQuery = `
                SELECT user_id, is_active
                FROM oauth_integrations
                WHERE provider = 'google' AND provider_user_id = $1
            `;
            const existingLink = await client.query(existingLinkQuery, [googleUserInfo.id]);

            let userId;
            let isNewUser = false;

            if (existingLink.rows.length > 0) {
                // Existing Google account linkage
                userId = existingLink.rows[0].user_id;

                if (!existingLink.rows[0].is_active) {
                    // Reactivate the integration
                    await client.query(`
                        UPDATE oauth_integrations
                        SET
                            is_active = true,
                            access_token = $1,
                            refresh_token = $2,
                            token_expires_at = $3,
                            scope = $4,
                            last_login_at = NOW(),
                            updated_at = NOW()
                        WHERE provider = 'google' AND provider_user_id = $5
                    `, [
                        tokens.access_token,
                        tokens.refresh_token,
                        new Date(tokens.expiry_date),
                        JSON.stringify(this.scopes),
                        googleUserInfo.id
                    ]);
                }
            } else {
                // Check if user exists by email
                const userQuery = `
                    SELECT id, org_id, status
                    FROM users
                    WHERE email = $1 AND org_id = $2
                `;
                const userResult = await client.query(userQuery, [googleUserInfo.email, organizationId]);

                if (userResult.rows.length > 0) {
                    // Link existing user account
                    userId = userResult.rows[0].id;
                } else {
                    // Create new user account (if allowed by organization settings)
                    const orgSettings = await this.getOrganizationOAuthSettings(organizationId);

                    if (!orgSettings.allowAutoUserCreation) {
                        return {
                            success: false,
                            error: 'User account not found. Contact your administrator.',
                            errorCode: 'USER_NOT_FOUND'
                        };
                    }

                    // Create new user
                    const newUserQuery = `
                        INSERT INTO users (
                            org_id,
                            email,
                            first_name,
                            last_name,
                            username,
                            role,
                            status,
                            profile_picture_url,
                            email_verified,
                            oauth_created,
                            created_at
                        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
                        RETURNING id
                    `;

                    const username = this.generateUsernameFromEmail(googleUserInfo.email);

                    const newUserResult = await client.query(newUserQuery, [
                        organizationId,
                        googleUserInfo.email,
                        googleUserInfo.given_name || '',
                        googleUserInfo.family_name || '',
                        username,
                        'staff', // Default role
                        'active',
                        googleUserInfo.picture || null,
                        true, // Email verified via Google
                        true,
                    ]);

                    userId = newUserResult.rows[0].id;
                    isNewUser = true;
                }

                // Create OAuth integration record
                const oauthIntegrationQuery = `
                    INSERT INTO oauth_integrations (
                        user_id,
                        provider,
                        provider_user_id,
                        provider_email,
                        provider_name,
                        access_token,
                        refresh_token,
                        token_expires_at,
                        scope,
                        profile_data,
                        first_login_at,
                        last_login_at,
                        is_active,
                        created_at
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW(), $11, NOW())
                    RETURNING id
                `;

                await client.query(oauthIntegrationQuery, [
                    userId,
                    'google',
                    googleUserInfo.id,
                    googleUserInfo.email,
                    googleUserInfo.name,
                    tokens.access_token,
                    tokens.refresh_token,
                    new Date(tokens.expiry_date),
                    JSON.stringify(this.scopes),
                    JSON.stringify(googleUserInfo),
                    true
                ]);
            }

            await client.query('COMMIT');

            // Generate JWT tokens for the user
            const accessToken = jwt.sign(
                {
                    userId,
                    organizationId,
                    email: googleUserInfo.email,
                    authMethod: 'google_oauth'
                },
                process.env.JWT_SECRET,
                { expiresIn: '15m' }
            );

            const refreshToken = jwt.sign(
                {
                    userId,
                    organizationId,
                    tokenType: 'refresh'
                },
                process.env.JWT_REFRESH_SECRET,
                { expiresIn: '7d' }
            );

            // Log successful OAuth authentication
            await this.logOAuthEvent(userId, 'oauth_login_success', {
                provider: 'google',
                email: googleUserInfo.email,
                isNewUser,
                organizationId
            });

            logger.info('Google OAuth authentication successful', {
                userId,
                organizationId,
                email: googleUserInfo.email,
                isNewUser
            });

            return {
                success: true,
                user: {
                    id: userId,
                    email: googleUserInfo.email,
                    name: googleUserInfo.name,
                    picture: googleUserInfo.picture,
                    isNewUser
                },
                tokens: {
                    accessToken,
                    refreshToken
                },
                googleTokens: {
                    accessToken: tokens.access_token,
                    refreshToken: tokens.refresh_token,
                    expiresAt: new Date(tokens.expiry_date)
                }
            };

        } catch (error) {
            await client.query('ROLLBACK');

            logger.error('Google OAuth callback error', {
                error: error.message,
                code: code ? 'present' : 'missing',
                state: state ? 'present' : 'missing',
                organizationId,
                stack: error.stack
            });

            return {
                success: false,
                error: 'OAuth authentication failed',
                errorCode: 'OAUTH_ERROR',
                details: error.message
            };
        } finally {
            client.release();
        }
    }

    /**
     * Refresh Google OAuth tokens
     */
    async refreshGoogleTokens(userId) {
        const client = await pool.connect();

        try {
            // Get stored refresh token
            const tokenQuery = `
                SELECT
                    id,
                    refresh_token,
                    access_token,
                    token_expires_at
                FROM oauth_integrations
                WHERE user_id = $1 AND provider = 'google' AND is_active = true
            `;

            const tokenResult = await client.query(tokenQuery, [userId]);

            if (tokenResult.rows.length === 0) {
                return {
                    success: false,
                    error: 'No active Google OAuth integration found',
                    errorCode: 'NO_INTEGRATION'
                };
            }

            const integration = tokenResult.rows[0];

            // Set refresh token and get new access token
            this.oauth2Client.setCredentials({
                refresh_token: integration.refresh_token
            });

            const { credentials } = await this.oauth2Client.refreshAccessToken();

            // Update tokens in database
            await client.query(`
                UPDATE oauth_integrations
                SET
                    access_token = $1,
                    token_expires_at = $2,
                    last_refresh_at = NOW(),
                    updated_at = NOW()
                WHERE id = $3
            `, [
                credentials.access_token,
                new Date(credentials.expiry_date),
                integration.id
            ]);

            logger.info('Google OAuth tokens refreshed', {
                userId,
                integrationId: integration.id,
                newExpiryDate: new Date(credentials.expiry_date)
            });

            return {
                success: true,
                accessToken: credentials.access_token,
                expiresAt: new Date(credentials.expiry_date)
            };

        } catch (error) {
            logger.error('Failed to refresh Google OAuth tokens', {
                error: error.message,
                userId,
                stack: error.stack
            });

            return {
                success: false,
                error: 'Failed to refresh tokens',
                errorCode: 'REFRESH_ERROR'
            };
        } finally {
            client.release();
        }
    }

    /**
     * Disconnect Google OAuth integration
     */
    async disconnectGoogleOAuth(userId) {
        const client = await pool.connect();

        try {
            // Get integration details
            const integrationQuery = `
                SELECT id, access_token
                FROM oauth_integrations
                WHERE user_id = $1 AND provider = 'google' AND is_active = true
            `;

            const integrationResult = await client.query(integrationQuery, [userId]);

            if (integrationResult.rows.length === 0) {
                return {
                    success: false,
                    error: 'No active Google OAuth integration found',
                    errorCode: 'NO_INTEGRATION'
                };
            }

            const integration = integrationResult.rows[0];

            // Revoke tokens with Google
            try {
                await this.oauth2Client.revokeToken(integration.access_token);
            } catch (revokeError) {
                logger.warn('Failed to revoke Google tokens', {
                    error: revokeError.message,
                    userId
                });
                // Continue with local disconnection even if Google revocation fails
            }

            // Deactivate integration in database
            await client.query(`
                UPDATE oauth_integrations
                SET
                    is_active = false,
                    disconnected_at = NOW(),
                    access_token = NULL,
                    refresh_token = NULL
                WHERE id = $1
            `, [integration.id]);

            await this.logOAuthEvent(userId, 'oauth_disconnected', {
                provider: 'google',
                integrationId: integration.id
            });

            logger.info('Google OAuth integration disconnected', {
                userId,
                integrationId: integration.id
            });

            return {
                success: true,
                message: 'Google OAuth integration disconnected successfully'
            };

        } catch (error) {
            logger.error('Failed to disconnect Google OAuth', {
                error: error.message,
                userId,
                stack: error.stack
            });

            return {
                success: false,
                error: 'Failed to disconnect OAuth integration',
                errorCode: 'DISCONNECT_ERROR'
            };
        } finally {
            client.release();
        }
    }

    /**
     * Get user's Google profile and calendar access
     */
    async getUserGoogleProfile(userId) {
        try {
            // Get user's access token
            const tokenQuery = `
                SELECT access_token, token_expires_at, refresh_token
                FROM oauth_integrations
                WHERE user_id = $1 AND provider = 'google' AND is_active = true
            `;

            const client = await pool.connect();
            const tokenResult = await client.query(tokenQuery, [userId]);
            client.release();

            if (tokenResult.rows.length === 0) {
                return {
                    success: false,
                    error: 'No active Google OAuth integration',
                    errorCode: 'NO_INTEGRATION'
                };
            }

            const integration = tokenResult.rows[0];

            // Check if token needs refresh
            if (new Date() >= new Date(integration.token_expires_at)) {
                const refreshResult = await this.refreshGoogleTokens(userId);
                if (!refreshResult.success) {
                    return refreshResult;
                }
                integration.access_token = refreshResult.accessToken;
            }

            // Set credentials and get profile
            this.oauth2Client.setCredentials({
                access_token: integration.access_token
            });

            const oauth2 = google.oauth2({ version: 'v2', auth: this.oauth2Client });
            const profileResponse = await oauth2.userinfo.get();

            return {
                success: true,
                profile: profileResponse.data
            };

        } catch (error) {
            logger.error('Failed to get Google profile', {
                error: error.message,
                userId,
                stack: error.stack
            });

            return {
                success: false,
                error: 'Failed to retrieve Google profile',
                errorCode: 'PROFILE_ERROR'
            };
        }
    }

    /**
     * Generate secure state parameter for CSRF protection
     */
    generateStateParameter(organizationId, userId) {
        const stateData = {
            organizationId,
            userId,
            timestamp: Date.now(),
            nonce: crypto.randomBytes(16).toString('hex')
        };

        const stateString = Buffer.from(JSON.stringify(stateData)).toString('base64');
        const signature = crypto
            .createHmac('sha256', process.env.STATE_SECRET || process.env.JWT_SECRET)
            .update(stateString)
            .digest('hex');

        return `${stateString}.${signature}`;
    }

    /**
     * Verify state parameter to prevent CSRF attacks
     */
    async verifyStateParameter(state, organizationId) {
        try {
            const [stateString, signature] = state.split('.');

            if (!stateString || !signature) {
                return { valid: false, reason: 'Invalid state format' };
            }

            // Verify signature
            const expectedSignature = crypto
                .createHmac('sha256', process.env.STATE_SECRET || process.env.JWT_SECRET)
                .update(stateString)
                .digest('hex');

            if (signature !== expectedSignature) {
                return { valid: false, reason: 'Invalid state signature' };
            }

            // Decode and validate state data
            const stateData = JSON.parse(Buffer.from(stateString, 'base64').toString());

            // Check timestamp (valid for 10 minutes)
            const maxAge = 10 * 60 * 1000; // 10 minutes
            if (Date.now() - stateData.timestamp > maxAge) {
                return { valid: false, reason: 'State parameter expired' };
            }

            // Check organization ID
            if (stateData.organizationId !== organizationId) {
                return { valid: false, reason: 'Organization ID mismatch' };
            }

            return {
                valid: true,
                userId: stateData.userId,
                organizationId: stateData.organizationId
            };

        } catch (error) {
            logger.error('State parameter verification failed', {
                error: error.message,
                state: state ? 'present' : 'missing'
            });

            return { valid: false, reason: 'State verification error' };
        }
    }

    /**
     * Validate email for organization domain
     */
    async validateEmailForOrganization(email, organizationId) {
        const client = await pool.connect();

        try {
            // Get organization OAuth settings
            const orgQuery = `
                SELECT
                    oauth_settings,
                    allowed_domains,
                    email
                FROM organizations
                WHERE id = $1
            `;

            const orgResult = await client.query(orgQuery, [organizationId]);

            if (orgResult.rows.length === 0) {
                return { valid: false, reason: 'Organization not found' };
            }

            const organization = orgResult.rows[0];
            const settings = organization.oauth_settings || {};

            // Check if OAuth is enabled for this organization
            if (!settings.googleOAuthEnabled) {
                return { valid: false, reason: 'Google OAuth not enabled for organization' };
            }

            // Check allowed domains
            const emailDomain = email.split('@')[1];
            const allowedDomains = organization.allowed_domains || [];

            if (allowedDomains.length > 0 && !allowedDomains.includes(emailDomain)) {
                return { valid: false, reason: 'Email domain not authorized' };
            }

            // Check if specific email is in organization
            if (settings.requireExistingUser) {
                const userQuery = `
                    SELECT id FROM users
                    WHERE email = $1 AND org_id = $2 AND status = 'active'
                `;

                const userResult = await client.query(userQuery, [email, organizationId]);

                if (userResult.rows.length === 0) {
                    return { valid: false, reason: 'User not found in organization' };
                }
            }

            return { valid: true };

        } catch (error) {
            logger.error('Email validation failed', {
                error: error.message,
                email,
                organizationId
            });

            return { valid: false, reason: 'Validation error' };
        } finally {
            client.release();
        }
    }

    /**
     * Get organization OAuth settings
     */
    async getOrganizationOAuthSettings(organizationId) {
        const client = await pool.connect();

        try {
            const query = `
                SELECT oauth_settings
                FROM organizations
                WHERE id = $1
            `;

            const result = await client.query(query, [organizationId]);

            if (result.rows.length === 0) {
                return {
                    allowAutoUserCreation: false,
                    requireExistingUser: true,
                    googleOAuthEnabled: false
                };
            }

            const settings = result.rows[0].oauth_settings || {};

            return {
                allowAutoUserCreation: settings.allowAutoUserCreation || false,
                requireExistingUser: settings.requireExistingUser !== false,
                googleOAuthEnabled: settings.googleOAuthEnabled || false,
                allowedDomains: settings.allowedDomains || []
            };

        } catch (error) {
            logger.error('Failed to get OAuth settings', {
                error: error.message,
                organizationId
            });

            return {
                allowAutoUserCreation: false,
                requireExistingUser: true,
                googleOAuthEnabled: false
            };
        } finally {
            client.release();
        }
    }

    /**
     * Generate username from email
     */
    generateUsernameFromEmail(email) {
        const localPart = email.split('@')[0];
        const cleanUsername = localPart.replace(/[^a-zA-Z0-9]/g, '');
        const timestamp = Date.now().toString().slice(-4);
        return `${cleanUsername}${timestamp}`;
    }

    /**
     * Log OAuth related events
     */
    async logOAuthEvent(userId, eventType, metadata = {}) {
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
                'oauth_login_success': 'info',
                'oauth_disconnected': 'info',
                'oauth_token_refresh': 'info',
                'oauth_error': 'medium'
            };

            await client.query(logQuery, [
                userId,
                eventType,
                'oauth_integration',
                userId,
                JSON.stringify(metadata),
                metadata.ipAddress || null,
                metadata.userAgent || null,
                severityMap[eventType] || 'medium'
            ]);

        } catch (error) {
            logger.error('Failed to log OAuth event', {
                error: error.message,
                userId,
                eventType
            });
        } finally {
            client.release();
        }
    }

    /**
     * Get OAuth integration status for user
     */
    async getOAuthStatus(userId) {
        const client = await pool.connect();

        try {
            const statusQuery = `
                SELECT
                    provider,
                    provider_email,
                    provider_name,
                    is_active,
                    first_login_at,
                    last_login_at,
                    token_expires_at
                FROM oauth_integrations
                WHERE user_id = $1 AND is_active = true
            `;

            const result = await client.query(statusQuery, [userId]);

            return {
                success: true,
                integrations: result.rows.map(row => ({
                    provider: row.provider,
                    email: row.provider_email,
                    name: row.provider_name,
                    isActive: row.is_active,
                    firstLoginAt: row.first_login_at,
                    lastLoginAt: row.last_login_at,
                    tokenExpiresAt: row.token_expires_at
                }))
            };

        } catch (error) {
            logger.error('Failed to get OAuth status', {
                error: error.message,
                userId
            });

            return {
                success: false,
                error: 'Failed to retrieve OAuth status'
            };
        } finally {
            client.release();
        }
    }
}

export default new GoogleOAuthService();