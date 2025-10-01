/**
 * SETTINGS ENDPOINTS TEST
 * Test all Settings & Configuration API endpoints
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:5001';

// Mock authentication token (for testing)
const AUTH_TOKEN = 'test-auth-token';

// Test configuration
const testConfig = {
  headers: {
    'Authorization': `Bearer ${AUTH_TOKEN}`,
    'Content-Type': 'application/json'
  }
};

// Test runner
async function runSettingsTests() {
  console.log('🧪 SETTINGS API ENDPOINTS TEST');
  console.log('================================');

  const tests = [
    // Organization Settings
    {
      name: 'GET Organization Settings',
      method: 'GET',
      url: `${BASE_URL}/api/settings/organization`,
      expectedStatus: 200
    },
    {
      name: 'UPDATE Organization Settings',
      method: 'PUT',
      url: `${BASE_URL}/api/settings/organization`,
      data: {
        primary_color: '#1976d2',
        notifications_enabled: true,
        working_hours: { monday: { start: '09:00', end: '17:00' } }
      },
      expectedStatus: 200
    },

    // Role Management
    {
      name: 'GET User Roles',
      method: 'GET',
      url: `${BASE_URL}/api/settings/roles`,
      expectedStatus: 200
    },
    {
      name: 'CREATE User Role',
      method: 'POST',
      url: `${BASE_URL}/api/settings/roles`,
      data: {
        name: 'Test Role',
        permissions: ['view_patients', 'create_consultation'],
        description: 'Test role for API testing'
      },
      expectedStatus: 201
    },

    // Report Templates
    {
      name: 'GET Report Templates',
      method: 'GET',
      url: `${BASE_URL}/api/settings/report-templates`,
      expectedStatus: 200
    },
    {
      name: 'CREATE Report Template',
      method: 'POST',
      url: `${BASE_URL}/api/settings/report-templates`,
      data: {
        name: 'Test Template',
        type: 'PDF',
        layout: 'standard',
        fields: ['name', 'diagnosis', 'treatment']
      },
      expectedStatus: 201
    },

    // Diagnosis Codes
    {
      name: 'GET Diagnosis Codes',
      method: 'GET',
      url: `${BASE_URL}/api/settings/diagnosis-codes`,
      expectedStatus: 200
    },
    {
      name: 'CREATE Diagnosis Code',
      method: 'POST',
      url: `${BASE_URL}/api/settings/diagnosis-codes`,
      data: {
        code: 'TEST001',
        description: 'Test diagnosis code',
        category: 'Test Category'
      },
      expectedStatus: 201
    },

    // Feature Flags
    {
      name: 'GET Feature Flags',
      method: 'GET',
      url: `${BASE_URL}/api/settings/feature-flags`,
      expectedStatus: 200
    },
    {
      name: 'CREATE Feature Flag',
      method: 'POST',
      url: `${BASE_URL}/api/settings/feature-flags`,
      data: {
        name: 'TEST_FEATURE',
        enabled: true,
        environment: 'development',
        rollout_percentage: 100
      },
      expectedStatus: 201
    },

    // White Label Settings
    {
      name: 'GET White Label Settings',
      method: 'GET',
      url: `${BASE_URL}/api/settings/white-label`,
      expectedStatus: 200
    },
    {
      name: 'UPDATE White Label Settings',
      method: 'PUT',
      url: `${BASE_URL}/api/settings/white-label`,
      data: {
        company_name: 'Test Medical Center',
        primary_color: '#1976d2',
        logo_url: '/assets/test-logo.png'
      },
      expectedStatus: 200
    },

    // Report Settings
    {
      name: 'GET Report Settings',
      method: 'GET',
      url: `${BASE_URL}/api/settings/reports`,
      expectedStatus: 200
    },
    {
      name: 'UPDATE Report Settings',
      method: 'PUT',
      url: `${BASE_URL}/api/settings/reports`,
      data: {
        default_format: 'PDF',
        auto_email: true,
        retention_days: 365
      },
      expectedStatus: 200
    },

    // Diagnosis Settings
    {
      name: 'GET Diagnosis Settings',
      method: 'GET',
      url: `${BASE_URL}/api/settings/diagnosis`,
      expectedStatus: 200
    },
    {
      name: 'UPDATE Diagnosis Settings',
      method: 'PUT',
      url: `${BASE_URL}/api/settings/diagnosis`,
      data: {
        icd_version: 'ICD-10',
        auto_suggest: true,
        favorites_enabled: true
      },
      expectedStatus: 200
    }
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      console.log(`\n📋 Testing: ${test.name}`);

      let response;
      if (test.method === 'GET') {
        response = await axios.get(test.url, testConfig);
      } else if (test.method === 'POST') {
        response = await axios.post(test.url, test.data, testConfig);
      } else if (test.method === 'PUT') {
        response = await axios.put(test.url, test.data, testConfig);
      }

      if (response.status === test.expectedStatus) {
        console.log(`   ✅ Status: ${response.status} (Expected: ${test.expectedStatus})`);
        console.log(`   📄 Response: ${JSON.stringify(response.data).substring(0, 100)}...`);
        passed++;
      } else {
        console.log(`   ❌ Status: ${response.status} (Expected: ${test.expectedStatus})`);
        failed++;
      }

    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
      if (error.response) {
        console.log(`   📄 Status: ${error.response.status}`);
        console.log(`   📄 Data: ${JSON.stringify(error.response.data)}`);
      }
      failed++;
    }
  }

  console.log('\n📊 TEST SUMMARY');
  console.log('================');
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);

  if (failed === 0) {
    console.log('\n🎉 ALL SETTINGS ENDPOINTS WORKING!');
  } else {
    console.log('\n⚠️  Some tests failed. Please check the server logs.');
  }
}

// Run tests
runSettingsTests().catch(console.error);