import express from 'express';
import { DEMO_ORGANIZATIONS, DEMO_USERS, QUICK_TEST_CREDENTIALS } from '../data/seedUsers.js';

const router = express.Router();

// Route: GET /api/seed/test-credentials
// Purpose: Get test credentials for easy manual testing
router.get('/test-credentials', (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Test credentials for manual testing',
      data: QUICK_TEST_CREDENTIALS,
      instructions: {
        usage: 'Use these credentials on the login page for testing different user roles',
        note: 'All passwords are for demo purposes only',
        tip: 'Each role provides different access levels based on subscription tiers'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve test credentials',
      details: error.message
    });
  }
});

// Route: GET /api/seed/organizations
// Purpose: Get all demo organizations
router.get('/organizations', (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Demo organizations available for seeding',
      data: DEMO_ORGANIZATIONS,
      count: DEMO_ORGANIZATIONS.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve demo organizations',
      details: error.message
    });
  }
});

// Route: GET /api/seed/users
// Purpose: Get all demo users
router.get('/users', (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Demo users available for seeding',
      data: DEMO_USERS,
      count: DEMO_USERS.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve demo users',
      details: error.message
    });
  }
});

// Route: GET /api/seed/users/by-organization/:orgName
// Purpose: Get users by organization name
router.get('/users/by-organization/:orgName', (req, res) => {
  try {
    const { orgName } = req.params;
    const users = DEMO_USERS.filter(user =>
      user.organization.toLowerCase().includes(orgName.toLowerCase())
    );

    res.json({
      success: true,
      message: `Users for organization: ${orgName}`,
      data: users,
      count: users.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve users by organization',
      details: error.message
    });
  }
});

// Route: GET /api/seed/users/by-role/:role
// Purpose: Get users by role
router.get('/users/by-role/:role', (req, res) => {
  try {
    const { role } = req.params;
    const users = DEMO_USERS.filter(user =>
      user.role.toLowerCase().includes(role.toLowerCase())
    );

    res.json({
      success: true,
      message: `Users with role: ${role}`,
      data: users,
      count: users.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve users by role',
      details: error.message
    });
  }
});

// Route: POST /api/seed/create-demo-data
// Purpose: Create demo organizations and users (simulated - for future database integration)
router.post('/create-demo-data', (req, res) => {
  try {
    const { includeOrganizations = true, includeUsers = true } = req.body;

    // Simulated creation process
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
      message: 'Demo data creation simulated successfully',
      data: {
        organizations_created: createdOrgs,
        users_created: createdUsers,
        total_credentials: Object.keys(QUICK_TEST_CREDENTIALS).length,
        note: 'This is a simulation. In production, this would create actual database records.'
      },
      next_steps: [
        'Use /api/seed/test-credentials to get login credentials',
        'Test different user roles on the login page',
        'Each user has different access based on their role and organization subscription'
      ]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create demo data',
      details: error.message
    });
  }
});

// Route: GET /api/seed/summary
// Purpose: Get complete summary of demo data
router.get('/summary', (req, res) => {
  try {
    const organizationTypes = [...new Set(DEMO_ORGANIZATIONS.map(org => org.org_type))];
    const userRoles = [...new Set(DEMO_USERS.map(user => user.role))];
    const subscriptionTiers = [...new Set(DEMO_ORGANIZATIONS.map(org => org.subscription_tier))];

    res.json({
      success: true,
      message: 'Complete demo data summary',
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
      error: 'Failed to generate summary',
      details: error.message
    });
  }
});

// Route: DELETE /api/seed/reset-demo-data
// Purpose: Reset/clear demo data (simulated)
router.delete('/reset-demo-data', (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Demo data reset simulated successfully',
      data: {
        organizations_removed: DEMO_ORGANIZATIONS.length,
        users_removed: DEMO_USERS.length,
        note: 'This is a simulation. In production, this would remove actual database records.'
      },
      warning: 'All demo data would be permanently deleted in production!'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to reset demo data',
      details: error.message
    });
  }
});

export default router;
