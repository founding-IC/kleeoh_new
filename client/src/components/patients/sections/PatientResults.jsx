import React from 'react';
import { Box, Typography, Card, CardContent, Chip, Button, Grid } from '@mui/material';
import { Add as AddIcon, Science as ResultsIcon } from '@mui/icons-material';

const PatientResults = ({ patient = {} }) => {
  const results = [
    { id: 1, test: 'Lipid Panel', date: '2024-04-24', status: 'Normal', provider: 'Lab Results' },
    { id: 2, test: 'HbA1c', date: '2024-03-15', status: 'Elevated', provider: 'Lab Results' },
    { id: 3, test: 'Complete Blood Count', date: '2024-02-10', status: 'Normal', provider: 'Lab Results' }
  ];

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">Lab Results & Tests</Typography>
        <Button startIcon={<AddIcon />} variant="contained" color="primary">
          Order Test
        </Button>
      </Box>

      <Grid container spacing={2}>
        {results.map((result) => (
          <Grid item xs={12} md={6} key={result.id}>
            <Card variant="outlined">
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <ResultsIcon color="primary" />
                  <Typography variant="h6">{result.test}</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Date: {result.date} | {result.provider}
                </Typography>
                <Chip
                  label={result.status}
                  size="small"
                  color={result.status === 'Normal' ? 'success' : 'warning'}
                  variant="outlined"
                  sx={{ mt: 1 }}
                />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default PatientResults;