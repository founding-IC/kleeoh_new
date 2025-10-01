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
  Avatar,
  Switch,
  FormControlLabel,
  Divider,
  Tab,
  Tabs,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  MedicalServices as ServiceIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Work as WorkIcon,
  Badge as BadgeIcon,
  Security as SecurityIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  LocalHospital as HospitalIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingUpIcon,
  People as PatientsIcon,
  Assessment as AssessmentIcon,
  Star as StarIcon,
  AttachMoney as MoneyIcon,
  CalendarToday as CalendarIcon,
  Category as CategoryIcon,
} from '@mui/icons-material';
import { MainLayout } from '../../components/layout';

const OPDServicesPage = () => {
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [tabValue, setTabValue] = useState(0);

  // Form state
  const [formData, setFormData] = useState({
    serviceCode: '',
    serviceName: '',
    description: '',
    category: 'consultation',
    subCategory: '',
    department: '',
    defaultDuration: 30,
    price: 0,
    taxRate: 18,
    discountAllowed: true,
    maxDiscountPercent: 10,
    requiresAppointment: true,
    allowWalkIn: true,
    isEmergencyService: false,
    equipmentRequired: [],
    roomTypeRequired: 'consultation',
    qualificationRequired: 'MBBS',
    instructions: '',
    contraindications: '',
    preparationRequired: '',
    followUpRequired: false,
    followUpDays: 7,
    status: 'active'
  });

  const serviceCategories = [
    'consultation', 'procedure', 'diagnostic', 'therapy', 'surgery',
    'emergency', 'preventive', 'screening', 'vaccination', 'wellness'
  ];

  const departments = [
    'Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Gynecology',
    'Surgery', 'Medicine', 'Emergency', 'Radiology', 'Laboratory',
    'Anesthesia', 'Dermatology', 'Psychiatry', 'Ophthalmology', 'ENT'
  ];

  const roomTypes = [
    'consultation', 'procedure', 'surgery', 'emergency', 'observation', 'isolation'
  ];

  const equipmentOptions = [
    'ECG Machine', 'X-Ray Machine', 'Ultrasound', 'CT Scan', 'MRI',
    'Endoscope', 'Defibrillator', 'Ventilator', 'Monitor', 'Surgical Tools'
  ];

  // Load services on component mount
  useEffect(() => {
    fetchServices();
  }, []);

  // Filter services based on search and filters
  useEffect(() => {
    let filtered = services;

    if (searchTerm) {
      filtered = filtered.filter(service =>
        service.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.serviceCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(service => service.category === categoryFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(service => service.status === statusFilter);
    }

    setFilteredServices(filtered);
  }, [services, searchTerm, categoryFilter, statusFilter]);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:4001/api/services/opd', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch services');
      }

      const data = await response.json();
      setServices(data.services || []);
    } catch (error) {
      console.error('Error fetching services:', error);
      showSnackbar('Error loading services', 'error');
      // Fallback to empty array
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateService = () => {
    setEditingService(null);
    setFormData({
      serviceCode: '',
      serviceName: '',
      description: '',
      category: 'consultation',
      subCategory: '',
      department: '',
      defaultDuration: 30,
      price: 0,
      taxRate: 18,
      discountAllowed: true,
      maxDiscountPercent: 10,
      requiresAppointment: true,
      allowWalkIn: true,
      isEmergencyService: false,
      equipmentRequired: [],
      roomTypeRequired: 'consultation',
      qualificationRequired: 'MBBS',
      instructions: '',
      contraindications: '',
      preparationRequired: '',
      followUpRequired: false,
      followUpDays: 7,
      status: 'active'
    });
    setDialogOpen(true);
  };

  const handleEditService = (service) => {
    setEditingService(service);
    setFormData({
      ...service,
      equipmentRequired: service.equipmentRequired || []
    });
    setDialogOpen(true);
  };

  const handleDeleteService = async (serviceId) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:4001/api/services/opd/${serviceId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error('Failed to delete service');
        }

        setServices(services.filter(service => service.id !== serviceId));
        showSnackbar('Service deleted successfully', 'success');
      } catch (error) {
        console.error('Error deleting service:', error);
        showSnackbar('Error deleting service', 'error');
      }
    }
  };

  const handleSaveService = async () => {
    try {
      // Validation
      if (!formData.serviceName || !formData.serviceCode || !formData.department) {
        showSnackbar('Please fill in all required fields', 'error');
        return;
      }

      const token = localStorage.getItem('token');
      const method = editingService ? 'PUT' : 'POST';
      const url = editingService
        ? `http://localhost:4001/api/services/opd/${editingService.id}`
        : 'http://localhost:4001/api/services/opd';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Failed to save service');
      }

      const data = await response.json();

      if (editingService) {
        setServices(services.map(service =>
          service.id === editingService.id ? data.service : service
        ));
        showSnackbar('Service updated successfully', 'success');
      } else {
        setServices([...services, data.service]);
        showSnackbar('Service created successfully', 'success');
      }

      setDialogOpen(false);
    } catch (error) {
      console.error('Error saving service:', error);
      showSnackbar('Error saving service', 'error');
    }
  };

  const handleToggleStatus = async (serviceId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      const token = localStorage.getItem('token');

      const response = await fetch(`http://localhost:4001/api/services/opd/${serviceId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) {
        throw new Error('Failed to update service status');
      }

      setServices(services.map(service =>
        service.id === serviceId ? { ...service, status: newStatus } : service
      ));
      showSnackbar(`Service ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`, 'success');
    } catch (error) {
      console.error('Error updating service status:', error);
      showSnackbar('Error updating service status', 'error');
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'default';
      case 'suspended': return 'error';
      default: return 'default';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'consultation': return <WorkIcon />;
      case 'procedure': return <AssessmentIcon />;
      case 'diagnostic': return <AssessmentIcon />;
      case 'surgery': return <HospitalIcon />;
      case 'therapy': return <ServiceIcon />;
      case 'vaccination': return <ServiceIcon />;
      default: return <ServiceIcon />;
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'consultation': return 'primary';
      case 'procedure': return 'info';
      case 'diagnostic': return 'warning';
      case 'surgery': return 'error';
      case 'therapy': return 'success';
      case 'vaccination': return 'secondary';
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
              OPD Services Management
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Manage outpatient services, procedures, and their configurations
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<ServiceIcon />}
            onClick={handleCreateService}
            size="large"
            sx={{
              borderRadius: 2,
              px: 3,
              py: 1.5,
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            Add New Service
          </Button>
        </Box>

        {/* Statistics Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, borderLeft: 4, borderLeftColor: 'primary.main' }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ServiceIcon color="primary" />
                  <Typography variant="h4" component="div" color="primary.main">
                    {services.length}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Total Services
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, borderLeft: 4, borderLeftColor: 'success.main' }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <HospitalIcon color="success" />
                  <Typography variant="h4" component="div" color="success.main">
                    {services.filter(s => s.status === 'active').length}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Active Services
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, borderLeft: 4, borderLeftColor: 'warning.main' }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CalendarIcon color="warning" />
                  <Typography variant="h4" component="div" color="warning.main">
                    {services.reduce((acc, s) => acc + (s.totalBookings || 0), 0)}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Total Bookings
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, borderLeft: 4, borderLeftColor: 'info.main' }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <MoneyIcon color="info" />
                  <Typography variant="h4" component="div" color="info.main">
                    ₹{(services.reduce((acc, s) => acc + (s.monthlyRevenue || 0), 0) / 100000).toFixed(1)}L
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Monthly Revenue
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
                  placeholder="Search services..."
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
                  <InputLabel>Category Filter</InputLabel>
                  <Select
                    value={categoryFilter}
                    label="Category Filter"
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="all">All Categories</MenuItem>
                    {serviceCategories.map((category) => (
                      <MenuItem key={category} value={category}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, textTransform: 'capitalize' }}>
                          {getCategoryIcon(category)}
                          {category}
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

        {/* Services Table */}
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: 'grey.50' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Service Details</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Category & Department</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Pricing & Duration</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Requirements</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Performance</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <Typography>Loading services...</Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredServices.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">No services found</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredServices
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((service) => (
                      <TableRow key={service.id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar
                              sx={{
                                bgcolor: `${getCategoryColor(service.category)}.main`,
                                width: 48,
                                height: 48
                              }}
                            >
                              {getCategoryIcon(service.category)}
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle2" fontWeight={600}>
                                {service.serviceName}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {service.serviceCode}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {service.description}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Chip
                              icon={getCategoryIcon(service.category)}
                              label={service.category}
                              size="small"
                              color={getCategoryColor(service.category)}
                              sx={{ mb: 0.5, textTransform: 'capitalize' }}
                            />
                            <Typography variant="body2" color="text.secondary">
                              {service.department}
                            </Typography>
                            {service.subCategory && (
                              <Typography variant="caption" color="text.secondary">
                                {service.subCategory}
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight={500}>
                              ₹{service.price}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Duration: {service.defaultDuration} min
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Tax: {service.taxRate}%
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight={500}>
                              {service.qualificationRequired}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Room: {service.roomTypeRequired}
                            </Typography>
                            {service.equipmentRequired?.length > 0 && (
                              <Typography variant="caption" color="text.secondary" display="block">
                                Equipment: {service.equipmentRequired.slice(0, 2).join(', ')}
                                {service.equipmentRequired.length > 2 && '...'}
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                              <CalendarIcon fontSize="small" color="action" />
                              <Typography variant="body2">{service.totalBookings || 0} bookings</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                              <MoneyIcon fontSize="small" color="action" />
                              <Typography variant="body2">₹{(service.monthlyRevenue || 0) / 1000}k</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <StarIcon fontSize="small" color="warning" />
                              <Typography variant="body2">{service.averageRating || 0}/5</Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Chip
                              label={service.status}
                              color={getStatusColor(service.status)}
                              size="small"
                              variant="outlined"
                            />
                            <FormControlLabel
                              control={
                                <Switch
                                  size="small"
                                  checked={service.status === 'active'}
                                  onChange={() => handleToggleStatus(service.id, service.status)}
                                />
                              }
                              label=""
                              sx={{ m: 0 }}
                            />
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                            <Tooltip title="Edit Service">
                              <IconButton
                                size="small"
                                onClick={() => handleEditService(service)}
                                sx={{ color: 'primary.main' }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete Service">
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteService(service.id)}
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
            count={filteredServices.length}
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

        {/* Add/Edit Service Dialog */}
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          maxWidth="lg"
          fullWidth
          PaperProps={{ sx: { borderRadius: 2 } }}
        >
          <DialogTitle sx={{ pb: 1 }}>
            <Typography variant="h6" component="div">
              {editingService ? 'Edit Service' : 'Add New Service'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {editingService ? 'Update service information and settings' : 'Create a new OPD service'}
            </Typography>
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 3 }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
              <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
                <Tab label="Basic Information" />
                <Tab label="Configuration" />
                <Tab label="Requirements" />
              </Tabs>
            </Box>

            {tabValue === 0 && (
              <Grid container spacing={3}>
                {/* Basic Information Tab */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Service Code *"
                    value={formData.serviceCode}
                    onChange={(e) => setFormData({ ...formData, serviceCode: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Service Name *"
                    value={formData.serviceName}
                    onChange={(e) => setFormData({ ...formData, serviceName: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    multiline
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Category *"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {serviceCategories.map((category) => (
                      <MenuItem key={category} value={category}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, textTransform: 'capitalize' }}>
                          {getCategoryIcon(category)}
                          {category}
                        </Box>
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Sub Category"
                    value={formData.subCategory}
                    onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Department *"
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
                    select
                    label="Status"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                    <MenuItem value="suspended">Suspended</MenuItem>
                  </TextField>
                </Grid>
              </Grid>
            )}

            {tabValue === 1 && (
              <Grid container spacing={3}>
                {/* Configuration Tab */}
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Default Duration (min)"
                    type="number"
                    value={formData.defaultDuration}
                    onChange={(e) => setFormData({ ...formData, defaultDuration: parseInt(e.target.value) || 0 })}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Price (₹)"
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Tax Rate (%)"
                    type="number"
                    value={formData.taxRate}
                    onChange={(e) => setFormData({ ...formData, taxRate: parseInt(e.target.value) || 0 })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.discountAllowed}
                        onChange={(e) => setFormData({ ...formData, discountAllowed: e.target.checked })}
                      />
                    }
                    label="Discount Allowed"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Max Discount (%)"
                    type="number"
                    value={formData.maxDiscountPercent}
                    onChange={(e) => setFormData({ ...formData, maxDiscountPercent: parseInt(e.target.value) || 0 })}
                    disabled={!formData.discountAllowed}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.requiresAppointment}
                        onChange={(e) => setFormData({ ...formData, requiresAppointment: e.target.checked })}
                      />
                    }
                    label="Requires Appointment"
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.allowWalkIn}
                        onChange={(e) => setFormData({ ...formData, allowWalkIn: e.target.checked })}
                      />
                    }
                    label="Allow Walk-in"
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.isEmergencyService}
                        onChange={(e) => setFormData({ ...formData, isEmergencyService: e.target.checked })}
                      />
                    }
                    label="Emergency Service"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.followUpRequired}
                        onChange={(e) => setFormData({ ...formData, followUpRequired: e.target.checked })}
                      />
                    }
                    label="Follow-up Required"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Follow-up Days"
                    type="number"
                    value={formData.followUpDays}
                    onChange={(e) => setFormData({ ...formData, followUpDays: parseInt(e.target.value) || 0 })}
                    disabled={!formData.followUpRequired}
                  />
                </Grid>
              </Grid>
            )}

            {tabValue === 2 && (
              <Grid container spacing={3}>
                {/* Requirements Tab */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Qualification Required"
                    value={formData.qualificationRequired}
                    onChange={(e) => setFormData({ ...formData, qualificationRequired: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Room Type Required"
                    value={formData.roomTypeRequired}
                    onChange={(e) => setFormData({ ...formData, roomTypeRequired: e.target.value })}
                  >
                    {roomTypes.map((room) => (
                      <MenuItem key={room} value={room}>
                        {room}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Instructions"
                    multiline
                    rows={3}
                    value={formData.instructions}
                    onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Contraindications"
                    multiline
                    rows={2}
                    value={formData.contraindications}
                    onChange={(e) => setFormData({ ...formData, contraindications: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Preparation Required"
                    multiline
                    rows={2}
                    value={formData.preparationRequired}
                    onChange={(e) => setFormData({ ...formData, preparationRequired: e.target.value })}
                  />
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <Divider />
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setDialogOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button
              onClick={handleSaveService}
              variant="contained"
              startIcon={editingService ? <EditIcon /> : <AddIcon />}
            >
              {editingService ? 'Update Service' : 'Create Service'}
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
          onClick={handleCreateService}
        >
          <ServiceIcon />
        </Fab>
      </Box>
    </MainLayout>
  );
};

export default OPDServicesPage;