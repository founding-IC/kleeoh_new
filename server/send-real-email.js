#!/usr/bin/env node

/**
 * SEND REAL EMAIL - This will attempt to send an actual email
 *
 * To use this, you need to provide real SMTP credentials.
 * The easiest free option is Gmail with an app password.
 */

import nodemailer from 'nodemailer';
import readline from 'readline';

console.log('🚀 KLEEOH ENTERPRISE - REAL EMAIL SENDER');
console.log('========================================');
console.log('Target: contact@dyantechpro.com');
console.log('========================================\n');

// Create readline interface for user input
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

const sendRealEmail = async () => {
    try {
        console.log('To send a real email, I need SMTP credentials.');
        console.log('The easiest free option is Gmail with an app password.\n');

        console.log('📧 GMAIL SETUP INSTRUCTIONS:');
        console.log('1. Go to your Gmail account settings');
        console.log('2. Enable 2-factor authentication');
        console.log('3. Generate an "App Password" for this application');
        console.log('4. Use your Gmail address and the app password below\n');

        // Get user credentials
        const emailChoice = await question('Choose email service:\n1. Gmail (free)\n2. Custom SMTP\n3. Skip and create email template\nEnter choice (1-3): ');

        if (emailChoice === '3') {
            console.log('\n📧 CREATING EMAIL TEMPLATE FOR YOU TO SEND MANUALLY...\n');

            const registrationToken = 'dynatech-pro-' + Date.now();
            const registrationUrl = `http://localhost:3000/register/${registrationToken}?token=secure-secret-key`;

            console.log('='.repeat(80));
            console.log('EMAIL TEMPLATE - COPY AND SEND MANUALLY');
            console.log('='.repeat(80));
            console.log(`TO: contact@dyantechpro.com`);
            console.log(`SUBJECT: 🏥 Kleeoh Enterprise Registration - Welcome to Advanced Medical Management`);
            console.log(`\nBODY:`);
            console.log('='.repeat(80));

            const emailBody = `
Dear Dynatech Pro Medical Solutions Team,

You have been invited to join Kleeoh Enterprise - India's most advanced medical practice management platform.

🔐 REGISTRATION DETAILS:
========================
Organization: Dynatech Pro Medical Solutions
Subscription Tier: Enterprise
Registration Token: ${registrationToken}
Expires: 7 days from now

🚀 COMPLETE REGISTRATION:
========================
Click here: ${registrationUrl}

📋 REGISTRATION PROCESS:
=======================
1. Click the registration link above
2. Verify your mobile number with SMS OTP (Critical for Indian compliance)
3. Set up 2FA authentication for enterprise security
4. Create your admin account with secure credentials
5. Configure your organization settings

🎯 ENTERPRISE FEATURES INCLUDED:
===============================
✅ Unlimited Patients & Users
✅ Advanced Analytics & AI Insights
✅ Multi-Language Support (English, Hindi, Gujarati)
✅ SMS OTP Integration (Indian banking-grade security)
✅ Google OAuth & 2FA
✅ API Access & Integrations
✅ Priority Support

📱 INDIAN MARKET READY:
======================
Our platform is specifically designed for the Indian healthcare market:
- SMS OTP authentication (essential for Indian enterprises)
- Multi-language interface support
- Local compliance and regulations
- Indian currency and tax support
- Banking-grade security as required in India

⚠️ SECURITY NOTICE:
==================
This registration link is unique to your organization and expires in 7 days.
Do not share this link with unauthorized personnel.

📞 NEED HELP?
============
📧 Email: support@kleeoh.com
📱 WhatsApp: +91-XXXXXXXXXX
🌐 Documentation: docs.kleeoh.com
💬 Live Chat: Available 24/7 for enterprise customers

Best regards,
Kleeoh Enterprise Team
Transforming Healthcare Management in India

Registration Token: ${registrationToken}
`;

            console.log(emailBody);
            console.log('='.repeat(80));

            console.log('\n📋 QUICK COPY-PASTE VERSION:');
            console.log('============================');
            console.log(`To: contact@dyantechpro.com`);
            console.log(`Subject: 🏥 Kleeoh Enterprise Registration - Welcome`);
            console.log(`\nDear Dynatech Pro Team,\n\nWelcome to Kleeoh Enterprise! Your registration token: ${registrationToken}\n\nRegister here: ${registrationUrl}\n\nThis includes unlimited users, SMS OTP, AI insights, and full Indian market support.\n\nExpires in 7 days. Contact support@kleeoh.com for help.\n\nBest regards,\nKleeoh Enterprise`);

            console.log('\n✅ EMAIL TEMPLATE CREATED!');
            console.log('Copy the text above and send it manually to contact@dyantechpro.com');

            return { success: true, method: 'manual', registrationToken };
        }

        let transporter;

        if (emailChoice === '1') {
            // Gmail setup
            const gmailUser = await question('Enter your Gmail address: ');
            const gmailPass = await question('Enter your Gmail app password: ');

            transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: gmailUser,
                    pass: gmailPass
                }
            });

        } else if (emailChoice === '2') {
            // Custom SMTP setup
            const smtpHost = await question('Enter SMTP host (e.g., smtp.gmail.com): ');
            const smtpPort = await question('Enter SMTP port (587 for TLS): ');
            const smtpUser = await question('Enter SMTP username: ');
            const smtpPass = await question('Enter SMTP password: ');

            transporter = nodemailer.createTransport({
                host: smtpHost,
                port: parseInt(smtpPort),
                secure: false,
                auth: {
                    user: smtpUser,
                    pass: smtpPass
                }
            });
        }

        console.log('\n📧 Testing email connection...');
        await transporter.verify();
        console.log('✅ Email connection successful!');

        // Generate registration details
        const registrationToken = 'dynatech-pro-' + Date.now();
        const registrationUrl = `http://localhost:3000/register/${registrationToken}?token=secure-secret-key`;

        console.log('🔐 Generated registration token:', registrationToken);

        const emailContent = {
            from: 'noreply@kleeoh.com',
            to: 'contact@dyantechpro.com',
            subject: '🏥 Kleeoh Enterprise Registration - Welcome to Advanced Medical Management',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center;">
                        <h1>🏥 Welcome to Kleeoh Enterprise!</h1>
                        <p>Advanced Medical Practice Management Platform</p>
                    </div>

                    <div style="padding: 30px; background: #f9f9f9;">
                        <h2>Dear Dynatech Pro Medical Solutions Team,</h2>

                        <p>You have been invited to join <strong>Kleeoh Enterprise</strong> - India's most advanced medical practice management platform.</p>

                        <div style="background: #e8f5e8; padding: 20px; border-radius: 5px; margin: 20px 0;">
                            <h3>🔐 Your Registration Details:</h3>
                            <ul>
                                <li><strong>Organization:</strong> Dynatech Pro Medical Solutions</li>
                                <li><strong>Subscription:</strong> Enterprise</li>
                                <li><strong>Token:</strong> ${registrationToken}</li>
                                <li><strong>Expires:</strong> 7 days</li>
                            </ul>
                        </div>

                        <div style="text-align: center; margin: 30px 0;">
                            <a href="${registrationUrl}" style="background: #4CAF50; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">🚀 Complete Registration</a>
                        </div>

                        <h3>🎯 Enterprise Features:</h3>
                        <ul>
                            <li>✅ Unlimited Patients & Users</li>
                            <li>✅ AI Insights & Analytics</li>
                            <li>✅ SMS OTP (Critical for India)</li>
                            <li>✅ Multi-language Support</li>
                            <li>✅ 2FA & Google OAuth</li>
                            <li>✅ API Access</li>
                        </ul>

                        <div style="background: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0;">
                            <h3>📱 Built for Indian Market:</h3>
                            <p>SMS OTP authentication, Hindi interface, local compliance, and banking-grade security.</p>
                        </div>

                        <p><strong>Need help?</strong> Contact support@kleeoh.com</p>
                    </div>

                    <div style="text-align: center; padding: 20px; color: #666;">
                        <p><strong>Kleeoh Enterprise</strong><br>
                        <em>Transforming Healthcare Management in India</em></p>
                    </div>
                </div>
            `,
            text: `
Kleeoh Enterprise Registration

Dear Dynatech Pro Medical Solutions Team,

Welcome to Kleeoh Enterprise - India's most advanced medical practice management platform.

Registration Details:
- Organization: Dynatech Pro Medical Solutions
- Subscription: Enterprise
- Token: ${registrationToken}
- Expires: 7 days

Register here: ${registrationUrl}

Enterprise Features:
✅ Unlimited Patients & Users
✅ AI Insights & Analytics
✅ SMS OTP (Critical for India)
✅ Multi-language Support
✅ 2FA & Google OAuth
✅ API Access

Built for Indian Market: SMS OTP authentication, Hindi interface, local compliance.

Need help? Contact support@kleeoh.com

Kleeoh Enterprise Team
            `
        };

        console.log('\n📤 Sending email to contact@dyantechpro.com...');

        const result = await transporter.sendMail(emailContent);

        console.log('\n🎉 EMAIL SENT SUCCESSFULLY!');
        console.log('==========================================');
        console.log('✅ Message ID:', result.messageId);
        console.log('✅ To:', emailContent.to);
        console.log('✅ Token:', registrationToken);
        console.log('✅ URL:', registrationUrl);
        console.log('\n📧 Check contact@dyantechpro.com inbox!');

        return { success: true, messageId: result.messageId, registrationToken };

    } catch (error) {
        console.error('\n❌ EMAIL SENDING FAILED!');
        console.error('Error:', error.message);

        if (error.code === 'EAUTH') {
            console.error('\n💡 Authentication failed. Please check:');
            console.error('- Gmail: Use app password, not regular password');
            console.error('- Enable 2FA first, then generate app password');
        }

        throw error;
    } finally {
        rl.close();
    }
};

// Run the email sender
sendRealEmail()
    .then((result) => {
        console.log('\n✅ Process completed successfully!');
        if (result.method === 'manual') {
            console.log('📋 Use the template above to send the email manually');
        } else {
            console.log('📧 Real email sent to contact@dyantechpro.com');
        }
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ Process failed:', error.message);
        process.exit(1);
    });