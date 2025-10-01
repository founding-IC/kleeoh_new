import React from 'react';
import { Grid, Alert, Box } from '@mui/material';
import PatientStatsWidget from '../widgets/medical/PatientStatsWidget';

const NurseDashboard = ({ testingMode = false }) => (
  <Box>
    {testingMode && (
      <Alert severity="info" sx={{ mb: 3 }}>
        Nurse Dashboard - Patient care and clinical support features
      </Alert>
    )}
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <PatientStatsWidget />
      </Grid>
      <Grid item xs={12} md={6}>
        <Alert severity="info">
          Nursing features: Patient care plans, Medication administration, Vital signs
        </Alert>
      </Grid>
    </Grid>
  </Box>
);

export default NurseDashboard;