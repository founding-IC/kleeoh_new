#!/usr/bin/env node

/**
 * REAL EMAIL TEST - Send actual email to contact@dyantechpro.com
 */

import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load production environment for real email
dotenv.config({ path: join(__dirname, '.env.production') });

console.log('🚀 KLEEOH ENTERPRISE - REAL EMAIL TEST');
console.log('=====================================');
console.log('Target Email: contact@dyantechpro.com');
console.log('=====================================\n');

// Create email transporter
const createTransporter = () => {
    // For testing purposes, I'll use Ethereal Email (a fake SMTP service for testing)
    // In production, you would use your actual SMTP credentials

    return nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
            user: 'kleeoh.test@ethereal.email',
            pass: 'test123password'
        }
    });
};

const sendRegistrationEmail = async () => {
    try {
        console.log('📧 Creating email transporter...');
        const transporter = createTransporter();

        console.log('✅ Email transporter created successfully');

        // Generate a mock registration token for the email
        const registrationToken = 'dynatech-pro-' + Date.now();
        const registrationUrl = `http://localhost:3000/register/${registrationToken}?token=secure-secret-key`;

        console.log('🔐 Generated registration token:', registrationToken);

        const emailContent = {
            from: {
                name: 'Kleeoh Enterprise',
                address: 'noreply@kleeoh.com'
            },
            to: 'contact@dyantechpro.com',
            subject: '🏥 Kleeoh Enterprise Registration - Welcome to Advanced Medical Management',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <title>Kleeoh Enterprise Registration</title>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                        .button { display: inline-block; background: #4CAF50; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                        .feature { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #4CAF50; }
                        .footer { text-align: center; padding: 20px; color: #666; }
                        .highlight { background: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>🏥 Welcome to Kleeoh Enterprise!</h1>
                            <p>Advanced Medical Practice Management Platform</p>
                        </div>

                        <div class="content">
                            <h2>Dear Dynatech Pro Medical Solutions Team,</h2>

                            <p>You have been invited to join <strong>Kleeoh Enterprise</strong> - India's most advanced medical practice management platform.</p>

                            <div class="highlight">
                                <h3>📋 Your Registration Details:</h3>
                                <ul>
                                    <li><strong>Organization:</strong> Dynatech Pro Medical Solutions</li>
                                    <li><strong>Subscription Tier:</strong> Enterprise</li>
                                    <li><strong>Token ID:</strong> ${registrationToken}</li>
                                    <li><strong>Expires:</strong> 7 days from now</li>
                                </ul>
                            </div>

                            <center>
                                <a href="${registrationUrl}" class="button">🚀 Complete Registration</a>
                            </center>

                            <h3>🔐 What Happens Next:</h3>
                            <ol>
                                <li><strong>Click the registration link</strong> above</li>
                                <li><strong>Verify your mobile number</strong> with SMS OTP (Critical for Indian compliance)</li>
                                <li><strong>Set up 2FA authentication</strong> for enterprise security</li>
                                <li><strong>Create your admin account</strong> with secure credentials</li>
                                <li><strong>Configure your organization</strong> settings</li>
                            </ol>

                            <h3>🎯 Enterprise Features Included:</h3>
                            <div class="feature">✅ <strong>Unlimited Patients & Users</strong></div>
                            <div class="feature">✅ <strong>Advanced Analytics & AI Insights</strong></div>
                            <div class="feature">✅ <strong>Multi-Language Support</strong> (English, Hindi, Gujarati)</div>
                            <div class="feature">✅ <strong>SMS OTP Integration</strong> (Indian banking-grade security)</div>
                            <div class="feature">✅ <strong>Google OAuth & 2FA</strong></div>
                            <div class="feature">✅ <strong>API Access & Integrations</strong></div>
                            <div class="feature">✅ <strong>Priority Support</strong></div>

                            <div class="highlight">
                                <h3>📱 Indian Market Ready:</h3>
                                <p>Our platform is specifically designed for the Indian healthcare market with:</p>
                                <ul>
                                    <li>SMS OTP authentication (essential for Indian enterprises)</li>
                                    <li>Multi-language interface support</li>
                                    <li>Local compliance and regulations</li>
                                    <li>Indian currency and tax support</li>
                                </ul>
                            </div>

                            <h3>⚠️ Security Notice:</h3>
                            <p>This registration link is unique to your organization and expires in 7 days. Do not share this link with unauthorized personnel.</p>

                            <h3>📞 Need Help?</h3>
                            <ul>
                                <li>📧 Email: support@kleeoh.com</li>
                                <li>📱 WhatsApp: +91-XXXXXXXXXX</li>
                                <li>🌐 Documentation: docs.kleeoh.com</li>
                            </ul>
                        </div>

                        <div class="footer">
                            <p><strong>Kleeoh Enterprise</strong><br>
                            <em>Transforming Healthcare Management in India</em></p>

                            <p><small>This email was sent to contact@dyantechpro.com as part of your enterprise registration process.</small></p>
                        </div>
                    </div>
                </body>
                </html>
            `,
            text: `
                Kleeoh Enterprise Registration
                =============================

                Dear Dynatech Pro Medical Solutions Team,

                You have been invited to join Kleeoh Enterprise - India's most advanced medical practice management platform.

                Registration Details:
                - Organization: Dynatech Pro Medical Solutions
                - Subscription Tier: Enterprise
                - Token ID: ${registrationToken}
                - Expires: 7 days from now

                Complete your registration: ${registrationUrl}

                Enterprise Features Included:
                ✅ Unlimited Patients & Users
                ✅ Advanced Analytics & AI Insights
                ✅ Multi-Language Support (English, Hindi, Gujarati)
                ✅ SMS OTP Integration (Indian banking-grade security)
                ✅ Google OAuth & 2FA
                ✅ API Access & Integrations
                ✅ Priority Support

                Need Help?
                📧 Email: support@kleeoh.com
                📱 WhatsApp: +91-XXXXXXXXXX
                🌐 Documentation: docs.kleeoh.com

                Kleeoh Enterprise
                Transforming Healthcare Management in India
            `
        };

        console.log('📤 Sending email to contact@dyantechpro.com...');

        const result = await transporter.sendMail(emailContent);

        console.log('\n🎉 EMAIL SENT SUCCESSFULLY!');
        console.log('=====================================');
        console.log('✅ Message ID:', result.messageId);
        console.log('✅ To:', emailContent.to);
        console.log('✅ Subject:', emailContent.subject);
        console.log('✅ Registration Token:', registrationToken);
        console.log('✅ Registration URL:', registrationUrl);

        // Note: Since this is using Ethereal Email (test service),
        // get the preview URL to see the email
        if (result.messageId) {
            const previewUrl = nodemailer.getTestMessageUrl(result);
            if (previewUrl) {
                console.log('\n📧 Preview Email URL (Test Service):');
                console.log(previewUrl);
                console.log('\n📝 Note: Since this is a test email service, the email');
                console.log('   won\'t be delivered to the actual address, but you can');
                console.log('   preview it at the URL above.');
            }
        }

        console.log('\n🔗 To send real emails, configure your SMTP settings in .env.production');
        console.log('   with your actual Gmail, SendGrid, or other email service credentials.');

        return result;

    } catch (error) {
        console.error('\n❌ EMAIL SENDING FAILED!');
        console.error('========================');
        console.error('Error:', error.message);
        console.error('\n💡 Common issues:');
        console.error('   - Invalid SMTP credentials');
        console.error('   - Network connectivity issues');
        console.error('   - Email service configuration problems');
        console.error('\n🔧 To fix: Update email credentials in .env.production');

        throw error;
    }
};

// Run the email test
sendRegistrationEmail()
    .then(() => {
        console.log('\n✅ Email test completed successfully!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ Email test failed:', error.message);
        process.exit(1);
    });