import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Button,
  Grid,
  IconButton
} from '@mui/material';
import {
  Add as AddIcon,
  LocalPharmacy as PharmacyIcon,
  Edit as EditIcon
} from '@mui/icons-material';

const PatientMedications = ({ patient = {} }) => {
  const medications = [
    {
      id: 1,
      name: 'Metformin',
      dosage: '500mg',
      frequency: 'Twice daily',
      route: 'Oral',
      prescriber: 'Dr. Smith',
      startDate: '2023-01-15',
      status: 'Active'
    },
    {
      id: 2,
      name: 'Lisinopril',
      dosage: '10mg',
      frequency: 'Once daily',
      route: 'Oral',
      prescriber: 'Dr. Johnson',
      startDate: '2023-02-20',
      status: 'Active'
    }
  ];

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">Current Medications</Typography>
        <Button startIcon={<AddIcon />} variant="contained" color="primary">
          Prescribe Medication
        </Button>
      </Box>

      <Grid container spacing={2}>
        {medications.map((med) => (
          <Grid item xs={12} md={6} key={med.id}>
            <Card variant="outlined">
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <PharmacyIcon color="primary" />
                      <Typography variant="h6">{med.name}</Typography>
                    </Box>
                    <Typography variant="body1" gutterBottom>
                      {med.dosage} - {med.frequency}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Route: {med.route} | Start: {med.startDate}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Prescribed by: {med.prescriber}
                    </Typography>
                    <Box sx={{ mt: 1 }}>
                      <Chip label={med.status} size="small" color="success" variant="outlined" />
                    </Box>
                  </Box>
                  <IconButton size="small">
                    <EditIcon />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {medications.length === 0 && (
        <Card variant="outlined" sx={{ textAlign: 'center', py: 4 }}>
          <CardContent>
            <PharmacyIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No medications recorded
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Click "Prescribe Medication" to add the first medication
            </Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default PatientMedications;