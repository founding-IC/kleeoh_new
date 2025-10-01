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
  Badge,
  LinearProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  LocalHospital as IPDIcon,
  KingBed as BedIcon,
  MedicalServices as ServiceIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingUpIcon,
  People as PatientsIcon,
  Assessment as AssessmentIcon,
  Star as StarIcon,
  AttachMoney as MoneyIcon,
  CalendarToday as CalendarIcon,
  Category as CategoryIcon,
  Hotel as RoomIcon,
  LocalPharmacy as PharmacyIcon,
  Healing as TreatmentIcon,
  Visibility as VisibilityIcon,
  Security as SecurityIcon,
  Timer as DurationIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Emergency as EmergencyIcon,
  Wc as GenderIcon,
  AccessTime as TimeIcon,
} from '@mui/icons-material';
import { MainLayout } from '../../components/layout';

const IPDServicesPage = () => {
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

  // Form state for IPD Services
  const [formData, setFormData] = useState({
    serviceCode: '',
    serviceName: '',
    description: '',
    category: 'admission',
    subCategory: '',
    department: 'general_medicine',
    defaultStayDuration: 3,
    perDayCharge: 0,
    packagePrice: 0,
    roomType: 'general_ward',
    bedCategory: 'standard',
    nursingCharges: 0,
    doctorCharges: 0,
    medicineCharges: 0,
    investigationCharges: 0,
    otherCharges: 0,
    taxRate: 18,
    discountAllowed: true,
    maxDiscountPercent: 10,
    isEmergencyService: false,
    requiresPreAuthorization: false,
    insuranceCovered: true,
    specialEquipmentRequired: [],
    nurseCareLevel: 'standard',
    dietaryRequirements: 'regular',
    visitingHours: '10:00-20:00',
    maxVisitorsAllowed: 2,
    admissionCriteria: '',
    dischargeCriteria: '',
    contraindications: '',
    instructions: '',
    preparationRequired: '',
    followUpRequired: true,
    followUpDays: 7,
    complicationRisk: 'low',
    minimumStay: 1,
    maximumStay: 30,
    requiresSurgicalTeam: false,
    requiresAnesthesia: false,
    requiresICU: false,
    genderSpecific: 'both',
    ageGroup: 'all',
    priority: 'routine',
    status: 'active',
    isActive: true
  });

  // Statistics data
  const [statistics, setStatistics] = useState({
    totalServices: 0,
    activeServices: 0,
    emergencyServices: 0,
    packageServices: 0,
    averageStayDuration: 0,
    averageDailyCharge: 0,
    totalAdmissions: 0,
    occupancyRate: 0
  });

  // Categories for IPD Services
  const categories = [
    { value: 'admission', label: 'General Admission', icon: <BedIcon /> },
    { value: 'surgery', label: 'Surgical Procedures', icon: <TreatmentIcon /> },
    { value: 'maternity', label: 'Maternity Services', icon: <GenderIcon /> },
    { value: 'pediatric', label: 'Pediatric Care', icon: <PatientsIcon /> },
    { value: 'icu', label: 'ICU/Critical Care', icon: <EmergencyIcon /> },
    { value: 'dialysis', label: 'Dialysis', icon: <ServiceIcon /> },
    { value: 'oncology', label: 'Oncology', icon: <TreatmentIcon /> },
    { value: 'cardiology', label: 'Cardiology', icon: <ServiceIcon /> },
    { value: 'orthopedic', label: 'Orthopedic', icon: <TreatmentIcon /> },
    { value: 'rehabilitation', label: 'Rehabilitation', icon: <TreatmentIcon /> },
    { value: 'psychiatric', label: 'Psychiatric', icon: <ServiceIcon /> },
    { value: 'emergency', label: 'Emergency Admission', icon: <EmergencyIcon /> }
  ];

  const departments = [
    'general_medicine', 'general_surgery', 'cardiology', 'neurology',
    'orthopedics', 'gynecology', 'pediatrics', 'oncology', 'urology',
    'ent', 'ophthalmology', 'dermatology', 'psychiatry', 'anesthesiology',
    'radiology', 'pathology', 'emergency', 'icu', 'nicu', 'dialysis'
  ];

  const roomTypes = [
    { value: 'general_ward', label: 'General Ward', price: 500 },
    { value: 'semi_private', label: 'Semi Private', price: 1000 },
    { value: 'private', label: 'Private Room', price: 1500 },
    { value: 'deluxe', label: 'Deluxe Room', price: 2500 },
    { value: 'suite', label: 'Suite', price: 5000 },
    { value: 'icu', label: 'ICU', price: 3000 },
    { value: 'nicu', label: 'NICU', price: 4000 },
    { value: 'isolation', label: 'Isolation Room', price: 2000 }
  ];

  // Mock data for IPD Services
  const mockServices = [
    {
      id: 1,
      serviceCode: 'IPD001',
      serviceName: 'General Medicine Admission',
      category: 'admission',
      department: 'general_medicine',
      roomType: 'general_ward',
      perDayCharge: 1500,
      packagePrice: 0,
      defaultStayDuration: 3,
      status: 'active',
      isEmergencyService: false,
      totalAdmissions: 245,
      averageStay: 3.2,
      occupancyRate: 78,
      lastUpdated: '2024-01-15'
    },
    {
      id: 2,
      serviceCode: 'IPD002',
      serviceName: 'Cardiac Surgery Package',
      category: 'surgery',
      department: 'cardiology',
      roomType: 'private',
      perDayCharge: 0,
      packagePrice: 250000,
      defaultStayDuration: 7,
      status: 'active',
      isEmergencyService: true,
      totalAdmissions: 48,
      averageStay: 8.5,
      occupancyRate: 92,
      lastUpdated: '2024-01-14'
    },
    {
      id: 3,
      serviceCode: 'IPD003',
      serviceName: 'Maternity Delivery Normal',
      category: 'maternity',
      department: 'gynecology',
      roomType: 'semi_private',
      perDayCharge: 2000,
      packagePrice: 15000,
      defaultStayDuration: 2,
      status: 'active',
      isEmergencyService: false,
      totalAdmissions: 156,
      averageStay: 2.1,
      occupancyRate: 85,
      lastUpdated: '2024-01-16'
    },
    {
      id: 4,
      serviceCode: 'IPD004',
      serviceName: 'ICU Critical Care',
      category: 'icu',
      department: 'icu',
      roomType: 'icu',
      perDayCharge: 8000,
      packagePrice: 0,
      defaultStayDuration: 5,
      status: 'active',
      isEmergencyService: true,
      totalAdmissions: 89,
      averageStay: 6.8,
      occupancyRate: 95,
      lastUpdated: '2024-01-17'
    },
    {
      id: 5,
      serviceCode: 'IPD005',
      serviceName: 'Pediatric Admission',
      category: 'pediatric',
      department: 'pediatrics',
      roomType: 'semi_private',
      perDayCharge: 1800,
      packagePrice: 0,
      defaultStayDuration: 4,
      status: 'active',
      isEmergencyService: false,
      totalAdmissions: 132,
      averageStay: 3.8,
      occupancyRate: 72,
      lastUpdated: '2024-01-13'
    },
    {
      id: 6,
      serviceCode: 'IPD006',
      serviceName: 'Orthopedic Surgery',
      category: 'surgery',
      department: 'orthopedics',
      roomType: 'private',
      perDayCharge: 3500,
      packagePrice: 85000,
      defaultStayDuration: 5,
      status: 'active',
      isEmergencyService: false,
      totalAdmissions: 67,
      averageStay: 5.2,
      occupancyRate: 88,
      lastUpdated: '2024-01-12'
    },
    {
      id: 7,
      serviceCode: 'IPD007',
      serviceName: 'Dialysis Treatment',
      category: 'dialysis',
      department: 'dialysis',
      roomType: 'dialysis_unit',
      perDayCharge: 2500,
      packagePrice: 0,
      defaultStayDuration: 1,
      status: 'active',
      isEmergencyService: false,
      totalAdmissions: 234,
      averageStay: 0.5,
      occupancyRate: 76,
      lastUpdated: '2024-01-18'
    },
    {
      id: 8,
      serviceCode: 'IPD008',
      serviceName: 'Oncology Treatment',
      category: 'oncology',
      department: 'oncology',
      roomType: 'private',
      perDayCharge: 4000,
      packagePrice: 0,
      defaultStayDuration: 10,
      status: 'active',
      isEmergencyService: false,
      totalAdmissions: 78,
      averageStay: 12.3,
      occupancyRate: 90,
      lastUpdated: '2024-01-11'
    }
  ];

  useEffect(() => {
    fetchServices();
    calculateStatistics();
  }, []);

  useEffect(() => {
    filterServices();
  }, [services, searchTerm, categoryFilter, statusFilter]);

  const fetchServices = async () => {
    setLoading(true);
    try {
      // In real implementation, this would be an API call
      // const response = await fetch('http://localhost:4001/api/services/ipd');
      // const data = await response.json();
      // setServices(data.services);

      // For now, using mock data
      setTimeout(() => {
        setServices(mockServices);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error fetching IPD services:', error);
      setSnackbar({
        open: true,
        message: 'Error fetching IPD services',
        severity: 'error'
      });
      setLoading(false);
    }
  };

  const calculateStatistics = () => {
    const stats = {
      totalServices: mockServices.length,
      activeServices: mockServices.filter(s => s.status === 'active').length,
      emergencyServices: mockServices.filter(s => s.isEmergencyService).length,
      packageServices: mockServices.filter(s => s.packagePrice > 0).length,
      averageStayDuration: mockServices.reduce((sum, s) => sum + s.averageStay, 0) / mockServices.length,
      averageDailyCharge: mockServices.reduce((sum, s) => sum + s.perDayCharge, 0) / mockServices.length,
      totalAdmissions: mockServices.reduce((sum, s) => sum + s.totalAdmissions, 0),
      occupancyRate: mockServices.reduce((sum, s) => sum + s.occupancyRate, 0) / mockServices.length
    };
    setStatistics(stats);
  };

  const filterServices = () => {
    let filtered = services;

    if (searchTerm) {
      filtered = filtered.filter(service =>
        service.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.serviceCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.department.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(service => service.category === categoryFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(service => service.status === statusFilter);
    }

    setFilteredServices(filtered);
  };

  const handleAdd = () => {
    setEditingService(null);
    setFormData({
      serviceCode: '',
      serviceName: '',
      description: '',
      category: 'admission',
      subCategory: '',
      department: 'general_medicine',
      defaultStayDuration: 3,
      perDayCharge: 0,
      packagePrice: 0,
      roomType: 'general_ward',
      bedCategory: 'standard',
      nursingCharges: 0,
      doctorCharges: 0,
      medicineCharges: 0,
      investigationCharges: 0,
      otherCharges: 0,
      taxRate: 18,
      discountAllowed: true,
      maxDiscountPercent: 10,
      isEmergencyService: false,
      requiresPreAuthorization: false,
      insuranceCovered: true,
      specialEquipmentRequired: [],
      nurseCareLevel: 'standard',
      dietaryRequirements: 'regular',
      visitingHours: '10:00-20:00',
      maxVisitorsAllowed: 2,
      admissionCriteria: '',
      dischargeCriteria: '',
      contraindications: '',
      instructions: '',
      preparationRequired: '',
      followUpRequired: true,
      followUpDays: 7,
      complicationRisk: 'low',
      minimumStay: 1,
      maximumStay: 30,
      requiresSurgicalTeam: false,
      requiresAnesthesia: false,
      requiresICU: false,
      genderSpecific: 'both',
      ageGroup: 'all',
      priority: 'routine',
      status: 'active',
      isActive: true
    });
    setDialogOpen(true);
  };

  const handleEdit = (service) => {
    setEditingService(service);
    setFormData(service);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingService) {
        // Update existing service
        const updatedServices = services.map(service =>
          service.id === editingService.id ? { ...formData, id: editingService.id } : service
        );
        setServices(updatedServices);
        setSnackbar({
          open: true,
          message: 'IPD service updated successfully',
          severity: 'success'
        });
      } else {
        // Add new service
        const newService = {
          ...formData,
          id: Date.now(),
          totalAdmissions: 0,
          averageStay: formData.defaultStayDuration,
          occupancyRate: 0,
          lastUpdated: new Date().toISOString().split('T')[0]
        };
        setServices([...services, newService]);
        setSnackbar({
          open: true,
          message: 'IPD service added successfully',
          severity: 'success'
        });
      }
      setDialogOpen(false);
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Error saving IPD service',
        severity: 'error'
      });
    }
  };

  const handleDelete = async (serviceId) => {
    if (window.confirm('Are you sure you want to delete this IPD service?')) {
      try {
        const updatedServices = services.filter(service => service.id !== serviceId);
        setServices(updatedServices);
        setSnackbar({
          open: true,
          message: 'IPD service deleted successfully',
          severity: 'success'
        });
      } catch (error) {
        setSnackbar({
          open: true,
          message: 'Error deleting IPD service',
          severity: 'error'
        });
      }
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const getCategoryIcon = (category) => {
    const cat = categories.find(c => c.value === category);
    return cat ? cat.icon : <ServiceIcon />;
  };

  const getCategoryLabel = (category) => {
    const cat = categories.find(c => c.value === category);
    return cat ? cat.label : category;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'default';
      case 'suspended': return 'warning';
      default: return 'default';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const StatisticsCard = ({ title, value, icon, color = 'primary', subtitle }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="h6">
              {title}
            </Typography>
            <Typography variant="h4" component="h2" color={color}>
              {value}
            </Typography>
            {subtitle && (
              <Typography color="textSecondary" variant="body2">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Avatar sx={{ bgcolor: `${color}.main`, width: 56, height: 56 }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  return (
    <MainLayout>
      <Box sx={{ flexGrow: 1, p: 3 }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              IPD Services Management
            </Typography>
            <Typography variant="subtitle1" color="textSecondary">
              Manage inpatient department services, room categories, and pricing
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAdd}
            size="large"
          >
            Add IPD Service
          </Button>
        </Box>

        {/* Statistics Cards */}
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} sm={6} md={3}>
            <StatisticsCard
              title="Total Services"
              value={statistics.totalServices}
              icon={<ServiceIcon />}
              color="primary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatisticsCard
              title="Active Services"
              value={statistics.activeServices}
              icon={<CheckIcon />}
              color="success"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatisticsCard
              title="Avg. Stay Duration"
              value={`${statistics.averageStayDuration.toFixed(1)} days`}
              icon={<DurationIcon />}
              color="info"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatisticsCard
              title="Avg. Occupancy"
              value={`${statistics.occupancyRate.toFixed(1)}%`}
              icon={<TrendingUpIcon />}
              color="warning"
            />
          </Grid>
        </Grid>

        {/* Filters and Search */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search IPD services..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={categoryFilter}
                  label="Category"
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <MenuItem value="all">All Categories</MenuItem>
                  {categories.map((category) => (
                    <MenuItem key={category.value} value={category.value}>
                      {category.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                  <MenuItem value="suspended">Suspended</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterIcon />}
                onClick={() => {
                  setSearchTerm('');
                  setCategoryFilter('all');
                  setStatusFilter('all');
                }}
              >
                Clear
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Services Table */}
        <Paper>
          {loading && <LinearProgress />}
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Service Code</TableCell>
                  <TableCell>Service Name</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Department</TableCell>
                  <TableCell>Room Type</TableCell>
                  <TableCell align="right">Per Day Charge</TableCell>
                  <TableCell align="right">Package Price</TableCell>
                  <TableCell align="center">Avg. Stay</TableCell>
                  <TableCell align="center">Occupancy</TableCell>
                  <TableCell align="center">Status</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredServices
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((service) => (
                    <TableRow key={service.id} hover>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          {getCategoryIcon(service.category)}
                          <Box ml={1}>
                            <Typography variant="body2" fontWeight="bold">
                              {service.serviceCode}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {service.serviceName}
                        </Typography>
                        {service.isEmergencyService && (
                          <Chip
                            size="small"
                            label="Emergency"
                            color="error"
                            icon={<EmergencyIcon />}
                          />
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={getCategoryLabel(service.category)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                          {service.department.replace('_', ' ')}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={service.roomType.replace('_', ' ')}
                          color="info"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight="medium">
                          {service.perDayCharge > 0 ? formatCurrency(service.perDayCharge) : '-'}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight="medium">
                          {service.packagePrice > 0 ? formatCurrency(service.packagePrice) : '-'}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">
                          {service.averageStay} days
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Box display="flex" alignItems="center" justifyContent="center">
                          <Typography variant="body2" sx={{ mr: 1 }}>
                            {service.occupancyRate}%
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={service.occupancyRate}
                            sx={{ width: 40, height: 4 }}
                            color={service.occupancyRate > 80 ? 'success' : 'primary'}
                          />
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          label={service.status}
                          color={getStatusColor(service.status)}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="View Details">
                          <IconButton size="small" color="info">
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit Service">
                          <IconButton size="small" onClick={() => handleEdit(service)}>
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Service">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDelete(service.id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                {filteredServices.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={11} align="center" sx={{ py: 3 }}>
                      <Typography variant="body1" color="textSecondary">
                        No IPD services found
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={filteredServices.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </Paper>

        {/* Add/Edit Dialog */}
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          maxWidth="lg"
          fullWidth
        >
          <DialogTitle>
            {editingService ? 'Edit IPD Service' : 'Add New IPD Service'}
          </DialogTitle>
          <DialogContent>
            <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
              <Tab label="Basic Information" />
              <Tab label="Pricing & Charges" />
              <Tab label="Clinical Details" />
              <Tab label="Room & Care" />
            </Tabs>

            {/* Basic Information Tab */}
            <TabPanel value={tabValue} index={0}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Service Code"
                    value={formData.serviceCode}
                    onChange={(e) => handleInputChange('serviceCode', e.target.value)}
                    margin="normal"
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Service Name"
                    value={formData.serviceName}
                    onChange={(e) => handleInputChange('serviceName', e.target.value)}
                    margin="normal"
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    margin="normal"
                    multiline
                    rows={3}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Category</InputLabel>
                    <Select
                      value={formData.category}
                      label="Category"
                      onChange={(e) => handleInputChange('category', e.target.value)}
                    >
                      {categories.map((category) => (
                        <MenuItem key={category.value} value={category.value}>
                          {category.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Department</InputLabel>
                    <Select
                      value={formData.department}
                      label="Department"
                      onChange={(e) => handleInputChange('department', e.target.value)}
                    >
                      {departments.map((dept) => (
                        <MenuItem key={dept} value={dept}>
                          {dept.replace('_', ' ').toUpperCase()}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Default Stay Duration (Days)"
                    type="number"
                    value={formData.defaultStayDuration}
                    onChange={(e) => handleInputChange('defaultStayDuration', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 1, max: 365 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={formData.status}
                      label="Status"
                      onChange={(e) => handleInputChange('status', e.target.value)}
                    >
                      <MenuItem value="active">Active</MenuItem>
                      <MenuItem value="inactive">Inactive</MenuItem>
                      <MenuItem value="suspended">Suspended</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <Box display="flex" gap={2}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.isEmergencyService}
                          onChange={(e) => handleInputChange('isEmergencyService', e.target.checked)}
                        />
                      }
                      label="Emergency Service"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.requiresPreAuthorization}
                          onChange={(e) => handleInputChange('requiresPreAuthorization', e.target.checked)}
                        />
                      }
                      label="Requires Pre-Authorization"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.insuranceCovered}
                          onChange={(e) => handleInputChange('insuranceCovered', e.target.checked)}
                        />
                      }
                      label="Insurance Covered"
                    />
                  </Box>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Pricing & Charges Tab */}
            <TabPanel value={tabValue} index={1}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Per Day Charge"
                    type="number"
                    value={formData.perDayCharge}
                    onChange={(e) => handleInputChange('perDayCharge', parseFloat(e.target.value))}
                    margin="normal"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Package Price"
                    type="number"
                    value={formData.packagePrice}
                    onChange={(e) => handleInputChange('packagePrice', parseFloat(e.target.value))}
                    margin="normal"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Nursing Charges"
                    type="number"
                    value={formData.nursingCharges}
                    onChange={(e) => handleInputChange('nursingCharges', parseFloat(e.target.value))}
                    margin="normal"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Doctor Charges"
                    type="number"
                    value={formData.doctorCharges}
                    onChange={(e) => handleInputChange('doctorCharges', parseFloat(e.target.value))}
                    margin="normal"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Medicine Charges"
                    type="number"
                    value={formData.medicineCharges}
                    onChange={(e) => handleInputChange('medicineCharges', parseFloat(e.target.value))}
                    margin="normal"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Investigation Charges"
                    type="number"
                    value={formData.investigationCharges}
                    onChange={(e) => handleInputChange('investigationCharges', parseFloat(e.target.value))}
                    margin="normal"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Tax Rate (%)"
                    type="number"
                    value={formData.taxRate}
                    onChange={(e) => handleInputChange('taxRate', parseFloat(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0, max: 100 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Max Discount (%)"
                    type="number"
                    value={formData.maxDiscountPercent}
                    onChange={(e) => handleInputChange('maxDiscountPercent', parseFloat(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0, max: 100 }}
                    disabled={!formData.discountAllowed}
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.discountAllowed}
                        onChange={(e) => handleInputChange('discountAllowed', e.target.checked)}
                      />
                    }
                    label="Discount Allowed"
                  />
                </Grid>
              </Grid>
            </TabPanel>

            {/* Clinical Details Tab */}
            <TabPanel value={tabValue} index={2}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Admission Criteria"
                    value={formData.admissionCriteria}
                    onChange={(e) => handleInputChange('admissionCriteria', e.target.value)}
                    margin="normal"
                    multiline
                    rows={3}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Discharge Criteria"
                    value={formData.dischargeCriteria}
                    onChange={(e) => handleInputChange('dischargeCriteria', e.target.value)}
                    margin="normal"
                    multiline
                    rows={3}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Contraindications"
                    value={formData.contraindications}
                    onChange={(e) => handleInputChange('contraindications', e.target.value)}
                    margin="normal"
                    multiline
                    rows={2}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Complication Risk</InputLabel>
                    <Select
                      value={formData.complicationRisk}
                      label="Complication Risk"
                      onChange={(e) => handleInputChange('complicationRisk', e.target.value)}
                    >
                      <MenuItem value="low">Low</MenuItem>
                      <MenuItem value="medium">Medium</MenuItem>
                      <MenuItem value="high">High</MenuItem>
                      <MenuItem value="critical">Critical</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Priority</InputLabel>
                    <Select
                      value={formData.priority}
                      label="Priority"
                      onChange={(e) => handleInputChange('priority', e.target.value)}
                    >
                      <MenuItem value="routine">Routine</MenuItem>
                      <MenuItem value="urgent">Urgent</MenuItem>
                      <MenuItem value="emergency">Emergency</MenuItem>
                      <MenuItem value="elective">Elective</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <Box display="flex" gap={2} flexWrap="wrap">
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.requiresSurgicalTeam}
                          onChange={(e) => handleInputChange('requiresSurgicalTeam', e.target.checked)}
                        />
                      }
                      label="Requires Surgical Team"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.requiresAnesthesia}
                          onChange={(e) => handleInputChange('requiresAnesthesia', e.target.checked)}
                        />
                      }
                      label="Requires Anesthesia"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.requiresICU}
                          onChange={(e) => handleInputChange('requiresICU', e.target.checked)}
                        />
                      }
                      label="Requires ICU"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.followUpRequired}
                          onChange={(e) => handleInputChange('followUpRequired', e.target.checked)}
                        />
                      }
                      label="Follow-up Required"
                    />
                  </Box>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Room & Care Tab */}
            <TabPanel value={tabValue} index={3}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Room Type</InputLabel>
                    <Select
                      value={formData.roomType}
                      label="Room Type"
                      onChange={(e) => handleInputChange('roomType', e.target.value)}
                    >
                      {roomTypes.map((room) => (
                        <MenuItem key={room.value} value={room.value}>
                          {room.label} - ₹{room.price}/day
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Nurse Care Level</InputLabel>
                    <Select
                      value={formData.nurseCareLevel}
                      label="Nurse Care Level"
                      onChange={(e) => handleInputChange('nurseCareLevel', e.target.value)}
                    >
                      <MenuItem value="basic">Basic Care</MenuItem>
                      <MenuItem value="standard">Standard Care</MenuItem>
                      <MenuItem value="intensive">Intensive Care</MenuItem>
                      <MenuItem value="critical">Critical Care</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Visiting Hours"
                    value={formData.visitingHours}
                    onChange={(e) => handleInputChange('visitingHours', e.target.value)}
                    margin="normal"
                    placeholder="e.g., 10:00-20:00"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Max Visitors Allowed"
                    type="number"
                    value={formData.maxVisitorsAllowed}
                    onChange={(e) => handleInputChange('maxVisitorsAllowed', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0, max: 10 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Minimum Stay (Days)"
                    type="number"
                    value={formData.minimumStay}
                    onChange={(e) => handleInputChange('minimumStay', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 1 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Maximum Stay (Days)"
                    type="number"
                    value={formData.maximumStay}
                    onChange={(e) => handleInputChange('maximumStay', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 1 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Gender Specific</InputLabel>
                    <Select
                      value={formData.genderSpecific}
                      label="Gender Specific"
                      onChange={(e) => handleInputChange('genderSpecific', e.target.value)}
                    >
                      <MenuItem value="both">Both</MenuItem>
                      <MenuItem value="male">Male Only</MenuItem>
                      <MenuItem value="female">Female Only</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Age Group</InputLabel>
                    <Select
                      value={formData.ageGroup}
                      label="Age Group"
                      onChange={(e) => handleInputChange('ageGroup', e.target.value)}
                    >
                      <MenuItem value="all">All Ages</MenuItem>
                      <MenuItem value="pediatric">Pediatric (0-18)</MenuItem>
                      <MenuItem value="adult">Adult (18-65)</MenuItem>
                      <MenuItem value="geriatric">Geriatric (65+)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Special Instructions"
                    value={formData.instructions}
                    onChange={(e) => handleInputChange('instructions', e.target.value)}
                    margin="normal"
                    multiline
                    rows={3}
                  />
                </Grid>
              </Grid>
            </TabPanel>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} variant="contained">
              {editingService ? 'Update' : 'Add'} Service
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
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>

        {/* Floating Action Button */}
        <Fab
          color="primary"
          aria-label="add"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          onClick={handleAdd}
        >
          <AddIcon />
        </Fab>
      </Box>
    </MainLayout>
  );
};

export default IPDServicesPage;