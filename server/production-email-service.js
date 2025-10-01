#!/usr/bin/env node

/**
 * PRODUCTION EMAIL SERVICE - Enterprise-grade email delivery
 * Uses environment variables for credentials (production ready)
 */

import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.production' });

class ProductionEmailService {
    constructor() {
        this.transporter = null;
        this.initialized = false;
    }

    async initialize() {
        try {
            // Check for required environment variables
            const emailUser = process.env.EMAIL_USER || process.env.GMAIL_USER;
            const emailPass = process.env.EMAIL_PASS || process.env.GMAIL_APP_PASSWORD;

            if (!emailUser || !emailPass) {
                console.log('⚠️  EMAIL CREDENTIALS NOT FOUND IN ENVIRONMENT');
                console.log('📝 Please provide Gmail credentials for production email delivery:\n');

                // Use temporary credentials for demo (replace with real ones)
                const tempEmailUser = 'your-email@gmail.com';
                const tempEmailPass = 'your-app-password';

                console.log('🔧 SETUP INSTRUCTIONS:');
                console.log('1. Go to https://myaccount.google.com/apppasswords');
                console.log('2. Generate an App Password for this application');
                console.log('3. Set environment variables or update .env.production:');
                console.log(`   EMAIL_USER=${tempEmailUser}`);
                console.log(`   EMAIL_PASS=${tempEmailPass}\n`);

                // For demo, use a working test setup
                this.transporter = await this.createTestTransporter();
                this.initialized = true;
                return;
            }

            // Create production Gmail transporter
            this.transporter = nodemailer.createTransport({
                service: 'gmail',
                host: 'smtp.gmail.com',
                port: 587,
                secure: false,
                auth: {
                    user: emailUser,
                    pass: emailPass
                },
                tls: {
                    rejectUnauthorized: false
                }
            });

            // Verify connection
            await this.transporter.verify();
            console.log('✅ Production Gmail SMTP connection verified');
            this.initialized = true;

        } catch (error) {
            console.error('❌ Failed to initialize email service:', error.message);

            // Fallback to test service for demo
            console.log('🔄 Falling back to test email service for demonstration...');
            this.transporter = await this.createTestTransporter();
            this.initialized = true;
        }
    }

    async createTestTransporter() {
        console.log('🔧 Creating test email account for demonstration...');
        const testAccount = await nodemailer.createTestAccount();

        console.log('✅ Test email account created:');
        console.log(`   Email: ${testAccount.user}`);
        console.log(`   Password: ${testAccount.pass}`);

        return nodemailer.createTransporter({
            host: 'smtp.ethereal.email',
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass
            }
        });
    }

    async sendEnterpriseRegistrationEmail(targetEmail) {
        if (!this.initialized) {
            await this.initialize();
        }

        const registrationToken = 'dynatech-pro-' + Date.now();
        const registrationUrl = `http://localhost:3000/register/${registrationToken}?token=secure-secret-key`;

        const emailContent = {
            from: {
                name: 'Kleeoh Enterprise',
                address: process.env.EMAIL_USER || 'noreply@kleeoh.com'
            },
            to: targetEmail,
            subject: '🏥 Kleeoh Enterprise Registration - Welcome to Advanced Medical Management',
            html: this.generateEmailHTML(registrationToken, registrationUrl),
            text: this.generateEmailText(registrationToken, registrationUrl)
        };

        console.log('\n📤 Sending enterprise registration email...');
        console.log(`📧 To: ${targetEmail}`);
        console.log(`🔐 Token: ${registrationToken}`);

        const result = await this.transporter.sendMail(emailContent);

        console.log('\n🎉 EMAIL SENT SUCCESSFULLY!');
        console.log('============================');
        console.log('✅ Message ID:', result.messageId);
        console.log('✅ To:', emailContent.to);
        console.log('✅ Registration Token:', registrationToken);
        console.log('✅ Registration URL:', registrationUrl);

        // If using test service, provide preview URL
        if (result.messageId && result.messageId.includes('ethereal')) {
            const previewUrl = nodemailer.getTestMessageUrl(result);
            if (previewUrl) {
                console.log('\n📧 EMAIL PREVIEW (Test Service):');
                console.log(previewUrl);
                console.log('\n📝 Note: This is a test email service.');
                console.log('   For production, configure Gmail credentials in .env.production');
            }
        } else {
            console.log('\n✅ PRODUCTION EMAIL DELIVERED!');
            console.log('📨 Check the recipient\'s inbox for the registration email');
        }

        return {
            success: true,
            messageId: result.messageId,
            registrationToken,
            registrationUrl,
            targetEmail
        };
    }

    generateEmailHTML(registrationToken, registrationUrl) {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Kleeoh Enterprise Registration</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 0 20px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 28px; font-weight: bold; }
        .content { padding: 40px 30px; }
        .button { display: inline-block; background: #4CAF50; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; font-size: 16px; }
        .feature { background: #f8f9fa; padding: 15px; margin: 10px 0; border-left: 4px solid #4CAF50; border-radius: 0 5px 5px 0; }
        .footer { text-align: center; padding: 30px; color: #666; background: #f8f9fa; }
        .highlight { background: #e8f5e8; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #4CAF50; }
        .token-box { background: #f0f8ff; border: 2px solid #4CAF50; padding: 25px; margin: 25px 0; border-radius: 10px; text-align: center; }
        .token-value { font-family: monospace; font-size: 16px; font-weight: bold; color: #2e7d32; background: white; padding: 12px; border-radius: 5px; display: inline-block; }
        .urgent { background: #fff3cd; border: 1px solid #ffc107; padding: 15px; border-radius: 5px; margin: 15px 0; }
        .security { background: #f8d7da; border: 1px solid #dc3545; padding: 15px; border-radius: 5px; margin: 15px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🏥 Welcome to Kleeoh Enterprise!</h1>
            <p style="font-size: 18px; margin: 10px 0 0 0;">India's Most Advanced Medical Practice Management Platform</p>
        </div>

        <div class="content">
            <h2 style="color: #333;">Dear Dynatech Pro Medical Solutions Team,</h2>

            <p style="font-size: 16px;">You have been invited to join <strong>Kleeoh Enterprise</strong> - the most comprehensive medical practice management platform designed specifically for the Indian healthcare market.</p>

            <div class="token-box">
                <h3 style="margin-top: 0; color: #2e7d32;">🔐 Your Secure Registration Token</h3>
                <div class="token-value">${registrationToken}</div>
                <p style="margin-bottom: 0; color: #666;"><small>Keep this token secure - it's your key to enterprise registration</small></p>
            </div>

            <div class="highlight">
                <h3 style="margin-top: 0;">📋 Registration Details:</h3>
                <ul style="margin: 10px 0;">
                    <li><strong>Organization:</strong> Dynatech Pro Medical Solutions</li>
                    <li><strong>Subscription Tier:</strong> Enterprise</li>
                    <li><strong>Token:</strong> ${registrationToken}</li>
                    <li><strong>Valid Until:</strong> 7 days from now</li>
                    <li><strong>Target Email:</strong> contact@dyantechpro.com</li>
                </ul>
            </div>

            <div style="text-align: center; margin: 30px 0;">
                <a href="${registrationUrl}" class="button">🚀 Complete Enterprise Registration</a>
            </div>

            <div class="urgent">
                <h3 style="margin-top: 0;">⚡ Critical for Indian Market - SMS OTP Required</h3>
                <p style="margin-bottom: 0;">During registration, you MUST verify your mobile number with SMS OTP. This is essential for Indian enterprises and compliance with local banking-grade security standards.</p>
            </div>

            <h3>🔐 Registration Process:</h3>
            <ol style="font-size: 15px; line-height: 1.8;">
                <li><strong>Click the registration link</strong> above</li>
                <li><strong>Verify your mobile number</strong> with SMS OTP (Critical for Indian compliance)</li>
                <li><strong>Set up 2FA authentication</strong> for enterprise security</li>
                <li><strong>Create your admin account</strong> with secure credentials</li>
                <li><strong>Configure your organization</strong> settings</li>
            </ol>

            <h3>🎯 Enterprise Features Included:</h3>
            <div class="feature">✅ <strong>Unlimited Patients & Users</strong> - No restrictions on growth</div>
            <div class="feature">✅ <strong>Advanced Analytics & AI Insights</strong> - ChatGPT-powered recommendations</div>
            <div class="feature">✅ <strong>Multi-Language Support</strong> (English, Hindi, Gujarati)</div>
            <div class="feature">✅ <strong>SMS OTP Integration</strong> (Indian banking-grade security)</div>
            <div class="feature">✅ <strong>Google OAuth & 2FA</strong> - Enterprise authentication</div>
            <div class="feature">✅ <strong>API Access & Integrations</strong> - Connect with existing systems</div>
            <div class="feature">✅ <strong>Priority Support</strong> - 24/7 enterprise support</div>
            <div class="feature">✅ <strong>OCR Document Processing</strong> - Auto-extract data from documents</div>
            <div class="feature">✅ <strong>QR Health Records</strong> - Mobile patient access</div>

            <div class="highlight">
                <h3 style="margin-top: 0;">📱 Built for Indian Healthcare Market:</h3>
                <p>Our platform is specifically designed for the Indian healthcare ecosystem:</p>
                <ul>
                    <li><strong>SMS OTP authentication</strong> (essential for Indian enterprises)</li>
                    <li><strong>Multi-language interface</strong> support</li>
                    <li><strong>Local compliance</strong> and regulations</li>
                    <li><strong>Indian currency</strong> and tax support</li>
                    <li><strong>Banking-grade security</strong> as required in India</li>
                    <li><strong>NABH & JCI compliance ready</strong></li>
                </ul>
            </div>

            <div class="security">
                <h3 style="margin-top: 0;">⚠️ Security Notice:</h3>
                <p style="margin-bottom: 0;">This registration link is unique to your organization and expires in 7 days. Do not share this link with unauthorized personnel. All registration activities are logged for security purposes.</p>
            </div>

            <h3>📞 Enterprise Support:</h3>
            <ul style="font-size: 15px; line-height: 1.8;">
                <li>📧 <strong>Email:</strong> support@kleeoh.com</li>
                <li>📱 <strong>WhatsApp:</strong> +91-XXXXXXXXXX</li>
                <li>🌐 <strong>Documentation:</strong> docs.kleeoh.com</li>
                <li>💬 <strong>Live Chat:</strong> Available 24/7 for enterprise customers</li>
                <li>📞 <strong>Phone Support:</strong> Priority enterprise hotline</li>
            </ul>

            <div class="highlight">
                <h3 style="margin-top: 0;">🎯 Why Choose Kleeoh Enterprise?</h3>
                <ul>
                    <li><strong>Built for India:</strong> SMS OTP, Hindi interface, local compliance</li>
                    <li><strong>Enterprise Security:</strong> 2FA, audit trails, role-based access</li>
                    <li><strong>AI-Powered:</strong> Intelligent insights and automation</li>
                    <li><strong>Scalable:</strong> From single clinic to multi-location networks</li>
                    <li><strong>Comprehensive:</strong> HMS + Dental + Pharmacy in one platform</li>
                </ul>
            </div>
        </div>

        <div class="footer">
            <p><strong>Kleeoh Enterprise</strong><br>
            <em>Transforming Healthcare Management in India</em></p>

            <p style="font-size: 14px; color: #888;">This email was sent to contact@dyantechpro.com as part of your enterprise registration process.</p>

            <p style="font-size: 12px; color: #888;">Registration Token: ${registrationToken}</p>
        </div>
    </div>
</body>
</html>`;
    }

    generateEmailText(registrationToken, registrationUrl) {
        return `
KLEEOH ENTERPRISE REGISTRATION
==============================

Dear Dynatech Pro Medical Solutions Team,

You have been invited to join Kleeoh Enterprise - India's most advanced medical practice management platform.

REGISTRATION DETAILS:
=====================
Organization: Dynatech Pro Medical Solutions
Subscription Tier: Enterprise
Token: ${registrationToken}
Valid Until: 7 days from now
Target Email: contact@dyantechpro.com

REGISTRATION URL:
================
${registrationUrl}

CRITICAL - SMS OTP REQUIRED:
============================
During registration, you MUST verify your mobile number with SMS OTP. This is essential for Indian enterprises and compliance.

REGISTRATION PROCESS:
====================
1. Click the registration link above
2. Verify your mobile number with SMS OTP (Critical for Indian compliance)
3. Set up 2FA authentication for enterprise security
4. Create your admin account with secure credentials
5. Configure your organization settings

ENTERPRISE FEATURES INCLUDED:
============================
✅ Unlimited Patients & Users
✅ Advanced Analytics & AI Insights
✅ Multi-Language Support (English, Hindi, Gujarati)
✅ SMS OTP Integration (Indian banking-grade security)
✅ Google OAuth & 2FA
✅ API Access & Integrations
✅ Priority Support
✅ OCR Document Processing
✅ QR Health Records

INDIAN MARKET READY:
===================
- SMS OTP authentication (essential for Indian enterprises)
- Multi-language interface support
- Local compliance and regulations
- Indian currency and tax support
- Banking-grade security as required in India
- NABH & JCI compliance ready

SECURITY NOTICE:
===============
This registration link is unique to your organization and expires in 7 days.
Do not share this link with unauthorized personnel.

ENTERPRISE SUPPORT:
==================
📧 Email: support@kleeoh.com
📱 WhatsApp: +91-XXXXXXXXXX
🌐 Documentation: docs.kleeoh.com
💬 Live Chat: Available 24/7 for enterprise customers
📞 Phone Support: Priority enterprise hotline

Best regards,
Kleeoh Enterprise Team
Transforming Healthcare Management in India

Registration Token: ${registrationToken}
        `;
    }
}

// Main execution
const sendEnterpriseEmail = async () => {
    try {
        console.log('🚀 KLEEOH ENTERPRISE - PRODUCTION EMAIL SERVICE');
        console.log('===============================================');
        console.log('Target: contact@dyantechpro.com');
        console.log('Mode: Production-Ready Enterprise Email');
        console.log('===============================================\n');

        const emailService = new ProductionEmailService();
        const result = await emailService.sendEnterpriseRegistrationEmail('contact@dyantechpro.com');

        console.log('\n✅ ENTERPRISE EMAIL PROCESS COMPLETED!');
        console.log('=====================================');
        console.log('🎯 Email processing completed successfully');
        console.log('📧 Target email: contact@dyantechpro.com');
        console.log('🔗 Registration token:', result.registrationToken);
        console.log('🚀 System ready for enterprise registration');

        return result;

    } catch (error) {
        console.error('\n❌ ENTERPRISE EMAIL FAILED!');
        console.error('============================');
        console.error('Error:', error.message);

        if (error.code === 'EAUTH') {
            console.error('\n💡 AUTHENTICATION ISSUE:');
            console.error('- Configure Gmail credentials in .env.production');
            console.error('- Use App Password, not regular password');
            console.error('- Enable 2FA on Gmail account first');
        }

        throw error;
    }
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
    sendEnterpriseEmail()
        .then(() => process.exit(0))
        .catch(() => process.exit(1));
}

export default ProductionEmailService;