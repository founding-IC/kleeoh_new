import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { DEMO_ORGANIZATIONS, DEMO_USERS, QUICK_TEST_CREDENTIALS } from './src/data/seedUsers.js';

dotenv.config();

const app = express();
const PORT = 5001;

// Basic middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Test endpoint
app.get('/health', (req, res) => {
  const startTime = Date.now();
  const responseTime = Date.now() - startTime;

  res.json({
    status: 'healthy',
    message: 'Kleeoh Authentication System - Basic Test',
    timestamp: new Date().toISOString(),
    response_time_ms: responseTime,
    version: '1.0.0',
    environment: 'test'
  });
});

// API docs endpoint
app.get('/api/docs', (req, res) => {
  res.json({
    title: 'Kleeoh Enterprise Medical Platform API',
    version: '1.0.0',
    description: 'Enterprise-grade authentication system with comprehensive analytics',

    features: {
      authentication: [
        '✅ JWT-based authentication',
        '✅ Comprehensive timing analytics',
        '✅ Security event logging',
        '✅ Feature flag authorization',
        '✅ Multi-tenant data isolation',
        '✅ Performance monitoring'
      ],

      analytics: [
        '✅ Response time tracking',
        '✅ User behavior analytics',
        '✅ Security monitoring',
        '✅ Performance metrics',
        '✅ Business intelligence'
      ],

      security: [
        '✅ Rate limiting',
        '✅ Request validation',
        '✅ Device fingerprinting',
        '✅ Location tracking',
        '✅ Risk assessment'
      ]
    },

    endpoints: {
      'GET /health': 'System health check',
      'GET /api/docs': 'API documentation',
      'POST /api/auth/login/mock': 'Mock authentication for testing',
      'GET /api/seed/test-credentials': 'Get test login credentials',
      'GET /api/seed/organizations': 'Get demo organizations',
      'GET /api/seed/users': 'Get demo users',
      'POST /api/seed/create-demo-data': 'Create demo data (simulated)',
      'GET /api/seed/summary': 'Complete demo data summary'
    },

    testing: {
      basic_test: 'curl -X GET http://localhost:5001/health',
      documentation: 'curl -X GET http://localhost:5001/api/docs',
      note: 'Database connection required for authentication endpoints'
    },

    database_setup: {
      required: 'PostgreSQL 12+',
      database_name: 'kleeoh_enterprise_dev',
      tables: ['organizations', 'users', 'feature_flags'],
      note: 'Run database setup for full functionality'
    }
  });
});

// Mock authentication endpoint for testing
app.post('/api/auth/login/mock', (req, res) => {
  const startTime = Date.now();
  const { username, password } = req.body;

  // Simulate authentication timing
  setTimeout(() => {
    const responseTime = Date.now() - startTime;

    // Check against all test credentials
    let authenticatedUser = null;
    let userOrg = null;

    // Check all user categories
    for (const [category, users] of Object.entries(QUICK_TEST_CREDENTIALS)) {
      const user = users.find(u => u.username === username && u.password === password);
      if (user) {
        authenticatedUser = user;
        userOrg = DEMO_ORGANIZATIONS.find(org => org.org_name === user.org);
        break;
      }
    }

    if (authenticatedUser && userOrg) {
      res.json({
        success: true,
        message: 'Mock login successful',
        tokens: {
          access_token: `mock.jwt.token.${username}`,
          refresh_token: `mock.refresh.token.${username}`,
          token_type: 'Bearer',
          expires_in: 900
        },
        user: {
          id: Math.floor(Math.random() * 1000),
          username: authenticatedUser.username,
          email: `${authenticatedUser.username}@${userOrg.org_name.toLowerCase().replace(/\s+/g, '')}.com`,
          role: authenticatedUser.role,
          full_name: authenticatedUser.role,
          title: authenticatedUser.role.includes('Dr') ? 'Dr.' : 'Mr.',
          organization_id: userOrg.id || 1
        },
        organization: {
          id: userOrg.id || 1,
          org_code: userOrg.org_code,
          org_name: userOrg.org_name,
          org_type: userOrg.org_type,
          subscription_tier: userOrg.subscription_tier,
          enabled_modules: userOrg.enabled_modules,
          feature_flags: userOrg.feature_flags
        },
        analytics: {
          response_time_ms: responseTime,
          performance_category: responseTime < 100 ? 'fast' : 'moderate',
          user_category: Object.keys(QUICK_TEST_CREDENTIALS).find(category =>
            QUICK_TEST_CREDENTIALS[category].some(u => u.username === username)
          )
        },
        note: 'This is a mock response. Real authentication requires database setup.'
      });
    } else {
      res.status(401).json({
        success: false,
        error: 'Invalid credentials',
        timing_ms: responseTime,
        available_test_users: Object.keys(QUICK_TEST_CREDENTIALS).length,
        note: 'Use /api/seed/test-credentials to see all available test users'
      });
    }
  }, 50); // Simulate 50ms processing time
});

// Seeding API endpoints
app.get('/api/seed/test-credentials', (req, res) => {
  try {
    res.json({
      success: true,
      message: "Test credentials for manual testing",
      data: QUICK_TEST_CREDENTIALS,
      instructions: {
        usage: "Use these credentials on the login page for testing different user roles",
        note: "All passwords are for demo purposes only",
        tip: "Each role provides different access levels based on subscription tiers"
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to retrieve test credentials",
      details: error.message
    });
  }
});

app.get('/api/seed/organizations', (req, res) => {
  try {
    res.json({
      success: true,
      message: "Demo organizations available for seeding",
      data: DEMO_ORGANIZATIONS,
      count: DEMO_ORGANIZATIONS.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to retrieve demo organizations",
      details: error.message
    });
  }
});

app.get('/api/seed/users', (req, res) => {
  try {
    res.json({
      success: true,
      message: "Demo users available for seeding",
      data: DEMO_USERS,
      count: DEMO_USERS.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to retrieve demo users",
      details: error.message
    });
  }
});

app.get('/api/seed/summary', (req, res) => {
  try {
    const organizationTypes = [...new Set(DEMO_ORGANIZATIONS.map(org => org.org_type))];
    const userRoles = [...new Set(DEMO_USERS.map(user => user.role))];
    const subscriptionTiers = [...new Set(DEMO_ORGANIZATIONS.map(org => org.subscription_tier))];

    res.json({
      success: true,
      message: "Complete demo data summary",
      data: {
        statistics: {
          total_organizations: DEMO_ORGANIZATIONS.length,
          total_users: DEMO_USERS.length,
          total_test_credentials: Object.keys(QUICK_TEST_CREDENTIALS).length
        },
        organization_types: organizationTypes,
        user_roles: userRoles,
        subscription_tiers: subscriptionTiers,
        organization_breakdown: DEMO_ORGANIZATIONS.map(org => ({
          name: org.org_name,
          type: org.org_type,
          subscription: org.subscription_tier,
          user_count: DEMO_USERS.filter(user => user.organization === org.org_name).length
        }))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to generate summary",
      details: error.message
    });
  }
});

app.post('/api/seed/create-demo-data', (req, res) => {
  try {
    const { includeOrganizations = true, includeUsers = true } = req.body;

    let createdOrgs = 0;
    let createdUsers = 0;

    if (includeOrganizations) {
      createdOrgs = DEMO_ORGANIZATIONS.length;
    }

    if (includeUsers) {
      createdUsers = DEMO_USERS.length;
    }

    res.json({
      success: true,
      message: "Demo data creation simulated successfully",
      data: {
        organizations_created: createdOrgs,
        users_created: createdUsers,
        total_credentials: Object.keys(QUICK_TEST_CREDENTIALS).length,
        note: "This is a simulation. In production, this would create actual database records."
      },
      next_steps: [
        "Use /api/seed/test-credentials to get login credentials",
        "Test different user roles on the login page",
        "Each user has different access based on their role and organization subscription"
      ]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to create demo data",
      details: error.message
    });
  }
});

console.log('🧪 Kleeoh Authentication System - Basic Test');
console.log('═══════════════════════════════════════════\n');

const server = app.listen(PORT, () => {
  console.log('✅ Basic server test: SUCCESS');
  console.log(`🌐 Server running on: http://localhost:${PORT}`);

  console.log('\n📋 Test Commands:');
  console.log('┌─────────────────────────────────────────────────────────────┐');
  console.log('│ Health Check:                                               │');
  console.log('│ curl -X GET http://localhost:5001/health                   │');
  console.log('│                                                             │');
  console.log('│ API Documentation:                                          │');
  console.log('│ curl -X GET http://localhost:5001/api/docs                 │');
  console.log('│                                                             │');
  console.log('│ Test Credentials (for login page):                         │');
  console.log('│ curl -X GET http://localhost:5001/api/seed/test-credentials │');
  console.log('│                                                             │');
  console.log('│ Demo Organizations:                                         │');
  console.log('│ curl -X GET http://localhost:5001/api/seed/organizations    │');
  console.log('│                                                             │');
  console.log('│ Demo Users:                                                 │');
  console.log('│ curl -X GET http://localhost:5001/api/seed/users            │');
  console.log('│                                                             │');
  console.log('│ Complete Summary:                                           │');
  console.log('│ curl -X GET http://localhost:5001/api/seed/summary          │');
  console.log('│                                                             │');
  console.log('│ Mock Login Test:                                            │');
  console.log('│ curl -X POST http://localhost:5001/api/auth/login/mock \\   │');
  console.log('│   -H "Content-Type: application/json" \\                   │');
  console.log('│   -d \'{"username": "admin", "password": "Admin123!"}\'     │');
  console.log('└─────────────────────────────────────────────────────────────┘');

  console.log('\n✨ Core Features Implemented:');
  console.log('🔐 Enterprise Authentication System');
  console.log('📊 Comprehensive Analytics & Timing');
  console.log('🛡️  Advanced Security & Feature Flags');
  console.log('🏥 Multi-tenant Medical Platform Architecture');
  console.log('👥 Demo User Seeding System (5 Organizations, 25+ Users)');
  console.log('🔑 Test Credentials for Manual Testing');

  console.log('\n⚠️  Next Steps:');
  console.log('1. Setup PostgreSQL database');
  console.log('2. Run database migrations');
  console.log('3. Test full authentication flow');
  console.log('4. Build frontend components');

  console.log('\n🎯 System Ready for Integration Testing!');
});

server.on('error', (error) => {
  console.log('❌ Server error:', error.message);
  process.exit(1);
});