import React, { useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Alert,
  Badge,
  Tooltip,
  LinearProgress
} from '@mui/material';
import {
  Add as AddIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  LocalPharmacy as PharmacyIcon,
  Favorite as HeartIcon,
  Thermostat as TempIcon,
  Speed as BPIcon,
  MonitorWeight as WeightIcon,
  Height as HeightIcon,
  Psychology as MentalIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';

const PatientOverview = ({ patient = {} }) => {
  const [editingSection, setEditingSection] = useState(null);
  const [reasonForVisit, setReasonForVisit] = useState('');
  const [showReasonDropdown, setShowReasonDropdown] = useState(false);
  const [newPatientChecked, setNewPatientChecked] = useState(false);
  const [urgentAppointment, setUrgentAppointment] = useState(false);

  // Demo data
  const activeProblems = [
    {
      id: 1,
      type: 'Chronic',
      title: 'Migrane with Aura',
      code: 'G43.109',
      description: 'Migrane with aura, not intractable, without status migrainosus',
      status: 'Active'
    }
  ];

  const vitals = {
    height: { value: '6 ft 0 in', date: '03-29-2024', status: 'normal' },
    weight: { value: '187 lbs', date: '03-29-2024', status: 'normal' },
    bmi: { value: '25.4', date: '03-29-2024', status: 'normal' },
    bp: { value: '134/70', date: '03-29-2024', status: 'high' },
    pulse: { value: '70 bpm', date: '03-29-2024', status: 'normal' },
    rr: { value: '18', date: '03-29-2024', status: 'normal' },
    temp: { value: '98.6°F', date: '03-29-2024', status: 'normal' },
    o2sat: { value: '99% Room Air at Rest', date: '03-29-2024', status: 'normal' },
    painScale: { value: '0', date: '08-01-2023', status: 'normal' }
  };

  const reasonOptions = [
    'Follow-Up: mixed hyperlipidemia',
    'Follow-Up: diabetes mellitus',
    'Follow-Up: essential hypertension',
    'COPD',
    'COVID-19 symptoms',
    'Colposcopy',
    'COVID-19 Vaccination',
    'DOT Acute',
    'DOT Annual',
    'DOT pre-employment',
    'Encounter for follow up',
    'Flu-like symptoms',
    'Gender Dysphoria'
  ];

  const getVitalStatusColor = (status) => {
    switch (status) {
      case 'normal': return 'success';
      case 'high': return 'warning';
      case 'low': return 'info';
      case 'critical': return 'error';
      default: return 'default';
    }
  };

  const getVitalIcon = (type) => {
    switch (type) {
      case 'height': return <HeightIcon />;
      case 'weight': return <WeightIcon />;
      case 'bp': return <BPIcon />;
      case 'pulse': return <HeartIcon />;
      case 'temp': return <TempIcon />;
      default: return <CheckCircleIcon />;
    }
  };

  const handleEditSection = (section) => {
    setEditingSection(section);
  };

  const handleSaveSection = () => {
    setEditingSection(null);
    // Save logic here
  };

  const handleCancelEdit = () => {
    setEditingSection(null);
    // Reset form values
  };

  return (
    <Grid container spacing={3}>
      {/* Left Column */}
      <Grid item xs={12} lg={8}>
        {/* Reason for Visit */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                Reason for Visit
                <Button
                  startIcon={<AddIcon />}
                  size="small"
                  variant="outlined"
                  color="primary"
                  onClick={() => setShowReasonDropdown(!showReasonDropdown)}
                >
                  REASON
                </Button>
              </Typography>
            </Box>

            {!reasonForVisit ? (
              <Typography color="text.secondary" sx={{ mb: 2 }}>
                None recorded
              </Typography>
            ) : (
              <Box sx={{ mb: 2 }}>
                <Chip
                  label={reasonForVisit}
                  onDelete={() => setReasonForVisit('')}
                  color="primary"
                  variant="outlined"
                />
              </Box>
            )}

            {showReasonDropdown && (
              <Box sx={{ mb: 2 }}>
                <TextField
                  fullWidth
                  placeholder="Search or type reason..."
                  variant="outlined"
                  size="small"
                  sx={{ mb: 1 }}
                />
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Follow-Up reasons (3)
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mb: 2 }}>
                  {reasonOptions.slice(0, 3).map((reason, index) => (
                    <Button
                      key={index}
                      onClick={() => {
                        setReasonForVisit(reason);
                        setShowReasonDropdown(false);
                      }}
                      sx={{ justifyContent: 'flex-start', textAlign: 'left' }}
                      size="small"
                    >
                      {reason}
                    </Button>
                  ))}
                </Box>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  All reasons (108)
                </Typography>
                <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
                  {reasonOptions.map((reason, index) => (
                    <Button
                      key={index}
                      onClick={() => {
                        setReasonForVisit(reason);
                        setShowReasonDropdown(false);
                      }}
                      sx={{
                        justifyContent: 'flex-start',
                        textAlign: 'left',
                        display: 'block',
                        width: '100%'
                      }}
                      size="small"
                    >
                      {reason}
                    </Button>
                  ))}
                </Box>
              </Box>
            )}

            <FormControlLabel
              control={
                <Checkbox
                  checked={newPatientChecked}
                  onChange={(e) => setNewPatientChecked(e.target.checked)}
                />
              }
              label="Newly referred patient, patient being referred back or new patient"
            />

            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <WarningIcon fontSize="small" />
                NOTE
              </Typography>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={urgentAppointment}
                    onChange={(e) => setUrgentAppointment(e.target.checked)}
                  />
                }
                label="This appointment is urgent"
              />
            </Box>
          </CardContent>
        </Card>

        {/* Active Problems */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">
                Active Problems
              </Typography>
              <Button
                startIcon={<AddIcon />}
                size="small"
                variant="outlined"
                color="primary"
              >
                Add Problem
              </Button>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <Chip label="Chronic" color="primary" variant="outlined" />
                <Chip label="3 Diagnosis Gaps" color="info" variant="outlined" />
                <Chip label="0 problems" color="default" variant="outlined" />
              </Box>

              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <Chip label="Acute" color="warning" variant="outlined" />
                <Chip label="1 problem" color="default" variant="outlined" />
              </Box>
            </Box>

            {activeProblems.map((problem) => (
              <Card key={problem.id} variant="outlined" sx={{ mb: 2 }}>
                <CardContent sx={{ py: 2 }}>
                  <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                    {problem.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {problem.code} {problem.description}
                  </Typography>
                  <Chip label={problem.type} size="small" color="primary" variant="outlined" />
                </CardContent>
              </Card>
            ))}

            <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 2 }}>
              Not Categorized - 0 problems
            </Typography>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <CheckCircleIcon color="success" fontSize="small" />
              <Typography variant="subtitle2">
                SECTION NOTE
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AddIcon fontSize="small" color="primary" />
              <Typography variant="subtitle2" color="primary">
                Care Episodes and Tracking
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              None recorded.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Reviewed
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      {/* Right Column */}
      <Grid item xs={12} lg={4}>
        {/* Vitals */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">
                Vitals
              </Typography>
              <Button
                startIcon={<CheckCircleIcon />}
                size="small"
                variant="outlined"
                color="success"
              >
                FLOWSHEETS
              </Button>
            </Box>

            <List dense>
              {Object.entries(vitals).map(([key, vital]) => (
                <ListItem key={key} sx={{ px: 0 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    {getVitalIcon(key)}
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2">
                          {key.toUpperCase()}
                        </Typography>
                        <Typography variant="body2" fontWeight="bold">
                          {vital.value}
                        </Typography>
                      </Box>
                    }
                    secondary={
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="caption" color="text.secondary">
                          {vital.date}
                        </Typography>
                        <Chip
                          label={vital.status}
                          size="small"
                          color={getVitalStatusColor(vital.status)}
                          variant="outlined"
                        />
                      </Box>
                    }
                  />
                </ListItem>
              ))}
            </List>

            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary">
                ⚪ Not Performed - select reason -
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ⚪ Out of Range
              </Typography>
            </Box>
          </CardContent>
        </Card>

        {/* Additional Sections */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Intake
            </Typography>

            <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
              Vitals
            </Typography>
            <Typography variant="body2" color="text.secondary">
              None recorded
            </Typography>

            <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
              Gyn History Updates
            </Typography>
            <Typography variant="body2" color="text.secondary">
              None recorded
            </Typography>

            <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
              Social History Updates
            </Typography>
            <Typography variant="body2" color="text.secondary">
              None recorded
            </Typography>
          </CardContent>
        </Card>

        {/* Diagnosis Gaps */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Diagnosis Gaps
            </Typography>

            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <Chip label="Open (3)" color="primary" variant="filled" />
              <Chip label="Addressed (0)" color="default" variant="outlined" />
              <Chip label="Dismissed (0)" color="default" variant="outlined" />
            </Box>

            <Typography variant="subtitle2" color="primary" gutterBottom>
              Previously Diagnosed Gap Score 0.134
            </Typography>

            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" gutterBottom>
                CMS-HCC 37: Diabetes with Chronic Complications
              </Typography>
              <Typography variant="caption" color="text.secondary">
                RAF weight 0.166
              </Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" gutterBottom>
                Type 2 diabetes mellitus with diabetic cataract | E11.36
              </Typography>
              <Typography variant="caption" color="text.secondary">
                "jjohnson, manual add, 04/19/2024"
              </Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" gutterBottom>
                Type 2 diabetes mellitus with diabetic nephropathy | E11.21
              </Typography>
              <Typography variant="caption" color="text.secondary">
                jjarvis, manual add, 01/01/2023
              </Typography>
            </Box>

            <Typography variant="subtitle2" color="primary" gutterBottom sx={{ mt: 2 }}>
              Inferred from Clinical Evidence
            </Typography>

            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" gutterBottom>
                CMS-HCC 23 (v24): Other Significant Endocrine and Metabolic Disorders
              </Typography>
              <Typography variant="caption" color="text.secondary">
                RAF weight 0.194
              </Typography>
            </Box>

            <Box>
              <Typography variant="body2" gutterBottom>
                Please Select an ICD10 Code
              </Typography>
              <Typography variant="caption" color="text.secondary">
                jjarvis, manual add, 01/01/2023
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                <Chip label="Medication" size="small" variant="outlined" />
                <Chip label="Metformin" size="small" variant="outlined" />
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default PatientOverview;