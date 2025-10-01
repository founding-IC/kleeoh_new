import React from 'react';
import { Box, Typography, Card, CardContent, Grid } from '@mui/material';
import { History as HistoryIcon } from '@mui/icons-material';

const PatientHistory = ({ patient = {} }) => {
  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <HistoryIcon color="primary" />
        Medical & Social History
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Medical History</Typography>
              <Typography variant="body2" color="text.secondary">
                No significant medical history recorded.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Social History</Typography>
              <Typography variant="body2" color="text.secondary">
                No social history recorded.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Family History</Typography>
              <Typography variant="body2" color="text.secondary">
                No family history recorded.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Surgical History</Typography>
              <Typography variant="body2" color="text.secondary">
                No surgical history recorded.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PatientHistory;