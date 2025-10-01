/**
 * IPD Admission Page for Kleeoh Enterprise Medical Platform
 * Enterprise-grade inpatient admission with comprehensive feature flag integration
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
  Paper,
  IconButton,
  Chip,
  Autocomplete,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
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
  LocalHospital as HospitalIcon,
  Person as PersonIcon,
  Bed as BedIcon,
  Save as SaveIcon,
  Print as PrintIcon,
  Search as SearchIcon,
  Add as AddIcon,
  Assignment as AssignmentIcon,
  AttachMoney as MoneyIcon,
  Security as SecurityIcon,
  Schedule as ScheduleIcon,
  Room as RoomIcon,
  MedicalServices as MedicalIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Info as InfoIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const IPDAdmissionPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  const [activeStep, setActiveStep] = useState(0);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientSearchOpen, setPatientSearchOpen] = useState(false);
  const [bedSelectionOpen, setBedSelectionOpen] = useState(false);

  const [admissionData, setAdmissionData] = useState({
    // Patient Selection
    patientId: '',
    uhid: '',
    patientName: '',
    age: '',
    gender: '',
    mobileNumber: '',

    // Admission Details
    admissionDate: new Date().toISOString().split('T')[0],
    admissionTime: new Date().toTimeString().slice(0, 5),
    admissionType: 'Emergency',
    admissionCategory: 'General',
    admissionSource: 'Emergency',

    // Medical Information
    chiefComplaint: '',
    provisionalDiagnosis: '',
    admittingDoctorId: '',
    treatmentPlan: '',
    expectedLengthOfStay: '',
    urgencyLevel: 'Medium',

    // Department & Bed Assignment
    departmentId: '',
    wardType: 'General Ward',
    bedId: '',
    bedNumber: '',
    roomNumber: '',
    floorNumber: '',

    // Financial Information
    estimatedCost: '',
    advanceAmount: '',
    paymentMode: 'Cash',
    insuranceApplicable: false,
    insuranceProvider: '',
    policyNumber: '',
    approvalNumber: '',
    cashlessApproval: false,

    // Emergency Contact
    emergencyContactName: '',
    emergencyContactNumber: '',
    emergencyContactRelation: '',

    // Medical History
    allergies: '',
    currentMedications: '',
    medicalHistory: '',
    surgicalHistory: '',

    // Admission Instructions
    specialInstructions: '',
    dietInstructions: '',
    activityRestrictions: '',
    isolationRequired: false,
    isolationType: '',

    // Legal & Consent
    consentFormsSigned: false,
    relativesInformed: false,
    patientRights: false,
    advanceDirectives: '',

    // System Fields
    admittedBy: user?.id || '',
    admissionStatus: 'Active',
    estimatedDischargeDate: '',
    notes: ''
  });

  // Mock data - in real app, this would come from APIs
  const mockPatients = [
    {
      id: 1,
      uhid: 'KLE18556',
      name: 'AMIT RAO',
      age: 45,
      gender: 'Male',
      mobile: '9876543210',
      lastVisit: '2025-09-20'
    },
    {
      id: 2,
      uhid: 'KLE18547',
      name: 'SACHINKUMAR GODHA',
      age: 38,
      gender: 'Male',
      mobile: '9876543211',
      lastVisit: '2025-09-22'
    },
    {
      id: 3,
      uhid: 'KLE18550',
      name: 'RASHMIBEN PATEL',
      age: 52,
      gender: 'Female',
      mobile: '9876543212',
      lastVisit: '2025-09-21'
    }
  ];

  const mockBeds = [
    {
      id: 1,
      bedNumber: 'ICU-001',
      roomNumber: '101',
      floor: '1st Floor',
      wardType: 'ICU',
      status: 'Available',
      features: ['Ventilator', 'Monitor', 'Oxygen'],
      dailyRate: 2500
    },
    {
      id: 2,
      bedNumber: 'GW-015',
      roomNumber: '205',
      floor: '2nd Floor',
      wardType: 'General Ward',
      status: 'Available',
      features: ['AC', 'TV', 'Attendant Bed'],
      dailyRate: 800
    },
    {
      id: 3,
      bedNumber: 'PVT-301',
      roomNumber: '301',
      floor: '3rd Floor',
      wardType: 'Private Room',
      status: 'Available',
      features: ['AC', 'TV', 'Refrigerator', 'Sofa'],
      dailyRate: 1500
    }
  ];

  const mockDoctors = [
    { id: 1, name: 'Dr. Smith', department: 'Cardiology' },
    { id: 2, name: 'Dr. Johnson', department: 'Internal Medicine' },
    { id: 3, name: 'Dr. Wilson', department: 'Surgery' },
    { id: 4, name: 'Dr. Brown', department: 'Emergency Medicine' }
  ];

  const steps = [
    {
      label: 'Patient Selection',
      description: 'Select and verify patient information'
    },
    {
      label: 'Medical Details',
      description: 'Medical history and admission details'
    },
    {
      label: 'Bed Assignment',
      description: 'Department and bed allocation'
    },
    {
      label: 'Financial & Insurance',
      description: 'Billing and insurance information'
    },
    {
      label: 'Legal & Consent',
      description: 'Consent forms and legal requirements'
    }
  ];

  const admissionTypes = ['Emergency', 'Elective', 'Day Care', 'Transfer', 'Delivery'];
  const admissionCategories = ['General', 'VIP', 'Corporate', 'Insurance', 'Free/Charity'];
  const admissionSources = ['Emergency', 'OPD', 'Referral', 'Transfer', 'Direct'];
  const urgencyLevels = ['Low', 'Medium', 'High', 'Critical'];
  const wardTypes = ['ICU', 'ICCU', 'General Ward', 'Private Room', 'Semi-Private', 'Day Care'];
  const paymentModes = ['Cash', 'Card', 'UPI', 'Bank Transfer', 'Insurance', 'Corporate'];
  const relations = ['Father', 'Mother', 'Spouse', 'Son', 'Daughter', 'Brother', 'Sister', 'Friend'];

  const handleInputChange = (field, value) => {
    setAdmissionData(prev => ({ ...prev, [field]: value }));
  };

  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    handleInputChange('patientId', patient.id);
    handleInputChange('uhid', patient.uhid);
    handleInputChange('patientName', patient.name);
    handleInputChange('age', patient.age);
    handleInputChange('gender', patient.gender);
    handleInputChange('mobileNumber', patient.mobile);
    setPatientSearchOpen(false);
  };

  const handleBedSelect = (bed) => {
    handleInputChange('bedId', bed.id);
    handleInputChange('bedNumber', bed.bedNumber);
    handleInputChange('roomNumber', bed.roomNumber);
    handleInputChange('floorNumber', bed.floor);
    handleInputChange('wardType', bed.wardType);
    setBedSelectionOpen(false);
  };

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = () => {
    console.log('Submitting admission data:', admissionData);
    // In real app: API call to create admission
  };

  const renderPatientSelection = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Alert severity="info" sx={{ mb: 2 }}>
          Search and select an existing patient or register a new patient for admission.
        </Alert>
      </Grid>

      <Grid item xs={12} md={8}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <PersonIcon color="primary" />
              <Typography variant="h6">Patient Information</Typography>
              <Button
                variant="outlined"
                startIcon={<SearchIcon />}
                onClick={() => setPatientSearchOpen(true)}
              >
                Search Patient
              </Button>
            </Box>

            {selectedPatient ? (
              <Box sx={{ p: 2, bgcolor: 'success.light', borderRadius: 1 }}>
                <Typography variant="h6" color="success.dark">
                  {selectedPatient.name}
                </Typography>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={6}>
                    <Typography><strong>UHID:</strong> {selectedPatient.uhid}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography><strong>Age:</strong> {selectedPatient.age} years</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography><strong>Gender:</strong> {selectedPatient.gender}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography><strong>Mobile:</strong> {selectedPatient.mobile}</Typography>
                  </Grid>
                </Grid>
              </Box>
            ) : (
              <Alert severity="warning">
                Please search and select a patient to proceed with admission.
              </Alert>
            )}
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Admission Details
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Admission Date"
                  type="date"
                  value={admissionData.admissionDate}
                  onChange={(e) => handleInputChange('admissionDate', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Admission Time"
                  type="time"
                  value={admissionData.admissionTime}
                  onChange={(e) => handleInputChange('admissionTime', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Admission Type</InputLabel>
                  <Select
                    value={admissionData.admissionType}
                    label="Admission Type"
                    onChange={(e) => handleInputChange('admissionType', e.target.value)}
                  >
                    {admissionTypes.map((type) => (
                      <MenuItem key={type} value={type}>{type}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderMedicalDetails = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Medical Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Chief Complaint"
                  multiline
                  rows={3}
                  value={admissionData.chiefComplaint}
                  onChange={(e) => handleInputChange('chiefComplaint', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Provisional Diagnosis"
                  multiline
                  rows={2}
                  value={admissionData.provisionalDiagnosis}
                  onChange={(e) => handleInputChange('provisionalDiagnosis', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Admitting Doctor</InputLabel>
                  <Select
                    value={admissionData.admittingDoctorId}
                    label="Admitting Doctor"
                    onChange={(e) => handleInputChange('admittingDoctorId', e.target.value)}
                  >
                    {mockDoctors.map((doctor) => (
                      <MenuItem key={doctor.id} value={doctor.id}>
                        {doctor.name} - {doctor.department}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Treatment Plan"
                  multiline
                  rows={3}
                  value={admissionData.treatmentPlan}
                  onChange={(e) => handleInputChange('treatmentPlan', e.target.value)}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Medical History
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Known Allergies"
                  multiline
                  rows={2}
                  value={admissionData.allergies}
                  onChange={(e) => handleInputChange('allergies', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Current Medications"
                  multiline
                  rows={2}
                  value={admissionData.currentMedications}
                  onChange={(e) => handleInputChange('currentMedications', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Past Medical History"
                  multiline
                  rows={2}
                  value={admissionData.medicalHistory}
                  onChange={(e) => handleInputChange('medicalHistory', e.target.value)}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Expected Stay (days)"
                  type="number"
                  value={admissionData.expectedLengthOfStay}
                  onChange={(e) => handleInputChange('expectedLengthOfStay', e.target.value)}
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Urgency Level</InputLabel>
                  <Select
                    value={admissionData.urgencyLevel}
                    label="Urgency Level"
                    onChange={(e) => handleInputChange('urgencyLevel', e.target.value)}
                  >
                    {urgencyLevels.map((level) => (
                      <MenuItem key={level} value={level}>{level}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Emergency Contact
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Emergency Contact Name"
                  value={admissionData.emergencyContactName}
                  onChange={(e) => handleInputChange('emergencyContactName', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Emergency Contact Number"
                  value={admissionData.emergencyContactNumber}
                  onChange={(e) => handleInputChange('emergencyContactNumber', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Relation</InputLabel>
                  <Select
                    value={admissionData.emergencyContactRelation}
                    label="Relation"
                    onChange={(e) => handleInputChange('emergencyContactRelation', e.target.value)}
                  >
                    {relations.map((relation) => (
                      <MenuItem key={relation} value={relation}>{relation}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderBedAssignment = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Alert severity="info" sx={{ mb: 2 }}>
          Select appropriate ward type and bed for the patient based on medical needs and availability.
        </Alert>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <BedIcon color="primary" />
              <Typography variant="h6">Bed Selection</Typography>
              <Button
                variant="outlined"
                startIcon={<SearchIcon />}
                onClick={() => setBedSelectionOpen(true)}
              >
                Browse Beds
              </Button>
            </Box>

            {admissionData.bedNumber ? (
              <Box sx={{ p: 2, bgcolor: 'success.light', borderRadius: 1 }}>
                <Typography variant="h6" color="success.dark">
                  Bed: {admissionData.bedNumber}
                </Typography>
                <Grid container spacing={1} sx={{ mt: 1 }}>
                  <Grid item xs={6}>
                    <Typography><strong>Room:</strong> {admissionData.roomNumber}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography><strong>Floor:</strong> {admissionData.floorNumber}</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography><strong>Ward Type:</strong> {admissionData.wardType}</Typography>
                  </Grid>
                </Grid>
              </Box>
            ) : (
              <Alert severity="warning">
                Please select a bed for the patient.
              </Alert>
            )}
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Special Instructions
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Special Instructions"
                  multiline
                  rows={3}
                  value={admissionData.specialInstructions}
                  onChange={(e) => handleInputChange('specialInstructions', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Diet Instructions"
                  multiline
                  rows={2}
                  value={admissionData.dietInstructions}
                  onChange={(e) => handleInputChange('dietInstructions', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Activity Restrictions"
                  multiline
                  rows={2}
                  value={admissionData.activityRestrictions}
                  onChange={(e) => handleInputChange('activityRestrictions', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <input
                      type="checkbox"
                      checked={admissionData.isolationRequired}
                      onChange={(e) => handleInputChange('isolationRequired', e.target.checked)}
                    />
                  }
                  label="Isolation Required"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderFinancialAndInsurance = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Financial Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Estimated Cost"
                  type="number"
                  value={admissionData.estimatedCost}
                  onChange={(e) => handleInputChange('estimatedCost', e.target.value)}
                  InputProps={{
                    startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Advance Amount"
                  type="number"
                  value={admissionData.advanceAmount}
                  onChange={(e) => handleInputChange('advanceAmount', e.target.value)}
                  InputProps={{
                    startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Payment Mode</InputLabel>
                  <Select
                    value={admissionData.paymentMode}
                    label="Payment Mode"
                    onChange={(e) => handleInputChange('paymentMode', e.target.value)}
                  >
                    {paymentModes.map((mode) => (
                      <MenuItem key={mode} value={mode}>{mode}</MenuItem>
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
              Insurance Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <input
                      type="checkbox"
                      checked={admissionData.insuranceApplicable}
                      onChange={(e) => handleInputChange('insuranceApplicable', e.target.checked)}
                    />
                  }
                  label="Insurance Applicable"
                />
              </Grid>
              {admissionData.insuranceApplicable && (
                <>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Insurance Provider"
                      value={admissionData.insuranceProvider}
                      onChange={(e) => handleInputChange('insuranceProvider', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Policy Number"
                      value={admissionData.policyNumber}
                      onChange={(e) => handleInputChange('policyNumber', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Approval Number"
                      value={admissionData.approvalNumber}
                      onChange={(e) => handleInputChange('approvalNumber', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FormControlLabel
                      control={
                        <input
                          type="checkbox"
                          checked={admissionData.cashlessApproval}
                          onChange={(e) => handleInputChange('cashlessApproval', e.target.checked)}
                        />
                      }
                      label="Cashless Approval"
                    />
                  </Grid>
                </>
              )}
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderLegalAndConsent = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Legal Requirements & Consent
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <input
                      type="checkbox"
                      checked={admissionData.consentFormsSigned}
                      onChange={(e) => handleInputChange('consentFormsSigned', e.target.checked)}
                    />
                  }
                  label="Consent Forms Signed"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <input
                      type="checkbox"
                      checked={admissionData.relativesInformed}
                      onChange={(e) => handleInputChange('relativesInformed', e.target.checked)}
                    />
                  }
                  label="Relatives Informed"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <input
                      type="checkbox"
                      checked={admissionData.patientRights}
                      onChange={(e) => handleInputChange('patientRights', e.target.checked)}
                    />
                  }
                  label="Patient Rights Explained"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Advance Directives"
                  multiline
                  rows={3}
                  value={admissionData.advanceDirectives}
                  onChange={(e) => handleInputChange('advanceDirectives', e.target.value)}
                  placeholder="Any specific advance directives or special instructions"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Additional Notes"
                  multiline
                  rows={3}
                  value={admissionData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  placeholder="Any additional notes or observations"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return renderPatientSelection();
      case 1:
        return renderMedicalDetails();
      case 2:
        return renderBedAssignment();
      case 3:
        return renderFinancialAndInsurance();
      case 4:
        return renderLegalAndConsent();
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
            <HospitalIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              IPD ADMISSION
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<SearchIcon />}
              onClick={() => console.log('Search existing admissions')}
            >
              SEARCH ADMISSIONS
            </Button>
          </Box>
        </Box>

        {/* Stepper */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stepper activeStep={activeStep} orientation="horizontal">
              {steps.map((step, index) => (
                <Step key={step.label}>
                  <StepLabel>{step.label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </CardContent>
        </Card>

        {/* Form Content */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {steps[activeStep].label}
            </Typography>
            <Typography color="text.secondary" gutterBottom sx={{ mb: 3 }}>
              {steps[activeStep].description}
            </Typography>

            {getStepContent(activeStep)}

            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'space-between' }}>
              <Button
                disabled={activeStep === 0}
                onClick={handleBack}
              >
                Back
              </Button>

              <Box sx={{ display: 'flex', gap: 1 }}>
                {activeStep === steps.length - 1 ? (
                  <>
                    <Button
                      variant="contained"
                      onClick={handleSubmit}
                      startIcon={<SaveIcon />}
                      disabled={!selectedPatient || !admissionData.bedNumber}
                    >
                      ADMIT PATIENT
                    </Button>
                    <FeatureFlag flag="PRINT_ADMISSION_SLIP">
                      <Button
                        variant="outlined"
                        startIcon={<PrintIcon />}
                        onClick={() => console.log('Print admission slip')}
                      >
                        PRINT SLIP
                      </Button>
                    </FeatureFlag>
                  </>
                ) : (
                  <Button
                    variant="contained"
                    onClick={handleNext}
                    disabled={activeStep === 0 && !selectedPatient}
                  >
                    Next
                  </Button>
                )}
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Patient Search Dialog */}
        <Dialog
          open={patientSearchOpen}
          onClose={() => setPatientSearchOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Search Patient</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Search by UHID, Name, or Mobile"
              margin="dense"
              variant="outlined"
            />
            <List>
              {mockPatients.map((patient) => (
                <ListItem
                  key={patient.id}
                  button
                  onClick={() => handlePatientSelect(patient)}
                  sx={{ border: 1, borderColor: 'divider', borderRadius: 1, mb: 1 }}
                >
                  <ListItemIcon>
                    <PersonIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={patient.name}
                    secondary={`UHID: ${patient.uhid} | Age: ${patient.age} | Mobile: ${patient.mobile}`}
                  />
                </ListItem>
              ))}
            </List>
          </DialogContent>
        </Dialog>

        {/* Bed Selection Dialog */}
        <Dialog
          open={bedSelectionOpen}
          onClose={() => setBedSelectionOpen(false)}
          maxWidth="lg"
          fullWidth
        >
          <DialogTitle>Select Bed</DialogTitle>
          <DialogContent>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Bed Number</TableCell>
                    <TableCell>Room</TableCell>
                    <TableCell>Floor</TableCell>
                    <TableCell>Ward Type</TableCell>
                    <TableCell>Features</TableCell>
                    <TableCell>Daily Rate</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mockBeds.map((bed) => (
                    <TableRow key={bed.id}>
                      <TableCell>{bed.bedNumber}</TableCell>
                      <TableCell>{bed.roomNumber}</TableCell>
                      <TableCell>{bed.floor}</TableCell>
                      <TableCell>{bed.wardType}</TableCell>
                      <TableCell>
                        {bed.features.map((feature) => (
                          <Chip key={feature} label={feature} size="small" sx={{ mr: 0.5 }} />
                        ))}
                      </TableCell>
                      <TableCell>₹{bed.dailyRate}</TableCell>
                      <TableCell>
                        <Chip
                          label={bed.status}
                          color={bed.status === 'Available' ? 'success' : 'error'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => handleBedSelect(bed)}
                          disabled={bed.status !== 'Available'}
                        >
                          Select
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </DialogContent>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default IPDAdmissionPage;