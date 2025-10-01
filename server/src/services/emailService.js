import nodemailer from 'nodemailer';
import logger from '../utils/logger.js';

class EmailService {
    constructor() {
        this.transporter = null;
        this.initialized = false;
        this.initializeTransporter();
    }

    /**
     * Initialize email transporter with enterprise configuration
     */
    async initializeTransporter() {
        try {
            // Configuration for different email providers
            const emailConfig = {
                gmail: {
                    service: 'gmail',
                    auth: {
                        user: process.env.GMAIL_USER,
                        pass: process.env.GMAIL_APP_PASSWORD
                    }
                },
                smtp: {
                    host: process.env.SMTP_HOST || 'smtp.gmail.com',
                    port: parseInt(process.env.SMTP_PORT) || 587,
                    secure: process.env.SMTP_SECURE === 'true' || false,
                    auth: {
                        user: process.env.SMTP_USER,
                        pass: process.env.SMTP_PASSWORD
                    }
                },
                ses: {
                    host: 'email-smtp.us-east-1.amazonaws.com',
                    port: 587,
                    secure: false,
                    auth: {
                        user: process.env.AWS_SES_ACCESS_KEY,
                        pass: process.env.AWS_SES_SECRET_KEY
                    }
                }
            };

            const emailProvider = process.env.EMAIL_PROVIDER || 'smtp';
            const config = emailConfig[emailProvider];

            if (!config) {
                throw new Error(`Unsupported email provider: ${emailProvider}`);
            }

            this.transporter = nodemailer.createTransporter(config);

            // Verify connection
            await this.transporter.verify();
            this.initialized = true;

            logger.info('Email service initialized successfully', {
                provider: emailProvider,
                host: config.host || config.service
            });

        } catch (error) {
            logger.error('Failed to initialize email service', {
                error: error.message,
                provider: process.env.EMAIL_PROVIDER || 'smtp'
            });

            // Initialize mock transporter for development
            if (process.env.NODE_ENV === 'development') {
                this.transporter = nodemailer.createTransporter({
                    streamTransport: true,
                    newline: 'unix',
                    buffer: true
                });
                this.initialized = true;
                logger.warn('Using mock email transporter for development');
            }
        }
    }

    /**
     * Send email with enterprise-grade features
     */
    async sendEmail(emailOptions) {
        if (!this.initialized) {
            await this.initializeTransporter();
        }

        if (!this.transporter) {
            throw new Error('Email service not initialized');
        }

        try {
            const mailOptions = {
                from: {
                    name: 'Kleeoh Enterprise',
                    address: process.env.FROM_EMAIL || 'noreply@kleeoh.com'
                },
                to: emailOptions.to,
                subject: emailOptions.subject,
                html: emailOptions.html,
                text: emailOptions.text,
                attachments: emailOptions.attachments || [],
                headers: {
                    'X-Priority': '1',
                    'X-MSMail-Priority': 'High',
                    'X-Mailer': 'Kleeoh Enterprise System',
                    'X-Auto-Response-Suppress': 'All'
                }
            };

            // Add tracking headers for analytics
            if (emailOptions.trackingId) {
                mailOptions.headers['X-Tracking-ID'] = emailOptions.trackingId;
            }

            const info = await this.transporter.sendMail(mailOptions);

            logger.info('Email sent successfully', {
                to: emailOptions.to,
                subject: emailOptions.subject,
                messageId: info.messageId,
                trackingId: emailOptions.trackingId
            });

            return {
                success: true,
                messageId: info.messageId,
                response: info.response,
                envelope: info.envelope
            };

        } catch (error) {
            logger.error('Failed to send email', {
                error: error.message,
                to: emailOptions.to,
                subject: emailOptions.subject,
                trackingId: emailOptions.trackingId
            });

            throw new Error(`Email sending failed: ${error.message}`);
        }
    }

    /**
     * Send registration invitation with tracking
     */
    async sendRegistrationInvitation(organizationData, registrationUrl, expiresAt) {
        const trackingId = `reg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        const emailTemplate = {
            to: organizationData.contactEmail,
            subject: `🏥 Kleeoh Enterprise Registration - ${organizationData.name}`,
            html: this.generateRegistrationTemplate(organizationData, registrationUrl, expiresAt),
            trackingId
        };

        try {
            const result = await this.sendEmail(emailTemplate);

            // Log invitation sent for audit
            logger.info('Registration invitation sent', {
                organizationName: organizationData.name,
                contactEmail: organizationData.contactEmail,
                subscriptionTier: organizationData.subscriptionTier,
                trackingId,
                messageId: result.messageId
            });

            return {
                ...result,
                trackingId
            };

        } catch (error) {
            logger.error('Failed to send registration invitation', {
                error: error.message,
                organizationName: organizationData.name,
                contactEmail: organizationData.contactEmail
            });
            throw error;
        }
    }

    /**
     * Generate professional registration email template
     */
    generateRegistrationTemplate(organizationData, registrationUrl, expiresAt) {
        const formattedExpiry = new Date(expiresAt).toLocaleDateString('en-IN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Asia/Kolkata'
        });

        return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Kleeoh Enterprise Registration</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    line-height: 1.6;
                    color: #333;
                    background-color: #f5f5f5;
                }
                .container {
                    max-width: 600px;
                    margin: 0 auto;
                    background: white;
                    border-radius: 12px;
                    overflow: hidden;
                    box-shadow: 0 4px 15px rgba(0,0,0,0.1);
                }
                .header {
                    background: linear-gradient(135deg, #1565c0, #1976d2, #42a5f5);
                    color: white;
                    padding: 40px 30px;
                    text-align: center;
                }
                .header h1 {
                    font-size: 28px;
                    margin-bottom: 10px;
                    font-weight: 600;
                }
                .header p {
                    font-size: 16px;
                    opacity: 0.9;
                }
                .content {
                    padding: 40px 30px;
                }
                .greeting {
                    font-size: 18px;
                    margin-bottom: 25px;
                    color: #1565c0;
                    font-weight: 500;
                }
                .intro {
                    margin-bottom: 30px;
                    font-size: 16px;
                    line-height: 1.7;
                }
                .details-card {
                    background: #f8f9fa;
                    border: 1px solid #e9ecef;
                    border-radius: 8px;
                    padding: 25px;
                    margin: 25px 0;
                }
                .details-card h3 {
                    color: #1565c0;
                    margin-bottom: 15px;
                    font-size: 18px;
                }
                .details-list {
                    list-style: none;
                }
                .details-list li {
                    padding: 8px 0;
                    border-bottom: 1px solid #e9ecef;
                    display: flex;
                    justify-content: space-between;
                }
                .details-list li:last-child {
                    border-bottom: none;
                }
                .details-list strong {
                    color: #495057;
                }
                .cta-section {
                    text-align: center;
                    margin: 35px 0;
                }
                .cta-button {
                    display: inline-block;
                    background: linear-gradient(135deg, #1565c0, #1976d2);
                    color: white;
                    padding: 15px 35px;
                    text-decoration: none;
                    border-radius: 8px;
                    font-weight: 600;
                    font-size: 16px;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 15px rgba(21, 101, 192, 0.3);
                }
                .cta-button:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(21, 101, 192, 0.4);
                }
                .security-notice {
                    background: #fff3cd;
                    border: 1px solid #ffeaa7;
                    border-radius: 8px;
                    padding: 20px;
                    margin: 25px 0;
                }
                .security-notice h4 {
                    color: #856404;
                    margin-bottom: 10px;
                    font-size: 16px;
                }
                .security-notice ul {
                    color: #856404;
                    margin-left: 20px;
                }
                .features-section {
                    margin: 30px 0;
                }
                .features-section h3 {
                    color: #1565c0;
                    margin-bottom: 15px;
                    font-size: 18px;
                }
                .features-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                    gap: 15px;
                    margin: 20px 0;
                }
                .feature-item {
                    background: #f8f9fa;
                    padding: 15px;
                    border-radius: 6px;
                    border-left: 4px solid #1976d2;
                }
                .support-section {
                    background: #e3f2fd;
                    border-radius: 8px;
                    padding: 20px;
                    margin: 25px 0;
                }
                .support-section h4 {
                    color: #1565c0;
                    margin-bottom: 15px;
                }
                .support-list {
                    list-style: none;
                }
                .support-list li {
                    padding: 5px 0;
                    font-size: 15px;
                }
                .footer {
                    background: #263238;
                    color: #b0bec5;
                    text-align: center;
                    padding: 30px;
                    font-size: 14px;
                }
                .footer p {
                    margin: 5px 0;
                }
                .footer strong {
                    color: white;
                }
                @media (max-width: 600px) {
                    .container { margin: 10px; }
                    .header { padding: 30px 20px; }
                    .content { padding: 30px 20px; }
                    .details-card { padding: 20px; }
                    .features-grid { grid-template-columns: 1fr; }
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🏥 Welcome to Kleeoh Enterprise</h1>
                    <p>Your secure healthcare management platform awaits</p>
                </div>

                <div class="content">
                    <div class="greeting">
                        Namaste ${organizationData.name} Team! 🙏
                    </div>

                    <div class="intro">
                        We're excited to welcome you to Kleeoh Enterprise - India's most comprehensive medical practice management platform. You have been specially invited to join our exclusive enterprise community.
                    </div>

                    <div class="details-card">
                        <h3>📋 Your Registration Details</h3>
                        <ul class="details-list">
                            <li>
                                <strong>Organization:</strong>
                                <span>${organizationData.name}</span>
                            </li>
                            <li>
                                <strong>Type:</strong>
                                <span>${organizationData.type}</span>
                            </li>
                            <li>
                                <strong>Subscription Tier:</strong>
                                <span>${organizationData.subscriptionTier}</span>
                            </li>
                            <li>
                                <strong>Contact Email:</strong>
                                <span>${organizationData.contactEmail}</span>
                            </li>
                            <li>
                                <strong>Link Expires:</strong>
                                <span>${formattedExpiry}</span>
                            </li>
                        </ul>
                    </div>

                    <div class="cta-section">
                        <a href="${registrationUrl}" class="cta-button">
                            🚀 Complete Your Registration
                        </a>
                        <p style="margin-top: 15px; color: #666; font-size: 14px;">
                            Click the button above to access your secure registration portal
                        </p>
                    </div>

                    <div class="security-notice">
                        <h4>🔒 Security & Privacy Notice</h4>
                        <p style="margin-bottom: 10px;">Your security is our top priority. Please note:</p>
                        <ul>
                            <li>This is a private, secure registration link valid for 7 days</li>
                            <li>Do not share this link with unauthorized personnel</li>
                            <li>Complete registration from a trusted device and network</li>
                            <li>Contact our security team immediately if you suspect any misuse</li>
                        </ul>
                    </div>

                    <div class="features-section">
                        <h3>🌟 Enterprise Features Included</h3>
                        <div class="features-grid">
                            <div class="feature-item">
                                <strong>🏥 Complete HMS</strong><br>
                                Full Hospital Management System with OPD, IPD, and billing
                            </div>
                            <div class="feature-item">
                                <strong>🦷 Dental Management</strong><br>
                                Specialized dental practice tools and treatment planning
                            </div>
                            <div class="feature-item">
                                <strong>💊 Pharmacy System</strong><br>
                                Comprehensive inventory and sales management
                            </div>
                            <div class="feature-item">
                                <strong>🤖 AI Insights</strong><br>
                                ChatGPT-powered clinical and business analytics
                            </div>
                            <div class="feature-item">
                                <strong>📱 QR Health Records</strong><br>
                                Mobile-accessible patient health records
                            </div>
                            <div class="feature-item">
                                <strong>🔍 OCR Processing</strong><br>
                                Automated document scanning and data extraction
                            </div>
                            <div class="feature-item">
                                <strong>📊 Advanced Analytics</strong><br>
                                Real-time business intelligence and reporting
                            </div>
                            <div class="feature-item">
                                <strong>🔐 Enterprise Security</strong><br>
                                Bank-grade security with audit trails
                            </div>
                        </div>
                    </div>

                    <div class="support-section">
                        <h4>💬 Need Help? Our Enterprise Support Team is Ready</h4>
                        <ul class="support-list">
                            <li>📧 <strong>Email:</strong> enterprise@kleeoh.com</li>
                            <li>📱 <strong>Phone:</strong> +91-9999-KLEEOH (+91-9999-553364)</li>
                            <li>💬 <strong>WhatsApp:</strong> +91-9999-553364</li>
                            <li>🌐 <strong>Support Portal:</strong> support.kleeoh.com</li>
                            <li>⏰ <strong>Hours:</strong> 24/7 for Enterprise customers</li>
                        </ul>
                    </div>

                    <div style="text-align: center; margin: 30px 0; padding: 20px; background: #f8f9fa; border-radius: 8px;">
                        <p style="font-size: 16px; color: #1565c0; font-weight: 500;">
                            🎯 Ready to transform your healthcare practice?
                        </p>
                        <p style="color: #666; margin-top: 10px;">
                            Join 1000+ healthcare providers who trust Kleeoh Enterprise
                        </p>
                    </div>
                </div>

                <div class="footer">
                    <p><strong>© 2024 Kleeoh Enterprise</strong></p>
                    <p>All rights reserved | Made with ❤️ in India</p>
                    <p style="margin-top: 15px;">
                        This invitation was sent to ${organizationData.contactEmail}
                    </p>
                    <p>
                        If you didn't request this registration, please ignore this email or
                        contact our security team at security@kleeoh.com
                    </p>
                </div>
            </div>
        </body>
        </html>
        `;
    }

    /**
     * Send 2FA setup email
     */
    async send2FASetupEmail(userEmail, qrCodeUrl, backupCodes) {
        const emailTemplate = {
            to: userEmail,
            subject: '🔐 Kleeoh Enterprise - 2FA Setup Required',
            html: this.generate2FASetupTemplate(userEmail, qrCodeUrl, backupCodes)
        };

        return await this.sendEmail(emailTemplate);
    }

    /**
     * Generate 2FA setup email template
     */
    generate2FASetupTemplate(userEmail, qrCodeUrl, backupCodes) {
        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>2FA Setup - Kleeoh Enterprise</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #1976d2; color: white; padding: 20px; text-align: center; }
                .content { padding: 30px; background: #f9f9f9; }
                .qr-code { text-align: center; margin: 20px 0; }
                .backup-codes { background: #fff; border: 1px solid #ddd; padding: 15px; margin: 20px 0; }
                .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; margin: 20px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🔐 Two-Factor Authentication Setup</h1>
                </div>
                <div class="content">
                    <h2>Secure Your Account</h2>
                    <p>To complete your enterprise registration, please set up Two-Factor Authentication (2FA):</p>

                    <h3>Step 1: Install Authenticator App</h3>
                    <p>Download Google Authenticator, Authy, or any compatible TOTP app on your smartphone.</p>

                    <h3>Step 2: Scan QR Code</h3>
                    <div class="qr-code">
                        <img src="${qrCodeUrl}" alt="2FA QR Code" style="max-width: 200px;">
                    </div>

                    <h3>Step 3: Save Backup Codes</h3>
                    <div class="backup-codes">
                        <h4>Emergency Backup Codes (Save these securely!):</h4>
                        <ul>
                            ${backupCodes.map(code => `<li><code>${code}</code></li>`).join('')}
                        </ul>
                    </div>

                    <div class="warning">
                        <strong>⚠️ Important:</strong>
                        <ul>
                            <li>Store backup codes in a secure location</li>
                            <li>Each backup code can only be used once</li>
                            <li>Keep your authenticator app synchronized</li>
                        </ul>
                    </div>
                </div>
            </div>
        </body>
        </html>
        `;
    }

    /**
     * Send welcome email after successful registration
     */
    async sendWelcomeEmail(organizationData, userCredentials) {
        const emailTemplate = {
            to: organizationData.contactEmail,
            subject: '🎉 Welcome to Kleeoh Enterprise - Getting Started Guide',
            html: this.generateWelcomeTemplate(organizationData, userCredentials)
        };

        return await this.sendEmail(emailTemplate);
    }

    /**
     * Generate welcome email template
     */
    generateWelcomeTemplate(organizationData, userCredentials) {
        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Welcome to Kleeoh Enterprise</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #1976d2, #42a5f5); color: white; padding: 30px; text-align: center; }
                .content { padding: 30px; background: #f9f9f9; }
                .credentials { background: #e3f2fd; border: 1px solid #bbdefb; padding: 20px; margin: 20px 0; }
                .steps { background: white; border: 1px solid #ddd; padding: 20px; margin: 20px 0; }
                .button { display: inline-block; background: #1976d2; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🎉 Welcome to Kleeoh Enterprise!</h1>
                    <p>Your healthcare management platform is ready</p>
                </div>
                <div class="content">
                    <h2>Congratulations, ${organizationData.name}!</h2>
                    <p>Your enterprise registration is complete. Here's everything you need to get started:</p>

                    <div class="credentials">
                        <h3>🔑 Your Login Credentials</h3>
                        <p><strong>Email:</strong> ${userCredentials.email}</p>
                        <p><strong>Organization ID:</strong> ${organizationData.orgCode}</p>
                        <p><strong>Dashboard URL:</strong> ${process.env.CLIENT_URL}/dashboard</p>
                    </div>

                    <div class="steps">
                        <h3>🚀 Quick Start Guide</h3>
                        <ol>
                            <li><strong>Login:</strong> Access your dashboard using the credentials above</li>
                            <li><strong>Setup:</strong> Complete organization profile and preferences</li>
                            <li><strong>Users:</strong> Add team members and assign roles</li>
                            <li><strong>Data:</strong> Import existing patient data (if any)</li>
                            <li><strong>Training:</strong> Schedule training sessions with our team</li>
                        </ol>
                    </div>

                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.CLIENT_URL}/dashboard" class="button">Access Your Dashboard</a>
                    </div>

                    <h3>🎓 Training & Support</h3>
                    <p>Our enterprise success team will contact you within 24 hours to:</p>
                    <ul>
                        <li>Schedule personalized onboarding sessions</li>
                        <li>Provide advanced training materials</li>
                        <li>Configure custom workflows for your practice</li>
                        <li>Set up integrations with your existing systems</li>
                    </ul>

                    <p><strong>Enterprise Support:</strong> Available 24/7 at enterprise@kleeoh.com</p>
                </div>
            </div>
        </body>
        </html>
        `;
    }

    /**
     * Test email configuration
     */
    async testConfiguration() {
        try {
            if (!this.initialized) {
                await this.initializeTransporter();
            }

            const testEmail = {
                to: process.env.TEST_EMAIL || 'test@kleeoh.com',
                subject: 'Kleeoh Enterprise - Email Service Test',
                html: '<h1>Email service is working correctly!</h1><p>This is a test email from Kleeoh Enterprise system.</p>'
            };

            const result = await this.sendEmail(testEmail);

            logger.info('Email service test completed', {
                success: result.success,
                messageId: result.messageId
            });

            return result;

        } catch (error) {
            logger.error('Email service test failed', {
                error: error.message
            });
            throw error;
        }
    }
}

export default new EmailService();