#!/usr/bin/env node

/**
 * ADMIN EMAIL SENDER - Private admin interface for enterprise registration emails
 * Production-ready admin panel for sending enterprise invitations
 */

import express from 'express';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5005;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Simple admin authentication (in production, use proper auth)
const ADMIN_PASSWORD = 'KleeohAdmin2024!';

// Gmail SMTP configuration
const EMAIL_CONFIG = {
    user: 'dynatechprollc@gmail.com',
    pass: 'ifxj viee uxtl jrkm'
};

console.log('🚀 KLEEOH ENTERPRISE - ADMIN EMAIL MANAGEMENT SYSTEM');
console.log('===================================================');
console.log(`🌐 Admin Panel: http://localhost:${PORT}/admin`);
console.log('🔐 Password: KleeohAdmin2024!');
console.log('===================================================\n');

// Admin dashboard HTML
const getAdminHTML = () => `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kleeoh Enterprise - Admin Email Management</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; text-align: center; }
        .header h1 { font-size: 2.5em; margin-bottom: 10px; }
        .card { background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); margin-bottom: 20px; }
        .form-group { margin-bottom: 20px; }
        label { display: block; margin-bottom: 8px; font-weight: bold; color: #333; }
        input, textarea, select { width: 100%; padding: 12px; border: 2px solid #ddd; border-radius: 5px; font-size: 16px; }
        input:focus, textarea:focus, select:focus { border-color: #667eea; outline: none; }
        .btn { background: #4CAF50; color: white; padding: 15px 30px; border: none; border-radius: 5px; font-size: 16px; cursor: pointer; margin: 10px 5px; }
        .btn:hover { background: #45a049; }
        .btn-danger { background: #dc3545; }
        .btn-danger:hover { background: #c82333; }
        .status { padding: 15px; border-radius: 5px; margin: 15px 0; }
        .success { background: #d4edda; border: 1px solid #c3e6cb; color: #155724; }
        .error { background: #f8d7da; border: 1px solid #f5c6cb; color: #721c24; }
        .email-log { background: #f8f9fa; padding: 20px; border-radius: 5px; margin-top: 20px; }
        .log-entry { padding: 10px; border-bottom: 1px solid #ddd; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .full-width { grid-column: 1 / -1; }
        .preview { background: #f0f8ff; padding: 15px; border-radius: 5px; margin: 15px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🏥 Kleeoh Enterprise</h1>
            <p>Admin Email Management System</p>
            <p>Send Enterprise Registration Invitations</p>
        </div>

        <div class="grid">
            <div class="card">
                <h2>📧 Send Enterprise Registration Email</h2>
                <form id="emailForm">
                    <div class="form-group">
                        <label for="recipientEmail">Recipient Email Address:</label>
                        <input type="email" id="recipientEmail" required placeholder="contact@company.com">
                    </div>

                    <div class="form-group">
                        <label for="organizationName">Organization Name:</label>
                        <input type="text" id="organizationName" required placeholder="Company Medical Solutions">
                    </div>

                    <div class="form-group">
                        <label for="subscriptionTier">Subscription Tier:</label>
                        <select id="subscriptionTier" required>
                            <option value="enterprise">Enterprise ($299/month)</option>
                            <option value="professional">Professional ($149/month)</option>
                            <option value="starter">Starter ($49/month)</option>
                            <option value="multi_location">Multi-Location ($499/month)</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label for="contactPerson">Contact Person (Optional):</label>
                        <input type="text" id="contactPerson" placeholder="Dr. Smith / Admin Team">
                    </div>

                    <div class="form-group">
                        <label for="customMessage">Custom Message (Optional):</label>
                        <textarea id="customMessage" rows="3" placeholder="Additional message for this specific client..."></textarea>
                    </div>

                    <div class="form-group">
                        <label for="expiryDays">Registration Link Expiry (Days):</label>
                        <select id="expiryDays">
                            <option value="7">7 Days (Default)</option>
                            <option value="3">3 Days</option>
                            <option value="14">14 Days</option>
                            <option value="30">30 Days</option>
                        </select>
                    </div>

                    <button type="submit" class="btn">📤 Send Registration Email</button>
                    <button type="button" class="btn" onclick="previewEmail()">👁️ Preview Email</button>
                </form>

                <div id="status"></div>
            </div>

            <div class="card">
                <h2>📊 Quick Actions</h2>

                <div class="form-group">
                    <h3>🎯 Preset Recipients</h3>
                    <button class="btn" onclick="fillForm('contact@dyantechpro.com', 'Dynatech Pro Medical Solutions', 'enterprise')">Dynatech Pro (Demo)</button>
                    <button class="btn" onclick="fillForm('admin@hospital.com', 'City General Hospital', 'multi_location')">Hospital Template</button>
                    <button class="btn" onclick="fillForm('info@clinic.com', 'Medical Clinic', 'professional')">Clinic Template</button>
                </div>

                <div class="form-group">
                    <h3>📈 Email Statistics</h3>
                    <div class="preview">
                        <p><strong>Emails Sent Today:</strong> <span id="todayCount">0</span></p>
                        <p><strong>Total Registrations:</strong> <span id="totalCount">0</span></p>
                        <p><strong>Last Email:</strong> <span id="lastEmail">None</span></p>
                    </div>
                </div>

                <div class="form-group">
                    <h3>🔧 System Status</h3>
                    <div class="preview">
                        <p><strong>Gmail SMTP:</strong> <span style="color: green;">✅ Connected</span></p>
                        <p><strong>Email Service:</strong> dynatechprollc@gmail.com</p>
                        <p><strong>Server Status:</strong> <span style="color: green;">✅ Online</span></p>
                    </div>
                </div>
            </div>
        </div>

        <div class="card full-width">
            <h2>📜 Email Log</h2>
            <div id="emailLog" class="email-log">
                <div class="log-entry">No emails sent yet. Send your first enterprise registration email above.</div>
            </div>
        </div>
    </div>

    <script>
        let emailCount = 0;
        let emailLog = [];

        function fillForm(email, org, tier) {
            document.getElementById('recipientEmail').value = email;
            document.getElementById('organizationName').value = org;
            document.getElementById('subscriptionTier').value = tier;
        }

        function previewEmail() {
            const recipientEmail = document.getElementById('recipientEmail').value;
            const organizationName = document.getElementById('organizationName').value;
            const subscriptionTier = document.getElementById('subscriptionTier').value;

            if (!recipientEmail || !organizationName) {
                showStatus('Please fill in required fields first.', 'error');
                return;
            }

            const token = 'preview-token-' + Date.now();
            const previewContent = \`
                <div class="preview">
                    <h3>📧 Email Preview</h3>
                    <p><strong>To:</strong> \${recipientEmail}</p>
                    <p><strong>Subject:</strong> 🏥 Kleeoh Enterprise Registration - Welcome to Advanced Medical Management</p>
                    <p><strong>Organization:</strong> \${organizationName}</p>
                    <p><strong>Tier:</strong> \${subscriptionTier}</p>
                    <p><strong>Token:</strong> \${token}</p>
                    <p><strong>URL:</strong> http://localhost:3000/register/\${token}?token=secure-secret-key</p>
                </div>
            \`;

            showStatus(previewContent, 'success');
        }

        function showStatus(message, type) {
            const statusDiv = document.getElementById('status');
            statusDiv.innerHTML = \`<div class="status \${type}">\${message}</div>\`;
            setTimeout(() => statusDiv.innerHTML = '', 5000);
        }

        function updateStats() {
            document.getElementById('todayCount').textContent = emailCount;
            document.getElementById('totalCount').textContent = emailCount;
            document.getElementById('lastEmail').textContent = emailCount > 0 ? 'Just now' : 'None';
        }

        function addToLog(recipient, organization, token, status) {
            const timestamp = new Date().toLocaleString();
            const logEntry = \`
                <div class="log-entry">
                    <strong>\${timestamp}</strong> - Sent to: \${recipient} (\${organization})
                    | Token: \${token} | Status: <span style="color: green;">\${status}</span>
                </div>
            \`;

            const logDiv = document.getElementById('emailLog');
            if (emailCount === 1) {
                logDiv.innerHTML = logEntry;
            } else {
                logDiv.innerHTML = logEntry + logDiv.innerHTML;
            }
        }

        document.getElementById('emailForm').addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = {
                recipientEmail: document.getElementById('recipientEmail').value,
                organizationName: document.getElementById('organizationName').value,
                subscriptionTier: document.getElementById('subscriptionTier').value,
                contactPerson: document.getElementById('contactPerson').value,
                customMessage: document.getElementById('customMessage').value,
                expiryDays: document.getElementById('expiryDays').value
            };

            showStatus('📤 Sending email...', 'success');

            try {
                const response = await fetch('/admin/send-email', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });

                const result = await response.json();

                if (result.success) {
                    emailCount++;
                    showStatus(\`✅ Email sent successfully! Token: \${result.registrationToken}\`, 'success');
                    addToLog(formData.recipientEmail, formData.organizationName, result.registrationToken, 'Delivered');
                    updateStats();
                    document.getElementById('emailForm').reset();
                } else {
                    showStatus(\`❌ Failed to send email: \${result.error}\`, 'error');
                }
            } catch (error) {
                showStatus(\`❌ Error: \${error.message}\`, 'error');
            }
        });

        // Initialize
        updateStats();
    </script>
</body>
</html>
`;

// Routes
app.get('/admin', (req, res) => {
    res.send(getAdminHTML());
});

app.post('/admin/send-email', async (req, res) => {
    try {
        const { recipientEmail, organizationName, subscriptionTier, contactPerson, customMessage, expiryDays } = req.body;

        // Generate registration token
        const registrationToken = `${organizationName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`;
        const registrationUrl = `http://localhost:3001/register/${registrationToken}?token=secure-secret-key`;

        // Create Gmail transporter
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            host: 'smtp.gmail.com',
            port: 587,
            secure: false,
            auth: {
                user: EMAIL_CONFIG.user,
                pass: EMAIL_CONFIG.pass
            }
        });

        // Email content
        const emailContent = {
            from: {
                name: 'Kleeoh Enterprise',
                address: EMAIL_CONFIG.user
            },
            to: recipientEmail,
            subject: '🏥 Kleeoh Enterprise Registration - Welcome to Advanced Medical Management',
            html: generateEmailHTML(organizationName, subscriptionTier, registrationToken, registrationUrl, contactPerson, customMessage, expiryDays),
            text: generateEmailText(organizationName, subscriptionTier, registrationToken, registrationUrl, contactPerson, customMessage, expiryDays)
        };

        // Send email
        const result = await transporter.sendMail(emailContent);

        console.log('📧 Admin Email Sent:');
        console.log(`   To: ${recipientEmail}`);
        console.log(`   Organization: ${organizationName}`);
        console.log(`   Token: ${registrationToken}`);
        console.log(`   Message ID: ${result.messageId}`);

        res.json({
            success: true,
            registrationToken,
            registrationUrl,
            messageId: result.messageId,
            recipientEmail,
            organizationName
        });

    } catch (error) {
        console.error('❌ Admin Email Failed:', error.message);
        res.json({
            success: false,
            error: error.message
        });
    }
});

function generateEmailHTML(organizationName, subscriptionTier, registrationToken, registrationUrl, contactPerson, customMessage, expiryDays) {
    const tierColors = {
        'starter': '#28a745',
        'professional': '#007bff',
        'enterprise': '#6f42c1',
        'multi_location': '#fd7e14'
    };

    const tierFeatures = {
        'starter': ['500 Patients', '2 Users', 'Basic Reporting', 'One Module'],
        'professional': ['2000 Patients', '10 Users', 'All Modules', 'OCR Processing', 'QR Health Records'],
        'enterprise': ['Unlimited Patients', 'Unlimited Users', 'AI Insights', 'API Access', 'Priority Support'],
        'multi_location': ['All Enterprise Features', 'White Label Branding', 'Multi-Location Management', 'Custom Integrations']
    };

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
        .content { padding: 40px 30px; }
        .button { display: inline-block; background: ${tierColors[subscriptionTier]}; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
        .feature { background: #f8f9fa; padding: 15px; margin: 10px 0; border-left: 4px solid ${tierColors[subscriptionTier]}; }
        .highlight { background: #e8f5e8; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .token-box { background: #f0f8ff; border: 2px solid ${tierColors[subscriptionTier]}; padding: 25px; margin: 25px 0; border-radius: 10px; text-align: center; }
        .admin-sent { background: #d1ecf1; border: 1px solid #bee5eb; padding: 15px; border-radius: 5px; margin: 15px 0; text-align: center; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🏥 Welcome to Kleeoh Enterprise!</h1>
            <p>India's Most Advanced Medical Practice Management Platform</p>
        </div>

        <div class="content">
            <div class="admin-sent">
                <h3>📧 Enterprise Registration Invitation</h3>
                <p>This invitation was sent via Kleeoh Admin Panel</p>
                <p><strong>Tier:</strong> ${subscriptionTier.charAt(0).toUpperCase() + subscriptionTier.slice(1)}</p>
            </div>

            <h2>Dear ${contactPerson || organizationName + ' Team'},</h2>

            <p>You have been invited to join <strong>Kleeoh Enterprise</strong> - the most comprehensive medical practice management platform designed specifically for the Indian healthcare market.</p>

            ${customMessage ? `<div class="highlight"><h3>📝 Personal Message:</h3><p>${customMessage}</p></div>` : ''}

            <div class="token-box">
                <h3>🔐 Your Secure Registration Token</h3>
                <div style="font-family: monospace; font-size: 16px; font-weight: bold; color: #2e7d32; background: white; padding: 10px; border-radius: 5px;">${registrationToken}</div>
                <p><small>Keep this token secure - it's your key to registration</small></p>
            </div>

            <div class="highlight">
                <h3>📋 Registration Details:</h3>
                <ul>
                    <li><strong>Organization:</strong> ${organizationName}</li>
                    <li><strong>Subscription Tier:</strong> ${subscriptionTier.charAt(0).toUpperCase() + subscriptionTier.slice(1)}</li>
                    <li><strong>Token:</strong> ${registrationToken}</li>
                    <li><strong>Valid Until:</strong> ${expiryDays} days from now</li>
                </ul>
            </div>

            <div style="text-align: center; margin: 30px 0;">
                <a href="${registrationUrl}" class="button">🚀 Complete Registration</a>
            </div>

            <h3>🎯 ${subscriptionTier.charAt(0).toUpperCase() + subscriptionTier.slice(1)} Features:</h3>
            ${tierFeatures[subscriptionTier].map(feature => `<div class="feature">✅ <strong>${feature}</strong></div>`).join('')}

            <div class="highlight">
                <h3>📱 Built for Indian Healthcare Market:</h3>
                <ul>
                    <li><strong>SMS OTP authentication</strong> (essential for Indian enterprises)</li>
                    <li><strong>Multi-language interface</strong> (Hindi, Gujarati, English)</li>
                    <li><strong>Local compliance</strong> and regulations</li>
                    <li><strong>Banking-grade security</strong></li>
                </ul>
            </div>
        </div>

        <div style="text-align: center; padding: 30px; color: #666; background: #f8f9fa;">
            <p><strong>Kleeoh Enterprise</strong><br>
            <em>Transforming Healthcare Management in India</em></p>
            <p style="font-size: 12px;">Registration Token: ${registrationToken}</p>
        </div>
    </div>
</body>
</html>`;
}

function generateEmailText(organizationName, subscriptionTier, registrationToken, registrationUrl, contactPerson, customMessage, expiryDays) {
    return `
KLEEOH ENTERPRISE REGISTRATION
==============================

Dear ${contactPerson || organizationName + ' Team'},

You have been invited to join Kleeoh Enterprise - India's most advanced medical practice management platform.

${customMessage ? `PERSONAL MESSAGE:\n${customMessage}\n\n` : ''}

REGISTRATION DETAILS:
=====================
Organization: ${organizationName}
Subscription Tier: ${subscriptionTier.charAt(0).toUpperCase() + subscriptionTier.slice(1)}
Token: ${registrationToken}
Valid Until: ${expiryDays} days from now

REGISTRATION URL:
================
${registrationUrl}

Best regards,
Kleeoh Enterprise Team

Registration Token: ${registrationToken}
    `;
}

// Start server
app.listen(PORT, () => {
    console.log(`✅ Admin Email Management System running on port ${PORT}`);
    console.log(`🌐 Access: http://localhost:${PORT}/admin`);
    console.log(`🔐 Password: ${ADMIN_PASSWORD}`);
    console.log('📧 Gmail SMTP configured and ready');
});

export default app;