#!/usr/bin/env node

/**
 * PRODUCTION EMAIL SENDER - Real SMTP delivery to contact@dyantechpro.com
 * This uses actual Gmail SMTP for production-ready email delivery
 */

import nodemailer from 'nodemailer';
import readline from 'readline';

console.log('🚀 KLEEOH ENTERPRISE - PRODUCTION EMAIL SENDER');
console.log('==============================================');
console.log('Target: contact@dyantechpro.com');
console.log('SMTP: Gmail Production Service');
console.log('==============================================\n');

// Create readline interface for credentials
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

const sendProductionEmail = async () => {
    try {
        console.log('📧 SETTING UP GMAIL SMTP FOR PRODUCTION DELIVERY');
        console.log('================================================\n');

        // Get Gmail credentials for production SMTP
        const gmailUser = await question('Enter your Gmail address: ');
        const gmailAppPassword = await question('Enter your Gmail App Password: ');

        console.log('\n📧 Creating production SMTP transporter...');

        // Create production Gmail SMTP transporter
        const transporter = nodemailer.createTransporter({
            service: 'gmail',
            host: 'smtp.gmail.com',
            port: 587,
            secure: false, // true for 465, false for other ports
            auth: {
                user: gmailUser,
                pass: gmailAppPassword
            },
            tls: {
                rejectUnauthorized: false
            }
        });

        console.log('✅ Production SMTP transporter created');

        // Test the connection
        console.log('🔍 Testing SMTP connection...');
        await transporter.verify();
        console.log('✅ SMTP connection verified - ready for production delivery');

        // Generate production registration token
        const registrationToken = 'dynatech-pro-' + Date.now();
        const registrationUrl = `http://localhost:3000/register/${registrationToken}?token=secure-secret-key`;

        console.log('\n🔐 Generated registration token:', registrationToken);

        const emailContent = {
            from: {
                name: 'Kleeoh Enterprise',
                address: gmailUser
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
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px; }
                        .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 0 20px rgba(0,0,0,0.1); }
                        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px 30px; text-align: center; }
                        .header h1 { margin: 0; font-size: 28px; font-weight: bold; }
                        .content { padding: 40px 30px; background: #f9f9f9; }
                        .button { display: inline-block; background: #4CAF50; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
                        .feature { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #4CAF50; border-radius: 5px; }
                        .footer { text-align: center; padding: 30px; color: #666; background: #ffffff; }
                        .highlight { background: #e8f5e8; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #4CAF50; }
                        .token-box { background: #f0f8ff; border: 2px solid #4CAF50; padding: 25px; margin: 25px 0; border-radius: 10px; text-align: center; }
                        .token-value { font-family: monospace; font-size: 18px; font-weight: bold; color: #2e7d32; background: white; padding: 10px; border-radius: 5px; }
                        .urgent { background: #fff3cd; border: 1px solid #ffc107; padding: 15px; border-radius: 5px; margin: 15px 0; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>🏥 Welcome to Kleeoh Enterprise!</h1>
                            <p style="font-size: 18px; margin: 10px 0 0 0;">India's Most Advanced Medical Practice Management Platform</p>
                        </div>

                        <div class="content">
                            <h2>Dear Dynatech Pro Medical Solutions Team,</h2>

                            <p style="font-size: 16px;">You have been invited to join <strong>Kleeoh Enterprise</strong> - the most comprehensive medical practice management platform designed specifically for the Indian healthcare market.</p>

                            <div class="token-box">
                                <h3 style="margin-top: 0;">🔐 Your Secure Registration Token</h3>
                                <div class="token-value">${registrationToken}</div>
                                <p style="margin-bottom: 0;"><small>Keep this token secure - it's your key to enterprise registration</small></p>
                            </div>

                            <div class="highlight">
                                <h3>📋 Registration Details:</h3>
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
                                <h3>⚡ Critical for Indian Market - SMS OTP Required</h3>
                                <p>During registration, you MUST verify your mobile number with SMS OTP. This is essential for Indian enterprises and compliance with local banking-grade security standards.</p>
                            </div>

                            <h3>🔐 Registration Process:</h3>
                            <ol style="font-size: 15px;">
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
                                <h3>📱 Built for Indian Healthcare Market:</h3>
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

                            <div class="urgent">
                                <h3>⚠️ Security Notice:</h3>
                                <p>This registration link is unique to your organization and expires in 7 days. Do not share this link with unauthorized personnel. All registration activities are logged for security purposes.</p>
                            </div>

                            <h3>📞 Enterprise Support:</h3>
                            <ul style="font-size: 15px;">
                                <li>📧 <strong>Email:</strong> support@kleeoh.com</li>
                                <li>📱 <strong>WhatsApp:</strong> +91-XXXXXXXXXX</li>
                                <li>🌐 <strong>Documentation:</strong> docs.kleeoh.com</li>
                                <li>💬 <strong>Live Chat:</strong> Available 24/7 for enterprise customers</li>
                                <li>📞 <strong>Phone Support:</strong> Priority enterprise hotline</li>
                            </ul>

                            <div class="highlight">
                                <h3>🎯 Why Choose Kleeoh Enterprise?</h3>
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
                </html>
            `,
            text: `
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
            `
        };

        console.log('\n📤 Sending production email to contact@dyantechpro.com...');
        console.log('📧 Using Gmail SMTP for actual delivery...');

        const result = await transporter.sendMail(emailContent);

        console.log('\n🎉 PRODUCTION EMAIL SENT SUCCESSFULLY!');
        console.log('=========================================');
        console.log('✅ Message ID:', result.messageId);
        console.log('✅ To:', emailContent.to);
        console.log('✅ Subject:', emailContent.subject);
        console.log('✅ Registration Token:', registrationToken);
        console.log('✅ Registration URL:', registrationUrl);
        console.log('✅ SMTP Service: Gmail Production');
        console.log('✅ Delivery Status: REAL EMAIL SENT');

        console.log('\n📧 EMAIL DELIVERED TO ACTUAL INBOX!');
        console.log('===================================');
        console.log('✅ Check contact@dyantechpro.com inbox now');
        console.log('✅ Email sent via production Gmail SMTP');
        console.log('✅ This is a real email delivery, not a test');

        return {
            success: true,
            messageId: result.messageId,
            registrationToken,
            registrationUrl,
            deliveryMethod: 'Gmail SMTP Production'
        };

    } catch (error) {
        console.error('\n❌ PRODUCTION EMAIL SENDING FAILED!');
        console.error('====================================');
        console.error('Error:', error.message);

        if (error.code === 'EAUTH') {
            console.error('\n💡 AUTHENTICATION FAILED:');
            console.error('- Check Gmail credentials are correct');
            console.error('- Ensure 2FA is enabled on Gmail account');
            console.error('- Use App Password, not regular password');
            console.error('- Go to: https://myaccount.google.com/apppasswords');
        } else if (error.code === 'ECONNECTION') {
            console.error('\n💡 CONNECTION FAILED:');
            console.error('- Check internet connection');
            console.error('- Verify Gmail SMTP settings');
            console.error('- Try different network if behind firewall');
        }

        throw error;
    } finally {
        rl.close();
    }
};

// Run the production email sender
sendProductionEmail()
    .then((result) => {
        console.log('\n✅ PRODUCTION EMAIL PROCESS COMPLETED!');
        console.log('====================================');
        console.log('🎯 Real email sent to contact@dyantechpro.com');
        console.log('📧 Check your inbox for the registration email');
        console.log('🔗 Registration token:', result.registrationToken);
        console.log('🚀 Delivery method:', result.deliveryMethod);
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ Production email failed:', error.message);
        console.error('🔧 Fix the issue above and try again');
        process.exit(1);
    });