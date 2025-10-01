/**
 * General Settings Page for Kleeoh Enterprise Medical Platform
 * Enterprise-grade settings management with site/location management and user roles
 */

import React, { useState, useEffect } from 'react';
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
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  IconButton,
  Tab,
  Tabs,
  Paper,
  Switch,
  FormControlLabel,
  Divider,
  Avatar,
  Badge,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Checkbox
} from '@mui/material';
import {
  Settings as SettingsIcon,
  Business as BusinessIcon,
  LocationOn as LocationIcon,
  People as UsersIcon,
  Security as SecurityIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  PersonAdd as PersonAddIcon,
  AdminPanelSettings as AdminIcon,
  SupervisorAccount as SupervisorIcon,
  MedicalServices as DoctorIcon,
  LocalHospital as HospitalIcon,
  LocalPharmacy as PharmacyIcon,
  Receipt as BillingIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Visibility as ViewIcon,
  Key as KeyIcon,
  Shield as ShieldIcon,
  Flag as FlagIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const GeneralSettingsPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  // State Management
  const [currentTab, setCurrentTab] = useState(0);
  const [settings, setSettings] = useState({
    // Organization Settings
    orgName: organization?.org_name || 'Kleeoh Medical Center',
    orgType: organization?.org_type || 'clinic',
    address: organization?.address_line1 || '',
    city: organization?.city || '',
    state: organization?.state || '',
    country: organization?.country || 'India',
    pincode: organization?.pincode || '',
    phone: organization?.phone || '',
    email: organization?.email || '',
    website: organization?.website || '',

    // Branding
    logoUrl: organization?.logo_url || '',
    primaryColor: organization?.primary_color || '#1976d2',
    secondaryColor: organization?.secondary_color || '#dc004e',

    // System Settings
    timezone: organization?.timezone || 'Asia/Kolkata',
    workingHours: organization?.working_hours || {
      monday: { start: '09:00', end: '18:00' },
      tuesday: { start: '09:00', end: '18:00' },
      wednesday: { start: '09:00', end: '18:00' },
      thursday: { start: '09:00', end: '18:00' },
      friday: { start: '09:00', end: '18:00' },
      saturday: { start: '09:00', end: '13:00' },
      sunday: { start: 'closed', end: 'closed' }
    },
    languagesSupported: organization?.languages_supported || ['en', 'hi']
  });

  // Sites/Locations Management
  const [sites, setSites] = useState([
    {
      id: 1,
      name: 'Main Hospital',
      type: 'Hospital',
      address: '123 Medical Center Road, Mumbai',
      phone: '+91 9876543210',
      departments: ['Cardiology', 'Internal Medicine', 'Surgery'],
      status: 'Active',
      isDefault: true
    },
    {
      id: 2,
      name: 'North Clinic',
      type: 'Clinic',
      address: '456 North Avenue, Mumbai',
      phone: '+91 9876543211',
      departments: ['General Medicine', 'Pediatrics'],
      status: 'Active',
      isDefault: false
    }
  ]);

  // Users and Roles Management
  const [users, setUsers] = useState([
    {
      id: 1,
      name: 'Dr. Amit Kumar',
      email: 'amit.kumar@kleeoh.com',
      role: 'super_admin',
      department: 'Administration',
      sites: ['Main Hospital', 'North Clinic'],
      permissions: ['all'],
      status: 'Active',
      lastLogin: '2025-09-28 08:30:00'
    },
    {
      id: 2,
      name: 'Dr. Priya Patel',
      email: 'priya.patel@kleeoh.com',
      role: 'doctor',
      department: 'Cardiology',
      sites: ['Main Hospital'],
      permissions: ['patient_management', 'consultation', 'prescription'],
      status: 'Active',
      lastLogin: '2025-09-27 17:45:00'
    },
    {
      id: 3,
      name: 'Rashmi Shah',
      email: 'rashmi.shah@kleeoh.com',
      role: 'receptionist',
      department: 'Front Desk',
      sites: ['Main Hospital', 'North Clinic'],
      permissions: ['patient_registration', 'appointment_booking'],
      status: 'Active',
      lastLogin: '2025-09-28 09:00:00'
    }
  ]);

  // Role Definitions
  const availableRoles = [
    {
      role: 'super_admin',
      label: 'Super Administrator',
      description: 'Full system access with all permissions',
      icon: <AdminIcon />,
      permissions: ['all']
    },
    {
      role: 'admin',
      label: 'Administrator',
      description: 'Organization-level administration',
      icon: <SupervisorIcon />,
      permissions: ['user_management', 'settings', 'reports', 'billing']
    },
    {
      role: 'doctor',
      label: 'Doctor',
      description: 'Medical practitioners with clinical access',
      icon: <DoctorIcon />,
      permissions: ['patient_management', 'consultation', 'prescription', 'medical_records']
    },
    {
      role: 'nurse',
      label: 'Nurse',
      description: 'Nursing staff with patient care access',
      icon: <HospitalIcon />,
      permissions: ['patient_care', 'vital_signs', 'medication_administration']
    },
    {
      role: 'pharmacist',
      label: 'Pharmacist',
      description: 'Pharmacy operations and medication management',
      icon: <PharmacyIcon />,
      permissions: ['pharmacy_management', 'medication_dispensing', 'inventory']
    },
    {
      role: 'billing_staff',
      label: 'Billing Staff',
      description: 'Financial operations and billing management',
      icon: <BillingIcon />,
      permissions: ['billing', 'payments', 'insurance', 'financial_reports']
    },
    {
      role: 'receptionist',
      label: 'Receptionist',
      description: 'Front desk operations and patient coordination',
      icon: <UsersIcon />,
      permissions: ['patient_registration', 'appointment_booking', 'basic_patient_info']
    }
  ];

  // Dialog States
  const [siteDialogOpen, setSiteDialogOpen] = useState(false);
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const [selectedSite, setSelectedSite] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newSite, setNewSite] = useState({
    name: '',
    type: 'Clinic',
    address: '',
    phone: '',
    departments: []
  });
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'receptionist',
    department: '',
    sites: [],
    permissions: []
  });

  const tabs = [
    'Organization',
    'Sites & Locations',
    'Users & Roles',
    'System Settings',
    'Security'
  ];

  const orgTypes = ['Hospital', 'Clinic', 'Dental Practice', 'Pharmacy', 'Multi Specialty'];
  const siteTypes = ['Hospital', 'Clinic', 'Pharmacy', 'Lab', 'Imaging Center'];
  const timezones = [
    'Asia/Kolkata',
    'Asia/Mumbai',
    'Asia/Delhi',
    'Asia/Bangalore',
    'Asia/Chennai'
  ];
  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'Hindi' },
    { code: 'gu', name: 'Gujarati' },
    { code: 'mr', name: 'Marathi' },
    { code: 'ta', name: 'Tamil' }
  ];

  const handleTabChange = (event, newValue) => {
    setCurrentTab(newValue);
  };

  const handleSettingsChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveSettings = () => {
    console.log('Saving settings:', settings);
    // In real app: API call to save settings
  };

  const handleAddSite = () => {
    setSelectedSite(null);
    setNewSite({
      name: '',
      type: 'Clinic',
      address: '',
      phone: '',
      departments: []
    });
    setSiteDialogOpen(true);
  };

  const handleEditSite = (site) => {
    setSelectedSite(site);
    setNewSite({
      name: site.name,
      type: site.type,
      address: site.address,
      phone: site.phone,
      departments: site.departments
    });
    setSiteDialogOpen(true);
  };

  const handleSaveSite = () => {
    if (selectedSite) {
      // Edit existing site
      setSites(prev => prev.map(site =>
        site.id === selectedSite.id
          ? { ...site, ...newSite }
          : site
      ));
    } else {
      // Add new site
      setSites(prev => [...prev, {
        id: prev.length + 1,
        ...newSite,
        status: 'Active',
        isDefault: false
      }]);
    }
    setSiteDialogOpen(false);
  };

  const handleAddUser = () => {
    setSelectedUser(null);
    setNewUser({
      name: '',
      email: '',
      role: 'receptionist',
      department: '',
      sites: [],
      permissions: []
    });
    setUserDialogOpen(true);
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setNewUser({
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      sites: user.sites,
      permissions: user.permissions
    });
    setUserDialogOpen(true);
  };

  const handleSaveUser = () => {
    if (selectedUser) {
      // Edit existing user
      setUsers(prev => prev.map(user =>
        user.id === selectedUser.id
          ? { ...user, ...newUser }
          : user
      ));
    } else {
      // Add new user
      setUsers(prev => [...prev, {
        id: prev.length + 1,
        ...newUser,
        status: 'Active',
        lastLogin: 'Never'
      }]);
    }
    setUserDialogOpen(false);
  };

  const getRoleIcon = (role) => {
    const roleData = availableRoles.find(r => r.role === role);
    return roleData ? roleData.icon : <UsersIcon />;
  };

  const getRoleLabel = (role) => {
    const roleData = availableRoles.find(r => r.role === role);
    return roleData ? roleData.label : role;
  };

  const renderOrganizationSettings = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <BusinessIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Organization Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Organization Name"
                  value={settings.orgName}
                  onChange={(e) => handleSettingsChange('orgName', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Organization Type</InputLabel>
                  <Select
                    value={settings.orgType}
                    label="Organization Type"
                    onChange={(e) => handleSettingsChange('orgType', e.target.value)}
                  >
                    {orgTypes.map((type) => (
                      <MenuItem key={type} value={type.toLowerCase().replace(' ', '_')}>
                        {type}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Address"
                  multiline
                  rows={2}
                  value={settings.address}
                  onChange={(e) => handleSettingsChange('address', e.target.value)}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="City"
                  value={settings.city}
                  onChange={(e) => handleSettingsChange('city', e.target.value)}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="State"
                  value={settings.state}
                  onChange={(e) => handleSettingsChange('state', e.target.value)}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Country"
                  value={settings.country}
                  onChange={(e) => handleSettingsChange('country', e.target.value)}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Pincode"
                  value={settings.pincode}
                  onChange={(e) => handleSettingsChange('pincode', e.target.value)}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={settings.phone}
                  onChange={(e) => handleSettingsChange('phone', e.target.value)}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Email"
                  value={settings.email}
                  onChange={(e) => handleSettingsChange('email', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Website"
                  value={settings.website}
                  onChange={(e) => handleSettingsChange('website', e.target.value)}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <FeatureFlag flag="WHITE_LABEL_BRANDING">
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Branding & Appearance
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Logo URL"
                    value={settings.logoUrl}
                    onChange={(e) => handleSettingsChange('logoUrl', e.target.value)}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Primary Color"
                    type="color"
                    value={settings.primaryColor}
                    onChange={(e) => handleSettingsChange('primaryColor', e.target.value)}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Secondary Color"
                    type="color"
                    value={settings.secondaryColor}
                    onChange={(e) => handleSettingsChange('secondaryColor', e.target.value)}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </FeatureFlag>

        <Card sx={{ mt: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Subscription Information
            </Typography>
            <Box sx={{ p: 2, bgcolor: 'primary.light', borderRadius: 1 }}>
              <Typography variant="h6" color="primary.main">
                {organization?.subscription_tier?.toUpperCase() || 'STARTER'} PLAN
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Active since: {organization?.subscription_starts_at || 'January 2024'}
              </Typography>
              <Button variant="outlined" sx={{ mt: 1 }} size="small">
                Upgrade Plan
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderSitesLocations = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">
          <LocationIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          Sites & Locations Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddSite}
        >
          Add Site
        </Button>
      </Box>

      <Grid container spacing={3}>
        {sites.map((site) => (
          <Grid item xs={12} md={6} key={site.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                  <Box>
                    <Typography variant="h6">
                      {site.name}
                      {site.isDefault && (
                        <Chip label="Default" size="small" color="primary" sx={{ ml: 1 }} />
                      )}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {site.type}
                    </Typography>
                  </Box>
                  <Box>
                    <IconButton size="small" onClick={() => handleEditSite(site)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton size="small" color="error">
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Box>

                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Address:</strong> {site.address}
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Phone:</strong> {site.phone}
                </Typography>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  <strong>Status:</strong> {site.status}
                </Typography>

                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Departments:</strong>
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {site.departments.map((dept, index) => (
                    <Chip key={index} label={dept} size="small" variant="outlined" />
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  const renderUsersRoles = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">
          <UsersIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          Users & Roles Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<PersonAddIcon />}
          onClick={handleAddUser}
        >
          Add User
        </Button>
      </Box>

      {/* Role Definitions */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Available Roles
          </Typography>
          <Grid container spacing={2}>
            {availableRoles.map((role) => (
              <Grid item xs={12} md={6} lg={4} key={role.role}>
                <Paper sx={{ p: 2, border: 1, borderColor: 'divider' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    {role.icon}
                    <Typography variant="subtitle1" sx={{ ml: 1, fontWeight: 'bold' }}>
                      {role.label}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {role.description}
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {role.permissions.slice(0, 3).map((perm, index) => (
                      <Chip key={index} label={perm.replace('_', ' ')} size="small" variant="outlined" />
                    ))}
                    {role.permissions.length > 3 && (
                      <Chip label={`+${role.permissions.length - 3} more`} size="small" />
                    )}
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Current Users
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>User</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Department</TableCell>
                  <TableCell>Sites</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Last Login</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ width: 32, height: 32 }}>
                          {user.name.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                            {user.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {user.email}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getRoleIcon(user.role)}
                        <Typography variant="body2">
                          {getRoleLabel(user.role)}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{user.department}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {user.sites.slice(0, 2).map((site, index) => (
                          <Chip key={index} label={site} size="small" variant="outlined" />
                        ))}
                        {user.sites.length > 2 && (
                          <Chip label={`+${user.sites.length - 2}`} size="small" />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={user.status}
                        size="small"
                        color={user.status === 'Active' ? 'success' : 'error'}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {user.lastLogin}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <IconButton size="small" onClick={() => handleEditUser(user)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton size="small" color="error">
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );

  const renderSystemSettings = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              System Configuration
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Timezone</InputLabel>
                  <Select
                    value={settings.timezone}
                    label="Timezone"
                    onChange={(e) => handleSettingsChange('timezone', e.target.value)}
                  >
                    {timezones.map((tz) => (
                      <MenuItem key={tz} value={tz}>{tz}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" gutterBottom>
                  Supported Languages
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {languages.map((lang) => (
                    <FormControlLabel
                      key={lang.code}
                      control={
                        <Checkbox
                          checked={settings.languagesSupported.includes(lang.code)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              handleSettingsChange('languagesSupported', [...settings.languagesSupported, lang.code]);
                            } else {
                              handleSettingsChange('languagesSupported', settings.languagesSupported.filter(l => l !== lang.code));
                            }
                          }}
                        />
                      }
                      label={lang.name}
                    />
                  ))}
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Working Hours
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Configure operating hours for each day of the week
            </Typography>
            {Object.keys(settings.workingHours).map((day) => (
              <Box key={day} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Typography variant="body2" sx={{ minWidth: 80, textTransform: 'capitalize' }}>
                  {day}:
                </Typography>
                <TextField
                  size="small"
                  type="time"
                  value={settings.workingHours[day].start}
                  disabled={settings.workingHours[day].start === 'closed'}
                  sx={{ width: 120 }}
                />
                <Typography variant="body2">to</Typography>
                <TextField
                  size="small"
                  type="time"
                  value={settings.workingHours[day].end}
                  disabled={settings.workingHours[day].end === 'closed'}
                  sx={{ width: 120 }}
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.workingHours[day].start !== 'closed'}
                      size="small"
                    />
                  }
                  label="Open"
                />
              </Box>
            ))}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderSecurity = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <SecurityIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Security Settings
            </Typography>
            <List>
              <ListItem>
                <ListItemIcon><KeyIcon /></ListItemIcon>
                <ListItemText
                  primary="Two-Factor Authentication"
                  secondary="Add an extra layer of security to your account"
                />
                <ListItemSecondaryAction>
                  <Switch />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <ListItemIcon><ShieldIcon /></ListItemIcon>
                <ListItemText
                  primary="Session Timeout"
                  secondary="Automatically logout after inactivity"
                />
                <ListItemSecondaryAction>
                  <FormControl size="small">
                    <Select defaultValue="30">
                      <MenuItem value="15">15 minutes</MenuItem>
                      <MenuItem value="30">30 minutes</MenuItem>
                      <MenuItem value="60">1 hour</MenuItem>
                      <MenuItem value="120">2 hours</MenuItem>
                    </Select>
                  </FormControl>
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <ListItemIcon><FlagIcon /></ListItemIcon>
                <ListItemText
                  primary="Audit Logging"
                  secondary="Track all user activities and changes"
                />
                <ListItemSecondaryAction>
                  <Switch defaultChecked />
                </ListItemSecondaryAction>
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <FeatureFlag flag="ADMIN_FEATURE_FLAG_MANAGEMENT">
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Feature Flags
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Control which features are enabled for your organization
              </Typography>
              <Button variant="outlined" fullWidth>
                Manage Feature Flags
              </Button>
            </CardContent>
          </Card>
        </FeatureFlag>
      </Grid>
    </Grid>
  );

  const getTabContent = (tab) => {
    switch (tab) {
      case 0:
        return renderOrganizationSettings();
      case 1:
        return renderSitesLocations();
      case 2:
        return renderUsersRoles();
      case 3:
        return renderSystemSettings();
      case 4:
        return renderSecurity();
      default:
        return null;
    }
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <SettingsIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              SETTINGS & CONFIGURATION
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSaveSettings}
          >
            Save All Settings
          </Button>
        </Box>

        {/* Tabs */}
        <Box sx={{ mb: 3 }}>
          <Tabs value={currentTab} onChange={handleTabChange}>
            {tabs.map((tab, index) => (
              <Tab key={index} label={tab} />
            ))}
          </Tabs>
        </Box>

        {/* Tab Content */}
        {getTabContent(currentTab)}

        {/* Site Dialog */}
        <Dialog
          open={siteDialogOpen}
          onClose={() => setSiteDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            {selectedSite ? 'Edit Site' : 'Add New Site'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Site Name"
                  value={newSite.name}
                  onChange={(e) => setNewSite(prev => ({ ...prev, name: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Site Type</InputLabel>
                  <Select
                    value={newSite.type}
                    label="Site Type"
                    onChange={(e) => setNewSite(prev => ({ ...prev, type: e.target.value }))}
                  >
                    {siteTypes.map((type) => (
                      <MenuItem key={type} value={type}>{type}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Address"
                  multiline
                  rows={2}
                  value={newSite.address}
                  onChange={(e) => setNewSite(prev => ({ ...prev, address: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={newSite.phone}
                  onChange={(e) => setNewSite(prev => ({ ...prev, phone: e.target.value }))}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setSiteDialogOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSaveSite}>
              {selectedSite ? 'Update' : 'Add'} Site
            </Button>
          </DialogActions>
        </Dialog>

        {/* User Dialog */}
        <Dialog
          open={userDialogOpen}
          onClose={() => setUserDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            {selectedUser ? 'Edit User' : 'Add New User'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Full Name"
                  value={newUser.name}
                  onChange={(e) => setNewUser(prev => ({ ...prev, name: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Role</InputLabel>
                  <Select
                    value={newUser.role}
                    label="Role"
                    onChange={(e) => setNewUser(prev => ({ ...prev, role: e.target.value }))}
                  >
                    {availableRoles.map((role) => (
                      <MenuItem key={role.role} value={role.role}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {role.icon}
                          {role.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Department"
                  value={newUser.department}
                  onChange={(e) => setNewUser(prev => ({ ...prev, department: e.target.value }))}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setUserDialogOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSaveUser}>
              {selectedUser ? 'Update' : 'Add'} User
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default GeneralSettingsPage;