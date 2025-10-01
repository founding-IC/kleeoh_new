import React from 'react';
import { Grid, Alert, Box } from '@mui/material';
import { useSelector } from 'react-redux';

// Import comprehensive widget collection
import PatientStatsWidget from '../widgets/medical/PatientStatsWidget';
import RevenueWidget from '../widgets/medical/RevenueWidget';
import AppointmentStatsWidget from '../widgets/medical/AppointmentStatsWidget';
import BedOccupancyWidget from '../widgets/medical/BedOccupancyWidget';
import DoctorPerformanceWidget from '../widgets/medical/DoctorPerformanceWidget';
import AppointmentCalendarWidget from '../widgets/appointments/AppointmentCalendarWidget';

// Feature Flag Hook
import { useFeatureFlag } from '../../../hooks/useFeatureFlag';

// Placeholder widgets for future implementation
const QuickActionsWidget = () => (
  <Alert severity="info">Quick Actions Widget - Coming Soon</Alert>
);

const NotificationsWidget = () => (
  <Alert severity="info">Notifications Widget - Coming Soon</Alert>
);

const HospitalDashboard = ({ testingMode = false }) => {
  const { user, organization } = useSelector(state => state.auth);

  // Feature flags
  const hasRevenueWidget = useFeatureFlag('DASHBOARD_REVENUE_WIDGET');
  const hasAdvancedStats = useFeatureFlag('PATIENT_ADVANCED_STATS');
  const hasIPDManagement = useFeatureFlag('HMS_IPD_MANAGEMENT');
  const hasBedManagement = useFeatureFlag('HMS_BED_MANAGEMENT');
  const hasDoctorAnalytics = useFeatureFlag('DOCTOR_PERFORMANCE_ANALYTICS');

  return (
    <Box>
      {testingMode && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Hospital Dashboard - Enterprise subscription tier features
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Row 1: Core Statistics */}
        <Grid item xs={12} md={6} lg={4}>
          <PatientStatsWidget />
        </Grid>

        {hasRevenueWidget && (
          <Grid item xs={12} md={6} lg={4}>
            <RevenueWidget />
          </Grid>
        )}

        <Grid item xs={12} md={6} lg={4}>
          <AppointmentStatsWidget />
        </Grid>

        {/* Row 2: Hospital-Specific Features */}
        {hasIPDManagement && hasBedManagement && (
          <Grid item xs={12} md={6} lg={4}>
            <BedOccupancyWidget />
          </Grid>
        )}

        {hasDoctorAnalytics && (
          <Grid item xs={12} md={6} lg={4}>
            <DoctorPerformanceWidget />
          </Grid>
        )}

        <Grid item xs={12} md={6} lg={4}>
          <QuickActionsWidget />
        </Grid>

        {/* Row 3: Calendar and Additional Features */}
        <Grid item xs={12} md={6} lg={8}>
          <AppointmentCalendarWidget variant="calendar" maxHeight={400} />
        </Grid>

        <Grid item xs={12} md={6} lg={4}>
          <NotificationsWidget />
        </Grid>

        {/* Additional enterprise features would go here */}
        {organization?.subscription_tier === 'enterprise' && (
          <Grid item xs={12} md={6}>
            <Alert severity="success">
              Enterprise Features: Advanced Analytics, AI Insights, Custom Reports
            </Alert>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default HospitalDashboard;