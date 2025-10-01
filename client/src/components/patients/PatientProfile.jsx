import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Avatar,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  Tab,
  Tabs,
  Alert,
  IconButton,
  Tooltip,
  Paper
} from '@mui/material';
import {
  Edit as EditIcon,
  MedicalServices as MedicalIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  Warning as EmergencyIcon,
  QrCode as QrCodeIcon,
  Print as PrintIcon,
  Share as ShareIcon,
  Compare as CompareIcon,
  Visibility as ViewIcon,
  Assignment as AssignmentIcon,
  LocalHospital as HospitalIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';
import { selectFeatureFlags } from '../../store/slices/authSlice';

const PatientProfile = ({
  patient,
  onEdit,
  onViewRecords,
  onBack,
  onAddToComparison
}) => {
  const featureFlags = useSelector(selectFeatureFlags);
  const [currentTab, setCurrentTab] = useState(0);

  // Feature flag checks
  const hasPhotoUpload = featureFlags['PATIENT_PHOTO_UPLOAD'];
  const hasQRGeneration = featureFlags['QR_HEALTH_RECORDS_GENERATION'];
  const hasAIRiskScore = featureFlags['PATIENT_AI_RISK_SCORE'];
  const hasAdvancedStats = featureFlags['PATIENT_ADVANCED_STATS'];

  // Sample visit history
  const visitHistory = [
    {
      id: 1,
      date: '2024-09-20',
      type: 'OPD',
      doctor: 'Dr. Nirav Dhameliya',
      diagnosis: 'Hypertension follow-up',
      status: 'Completed'
    },
    {
      id: 2,
      date: '2024-08-15',
      type: 'Emergency',
      doctor: 'Dr. Sneha Patel',
      diagnosis: 'Chest pain evaluation',
      status: 'Completed'
    },
    {
      id: 3,
      date: '2024-07-10',
      type: 'OPD',
      doctor: 'Dr. Nirav Dhameliya',
      diagnosis: 'Routine checkup',
      status: 'Completed'
    }
  ];

  // Sample medical alerts
  const medicalAlerts = [
    {
      type: 'allergy',
      message: 'Allergic to Penicillin',
      severity: 'high'
    },
    {
      type: 'medication',
      message: 'Currently on blood pressure medication',
      severity: 'medium'
    }
  ];

  // Sample vital signs
  const latestVitals = {
    bloodPressure: '120/80',
    heartRate: '72 bpm',
    temperature: '98.6°F',
    weight: '70 kg',
    height: '170 cm',
    bmi: '24.2',
    recordedDate: '2024-09-20'
  };

  const handleTabChange = (event, newValue) => {
    setCurrentTab(newValue);
  };

  const calculateAge = (dob) => {
    const today = new Date();
    const birthDate = new Date(dob);
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      return age - 1;
    }
    return age;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'success';
      case 'Inactive': return 'default';
      case 'Deceased': return 'error';
      default: return 'default';
    }
  };

  const renderBasicInfo = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            {hasPhotoUpload && (
              <Avatar
                src={patient.photoUrl}
                alt={patient.patientName}
                sx={{ width: 120, height: 120, mx: 'auto', mb: 2 }}
              >
                {patient.patientName?.charAt(0)}
              </Avatar>
            )}

            <Typography variant="h5" gutterBottom>
              {patient.title} {patient.firstName} {patient.lastName}
            </Typography>

            <Chip
              label={`UHID: ${patient.uhid}`}
              color="primary"
              variant="outlined"
              sx={{ mb: 2 }}
            />

            <Chip
              label={patient.status}
              color={getStatusColor(patient.status)}
              sx={{ mb: 2, display: 'block' }}
            />

            {hasQRGeneration && patient.hasQrCode && (
              <Box sx={{ mt: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={<QrCodeIcon />}
                  size="small"
                >
                  View QR Code
                </Button>
              </Box>
            )}

            {hasAIRiskScore && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  AI Risk Score
                </Typography>
                <Chip
                  label="Low Risk"
                  color="success"
                  size="small"
                />
              </Box>
            )}
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={8}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Personal Information
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Gender
                </Typography>
                <Typography variant="body1">
                  {patient.gender}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Age
                </Typography>
                <Typography variant="body1">
                  {calculateAge(patient.dob)} years
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Date of Birth
                </Typography>
                <Typography variant="body1">
                  {formatDate(patient.dob)}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Blood Group
                </Typography>
                <Typography variant="body1">
                  {patient.bloodGroup || 'Not recorded'}
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Contact Information
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <List dense>
                  <ListItem>
                    <ListItemIcon>
                      <PhoneIcon />
                    </ListItemIcon>
                    <ListItemText
                      primary="Primary Mobile"
                      secondary={patient.mobile}
                    />
                  </ListItem>

                  {patient.email && (
                    <ListItem>
                      <ListItemIcon>
                        <EmailIcon />
                      </ListItemIcon>
                      <ListItemText
                        primary="Email"
                        secondary={patient.email}
                      />
                    </ListItem>
                  )}

                  <ListItem>
                    <ListItemIcon>
                      <LocationIcon />
                    </ListItemIcon>
                    <ListItemText
                      primary="City"
                      secondary={patient.city}
                    />
                  </ListItem>

                  {patient.emergencyContactName && (
                    <ListItem>
                      <ListItemIcon>
                        <EmergencyIcon />
                      </ListItemIcon>
                      <ListItemText
                        primary="Emergency Contact"
                        secondary={`${patient.emergencyContactName} - ${patient.emergencyContactPhone}`}
                      />
                    </ListItem>
                  )}
                </List>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderMedicalInfo = () => (
    <Grid container spacing={3}>
      {/* Medical Alerts */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Medical Alerts
            </Typography>

            {medicalAlerts.length > 0 ? (
              medicalAlerts.map((alert, index) => (
                <Alert
                  key={index}
                  severity={alert.severity === 'high' ? 'error' : 'warning'}
                  sx={{ mb: 1 }}
                >
                  {alert.message}
                </Alert>
              ))
            ) : (
              <Typography color="text.secondary">
                No medical alerts recorded
              </Typography>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Latest Vitals */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Latest Vital Signs
            </Typography>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              Recorded on {formatDate(latestVitals.recordedDate)}
            </Typography>

            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={6}>
                <Paper sx={{ p: 1, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Blood Pressure
                  </Typography>
                  <Typography variant="h6">
                    {latestVitals.bloodPressure}
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={6}>
                <Paper sx={{ p: 1, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Heart Rate
                  </Typography>
                  <Typography variant="h6">
                    {latestVitals.heartRate}
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={6}>
                <Paper sx={{ p: 1, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Weight
                  </Typography>
                  <Typography variant="h6">
                    {latestVitals.weight}
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={6}>
                <Paper sx={{ p: 1, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    BMI
                  </Typography>
                  <Typography variant="h6">
                    {latestVitals.bmi}
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      {/* Visit Summary */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Visit Summary
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h4" color="primary">
                    {patient.totalVisits}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Visits
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={6}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="body1" color="primary">
                    {formatDate(patient.lastVisit)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Last Visit
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderVisitHistory = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Visit History
        </Typography>

        <Timeline>
          {visitHistory.map((visit, index) => (
            <TimelineItem key={visit.id}>
              <TimelineSeparator>
                <TimelineDot color={visit.type === 'Emergency' ? 'error' : 'primary'}>
                  {visit.type === 'Emergency' ? <EmergencyIcon /> : <HospitalIcon />}
                </TimelineDot>
                {index < visitHistory.length - 1 && <TimelineConnector />}
              </TimelineSeparator>
              <TimelineContent>
                <Paper sx={{ p: 2, mb: 1 }}>
                  <Typography variant="body1" fontWeight="medium">
                    {visit.diagnosis}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {visit.doctor} • {formatDate(visit.date)} • {visit.type}
                  </Typography>
                  <Chip
                    label={visit.status}
                    size="small"
                    color={visit.status === 'Completed' ? 'success' : 'default'}
                    sx={{ mt: 1 }}
                  />
                </Paper>
              </TimelineContent>
            </TimelineItem>
          ))}
        </Timeline>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Patient Profile
        </Typography>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            onClick={onBack}
          >
            Back to List
          </Button>

          <Button
            variant="outlined"
            startIcon={<EditIcon />}
            onClick={onEdit}
          >
            Edit
          </Button>

          <Button
            variant="outlined"
            startIcon={<MedicalIcon />}
            onClick={onViewRecords}
          >
            Medical Records
          </Button>

          {hasAdvancedStats && (
            <Button
              variant="outlined"
              startIcon={<CompareIcon />}
              onClick={onAddToComparison}
            >
              Add to Compare
            </Button>
          )}

          <Tooltip title="Print Profile">
            <IconButton>
              <PrintIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Share">
            <IconButton>
              <ShareIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={currentTab} onChange={handleTabChange}>
          <Tab label="Basic Information" />
          <Tab label="Medical Information" />
          <Tab label="Visit History" />
        </Tabs>
      </Box>

      {/* Tab Content */}
      {currentTab === 0 && renderBasicInfo()}
      {currentTab === 1 && renderMedicalInfo()}
      {currentTab === 2 && renderVisitHistory()}
    </Box>
  );
};

export default PatientProfile;