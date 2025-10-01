import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  RadioGroup,
  Radio,
  Divider,
  Box,
  Chip,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  USER_TITLES,
  GENDERS,
  INDIAN_STATES,
  VALIDATION_RULES
} from '../../types';
import { selectFeatureFlags } from '../../store/slices/authSlice';
import { FeatureFlag, SubscriptionGate } from '../feature-controlled';

// Validation schema
const patientSchema = yup.object({
  title: yup.string().required('Title is required'),
  firstName: yup.string().min(2, 'First name must be at least 2 characters').required('First name is required'),
  lastName: yup.string().min(2, 'Last name must be at least 2 characters').required('Last name is required'),
  gender: yup.string().required('Gender is required'),
  dateOfBirth: yup.date().max(new Date(), 'Date of birth cannot be in the future').required('Date of birth is required'),
  mobilePrimary: yup.string().matches(/^[6-9]\d{9}$/, 'Invalid mobile number').required('Mobile number is required'),
  email: yup.string().email('Invalid email format'),
  city: yup.string().required('City is required'),
  state: yup.string().required('State is required'),
  emergencyContactName: yup.string().min(2, 'Emergency contact name must be at least 2 characters'),
  emergencyContactPhone: yup.string().matches(/^[6-9]\d{9}$/, 'Invalid emergency contact number'),
});

const PatientRegistration = ({ patient, onSave, onCancel }) => {
  const dispatch = useDispatch();
  const featureFlags = useSelector(selectFeatureFlags);
  const [loading, setLoading] = useState(false);
  const [uhidGenerated, setUhidGenerated] = useState(false);
  const [patientPhoto, setPatientPhoto] = useState(null);
  const [qrCodeEnabled, setQrCodeEnabled] = useState(false);

  // Feature flag checks
  const hasPhotoUpload = featureFlags['PATIENT_PHOTO_UPLOAD'];
  const hasQRGeneration = featureFlags['QR_HEALTH_RECORDS_GENERATION'];
  const hasAdvancedFields = featureFlags['PATIENT_ADVANCED_STATS'];
  const hasAIRiskScore = featureFlags['PATIENT_AI_RISK_SCORE'];
  const hasInsuranceManagement = featureFlags['INSURANCE_CARD_MANAGEMENT'];
  const hasMedicalHistory = featureFlags['ADVANCED_MEDICAL_HISTORY'];
  const hasLifestyleTracking = featureFlags['LIFESTYLE_TRACKING'];
  const hasOCRIntegration = featureFlags['OCR_INSURANCE_CARD_SCAN'];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isValid }
  } = useForm({
    resolver: yupResolver(patientSchema),
    defaultValues: {
      patientType: 'NEW',
      title: 'Mr.',
      firstName: '',
      middleName: '',
      lastName: '',
      gender: '',
      dateOfBirth: '',
      mobilePrimary: '',
      mobileSecondary: '',
      email: '',
      addressLine1: '',
      addressLine2: '',
      area: '',
      city: 'VADODARA',
      state: 'Gujarat',
      country: 'India',
      pincode: '',
      emergencyContactName: '',
      emergencyContactPhone: '',
      emergencyContactRelation: '',
      bloodGroup: '',
      maritalStatus: 'Single',
      occupation: '',
      religion: '',
      nationality: 'Indian',
      identificationType: '',
      identificationNumber: '',
      tpaCompanyId: '',
      tpaCardNumber: '',
      tpaValidityDate: '',
      // Medical History
      allergies: '',
      chronicConditions: '',
      currentMedications: '',
      previousSurgeries: '',
      familyHistory: '',
      socialHistory: '',
      // Lifestyle
      smokingStatus: '',
      alcoholConsumption: '',
      dietType: '',
      exerciseFrequency: ''
    }
  });

  const watchedFields = watch();

  useEffect(() => {
    if (patient) {
      reset(patient);
      setUhidGenerated(!!patient.uhid);
    }
  }, [patient, reset]);

  // Calculate age from date of birth
  useEffect(() => {
    const dob = watchedFields.dateOfBirth;
    if (dob) {
      const today = new Date();
      const birthDate = new Date(dob);
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();

      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        setValue('ageYears', age - 1);
      } else {
        setValue('ageYears', age);
      }
    }
  }, [watchedFields.dateOfBirth, setValue]);

  const generateUHID = () => {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const uhid = `${timestamp}${random}`;
    setValue('uhid', uhid);
    setUhidGenerated(true);
  };

  const handlePhotoUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPatientPhoto(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      const patientData = {
        ...data,
        photoUrl: patientPhoto,
        qrCodeEnabled,
        registrationDate: new Date().toISOString(),
        status: 'Active'
      };

      console.log('Patient data:', patientData);
      onSave(patientData);
    } catch (error) {
      console.error('Error saving patient:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        {patient ? 'Edit Patient' : 'New Patient Registration'}
      </Typography>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
          {/* Patient Type */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Patient Type
                </Typography>
                <FormControl component="fieldset">
                  <RadioGroup
                    row
                    {...register('patientType')}
                    defaultValue="NEW"
                  >
                    <FormControlLabel value="NEW" control={<Radio />} label="NEW PATIENT" />
                    <FormControlLabel value="OLD" control={<Radio />} label="OLD PATIENT" />
                  </RadioGroup>
                </FormControl>

                {!uhidGenerated && (
                  <Box sx={{ mt: 2 }}>
                    <Button
                      variant="outlined"
                      onClick={generateUHID}
                      startIcon={<span>🆔</span>}
                    >
                      Generate UHID
                    </Button>
                  </Box>
                )}

                {uhidGenerated && (
                  <Box sx={{ mt: 2 }}>
                    <Chip
                      label={`UHID: ${watchedFields.uhid || 'Generated'}`}
                      color="primary"
                      variant="outlined"
                    />
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Basic Information */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Basic Information
                </Typography>

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={2}>
                    <FormControl fullWidth error={!!errors.title}>
                      <InputLabel>Title *</InputLabel>
                      <Select {...register('title')}>
                        {USER_TITLES.map(title => (
                          <MenuItem key={title} value={title}>{title}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={3}>
                    <TextField
                      fullWidth
                      label="First Name *"
                      {...register('firstName')}
                      error={!!errors.firstName}
                      helperText={errors.firstName?.message}
                    />
                  </Grid>

                  <Grid item xs={12} sm={3}>
                    <TextField
                      fullWidth
                      label="Middle Name"
                      {...register('middleName')}
                    />
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label="Last Name *"
                      {...register('lastName')}
                      error={!!errors.lastName}
                      helperText={errors.lastName?.message}
                    />
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <FormControl fullWidth error={!!errors.gender}>
                      <InputLabel>Gender *</InputLabel>
                      <Select {...register('gender')}>
                        {GENDERS.map(gender => (
                          <MenuItem key={gender} value={gender}>{gender}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      type="date"
                      label="Date of Birth *"
                      {...register('dateOfBirth')}
                      error={!!errors.dateOfBirth}
                      helperText={errors.dateOfBirth?.message}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label="Age (Years)"
                      {...register('ageYears')}
                      disabled
                      type="number"
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Contact Information */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Contact Information
                </Typography>

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Primary Mobile *"
                      {...register('mobilePrimary')}
                      error={!!errors.mobilePrimary}
                      helperText={errors.mobilePrimary?.message}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Secondary Mobile"
                      {...register('mobileSecondary')}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Email"
                      type="email"
                      {...register('email')}
                      error={!!errors.email}
                      helperText={errors.email?.message}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Address Information */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Address Information
                </Typography>

                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Address Line 1"
                      {...register('addressLine1')}
                      multiline
                      rows={2}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Address Line 2"
                      {...register('addressLine2')}
                    />
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label="Area"
                      {...register('area')}
                    />
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label="City *"
                      {...register('city')}
                      error={!!errors.city}
                      helperText={errors.city?.message}
                    />
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label="Pincode"
                      {...register('pincode')}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth error={!!errors.state}>
                      <InputLabel>State *</InputLabel>
                      <Select {...register('state')}>
                        {INDIAN_STATES.map(state => (
                          <MenuItem key={state} value={state}>{state}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Country"
                      {...register('country')}
                      disabled
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Emergency Contact */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Emergency Contact
                </Typography>

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label="Contact Name"
                      {...register('emergencyContactName')}
                      error={!!errors.emergencyContactName}
                      helperText={errors.emergencyContactName?.message}
                    />
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label="Contact Phone"
                      {...register('emergencyContactPhone')}
                      error={!!errors.emergencyContactPhone}
                      helperText={errors.emergencyContactPhone?.message}
                    />
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <FormControl fullWidth>
                      <InputLabel>Relation</InputLabel>
                      <Select {...register('emergencyContactRelation')}>
                        <MenuItem value="Father">Father</MenuItem>
                        <MenuItem value="Mother">Mother</MenuItem>
                        <MenuItem value="Spouse">Spouse</MenuItem>
                        <MenuItem value="Brother">Brother</MenuItem>
                        <MenuItem value="Sister">Sister</MenuItem>
                        <MenuItem value="Friend">Friend</MenuItem>
                        <MenuItem value="Other">Other</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Additional Information */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Additional Information
                </Typography>

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={3}>
                    <FormControl fullWidth>
                      <InputLabel>Blood Group</InputLabel>
                      <Select {...register('bloodGroup')}>
                        <MenuItem value="O+">O+</MenuItem>
                        <MenuItem value="O-">O-</MenuItem>
                        <MenuItem value="A+">A+</MenuItem>
                        <MenuItem value="A-">A-</MenuItem>
                        <MenuItem value="B+">B+</MenuItem>
                        <MenuItem value="B-">B-</MenuItem>
                        <MenuItem value="AB+">AB+</MenuItem>
                        <MenuItem value="AB-">AB-</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={3}>
                    <FormControl fullWidth>
                      <InputLabel>Marital Status</InputLabel>
                      <Select {...register('maritalStatus')}>
                        <MenuItem value="Single">Single</MenuItem>
                        <MenuItem value="Married">Married</MenuItem>
                        <MenuItem value="Divorced">Divorced</MenuItem>
                        <MenuItem value="Widowed">Widowed</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={3}>
                    <TextField
                      fullWidth
                      label="Occupation"
                      {...register('occupation')}
                    />
                  </Grid>

                  <Grid item xs={12} sm={3}>
                    <TextField
                      fullWidth
                      label="Religion"
                      {...register('religion')}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Photo Upload - Feature Flag Controlled */}
          {hasPhotoUpload && (
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Patient Photo
                  </Typography>

                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <Button
                      variant="outlined"
                      component="label"
                      startIcon={<span>📷</span>}
                    >
                      Upload Photo
                      <input
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={handlePhotoUpload}
                      />
                    </Button>

                    {patientPhoto && (
                      <Box
                        component="img"
                        src={patientPhoto}
                        alt="Patient"
                        sx={{
                          width: 80,
                          height: 80,
                          borderRadius: 1,
                          objectFit: 'cover'
                        }}
                      />
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Insurance Information - Feature Flag Controlled */}
          <FeatureFlag
            flag="INSURANCE_CARD_MANAGEMENT"
            fallback={
              <SubscriptionGate
                requiredTier="professional"
                featureName="Insurance Management"
                featureDescription="Manage patient insurance cards and TPA information"
              />
            }
          >
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Insurance Information
                  </Typography>

                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
                      <FormControl fullWidth>
                        <InputLabel>Identification Type</InputLabel>
                        <Select {...register('identificationType')}>
                          <MenuItem value="Aadhaar">Aadhaar Card</MenuItem>
                          <MenuItem value="PAN">PAN Card</MenuItem>
                          <MenuItem value="Passport">Passport</MenuItem>
                          <MenuItem value="Voter ID">Voter ID</MenuItem>
                          <MenuItem value="Driving License">Driving License</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12} sm={4}>
                      <TextField
                        fullWidth
                        label="Identification Number"
                        {...register('identificationNumber')}
                      />
                    </Grid>

                    <Grid item xs={12} sm={4}>
                      <FeatureFlag
                        flag="OCR_INSURANCE_CARD_SCAN"
                        fallback={
                          <TextField
                            fullWidth
                            label="TPA Company"
                            {...register('tpaCompanyId')}
                          />
                        }
                      >
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <TextField
                            fullWidth
                            label="TPA Company"
                            {...register('tpaCompanyId')}
                          />
                          <Button
                            variant="outlined"
                            size="small"
                            sx={{ minWidth: 'auto', px: 1 }}
                            title="Scan Insurance Card"
                          >
                            📷
                          </Button>
                        </Box>
                      </FeatureFlag>
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="TPA Card Number"
                        {...register('tpaCardNumber')}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        type="date"
                        label="TPA Validity Date"
                        {...register('tpaValidityDate')}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </FeatureFlag>

          {/* Medical History - Feature Flag Controlled */}
          <FeatureFlag
            flag="ADVANCED_MEDICAL_HISTORY"
            fallback={
              <SubscriptionGate
                requiredTier="professional"
                featureName="Advanced Medical History"
                featureDescription="Comprehensive medical history tracking including allergies, medications, and family history"
              />
            }
          >
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Medical History
                  </Typography>

                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Known Allergies"
                        {...register('allergies')}
                        multiline
                        rows={2}
                        placeholder="e.g., Penicillin, Peanuts, Latex"
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Chronic Conditions"
                        {...register('chronicConditions')}
                        multiline
                        rows={2}
                        placeholder="e.g., Diabetes, Hypertension, Asthma"
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Current Medications"
                        {...register('currentMedications')}
                        multiline
                        rows={2}
                        placeholder="List current medications and dosages"
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Previous Surgeries"
                        {...register('previousSurgeries')}
                        multiline
                        rows={2}
                        placeholder="List previous surgeries with dates"
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Family Medical History"
                        {...register('familyHistory')}
                        multiline
                        rows={2}
                        placeholder="Family history of diseases, genetic conditions"
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </FeatureFlag>

          {/* Lifestyle Information - Feature Flag Controlled */}
          <FeatureFlag
            flag="LIFESTYLE_TRACKING"
            fallback={
              <SubscriptionGate
                requiredTier="enterprise"
                featureName="Lifestyle Tracking"
                featureDescription="Track patient lifestyle factors for comprehensive health assessment"
              />
            }
          >
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Lifestyle Information
                  </Typography>

                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={3}>
                      <FormControl fullWidth>
                        <InputLabel>Smoking Status</InputLabel>
                        <Select {...register('smokingStatus')}>
                          <MenuItem value="Never">Never</MenuItem>
                          <MenuItem value="Former">Former Smoker</MenuItem>
                          <MenuItem value="Current">Current Smoker</MenuItem>
                          <MenuItem value="Occasional">Occasional</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12} sm={3}>
                      <FormControl fullWidth>
                        <InputLabel>Alcohol Consumption</InputLabel>
                        <Select {...register('alcoholConsumption')}>
                          <MenuItem value="None">None</MenuItem>
                          <MenuItem value="Occasional">Occasional</MenuItem>
                          <MenuItem value="Moderate">Moderate</MenuItem>
                          <MenuItem value="Heavy">Heavy</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12} sm={3}>
                      <FormControl fullWidth>
                        <InputLabel>Diet Type</InputLabel>
                        <Select {...register('dietType')}>
                          <MenuItem value="Vegetarian">Vegetarian</MenuItem>
                          <MenuItem value="Non-Vegetarian">Non-Vegetarian</MenuItem>
                          <MenuItem value="Vegan">Vegan</MenuItem>
                          <MenuItem value="Other">Other</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12} sm={3}>
                      <FormControl fullWidth>
                        <InputLabel>Exercise Frequency</InputLabel>
                        <Select {...register('exerciseFrequency')}>
                          <MenuItem value="None">None</MenuItem>
                          <MenuItem value="Rarely">Rarely</MenuItem>
                          <MenuItem value="2-3 times/week">2-3 times/week</MenuItem>
                          <MenuItem value="Daily">Daily</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </FeatureFlag>

          {/* AI Risk Assessment - Feature Flag Controlled */}
          <FeatureFlag
            requireAll={['PATIENT_AI_RISK_SCORE', 'AI_ASSISTANT']}
            fallback={
              <SubscriptionGate
                requiredTier="enterprise"
                featureName="AI Risk Assessment"
                featureDescription="AI-powered health risk assessment and recommendations"
                requiredModule="ai_assistant"
              />
            }
          >
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    🤖 AI Health Risk Assessment
                  </Typography>

                  <Alert severity="info" sx={{ mb: 2 }}>
                    AI risk assessment will be calculated automatically based on the provided information.
                  </Alert>

                  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                    <Chip
                      label="Cardiovascular Risk: Low"
                      color="success"
                      size="small"
                    />
                    <Chip
                      label="Diabetes Risk: Medium"
                      color="warning"
                      size="small"
                    />
                    <Chip
                      label="Lifestyle Score: 75/100"
                      color="primary"
                      size="small"
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </FeatureFlag>

          {/* QR Code Settings - Feature Flag Controlled */}
          {hasQRGeneration && (
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    QR Health Records
                  </Typography>

                  <FormControlLabel
                    control={
                      <input
                        type="checkbox"
                        checked={qrCodeEnabled}
                        onChange={(e) => setQrCodeEnabled(e.target.checked)}
                      />
                    }
                    label="Enable QR code for health records access"
                  />

                  {qrCodeEnabled && (
                    <Alert severity="info" sx={{ mt: 1 }}>
                      QR code will be generated after patient registration is complete.
                    </Alert>
                  )}
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Action Buttons */}
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                onClick={onCancel}
                disabled={loading}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="contained"
                disabled={loading || !isValid}
                startIcon={loading ? <CircularProgress size={20} /> : <span>💾</span>}
              >
                {loading ? 'Saving...' : 'Save & Print'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

export default PatientRegistration;