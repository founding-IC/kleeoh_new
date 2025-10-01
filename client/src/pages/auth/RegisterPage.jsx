import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Grid,
  Alert,
  Link,
  Divider,
  Chip,
  Card,
  CardContent,
  IconButton,
  InputAdornment,
  FormControlLabel,
  Checkbox,
  Tooltip
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  LocalHospital,
  Person,
  Business,
  CreditCard,
  CheckCircle,
  Info
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';

// Store
import { registerUser, selectAuthLoading, selectAuthError } from '../../store/slices/authSlice';
import { showSuccess, showError } from '../../store/slices/notificationSlice';

// Types
import {
  USER_ROLES,
  USER_TITLES,
  GENDERS,
  ORGANIZATION_TYPES,
  SUBSCRIPTION_TIERS,
  SUBSCRIPTION_PLANS,
  VALIDATION_RULES
} from '../../types';
import {
  COUNTRIES,
  getStatesForCountry,
  getCitiesForState
} from '../../data/countries';
import AddressAutocomplete from '../../components/ui/AddressAutocomplete';

// Registration steps
const steps = [
  'Organization Type',
  'Organization Details',
  'Admin User Details',
  'Subscription Plan',
  'Confirmation'
];

// Validation schemas for each step
const organizationTypeSchema = yup.object({
  org_type: yup.string().required('Organization type is required'),
  subscription_tier: yup.string().required('Subscription plan is required')
});

const organizationDetailsSchema = yup.object({
  org_name: yup.string().required('Organization name is required').min(2, 'Minimum 2 characters'),
  org_code: yup.string().required('Organization code is required').min(3, 'Minimum 3 characters'),
  license_number: yup.string().required('License number is required'),
  address_line1: yup.string().required('Address is required'),
  city: yup.string().required('City is required'),
  state: yup.string().required('State is required'),
  country: yup.string().required('Country is required'),
  pincode: yup.string().required('Postal code is required'),
  phone: VALIDATION_RULES.phone,
  email: VALIDATION_RULES.email
});

const userDetailsSchema = yup.object({
  title: yup.string().required('Title is required'),
  first_name: yup.string().required('First name is required').min(2, 'Minimum 2 characters'),
  last_name: yup.string().required('Last name is required').min(2, 'Minimum 2 characters'),
  gender: yup.string().required('Gender is required'),
  role: yup.string().required('Role is required'),
  username: yup.string().required('Username is required').min(3, 'Minimum 3 characters'),
  email: VALIDATION_RULES.email,
  password: VALIDATION_RULES.password,
  confirm_password: yup.string()
    .required('Confirm password is required')
    .oneOf([yup.ref('password')], 'Passwords must match'),
  mobile_primary: VALIDATION_RULES.phone,
  terms_accepted: yup.boolean().oneOf([true], 'You must accept the terms and conditions')
});

const RegisterPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const loading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);

  const [activeStep, setActiveStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({});
  const [selectedCountry, setSelectedCountry] = useState('IN');
  const [availableStates, setAvailableStates] = useState([]);
  const [availableCities, setAvailableCities] = useState([]);
  const [hasPaymentCards, setHasPaymentCards] = useState(false);

  // Current step schema
  const getCurrentSchema = () => {
    switch (activeStep) {
      case 0: return organizationTypeSchema;
      case 1: return organizationDetailsSchema;
      case 2: return userDetailsSchema;
      default: return yup.object();
    }
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
    trigger,
    setValue,
    getValues
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      country: 'IN'
    }
  });

  const watchedOrgType = watch('org_type');
  const watchedSubscriptionTier = watch('subscription_tier');

  // Watch all form values to trigger validation updates
  const allFormValues = watch();
  const watchedCountry = watch('country');
  const watchedState = watch('state');

  // Update available states when country changes
  useEffect(() => {
    if (watchedCountry) {
      const states = getStatesForCountry(watchedCountry);
      setAvailableStates(states);
      setSelectedCountry(watchedCountry);

      // Clear state and city if country changed
      if (getValues('country') !== watchedCountry) {
        setValue('state', '');
        setValue('city', '');
        setAvailableCities([]);
      }
    }
  }, [watchedCountry, setValue, getValues]);

  // Update available cities when state changes
  useEffect(() => {
    if (watchedState) {
      const cities = getCitiesForState(watchedState);
      setAvailableCities(cities);

      // Clear city if state changed
      if (getValues('state') !== watchedState) {
        setValue('city', '');
      }
    }
  }, [watchedState, setValue, getValues]);

  // Initialize country and states
  useEffect(() => {
    const defaultCountry = 'IN';
    setValue('country', defaultCountry);
    setSelectedCountry(defaultCountry);
    setAvailableStates(getStatesForCountry(defaultCountry));
  }, [setValue]);

  // Custom validation for current step (memoized)
  const isCurrentStepValid = useMemo(() => {
    const schema = getCurrentSchema();
    try {
      const currentStepData = { ...allFormValues };
      schema.validateSync(currentStepData, { abortEarly: false });
      return true;
    } catch (error) {
      console.log('Validation errors:', error.errors);
      return false;
    }
  }, [allFormValues, activeStep]);

  // Update form resolver when step changes
  useEffect(() => {
    // Don't reset form data, just update the validation schema
    // reset() would clear all form data
  }, [activeStep]);

  // Clear error when user starts typing
  useEffect(() => {
    if (error) {
      // Could clear error here if needed
    }
  }, [watch()]);

  const handleNext = async (data) => {
    const isStepValid = await trigger();
    if (isStepValid) {
      setFormData(prev => ({ ...prev, ...data }));

      if (activeStep === steps.length - 2) {
        // Last step - submit registration
        await handleRegistration({ ...formData, ...data });
      } else {
        setActiveStep(prev => prev + 1);
      }
    }
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const handleRegistration = async (finalData) => {
    try {
      const registrationData = {
        // Organization data
        org_name: finalData.org_name,
        org_type: finalData.org_type,
        org_code: finalData.org_code,
        license_number: finalData.license_number,
        address_line1: finalData.address_line1,
        address_line2: finalData.address_line2 || '',
        city: finalData.city,
        state: finalData.state,
        pincode: finalData.pincode,
        phone: finalData.phone,
        email: finalData.email,
        subscription_tier: finalData.subscription_tier,

        // User data
        title: finalData.title,
        first_name: finalData.first_name,
        middle_name: finalData.middle_name || '',
        last_name: finalData.last_name,
        gender: finalData.gender,
        role: finalData.role,
        username: finalData.username,
        user_email: finalData.email, // User email (can be same as org email)
        password: finalData.password,
        mobile_primary: finalData.mobile_primary,

        // Additional fields
        specialization: finalData.specialization || '',
        qualification: finalData.qualification || '',
        registration_number: finalData.registration_number || ''
      };

      await dispatch(registerUser(registrationData)).unwrap();

      dispatch(showSuccess('Registration successful! Welcome to Kleeoh!'));
      setActiveStep(steps.length - 1); // Move to confirmation step

      // Redirect to dashboard after a short delay
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (error) {
      dispatch(showError(error.message || 'Registration failed. Please try again.'));
    }
  };

  const renderOrganizationTypeStep = () => (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Typography variant="h6" gutterBottom>
        Choose Your Organization Type
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Select the type of medical practice you want to register
      </Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12}>
          <Controller
            name="org_type"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth error={!!errors.org_type}>
                <InputLabel>Organization Type</InputLabel>
                <Select {...field} label="Organization Type">
                  {ORGANIZATION_TYPES.map((orgType) => (
                    <MenuItem key={orgType.value} value={orgType.value}>
                      {orgType.value === 'hospital' && '🏥'}
                      {orgType.value === 'clinic' && '🏥'}
                      {orgType.value === 'dental_practice' && '🦷'}
                      {orgType.value === 'pharmacy' && '💊'}
                      {orgType.value === 'multi_specialty' && '🏢'}
                      {' '}{orgType.label}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>{errors.org_type?.message}</FormHelperText>
              </FormControl>
            )}
          />
        </Grid>
      </Grid>

      {watchedOrgType && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
            Choose Your Subscription Plan
          </Typography>

          <Grid container spacing={2}>
            {SUBSCRIPTION_PLANS.map((plan) => (
              <Grid item xs={12} sm={6} md={3} key={plan.id}>
                <Card
                  sx={{
                    cursor: 'pointer',
                    border: watchedSubscriptionTier === plan.id ? 2 : 1,
                    borderColor: watchedSubscriptionTier === plan.id ? 'primary.main' : 'divider',
                    '&:hover': {
                      boxShadow: 3
                    }
                  }}
                  onClick={() => {
                    setValue('subscription_tier', plan.id);
                    trigger('subscription_tier');
                  }}
                >
                  <CardContent>
                    <Typography variant="h6" color="primary" gutterBottom>
                      {plan.name}
                    </Typography>
                    <Typography variant="h4" color="text.primary" gutterBottom>
                      ₹{plan.price}
                      <Typography component="span" variant="body2" color="text.secondary">
                        /month
                      </Typography>
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Perfect for {plan.id === 'starter' ? 'small practices' :
                                 plan.id === 'professional' ? 'growing practices' :
                                 plan.id === 'enterprise' ? 'large organizations' : 'multi-location chains'}
                    </Typography>
                    <Box>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Limits:
                      </Typography>
                      <Typography variant="caption" display="block">
                        • Patients: {plan.limits.patients}
                      </Typography>
                      <Typography variant="caption" display="block">
                        • Users: {plan.limits.users}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {!watchedSubscriptionTier && (
            <Controller
              name="subscription_tier"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.subscription_tier} sx={{ mt: 2 }}>
                  <InputLabel>Selected Plan</InputLabel>
                  <Select {...field} label="Selected Plan">
                    {SUBSCRIPTION_PLANS.map((plan) => (
                      <MenuItem key={plan.id} value={plan.id}>
                        {plan.name} - ₹{plan.price}/month
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>{errors.subscription_tier?.message || 'Or select a plan from the cards above'}</FormHelperText>
                </FormControl>
              )}
            />
          )}
        </motion.div>
      )}
    </motion.div>
  );

  const renderOrganizationDetailsStep = () => (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Typography variant="h6" gutterBottom>
        Organization Details
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Provide details about your medical practice
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} md={8}>
          <Controller
            name="org_name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Organization Name"
                error={!!errors.org_name}
                helperText={errors.org_name?.message}
                placeholder="e.g., City Medical Center"
              />
            )}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <Controller
            name="org_code"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Organization Code"
                error={!!errors.org_code}
                helperText={errors.org_code?.message}
                placeholder="e.g., CMC001"
              />
            )}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <Controller
            name="license_number"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="License Number"
                error={!!errors.license_number}
                helperText={errors.license_number?.message}
                placeholder="Medical practice license number"
              />
            )}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Phone Number"
                error={!!errors.phone}
                helperText={errors.phone?.message}
                placeholder="+91 98765 43210"
              />
            )}
          />
        </Grid>

        <Grid item xs={12}>
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Organization Email"
                type="email"
                error={!!errors.email}
                helperText={errors.email?.message}
                placeholder="contact@citymedical.com"
              />
            )}
          />
        </Grid>

        <Grid item xs={12}>
          <Controller
            name="address_line1"
            control={control}
            render={({ field }) => (
              <AddressAutocomplete
                label="Address Line 1 *"
                placeholder="Start typing your address..."
                value={field.value || ''}
                onChange={field.onChange}
                onAddressSelect={(addressDetails) => {
                  if (addressDetails) {
                    setValue('address_line1', addressDetails.address_line1 || addressDetails.formatted_address);
                    setValue('address_line2', addressDetails.address_line2 || '');
                    setValue('city', addressDetails.city || '');
                    setValue('state', addressDetails.state || '');
                    setValue('country', addressDetails.country_code || 'IN');
                    setValue('pincode', addressDetails.pincode || '');

                    // Trigger validation
                    trigger(['address_line1', 'city', 'state', 'country', 'pincode']);
                  }
                }}
                countryCode={selectedCountry}
                error={!!errors.address_line1}
                helperText={errors.address_line1?.message || 'Type to search or use current location'}
                required
                showCurrentLocation
              />
            )}
          />
        </Grid>

        <Grid item xs={12}>
          <Controller
            name="address_line2"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Address Line 2 (Optional)"
                placeholder="Landmark, building name"
              />
            )}
          />
        </Grid>

        <Grid item xs={12} md={3}>
          <Controller
            name="country"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth error={!!errors.country}>
                <InputLabel>Country *</InputLabel>
                <Select {...field} label="Country *">
                  {COUNTRIES.map((country) => (
                    <MenuItem key={country.code} value={country.code}>
                      {country.name}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>{errors.country?.message}</FormHelperText>
              </FormControl>
            )}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <Controller
            name="state"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth error={!!errors.state}>
                <InputLabel>State/Province *</InputLabel>
                <Select {...field} label="State/Province *" disabled={!availableStates.length}>
                  {availableStates.map((state) => (
                    <MenuItem key={state} value={state}>
                      {state}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  {errors.state?.message || (!availableStates.length ? 'Select a country first' : '')}
                </FormHelperText>
              </FormControl>
            )}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <Controller
            name="city"
            control={control}
            render={({ field }) => (
              availableCities.length > 0 ? (
                <FormControl fullWidth error={!!errors.city}>
                  <InputLabel>City *</InputLabel>
                  <Select {...field} label="City *">
                    {availableCities.map((city) => (
                      <MenuItem key={city} value={city}>
                        {city}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>{errors.city?.message}</FormHelperText>
                </FormControl>
              ) : (
                <TextField
                  {...field}
                  fullWidth
                  label="City *"
                  error={!!errors.city}
                  helperText={errors.city?.message || 'Enter your city name'}
                  placeholder="Enter city name"
                />
              )
            )}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <Controller
            name="pincode"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label={selectedCountry === 'IN' ? 'Pincode *' : 'Postal Code *'}
                error={!!errors.pincode}
                helperText={errors.pincode?.message}
                placeholder={selectedCountry === 'IN' ? '400001' : 'Enter postal code'}
              />
            )}
          />
        </Grid>
      </Grid>
    </motion.div>
  );

  const renderUserDetailsStep = () => (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Typography variant="h6" gutterBottom>
        Administrator Details
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Create the main administrator account for your organization
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} md={2}>
          <Controller
            name="title"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth error={!!errors.title}>
                <InputLabel>Title</InputLabel>
                <Select {...field} label="Title">
                  {USER_TITLES.map((title) => (
                    <MenuItem key={title} value={title}>
                      {title}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>{errors.title?.message}</FormHelperText>
              </FormControl>
            )}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <Controller
            name="first_name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="First Name"
                error={!!errors.first_name}
                helperText={errors.first_name?.message}
              />
            )}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <Controller
            name="middle_name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Middle Name (Optional)"
              />
            )}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <Controller
            name="last_name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Last Name"
                error={!!errors.last_name}
                helperText={errors.last_name?.message}
              />
            )}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <Controller
            name="gender"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth error={!!errors.gender}>
                <InputLabel>Gender</InputLabel>
                <Select {...field} label="Gender">
                  {GENDERS.map((gender) => (
                    <MenuItem key={gender} value={gender}>
                      {gender}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>{errors.gender?.message}</FormHelperText>
              </FormControl>
            )}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <Controller
            name="role"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth error={!!errors.role}>
                <InputLabel>Role</InputLabel>
                <Select {...field} label="Role">
                  <MenuItem value={USER_ROLES.ADMIN}>Administrator</MenuItem>
                  <MenuItem value={USER_ROLES.DOCTOR}>Doctor</MenuItem>
                  <MenuItem value={USER_ROLES.DENTIST}>Dentist</MenuItem>
                  <MenuItem value={USER_ROLES.PHARMACIST}>Pharmacist</MenuItem>
                </Select>
                <FormHelperText>{errors.role?.message}</FormHelperText>
              </FormControl>
            )}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <Controller
            name="username"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Username"
                error={!!errors.username}
                helperText={errors.username?.message}
                placeholder="Choose a unique username"
              />
            )}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <Controller
            name="mobile_primary"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Mobile Number"
                error={!!errors.mobile_primary}
                helperText={errors.mobile_primary?.message}
                placeholder="+91 98765 43210"
              />
            )}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Password"
                type={showPassword ? 'text' : 'password'}
                error={!!errors.password}
                helperText={errors.password?.message}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />
            )}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <Controller
            name="confirm_password"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Confirm Password"
                type={showConfirmPassword ? 'text' : 'password'}
                error={!!errors.confirm_password}
                helperText={errors.confirm_password?.message}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        edge="end"
                      >
                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />
            )}
          />
        </Grid>

        <Grid item xs={12}>
          <Controller
            name="terms_accepted"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={
                  <Checkbox
                    {...field}
                    checked={field.value || false}
                    color="primary"
                  />
                }
                label={
                  <Typography variant="body2">
                    I agree to the{' '}
                    <Link component={RouterLink} to="/terms" target="_blank">
                      Terms and Conditions
                    </Link>{' '}
                    and{' '}
                    <Link component={RouterLink} to="/privacy" target="_blank">
                      Privacy Policy
                    </Link>
                  </Typography>
                }
              />
            )}
          />
          {errors.terms_accepted && (
            <FormHelperText error>{errors.terms_accepted.message}</FormHelperText>
          )}
        </Grid>
      </Grid>
    </motion.div>
  );

  const renderConfirmationStep = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Box textAlign="center">
        <CheckCircle sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
        <Typography variant="h4" gutterBottom>
          Registration Successful!
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Welcome to Kleeoh! Your account has been created successfully.
        </Typography>
        <Typography variant="body2" color="text.secondary">
          You will be redirected to your dashboard shortly...
        </Typography>
      </Box>
    </motion.div>
  );

  const renderStepContent = () => {
    switch (activeStep) {
      case 0: return renderOrganizationTypeStep();
      case 1: return renderOrganizationDetailsStep();
      case 2: return renderUserDetailsStep();
      case 3: return renderConfirmationStep();
      default: return null;
    }
  };

  return (
    <>
      <Helmet>
        <title>Register - Kleeoh Enterprise Medical Platform</title>
        <meta name="description" content="Register your medical practice with Kleeoh. Get started with our enterprise-grade medical platform for hospitals, clinics, dental practices, and pharmacies." />
      </Helmet>

      <Box className="auth-container">
        <Container maxWidth="md">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Paper className="auth-card" sx={{ maxWidth: '100%', width: '100%' }}>
              <Box className="auth-logo">
                <Typography variant="h3" component="h1" color="primary" gutterBottom>
                  🏥 Kleeoh
                </Typography>
                <Typography variant="h5" className="auth-title">
                  Create Your Account
                </Typography>
                <Typography variant="body1" className="auth-subtitle">
                  Join thousands of healthcare professionals
                </Typography>
              </Box>

              {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {error}
                </Alert>
              )}

              <Stepper activeStep={activeStep} orientation="vertical">
                {steps.map((label, index) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                    <StepContent>
                      <Box sx={{ py: 2 }}>
                        {index === activeStep && (
                          <form onSubmit={handleSubmit(handleNext)}>
                            {renderStepContent()}

                            {activeStep < steps.length - 1 && (
                              <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                                <Button
                                  disabled={activeStep === 0}
                                  onClick={handleBack}
                                  variant="outlined"
                                >
                                  Back
                                </Button>
                                <Button
                                  type="submit"
                                  variant="contained"
                                  disabled={loading || !isCurrentStepValid}
                                  sx={{
                                    ml: 1,
                                    backgroundColor: isCurrentStepValid ? 'primary.main' : 'grey.400',
                                    '&:hover': {
                                      backgroundColor: isCurrentStepValid ? 'primary.dark' : 'grey.400'
                                    }
                                  }}
                                >
                                  {activeStep === steps.length - 2 ? 'Register' : 'Next'}
                                </Button>
                              </Box>
                            )}
                          </form>
                        )}
                      </Box>
                    </StepContent>
                  </Step>
                ))}
              </Stepper>

              <Divider sx={{ my: 3 }} />

              <Box textAlign="center">
                <Typography variant="body2" color="text.secondary">
                  Already have an account?{' '}
                  <Link component={RouterLink} to="/login" color="primary">
                    Sign in here
                  </Link>
                </Typography>
              </Box>
            </Paper>
          </motion.div>
        </Container>
      </Box>
    </>
  );
};

export default RegisterPage;