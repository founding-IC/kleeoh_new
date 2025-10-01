import React from 'react';
import { Grid, Alert, Box } from '@mui/material';
import PatientStatsWidget from '../widgets/medical/PatientStatsWidget';
import AppointmentCalendarWidget from '../widgets/appointments/AppointmentCalendarWidget';
import { useFeatureFlag } from '../../../hooks/useFeatureFlag';

const DoctorDashboard = ({ testingMode = false }) => {
  const hasAdvancedStats = useFeatureFlag('PATIENT_ADVANCED_STATS');

  return (
    <Box>
      {testingMode && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Doctor Dashboard - Clinical focus with patient care features
        </Alert>
      )}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6} lg={4}>
          <PatientStatsWidget />
        </Grid>

        <Grid item xs={12} md={6} lg={8}>
          <AppointmentCalendarWidget variant="today" maxHeight={400} />
        </Grid>

        <Grid item xs={12}>
          <Alert severity="info">
            Doctor features: Patient appointments, Clinical notes, Prescription management
          </Alert>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DoctorDashboard;