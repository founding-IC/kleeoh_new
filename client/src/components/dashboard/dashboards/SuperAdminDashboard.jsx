import React, { useState } from 'react';
import {
  Grid,
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  Alert,
  Chip,
  Card,
  CardContent,
  Button,
  Divider
} from '@mui/material';
import {
  Dashboard,
  LocalHospital,
  Medication,
  Business,
  AdminPanelSettings,
  Analytics,
  BugReport,
  Settings
} from '@mui/icons-material';

// Import all dashboard types
import HospitalDashboard from './HospitalDashboard';
import DentalDashboard from './DentalDashboard';
import PharmacyDashboard from './PharmacyDashboard';
import ClinicDashboard from './ClinicDashboard';

// Import widgets for testing
import { PatientStatsWidget, RevenueWidget } from '../widgets';

const SuperAdminDashboard = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [testingMode, setTestingMode] = useState('overview');

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const dashboardTabs = [
    { label: 'Overview', value: 'overview', icon: Dashboard },
    { label: 'Hospital', value: 'hospital', icon: LocalHospital },
    { label: 'Dental', value: 'dental', icon: Business },
    { label: 'Pharmacy', value: 'pharmacy', icon: Medication },
    { label: 'Clinic', value: 'clinic', icon: Business },
    { label: 'Analytics', value: 'analytics', icon: Analytics },
    { label: 'System', value: 'system', icon: Settings }
  ];

  const renderOverview = () => (
    <Grid container spacing={3}>
      {/* System Status */}
      <Grid item xs={12}>
        <Alert severity="success" sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            🎯 Super Admin Testing Interface Active
          </Typography>
          <Typography variant="body2">
            You have access to all dashboard types and system components for comprehensive testing.
            Use the tabs above to switch between different user perspectives.
          </Typography>
        </Alert>
      </Grid>

      {/* Quick Stats */}
      <Grid item xs={12} md={6} lg={3}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              System Health
            </Typography>
            <Typography variant="h3" color="success.main">
              98.9%
            </Typography>
            <Typography variant="body2" color="text.secondary">
              All systems operational
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6} lg={3}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Active Organizations
            </Typography>
            <Typography variant="h3" color="primary.main">
              5
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Demo organizations available
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6} lg={3}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Test Users
            </Typography>
            <Typography variant="h3" color="info.main">
              25+
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Different roles available
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6} lg={3}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Feature Flags
            </Typography>
            <Typography variant="h3" color="warning.main">
              ALL
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Full access enabled
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      {/* Available Dashboards */}
      <Grid item xs={12}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Available Dashboard Types
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Click on any dashboard type to test the specific user experience:
          </Typography>

          <Grid container spacing={2}>
            {[
              {
                title: 'Hospital Dashboard',
                description: 'Enterprise hospital management with IPD, OPD, billing',
                users: 'Super Admin, Hospital Admin, Doctors, Nurses',
                subscription: 'Enterprise',
                color: 'primary'
              },
              {
                title: 'Dental Dashboard',
                description: 'Dental practice management with procedures, orthodontics',
                users: 'Dental Admin, Dentists, Orthodontists',
                subscription: 'Professional',
                color: 'info'
              },
              {
                title: 'Pharmacy Dashboard',
                description: 'Inventory management, prescription dispensing, compliance',
                users: 'Pharmacy Admin, Pharmacists, Inventory Managers',
                subscription: 'Professional',
                color: 'success'
              },
              {
                title: 'Clinic Dashboard',
                description: 'Small clinic management with basic features',
                users: 'Clinic Doctors, Nurses, Receptionists',
                subscription: 'Starter',
                color: 'secondary'
              }
            ].map((dashboard, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                      <Typography variant="h6">
                        {dashboard.title}
                      </Typography>
                      <Chip
                        label={dashboard.subscription}
                        color={dashboard.color}
                        size="small"
                      />
                    </Box>

                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {dashboard.description}
                    </Typography>

                    <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                      <strong>User Types:</strong> {dashboard.users}
                    </Typography>

                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => setActiveTab(index + 1)}
                      sx={{ mt: 'auto' }}
                    >
                      Test Dashboard
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Grid>

      {/* Feature Flag Testing */}
      <Grid item xs={12}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Feature Flag Testing
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            As Super Admin, you have access to all feature flags for comprehensive testing:
          </Typography>

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {[
              'DASHBOARD_REVENUE_WIDGET',
              'PATIENT_ADVANCED_STATS',
              'AI_INSIGHTS_PAGE',
              'OCR_INSURANCE_CARD_SCAN',
              'QR_HEALTH_RECORDS_GENERATION',
              'VOICE_TO_TEXT_TRANSCRIPTION',
              'TELEMEDICINE_VIDEO_CALLS',
              'WHITE_LABEL_BRANDING'
            ].map((flag) => (
              <Chip
                key={flag}
                label={flag}
                color="success"
                variant="outlined"
                size="small"
              />
            ))}
          </Box>
        </Paper>
      </Grid>

      {/* Testing Instructions */}
      <Grid item xs={12}>
        <Alert severity="info">
          <Typography variant="subtitle2" gutterBottom>
            Testing Instructions:
          </Typography>
          <Typography variant="body2" component="div">
            1. Use the tabs above to switch between different dashboard types<br/>
            2. Each dashboard shows widgets and features based on subscription tiers<br/>
            3. Feature flags control what each user type can see<br/>
            4. Test different user roles using the login page credentials<br/>
            5. Verify that each role sees appropriate content and functionality
          </Typography>
        </Alert>
      </Grid>
    </Grid>
  );

  const renderDashboardByTab = () => {
    switch (activeTab) {
      case 0:
        return renderOverview();
      case 1:
        return <HospitalDashboard testingMode={true} />;
      case 2:
        return <DentalDashboard testingMode={true} />;
      case 3:
        return <PharmacyDashboard testingMode={true} />;
      case 4:
        return <ClinicDashboard testingMode={true} />;
      case 5:
        return renderAnalyticsDashboard();
      case 6:
        return renderSystemDashboard();
      default:
        return renderOverview();
    }
  };

  const renderAnalyticsDashboard = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Alert severity="info" sx={{ mb: 3 }}>
          Advanced Analytics Dashboard - Available in Enterprise tier
        </Alert>
      </Grid>

      <Grid item xs={12} md={6}>
        <PatientStatsWidget />
      </Grid>

      <Grid item xs={12} md={6}>
        <RevenueWidget />
      </Grid>
    </Grid>
  );

  const renderSystemDashboard = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Alert severity="warning" sx={{ mb: 3 }}>
          System Administration Dashboard - Super Admin Only
        </Alert>
      </Grid>

      <Grid item xs={12}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            System Configuration
          </Typography>
          <Typography variant="body2" color="text.secondary">
            System administration features would be implemented here.
          </Typography>
        </Paper>
      </Grid>
    </Grid>
  );

  return (
    <Box>
      {/* Dashboard Type Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          {dashboardTabs.map((tab, index) => (
            <Tab
              key={tab.value}
              label={tab.label}
              icon={<tab.icon />}
              iconPosition="start"
              sx={{ minHeight: 64 }}
            />
          ))}
        </Tabs>
      </Paper>

      {/* Dashboard Content */}
      {renderDashboardByTab()}
    </Box>
  );
};

export default SuperAdminDashboard;