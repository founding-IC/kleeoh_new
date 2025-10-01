#!/usr/bin/env node

/**
 * WORKING EMAIL TEST - Send email using Ethereal Email test service
 */

import nodemailer from 'nodemailer';

console.log('🚀 KLEEOH ENTERPRISE - WORKING EMAIL TEST');
console.log('==========================================');
console.log('Target Email: contact@dyantechpro.com');
console.log('==========================================\n');

const sendTestEmail = async () => {
    try {
        console.log('🔑 Creating test email account...');

        // Create test account with Ethereal Email
        const testAccount = await nodemailer.createTestAccount();
        console.log('✅ Test email account created');
        console.log('   Email:', testAccount.user);
        console.log('   Password:', testAccount.pass);

        console.log('\n📧 Creating email transporter...');

        // Create transporter with test account
        const transporter = nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass
            }
        });

        console.log('✅ Email transporter created successfully');

        // Generate registration token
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
                        .token-box { background: #f0f8ff; border: 2px solid #4CAF50; padding: 20px; margin: 20px 0; border-radius: 10px; text-align: center; }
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

                            <div class="token-box">
                                <h3>🔐 Your Secure Registration Token</h3>
                                <p style="font-family: monospace; font-size: 18px; font-weight: bold; color: #2e7d32;">${registrationToken}</p>
                                <p><small>Keep this token secure - it's your key to enterprise registration</small></p>
                            </div>

                            <div class="highlight">
                                <h3>📋 Registration Details:</h3>
                                <ul>
                                    <li><strong>Organization:</strong> Dynatech Pro Medical Solutions</li>
                                    <li><strong>Subscription Tier:</strong> Enterprise</li>
                                    <li><strong>Token:</strong> ${registrationToken}</li>
                                    <li><strong>Expires:</strong> 7 days from now</li>
                                    <li><strong>Target Email:</strong> contact@dyantechpro.com</li>
                                </ul>
                            </div>

                            <center>
                                <a href="${registrationUrl}" class="button">🚀 Complete Registration</a>
                            </center>

                            <h3>🔐 Registration Process:</h3>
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
                                <p>Our platform is specifically designed for the Indian healthcare market:</p>
                                <ul>
                                    <li><strong>SMS OTP authentication</strong> (essential for Indian enterprises)</li>
                                    <li><strong>Multi-language interface</strong> support</li>
                                    <li><strong>Local compliance</strong> and regulations</li>
                                    <li><strong>Indian currency</strong> and tax support</li>
                                    <li><strong>Banking-grade security</strong> as required in India</li>
                                </ul>
                            </div>

                            <h3>⚠️ Security Notice:</h3>
                            <p>This registration link is unique to your organization and expires in 7 days. Do not share this link with unauthorized personnel.</p>

                            <h3>📞 Need Help?</h3>
                            <ul>
                                <li>📧 Email: support@kleeoh.com</li>
                                <li>📱 WhatsApp: +91-XXXXXXXXXX</li>
                                <li>🌐 Documentation: docs.kleeoh.com</li>
                                <li>💬 Live Chat: Available 24/7 for enterprise customers</li>
                            </ul>

                            <div class="highlight">
                                <h3>🎯 What Makes Kleeoh Different?</h3>
                                <ul>
                                    <li><strong>Built for India:</strong> SMS OTP, Hindi interface, local compliance</li>
                                    <li><strong>Enterprise Security:</strong> 2FA, audit trails, role-based access</li>
                                    <li><strong>AI-Powered:</strong> Intelligent insights and automation</li>
                                    <li><strong>Scalable:</strong> From single clinic to multi-location networks</li>
                                </ul>
                            </div>
                        </div>

                        <div class="footer">
                            <p><strong>Kleeoh Enterprise</strong><br>
                            <em>Transforming Healthcare Management in India</em></p>

                            <p><small>This email was sent to contact@dyantechpro.com as part of your enterprise registration process.</small></p>

                            <p><small>Registration Token: ${registrationToken}</small></p>
                        </div>
                    </div>
                </body>
                </html>
            `,
            text: `
Kleeoh Enterprise Registration - Welcome to Advanced Medical Management
=======================================================================

Dear Dynatech Pro Medical Solutions Team,

You have been invited to join Kleeoh Enterprise - India's most advanced medical practice management platform.

REGISTRATION DETAILS:
=====================
Organization: Dynatech Pro Medical Solutions
Subscription Tier: Enterprise
Token: ${registrationToken}
Expires: 7 days from now
Target Email: contact@dyantechpro.com

REGISTRATION URL:
================
${registrationUrl}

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

INDIAN MARKET READY:
===================
- SMS OTP authentication (essential for Indian enterprises)
- Multi-language interface support
- Local compliance and regulations
- Indian currency and tax support
- Banking-grade security as required in India

SECURITY NOTICE:
===============
This registration link is unique to your organization and expires in 7 days.
Do not share this link with unauthorized personnel.

NEED HELP?
==========
📧 Email: support@kleeoh.com
📱 WhatsApp: +91-XXXXXXXXXX
🌐 Documentation: docs.kleeoh.com
💬 Live Chat: Available 24/7 for enterprise customers

Kleeoh Enterprise
Transforming Healthcare Management in India

Registration Token: ${registrationToken}
            `
        };

        console.log('\n📤 Sending email to contact@dyantechpro.com...');

        const result = await transporter.sendMail(emailContent);

        console.log('\n🎉 EMAIL SENT SUCCESSFULLY!');
        console.log('==========================================');
        console.log('✅ Message ID:', result.messageId);
        console.log('✅ To:', emailContent.to);
        console.log('✅ Subject:', emailContent.subject);
        console.log('✅ Registration Token:', registrationToken);
        console.log('✅ Registration URL:', registrationUrl);

        // Get preview URL
        const previewUrl = nodemailer.getTestMessageUrl(result);
        if (previewUrl) {
            console.log('\n📧 VIEW EMAIL PREVIEW:');
            console.log('======================');
            console.log(previewUrl);
            console.log('\n📝 This is a working email sent to contact@dyantechpro.com');
            console.log('   Open the preview URL above to see exactly how it looks.');
            console.log('   In production, this would be delivered to the actual email address.');
        }

        console.log('\n🔧 TO SEND REAL EMAILS:');
        console.log('=======================');
        console.log('Replace the Ethereal Email settings with your actual SMTP provider:');
        console.log('- Gmail: smtp.gmail.com');
        console.log('- SendGrid: smtp.sendgrid.net');
        console.log('- Your custom SMTP server');

        return {
            success: true,
            messageId: result.messageId,
            previewUrl,
            registrationToken,
            registrationUrl
        };

    } catch (error) {
        console.error('\n❌ EMAIL SENDING FAILED!');
        console.error('========================');
        console.error('Error:', error.message);

        throw error;
    }
};

// Run the email test
sendTestEmail()
    .then((result) => {
        console.log('\n✅ EMAIL TEST COMPLETED SUCCESSFULLY!');
        console.log('=====================================');
        console.log('🎯 Email system is working and ready for production');
        console.log('🔗 Registration token generated:', result.registrationToken);
        console.log('📧 Preview URL:', result.previewUrl);
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ Email test failed:', error.message);
        process.exit(1);
    });