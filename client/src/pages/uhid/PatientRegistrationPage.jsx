/**
 * Patient Registration Page for Kleeoh Enterprise Medical Platform
 * Enterprise-grade patient registration with comprehensive feature flag integration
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
  Avatar,
  IconButton,
  Chip,
  Autocomplete,
  Switch,
  Alert,
  Stepper,
  Step,
  StepLabel,
  StepContent
} from '@mui/material';
import {
  Person as PersonIcon,
  PhotoCamera as PhotoCameraIcon,
  Save as SaveIcon,
  Print as PrintIcon,
  Clear as ClearIcon,
  Search as SearchIcon,
  ContactPhone as ContactPhoneIcon,
  LocationOn as LocationIcon,
  Business as BusinessIcon,
  LocalHospital as MedicalIcon,
  Security as SecurityIcon,
  Assignment as AssignmentIcon,
  Fingerprint as FingerprintIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';
import { patientService } from '../../services/patientService';
import {
  validateMobileNumber,
  validateAadhar,
  validatePAN,
  validateEmail,
  validatePincode,
  validateName,
  calculateAge,
  formatAge,
  validateAge,
  isMinor,
  validateRelationship,
  checkDuplicatePatient
} from '../../utils/validations';

const PatientRegistrationPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  const [activeStep, setActiveStep] = useState(0);
  const [patientData, setPatientData] = useState({
    // Basic Information
    uhid: '',
    title: 'Mr.',
    firstName: '',
    middleName: '',
    lastName: '',
    gender: 'Male',
    dateOfBirth: '',
    age: '',
    ageType: 'Years',
    bloodGroup: '',
    maritalStatus: 'Single',

    // Contact Information
    mobileNumber: '',
    alternateNumber: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',

    // Emergency Contact
    emergencyContactName: '',
    emergencyContactNumber: '',
    emergencyContactRelation: '',

    // Identity Information
    aadharNumber: '',
    panNumber: '',
    voterIdNumber: '',
    passportNumber: '',
    drivingLicenseNumber: '',

    // Medical Information
    allergies: '',
    chronicConditions: '',
    currentMedications: '',
    previousSurgeries: '',
    familyHistory: '',

    // Corporate/Insurance
    corporateName: '',
    employeeId: '',
    designation: '',
    department: '',
    insuranceProvider: '',
    insurancePolicyNumber: '',
    insuranceValidTill: '',

    // Registration Details
    registrationDate: new Date().toISOString().split('T')[0],
    registrationType: 'Regular',
    referredBy: '',
    referralSource: 'Walk-in',

    // System Fields
    isVip: false,
    isActive: true,
    notes: ''
  });

  const [photo, setPhoto] = useState(null);
  const [fingerprint, setFingerprint] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState(null);
  const [validationMessages, setValidationMessages] = useState({});

  const titles = ['Mr.', 'Mrs.', 'Ms.', 'Dr.', 'Prof.', 'Master', 'Baby'];
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const maritalStatuses = ['Single', 'Married', 'Divorced', 'Widowed', 'Separated'];
  const relations = ['Father', 'Mother', 'Spouse', 'Son', 'Daughter', 'Brother', 'Sister', 'Friend', 'Other'];
  const referralSources = ['Walk-in', 'Doctor Referral', 'Advertisement', 'Online', 'Emergency', 'Transfer'];

  const steps = [
    {
      label: 'Basic Information',
      description: 'Personal details and demographics'
    },
    {
      label: 'Contact Details',
      description: 'Address and communication information'
    },
    {
      label: 'Identity & Medical',
      description: 'ID documents and medical history'
    },
    {
      label: 'Corporate & Insurance',
      description: 'Employment and insurance details'
    },
    {
      label: 'Biometrics & Photo',
      description: 'Photo capture and biometric data'
    }
  ];

  const handleInputChange = (field, value) => {
    setPatientData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const calculateAge = (dob) => {
    if (!dob) return '';
    const today = new Date();
    const birthDate = new Date(dob);
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      return (age - 1).toString();
    }
    return age.toString();
  };

  const handleDateOfBirthChange = (value) => {
    handleInputChange('dateOfBirth', value);

    // Validate age
    const ageValidation = validateAge(value);
    if (ageValidation.valid) {
      const age = ageValidation.age;
      // Display formatted age
      const formattedAge = formatAge(value);
      handleInputChange('age', age.years.toString());
      setValidationMessages(prev => ({
        ...prev,
        dateOfBirth: `Age: ${formattedAge}`
      }));
      setErrors(prev => ({ ...prev, dateOfBirth: '' }));

      // Check if minor and show message
      if (isMinor(value)) {
        setValidationMessages(prev => ({
          ...prev,
          dateOfBirth: `Age: ${formattedAge} (Minor - Parent/Guardian details required)`
        }));
      }
    } else {
      setErrors(prev => ({ ...prev, dateOfBirth: ageValidation.message }));
      setValidationMessages(prev => ({ ...prev, dateOfBirth: '' }));
    }
  };

  const generateUHID = () => {
    const timestamp = Date.now().toString().slice(-6);
    const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `KLE${timestamp}${randomNum}`;
  };

  const handleGenerateUHID = () => {
    const newUHID = generateUHID();
    handleInputChange('uhid', newUHID);
  };

  // Real-time validation handlers
  const handleMobileNumberChange = async (value) => {
    handleInputChange('mobileNumber', value);

    const validation = validateMobileNumber(value);
    if (validation.valid) {
      setErrors(prev => ({ ...prev, mobileNumber: '' }));

      // Check for duplicate patient
      if (value.length === 10) {
        try {
          const duplicateCheck = await checkDuplicatePatient(value, patientData.email, patientData.aadharNumber);
          if (duplicateCheck.duplicate) {
            setDuplicateWarning(`A patient with this mobile number already exists: ${duplicateCheck.patient?.uhid || ''} - ${duplicateCheck.patient?.name || ''}`);
          } else {
            setDuplicateWarning(null);
          }
        } catch (error) {
          console.error('Duplicate check failed:', error);
        }
      }
    } else {
      setErrors(prev => ({ ...prev, mobileNumber: validation.message }));
    }
  };

  const handleEmailChange = (value) => {
    handleInputChange('email', value);

    const validation = validateEmail(value);
    if (validation.valid) {
      setErrors(prev => ({ ...prev, email: '' }));
      setValidationMessages(prev => ({ ...prev, email: '' }));
    } else {
      setErrors(prev => ({ ...prev, email: validation.message }));
      if (validation.suggestion) {
        setValidationMessages(prev => ({ ...prev, email: `Suggestion: ${validation.suggestion}` }));
      }
    }
  };

  const handleAadharChange = (value) => {
    handleInputChange('aadharNumber', value);

    const validation = validateAadhar(value);
    if (validation.valid) {
      setErrors(prev => ({ ...prev, aadharNumber: '' }));
    } else {
      setErrors(prev => ({ ...prev, aadharNumber: validation.message }));
    }
  };

  const handlePANChange = (value) => {
    handleInputChange('panNumber', value);

    const validation = validatePAN(value);
    if (validation.valid) {
      setErrors(prev => ({ ...prev, panNumber: '' }));
    } else {
      setErrors(prev => ({ ...prev, panNumber: validation.message }));
    }
  };

  const handlePincodeChange = (value) => {
    handleInputChange('pincode', value);

    const validation = validatePincode(value);
    if (validation.valid) {
      setErrors(prev => ({ ...prev, pincode: '' }));
      // Here you could add pincode-based city/state lookup
    } else {
      setErrors(prev => ({ ...prev, pincode: validation.message }));
    }
  };

  const handleFirstNameChange = (value) => {
    handleInputChange('firstName', value);

    const validation = validateName(value, 'First name');
    if (validation.valid) {
      setErrors(prev => ({ ...prev, firstName: '' }));
    } else {
      setErrors(prev => ({ ...prev, firstName: validation.message }));
    }
  };

  const handleLastNameChange = (value) => {
    handleInputChange('lastName', value);

    const validation = validateName(value, 'Last name');
    if (validation.valid) {
      setErrors(prev => ({ ...prev, lastName: '' }));
    } else {
      setErrors(prev => ({ ...prev, lastName: validation.message }));
    }
  };

  const handleEmergencyRelationChange = (value) => {
    handleInputChange('emergencyContactRelation', value);

    const validation = validateRelationship(value);
    if (validation.valid) {
      setErrors(prev => ({ ...prev, emergencyContactRelation: '' }));
    } else {
      setErrors(prev => ({ ...prev, emergencyContactRelation: validation.message }));
    }
  };

  const validateStep = (stepIndex) => {
    const newErrors = {};

    switch (stepIndex) {
      case 0:
        if (!patientData.firstName) newErrors.firstName = 'First name is required';
        if (!patientData.lastName) newErrors.lastName = 'Last name is required';
        if (!patientData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
        if (!patientData.mobileNumber) newErrors.mobileNumber = 'Mobile number is required';
        break;
      case 1:
        if (!patientData.address) newErrors.address = 'Address is required';
        if (!patientData.city) newErrors.city = 'City is required';
        if (!patientData.state) newErrors.state = 'State is required';
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prevActiveStep) => prevActiveStep + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleSubmit = async () => {
    if (validateStep(activeStep)) {
      setLoading(true);
      setErrors({});

      try {
        // Map frontend form data to backend API format
        const apiPayload = {
          uhid: patientData.uhid || generateUHID(),
          title: patientData.title,
          first_name: patientData.firstName,
          middle_name: patientData.middleName,
          last_name: patientData.lastName,
          display_name: `${patientData.title} ${patientData.firstName} ${patientData.middleName ? patientData.middleName + ' ' : ''}${patientData.lastName}`.trim(),
          gender: patientData.gender,
          date_of_birth: patientData.dateOfBirth,
          age_years: parseInt(patientData.age) || 0,
          blood_group: patientData.bloodGroup,
          mobile_primary: patientData.mobileNumber,
          mobile_secondary: patientData.alternateNumber,
          email: patientData.email,
          marital_status: patientData.maritalStatus,

          // Address as individual columns (not JSON)
          address_line_1: patientData.address || null,
          address_line_2: null,
          city: patientData.city || null,
          state: patientData.state || null,
          pincode: patientData.pincode || null,
          country: patientData.country || 'India',

          // Emergency contact as single JSON object (not array)
          emergency_contact: patientData.emergencyContactName ? {
            name: patientData.emergencyContactName,
            phone: patientData.emergencyContactNumber,
            relationship: patientData.emergencyContactRelation
          } : null,

          // Medical information as JSON arrays
          allergies: patientData.allergies ? [patientData.allergies] : [],
          chronic_conditions: patientData.currentMedications ? [patientData.currentMedications] : [],

          // Insurance information (individual columns)
          insurance_provider: patientData.insuranceProvider || null,
          insurance_policy_number: patientData.insurancePolicyNumber || null,

          // Additional information
          occupation: patientData.occupation || null,
          preferred_language: patientData.preferredLanguage || 'English',

          // System fields
          status: 'active',
          patient_type: 'opd',
          registration_source: 'online',
          mobile_health_enabled: true,
          privacy_consent: true,

          // Notes
          notes: patientData.notes || null
        };

        console.log('Submitting patient data to API:', apiPayload);

        const result = await patientService.createPatient(apiPayload);

        if (result.success) {
          setSubmitSuccess(true);
          setLoading(false);

          // Show success message
          alert(`Patient registered successfully! UHID: ${result.data.uhid}`);

          // Reset form
          handleReset();
          setActiveStep(0);
        } else {
          console.error('Patient creation failed:', result.error);
          setErrors({ submit: result.error });

          // Handle validation errors
          if (result.validationErrors && result.validationErrors.length > 0) {
            const validationErrors = {};
            result.validationErrors.forEach(error => {
              validationErrors[error.field] = error.message;
            });
            setErrors(prev => ({ ...prev, ...validationErrors }));
          }

          setLoading(false);
        }
      } catch (error) {
        console.error('Error submitting patient data:', error);
        setErrors({ submit: 'Failed to register patient. Please try again.' });
        setLoading(false);
      }
    }
  };

  const handleReset = () => {
    setPatientData({
      ...Object.keys(patientData).reduce((acc, key) => {
        acc[key] = typeof patientData[key] === 'boolean' ? false : '';
        return acc;
      }, {}),
      title: 'Mr.',
      gender: 'Male',
      country: 'India',
      maritalStatus: 'Single',
      ageType: 'Years',
      registrationDate: new Date().toISOString().split('T')[0],
      registrationType: 'Regular',
      referralSource: 'Walk-in',
      isActive: true
    });
    setActiveStep(0);
    setErrors({});
  };

  const renderBasicInformation = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={8}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <TextField
            label="UHID"
            value={patientData.uhid}
            onChange={(e) => handleInputChange('uhid', e.target.value)}
            sx={{ width: 200 }}
            error={!!errors.uhid}
            helperText={errors.uhid}
          />
          <Button
            variant="outlined"
            onClick={handleGenerateUHID}
            startIcon={<FingerprintIcon />}
          >
            Generate UHID
          </Button>
        </Box>
      </Grid>

      <Grid item xs={12} md={2}>
        <FormControl fullWidth>
          <InputLabel>Title</InputLabel>
          <Select
            value={patientData.title}
            label="Title"
            onChange={(e) => handleInputChange('title', e.target.value)}
          >
            {titles.map((title) => (
              <MenuItem key={title} value={title}>{title}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          label="First Name *"
          value={patientData.firstName}
          onChange={(e) => handleFirstNameChange(e.target.value)}
          error={!!errors.firstName}
          helperText={errors.firstName}
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          label="Middle Name"
          value={patientData.middleName}
          onChange={(e) => handleInputChange('middleName', e.target.value)}
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          label="Last Name *"
          value={patientData.lastName}
          onChange={(e) => handleLastNameChange(e.target.value)}
          error={!!errors.lastName}
          helperText={errors.lastName}
        />
      </Grid>

      <Grid item xs={12} md={3}>
        <FormControl>
          <FormLabel>Gender</FormLabel>
          <RadioGroup
            row
            value={patientData.gender}
            onChange={(e) => handleInputChange('gender', e.target.value)}
          >
            <FormControlLabel value="Male" control={<Radio />} label="Male" />
            <FormControlLabel value="Female" control={<Radio />} label="Female" />
            <FormControlLabel value="Other" control={<Radio />} label="Other" />
          </RadioGroup>
        </FormControl>
      </Grid>

      <Grid item xs={12} md={3}>
        <TextField
          fullWidth
          label="Date of Birth *"
          type="date"
          value={patientData.dateOfBirth}
          onChange={(e) => handleDateOfBirthChange(e.target.value)}
          InputLabelProps={{ shrink: true }}
          error={!!errors.dateOfBirth}
          helperText={errors.dateOfBirth || validationMessages.dateOfBirth}
        />
      </Grid>

      <Grid item xs={12} md={2}>
        <TextField
          fullWidth
          label="Age"
          value={patientData.age}
          onChange={(e) => handleInputChange('age', e.target.value)}
          InputProps={{ readOnly: true }}
        />
      </Grid>

      <Grid item xs={12} md={2}>
        <FormControl fullWidth>
          <InputLabel>Age Type</InputLabel>
          <Select
            value={patientData.ageType}
            label="Age Type"
            onChange={(e) => handleInputChange('ageType', e.target.value)}
          >
            <MenuItem value="Years">Years</MenuItem>
            <MenuItem value="Months">Months</MenuItem>
            <MenuItem value="Days">Days</MenuItem>
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} md={2}>
        <FormControl fullWidth>
          <InputLabel>Blood Group</InputLabel>
          <Select
            value={patientData.bloodGroup}
            label="Blood Group"
            onChange={(e) => handleInputChange('bloodGroup', e.target.value)}
          >
            {bloodGroups.map((group) => (
              <MenuItem key={group} value={group}>{group}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} md={3}>
        <FormControl fullWidth>
          <InputLabel>Marital Status</InputLabel>
          <Select
            value={patientData.maritalStatus}
            label="Marital Status"
            onChange={(e) => handleInputChange('maritalStatus', e.target.value)}
          >
            {maritalStatuses.map((status) => (
              <MenuItem key={status} value={status}>{status}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          label="Mobile Number *"
          value={patientData.mobileNumber}
          onChange={(e) => handleMobileNumberChange(e.target.value)}
          error={!!errors.mobileNumber}
          helperText={errors.mobileNumber}
          placeholder="10-digit number starting with 6-9"
        />
      </Grid>

      <Grid item xs={12} md={3}>
        <TextField
          fullWidth
          label="Alternate Number"
          value={patientData.alternateNumber}
          onChange={(e) => handleInputChange('alternateNumber', e.target.value)}
          placeholder="Alternative contact number"
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          label="Email"
          type="email"
          value={patientData.email}
          onChange={(e) => handleEmailChange(e.target.value)}
          error={!!errors.email}
          helperText={errors.email || validationMessages.email}
        />
      </Grid>
    </Grid>
  );

  const renderContactDetails = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Address *"
          multiline
          rows={3}
          value={patientData.address}
          onChange={(e) => handleInputChange('address', e.target.value)}
          error={!!errors.address}
          helperText={errors.address}
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          label="City *"
          value={patientData.city}
          onChange={(e) => handleInputChange('city', e.target.value)}
          error={!!errors.city}
          helperText={errors.city}
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          label="State *"
          value={patientData.state}
          onChange={(e) => handleInputChange('state', e.target.value)}
          error={!!errors.state}
          helperText={errors.state}
        />
      </Grid>

      <Grid item xs={12} md={2}>
        <TextField
          fullWidth
          label="Pincode"
          value={patientData.pincode}
          onChange={(e) => handlePincodeChange(e.target.value)}
          error={!!errors.pincode}
          helperText={errors.pincode}
          placeholder="6-digit pincode"
        />
      </Grid>

      <Grid item xs={12} md={2}>
        <TextField
          fullWidth
          label="Country"
          value={patientData.country}
          onChange={(e) => handleInputChange('country', e.target.value)}
        />
      </Grid>

      <Grid item xs={12}>
        <Divider sx={{ my: 2 }} />
        <Typography variant="h6" gutterBottom>
          Emergency Contact
        </Typography>
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          label="Emergency Contact Name"
          value={patientData.emergencyContactName}
          onChange={(e) => handleInputChange('emergencyContactName', e.target.value)}
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          label="Emergency Contact Number"
          value={patientData.emergencyContactNumber}
          onChange={(e) => handleInputChange('emergencyContactNumber', e.target.value)}
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <FormControl fullWidth error={!!errors.emergencyContactRelation}>
          <InputLabel>Relation</InputLabel>
          <Select
            value={patientData.emergencyContactRelation}
            label="Relation"
            onChange={(e) => handleEmergencyRelationChange(e.target.value)}
          >
            {relations.map((relation) => (
              <MenuItem key={relation} value={relation}>{relation}</MenuItem>
            ))}
          </Select>
          {errors.emergencyContactRelation && (
            <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
              {errors.emergencyContactRelation}
            </Typography>
          )}
        </FormControl>
      </Grid>

      {/* Duplicate Patient Warning */}
      {duplicateWarning && (
        <Grid item xs={12}>
          <Alert severity="warning" onClose={() => setDuplicateWarning(null)}>
            {duplicateWarning}
          </Alert>
        </Grid>
      )}
    </Grid>
  );

  const renderIdentityAndMedical = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom>
          Identity Documents
        </Typography>
      </Grid>

      <Grid item xs={12} md={6}>
        <TextField
          fullWidth
          label="Aadhar Number"
          value={patientData.aadharNumber}
          onChange={(e) => handleAadharChange(e.target.value)}
          error={!!errors.aadharNumber}
          helperText={errors.aadharNumber}
          placeholder="12-digit Aadhar number"
        />
      </Grid>

      <Grid item xs={12} md={6}>
        <TextField
          fullWidth
          label="PAN Number"
          value={patientData.panNumber}
          onChange={(e) => handlePANChange(e.target.value)}
          error={!!errors.panNumber}
          helperText={errors.panNumber}
          placeholder="ABCDE1234F"
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          label="Voter ID Number"
          value={patientData.voterIdNumber}
          onChange={(e) => handleInputChange('voterIdNumber', e.target.value)}
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          label="Passport Number"
          value={patientData.passportNumber}
          onChange={(e) => handleInputChange('passportNumber', e.target.value)}
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          label="Driving License Number"
          value={patientData.drivingLicenseNumber}
          onChange={(e) => handleInputChange('drivingLicenseNumber', e.target.value)}
        />
      </Grid>

      <Grid item xs={12}>
        <Divider sx={{ my: 2 }} />
        <Typography variant="h6" gutterBottom>
          Medical History
        </Typography>
      </Grid>

      <Grid item xs={12} md={6}>
        <TextField
          fullWidth
          label="Allergies"
          multiline
          rows={3}
          value={patientData.allergies}
          onChange={(e) => handleInputChange('allergies', e.target.value)}
        />
      </Grid>

      <Grid item xs={12} md={6}>
        <TextField
          fullWidth
          label="Chronic Conditions"
          multiline
          rows={3}
          value={patientData.chronicConditions}
          onChange={(e) => handleInputChange('chronicConditions', e.target.value)}
        />
      </Grid>

      <Grid item xs={12} md={6}>
        <TextField
          fullWidth
          label="Current Medications"
          multiline
          rows={3}
          value={patientData.currentMedications}
          onChange={(e) => handleInputChange('currentMedications', e.target.value)}
        />
      </Grid>

      <Grid item xs={12} md={6}>
        <TextField
          fullWidth
          label="Previous Surgeries"
          multiline
          rows={3}
          value={patientData.previousSurgeries}
          onChange={(e) => handleInputChange('previousSurgeries', e.target.value)}
        />
      </Grid>

      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Family History"
          multiline
          rows={3}
          value={patientData.familyHistory}
          onChange={(e) => handleInputChange('familyHistory', e.target.value)}
        />
      </Grid>
    </Grid>
  );

  const renderCorporateAndInsurance = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom>
          Corporate Information
        </Typography>
      </Grid>

      <Grid item xs={12} md={6}>
        <TextField
          fullWidth
          label="Corporate Name"
          value={patientData.corporateName}
          onChange={(e) => handleInputChange('corporateName', e.target.value)}
        />
      </Grid>

      <Grid item xs={12} md={6}>
        <TextField
          fullWidth
          label="Employee ID"
          value={patientData.employeeId}
          onChange={(e) => handleInputChange('employeeId', e.target.value)}
        />
      </Grid>

      <Grid item xs={12} md={6}>
        <TextField
          fullWidth
          label="Designation"
          value={patientData.designation}
          onChange={(e) => handleInputChange('designation', e.target.value)}
        />
      </Grid>

      <Grid item xs={12} md={6}>
        <TextField
          fullWidth
          label="Department"
          value={patientData.department}
          onChange={(e) => handleInputChange('department', e.target.value)}
        />
      </Grid>

      <Grid item xs={12}>
        <Divider sx={{ my: 2 }} />
        <Typography variant="h6" gutterBottom>
          Insurance Information
        </Typography>
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          label="Insurance Provider"
          value={patientData.insuranceProvider}
          onChange={(e) => handleInputChange('insuranceProvider', e.target.value)}
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          label="Policy Number"
          value={patientData.insurancePolicyNumber}
          onChange={(e) => handleInputChange('insurancePolicyNumber', e.target.value)}
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <TextField
          fullWidth
          label="Valid Till"
          type="date"
          value={patientData.insuranceValidTill}
          onChange={(e) => handleInputChange('insuranceValidTill', e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
      </Grid>

      <Grid item xs={12}>
        <Divider sx={{ my: 2 }} />
        <Typography variant="h6" gutterBottom>
          Registration Details
        </Typography>
      </Grid>

      <Grid item xs={12} md={3}>
        <TextField
          fullWidth
          label="Registration Date"
          type="date"
          value={patientData.registrationDate}
          onChange={(e) => handleInputChange('registrationDate', e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
      </Grid>

      <Grid item xs={12} md={3}>
        <FormControl fullWidth>
          <InputLabel>Registration Type</InputLabel>
          <Select
            value={patientData.registrationType}
            label="Registration Type"
            onChange={(e) => handleInputChange('registrationType', e.target.value)}
          >
            <MenuItem value="Regular">Regular</MenuItem>
            <MenuItem value="Emergency">Emergency</MenuItem>
            <MenuItem value="Corporate">Corporate</MenuItem>
            <MenuItem value="Insurance">Insurance</MenuItem>
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} md={3}>
        <TextField
          fullWidth
          label="Referred By"
          value={patientData.referredBy}
          onChange={(e) => handleInputChange('referredBy', e.target.value)}
        />
      </Grid>

      <Grid item xs={12} md={3}>
        <FormControl fullWidth>
          <InputLabel>Referral Source</InputLabel>
          <Select
            value={patientData.referralSource}
            label="Referral Source"
            onChange={(e) => handleInputChange('referralSource', e.target.value)}
          >
            {referralSources.map((source) => (
              <MenuItem key={source} value={source}>{source}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <FormControlLabel
            control={
              <Switch
                checked={patientData.isVip}
                onChange={(e) => handleInputChange('isVip', e.target.checked)}
              />
            }
            label="VIP Patient"
          />
          <FormControlLabel
            control={
              <Switch
                checked={patientData.isActive}
                onChange={(e) => handleInputChange('isActive', e.target.checked)}
              />
            }
            label="Active Status"
          />
        </Box>
      </Grid>

      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Notes"
          multiline
          rows={3}
          value={patientData.notes}
          onChange={(e) => handleInputChange('notes', e.target.value)}
        />
      </Grid>
    </Grid>
  );

  const renderBiometricsAndPhoto = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <Typography variant="h6" gutterBottom>
              Patient Photo
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <Avatar
                sx={{ width: 150, height: 150 }}
                src={photo}
              >
                <PersonIcon sx={{ fontSize: 60 }} />
              </Avatar>
              <Button
                variant="outlined"
                component="label"
                startIcon={<PhotoCameraIcon />}
              >
                Capture Photo
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = () => setPhoto(reader.result);
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <FeatureFlag flag="BIOMETRIC_INTEGRATION">
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h6" gutterBottom>
                Fingerprint
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    width: 150,
                    height: 150,
                    border: '2px dashed',
                    borderColor: 'primary.main',
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <FingerprintIcon sx={{ fontSize: 60, color: 'primary.main' }} />
                </Box>
                <Button
                  variant="outlined"
                  startIcon={<SecurityIcon />}
                  onClick={() => console.log('Capture fingerprint')}
                >
                  Capture Fingerprint
                </Button>
              </Box>
            </CardContent>
          </Card>
        </FeatureFlag>
      </Grid>

      <Grid item xs={12}>
        <Alert severity="info">
          Patient registration is almost complete. Please review all information before submitting.
        </Alert>
      </Grid>
    </Grid>
  );

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return renderBasicInformation();
      case 1:
        return renderContactDetails();
      case 2:
        return renderIdentityAndMedical();
      case 3:
        return renderCorporateAndInsurance();
      case 4:
        return renderBiometricsAndPhoto();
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
            <PersonIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              PATIENT REGISTRATION
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<SearchIcon />}
              onClick={() => console.log('Search existing patient')}
            >
              SEARCH PATIENT
            </Button>
            <Button
              variant="outlined"
              startIcon={<ClearIcon />}
              onClick={handleReset}
            >
              CLEAR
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

            {errors.submit && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {errors.submit}
              </Alert>
            )}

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
                      disabled={loading}
                    >
                      {loading ? 'REGISTERING...' : 'REGISTER PATIENT'}
                    </Button>
                    <FeatureFlag flag="PRINT_REGISTRATION_CARD">
                      <Button
                        variant="outlined"
                        startIcon={<PrintIcon />}
                        onClick={() => console.log('Print registration card')}
                      >
                        PRINT CARD
                      </Button>
                    </FeatureFlag>
                  </>
                ) : (
                  <Button
                    variant="contained"
                    onClick={handleNext}
                  >
                    Next
                  </Button>
                )}
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </MainLayout>
  );
};

export default PatientRegistrationPage;