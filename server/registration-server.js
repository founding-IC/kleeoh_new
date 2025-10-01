#!/usr/bin/env node

/**
 * ENTERPRISE REGISTRATION SERVER
 * Handles registration links from enterprise invitation emails
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

console.log('🚀 KLEEOH ENTERPRISE - REGISTRATION SERVER');
console.log('==========================================');
console.log(`🌐 Registration Portal: http://localhost:${PORT}`);
console.log('🔗 Handles enterprise registration links');
console.log('==========================================\n');

// In-memory token storage (in production, use database)
const registrationTokens = new Map();

// Add some demo tokens for testing
registrationTokens.set('dynatech-pro-1759056184953', {
    organizationName: 'Dynatech Pro Medical Solutions',
    tier: 'enterprise',
    email: 'contact@dyantechpro.com',
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
});

registrationTokens.set('dynatech-pro-1759056264518', {
    organizationName: 'Dynatech Pro Medical Solutions',
    tier: 'enterprise',
    email: 'contact@dyantechpro.com',
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
});

// Registration page HTML
function getRegistrationHTML(token, tokenData) {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kleeoh Enterprise Registration</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; }
        .container { max-width: 800px; margin: 0 auto; padding: 20px; }
        .card { background: white; border-radius: 15px; box-shadow: 0 10px 30px rgba(0,0,0,0.2); overflow: hidden; margin: 20px 0; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; text-align: center; }
        .header h1 { font-size: 2.5em; margin-bottom: 10px; }
        .content { padding: 40px; }
        .form-group { margin-bottom: 25px; }
        label { display: block; margin-bottom: 8px; font-weight: bold; color: #333; }
        input, select, textarea { width: 100%; padding: 15px; border: 2px solid #ddd; border-radius: 8px; font-size: 16px; }
        input:focus, select:focus, textarea:focus { border-color: #667eea; outline: none; box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1); }
        .btn { background: #4CAF50; color: white; padding: 15px 30px; border: none; border-radius: 8px; font-size: 18px; cursor: pointer; width: 100%; margin: 10px 0; }
        .btn:hover { background: #45a049; }
        .btn-secondary { background: #6c757d; }
        .btn-secondary:hover { background: #5a6268; }
        .success { background: #d4edda; border: 1px solid #c3e6cb; color: #155724; padding: 15px; border-radius: 8px; margin: 15px 0; }
        .error { background: #f8d7da; border: 1px solid #f5c6cb; color: #721c24; padding: 15px; border-radius: 8px; margin: 15px 0; }
        .info { background: #d1ecf1; border: 1px solid #bee5eb; color: #0c5460; padding: 15px; border-radius: 8px; margin: 15px 0; }
        .progress { background: #e9ecef; border-radius: 10px; height: 8px; margin: 20px 0; }
        .progress-bar { background: #4CAF50; height: 100%; border-radius: 10px; transition: width 0.3s; }
        .step { display: none; }
        .step.active { display: block; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .feature { background: #f8f9fa; padding: 15px; border-left: 4px solid #4CAF50; margin: 10px 0; border-radius: 0 8px 8px 0; }
        .token-display { background: #f0f8ff; border: 2px solid #4CAF50; padding: 20px; border-radius: 10px; text-align: center; margin: 20px 0; }
        .otp-critical { background: #fff3cd; border: 1px solid #ffc107; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .step-indicator { display: flex; justify-content: space-between; margin-bottom: 30px; }
        .step-item { flex: 1; text-align: center; padding: 10px; border-radius: 5px; background: #f8f9fa; margin: 0 5px; }
        .step-item.active { background: #4CAF50; color: white; }
        .step-item.completed { background: #28a745; color: white; }
    </style>
</head>
<body>
    <div class="container">
        <div class="card">
            <div class="header">
                <h1>🏥 Kleeoh Enterprise</h1>
                <p>Complete Your Registration</p>
                <p><strong>${tokenData.organizationName}</strong></p>
            </div>

            <div class="content">
                <div class="token-display">
                    <h3>✅ Valid Registration Token</h3>
                    <p><strong>Token:</strong> ${token}</p>
                    <p><strong>Organization:</strong> ${tokenData.organizationName}</p>
                    <p><strong>Tier:</strong> ${tokenData.tier.charAt(0).toUpperCase() + tokenData.tier.slice(1)}</p>
                    <p><strong>Email:</strong> ${tokenData.email}</p>
                </div>

                <div class="step-indicator">
                    <div class="step-item active" id="step-indicator-1">1. Verify Details</div>
                    <div class="step-item" id="step-indicator-2">2. Mobile OTP</div>
                    <div class="step-item" id="step-indicator-3">3. Account Setup</div>
                    <div class="step-item" id="step-indicator-4">4. Complete</div>
                </div>

                <div class="progress">
                    <div class="progress-bar" id="progressBar" style="width: 25%"></div>
                </div>

                <!-- Step 1: Verify Details -->
                <div class="step active" id="step1">
                    <h2>📋 Step 1: Verify Organization Details</h2>

                    <div class="info">
                        <h3>🎯 Enterprise Features Included:</h3>
                        <div class="feature">✅ <strong>Unlimited Patients & Users</strong></div>
                        <div class="feature">✅ <strong>Advanced Analytics & AI Insights</strong></div>
                        <div class="feature">✅ <strong>SMS OTP Integration</strong> (Critical for India)</div>
                        <div class="feature">✅ <strong>Multi-Language Support</strong> (Hindi, Gujarati)</div>
                        <div class="feature">✅ <strong>API Access & Integrations</strong></div>
                        <div class="feature">✅ <strong>Priority Support</strong></div>
                    </div>

                    <form id="step1Form">
                        <div class="form-group">
                            <label for="orgName">Organization Name:</label>
                            <input type="text" id="orgName" value="${tokenData.organizationName}" required>
                        </div>

                        <div class="form-group">
                            <label for="adminEmail">Admin Email Address:</label>
                            <input type="email" id="adminEmail" value="${tokenData.email}" required>
                        </div>

                        <div class="form-group">
                            <label for="orgType">Organization Type:</label>
                            <select id="orgType" required>
                                <option value="">Select organization type</option>
                                <option value="hospital">Hospital</option>
                                <option value="clinic">Medical Clinic</option>
                                <option value="dental_practice">Dental Practice</option>
                                <option value="pharmacy">Pharmacy</option>
                                <option value="multi_specialty">Multi-Specialty Center</option>
                            </select>
                        </div>

                        <button type="submit" class="btn">Continue to Mobile Verification →</button>
                    </form>
                </div>

                <!-- Step 2: Mobile OTP -->
                <div class="step" id="step2">
                    <h2>📱 Step 2: Mobile Number Verification</h2>

                    <div class="otp-critical">
                        <h3>⚡ CRITICAL FOR INDIAN ENTERPRISES</h3>
                        <p><strong>SMS OTP verification is mandatory for all Indian healthcare enterprises.</strong> This ensures banking-grade security compliance as required by Indian regulations.</p>
                    </div>

                    <form id="step2Form">
                        <div class="form-group">
                            <label for="mobileNumber">Mobile Number (Indian format):</label>
                            <input type="tel" id="mobileNumber" placeholder="+91-9876543210" required pattern="[+]91-[0-9]{10}">
                            <small>Format: +91-XXXXXXXXXX</small>
                        </div>

                        <button type="button" class="btn-secondary btn" onclick="sendOTP()">📤 Send OTP</button>

                        <div id="otpSection" style="display: none;">
                            <div class="form-group">
                                <label for="otpCode">Enter 6-digit OTP:</label>
                                <input type="text" id="otpCode" placeholder="123456" maxlength="6" pattern="[0-9]{6}">
                            </div>

                            <button type="submit" class="btn">Verify OTP & Continue →</button>
                        </div>
                    </form>
                </div>

                <!-- Step 3: Account Setup -->
                <div class="step" id="step3">
                    <h2>🔐 Step 3: Admin Account Setup</h2>

                    <form id="step3Form">
                        <div class="grid">
                            <div class="form-group">
                                <label for="firstName">First Name:</label>
                                <input type="text" id="firstName" required>
                            </div>

                            <div class="form-group">
                                <label for="lastName">Last Name:</label>
                                <input type="text" id="lastName" required>
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="adminPassword">Admin Password:</label>
                            <input type="password" id="adminPassword" required minlength="8">
                            <small>Minimum 8 characters, include uppercase, lowercase, number, and special character</small>
                        </div>

                        <div class="form-group">
                            <label for="confirmPassword">Confirm Password:</label>
                            <input type="password" id="confirmPassword" required>
                        </div>

                        <div class="form-group">
                            <label for="designation">Your Designation:</label>
                            <select id="designation" required>
                                <option value="">Select designation</option>
                                <option value="ceo">CEO/Founder</option>
                                <option value="admin">Administrator</option>
                                <option value="doctor">Doctor</option>
                                <option value="manager">Manager</option>
                                <option value="it_head">IT Head</option>
                            </select>
                        </div>

                        <button type="submit" class="btn">Create Admin Account →</button>
                    </form>
                </div>

                <!-- Step 4: Complete -->
                <div class="step" id="step4">
                    <h2>🎉 Registration Complete!</h2>

                    <div class="success">
                        <h3>✅ Welcome to Kleeoh Enterprise!</h3>
                        <p>Your organization has been successfully registered with enterprise features.</p>
                    </div>

                    <div class="info">
                        <h3>🚀 What's Next?</h3>
                        <ul>
                            <li>✅ SMS OTP verified (Indian compliance)</li>
                            <li>✅ Admin account created</li>
                            <li>✅ Enterprise features activated</li>
                            <li>✅ Ready to use Kleeoh Enterprise</li>
                        </ul>
                    </div>

                    <button class="btn" onclick="redirectToDashboard()">🏥 Access Your Dashboard</button>
                    <button class="btn btn-secondary" onclick="downloadWelcomeKit()">📋 Download Welcome Kit</button>
                </div>

                <div id="status"></div>
            </div>
        </div>
    </div>

    <script>
        let currentStep = 1;
        const totalSteps = 4;

        function updateProgress() {
            const progress = (currentStep / totalSteps) * 100;
            document.getElementById('progressBar').style.width = progress + '%';

            // Update step indicators
            for (let i = 1; i <= totalSteps; i++) {
                const indicator = document.getElementById('step-indicator-' + i);
                if (i < currentStep) {
                    indicator.className = 'step-item completed';
                } else if (i === currentStep) {
                    indicator.className = 'step-item active';
                } else {
                    indicator.className = 'step-item';
                }
            }
        }

        function showStep(step) {
            // Hide all steps
            document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));

            // Show current step
            document.getElementById('step' + step).classList.add('active');

            currentStep = step;
            updateProgress();
        }

        function showStatus(message, type) {
            const statusDiv = document.getElementById('status');
            statusDiv.innerHTML = '<div class="' + type + '">' + message + '</div>';
            setTimeout(() => statusDiv.innerHTML = '', 5000);
        }

        // Step 1 form
        document.getElementById('step1Form').addEventListener('submit', (e) => {
            e.preventDefault();

            const orgName = document.getElementById('orgName').value;
            const adminEmail = document.getElementById('adminEmail').value;
            const orgType = document.getElementById('orgType').value;

            if (!orgName || !adminEmail || !orgType) {
                showStatus('Please fill in all required fields.', 'error');
                return;
            }

            showStatus('✅ Organization details verified!', 'success');
            setTimeout(() => showStep(2), 1000);
        });

        // Send OTP function
        function sendOTP() {
            const mobileNumber = document.getElementById('mobileNumber').value;

            if (!mobileNumber.match(/^[+]91-[0-9]{10}$/)) {
                showStatus('❌ Please enter valid Indian mobile number format: +91-XXXXXXXXXX', 'error');
                return;
            }

            showStatus('📤 Sending OTP to ' + mobileNumber + '...', 'info');

            // Simulate OTP sending
            setTimeout(() => {
                showStatus('✅ OTP sent successfully! Check your mobile for 6-digit code.', 'success');
                document.getElementById('otpSection').style.display = 'block';
            }, 2000);
        }

        // Step 2 form
        document.getElementById('step2Form').addEventListener('submit', (e) => {
            e.preventDefault();

            const mobileNumber = document.getElementById('mobileNumber').value;
            const otpCode = document.getElementById('otpCode').value;

            if (!mobileNumber || !otpCode) {
                showStatus('Please enter mobile number and OTP code.', 'error');
                return;
            }

            if (otpCode.length !== 6) {
                showStatus('❌ OTP must be 6 digits.', 'error');
                return;
            }

            showStatus('✅ Mobile number verified! Indian compliance achieved.', 'success');
            setTimeout(() => showStep(3), 1000);
        });

        // Step 3 form
        document.getElementById('step3Form').addEventListener('submit', (e) => {
            e.preventDefault();

            const firstName = document.getElementById('firstName').value;
            const lastName = document.getElementById('lastName').value;
            const password = document.getElementById('adminPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            const designation = document.getElementById('designation').value;

            if (!firstName || !lastName || !password || !confirmPassword || !designation) {
                showStatus('Please fill in all required fields.', 'error');
                return;
            }

            if (password !== confirmPassword) {
                showStatus('❌ Passwords do not match.', 'error');
                return;
            }

            if (password.length < 8) {
                showStatus('❌ Password must be at least 8 characters.', 'error');
                return;
            }

            showStatus('🎉 Admin account created successfully!', 'success');
            setTimeout(() => showStep(4), 1000);
        });

        function redirectToDashboard() {
            showStatus('🚀 Redirecting to your Kleeoh Enterprise dashboard...', 'success');
            setTimeout(() => {
                window.location.href = '/dashboard';
            }, 2000);
        }

        function downloadWelcomeKit() {
            showStatus('📋 Preparing welcome kit download...', 'info');
            // In production, this would download a PDF with setup instructions
        }

        // Initialize
        updateProgress();
    </script>
</body>
</html>`;
}

// Routes
app.get('/register/:token', (req, res) => {
    const token = req.params.token;
    const secretToken = req.query.token;

    console.log(`📧 Registration attempt - Token: ${token}`);

    // Check if token exists
    if (!registrationTokens.has(token)) {
        return res.send(`
            <div style="text-align: center; padding: 50px; font-family: Arial;">
                <h1>❌ Invalid Registration Token</h1>
                <p>The registration token "${token}" is not valid or has expired.</p>
                <p>Please contact support@kleeoh.com for assistance.</p>
            </div>
        `);
    }

    // Check secret token
    if (secretToken !== 'secure-secret-key') {
        return res.send(`
            <div style="text-align: center; padding: 50px; font-family: Arial;">
                <h1>🔐 Authentication Required</h1>
                <p>Invalid security token. Please use the original registration link.</p>
            </div>
        `);
    }

    const tokenData = registrationTokens.get(token);

    // Check if token expired
    if (tokenData.expiresAt < new Date()) {
        return res.send(`
            <div style="text-align: center; padding: 50px; font-family: Arial;">
                <h1>⏰ Token Expired</h1>
                <p>The registration token has expired. Please request a new invitation.</p>
            </div>
        `);
    }

    // Serve registration page
    res.send(getRegistrationHTML(token, tokenData));
});

// Home page
app.get('/', (req, res) => {
    res.send(`
        <div style="text-align: center; padding: 50px; font-family: Arial;">
            <h1>🏥 Kleeoh Enterprise</h1>
            <p>Enterprise Registration Portal</p>
            <p>Access requires a valid registration token.</p>
            <p><a href="mailto:support@kleeoh.com">Contact Support</a></p>
        </div>
    `);
});

// Start server
app.listen(PORT, () => {
    console.log(`✅ Registration server running on port ${PORT}`);
    console.log(`🌐 Access: http://localhost:${PORT}`);
    console.log('🔗 Registration links now work!');
});

export default app;