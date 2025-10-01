import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Grid,
  Alert,
  Snackbar,
  Tooltip,
  Fab,
  InputAdornment,
  Card,
  CardContent,
  CardActions,
  Avatar,
  Switch,
  FormControlLabel,
  Divider,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  PersonAdd as PersonAddIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Work as WorkIcon,
  Badge as BadgeIcon,
  Security as SecurityIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  AdminPanelSettings as AdminIcon,
  MedicalServices as DoctorIcon,
  LocalPharmacy as PharmacistIcon,
  People as NurseIcon,
  Assignment as TechnicianIcon,
  AccountBalance as ReceptionistIcon,
} from '@mui/icons-material';
import { MainLayout } from '../../components/layout';

const UserManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [showPassword, setShowPassword] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: 'Dr.',
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
    mobilePrimary: '',
    mobileSecondary: '',
    role: 'doctor',
    department: '',
    specialization: '',
    qualification: '',
    experienceYears: 0,
    licenseNumber: '',
    consultationFee: 0,
    status: 'active'
  });

  const roles = [
    { value: 'super_admin', label: 'Super Admin', icon: <AdminIcon />, color: '#d32f2f' },
    { value: 'admin', label: 'Admin', icon: <AdminIcon />, color: '#1976d2' },
    { value: 'doctor', label: 'Doctor', icon: <DoctorIcon />, color: '#2e7d32' },
    { value: 'dentist', label: 'Dentist', icon: <DoctorIcon />, color: '#7b1fa2' },
    { value: 'pharmacist', label: 'Pharmacist', icon: <PharmacistIcon />, color: '#f57c00' },
    { value: 'nurse', label: 'Nurse', icon: <NurseIcon />, color: '#0288d1' },
    { value: 'receptionist', label: 'Receptionist', icon: <ReceptionistIcon />, color: '#5d4037' },
    { value: 'billing_staff', label: 'Billing Staff', icon: <ReceptionistIcon />, color: '#388e3c' },
    { value: 'lab_technician', label: 'Lab Technician', icon: <TechnicianIcon />, color: '#1976d2' },
    { value: 'radiologist', label: 'Radiologist', icon: <DoctorIcon />, color: '#512da8' },
  ];

  const departments = [
    'Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Gynecology',
    'Surgery', 'Medicine', 'Emergency', 'Radiology', 'Laboratory',
    'Pharmacy', 'Administration', 'Dental', 'Ophthalmology', 'ENT'
  ];

  const titles = ['Dr.', 'Mr.', 'Mrs.', 'Miss', 'Prof.'];

  // Load users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter users based on search and filters
  useEffect(() => {
    let filtered = users;

    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.employeeId?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(user => user.status === statusFilter);
    }

    setFilteredUsers(filtered);
  }, [users, searchTerm, roleFilter, statusFilter]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      // Mock API call - replace with actual API
      const response = await fetch('http://localhost:4001/api/users', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      } else {
        // Fallback to mock data if API is not available
        const mockUsers = [
          {
            id: 1,
            employeeId: 'EMP001',
            title: 'Dr.',
            firstName: 'John',
            middleName: 'David',
            lastName: 'Smith',
            email: 'john.smith@hospital.com',
            username: 'drjohnsmith',
            mobilePrimary: '+1-555-0101',
            mobileSecondary: '+1-555-0102',
            role: 'doctor',
            department: 'Cardiology',
            specialization: 'Interventional Cardiology',
            qualification: 'MD, DM Cardiology',
            experienceYears: 15,
            licenseNumber: 'MED12345',
            consultationFee: 1500,
            status: 'active',
            lastLogin: '2024-09-30T10:30:00Z',
            createdAt: '2024-01-15T08:00:00Z'
          },
          {
            id: 2,
            employeeId: 'EMP002',
            title: 'Dr.',
            firstName: 'Sarah',
            middleName: 'Marie',
            lastName: 'Johnson',
            email: 'sarah.johnson@hospital.com',
            username: 'drsarahjohnson',
            mobilePrimary: '+1-555-0201',
            role: 'nurse',
            department: 'Emergency',
            specialization: 'Critical Care Nursing',
            qualification: 'BSc Nursing, MSc Emergency Nursing',
            experienceYears: 8,
            licenseNumber: 'NUR5678',
            status: 'active',
            lastLogin: '2024-09-30T09:15:00Z',
            createdAt: '2024-02-20T10:30:00Z'
          },
          {
            id: 3,
            employeeId: 'EMP003',
            title: 'Mr.',
            firstName: 'Michael',
            middleName: 'Robert',
            lastName: 'Davis',
            email: 'michael.davis@hospital.com',
            username: 'michaeldavis',
            mobilePrimary: '+1-555-0301',
            role: 'pharmacist',
            department: 'Pharmacy',
            specialization: 'Clinical Pharmacy',
            qualification: 'PharmD',
            experienceYears: 6,
            licenseNumber: 'PHAR9012',
            status: 'active',
            lastLogin: '2024-09-29T16:45:00Z',
            createdAt: '2024-03-10T14:20:00Z'
          },
          {
            id: 4,
            employeeId: 'EMP004',
            title: 'Mrs.',
            firstName: 'Lisa',
            middleName: 'Ann',
            lastName: 'Wilson',
            email: 'lisa.wilson@hospital.com',
            username: 'lisawilson',
            mobilePrimary: '+1-555-0401',
            role: 'lab_technician',
            department: 'Laboratory',
            specialization: 'Medical Laboratory Technology',
            qualification: 'BSc MLT',
            experienceYears: 4,
            licenseNumber: 'LAB3456',
            status: 'active',
            lastLogin: '2024-09-30T08:30:00Z',
            createdAt: '2024-04-05T11:00:00Z'
          },
          {
            id: 5,
            employeeId: 'EMP005',
            title: 'Mr.',
            firstName: 'David',
            middleName: 'James',
            lastName: 'Brown',
            email: 'david.brown@hospital.com',
            username: 'davidbrown',
            mobilePrimary: '+1-555-0501',
            role: 'receptionist',
            department: 'Administration',
            qualification: 'Bachelor of Commerce',
            experienceYears: 3,
            status: 'inactive',
            lastLogin: '2024-09-25T17:30:00Z',
            createdAt: '2024-05-12T09:15:00Z'
          }
        ];
        setUsers(mockUsers);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      showSnackbar('Error loading users', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = () => {
    setEditingUser(null);
    setFormData({
      title: 'Dr.',
      firstName: '',
      middleName: '',
      lastName: '',
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
      mobilePrimary: '',
      mobileSecondary: '',
      role: 'doctor',
      department: '',
      specialization: '',
      qualification: '',
      experienceYears: 0,
      licenseNumber: '',
      consultationFee: 0,
      status: 'active'
    });
    setDialogOpen(true);
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setFormData({
      ...user,
      password: '',
      confirmPassword: ''
    });
    setDialogOpen(true);
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        // Mock API call
        showSnackbar('User deleted successfully', 'success');
        setUsers(users.filter(user => user.id !== userId));
      } catch (error) {
        showSnackbar('Error deleting user', 'error');
      }
    }
  };

  const handleSaveUser = async () => {
    try {
      // Validation
      if (!formData.firstName || !formData.lastName || !formData.email || !formData.username) {
        showSnackbar('Please fill in all required fields', 'error');
        return;
      }

      if (!editingUser && formData.password !== formData.confirmPassword) {
        showSnackbar('Passwords do not match', 'error');
        return;
      }

      const userData = { ...formData };
      delete userData.confirmPassword;

      if (editingUser) {
        // Update existing user
        setUsers(users.map(user =>
          user.id === editingUser.id ? { ...user, ...userData } : user
        ));
        showSnackbar('User updated successfully', 'success');
      } else {
        // Create new user
        const newUser = {
          ...userData,
          id: Math.max(...users.map(u => u.id), 0) + 1,
          employeeId: `EMP${String(Math.max(...users.map(u => parseInt(u.employeeId?.substring(3) || 0)), 0) + 1).padStart(3, '0')}`,
          lastLogin: null,
          createdAt: new Date().toISOString()
        };
        setUsers([...users, newUser]);
        showSnackbar('User created successfully', 'success');
      }

      setDialogOpen(false);
    } catch (error) {
      showSnackbar('Error saving user', 'error');
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      setUsers(users.map(user =>
        user.id === userId ? { ...user, status: newStatus } : user
      ));
      showSnackbar(`User ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`, 'success');
    } catch (error) {
      showSnackbar('Error updating user status', 'error');
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const getRoleIcon = (role) => {
    const roleInfo = roles.find(r => r.value === role);
    return roleInfo ? roleInfo.icon : <WorkIcon />;
  };

  const getRoleColor = (role) => {
    const roleInfo = roles.find(r => r.value === role);
    return roleInfo ? roleInfo.color : '#666';
  };

  const formatLastLogin = (lastLogin) => {
    if (!lastLogin) return 'Never';
    return new Date(lastLogin).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'default';
      case 'suspended': return 'error';
      case 'on_leave': return 'warning';
      default: return 'default';
    }
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              User Management
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Manage system users, roles, and permissions
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={handleCreateUser}
            size="large"
            sx={{
              borderRadius: 2,
              px: 3,
              py: 1.5,
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            Add New User
          </Button>
        </Box>

        {/* Statistics Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, borderLeft: 4, borderLeftColor: 'primary.main' }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="h4" component="div" color="primary.main">
                  {users.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Users
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, borderLeft: 4, borderLeftColor: 'success.main' }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="h4" component="div" color="success.main">
                  {users.filter(u => u.status === 'active').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Active Users
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, borderLeft: 4, borderLeftColor: 'warning.main' }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="h4" component="div" color="warning.main">
                  {users.filter(u => u.role === 'doctor').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Doctors
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, borderLeft: 4, borderLeftColor: 'info.main' }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="h4" component="div" color="info.main">
                  {users.filter(u => u.role === 'nurse').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Nurses
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Filters and Search */}
        <Card sx={{ mb: 3, borderRadius: 2 }}>
          <CardContent>
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Role Filter</InputLabel>
                  <Select
                    value={roleFilter}
                    label="Role Filter"
                    onChange={(e) => setRoleFilter(e.target.value)}
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="all">All Roles</MenuItem>
                    {roles.map((role) => (
                      <MenuItem key={role.value} value={role.value}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {role.icon}
                          {role.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Status Filter</InputLabel>
                  <Select
                    value={statusFilter}
                    label="Status Filter"
                    onChange={(e) => setStatusFilter(e.target.value)}
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="all">All Statuses</MenuItem>
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                    <MenuItem value="suspended">Suspended</MenuItem>
                    <MenuItem value="on_leave">On Leave</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Tooltip title="Advanced Filters">
                    <IconButton size="large" sx={{ borderRadius: 2, border: 1, borderColor: 'divider' }}>
                      <FilterIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: 'grey.50' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>User Details</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Role & Department</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Contact Info</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Experience</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Last Login</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <Typography>Loading users...</Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">No users found</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((user) => (
                      <TableRow key={user.id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar
                              sx={{
                                bgcolor: getRoleColor(user.role),
                                width: 48,
                                height: 48
                              }}
                            >
                              {getRoleIcon(user.role)}
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle2" fontWeight={600}>
                                {user.title} {user.firstName} {user.lastName}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {user.employeeId} • {user.username}
                              </Typography>
                              {user.consultationFee && (
                                <Typography variant="caption" color="primary">
                                  Fee: ₹{user.consultationFee}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Chip
                              icon={getRoleIcon(user.role)}
                              label={roles.find(r => r.value === user.role)?.label || user.role}
                              size="small"
                              sx={{
                                bgcolor: getRoleColor(user.role),
                                color: 'white',
                                mb: 0.5
                              }}
                            />
                            <Typography variant="body2" color="text.secondary">
                              {user.department}
                            </Typography>
                            {user.specialization && (
                              <Typography variant="caption" color="text.secondary">
                                {user.specialization}
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                              <EmailIcon fontSize="small" color="action" />
                              <Typography variant="body2">{user.email}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <PhoneIcon fontSize="small" color="action" />
                              <Typography variant="body2">{user.mobilePrimary}</Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight={500}>
                              {user.experienceYears} years
                            </Typography>
                            {user.qualification && (
                              <Typography variant="caption" color="text.secondary">
                                {user.qualification}
                              </Typography>
                            )}
                            {user.licenseNumber && (
                              <Typography variant="caption" color="text.secondary" display="block">
                                License: {user.licenseNumber}
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Chip
                              label={user.status}
                              color={getStatusColor(user.status)}
                              size="small"
                              variant="outlined"
                            />
                            <FormControlLabel
                              control={
                                <Switch
                                  size="small"
                                  checked={user.status === 'active'}
                                  onChange={() => handleToggleStatus(user.id, user.status)}
                                />
                              }
                              label=""
                              sx={{ m: 0 }}
                            />
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {formatLastLogin(user.lastLogin)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                            <Tooltip title="Edit User">
                              <IconButton
                                size="small"
                                onClick={() => handleEditUser(user)}
                                sx={{ color: 'primary.main' }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete User">
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteUser(user.id)}
                                sx={{ color: 'error.main' }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={filteredUsers.length}
            page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            rowsPerPageOptions={[5, 10, 25, 50]}
          />
        </Paper>

        {/* Add/Edit User Dialog */}
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          maxWidth="md"
          fullWidth
          PaperProps={{ sx: { borderRadius: 2 } }}
        >
          <DialogTitle sx={{ pb: 1 }}>
            <Typography variant="h6" component="div">
              {editingUser ? 'Edit User' : 'Add New User'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {editingUser ? 'Update user information and permissions' : 'Create a new system user account'}
            </Typography>
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 3 }}>
            <Grid container spacing={3}>
              {/* Personal Information */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  Personal Information
                </Typography>
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  select
                  label="Title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                >
                  {titles.map((title) => (
                    <MenuItem key={title} value={title}>
                      {title}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  label="First Name *"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  label="Middle Name"
                  value={formData.middleName}
                  onChange={(e) => setFormData({ ...formData, middleName: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  label="Last Name *"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                />
              </Grid>

              {/* Contact Information */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ mt: 2 }}>
                  Contact Information
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email *"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Primary Mobile *"
                  value={formData.mobilePrimary}
                  onChange={(e) => setFormData({ ...formData, mobilePrimary: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Secondary Mobile"
                  value={formData.mobileSecondary}
                  onChange={(e) => setFormData({ ...formData, mobileSecondary: e.target.value })}
                />
              </Grid>

              {/* Account Information */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ mt: 2 }}>
                  Account Information
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Username *"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Status"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                  <MenuItem value="suspended">Suspended</MenuItem>
                  <MenuItem value="on_leave">On Leave</MenuItem>
                </TextField>
              </Grid>
              {!editingUser && (
                <>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Password *"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setShowPassword(!showPassword)}
                              edge="end"
                            >
                              {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Confirm Password *"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    />
                  </Grid>
                </>
              )}

              {/* Professional Information */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ mt: 2 }}>
                  Professional Information
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Role *"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                >
                  {roles.map((role) => (
                    <MenuItem key={role.value} value={role.value}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {role.icon}
                        {role.label}
                      </Box>
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Department"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                >
                  {departments.map((dept) => (
                    <MenuItem key={dept} value={dept}>
                      {dept}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Specialization"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Qualification"
                  value={formData.qualification}
                  onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Experience (Years)"
                  type="number"
                  value={formData.experienceYears}
                  onChange={(e) => setFormData({ ...formData, experienceYears: parseInt(e.target.value) || 0 })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="License Number"
                  value={formData.licenseNumber}
                  onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Consultation Fee (₹)"
                  type="number"
                  value={formData.consultationFee}
                  onChange={(e) => setFormData({ ...formData, consultationFee: parseInt(e.target.value) || 0 })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <Divider />
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setDialogOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button
              onClick={handleSaveUser}
              variant="contained"
              startIcon={editingUser ? <EditIcon /> : <AddIcon />}
            >
              {editingUser ? 'Update User' : 'Create User'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          <Alert
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            severity={snackbar.severity}
            variant="filled"
          >
            {snackbar.message}
          </Alert>
        </Snackbar>

        {/* Floating Action Button */}
        <Fab
          color="primary"
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 1000
          }}
          onClick={handleCreateUser}
        >
          <PersonAddIcon />
        </Fab>
      </Box>
    </MainLayout>
  );
};

export default UserManagementPage;