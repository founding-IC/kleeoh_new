import React from 'react';
import { Grid, Alert, Box } from '@mui/material';
import { useSelector } from 'react-redux';
import PatientStatsWidget from '../widgets/medical/PatientStatsWidget';
import RevenueWidget from '../widgets/medical/RevenueWidget';
import { useFeatureFlag } from '../../../hooks/useFeatureFlag';

const DentalDashboard = ({ testingMode = false }) => {
  const { organization } = useSelector(state => state.auth);
  const hasRevenueWidget = useFeatureFlag('DASHBOARD_REVENUE_WIDGET');

  return (
    <Box>
      {testingMode && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Dental Dashboard - Professional subscription tier features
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
        <Grid item xs={12}>
          <Alert severity="info">
            Dental-specific features: Procedure tracking, Orthodontic management, Recall system
          </Alert>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DentalDashboard;