/**
 * OPD Registration Page for Kleeoh Enterprise Medical Platform
 * Enterprise-grade outpatient registration and appointment booking
 */

import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormLabel,
  Divider,
  Chip,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Autocomplete,
  Paper,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import {
  Person as PersonIcon,
  Schedule as ScheduleIcon,
  LocalHospital as HospitalIcon,
  Save as SaveIcon,
  Print as PrintIcon,
  Search as SearchIcon,
  Add as AddIcon,
  Assignment as AssignmentIcon,
  AttachMoney as MoneyIcon,
  AccessTime as TimeIcon,
  CalendarToday as CalendarIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  CheckCircle as CheckIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const OPDRegistrationPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  const [activeStep, setActiveStep] = useState(0);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientSearchOpen, setPatientSearchOpen] = useState(false);
  const [appointmentConfirmed, setAppointmentConfirmed] = useState(false);

  const [registrationData, setRegistrationData] = useState({
    // Patient Selection
    patientType: 'existing', // 'new' or 'existing'
    patientId: '',
    uhid: '',

    // If new patient
    title: 'Mr.',
    firstName: '',
    lastName: '',
    age: '',
    gender: 'Male',
    mobile: '',
    email: '',

    // Appointment Details
    appointmentDate: new Date().toISOString().split('T')[0],
    appointmentTime: '',
    department: '',
    doctorId: '',
    appointmentType: 'New Consultation',
    priority: 'Normal',

    // Visit Information
    chiefComplaint: '',
    referredBy: '',
    referralType: 'Self',
    visitReason: 'Consultation',

    // Insurance & Payment
    paymentMode: 'Cash',
    consultationFee: 500,
    registrationFee: 100,
    totalAmount: 600,
    advanceAmount: 0,

    // Insurance
    hasInsurance: false,
    insuranceProvider: '',
    policyNumber: '',

    // Notes
    notes: ''
  });

  // Mock data
  const mockPatients = [
    { id: 1, uhid: 'KLE18556', name: 'Amit Rao', mobile: '9876543210', lastVisit: '2025-09-20' },
    { id: 2, uhid: 'KLE18547', name: 'Sachinkumar Godha', mobile: '9876543211', lastVisit: '2025-09-22' },
    { id: 3, uhid: 'KLE18550', name: 'Rashmiben Patel', mobile: '9876543212', lastVisit: '2025-09-21' }
  ];

  const mockDoctors = [
    { id: 1, name: 'Dr. Arun Kumar', department: 'Cardiology', consultationFee: 500 },
    { id: 2, name: 'Dr. Priya Patel', department: 'Internal Medicine', consultationFee: 400 },
    { id: 3, name: 'Dr. Meera Singh', department: 'General Surgery', consultationFee: 600 },
    { id: 4, name: 'Dr. Rajesh Patel', department: 'Orthopedics', consultationFee: 450 }
  ];

  const departments = ['Cardiology', 'Internal Medicine', 'General Surgery', 'Orthopedics', 'Pediatrics', 'Gynecology'];
  const appointmentTypes = ['New Consultation', 'Follow-up', 'Health Checkup', 'Emergency', 'Second Opinion'];
  const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];
  const priorities = ['Normal', 'Urgent', 'Emergency'];
  const paymentModes = ['Cash', 'Card', 'UPI', 'Net Banking', 'Insurance'];

  const steps = [
    'Patient & Appointment Details',
    'Confirmation & Payment'
  ];

  const handleInputChange = (field, value) => {
    setRegistrationData(prev => ({ ...prev, [field]: value }));

    // Calculate total amount when consultation fee changes
    if (field === 'consultationFee') {
      setRegistrationData(prev => ({
        ...prev,
        totalAmount: value + registrationData.registrationFee
      }));
    }
  };

  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    handleInputChange('patientId', patient.id);
    handleInputChange('uhid', patient.uhid);
    setPatientSearchOpen(false);
  };

  const handleDoctorSelect = (doctorId) => {
    const doctor = mockDoctors.find(d => d.id === doctorId);
    if (doctor) {
      handleInputChange('doctorId', doctorId);
      handleInputChange('consultationFee', doctor.consultationFee);
      handleInputChange('totalAmount', doctor.consultationFee + registrationData.registrationFee);
    }
  };

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = () => {
    console.log('Submitting OPD registration:', registrationData);
    setAppointmentConfirmed(true);
    // In real app: API call to register appointment
  };

  const renderPatientAndAppointmentDetails = () => (
    <Grid container spacing={3}>
      {/* Patient Selection Section */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold', color: 'primary.main' }}>
              📝 PATIENT REGISTRATION & APPOINTMENT
            </Typography>

            <Box sx={{ mb: 3 }}>
              <FormControl>
                <FormLabel sx={{ fontWeight: 'bold', mb: 1 }}>Patient Type</FormLabel>
                <RadioGroup
                  row
                  value={registrationData.patientType}
                  onChange={(e) => handleInputChange('patientType', e.target.value)}
                  sx={{ gap: 3 }}
                >
                  <FormControlLabel
                    value="existing"
                    control={<Radio />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PersonIcon />
                        <Typography fontWeight="medium">Existing Patient</Typography>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="new"
                    control={<Radio />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AddIcon />
                        <Typography fontWeight="medium">New Patient</Typography>
                      </Box>
                    }
                  />
                </RadioGroup>
              </FormControl>
            </Box>

            {registrationData.patientType === 'existing' ? (
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography variant="h6" fontWeight="bold">Patient Selection</Typography>
                  <Button
                    variant="contained"
                    startIcon={<SearchIcon />}
                    onClick={() => setPatientSearchOpen(true)}
                    size="large"
                    sx={{ borderRadius: 2 }}
                  >
                    SEARCH PATIENT
                  </Button>
                </Box>

                {selectedPatient ? (
                  <Paper sx={{ p: 3, bgcolor: 'success.50', border: '2px solid', borderColor: 'success.main', borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <CheckIcon sx={{ color: 'success.main', fontSize: 32 }} />
                      <Typography variant="h6" color="success.dark" fontWeight="bold">
                        {selectedPatient.name}
                      </Typography>
                    </Box>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography><strong>UHID:</strong> {selectedPatient.uhid}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography><strong>Mobile:</strong> {selectedPatient.mobile}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography><strong>Last Visit:</strong> {selectedPatient.lastVisit}</Typography>
                      </Grid>
                    </Grid>
                  </Paper>
                ) : (
                  <Alert severity="info" sx={{ fontSize: '1.1rem' }}>
                    👆 Click "SEARCH PATIENT" to find existing patient records
                  </Alert>
                )}
              </Box>
            ) : (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom fontWeight="bold">
                  New Patient Details
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={2}>
                    <FormControl fullWidth>
                      <InputLabel>Title</InputLabel>
                      <Select
                        value={registrationData.title}
                        label="Title"
                        onChange={(e) => handleInputChange('title', e.target.value)}
                      >
                        <MenuItem value="Mr.">Mr.</MenuItem>
                        <MenuItem value="Mrs.">Mrs.</MenuItem>
                        <MenuItem value="Ms.">Ms.</MenuItem>
                        <MenuItem value="Dr.">Dr.</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="First Name *"
                      value={registrationData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      error={!registrationData.firstName && registrationData.patientType === 'new'}
                      helperText={!registrationData.firstName && registrationData.patientType === 'new' ? 'Required field' : ''}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Last Name *"
                      value={registrationData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      error={!registrationData.lastName && registrationData.patientType === 'new'}
                      helperText={!registrationData.lastName && registrationData.patientType === 'new' ? 'Required field' : ''}
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth
                      label="Age *"
                      type="number"
                      value={registrationData.age}
                      onChange={(e) => handleInputChange('age', e.target.value)}
                      error={!registrationData.age && registrationData.patientType === 'new'}
                      helperText={!registrationData.age && registrationData.patientType === 'new' ? 'Required' : ''}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <FormControl fullWidth>
                      <InputLabel>Gender</InputLabel>
                      <Select
                        value={registrationData.gender}
                        label="Gender"
                        onChange={(e) => handleInputChange('gender', e.target.value)}
                      >
                        <MenuItem value="Male">Male</MenuItem>
                        <MenuItem value="Female">Female</MenuItem>
                        <MenuItem value="Other">Other</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Mobile Number *"
                      value={registrationData.mobile}
                      onChange={(e) => handleInputChange('mobile', e.target.value)}
                      error={!registrationData.mobile && registrationData.patientType === 'new'}
                      helperText={!registrationData.mobile && registrationData.patientType === 'new' ? 'Required field' : ''}
                    />
                  </Grid>
                  <Grid item xs={12} md={5}>
                    <TextField
                      fullWidth
                      label="Email"
                      type="email"
                      value={registrationData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                    />
                  </Grid>
                </Grid>
              </Box>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Appointment Details Section */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold', color: 'primary.main' }}>
              🗓️ APPOINTMENT SCHEDULING
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Date & Time
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Appointment Date *"
                      type="date"
                      value={registrationData.appointmentDate}
                      onChange={(e) => handleInputChange('appointmentDate', e.target.value)}
                      InputLabelProps={{ shrink: true }}
                      sx={{ '& .MuiInputBase-input': { fontSize: '1.1rem' } }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>Time Slot *</InputLabel>
                      <Select
                        value={registrationData.appointmentTime}
                        label="Time Slot"
                        onChange={(e) => handleInputChange('appointmentTime', e.target.value)}
                        sx={{ '& .MuiSelect-select': { fontSize: '1.1rem' } }}
                      >
                        {timeSlots.map((time) => (
                          <MenuItem key={time} value={time} sx={{ fontSize: '1.1rem' }}>
                            <TimeIcon sx={{ mr: 1 }} /> {time}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Doctor & Department
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>Department *</InputLabel>
                      <Select
                        value={registrationData.department}
                        label="Department"
                        onChange={(e) => handleInputChange('department', e.target.value)}
                        sx={{ '& .MuiSelect-select': { fontSize: '1.1rem' } }}
                      >
                        {departments.map((dept) => (
                          <MenuItem key={dept} value={dept} sx={{ fontSize: '1.1rem' }}>
                            <HospitalIcon sx={{ mr: 1 }} /> {dept}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>Doctor *</InputLabel>
                      <Select
                        value={registrationData.doctorId}
                        label="Doctor"
                        onChange={(e) => handleDoctorSelect(e.target.value)}
                        disabled={!registrationData.department}
                        sx={{ '& .MuiSelect-select': { fontSize: '1.1rem' } }}
                      >
                        {mockDoctors
                          .filter(doctor => !registrationData.department || doctor.department === registrationData.department)
                          .map((doctor) => (
                            <MenuItem key={doctor.id} value={doctor.id} sx={{ fontSize: '1.1rem' }}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                                <Typography>{doctor.name}</Typography>
                                <Chip
                                  label={`₹${doctor.consultationFee}`}
                                  size="small"
                                  color="primary"
                                  variant="outlined"
                                />
                              </Box>
                            </MenuItem>
                          ))}
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Visit Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <FormControl fullWidth>
                      <InputLabel>Appointment Type</InputLabel>
                      <Select
                        value={registrationData.appointmentType}
                        label="Appointment Type"
                        onChange={(e) => handleInputChange('appointmentType', e.target.value)}
                      >
                        {appointmentTypes.map((type) => (
                          <MenuItem key={type} value={type}>{type}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <FormControl fullWidth>
                      <InputLabel>Priority</InputLabel>
                      <Select
                        value={registrationData.priority}
                        label="Priority"
                        onChange={(e) => handleInputChange('priority', e.target.value)}
                      >
                        {priorities.map((priority) => (
                          <MenuItem key={priority} value={priority}>
                            {priority === 'Emergency' && '🚨 '}
                            {priority === 'Urgent' && '⚡ '}
                            {priority === 'Normal' && '📋 '}
                            {priority}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Referred By"
                      value={registrationData.referredBy}
                      onChange={(e) => handleInputChange('referredBy', e.target.value)}
                      placeholder="Doctor name or source"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Chief Complaint"
                      multiline
                      rows={2}
                      value={registrationData.chiefComplaint}
                      onChange={(e) => handleInputChange('chiefComplaint', e.target.value)}
                      placeholder="Brief description of symptoms or reason for visit"
                    />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderAppointmentDetails = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Appointment Scheduling
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Appointment Date *"
                  type="date"
                  value={registrationData.appointmentDate}
                  onChange={(e) => handleInputChange('appointmentDate', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Time Slot *</InputLabel>
                  <Select
                    value={registrationData.appointmentTime}
                    label="Time Slot"
                    onChange={(e) => handleInputChange('appointmentTime', e.target.value)}
                  >
                    {timeSlots.map((time) => (
                      <MenuItem key={time} value={time}>{time}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Department *</InputLabel>
                  <Select
                    value={registrationData.department}
                    label="Department"
                    onChange={(e) => handleInputChange('department', e.target.value)}
                  >
                    {departments.map((dept) => (
                      <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Doctor *</InputLabel>
                  <Select
                    value={registrationData.doctorId}
                    label="Doctor"
                    onChange={(e) => handleDoctorSelect(e.target.value)}
                  >
                    {mockDoctors
                      .filter(doctor => !registrationData.department || doctor.department === registrationData.department)
                      .map((doctor) => (
                        <MenuItem key={doctor.id} value={doctor.id}>
                          {doctor.name} - ₹{doctor.consultationFee}
                        </MenuItem>
                      ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Visit Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Appointment Type</InputLabel>
                  <Select
                    value={registrationData.appointmentType}
                    label="Appointment Type"
                    onChange={(e) => handleInputChange('appointmentType', e.target.value)}
                  >
                    {appointmentTypes.map((type) => (
                      <MenuItem key={type} value={type}>{type}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Priority</InputLabel>
                  <Select
                    value={registrationData.priority}
                    label="Priority"
                    onChange={(e) => handleInputChange('priority', e.target.value)}
                  >
                    {priorities.map((priority) => (
                      <MenuItem key={priority} value={priority}>{priority}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Chief Complaint"
                  multiline
                  rows={3}
                  value={registrationData.chiefComplaint}
                  onChange={(e) => handleInputChange('chiefComplaint', e.target.value)}
                  placeholder="Describe the main symptoms or reason for visit"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Referred By"
                  value={registrationData.referredBy}
                  onChange={(e) => handleInputChange('referredBy', e.target.value)}
                  placeholder="Doctor name or source of referral"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderConfirmationAndPayment = () => {
    const selectedDoctor = mockDoctors.find(d => d.id === registrationData.doctorId);

    return (
      <Grid container spacing={3}>
        {/* Confirmation Section */}
        <Grid item xs={12}>
          {appointmentConfirmed ? (
            <Card sx={{ textAlign: 'center', bgcolor: 'success.light', border: '3px solid', borderColor: 'success.main' }}>
              <CardContent sx={{ py: 4 }}>
                <CheckIcon sx={{ fontSize: 80, color: 'success.main', mb: 3 }} />
                <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 2, color: 'success.dark' }}>
                  🎉 APPOINTMENT CONFIRMED!
                </Typography>
                <Paper sx={{ p: 3, mb: 3, bgcolor: 'white', maxWidth: 600, mx: 'auto' }}>
                  <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                    Token Number: OPD-{Date.now().toString().slice(-6)}
                  </Typography>
                  <Typography variant="h6" gutterBottom>
                    {selectedPatient?.name || `${registrationData.firstName} ${registrationData.lastName}`}
                  </Typography>
                  <Grid container spacing={2} sx={{ mt: 1, textAlign: 'left' }}>
                    <Grid item xs={6}>
                      <Typography><strong>📅 Date:</strong> {registrationData.appointmentDate}</Typography>
                      <Typography><strong>🕐 Time:</strong> {registrationData.appointmentTime}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography><strong>👨‍⚕️ Doctor:</strong> {selectedDoctor?.name}</Typography>
                      <Typography><strong>🏥 Department:</strong> {registrationData.department}</Typography>
                    </Grid>
                  </Grid>
                </Paper>
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<PrintIcon />}
                    onClick={() => console.log('Print appointment slip')}
                    sx={{ px: 4, py: 1.5, fontSize: '1.1rem' }}
                  >
                    PRINT APPOINTMENT SLIP
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    startIcon={<PhoneIcon />}
                    onClick={() => console.log('Send SMS')}
                    sx={{ px: 4, py: 1.5, fontSize: '1.1rem' }}
                  >
                    SEND SMS REMINDER
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    startIcon={<EmailIcon />}
                    onClick={() => console.log('Send Email')}
                    sx={{ px: 4, py: 1.5, fontSize: '1.1rem' }}
                  >
                    EMAIL CONFIRMATION
                  </Button>
                </Box>
              </CardContent>
            </Card>
          ) : (
            <Grid container spacing={3}>
              {/* Appointment Summary */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold', color: 'primary.main' }}>
                      📋 APPOINTMENT SUMMARY
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <Paper sx={{ p: 2, bgcolor: 'primary.50', border: '1px solid', borderColor: 'primary.200' }}>
                          <Typography variant="h6" fontWeight="bold" gutterBottom>
                            {selectedPatient?.name || `${registrationData.firstName} ${registrationData.lastName}`}
                          </Typography>
                          <Grid container spacing={1}>
                            <Grid item xs={6}>
                              <Typography><strong>UHID:</strong> {registrationData.uhid || 'New Patient'}</Typography>
                              <Typography><strong>Mobile:</strong> {selectedPatient?.mobile || registrationData.mobile}</Typography>
                              <Typography><strong>Age:</strong> {registrationData.age} | <strong>Gender:</strong> {registrationData.gender}</Typography>
                            </Grid>
                            <Grid item xs={6}>
                              <Typography><strong>Date:</strong> {registrationData.appointmentDate}</Typography>
                              <Typography><strong>Time:</strong> {registrationData.appointmentTime}</Typography>
                              <Typography><strong>Type:</strong> {registrationData.appointmentType}</Typography>
                            </Grid>
                          </Grid>
                        </Paper>
                      </Grid>
                      <Grid item xs={12}>
                        <Paper sx={{ p: 2, bgcolor: 'secondary.50', border: '1px solid', borderColor: 'secondary.200' }}>
                          <Typography><strong>👨‍⚕️ Doctor:</strong> {selectedDoctor?.name}</Typography>
                          <Typography><strong>🏥 Department:</strong> {registrationData.department}</Typography>
                          <Typography><strong>⚡ Priority:</strong> {registrationData.priority}</Typography>
                          {registrationData.chiefComplaint && (
                            <Typography><strong>💬 Chief Complaint:</strong> {registrationData.chiefComplaint}</Typography>
                          )}
                        </Paper>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>

              {/* Payment & Insurance */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold', color: 'primary.main' }}>
                      💳 PAYMENT & INSURANCE
                    </Typography>

                    {/* Payment Details */}
                    <Paper sx={{ p: 2, mb: 3, bgcolor: 'warning.50', border: '1px solid', borderColor: 'warning.200' }}>
                      <Typography variant="h6" fontWeight="bold" gutterBottom>
                        Payment Breakdown
                      </Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography>Consultation Fee:</Typography>
                        <Typography fontWeight="bold">₹{registrationData.consultationFee}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography>Registration Fee:</Typography>
                        <Typography fontWeight="bold">₹{registrationData.registrationFee}</Typography>
                      </Box>
                      <Divider sx={{ my: 1 }} />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem' }}>
                        <Typography fontWeight="bold">Total Amount:</Typography>
                        <Typography fontWeight="bold" color="primary.main" fontSize="1.4rem">
                          ₹{registrationData.totalAmount}
                        </Typography>
                      </Box>
                    </Paper>

                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <FormControl fullWidth>
                          <InputLabel>Payment Mode *</InputLabel>
                          <Select
                            value={registrationData.paymentMode}
                            label="Payment Mode"
                            onChange={(e) => handleInputChange('paymentMode', e.target.value)}
                            sx={{ '& .MuiSelect-select': { fontSize: '1.1rem' } }}
                          >
                            {paymentModes.map((mode) => (
                              <MenuItem key={mode} value={mode} sx={{ fontSize: '1.1rem' }}>
                                <MoneyIcon sx={{ mr: 1 }} />
                                {mode}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Advance Amount"
                          type="number"
                          value={registrationData.advanceAmount}
                          onChange={(e) => handleInputChange('advanceAmount', e.target.value)}
                          InputProps={{
                            startAdornment: <Typography sx={{ mr: 1, fontWeight: 'bold' }}>₹</Typography>
                          }}
                          sx={{ '& .MuiInputBase-input': { fontSize: '1.1rem' } }}
                        />
                      </Grid>

                      {/* Insurance Information */}
                      <Grid item xs={12}>
                        <Divider sx={{ my: 2 }} />
                        <FormControlLabel
                          control={
                            <input
                              type="checkbox"
                              checked={registrationData.hasInsurance}
                              onChange={(e) => handleInputChange('hasInsurance', e.target.checked)}
                              style={{ transform: 'scale(1.2)' }}
                            />
                          }
                          label={
                            <Typography fontWeight="bold" fontSize="1.1rem">
                              🛡️ Has Insurance Coverage
                            </Typography>
                          }
                        />
                      </Grid>
                      {registrationData.hasInsurance && (
                        <>
                          <Grid item xs={12}>
                            <TextField
                              fullWidth
                              label="Insurance Provider"
                              value={registrationData.insuranceProvider}
                              onChange={(e) => handleInputChange('insuranceProvider', e.target.value)}
                              sx={{ '& .MuiInputBase-input': { fontSize: '1.1rem' } }}
                            />
                          </Grid>
                          <Grid item xs={12}>
                            <TextField
                              fullWidth
                              label="Policy Number"
                              value={registrationData.policyNumber}
                              onChange={(e) => handleInputChange('policyNumber', e.target.value)}
                              sx={{ '& .MuiInputBase-input': { fontSize: '1.1rem' } }}
                            />
                          </Grid>
                        </>
                      )}
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Additional Notes"
                          multiline
                          rows={2}
                          value={registrationData.notes}
                          onChange={(e) => handleInputChange('notes', e.target.value)}
                          placeholder="Any special instructions or notes"
                        />
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </Grid>
      </Grid>
    );
  };

  const renderConfirmation = () => {
    const selectedDoctor = mockDoctors.find(d => d.id === registrationData.doctorId);

    return (
      <Grid container spacing={3} justifyContent="center">
        <Grid item xs={12} md={8}>
          {appointmentConfirmed ? (
            <Card sx={{ textAlign: 'center', bgcolor: 'success.light' }}>
              <CardContent>
                <CheckIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
                <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2 }}>
                  Appointment Confirmed!
                </Typography>
                <Typography variant="h6" gutterBottom>
                  Token Number: OPD-{Date.now().toString().slice(-6)}
                </Typography>
                <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'center' }}>
                  <Button
                    variant="contained"
                    startIcon={<PrintIcon />}
                    onClick={() => console.log('Print appointment slip')}
                  >
                    PRINT SLIP
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => console.log('Send SMS')}
                  >
                    SEND SMS
                  </Button>
                </Box>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Confirm Appointment Details
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography><strong>Patient:</strong> {selectedPatient?.name || `${registrationData.firstName} ${registrationData.lastName}`}</Typography>
                    <Typography><strong>UHID:</strong> {registrationData.uhid || 'New Patient'}</Typography>
                    <Typography><strong>Date:</strong> {registrationData.appointmentDate}</Typography>
                    <Typography><strong>Time:</strong> {registrationData.appointmentTime}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography><strong>Doctor:</strong> {selectedDoctor?.name}</Typography>
                    <Typography><strong>Department:</strong> {registrationData.department}</Typography>
                    <Typography><strong>Type:</strong> {registrationData.appointmentType}</Typography>
                    <Typography><strong>Total Amount:</strong> ₹{registrationData.totalAmount}</Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>
    );
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return renderPatientAndAppointmentDetails();
      case 1:
        return renderConfirmationAndPayment();
      default:
        return 'Unknown step';
    }
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ScheduleIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              OPD REGISTRATION
            </Typography>
          </Box>
        </Box>

        {/* Stepper */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stepper activeStep={activeStep}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </CardContent>
        </Card>

        {/* Form Content */}
        <Box sx={{ mb: 3 }}>
          {getStepContent(activeStep)}
        </Box>

        {/* Navigation Buttons */}
        {!appointmentConfirmed && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
            >
              Back
            </Button>

            <Button
              variant="contained"
              size="large"
              onClick={activeStep === steps.length - 1 ? handleSubmit : handleNext}
              disabled={
                (activeStep === 0 && (
                  (registrationData.patientType === 'existing' && !selectedPatient) ||
                  (registrationData.patientType === 'new' && (!registrationData.firstName || !registrationData.lastName || !registrationData.age || !registrationData.mobile)) ||
                  (!registrationData.doctorId || !registrationData.appointmentTime)
                ))
              }
              sx={{
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
                fontWeight: 'bold',
                background: activeStep === steps.length - 1 ?
                  'linear-gradient(45deg, #4CAF50 30%, #8BC34A 90%)' :
                  'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                '&:hover': {
                  background: activeStep === steps.length - 1 ?
                    'linear-gradient(45deg, #45a049 30%, #7cb342 90%)' :
                    'linear-gradient(45deg, #1976d2 30%, #1ba3d3 90%)'
                }
              }}
            >
              {activeStep === steps.length - 1 ?
                '✅ CONFIRM APPOINTMENT' :
                'NEXT: REVIEW & PAY →'
              }
            </Button>
          </Box>
        )}

        {/* Enhanced Patient Search Dialog */}
        <Dialog
          open={patientSearchOpen}
          onClose={() => setPatientSearchOpen(false)}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 2,
              minHeight: '60vh'
            }
          }}
        >
          <DialogTitle sx={{ pb: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <SearchIcon sx={{ fontSize: 32, color: 'primary.main' }} />
              <Typography variant="h5" fontWeight="bold">
                🔍 FIND PATIENT
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Search by UHID, Name, or Mobile Number"
              placeholder="Type patient name, UHID, or mobile number..."
              margin="dense"
              variant="outlined"
              autoFocus
              sx={{
                mb: 2,
                '& .MuiInputBase-input': { fontSize: '1.1rem' },
                '& .MuiOutlinedInput-root': {
                  '&:hover fieldset': { borderColor: 'primary.main' },
                  '&.Mui-focused fieldset': { borderWidth: 2 }
                }
              }}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
              }}
            />

            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
              {mockPatients.length} patients found • Click to select
            </Typography>

            <List sx={{ maxHeight: 400, overflow: 'auto' }}>
              {mockPatients.map((patient) => (
                <ListItem
                  key={patient.id}
                  button
                  onClick={() => handlePatientSelect(patient)}
                  sx={{
                    border: 2,
                    borderColor: 'primary.100',
                    borderRadius: 2,
                    mb: 1,
                    transition: 'all 0.2s',
                    '&:hover': {
                      borderColor: 'primary.main',
                      bgcolor: 'primary.50',
                      transform: 'translateY(-1px)',
                      boxShadow: 2
                    }
                  }}
                >
                  <ListItemIcon>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      <PersonIcon />
                    </Avatar>
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Typography variant="h6" fontWeight="bold">
                        {patient.name}
                      </Typography>
                    }
                    secondary={
                      <Box>
                        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                          <AssignmentIcon fontSize="small" />
                          <strong>UHID:</strong> {patient.uhid}
                        </Typography>
                        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                          <PhoneIcon fontSize="small" />
                          <strong>Mobile:</strong> {patient.mobile}
                        </Typography>
                        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <CalendarIcon fontSize="small" />
                          <strong>Last Visit:</strong> {patient.lastVisit}
                        </Typography>
                      </Box>
                    }
                  />
                  <Chip
                    label="SELECT"
                    color="primary"
                    variant="outlined"
                    size="small"
                    sx={{ fontWeight: 'bold' }}
                  />
                </ListItem>
              ))}
            </List>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button
              onClick={() => setPatientSearchOpen(false)}
              size="large"
              sx={{ px: 3 }}
            >
              CANCEL
            </Button>
            <Button
              variant="outlined"
              size="large"
              sx={{ px: 3 }}
              onClick={() => {
                // Reset to new patient if no one selected
                handleInputChange('patientType', 'new');
                setPatientSearchOpen(false);
              }}
            >
              REGISTER NEW PATIENT
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default OPDRegistrationPage;