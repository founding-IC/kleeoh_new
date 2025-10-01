import React from 'react';
import { Grid, Alert, Box } from '@mui/material';
import { useSelector } from 'react-redux';
import PatientStatsWidget from '../widgets/medical/PatientStatsWidget';
import RevenueWidget from '../widgets/medical/RevenueWidget';
import AppointmentStatsWidget from '../widgets/medical/AppointmentStatsWidget';
import AppointmentCalendarWidget from '../widgets/appointments/AppointmentCalendarWidget';
import { useFeatureFlag } from '../../../hooks/useFeatureFlag';

const AdminDashboard = ({ testingMode = false }) => {
  const { organization } = useSelector(state => state.auth);
  const hasRevenueWidget = useFeatureFlag('DASHBOARD_REVENUE_WIDGET');
  const hasAdvancedStats = useFeatureFlag('PATIENT_ADVANCED_STATS');

  return (
    <Box>
      {testingMode && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Admin Dashboard - General administration features
        </Alert>
      )}

      <Grid container spacing={3}>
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

        {/* Calendar Widget */}
        <Grid item xs={12} lg={8}>
          <AppointmentCalendarWidget variant="today" maxHeight={400} />
        </Grid>

        {/* Organization-specific info */}
        <Grid item xs={12} lg={4}>
          <Alert severity="info">
            <strong>Organization Info</strong><br/>
            Name: {organization?.org_name || 'General Clinic'}<br/>
            Type: {organization?.org_type?.replace('_', ' ').toUpperCase() || 'Medical Facility'}<br/>
            Subscription: {organization?.subscription_tier?.toUpperCase() || 'STARTER'}
          </Alert>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminDashboard;