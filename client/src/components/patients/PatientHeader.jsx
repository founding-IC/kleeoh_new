import React, { useState } from 'react';
import {
  Box,
  Typography,
  Avatar,
  Chip,
  IconButton,
  Button,
  Grid,
  Card,
  Divider,
  Tooltip,
  Menu,
  MenuItem,
  Badge,
  useTheme
} from '@mui/material';
import {
  Person as PersonIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  CalendarToday as CalendarIcon,
  LocalHospital as EmergencyIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Print as PrintIcon,
  Share as ShareIcon,
  QrCode as QrCodeIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  LocalHospital as HospitalIcon
} from '@mui/icons-material';
// import { format, differenceInYears } from 'date-fns';

const PatientHeader = ({
  patient = {},
  onEdit,
  onPrint,
  onShare,
  onGenerateQR,
  showActions = true
}) => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);

  // Default patient data for demo
  const defaultPatient = {
    id: 'KLE123456789',
    uhid: 'KLE123456789',
    title: 'Mr.',
    firstName: 'John',
    lastName: 'Doe',
    dateOfBirth: '1985-06-15',
    gender: 'Male',
    phone: '(555) 123-4567',
    email: 'john.doe@email.com',
    address: '123 Main Street, Anytown, ST 12345',
    photoUrl: null,
    status: 'Active',
    lastVisit: '2024-03-15',
    nextAppointment: '2024-04-01',
    provider: 'Dr. Sarah Smith, MD',
    insuranceStatus: 'Verified',
    emergencyContact: {
      name: 'Jane Doe',
      relationship: 'Spouse',
      phone: '(555) 987-6543'
    },
    alerts: [
      { type: 'allergy', message: 'Penicillin allergy' },
      { type: 'medical', message: 'Diabetes Type 2' }
    ],
    flags: ['VIP', 'New Patient']
  };

  const patientData = { ...defaultPatient, ...patient };

  // Calculate age
  const age = patientData.dateOfBirth
    ? differenceInYears(new Date(), new Date(patientData.dateOfBirth))
    : 0;

  // Get status color
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active': return 'success';
      case 'inactive': return 'default';
      case 'pending': return 'warning';
      case 'blocked': return 'error';
      default: return 'default';
    }
  };

  // Get insurance status color
  const getInsuranceColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'verified': return 'success';
      case 'pending': return 'warning';
      case 'expired': return 'error';
      case 'none': return 'default';
      default: return 'default';
    }
  };

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const getInitials = () => {
    return `${patientData.firstName?.[0] || ''}${patientData.lastName?.[0] || ''}`.toUpperCase();
  };

  return (
    <Card
      sx={{
        background: `linear-gradient(135deg, ${theme.palette.primary.main}20, ${theme.palette.primary.main}40)`,
        border: `1px solid ${theme.palette.primary.main}30`,
        borderRadius: 2,
        overflow: 'visible'
      }}
    >
      <Box sx={{ p: 3 }}>
        {/* Main Header Row */}
        <Grid container alignItems="center" spacing={3}>
          {/* Patient Avatar and Basic Info */}
          <Grid item>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Badge
                overlap="circular"
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                badgeContent={
                  <Chip
                    label={getInitials()}
                    size="small"
                    sx={{
                      backgroundColor: theme.palette.primary.main,
                      color: 'white',
                      fontSize: '0.7rem',
                      height: '20px',
                      minWidth: '20px'
                    }}
                  />
                }
              >
                <Avatar
                  src={patientData.photoUrl}
                  sx={{
                    width: 80,
                    height: 80,
                    backgroundColor: theme.palette.primary.main,
                    fontSize: '1.5rem',
                    fontWeight: 'bold'
                  }}
                >
                  {!patientData.photoUrl && <PersonIcon sx={{ fontSize: 40 }} />}
                </Avatar>
              </Badge>

              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                  <Typography variant="h4" fontWeight="bold" color="primary">
                    {patientData.title} {patientData.firstName} {patientData.lastName}
                  </Typography>
                  <Chip
                    label={patientData.status}
                    color={getStatusColor(patientData.status)}
                    size="small"
                    variant="outlined"
                  />
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 1 }}>
                  <Typography variant="body1" color="text.secondary">
                    <strong>Age:</strong> {age}y {patientData.gender?.[0]} |
                    <strong> DOB:</strong> {patientData.dateOfBirth ? format(new Date(patientData.dateOfBirth), 'MM-dd-yyyy') : 'N/A'}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    <strong>UHID:</strong> #{patientData.uhid}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    <strong>ID:</strong> E#{patientData.id}
                  </Typography>
                </Box>

                {/* Contact Info */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <PhoneIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      {patientData.phone}
                    </Typography>
                  </Box>
                  {patientData.email && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <EmailIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {patientData.email}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
          </Grid>

          {/* Appointment Info */}
          <Grid item xs>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Appointments
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Last Visit
                  </Typography>
                  <Typography variant="body2" fontWeight="medium">
                    {patientData.lastVisit ? format(new Date(patientData.lastVisit), 'MM-dd-yyyy') : 'None'}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Next
                  </Typography>
                  <Typography variant="body2" fontWeight="medium" color="primary">
                    {patientData.nextAppointment ? format(new Date(patientData.nextAppointment), 'MM-dd-yyyy') : 'None'}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Grid>

          {/* Provider Info */}
          <Grid item>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Provider
              </Typography>
              <Typography variant="body2" fontWeight="medium">
                {patientData.provider || 'N/A'}
              </Typography>
              <Chip
                label={patientData.insuranceStatus}
                color={getInsuranceColor(patientData.insuranceStatus)}
                size="small"
                sx={{ mt: 0.5 }}
              />
            </Box>
          </Grid>

          {/* Action Buttons */}
          {showActions && (
            <Grid item>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Tooltip title="Edit Patient">
                  <IconButton
                    onClick={onEdit}
                    sx={{
                      backgroundColor: 'rgba(255,255,255,0.1)',
                      '&:hover': { backgroundColor: 'rgba(255,255,255,0.2)' }
                    }}
                  >
                    <EditIcon />
                  </IconButton>
                </Tooltip>

                <Tooltip title="More Actions">
                  <IconButton
                    onClick={handleMenuClick}
                    sx={{
                      backgroundColor: 'rgba(255,255,255,0.1)',
                      '&:hover': { backgroundColor: 'rgba(255,255,255,0.2)' }
                    }}
                  >
                    <MoreVertIcon />
                  </IconButton>
                </Tooltip>

                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleMenuClose}
                >
                  <MenuItem onClick={() => { onPrint?.(); handleMenuClose(); }}>
                    <PrintIcon sx={{ mr: 1 }} /> Print Summary
                  </MenuItem>
                  <MenuItem onClick={() => { onShare?.(); handleMenuClose(); }}>
                    <ShareIcon sx={{ mr: 1 }} /> Share
                  </MenuItem>
                  <MenuItem onClick={() => { onGenerateQR?.(); handleMenuClose(); }}>
                    <QrCodeIcon sx={{ mr: 1 }} /> Generate QR Code
                  </MenuItem>
                </Menu>
              </Box>
            </Grid>
          )}
        </Grid>

        <Divider sx={{ my: 2, opacity: 0.3 }} />

        {/* Secondary Info Row */}
        <Grid container spacing={2}>
          {/* Patient Flags */}
          <Grid item xs={12} md={4}>
            <Box>
              <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                Patient Status & Location
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {patientData.flags?.map((flag, index) => (
                  <Chip
                    key={index}
                    label={flag}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                ))}
                <Chip
                  label="Ready for Staff"
                  size="small"
                  color="success"
                  variant="filled"
                />
              </Box>
            </Box>
          </Grid>

          {/* Emergency Contact */}
          <Grid item xs={12} md={4}>
            <Box>
              <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                Emergency Contact
              </Typography>
              {patientData.emergencyContact ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <EmergencyIcon sx={{ fontSize: 16, color: 'error.main' }} />
                  <Typography variant="body2">
                    {patientData.emergencyContact.name} ({patientData.emergencyContact.relationship})
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {patientData.emergencyContact.phone}
                  </Typography>
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  None on file
                </Typography>
              )}
            </Box>
          </Grid>

          {/* Alerts */}
          <Grid item xs={12} md={4}>
            <Box>
              <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                Alerts
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {patientData.alerts?.map((alert, index) => (
                  <Tooltip key={index} title={alert.message}>
                    <Chip
                      icon={<WarningIcon sx={{ fontSize: 16 }} />}
                      label={alert.type === 'allergy' ? 'Allergy' : 'Medical'}
                      size="small"
                      color={alert.type === 'allergy' ? 'error' : 'warning'}
                      variant="outlined"
                    />
                  </Tooltip>
                ))}
                {(!patientData.alerts || patientData.alerts.length === 0) && (
                  <Chip
                    icon={<CheckCircleIcon sx={{ fontSize: 16 }} />}
                    label="No Alerts"
                    size="small"
                    color="success"
                    variant="outlined"
                  />
                )}
              </Box>
            </Box>
          </Grid>
        </Grid>

        {/* Address */}
        {patientData.address && (
          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <LocationIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">
                {patientData.address}
              </Typography>
            </Box>
          </Box>
        )}
      </Box>
    </Card>
  );
};

export default PatientHeader;