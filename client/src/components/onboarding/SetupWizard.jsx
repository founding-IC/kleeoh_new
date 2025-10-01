import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Box,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Button,
  Typography,
  TextField,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Alert,
  LinearProgress,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Paper,
  Autocomplete,
  Checkbox,
  Tooltip
} from '@mui/material';
import {
  Business as OrganizationIcon,
  People as UsersIcon,
  MedicalServices as ServicesIcon,
  Payment as BillingIcon,
  Notifications as NotificationsIcon,
  CheckCircle as CompleteIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Upload as UploadIcon,
  Schedule as ScheduleIcon,
  LocalHospital as HospitalIcon,
  PersonAdd as PersonAddIcon,
  Email as EmailIcon,
  Sms as SmsIcon,
  CloudUpload as CloudIcon,
  Security as SecurityIcon,
  Extension as IntegrationIcon,
  Celebration as CelebrationIcon,
  TrendingUp as GrowthIcon,
  AutoAwesome as MagicIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const SetupWizard = ({
  open = false,
  onClose,
  onComplete,
  onSkip,
  startStep = 0,
  allowSkip = true,
  allowDismiss = true,
  showProgress = true
}) => {
  const [activeStep, setActiveStep] = useState(startStep);
  const [completed, setCompleted] = useState({});
  const [setupData, setSetupData] = useState({
    organization: {
      name: '',
      type: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      phone: '',
      email: '',
      website: '',
      logo: null,
      description: '',
      specialties: []
    },
    users: [],
    departments: [],
    services: [],
    billing: {
      paymentMethods: [],
      taxSettings: {
        enableGST: false,
        gstNumber: '',
        cgstRate: 0,
        sgstRate: 0,
        igstRate: 0
      },
      currency: 'INR',
      discountSettings: {
        enableDiscount: false,
        maxDiscountPercent: 0
      }
    },
    notifications: {
      email: {
        enabled: false,
        appointments: false,
        billing: false,
        reminders: false
      },
      sms: {
        enabled: false,
        appointments: false,
        billing: false,
        reminders: false
      }
    },
    integrations: {}
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPreview, setShowPreview] = useState(false);

  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);
  const dispatch = useDispatch();

  const steps = [
    {
      label: 'Organization Profile',
      description: 'Set up your practice information',
      icon: <OrganizationIcon />,
      required: true,
      estimatedTime: '3 minutes'
    },
    {
      label: 'Team Members',
      description: 'Add doctors and staff',
      icon: <UsersIcon />,
      required: true,
      estimatedTime: '5 minutes'
    },
    {
      label: 'Departments & Services',
      description: 'Configure your practice offerings',
      icon: <ServicesIcon />,
      required: true,
      estimatedTime: '7 minutes'
    },
    {
      label: 'Billing & Payments',
      description: 'Set up fees and payment methods',
      icon: <BillingIcon />,
      required: false,
      estimatedTime: '5 minutes'
    },
    {
      label: 'Notifications & Integration',
      description: 'Configure communications and integrations',
      icon: <NotificationsIcon />,
      required: false,
      estimatedTime: '5 minutes'
    }
  ];

  useEffect(() => {
    initializeSetupData();
  }, [organization]);

  const initializeSetupData = () => {
    setSetupData({
      organization: {
        name: organization?.org_name || '',
        type: organization?.org_type || 'clinic',
        address: organization?.address_line1 || '',
        city: organization?.city || '',
        state: organization?.state || '',
        pincode: organization?.pincode || '',
        phone: organization?.phone || '',
        email: organization?.email || '',
        website: organization?.website || '',
        timezone: organization?.timezone || 'Asia/Kolkata',
        workingHours: organization?.working_hours || {
          monday: { start: '09:00', end: '18:00', closed: false },
          tuesday: { start: '09:00', end: '18:00', closed: false },
          wednesday: { start: '09:00', end: '18:00', closed: false },
          thursday: { start: '09:00', end: '18:00', closed: false },
          friday: { start: '09:00', end: '18:00', closed: false },
          saturday: { start: '09:00', end: '14:00', closed: false },
          sunday: { start: '09:00', end: '14:00', closed: true }
        }
      },
      users: [],
      departments: [
        { id: 1, name: 'General Medicine', head: '', active: true },
        { id: 2, name: 'Emergency', head: '', active: true }
      ],
      services: [],
      billing: {
        currency: 'INR',
        taxEnabled: true,
        cgstRate: 9,
        sgstRate: 9,
        paymentMethods: ['cash', 'card', 'upi'],
        creditDays: 0
      },
      notifications: {
        emailEnabled: true,
        smsEnabled: true,
        appointmentReminders: true,
        paymentReminders: true,
        marketingEmails: false
      },
      integrations: {
        googleCalendar: false,
        whatsapp: false,
        emailProvider: 'system'
      }
    });
  };

  const handleNext = async () => {
    if (validateStep(activeStep)) {
      setCompleted({ ...completed, [activeStep]: true });

      if (activeStep === steps.length - 1) {
        await handleComplete();
      } else {
        setActiveStep(activeStep + 1);
      }
    }
  };

  const handleBack = () => {
    setActiveStep(activeStep - 1);
  };

  const handleSkip = () => {
    if (allowSkip && !steps[activeStep].required) {
      setActiveStep(activeStep + 1);
    }
  };

  const validateStep = (step) => {
    const newErrors = {};

    switch (step) {
      case 0: // Organization Profile
        if (!setupData.organization.name) newErrors.orgName = 'Organization name is required';
        if (!setupData.organization.phone) newErrors.orgPhone = 'Phone number is required';
        if (!setupData.organization.address) newErrors.orgAddress = 'Address is required';
        break;

      case 1: // Team Members
        if (!setupData.users || setupData.users.length === 0) newErrors.users = 'At least one team member is required';
        break;

      case 2: // Departments & Services
        if (!setupData.departments || setupData.departments.filter(d => d.active).length === 0) {
          newErrors.departments = 'At least one department must be active';
        }
        break;

      case 3: // Billing & Payments
        if (setupData.billing?.taxEnabled && (!setupData.billing?.cgstRate || !setupData.billing?.sgstRate)) {
          newErrors.taxRates = 'Tax rates are required when tax is enabled';
        }
        break;

      default:
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      // Save setup data to backend
      await saveSetupData();

      // Mark onboarding as complete
      localStorage.setItem('kleeoh_onboarding_complete', 'true');

      if (onComplete) {
        onComplete(setupData);
      }
    } catch (error) {
      console.error('Setup completion failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveSetupData = async () => {
    // In a real app, this would make API calls to save the data
    return new Promise((resolve) => {
      setTimeout(() => {
        localStorage.setItem('kleeoh_setup_data', JSON.stringify(setupData));
        resolve();
      }, 2000);
    });
  };

  const addTeamMember = () => {
    const newUser = {
      id: Date.now(),
      title: 'Dr.',
      firstName: '',
      lastName: '',
      email: '',
      mobile: '',
      role: 'doctor',
      department: '',
      specialization: '',
      consultationFee: 500
    };

    setSetupData({
      ...setupData,
      users: [...setupData.users, newUser]
    });
  };

  const updateTeamMember = (id, field, value) => {
    setSetupData({
      ...setupData,
      users: (setupData.users || []).map(user =>
        user.id === id ? { ...user, [field]: value } : user
      )
    });
  };

  const removeTeamMember = (id) => {
    setSetupData({
      ...setupData,
      users: (setupData.users || []).filter(user => user.id !== id)
    });
  };

  const addService = () => {
    const newService = {
      id: Date.now(),
      name: '',
      department: '',
      duration: 30,
      fee: 500,
      description: ''
    };

    setSetupData({
      ...setupData,
      services: [...setupData.services, newService]
    });
  };

  const updateService = (id, field, value) => {
    setSetupData({
      ...setupData,
      services: (setupData.services || []).map(service =>
        service.id === id ? { ...service, [field]: value } : service
      )
    });
  };

  const removeService = (id) => {
    setSetupData({
      ...setupData,
      services: (setupData.services || []).filter(service => service.id !== id)
    });
  };

  const renderOrganizationStep = () => (
    <Box>
      <Alert severity="info" sx={{ mb: 3 }}>
        Let's start by setting up your organization profile. This information will appear on bills, reports, and patient communications.
      </Alert>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Organization Name"
            value={setupData.organization.name || ''}
            onChange={(e) => setSetupData({
              ...setupData,
              organization: { ...setupData.organization, name: e.target.value }
            })}
            error={!!errors.orgName}
            helperText={errors.orgName}
            required
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel>Organization Type</InputLabel>
            <Select
              value={setupData.organization.type || ''}
              onChange={(e) => setSetupData({
                ...setupData,
                organization: { ...setupData.organization, type: e.target.value }
              })}
              label="Organization Type"
            >
              <MenuItem value="clinic">Clinic</MenuItem>
              <MenuItem value="hospital">Hospital</MenuItem>
              <MenuItem value="dental_practice">Dental Practice</MenuItem>
              <MenuItem value="pharmacy">Pharmacy</MenuItem>
              <MenuItem value="multi_specialty">Multi-Specialty</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Address"
            value={setupData.organization.address || ''}
            onChange={(e) => setSetupData({
              ...setupData,
              organization: { ...setupData.organization, address: e.target.value }
            })}
            error={!!errors.orgAddress}
            helperText={errors.orgAddress}
            required
            multiline
            rows={2}
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            label="City"
            value={setupData.organization.city || ''}
            onChange={(e) => setSetupData({
              ...setupData,
              organization: { ...setupData.organization, city: e.target.value }
            })}
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            label="State"
            value={setupData.organization.state || ''}
            onChange={(e) => setSetupData({
              ...setupData,
              organization: { ...setupData.organization, state: e.target.value }
            })}
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            label="Pincode"
            value={setupData.organization.pincode || ''}
            onChange={(e) => setSetupData({
              ...setupData,
              organization: { ...setupData.organization, pincode: e.target.value }
            })}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Phone Number"
            value={setupData.organization.phone || ''}
            onChange={(e) => setSetupData({
              ...setupData,
              organization: { ...setupData.organization, phone: e.target.value }
            })}
            error={!!errors.orgPhone}
            helperText={errors.orgPhone}
            required
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Email"
            type="email"
            value={setupData.organization.email || ''}
            onChange={(e) => setSetupData({
              ...setupData,
              organization: { ...setupData.organization, email: e.target.value }
            })}
          />
        </Grid>

        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            Working Hours
          </Typography>
          <Grid container spacing={2}>
            {Object.entries(setupData.organization.workingHours || {}).map(([day, hours]) => (
              <Grid item xs={12} md={6} key={day}>
                <Card variant="outlined">
                  <CardContent sx={{ p: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Typography variant="subtitle1" sx={{ textTransform: 'capitalize' }}>
                        {day}
                      </Typography>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={!hours.closed}
                            onChange={(e) => {
                              const newHours = {
                                ...(setupData.organization.workingHours || {}),
                                [day]: { ...hours, closed: !e.target.checked }
                              };
                              setSetupData({
                                ...setupData,
                                organization: { ...setupData.organization, workingHours: newHours }
                              });
                            }}
                          />
                        }
                        label={hours.closed ? 'Closed' : 'Open'}
                      />
                    </Box>

                    {!hours.closed && (
                      <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                        <TextField
                          type="time"
                          label="Start"
                          value={hours.start || ''}
                          onChange={(e) => {
                            const newHours = {
                              ...(setupData.organization.workingHours || {}),
                              [day]: { ...hours, start: e.target.value }
                            };
                            setSetupData({
                              ...setupData,
                              organization: { ...setupData.organization, workingHours: newHours }
                            });
                          }}
                          size="small"
                          InputLabelProps={{ shrink: true }}
                        />
                        <TextField
                          type="time"
                          label="End"
                          value={hours.end || ''}
                          onChange={(e) => {
                            const newHours = {
                              ...(setupData.organization.workingHours || {}),
                              [day]: { ...hours, end: e.target.value }
                            };
                            setSetupData({
                              ...setupData,
                              organization: { ...setupData.organization, workingHours: newHours }
                            });
                          }}
                          size="small"
                          InputLabelProps={{ shrink: true }}
                        />
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );

  const renderTeamMembersStep = () => (
    <Box>
      <Alert severity="info" sx={{ mb: 3 }}>
        Add your team members - doctors, nurses, and staff. You can add more later from the user management section.
      </Alert>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">Team Members ({setupData.users.length})</Typography>
        <Button
          variant="contained"
          startIcon={<PersonAddIcon />}
          onClick={addTeamMember}
        >
          Add Team Member
        </Button>
      </Box>

      {errors.users && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errors.users}
        </Alert>
      )}

      <Grid container spacing={2}>
        {setupData.users.map((user) => (
          <Grid item xs={12} key={user.id}>
            <Card variant="outlined">
              <CardContent>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} md={2}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Title</InputLabel>
                      <Select
                        value={user.title || ''}
                        onChange={(e) => updateTeamMember(user.id, 'title', e.target.value)}
                        label="Title"
                      >
                        <MenuItem value="Dr.">Dr.</MenuItem>
                        <MenuItem value="Mr.">Mr.</MenuItem>
                        <MenuItem value="Mrs.">Mrs.</MenuItem>
                        <MenuItem value="Miss">Miss</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      size="small"
                      label="First Name"
                      value={user.firstName || ''}
                      onChange={(e) => updateTeamMember(user.id, 'firstName', e.target.value)}
                      required
                    />
                  </Grid>

                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Last Name"
                      value={user.lastName || ''}
                      onChange={(e) => updateTeamMember(user.id, 'lastName', e.target.value)}
                      required
                    />
                  </Grid>

                  <Grid item xs={12} md={3}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Role</InputLabel>
                      <Select
                        value={user.role || ''}
                        onChange={(e) => updateTeamMember(user.id, 'role', e.target.value)}
                        label="Role"
                      >
                        <MenuItem value="doctor">Doctor</MenuItem>
                        <MenuItem value="nurse">Nurse</MenuItem>
                        <MenuItem value="receptionist">Receptionist</MenuItem>
                        <MenuItem value="admin">Admin</MenuItem>
                        <MenuItem value="pharmacist">Pharmacist</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} md={1}>
                    <IconButton
                      color="error"
                      onClick={() => removeTeamMember(user.id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Email"
                      type="email"
                      value={user.email || ''}
                      onChange={(e) => updateTeamMember(user.id, 'email', e.target.value)}
                    />
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Mobile"
                      value={user.mobile || ''}
                      onChange={(e) => updateTeamMember(user.id, 'mobile', e.target.value)}
                    />
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Specialization"
                      value={user.specialization || ''}
                      onChange={(e) => updateTeamMember(user.id, 'specialization', e.target.value)}
                      placeholder="e.g., Cardiology, General Medicine"
                    />
                  </Grid>

                  {user.role === 'doctor' && (
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Consultation Fee (₹)"
                        type="number"
                        value={user.consultationFee || ''}
                        onChange={(e) => updateTeamMember(user.id, 'consultationFee', parseInt(e.target.value))}
                      />
                    </Grid>
                  )}
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {setupData.users.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="body1" color="textSecondary">
            No team members added yet. Click "Add Team Member" to get started.
          </Typography>
        </Box>
      )}
    </Box>
  );

  const renderDepartmentsStep = () => (
    <Box>
      <Alert severity="info" sx={{ mb: 3 }}>
        Configure your departments and services. This helps organize appointments and billing.
      </Alert>

      <Typography variant="h6" gutterBottom>
        Departments
      </Typography>

      <Grid container spacing={2} sx={{ mb: 4 }}>
        {setupData.departments.map((dept) => (
          <Grid item xs={12} md={6} key={dept.id}>
            <Card variant="outlined">
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="subtitle1">{dept.name}</Typography>
                    <Typography variant="body2" color="textSecondary">
                      Head: {dept.head || 'Not assigned'}
                    </Typography>
                  </Box>
                  <Switch
                    checked={dept.active}
                    onChange={(e) => {
                      setSetupData({
                        ...setupData,
                        departments: setupData.departments.map(d =>
                          d.id === dept.id ? { ...d, active: e.target.checked } : d
                        )
                      });
                    }}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {errors.departments && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errors.departments}
        </Alert>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">Services ({setupData.services.length})</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={addService}
        >
          Add Service
        </Button>
      </Box>

      <Grid container spacing={2}>
        {setupData.services.map((service) => (
          <Grid item xs={12} key={service.id}>
            <Card variant="outlined">
              <CardContent>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Service Name"
                      value={service.name || ''}
                      onChange={(e) => updateService(service.id, 'name', e.target.value)}
                      placeholder="e.g., General Consultation"
                    />
                  </Grid>

                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Duration (min)"
                      type="number"
                      value={service.duration || ''}
                      onChange={(e) => updateService(service.id, 'duration', parseInt(e.target.value))}
                    />
                  </Grid>

                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Fee (₹)"
                      type="number"
                      value={service.fee || ''}
                      onChange={(e) => updateService(service.id, 'fee', parseInt(e.target.value))}
                    />
                  </Grid>

                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Description"
                      value={service.description || ''}
                      onChange={(e) => updateService(service.id, 'description', e.target.value)}
                      placeholder="Brief description"
                    />
                  </Grid>

                  <Grid item xs={12} md={1}>
                    <IconButton
                      color="error"
                      onClick={() => removeService(service.id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {setupData.services.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="body1" color="textSecondary">
            No services added yet. Click "Add Service" to define your practice offerings.
          </Typography>
        </Box>
      )}
    </Box>
  );

  const renderBillingStep = () => (
    <Box>
      <Alert severity="info" sx={{ mb: 3 }}>
        Configure your billing preferences and payment methods. You can modify these later in settings.
      </Alert>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel>Currency</InputLabel>
            <Select
              value={setupData.billing.currency || ''}
              onChange={(e) => setSetupData({
                ...setupData,
                billing: { ...setupData.billing, currency: e.target.value }
              })}
              label="Currency"
            >
              <MenuItem value="INR">Indian Rupee (₹)</MenuItem>
              <MenuItem value="USD">US Dollar ($)</MenuItem>
              <MenuItem value="EUR">Euro (€)</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            type="number"
            label="Credit Days"
            value={setupData.billing.creditDays || ''}
            onChange={(e) => setSetupData({
              ...setupData,
              billing: { ...setupData.billing, creditDays: parseInt(e.target.value) }
            })}
            helperText="Number of days patients have to pay bills"
          />
        </Grid>

        <Grid item xs={12}>
          <FormControlLabel
            control={
              <Switch
                checked={setupData.billing.taxEnabled}
                onChange={(e) => setSetupData({
                  ...setupData,
                  billing: { ...setupData.billing, taxEnabled: e.target.checked }
                })}
              />
            }
            label="Enable Tax Calculation"
          />
        </Grid>

        {setupData.billing.taxEnabled && (
          <>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="CGST Rate (%)"
                value={setupData.billing.cgstRate || ''}
                onChange={(e) => setSetupData({
                  ...setupData,
                  billing: { ...setupData.billing, cgstRate: parseFloat(e.target.value) }
                })}
                error={!!errors.taxRates}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="SGST Rate (%)"
                value={setupData.billing.sgstRate || ''}
                onChange={(e) => setSetupData({
                  ...setupData,
                  billing: { ...setupData.billing, sgstRate: parseFloat(e.target.value) }
                })}
                error={!!errors.taxRates}
                helperText={errors.taxRates}
              />
            </Grid>
          </>
        )}

        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Payment Methods
          </Typography>
          <Grid container spacing={2}>
            {[
              { value: 'cash', label: 'Cash' },
              { value: 'card', label: 'Card' },
              { value: 'upi', label: 'UPI' },
              { value: 'netbanking', label: 'Net Banking' },
              { value: 'cheque', label: 'Cheque' }
            ].map((method) => (
              <Grid item xs={6} md={4} key={method.value}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={setupData.billing.paymentMethods.includes(method.value)}
                      onChange={(e) => {
                        const methods = e.target.checked
                          ? [...setupData.billing.paymentMethods, method.value]
                          : setupData.billing.paymentMethods.filter(m => m !== method.value);

                        setSetupData({
                          ...setupData,
                          billing: { ...setupData.billing, paymentMethods: methods }
                        });
                      }}
                    />
                  }
                  label={method.label}
                />
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );

  const renderNotificationsStep = () => (
    <Box>
      <Alert severity="info" sx={{ mb: 3 }}>
        Configure how you'd like to communicate with patients and manage integrations.
      </Alert>

      <Typography variant="h6" gutterBottom>
        Communication Preferences
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card variant="outlined">
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <EmailIcon sx={{ mr: 1 }} />
                <Typography variant="subtitle1">Email Notifications</Typography>
              </Box>

              <FormControlLabel
                control={
                  <Switch
                    checked={setupData.notifications.emailEnabled}
                    onChange={(e) => setSetupData({
                      ...setupData,
                      notifications: { ...setupData.notifications, emailEnabled: e.target.checked }
                    })}
                  />
                }
                label="Enable email notifications"
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={setupData.notifications.appointmentReminders}
                    onChange={(e) => setSetupData({
                      ...setupData,
                      notifications: { ...setupData.notifications, appointmentReminders: e.target.checked }
                    })}
                  />
                }
                label="Appointment reminders"
                sx={{ display: 'block' }}
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={setupData.notifications.paymentReminders}
                    onChange={(e) => setSetupData({
                      ...setupData,
                      notifications: { ...setupData.notifications, paymentReminders: e.target.checked }
                    })}
                  />
                }
                label="Payment reminders"
                sx={{ display: 'block' }}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card variant="outlined">
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <SmsIcon sx={{ mr: 1 }} />
                <Typography variant="subtitle1">SMS Notifications</Typography>
              </Box>

              <FormControlLabel
                control={
                  <Switch
                    checked={setupData.notifications.smsEnabled}
                    onChange={(e) => setSetupData({
                      ...setupData,
                      notifications: { ...setupData.notifications, smsEnabled: e.target.checked }
                    })}
                  />
                }
                label="Enable SMS notifications"
              />

              <Alert severity="info" sx={{ mt: 2 }}>
                SMS charges: ₹0.50 per message. You can top up your SMS balance from billing settings.
              </Alert>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
            Integrations
          </Typography>

          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent sx={{ textAlign: 'center' }}>
                  <Avatar sx={{ bgcolor: 'primary.main', mx: 'auto', mb: 1 }}>
                    <ScheduleIcon />
                  </Avatar>
                  <Typography variant="subtitle1" gutterBottom>
                    Google Calendar
                  </Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                    Sync appointments with Google Calendar
                  </Typography>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={setupData.integrations.googleCalendar}
                        onChange={(e) => setSetupData({
                          ...setupData,
                          integrations: { ...setupData.integrations, googleCalendar: e.target.checked }
                        })}
                      />
                    }
                    label="Enable"
                  />
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent sx={{ textAlign: 'center' }}>
                  <Avatar sx={{ bgcolor: 'success.main', mx: 'auto', mb: 1 }}>
                    <SmsIcon />
                  </Avatar>
                  <Typography variant="subtitle1" gutterBottom>
                    WhatsApp Business
                  </Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                    Send appointment reminders via WhatsApp
                  </Typography>
                  <Chip
                    label="Coming Soon"
                    size="small"
                    variant="outlined"
                    color="primary"
                  />
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent sx={{ textAlign: 'center' }}>
                  <Avatar sx={{ bgcolor: 'info.main', mx: 'auto', mb: 1 }}>
                    <IntegrationIcon />
                  </Avatar>
                  <Typography variant="subtitle1" gutterBottom>
                    Custom Integrations
                  </Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                    Connect with your existing systems
                  </Typography>
                  <Chip
                    label={featureFlags?.API_ACCESS_ENABLED ? 'Available' : 'Enterprise'}
                    size="small"
                    variant="outlined"
                    color={featureFlags?.API_ACCESS_ENABLED ? 'success' : 'warning'}
                  />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );

  const renderProgressIndicator = () => (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="body2" color="textSecondary">
          Setup Progress
        </Typography>
        <Typography variant="body2" color="textSecondary">
          {Object.keys(completed).length} of {steps.length} completed
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={(Object.keys(completed).length / steps.length) * 100}
        sx={{ height: 8, borderRadius: 4 }}
      />
    </Box>
  );

  const renderStepActions = () => (
    <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
      <Button
        disabled={activeStep === 0}
        onClick={handleBack}
        variant="outlined"
      >
        Back
      </Button>

      <Box sx={{ display: 'flex', gap: 1 }}>
        {allowSkip && !steps[activeStep].required && (
          <Button onClick={handleSkip} color="secondary">
            Skip
          </Button>
        )}

        <Button
          onClick={handleNext}
          variant="contained"
          disabled={loading}
        >
          {loading ? (
            <CircularProgress size={20} />
          ) : activeStep === steps.length - 1 ? (
            'Complete Setup'
          ) : (
            'Next'
          )}
        </Button>
      </Box>
    </Box>
  );

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return renderOrganizationStep();
      case 1:
        return renderTeamMembersStep();
      case 2:
        return renderDepartmentsStep();
      case 3:
        return renderBillingStep();
      case 4:
        return renderNotificationsStep();
      default:
        return 'Unknown step';
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      disableEscapeKeyDown
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: 'primary.main' }}>
            <MagicIcon />
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6">Practice Setup Wizard</Typography>
            <Typography variant="body2" color="textSecondary">
              Let's get your practice configured in a few simple steps
            </Typography>
          </Box>

          {/* Enterprise Close Actions */}
          {allowDismiss && (
            <Box sx={{ display: 'flex', gap: 1 }}>
              {allowSkip && (
                <Tooltip title="Skip setup and use defaults">
                  <Button
                    size="small"
                    onClick={() => onSkip && onSkip('user_skip')}
                    color="secondary"
                  >
                    Skip Setup
                  </Button>
                </Tooltip>
              )}
              <Tooltip title="Close setup wizard">
                <IconButton
                  onClick={() => onClose && onClose('dismiss')}
                  size="small"
                  sx={{ ml: 1 }}
                >
                  <CloseIcon />
                </IconButton>
              </Tooltip>
            </Box>
          )}
        </Box>
      </DialogTitle>

      <DialogContent>
        {renderProgressIndicator()}

        <Stepper activeStep={activeStep} orientation="vertical">
          {steps.map((step, index) => (
            <Step key={step.label} completed={completed[index]}>
              <StepLabel
                optional={
                  !step.required && (
                    <Typography variant="caption">Optional</Typography>
                  )
                }
                StepIconComponent={({ active, completed }) => (
                  <Avatar
                    sx={{
                      bgcolor: completed ? 'success.main' : active ? 'primary.main' : 'grey.300',
                      width: 32,
                      height: 32
                    }}
                  >
                    {completed ? <CompleteIcon /> : step.icon}
                  </Avatar>
                )}
              >
                <Box>
                  <Typography variant="subtitle1">{step.label}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {step.description} • Est. time: {step.estimatedTime}
                  </Typography>
                </Box>
              </StepLabel>
              <StepContent>
                <Box sx={{ py: 2 }}>
                  {getStepContent(index)}
                  {renderStepActions()}
                </Box>
              </StepContent>
            </Step>
          ))}
        </Stepper>

        {activeStep === steps.length && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Avatar sx={{ bgcolor: 'success.main', mx: 'auto', mb: 2, width: 64, height: 64 }}>
              <CelebrationIcon sx={{ fontSize: 32 }} />
            </Avatar>
            <Typography variant="h5" gutterBottom>
              Setup Complete! 🎉
            </Typography>
            <Typography variant="body1" color="textSecondary" sx={{ mb: 3 }}>
              Your practice is now configured and ready to use. You can always update these settings later.
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={() => {
                onComplete && onComplete(setupData);
                onClose && onClose('complete');
              }}
              startIcon={<GrowthIcon />}
            >
              Start Using Kleeoh
            </Button>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default SetupWizard;