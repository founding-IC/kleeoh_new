import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  List,
  ListItem,
  ListItemText,
  Button,
  IconButton,
  Grid
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  MoreVert as MoreVertIcon
} from '@mui/icons-material';

const PatientProblems = ({ patient = {}, activeTab = 'problems' }) => {
  const problems = [
    {
      id: 1,
      type: 'Chronic',
      title: 'Type 2 Diabetes Mellitus',
      code: 'E11.9',
      status: 'Active',
      onset: '2020-01-15',
      provider: 'Dr. Smith'
    },
    {
      id: 2,
      type: 'Chronic',
      title: 'Essential Hypertension',
      code: 'I10',
      status: 'Active',
      onset: '2019-06-20',
      provider: 'Dr. Johnson'
    },
    {
      id: 3,
      type: 'Acute',
      title: 'Upper Respiratory Infection',
      code: 'J06.9',
      status: 'Resolved',
      onset: '2024-02-10',
      provider: 'Dr. Wilson'
    }
  ];

  const diagnosisGaps = [
    {
      id: 1,
      title: 'Diabetes with Chronic Complications',
      code: 'CMS-HCC 37',
      rafWeight: '0.166',
      status: 'Open'
    },
    {
      id: 2,
      title: 'Other Significant Endocrine Disorders',
      code: 'CMS-HCC 23',
      rafWeight: '0.194',
      status: 'Open'
    }
  ];

  const renderActiveProblems = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">Active Problems</Typography>
        <Button startIcon={<AddIcon />} variant="outlined" size="small">
          Add Problem
        </Button>
      </Box>

      <Grid container spacing={2}>
        {problems.filter(p => p.status === 'Active').map((problem) => (
          <Grid item xs={12} key={problem.id}>
            <Card variant="outlined">
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle1" fontWeight="bold">
                      {problem.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {problem.code} | Onset: {problem.onset}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Provider: {problem.provider}
                    </Typography>
                    <Box sx={{ mt: 1 }}>
                      <Chip label={problem.type} size="small" color="primary" variant="outlined" />
                      <Chip label={problem.status} size="small" color="success" variant="outlined" sx={{ ml: 1 }} />
                    </Box>
                  </Box>
                  <Box>
                    <IconButton size="small">
                      <EditIcon />
                    </IconButton>
                    <IconButton size="small">
                      <MoreVertIcon />
                    </IconButton>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  const renderDiagnosisGaps = () => (
    <Box>
      <Typography variant="h6" gutterBottom>Diagnosis Gaps</Typography>

      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <Chip label="Open (3)" color="primary" />
        <Chip label="Addressed (0)" color="default" variant="outlined" />
        <Chip label="Dismissed (0)" color="default" variant="outlined" />
      </Box>

      <Typography variant="subtitle2" color="primary" gutterBottom>
        Previously Diagnosed | Gap Score 0.134
      </Typography>

      {diagnosisGaps.map((gap) => (
        <Card key={gap.id} variant="outlined" sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="subtitle1">
              {gap.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {gap.code} | RAF weight {gap.rafWeight}
            </Typography>
            <Chip label={gap.status} size="small" color="warning" variant="outlined" sx={{ mt: 1 }} />
          </CardContent>
        </Card>
      ))}
    </Box>
  );

  const renderHistoricalProblems = () => (
    <Box>
      <Typography variant="h6" gutterBottom>Historical Problems</Typography>

      {problems.filter(p => p.status === 'Resolved').map((problem) => (
        <Card key={problem.id} variant="outlined" sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="subtitle1">
              {problem.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {problem.code} | Resolved: {problem.onset}
            </Typography>
            <Box sx={{ mt: 1 }}>
              <Chip label={problem.type} size="small" color="default" variant="outlined" />
              <Chip label={problem.status} size="small" color="default" variant="outlined" sx={{ ml: 1 }} />
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'diagnosis-gaps':
        return renderDiagnosisGaps();
      case 'historical-problems':
        return renderHistoricalProblems();
      case 'active-problems':
      default:
        return renderActiveProblems();
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      {renderContent()}
    </Box>
  );
};

export default PatientProblems;