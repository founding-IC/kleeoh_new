import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Checkbox,
  FormControlLabel,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Switch,
  Divider,
  Avatar,
  Badge
} from '@mui/material';
import {
  SupervisorAccount as RoleIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Security as SecurityIcon,
  People as PeopleIcon,
  AdminPanelSettings as AdminIcon,
  MedicalServices as DoctorIcon,
  LocalHospital as NurseIcon,
  LocalPharmacy as PharmacyIcon,
  Receipt as BillingIcon,
  PersonAdd as ReceptionIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Key as KeyIcon,
  Shield as ShieldIcon,
  Visibility as ViewIcon,
  VisibilityOff as HideIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';

const RoleManagementPage = () => {
  const [roles, setRoles] = useState([
    {
      id: 1,
      name: 'Super Administrator',
      code: 'super_admin',
      description: 'Complete system access with all permissions',
      icon: <AdminIcon />,
      color: '#f44336',
      users: 2,
      permissions: {
        patient_management: ['create', 'read', 'update', 'delete'],
        appointment_management: ['create', 'read', 'update', 'delete'],
        billing: ['create', 'read', 'update', 'delete'],
        user_management: ['create', 'read', 'update', 'delete'],
        settings: ['create', 'read', 'update', 'delete'],
        reports: ['create', 'read', 'update', 'delete'],
        pharmacy: ['create', 'read', 'update', 'delete'],
        ai_features: ['create', 'read', 'update', 'delete']
      },
      isSystemRole: true,
      status: 'Active'
    },
    {
      id: 2,
      name: 'Doctor',
      code: 'doctor',
      description: 'Medical practitioners with clinical access',
      icon: <DoctorIcon />,
      color: '#2196f3',
      users: 15,
      permissions: {
        patient_management: ['create', 'read', 'update'],
        appointment_management: ['read', 'update'],
        billing: ['read'],
        consultation: ['create', 'read', 'update'],
        prescription: ['create', 'read', 'update'],
        medical_records: ['create', 'read', 'update'],
        ai_features: ['read', 'update']
      },
      isSystemRole: true,
      status: 'Active'
    },
    {
      id: 3,
      name: 'Nurse',
      code: 'nurse',
      description: 'Nursing staff with patient care access',
      icon: <NurseIcon />,
      color: '#4caf50',
      users: 8,
      permissions: {
        patient_management: ['read', 'update'],
        appointment_management: ['read'],
        vital_signs: ['create', 'read', 'update'],
        medication_administration: ['create', 'read', 'update'],
        patient_care: ['create', 'read', 'update']
      },
      isSystemRole: true,
      status: 'Active'
    },
    {
      id: 4,
      name: 'Pharmacist',
      code: 'pharmacist',
      description: 'Pharmacy operations and medication management',
      icon: <PharmacyIcon />,
      color: '#ff9800',
      users: 3,
      permissions: {
        pharmacy: ['create', 'read', 'update', 'delete'],
        medication_dispensing: ['create', 'read', 'update'],
        inventory: ['create', 'read', 'update', 'delete'],
        billing: ['read', 'update']
      },
      isSystemRole: true,
      status: 'Active'
    },
    {
      id: 5,
      name: 'Custom Doctor Assistant',
      code: 'doctor_assistant',
      description: 'Custom role for doctor assistants',
      icon: <PeopleIcon />,
      color: '#9c27b0',
      users: 5,
      permissions: {
        patient_management: ['read', 'update'],
        appointment_management: ['create', 'read', 'update'],
        consultation: ['read'],
        medical_records: ['read']
      },
      isSystemRole: false,
      status: 'Active'
    }
  ]);

  const [users, setUsers] = useState([
    {
      id: 1,
      name: 'Dr. Amit Kumar',
      email: 'amit.kumar@kleeoh.com',
      role: 'super_admin',
      department: 'Administration',
      lastLogin: '2025-09-29 08:30:00',
      status: 'Active'
    },
    {
      id: 2,
      name: 'Dr. Priya Patel',
      email: 'priya.patel@kleeoh.com',
      role: 'doctor',
      department: 'Cardiology',
      lastLogin: '2025-09-28 17:45:00',
      status: 'Active'
    },
    {
      id: 3,
      name: 'Nurse Rashmi Shah',
      email: 'rashmi.shah@kleeoh.com',
      role: 'nurse',
      department: 'ICU',
      lastLogin: '2025-09-29 09:00:00',
      status: 'Active'
    }
  ]);

  const [selectedRole, setSelectedRole] = useState(null);
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [newRole, setNewRole] = useState({
    name: '',
    code: '',
    description: '',
    color: '#2196f3',
    permissions: {}
  });

  const allPermissions = {
    patient_management: {
      label: 'Patient Management',
      description: 'Manage patient records and information',
      actions: ['create', 'read', 'update', 'delete']
    },
    appointment_management: {
      label: 'Appointment Management',
      description: 'Schedule and manage appointments',
      actions: ['create', 'read', 'update', 'delete']
    },
    consultation: {
      label: 'Consultation',
      description: 'Conduct and manage consultations',
      actions: ['create', 'read', 'update', 'delete']
    },
    prescription: {
      label: 'Prescription',
      description: 'Create and manage prescriptions',
      actions: ['create', 'read', 'update', 'delete']
    },
    billing: {
      label: 'Billing & Payments',
      description: 'Manage financial transactions',
      actions: ['create', 'read', 'update', 'delete']
    },
    pharmacy: {
      label: 'Pharmacy Management',
      description: 'Manage pharmacy operations',
      actions: ['create', 'read', 'update', 'delete']
    },
    user_management: {
      label: 'User Management',
      description: 'Manage system users and roles',
      actions: ['create', 'read', 'update', 'delete']
    },
    reports: {
      label: 'Reports & Analytics',
      description: 'Access and generate reports',
      actions: ['create', 'read', 'update', 'delete']
    },
    settings: {
      label: 'System Settings',
      description: 'Configure system settings',
      actions: ['create', 'read', 'update', 'delete']
    },
    ai_features: {
      label: 'AI Features',
      description: 'Access AI-powered features',
      actions: ['create', 'read', 'update', 'delete']
    }
  };

  const handleCreateRole = () => {
    setSelectedRole(null);
    setNewRole({
      name: '',
      code: '',
      description: '',
      color: '#2196f3',
      permissions: {}
    });
    setRoleDialogOpen(true);
  };

  const handleEditRole = (role) => {
    setSelectedRole(role);
    setNewRole({
      name: role.name,
      code: role.code,
      description: role.description,
      color: role.color,
      permissions: role.permissions
    });
    setRoleDialogOpen(true);
  };

  const handleSaveRole = () => {
    if (selectedRole) {
      // Edit existing role
      setRoles(prev => prev.map(role =>
        role.id === selectedRole.id
          ? { ...role, ...newRole }
          : role
      ));
    } else {
      // Create new role
      setRoles(prev => [...prev, {
        id: prev.length + 1,
        ...newRole,
        icon: <PeopleIcon />,
        users: 0,
        isSystemRole: false,
        status: 'Active'
      }]);
    }
    setRoleDialogOpen(false);
  };

  const handlePermissionChange = (module, action, checked) => {
    setNewRole(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [module]: checked
          ? [...(prev.permissions[module] || []), action]
          : (prev.permissions[module] || []).filter(a => a !== action)
      }
    }));
  };

  const hasPermission = (module, action) => {
    return newRole.permissions[module]?.includes(action) || false;
  };

  const getRoleById = (roleCode) => {
    return roles.find(role => role.code === roleCode);
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <RoleIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              ROLE MANAGEMENT
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateRole}
          >
            Create Custom Role
          </Button>
        </Box>

        <Grid container spacing={3}>
          {/* Roles Overview */}
          <Grid item xs={12} lg={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  System Roles & Permissions
                </Typography>
                <Grid container spacing={2}>
                  {roles.map((role) => (
                    <Grid item xs={12} md={6} key={role.id}>
                      <Paper
                        sx={{
                          p: 2,
                          border: 1,
                          borderColor: 'divider',
                          cursor: 'pointer',
                          '&:hover': { bgcolor: 'grey.50' }
                        }}
                        onClick={() => handleEditRole(role)}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <Avatar sx={{ bgcolor: role.color, mr: 2 }}>
                            {role.icon}
                          </Avatar>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                              {role.name}
                              {role.isSystemRole && (
                                <Chip
                                  label="System"
                                  size="small"
                                  sx={{ ml: 1 }}
                                  color="default"
                                />
                              )}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {role.description}
                            </Typography>
                          </Box>
                          <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                              {role.users}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Users
                            </Typography>
                          </Box>
                        </Box>

                        <Typography variant="body2" sx={{ mb: 1, fontWeight: 'bold' }}>
                          Permissions:
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {Object.keys(role.permissions).slice(0, 4).map((perm) => (
                            <Chip
                              key={perm}
                              label={perm.replace('_', ' ')}
                              size="small"
                              variant="outlined"
                            />
                          ))}
                          {Object.keys(role.permissions).length > 4 && (
                            <Chip
                              label={`+${Object.keys(role.permissions).length - 4} more`}
                              size="small"
                              color="primary"
                            />
                          )}
                        </Box>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                          <Chip
                            label={role.status}
                            size="small"
                            color={role.status === 'Active' ? 'success' : 'error'}
                          />
                          <Box>
                            <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleEditRole(role); }}>
                              <EditIcon />
                            </IconButton>
                            {!role.isSystemRole && (
                              <IconButton size="small" color="error">
                                <DeleteIcon />
                              </IconButton>
                            )}
                          </Box>
                        </Box>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Users by Role */}
          <Grid item xs={12} lg={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Users by Role
                </Typography>
                <List>
                  {users.map((user) => {
                    const userRole = getRoleById(user.role);
                    return (
                      <ListItem key={user.id}>
                        <ListItemIcon>
                          <Avatar sx={{ width: 32, height: 32, bgcolor: userRole?.color }}>
                            {user.name.charAt(0)}
                          </Avatar>
                        </ListItemIcon>
                        <ListItemText
                          primary={user.name}
                          secondary={
                            <Box>
                              <Typography variant="body2" color="primary">
                                {userRole?.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {user.department}
                              </Typography>
                            </Box>
                          }
                        />
                        <ListItemSecondaryAction>
                          <Chip
                            label={user.status}
                            size="small"
                            color={user.status === 'Active' ? 'success' : 'error'}
                          />
                        </ListItemSecondaryAction>
                      </ListItem>
                    );
                  })}
                </List>
              </CardContent>
            </Card>

            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Security Overview
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemIcon><SecurityIcon color="success" /></ListItemIcon>
                    <ListItemText
                      primary="Role-based Access Control"
                      secondary="Active and enforced"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon><KeyIcon color="warning" /></ListItemIcon>
                    <ListItemText
                      primary="Permission Auditing"
                      secondary="Last review: 2 days ago"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon><ShieldIcon color="success" /></ListItemIcon>
                    <ListItemText
                      primary="Data Encryption"
                      secondary="AES-256 encryption active"
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Role Creation/Edit Dialog */}
        <Dialog
          open={roleDialogOpen}
          onClose={() => setRoleDialogOpen(false)}
          maxWidth="lg"
          fullWidth
        >
          <DialogTitle>
            {selectedRole ? 'Edit Role' : 'Create New Role'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={3} sx={{ mt: 1 }}>
              {/* Basic Information */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Basic Information
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Role Name"
                          value={newRole.name}
                          onChange={(e) => setNewRole(prev => ({ ...prev, name: e.target.value }))}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Role Code"
                          value={newRole.code}
                          onChange={(e) => setNewRole(prev => ({ ...prev, code: e.target.value }))}
                          disabled={selectedRole?.isSystemRole}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          multiline
                          rows={3}
                          label="Description"
                          value={newRole.description}
                          onChange={(e) => setNewRole(prev => ({ ...prev, description: e.target.value }))}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          type="color"
                          label="Role Color"
                          value={newRole.color}
                          onChange={(e) => setNewRole(prev => ({ ...prev, color: e.target.value }))}
                        />
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>

              {/* Permissions */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Permissions
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Select permissions for this role
                    </Typography>

                    {Object.entries(allPermissions).map(([module, config]) => (
                      <Accordion key={module} sx={{ mb: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                          <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                              {config.label}
                            </Typography>
                            <Box sx={{ ml: 'auto', mr: 2 }}>
                              <Chip
                                label={`${newRole.permissions[module]?.length || 0}/${config.actions.length}`}
                                size="small"
                                color={newRole.permissions[module]?.length ? 'primary' : 'default'}
                              />
                            </Box>
                          </Box>
                        </AccordionSummary>
                        <AccordionDetails>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            {config.description}
                          </Typography>
                          <Grid container spacing={1}>
                            {config.actions.map((action) => (
                              <Grid item xs={6} key={action}>
                                <FormControlLabel
                                  control={
                                    <Checkbox
                                      checked={hasPermission(module, action)}
                                      onChange={(e) => handlePermissionChange(module, action, e.target.checked)}
                                      disabled={selectedRole?.isSystemRole}
                                    />
                                  }
                                  label={action.charAt(0).toUpperCase() + action.slice(1)}
                                />
                              </Grid>
                            ))}
                          </Grid>
                        </AccordionDetails>
                      </Accordion>
                    ))}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {selectedRole?.isSystemRole && (
              <Alert severity="info" sx={{ mt: 2 }}>
                This is a system role. Some properties cannot be modified to maintain system integrity.
              </Alert>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRoleDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSaveRole}
              startIcon={<SaveIcon />}
            >
              {selectedRole ? 'Update' : 'Create'} Role
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default RoleManagementPage;