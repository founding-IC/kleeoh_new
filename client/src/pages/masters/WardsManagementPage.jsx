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
  Box as MuiBox,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Domain as WardIcon,
  KingBed as BedIcon,
  MedicalServices as ServiceIcon,
  People as PeopleIcon,
  LocalHospital as HospitalIcon,
  Room as RoomIcon,
  Hotel as HotelIcon,
  Wc as WcIcon,
  Security as SecurityIcon,
  Visibility as VisibilityIcon,
  TrendingUp as TrendingUpIcon,
  Assessment as AssessmentIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  LocalPharmacy as PharmacyIcon,
  Schedule as ScheduleIcon,
  Emergency as EmergencyIcon,
  Healing as HealingIcon,
  AccessTime as TimeIcon,
  Group as GroupIcon,
  HealthAndSafety as SafetyIcon,
  AcUnit as AcIcon,
  Wifi as WifiIcon,
  Tv as TvIcon,
  LocalParking as ParkingIcon,
} from '@mui/icons-material';
import { MainLayout } from '../../components/layout';

const WardsManagementPage = () => {
  const [wards, setWards] = useState([]);
  const [filteredWards, setFilteredWards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingWard, setEditingWard] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [tabValue, setTabValue] = useState(0);

  // Form state for Ward Management
  const [formData, setFormData] = useState({
    wardCode: '',
    wardName: '',
    description: '',
    wardType: 'general',
    department: 'general_medicine',
    floor: 1,
    wing: 'A',
    totalBeds: 20,
    occupiedBeds: 0,
    availableBeds: 20,
    blockedBeds: 0,
    maintenanceBeds: 0,
    nursesRequired: 4,
    doctorsAssigned: 2,
    wardIncharge: '',
    contactNumber: '',
    emergencyContact: '',
    operatingHours: '24x7',
    visitingHours: '10:00-20:00',
    maxVisitorsPerPatient: 2,
    amenities: [],
    specialFacilities: [],
    genderSpecific: 'both',
    ageGroup: 'all',
    isolationCapable: false,
    icuLevel: false,
    hasOxygenSupply: true,
    hasSuctionPoints: true,
    hasVentilatorSupport: false,
    hasMonitoringSystem: true,
    airConditioned: true,
    wifiAvailable: true,
    tvAvailable: true,
    attachedBathroom: true,
    nursingStation: true,
    medicineStorage: true,
    emergencyEquipment: true,
    wheelchairAccessible: true,
    fireExit: true,
    cctv: true,
    intercomSystem: true,
    centralizedGasSupply: false,
    vacuumSystem: false,
    nursCallSystem: true,
    maintenanceSchedule: 'weekly',
    cleaningSchedule: 'daily',
    infectionControlProtocol: 'standard',
    admissionCriteria: '',
    dischargeCriteria: '',
    specialInstructions: '',
    emergencyProcedures: '',
    costPerDay: 500,
    insuranceAccepted: true,
    tpaAccepted: true,
    status: 'active',
    isActive: true,
    establishedDate: new Date().toISOString().split('T')[0],
    lastRenovation: '',
    capacity: 'normal',
    covidCapable: false,
    quarantineWard: false
  });

  // Statistics data
  const [statistics, setStatistics] = useState({
    totalWards: 0,
    activeWards: 0,
    totalBeds: 0,
    occupiedBeds: 0,
    availableBeds: 0,
    averageOccupancy: 0,
    criticalWards: 0,
    maintenanceWards: 0
  });

  // Ward types with configuration
  const wardTypes = [
    { value: 'general', label: 'General Ward', icon: <WardIcon />, color: 'primary' },
    { value: 'private', label: 'Private Ward', icon: <RoomIcon />, color: 'success' },
    { value: 'semi_private', label: 'Semi-Private Ward', icon: <HotelIcon />, color: 'info' },
    { value: 'icu', label: 'ICU', icon: <EmergencyIcon />, color: 'error' },
    { value: 'nicu', label: 'NICU', icon: <HealingIcon />, color: 'warning' },
    { value: 'emergency', label: 'Emergency Ward', icon: <EmergencyIcon />, color: 'error' },
    { value: 'maternity', label: 'Maternity Ward', icon: <WcIcon />, color: 'secondary' },
    { value: 'pediatric', label: 'Pediatric Ward', icon: <PeopleIcon />, color: 'info' },
    { value: 'surgical', label: 'Surgical Ward', icon: <ServiceIcon />, color: 'primary' },
    { value: 'cardiac', label: 'Cardiac Ward', icon: <HealingIcon />, color: 'error' },
    { value: 'orthopedic', label: 'Orthopedic Ward', icon: <HealingIcon />, color: 'success' },
    { value: 'oncology', label: 'Oncology Ward', icon: <HealingIcon />, color: 'warning' },
    { value: 'isolation', label: 'Isolation Ward', icon: <SecurityIcon />, color: 'error' },
    { value: 'dialysis', label: 'Dialysis Ward', icon: <ServiceIcon />, color: 'info' },
    { value: 'recovery', label: 'Recovery Ward', icon: <HealingIcon />, color: 'success' }
  ];

  const departments = [
    'general_medicine', 'general_surgery', 'cardiology', 'neurology',
    'orthopedics', 'gynecology', 'pediatrics', 'oncology', 'urology',
    'ent', 'ophthalmology', 'dermatology', 'psychiatry', 'anesthesiology',
    'radiology', 'pathology', 'emergency', 'icu', 'nicu', 'dialysis',
    'physiotherapy', 'rehabilitation', 'palliative_care'
  ];

  const amenitiesList = [
    'Air Conditioning', 'WiFi', 'Television', 'Refrigerator', 'Microwave',
    'Water Heater', 'Intercom', 'Telephone', 'Wardrobe', 'Side Table',
    'Patient Locker', 'Visitor Chair', 'Reading Light', 'Privacy Curtains',
    'Hand Sanitizer', 'Wheelchair Access', 'Emergency Call Button'
  ];

  const specialFacilitiesList = [
    'Oxygen Supply', 'Suction Points', 'Ventilator Support', 'Monitoring System',
    'Defibrillator', 'Crash Cart', 'Central Gas Supply', 'Vacuum System',
    'Nurse Call System', 'CCTV Monitoring', 'Fire Suppression System',
    'Emergency Generator', 'Isolation Capability', 'Negative Pressure',
    'HEPA Filtration', 'UV Sterilization', 'Automated Dispensers'
  ];

  // Mock data for Wards
  const mockWards = [
    {
      id: 1,
      wardCode: 'WRD-001',
      wardName: 'General Medicine Ward A',
      wardType: 'general',
      department: 'general_medicine',
      floor: 2,
      wing: 'A',
      totalBeds: 25,
      occupiedBeds: 18,
      availableBeds: 7,
      blockedBeds: 0,
      occupancyRate: 72,
      wardIncharge: 'Sr. Nurse Mary',
      nursesRequired: 6,
      doctorsAssigned: 3,
      status: 'active',
      genderSpecific: 'both',
      costPerDay: 800,
      hasOxygenSupply: true,
      airConditioned: true,
      establishedDate: '2020-01-15',
      lastUpdated: '2024-01-18'
    },
    {
      id: 2,
      wardCode: 'WRD-002',
      wardName: 'ICU Critical Care',
      wardType: 'icu',
      department: 'icu',
      floor: 3,
      wing: 'B',
      totalBeds: 12,
      occupiedBeds: 11,
      availableBeds: 1,
      blockedBeds: 0,
      occupancyRate: 92,
      wardIncharge: 'Dr. Sarah Johnson',
      nursesRequired: 12,
      doctorsAssigned: 4,
      status: 'active',
      genderSpecific: 'both',
      costPerDay: 5000,
      hasOxygenSupply: true,
      airConditioned: true,
      establishedDate: '2019-06-10',
      lastUpdated: '2024-01-17'
    },
    {
      id: 3,
      wardCode: 'WRD-003',
      wardName: 'Maternity Ward',
      wardType: 'maternity',
      department: 'gynecology',
      floor: 2,
      wing: 'C',
      totalBeds: 20,
      occupiedBeds: 14,
      availableBeds: 6,
      blockedBeds: 0,
      occupancyRate: 70,
      wardIncharge: 'Nurse Jennifer',
      nursesRequired: 8,
      doctorsAssigned: 2,
      status: 'active',
      genderSpecific: 'female',
      costPerDay: 1200,
      hasOxygenSupply: true,
      airConditioned: true,
      establishedDate: '2020-03-20',
      lastUpdated: '2024-01-16'
    },
    {
      id: 4,
      wardCode: 'WRD-004',
      wardName: 'Pediatric Ward',
      wardType: 'pediatric',
      department: 'pediatrics',
      floor: 1,
      wing: 'A',
      totalBeds: 18,
      occupiedBeds: 12,
      availableBeds: 6,
      blockedBeds: 0,
      occupancyRate: 67,
      wardIncharge: 'Nurse Patricia',
      nursesRequired: 6,
      doctorsAssigned: 2,
      status: 'active',
      genderSpecific: 'both',
      costPerDay: 900,
      hasOxygenSupply: true,
      airConditioned: true,
      establishedDate: '2020-05-12',
      lastUpdated: '2024-01-15'
    },
    {
      id: 5,
      wardCode: 'WRD-005',
      wardName: 'Surgical Ward B',
      wardType: 'surgical',
      department: 'general_surgery',
      floor: 3,
      wing: 'A',
      totalBeds: 22,
      occupiedBeds: 16,
      availableBeds: 4,
      blockedBeds: 2,
      occupancyRate: 73,
      wardIncharge: 'Sr. Nurse Robert',
      nursesRequired: 8,
      doctorsAssigned: 3,
      status: 'active',
      genderSpecific: 'both',
      costPerDay: 1000,
      hasOxygenSupply: true,
      airConditioned: true,
      establishedDate: '2019-11-08',
      lastUpdated: '2024-01-14'
    },
    {
      id: 6,
      wardCode: 'WRD-006',
      wardName: 'Private Deluxe Ward',
      wardType: 'private',
      department: 'general_medicine',
      floor: 4,
      wing: 'B',
      totalBeds: 10,
      occupiedBeds: 8,
      availableBeds: 2,
      blockedBeds: 0,
      occupancyRate: 80,
      wardIncharge: 'Nurse Michael',
      nursesRequired: 4,
      doctorsAssigned: 1,
      status: 'active',
      genderSpecific: 'both',
      costPerDay: 2500,
      hasOxygenSupply: true,
      airConditioned: true,
      establishedDate: '2021-02-14',
      lastUpdated: '2024-01-13'
    },
    {
      id: 7,
      wardCode: 'WRD-007',
      wardName: 'Cardiac Care Unit',
      wardType: 'cardiac',
      department: 'cardiology',
      floor: 3,
      wing: 'C',
      totalBeds: 15,
      occupiedBeds: 13,
      availableBeds: 2,
      blockedBeds: 0,
      occupancyRate: 87,
      wardIncharge: 'Nurse Emily',
      nursesRequired: 8,
      doctorsAssigned: 3,
      status: 'active',
      genderSpecific: 'both',
      costPerDay: 3000,
      hasOxygenSupply: true,
      airConditioned: true,
      establishedDate: '2020-08-22',
      lastUpdated: '2024-01-12'
    },
    {
      id: 8,
      wardCode: 'WRD-008',
      wardName: 'Isolation Ward COVID',
      wardType: 'isolation',
      department: 'emergency',
      floor: 5,
      wing: 'D',
      totalBeds: 16,
      occupiedBeds: 3,
      availableBeds: 13,
      blockedBeds: 0,
      occupancyRate: 19,
      wardIncharge: 'Dr. Wilson',
      nursesRequired: 10,
      doctorsAssigned: 2,
      status: 'active',
      genderSpecific: 'both',
      costPerDay: 2000,
      hasOxygenSupply: true,
      airConditioned: true,
      establishedDate: '2020-04-01',
      lastUpdated: '2024-01-11'
    }
  ];

  useEffect(() => {
    fetchWards();
    calculateStatistics();
  }, []);

  useEffect(() => {
    filterWards();
  }, [wards, searchTerm, typeFilter, statusFilter]);

  const fetchWards = async () => {
    setLoading(true);
    try {
      // In real implementation, this would be an API call
      // const response = await fetch('http://localhost:4001/api/wards');
      // const data = await response.json();
      // setWards(data.wards);

      // For now, using mock data
      setTimeout(() => {
        setWards(mockWards);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error fetching wards:', error);
      setSnackbar({
        open: true,
        message: 'Error fetching wards',
        severity: 'error'
      });
      setLoading(false);
    }
  };

  const calculateStatistics = () => {
    const stats = {
      totalWards: mockWards.length,
      activeWards: mockWards.filter(w => w.status === 'active').length,
      totalBeds: mockWards.reduce((sum, w) => sum + w.totalBeds, 0),
      occupiedBeds: mockWards.reduce((sum, w) => sum + w.occupiedBeds, 0),
      availableBeds: mockWards.reduce((sum, w) => sum + w.availableBeds, 0),
      averageOccupancy: mockWards.reduce((sum, w) => sum + w.occupancyRate, 0) / mockWards.length,
      criticalWards: mockWards.filter(w => w.occupancyRate > 90).length,
      maintenanceWards: mockWards.filter(w => w.status === 'maintenance').length
    };
    setStatistics(stats);
  };

  const filterWards = () => {
    let filtered = wards;

    if (searchTerm) {
      filtered = filtered.filter(ward =>
        ward.wardName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ward.wardCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ward.wardIncharge.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ward.department.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(ward => ward.wardType === typeFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(ward => ward.status === statusFilter);
    }

    setFilteredWards(filtered);
  };

  const handleAdd = () => {
    setEditingWard(null);
    setFormData({
      wardCode: '',
      wardName: '',
      description: '',
      wardType: 'general',
      department: 'general_medicine',
      floor: 1,
      wing: 'A',
      totalBeds: 20,
      occupiedBeds: 0,
      availableBeds: 20,
      blockedBeds: 0,
      maintenanceBeds: 0,
      nursesRequired: 4,
      doctorsAssigned: 2,
      wardIncharge: '',
      contactNumber: '',
      emergencyContact: '',
      operatingHours: '24x7',
      visitingHours: '10:00-20:00',
      maxVisitorsPerPatient: 2,
      amenities: [],
      specialFacilities: [],
      genderSpecific: 'both',
      ageGroup: 'all',
      isolationCapable: false,
      icuLevel: false,
      hasOxygenSupply: true,
      hasSuctionPoints: true,
      hasVentilatorSupport: false,
      hasMonitoringSystem: true,
      airConditioned: true,
      wifiAvailable: true,
      tvAvailable: true,
      attachedBathroom: true,
      nursingStation: true,
      medicineStorage: true,
      emergencyEquipment: true,
      wheelchairAccessible: true,
      fireExit: true,
      cctv: true,
      intercomSystem: true,
      centralizedGasSupply: false,
      vacuumSystem: false,
      nursCallSystem: true,
      maintenanceSchedule: 'weekly',
      cleaningSchedule: 'daily',
      infectionControlProtocol: 'standard',
      admissionCriteria: '',
      dischargeCriteria: '',
      specialInstructions: '',
      emergencyProcedures: '',
      costPerDay: 500,
      insuranceAccepted: true,
      tpaAccepted: true,
      status: 'active',
      isActive: true,
      establishedDate: new Date().toISOString().split('T')[0],
      lastRenovation: '',
      capacity: 'normal',
      covidCapable: false,
      quarantineWard: false
    });
    setDialogOpen(true);
  };

  const handleEdit = (ward) => {
    setEditingWard(ward);
    setFormData(ward);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingWard) {
        // Update existing ward
        const updatedWards = wards.map(ward =>
          ward.id === editingWard.id ? { ...formData, id: editingWard.id } : ward
        );
        setWards(updatedWards);
        setSnackbar({
          open: true,
          message: 'Ward updated successfully',
          severity: 'success'
        });
      } else {
        // Add new ward
        const newWard = {
          ...formData,
          id: Date.now(),
          occupancyRate: formData.totalBeds > 0 ? (formData.occupiedBeds / formData.totalBeds * 100) : 0,
          lastUpdated: new Date().toISOString().split('T')[0]
        };
        setWards([...wards, newWard]);
        setSnackbar({
          open: true,
          message: 'Ward added successfully',
          severity: 'success'
        });
      }
      setDialogOpen(false);
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Error saving ward',
        severity: 'error'
      });
    }
  };

  const handleDelete = async (wardId) => {
    if (window.confirm('Are you sure you want to delete this ward?')) {
      try {
        const updatedWards = wards.filter(ward => ward.id !== wardId);
        setWards(updatedWards);
        setSnackbar({
          open: true,
          message: 'Ward deleted successfully',
          severity: 'success'
        });
      } catch (error) {
        setSnackbar({
          open: true,
          message: 'Error deleting ward',
          severity: 'error'
        });
      }
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };

      // Auto-calculate available beds when total or occupied beds change
      if (field === 'totalBeds' || field === 'occupiedBeds' || field === 'blockedBeds' || field === 'maintenanceBeds') {
        const total = field === 'totalBeds' ? value : updated.totalBeds;
        const occupied = field === 'occupiedBeds' ? value : updated.occupiedBeds;
        const blocked = field === 'blockedBeds' ? value : updated.blockedBeds;
        const maintenance = field === 'maintenanceBeds' ? value : updated.maintenanceBeds;
        updated.availableBeds = Math.max(0, total - occupied - blocked - maintenance);
      }

      return updated;
    });
  };

  const getWardTypeIcon = (type) => {
    const wardType = wardTypes.find(wt => wt.value === type);
    return wardType ? wardType.icon : <WardIcon />;
  };

  const getWardTypeLabel = (type) => {
    const wardType = wardTypes.find(wt => wt.value === type);
    return wardType ? wardType.label : type;
  };

  const getWardTypeColor = (type) => {
    const wardType = wardTypes.find(wt => wt.value === type);
    return wardType ? wardType.color : 'default';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'default';
      case 'maintenance': return 'warning';
      case 'closed': return 'error';
      default: return 'default';
    }
  };

  const getOccupancyColor = (rate) => {
    if (rate >= 90) return 'error';
    if (rate >= 75) return 'warning';
    if (rate >= 50) return 'info';
    return 'success';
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
              Wards Management
            </Typography>
            <Typography variant="subtitle1" color="textSecondary">
              Manage hospital wards, bed allocation, and ward facilities
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAdd}
            size="large"
          >
            Add Ward
          </Button>
        </Box>

        {/* Statistics Cards */}
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} sm={6} md={3}>
            <StatisticsCard
              title="Total Wards"
              value={statistics.totalWards}
              icon={<WardIcon />}
              color="primary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatisticsCard
              title="Total Beds"
              value={statistics.totalBeds}
              icon={<BedIcon />}
              color="info"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatisticsCard
              title="Occupied Beds"
              value={statistics.occupiedBeds}
              icon={<PeopleIcon />}
              color="warning"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatisticsCard
              title="Avg. Occupancy"
              value={`${statistics.averageOccupancy.toFixed(1)}%`}
              icon={<TrendingUpIcon />}
              color="success"
            />
          </Grid>
        </Grid>

        {/* Filters and Search */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search wards..."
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
                <InputLabel>Ward Type</InputLabel>
                <Select
                  value={typeFilter}
                  label="Ward Type"
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <MenuItem value="all">All Types</MenuItem>
                  {wardTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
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
                  <MenuItem value="maintenance">Maintenance</MenuItem>
                  <MenuItem value="closed">Closed</MenuItem>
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
                  setTypeFilter('all');
                  setStatusFilter('all');
                }}
              >
                Clear
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Wards Table */}
        <Paper>
          {loading && <LinearProgress />}
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Ward Details</TableCell>
                  <TableCell>Type & Department</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell align="center">Bed Status</TableCell>
                  <TableCell align="center">Occupancy</TableCell>
                  <TableCell>Staff</TableCell>
                  <TableCell align="right">Cost/Day</TableCell>
                  <TableCell align="center">Status</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredWards
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((ward) => (
                    <TableRow key={ward.id} hover>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          {getWardTypeIcon(ward.wardType)}
                          <Box ml={1}>
                            <Typography variant="body2" fontWeight="bold">
                              {ward.wardName}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              {ward.wardCode}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={getWardTypeLabel(ward.wardType)}
                          color={getWardTypeColor(ward.wardType)}
                          variant="outlined"
                        />
                        <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                          {ward.department.replace('_', ' ').toUpperCase()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          Floor {ward.floor}, Wing {ward.wing}
                        </Typography>
                        {ward.genderSpecific !== 'both' && (
                          <Chip
                            size="small"
                            label={ward.genderSpecific}
                            color="secondary"
                            variant="outlined"
                            sx={{ mt: 0.5 }}
                          />
                        )}
                      </TableCell>
                      <TableCell align="center">
                        <Box>
                          <Typography variant="body2">
                            <strong>{ward.occupiedBeds}</strong>/{ward.totalBeds}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            Available: {ward.availableBeds}
                          </Typography>
                          {ward.blockedBeds > 0 && (
                            <Typography variant="caption" color="error" display="block">
                              Blocked: {ward.blockedBeds}
                            </Typography>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Box display="flex" alignItems="center" justifyContent="center" flexDirection="column">
                          <Typography variant="body2" sx={{ mb: 1 }}>
                            {ward.occupancyRate}%
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={ward.occupancyRate}
                            sx={{ width: 60, height: 6 }}
                            color={getOccupancyColor(ward.occupancyRate)}
                          />
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          Nurses: {ward.nursesRequired}
                        </Typography>
                        <Typography variant="body2">
                          Doctors: {ward.doctorsAssigned}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          IC: {ward.wardIncharge}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight="medium">
                          {formatCurrency(ward.costPerDay)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          label={ward.status}
                          color={getStatusColor(ward.status)}
                        />
                        <Box mt={0.5}>
                          {ward.hasOxygenSupply && (
                            <Tooltip title="Oxygen Supply">
                              <Chip size="small" label="O2" color="info" sx={{ mr: 0.5, fontSize: '0.6rem' }} />
                            </Tooltip>
                          )}
                          {ward.airConditioned && (
                            <Tooltip title="Air Conditioned">
                              <Chip size="small" label="AC" color="primary" sx={{ fontSize: '0.6rem' }} />
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="View Details">
                          <IconButton size="small" color="info">
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit Ward">
                          <IconButton size="small" onClick={() => handleEdit(ward)}>
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Ward">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDelete(ward.id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                {filteredWards.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 3 }}>
                      <Typography variant="body1" color="textSecondary">
                        No wards found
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
            count={filteredWards.length}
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
            {editingWard ? 'Edit Ward' : 'Add New Ward'}
          </DialogTitle>
          <DialogContent>
            <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
              <Tab label="Basic Information" />
              <Tab label="Bed Configuration" />
              <Tab label="Facilities & Amenities" />
              <Tab label="Staff & Operations" />
            </Tabs>

            {/* Basic Information Tab */}
            <TabPanel value={tabValue} index={0}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Ward Code"
                    value={formData.wardCode}
                    onChange={(e) => handleInputChange('wardCode', e.target.value)}
                    margin="normal"
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Ward Name"
                    value={formData.wardName}
                    onChange={(e) => handleInputChange('wardName', e.target.value)}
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
                    <InputLabel>Ward Type</InputLabel>
                    <Select
                      value={formData.wardType}
                      label="Ward Type"
                      onChange={(e) => handleInputChange('wardType', e.target.value)}
                    >
                      {wardTypes.map((type) => (
                        <MenuItem key={type.value} value={type.value}>
                          {type.label}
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
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Floor"
                    type="number"
                    value={formData.floor}
                    onChange={(e) => handleInputChange('floor', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 1, max: 20 }}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Wing"
                    value={formData.wing}
                    onChange={(e) => handleInputChange('wing', e.target.value)}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={4}>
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
                  <TextField
                    fullWidth
                    label="Cost Per Day"
                    type="number"
                    value={formData.costPerDay}
                    onChange={(e) => handleInputChange('costPerDay', parseFloat(e.target.value))}
                    margin="normal"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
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
                      <MenuItem value="maintenance">Maintenance</MenuItem>
                      <MenuItem value="closed">Closed</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Bed Configuration Tab */}
            <TabPanel value={tabValue} index={1}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Total Beds"
                    type="number"
                    value={formData.totalBeds}
                    onChange={(e) => handleInputChange('totalBeds', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 1 }}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Occupied Beds"
                    type="number"
                    value={formData.occupiedBeds}
                    onChange={(e) => handleInputChange('occupiedBeds', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0, max: formData.totalBeds }}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Blocked Beds"
                    type="number"
                    value={formData.blockedBeds}
                    onChange={(e) => handleInputChange('blockedBeds', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0 }}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Available Beds"
                    type="number"
                    value={formData.availableBeds}
                    margin="normal"
                    InputProps={{ readOnly: true }}
                    helperText="Auto-calculated"
                  />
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
                    label="Max Visitors Per Patient"
                    type="number"
                    value={formData.maxVisitorsPerPatient}
                    onChange={(e) => handleInputChange('maxVisitorsPerPatient', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0, max: 10 }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                    Bed Features
                  </Typography>
                  <Box display="flex" gap={2} flexWrap="wrap">
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.hasOxygenSupply}
                          onChange={(e) => handleInputChange('hasOxygenSupply', e.target.checked)}
                        />
                      }
                      label="Oxygen Supply"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.hasSuctionPoints}
                          onChange={(e) => handleInputChange('hasSuctionPoints', e.target.checked)}
                        />
                      }
                      label="Suction Points"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.hasVentilatorSupport}
                          onChange={(e) => handleInputChange('hasVentilatorSupport', e.target.checked)}
                        />
                      }
                      label="Ventilator Support"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.hasMonitoringSystem}
                          onChange={(e) => handleInputChange('hasMonitoringSystem', e.target.checked)}
                        />
                      }
                      label="Monitoring System"
                    />
                  </Box>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Facilities & Amenities Tab */}
            <TabPanel value={tabValue} index={2}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Basic Amenities
                  </Typography>
                  <Box display="flex" gap={2} flexWrap="wrap" mb={3}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.airConditioned}
                          onChange={(e) => handleInputChange('airConditioned', e.target.checked)}
                        />
                      }
                      label="Air Conditioned"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.wifiAvailable}
                          onChange={(e) => handleInputChange('wifiAvailable', e.target.checked)}
                        />
                      }
                      label="WiFi Available"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.tvAvailable}
                          onChange={(e) => handleInputChange('tvAvailable', e.target.checked)}
                        />
                      }
                      label="TV Available"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.attachedBathroom}
                          onChange={(e) => handleInputChange('attachedBathroom', e.target.checked)}
                        />
                      }
                      label="Attached Bathroom"
                    />
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Medical Facilities
                  </Typography>
                  <Box display="flex" gap={2} flexWrap="wrap" mb={3}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.nursingStation}
                          onChange={(e) => handleInputChange('nursingStation', e.target.checked)}
                        />
                      }
                      label="Nursing Station"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.medicineStorage}
                          onChange={(e) => handleInputChange('medicineStorage', e.target.checked)}
                        />
                      }
                      label="Medicine Storage"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.emergencyEquipment}
                          onChange={(e) => handleInputChange('emergencyEquipment', e.target.checked)}
                        />
                      }
                      label="Emergency Equipment"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.isolationCapable}
                          onChange={(e) => handleInputChange('isolationCapable', e.target.checked)}
                        />
                      }
                      label="Isolation Capable"
                    />
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Safety & Security
                  </Typography>
                  <Box display="flex" gap={2} flexWrap="wrap">
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.fireExit}
                          onChange={(e) => handleInputChange('fireExit', e.target.checked)}
                        />
                      }
                      label="Fire Exit"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.cctv}
                          onChange={(e) => handleInputChange('cctv', e.target.checked)}
                        />
                      }
                      label="CCTV"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.wheelchairAccessible}
                          onChange={(e) => handleInputChange('wheelchairAccessible', e.target.checked)}
                        />
                      }
                      label="Wheelchair Accessible"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.nursCallSystem}
                          onChange={(e) => handleInputChange('nursCallSystem', e.target.checked)}
                        />
                      }
                      label="Nurse Call System"
                    />
                  </Box>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Staff & Operations Tab */}
            <TabPanel value={tabValue} index={3}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Ward Incharge"
                    value={formData.wardIncharge}
                    onChange={(e) => handleInputChange('wardIncharge', e.target.value)}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Contact Number"
                    value={formData.contactNumber}
                    onChange={(e) => handleInputChange('contactNumber', e.target.value)}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Nurses Required"
                    type="number"
                    value={formData.nursesRequired}
                    onChange={(e) => handleInputChange('nursesRequired', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 1 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Doctors Assigned"
                    type="number"
                    value={formData.doctorsAssigned}
                    onChange={(e) => handleInputChange('doctorsAssigned', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 1 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Operating Hours"
                    value={formData.operatingHours}
                    onChange={(e) => handleInputChange('operatingHours', e.target.value)}
                    margin="normal"
                    placeholder="e.g., 24x7 or 08:00-20:00"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Cleaning Schedule</InputLabel>
                    <Select
                      value={formData.cleaningSchedule}
                      label="Cleaning Schedule"
                      onChange={(e) => handleInputChange('cleaningSchedule', e.target.value)}
                    >
                      <MenuItem value="daily">Daily</MenuItem>
                      <MenuItem value="twice_daily">Twice Daily</MenuItem>
                      <MenuItem value="weekly">Weekly</MenuItem>
                      <MenuItem value="monthly">Monthly</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Special Instructions"
                    value={formData.specialInstructions}
                    onChange={(e) => handleInputChange('specialInstructions', e.target.value)}
                    margin="normal"
                    multiline
                    rows={3}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Emergency Procedures"
                    value={formData.emergencyProcedures}
                    onChange={(e) => handleInputChange('emergencyProcedures', e.target.value)}
                    margin="normal"
                    multiline
                    rows={3}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Box display="flex" gap={2}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.insuranceAccepted}
                          onChange={(e) => handleInputChange('insuranceAccepted', e.target.checked)}
                        />
                      }
                      label="Insurance Accepted"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.tpaAccepted}
                          onChange={(e) => handleInputChange('tpaAccepted', e.target.checked)}
                        />
                      }
                      label="TPA Accepted"
                    />
                  </Box>
                </Grid>
              </Grid>
            </TabPanel>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} variant="contained">
              {editingWard ? 'Update' : 'Add'} Ward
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

export default WardsManagementPage;