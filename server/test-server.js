import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 4001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Server is running', timestamp: new Date().toISOString() });
});

// Test credentials endpoint
app.get('/api/seed/test-credentials', (req, res) => {
  res.json({
    success: true,
    data: {
      'Super Admin': [
        {
          username: 'admin',
          password: 'Admin123!',
          role: 'Super Admin',
          email: 'admin@kleeoh.com'
        }
      ],
      'Doctor': [
        {
          username: 'doctor1',
          password: 'Doctor123!',
          role: 'Doctor',
          email: 'doctor1@kleeoh.com'
        },
        {
          username: 'doctor2',
          password: 'Doctor123!',
          role: 'Doctor',
          email: 'doctor2@kleeoh.com'
        }
      ],
      'Nurse': [
        {
          username: 'nurse1',
          password: 'Nurse123!',
          role: 'Nurse',
          email: 'nurse1@kleeoh.com'
        }
      ],
      'Pharmacist': [
        {
          username: 'pharmacist1',
          password: 'Pharma123!',
          role: 'Pharmacist',
          email: 'pharmacist1@kleeoh.com'
        }
      ]
    }
  });
});

// Mock login endpoint
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  // Valid test credentials
  const validCredentials = {
    'admin': { password: 'Admin123!', role: 'super_admin', full_name: 'System Administrator', email: 'admin@kleeoh.com' },
    'doctor1': { password: 'Doctor123!', role: 'doctor', full_name: 'Dr. John Smith', email: 'doctor1@kleeoh.com' },
    'doctor2': { password: 'Doctor123!', role: 'doctor', full_name: 'Dr. Sarah Johnson', email: 'doctor2@kleeoh.com' },
    'nurse1': { password: 'Nurse123!', role: 'nurse', full_name: 'Mary Wilson', email: 'nurse1@kleeoh.com' },
    'pharmacist1': { password: 'Pharma123!', role: 'pharmacist', full_name: 'Mike Brown', email: 'pharmacist1@kleeoh.com' }
  };

  const user = validCredentials[username];

  if (user && user.password === password) {
    res.json({
      success: true,
      user: {
        id: Math.floor(Math.random() * 1000),
        username: username,
        email: user.email,
        full_name: user.full_name,
        role: user.role
      },
      organization: {
        id: 1,
        org_name: 'Test Medical Center',
        subscription_tier: 'enterprise',
        feature_flags: {
          'CORE_DASHBOARD_PAGE': true,
          'CORE_PATIENTS_PAGE': true,
          'AI_INSIGHTS_PAGE': true,
          'PHARMACY_MODULE': true,
          'DENTAL_MODULE': true,
          'APPOINTMENT_CALENDAR': true,
          'HMS_OPD_PAGE': true,
          'HMS_APPOINTMENT_SCHEDULING': true,
          'DASHBOARD_REVENUE_WIDGET': true,
          'PATIENT_ADVANCED_STATS': true
        }
      },
      tokens: {
        access_token: `mock-access-token-${Date.now()}`,
        refresh_token: `mock-refresh-token-${Date.now()}`
      }
    });
  } else {
    res.status(401).json({
      success: false,
      error: 'Invalid credentials'
    });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Test server running on http://localhost:${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/health`);
  console.log(`🔐 Login endpoint: http://localhost:${PORT}/api/auth/login`);
});
