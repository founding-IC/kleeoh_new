import React from 'react';
import { Grid, Alert, Box } from '@mui/material';
import { useSelector } from 'react-redux';
import PatientStatsWidget from '../widgets/medical/PatientStatsWidget';
import { useFeatureFlag } from '../../../hooks/useFeatureFlag';

const ClinicDashboard = ({ testingMode = false }) => {
  const { organization } = useSelector(state => state.auth);
  const hasRevenueWidget = useFeatureFlag('DASHBOARD_REVENUE_WIDGET');

  return (
    <Box>
      {testingMode && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Clinic Dashboard - Starter subscription tier features
        </Alert>
      )}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <PatientStatsWidget />
        </Grid>
        <Grid item xs={12} md={6}>
          <Alert severity="info">
            Basic clinic features: Patient management, Appointments, Basic billing
          </Alert>
        </Grid>
        {!hasRevenueWidget && (
          <Grid item xs={12}>
            <Alert severity="warning">
              Upgrade to Professional tier to unlock Revenue Analytics and advanced features
            </Alert>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default ClinicDashboard;