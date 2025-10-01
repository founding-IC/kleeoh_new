import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip
} from '@mui/material';
import {
  Add as AddIcon,
  MonitorHeart as VitalsIcon,
  TrendingUp as TrendingUpIcon
} from '@mui/icons-material';

const PatientVitals = ({ patient = {} }) => {
  const vitalsHistory = [
    {
      date: '2024-03-29',
      time: '10:30 AM',
      height: '6 ft 0 in',
      weight: '187 lbs',
      bmi: '25.4',
      bp: '134/70',
      pulse: '70',
      temp: '98.6°F',
      respRate: '18',
      o2Sat: '99%',
      pain: '0/10'
    },
    {
      date: '2024-02-15',
      time: '2:15 PM',
      height: '6 ft 0 in',
      weight: '185 lbs',
      bmi: '25.1',
      bp: '128/75',
      pulse: '72',
      temp: '98.4°F',
      respRate: '16',
      o2Sat: '98%',
      pain: '1/10'
    }
  ];

  const getStatusColor = (type, value) => {
    // Simple logic for demonstration
    if (type === 'bp' && value.includes('134')) return 'warning';
    if (type === 'bmi' && parseFloat(value) > 25) return 'warning';
    return 'success';
  };

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">Vital Signs</Typography>
        <Button startIcon={<AddIcon />} variant="contained" color="primary">
          Record Vitals
        </Button>
      </Box>

      {/* Current Vitals Summary */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <VitalsIcon color="primary" />
            Latest Vitals ({vitalsHistory[0]?.date})
          </Typography>

          <Grid container spacing={2}>
            {[
              { label: 'Height', value: vitalsHistory[0]?.height, type: 'height' },
              { label: 'Weight', value: vitalsHistory[0]?.weight, type: 'weight' },
              { label: 'BMI', value: vitalsHistory[0]?.bmi, type: 'bmi' },
              { label: 'Blood Pressure', value: vitalsHistory[0]?.bp, type: 'bp' },
              { label: 'Pulse', value: vitalsHistory[0]?.pulse + ' bpm', type: 'pulse' },
              { label: 'Temperature', value: vitalsHistory[0]?.temp, type: 'temp' },
              { label: 'Resp Rate', value: vitalsHistory[0]?.respRate + '/min', type: 'resp' },
              { label: 'O2 Saturation', value: vitalsHistory[0]?.o2Sat, type: 'o2' }
            ].map((vital, index) => (
              <Grid item xs={6} md={3} key={index}>
                <Card variant="outlined" sx={{ textAlign: 'center', py: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    {vital.label}
                  </Typography>
                  <Typography variant="h6" sx={{ my: 1 }}>
                    {vital.value}
                  </Typography>
                  <Chip
                    label="Normal"
                    size="small"
                    color={getStatusColor(vital.type, vital.value)}
                    variant="outlined"
                  />
                </Card>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Vitals History Table */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">Vitals History</Typography>
            <Button startIcon={<TrendingUpIcon />} variant="outlined" size="small">
              View Trends
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date/Time</TableCell>
                  <TableCell>Height</TableCell>
                  <TableCell>Weight</TableCell>
                  <TableCell>BMI</TableCell>
                  <TableCell>BP</TableCell>
                  <TableCell>Pulse</TableCell>
                  <TableCell>Temp</TableCell>
                  <TableCell>RR</TableCell>
                  <TableCell>O2 Sat</TableCell>
                  <TableCell>Pain</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {vitalsHistory.map((vital, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Box>
                        <Typography variant="body2">{vital.date}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {vital.time}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{vital.height}</TableCell>
                    <TableCell>{vital.weight}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {vital.bmi}
                        <Chip
                          label={getStatusColor('bmi', vital.bmi) === 'warning' ? 'High' : 'Normal'}
                          size="small"
                          color={getStatusColor('bmi', vital.bmi)}
                          variant="outlined"
                        />
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {vital.bp}
                        <Chip
                          label={getStatusColor('bp', vital.bp) === 'warning' ? 'High' : 'Normal'}
                          size="small"
                          color={getStatusColor('bp', vital.bp)}
                          variant="outlined"
                        />
                      </Box>
                    </TableCell>
                    <TableCell>{vital.pulse}</TableCell>
                    <TableCell>{vital.temp}</TableCell>
                    <TableCell>{vital.respRate}</TableCell>
                    <TableCell>{vital.o2Sat}</TableCell>
                    <TableCell>{vital.pain}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default PatientVitals;