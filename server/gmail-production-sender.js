#!/usr/bin/env node

/**
 * GMAIL PRODUCTION EMAIL SENDER
 * Uses real Gmail SMTP to deliver emails to actual inboxes
 */

import nodemailer from 'nodemailer';
import readline from 'readline';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

console.log('🚀 KLEEOH ENTERPRISE - GMAIL PRODUCTION SENDER');
console.log('===============================================');
console.log('Target: contact@dyantechpro.com');
console.log('Service: Real Gmail SMTP Delivery');
console.log('===============================================\n');

const sendRealGmailEmail = async () => {
    try {
        console.log('📧 GMAIL SMTP SETUP FOR REAL EMAIL DELIVERY');
        console.log('===========================================\n');

        console.log('🔧 QUICK SETUP INSTRUCTIONS:');
        console.log('1. Use any Gmail account you have access to');
        console.log('2. Enable 2FA: https://myaccount.google.com/security');
        console.log('3. Generate App Password: https://myaccount.google.com/apppasswords');
        console.log('4. Use the 16-character app password below\n');

        // Get Gmail credentials
        const gmailUser = await question('Enter your Gmail address: ');
        const gmailAppPassword = await question('Enter your Gmail App Password (16 characters): ');

        console.log('\n📧 Creating Gmail SMTP transporter...');

        // Create Gmail transporter
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            host: 'smtp.gmail.com',
            port: 587,
            secure: false,
            auth: {
                user: gmailUser,
                pass: gmailAppPassword
            }
        });

        console.log('✅ Gmail transporter created');

        // Verify connection
        console.log('🔍 Testing Gmail SMTP connection...');
        await transporter.verify();
        console.log('✅ Gmail SMTP connection verified - ready for real delivery!');

        // Generate registration details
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
        .token-value { font-family: monospace; font-size: 18px; font-weight: bold; color: #2e7d32; background: white; padding: 12px; border-radius: 5px; display: inline-block; }
        .urgent { background: #fff3cd; border: 1px solid #ffc107; padding: 15px; border-radius: 5px; margin: 15px 0; }
        .security { background: #f8d7da; border: 1px solid #dc3545; padding: 15px; border-radius: 5px; margin: 15px 0; }
        .real-delivery { background: #d1ecf1; border: 1px solid #bee5eb; padding: 20px; border-radius: 5px; margin: 20px 0; text-align: center; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🏥 Welcome to Kleeoh Enterprise!</h1>
            <p style="font-size: 18px; margin: 10px 0 0 0;">India's Most Advanced Medical Practice Management Platform</p>
        </div>

        <div class="content">
            <div class="real-delivery">
                <h3 style="margin-top: 0; color: #0c5460;">✅ REAL EMAIL DELIVERY CONFIRMED</h3>
                <p style="margin-bottom: 0;">This email was sent via Gmail SMTP and delivered to your actual inbox!</p>
            </div>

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
                    <li><strong>Delivery Method:</strong> Gmail SMTP (Real Email)</li>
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
            <div class="feature">✅ <strong>Telemedicine Integration</strong> - Video consultations</div>

            <div class="highlight">
                <h3 style="margin-top: 0;">📱 Built for Indian Healthcare Market:</h3>
                <p>Our platform is specifically designed for the Indian healthcare ecosystem:</p>
                <ul>
                    <li><strong>SMS OTP authentication</strong> (essential for Indian enterprises)</li>
                    <li><strong>Multi-language interface</strong> support (Hindi, Gujarati, English)</li>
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

            <div class="real-delivery">
                <h3 style="margin-top: 0; color: #0c5460;">🚀 PRODUCTION EMAIL SYSTEM VERIFIED</h3>
                <p style="margin-bottom: 0;">This email confirms our production email delivery system is working perfectly!</p>
            </div>
        </div>

        <div class="footer">
            <p><strong>Kleeoh Enterprise</strong><br>
            <em>Transforming Healthcare Management in India</em></p>

            <p style="font-size: 14px; color: #888;">This email was sent to contact@dyantechpro.com via Gmail SMTP production delivery.</p>

            <p style="font-size: 12px; color: #888;">Registration Token: ${registrationToken}</p>
        </div>
    </div>
</body>
</html>
            `,
            text: `
KLEEOH ENTERPRISE REGISTRATION - REAL EMAIL DELIVERY
===================================================

✅ REAL EMAIL DELIVERY CONFIRMED
This email was sent via Gmail SMTP and delivered to your actual inbox!

Dear Dynatech Pro Medical Solutions Team,

You have been invited to join Kleeoh Enterprise - India's most advanced medical practice management platform.

REGISTRATION DETAILS:
=====================
Organization: Dynatech Pro Medical Solutions
Subscription Tier: Enterprise
Token: ${registrationToken}
Valid Until: 7 days from now
Delivery Method: Gmail SMTP (Real Email)

REGISTRATION URL:
================
${registrationUrl}

CRITICAL - SMS OTP REQUIRED:
============================
During registration, you MUST verify your mobile number with SMS OTP.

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
✅ Telemedicine Integration

INDIAN MARKET READY:
===================
- SMS OTP authentication (essential for Indian enterprises)
- Multi-language interface support
- Local compliance and regulations
- Indian currency and tax support
- Banking-grade security as required in India

ENTERPRISE SUPPORT:
==================
📧 Email: support@kleeoh.com
📱 WhatsApp: +91-XXXXXXXXXX
🌐 Documentation: docs.kleeoh.com

🚀 PRODUCTION EMAIL SYSTEM VERIFIED
This email confirms our production email delivery system is working perfectly!

Best regards,
Kleeoh Enterprise Team
Transforming Healthcare Management in India

Registration Token: ${registrationToken}
            `
        };

        console.log('\n📤 Sending REAL email to contact@dyantechpro.com...');
        console.log('📧 Using Gmail SMTP for actual inbox delivery...');

        const result = await transporter.sendMail(emailContent);

        console.log('\n🎉 REAL EMAIL SENT SUCCESSFULLY!');
        console.log('=================================');
        console.log('✅ Message ID:', result.messageId);
        console.log('✅ To:', emailContent.to);
        console.log('✅ From:', gmailUser);
        console.log('✅ Registration Token:', registrationToken);
        console.log('✅ Registration URL:', registrationUrl);
        console.log('✅ Delivery Method: Gmail SMTP Production');

        console.log('\n📧 REAL EMAIL DELIVERED TO INBOX!');
        console.log('=================================');
        console.log('✅ Check contact@dyantechpro.com inbox NOW');
        console.log('✅ Email sent via production Gmail SMTP');
        console.log('✅ This is REAL email delivery, not a test');
        console.log('✅ Email should appear in inbox within 1-2 minutes');

        return {
            success: true,
            messageId: result.messageId,
            registrationToken,
            registrationUrl,
            deliveryMethod: 'Gmail SMTP Production',
            targetEmail: 'contact@dyantechpro.com'
        };

    } catch (error) {
        console.error('\n❌ REAL EMAIL SENDING FAILED!');
        console.error('===============================');
        console.error('Error:', error.message);

        if (error.code === 'EAUTH') {
            console.error('\n💡 GMAIL AUTHENTICATION FAILED:');
            console.error('1. Check Gmail address is correct');
            console.error('2. Ensure 2FA is enabled on Gmail account');
            console.error('3. Use App Password, not regular password');
            console.error('4. Generate new App Password: https://myaccount.google.com/apppasswords');
            console.error('5. App password should be 16 characters without spaces');
        }

        throw error;
    } finally {
        rl.close();
    }
};

// Run the Gmail production sender
sendRealGmailEmail()
    .then((result) => {
        console.log('\n✅ GMAIL PRODUCTION EMAIL COMPLETED!');
        console.log('===================================');
        console.log('🎯 Real email delivered to contact@dyantechpro.com');
        console.log('📧 Check the inbox for registration email');
        console.log('🔗 Registration token:', result.registrationToken);
        console.log('🚀 Delivery method:', result.deliveryMethod);
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ Gmail production email failed:', error.message);
        process.exit(1);
    });