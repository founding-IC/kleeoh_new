import React from 'react';
import { Grid, Alert, Box } from '@mui/material';
import { useSelector } from 'react-redux';
import PatientStatsWidget from '../widgets/medical/PatientStatsWidget';
import RevenueWidget from '../widgets/medical/RevenueWidget';
import ExpiryAlertsWidget from '../widgets/pharmacy/ExpiryAlertsWidget';
import { useFeatureFlag } from '../../../hooks/useFeatureFlag';

const PharmacyDashboard = ({ testingMode = false }) => {
  const { organization } = useSelector(state => state.auth);
  const hasRevenueWidget = useFeatureFlag('DASHBOARD_REVENUE_WIDGET');

  return (
    <Box>
      {testingMode && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Pharmacy Dashboard - Professional subscription tier features
        </Alert>
      )}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <PatientStatsWidget />
        </Grid>
        {hasRevenueWidget && (
          <Grid item xs={12} md={6}>
            <RevenueWidget />
          </Grid>
        )}
        <Grid item xs={12} md={6}>
          <ExpiryAlertsWidget />
        </Grid>
        <Grid item xs={12}>
          <Alert severity="info">
            Pharmacy-specific features: Inventory management, Prescription dispensing, Expiry alerts
          </Alert>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PharmacyDashboard;