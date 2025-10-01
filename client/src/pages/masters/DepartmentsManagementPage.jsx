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
  ListItemText,
  Checkbox,
  OutlinedInput,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Business as DepartmentIcon,
  LocalHospital as HospitalIcon,
  MedicalServices as ServiceIcon,
  People as PeopleIcon,
  Person as PersonIcon,
  AccountBalance as BuildingIcon,
  Room as RoomIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingUpIcon,
  Assessment as AssessmentIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Visibility as VisibilityIcon,
  Security as SecurityIcon,
  AttachMoney as MoneyIcon,
  Group as GroupIcon,
  HealthAndSafety as SafetyIcon,
  Psychology as PsychologyIcon,
  Healing as HealingIcon,
  Favorite as HeartIcon,
  RemoveRedEye as EyeIcon,
  Hearing as EarIcon,
  Face as FaceIcon,
  ChildCare as ChildIcon,
  PregnantWoman as PregnantIcon,
  Science as LabIcon,
  Biotech as BiotechIcon,
  Emergency as EmergencyIcon,
  AccessTime as TimeIcon,
  LocationOn as LocationIcon,
  Star as StarIcon,
} from '@mui/icons-material';
import { MainLayout } from '../../components/layout';

const DepartmentsManagementPage = () => {
  const [departments, setDepartments] = useState([]);
  const [filteredDepartments, setFilteredDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [tabValue, setTabValue] = useState(0);

  // Form state for Department Management
  const [formData, setFormData] = useState({
    departmentCode: '',
    departmentName: '',
    description: '',
    departmentType: 'clinical',
    category: 'medical',
    parentDepartment: '',
    headOfDepartment: '',
    assistantHead: '',
    totalStaff: 0,
    totalDoctors: 0,
    totalNurses: 0,
    totalBeds: 0,
    opdRooms: 0,
    ipdRooms: 0,
    floor: 1,
    wing: 'A',
    extension: '',
    email: '',
    establishedDate: new Date().toISOString().split('T')[0],
    operatingHours: '24x7',
    emergencyServices: false,
    consultationFee: 500,
    followUpFee: 300,
    specializations: [],
    equipment: [],
    services: [],
    certifications: [],
    accreditations: [],
    insuranceAccepted: true,
    tpaAccepted: true,
    onlineBooking: true,
    telemedicine: false,
    homeVisits: false,
    researchActivities: false,
    teachingDepartment: false,
    traineePositions: 0,
    budget: 0,
    revenue: 0,
    patientCapacity: 0,
    averagePatients: 0,
    waitingTime: 15,
    patientSatisfaction: 4.5,
    qualityRating: 4.0,
    complianceScore: 95,
    safetyRecord: 'excellent',
    cleanlinessRating: 4.8,
    equipmentStatus: 'good',
    maintenanceSchedule: 'monthly',
    emergencyProtocol: '',
    evacuationPlan: '',
    infectionControl: 'standard',
    wasteManagement: 'compliant',
    dataBackup: 'daily',
    securityLevel: 'standard',
    accessControl: 'keycard',
    cctv: true,
    fireSupression: true,
    status: 'active',
    isActive: true,
    notes: '',
    achievements: '',
    futureExpansions: ''
  });

  // Statistics data
  const [statistics, setStatistics] = useState({
    totalDepartments: 0,
    activeDepartments: 0,
    clinicalDepartments: 0,
    supportDepartments: 0,
    totalStaff: 0,
    totalBeds: 0,
    totalPatients: 0,
    averageSatisfaction: 0
  });

  // Department types with icons and colors
  const departmentTypes = [
    { value: 'clinical', label: 'Clinical Department', icon: <HospitalIcon />, color: 'primary' },
    { value: 'surgical', label: 'Surgical Department', icon: <HealingIcon />, color: 'error' },
    { value: 'diagnostic', label: 'Diagnostic Department', icon: <AssessmentIcon />, color: 'info' },
    { value: 'support', label: 'Support Department', icon: <GroupIcon />, color: 'secondary' },
    { value: 'administrative', label: 'Administrative Department', icon: <BuildingIcon />, color: 'warning' },
    { value: 'emergency', label: 'Emergency Department', icon: <EmergencyIcon />, color: 'error' },
    { value: 'specialty', label: 'Specialty Department', icon: <StarIcon />, color: 'success' },
    { value: 'research', label: 'Research Department', icon: <BiotechIcon />, color: 'info' }
  ];

  const categories = [
    'medical', 'surgical', 'pediatric', 'obstetrics', 'emergency', 'diagnostic',
    'therapeutic', 'rehabilitation', 'mental_health', 'oncology', 'cardiology',
    'neurology', 'orthopedics', 'radiology', 'pathology', 'pharmacy',
    'administration', 'support', 'research', 'education'
  ];

  const specializations = [
    'General Medicine', 'Cardiology', 'Neurology', 'Oncology', 'Pediatrics',
    'Obstetrics & Gynecology', 'Orthopedics', 'Dermatology', 'Ophthalmology',
    'ENT', 'Psychiatry', 'Anesthesiology', 'Radiology', 'Pathology',
    'Emergency Medicine', 'Family Medicine', 'Internal Medicine', 'Surgery',
    'Urology', 'Nephrology', 'Endocrinology', 'Gastroenterology', 'Pulmonology'
  ];

  const equipmentList = [
    'ECG Machine', 'X-Ray Machine', 'CT Scanner', 'MRI Machine', 'Ultrasound',
    'Defibrillator', 'Ventilator', 'Patient Monitor', 'Dialysis Machine',
    'Anesthesia Machine', 'Surgical Instruments', 'Laboratory Equipment',
    'Pharmacy Equipment', 'Rehabilitation Equipment', 'Emergency Cart',
    'Microscope', 'Centrifuge', 'Autoclave', 'Oxygen Concentrator', 'Wheelchairs'
  ];

  const servicesList = [
    'Consultation', 'Diagnosis', 'Treatment', 'Surgery', 'Emergency Care',
    'Preventive Care', 'Rehabilitation', 'Counseling', 'Health Screening',
    'Vaccination', 'Home Care', 'Telemedicine', 'Second Opinion',
    'Health Education', 'Research', 'Teaching', 'Training', 'Quality Assurance'
  ];

  // Mock data for Departments
  const mockDepartments = [
    {
      id: 1,
      departmentCode: 'DEPT-001',
      departmentName: 'General Medicine',
      departmentType: 'clinical',
      category: 'medical',
      headOfDepartment: 'Dr. John Smith',
      totalStaff: 25,
      totalDoctors: 8,
      totalNurses: 12,
      totalBeds: 40,
      floor: 2,
      wing: 'A',
      extension: '2001',
      email: 'genmedicine@hospital.com',
      operatingHours: '24x7',
      emergencyServices: true,
      consultationFee: 800,
      averagePatients: 150,
      patientSatisfaction: 4.3,
      status: 'active',
      establishedDate: '2018-01-15',
      lastUpdated: '2024-01-18'
    },
    {
      id: 2,
      departmentCode: 'DEPT-002',
      departmentName: 'Cardiology',
      departmentType: 'specialty',
      category: 'cardiology',
      headOfDepartment: 'Dr. Sarah Wilson',
      totalStaff: 18,
      totalDoctors: 6,
      totalNurses: 8,
      totalBeds: 20,
      floor: 3,
      wing: 'B',
      extension: '3001',
      email: 'cardiology@hospital.com',
      operatingHours: '08:00-18:00',
      emergencyServices: true,
      consultationFee: 1500,
      averagePatients: 80,
      patientSatisfaction: 4.7,
      status: 'active',
      establishedDate: '2019-03-10',
      lastUpdated: '2024-01-17'
    },
    {
      id: 3,
      departmentCode: 'DEPT-003',
      departmentName: 'Emergency Department',
      departmentType: 'emergency',
      category: 'emergency',
      headOfDepartment: 'Dr. Michael Brown',
      totalStaff: 35,
      totalDoctors: 12,
      totalNurses: 18,
      totalBeds: 25,
      floor: 1,
      wing: 'C',
      extension: '1001',
      email: 'emergency@hospital.com',
      operatingHours: '24x7',
      emergencyServices: true,
      consultationFee: 1000,
      averagePatients: 200,
      patientSatisfaction: 4.1,
      status: 'active',
      establishedDate: '2017-06-01',
      lastUpdated: '2024-01-16'
    },
    {
      id: 4,
      departmentCode: 'DEPT-004',
      departmentName: 'Pediatrics',
      departmentType: 'clinical',
      category: 'pediatric',
      headOfDepartment: 'Dr. Emily Davis',
      totalStaff: 22,
      totalDoctors: 7,
      totalNurses: 10,
      totalBeds: 30,
      floor: 2,
      wing: 'D',
      extension: '2002',
      email: 'pediatrics@hospital.com',
      operatingHours: '08:00-20:00',
      emergencyServices: false,
      consultationFee: 700,
      averagePatients: 120,
      patientSatisfaction: 4.6,
      status: 'active',
      establishedDate: '2018-08-20',
      lastUpdated: '2024-01-15'
    },
    {
      id: 5,
      departmentCode: 'DEPT-005',
      departmentName: 'Radiology',
      departmentType: 'diagnostic',
      category: 'diagnostic',
      headOfDepartment: 'Dr. Robert Taylor',
      totalStaff: 15,
      totalDoctors: 4,
      totalNurses: 6,
      totalBeds: 0,
      floor: 1,
      wing: 'B',
      extension: '1002',
      email: 'radiology@hospital.com',
      operatingHours: '24x7',
      emergencyServices: true,
      consultationFee: 600,
      averagePatients: 300,
      patientSatisfaction: 4.4,
      status: 'active',
      establishedDate: '2017-12-05',
      lastUpdated: '2024-01-14'
    },
    {
      id: 6,
      departmentCode: 'DEPT-006',
      departmentName: 'Obstetrics & Gynecology',
      departmentType: 'specialty',
      category: 'obstetrics',
      headOfDepartment: 'Dr. Lisa Anderson',
      totalStaff: 28,
      totalDoctors: 9,
      totalNurses: 14,
      totalBeds: 35,
      floor: 3,
      wing: 'A',
      extension: '3002',
      email: 'obgyn@hospital.com',
      operatingHours: '24x7',
      emergencyServices: true,
      consultationFee: 1200,
      averagePatients: 100,
      patientSatisfaction: 4.5,
      status: 'active',
      establishedDate: '2018-05-15',
      lastUpdated: '2024-01-13'
    },
    {
      id: 7,
      departmentCode: 'DEPT-007',
      departmentName: 'Pathology',
      departmentType: 'diagnostic',
      category: 'pathology',
      headOfDepartment: 'Dr. Mark Johnson',
      totalStaff: 12,
      totalDoctors: 3,
      totalNurses: 4,
      totalBeds: 0,
      floor: 1,
      wing: 'A',
      extension: '1003',
      email: 'pathology@hospital.com',
      operatingHours: '06:00-22:00',
      emergencyServices: true,
      consultationFee: 0,
      averagePatients: 500,
      patientSatisfaction: 4.2,
      status: 'active',
      establishedDate: '2017-09-10',
      lastUpdated: '2024-01-12'
    },
    {
      id: 8,
      departmentCode: 'DEPT-008',
      departmentName: 'Orthopedics',
      departmentType: 'surgical',
      category: 'orthopedics',
      headOfDepartment: 'Dr. David Wilson',
      totalStaff: 20,
      totalDoctors: 6,
      totalNurses: 9,
      totalBeds: 25,
      floor: 4,
      wing: 'A',
      extension: '4001',
      email: 'orthopedics@hospital.com',
      operatingHours: '08:00-18:00',
      emergencyServices: false,
      consultationFee: 1100,
      averagePatients: 90,
      patientSatisfaction: 4.4,
      status: 'active',
      establishedDate: '2019-01-20',
      lastUpdated: '2024-01-11'
    }
  ];

  useEffect(() => {
    fetchDepartments();
    calculateStatistics();
  }, []);

  useEffect(() => {
    filterDepartments();
  }, [departments, searchTerm, typeFilter, statusFilter]);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      // In real implementation, this would be an API call
      // const response = await fetch('http://localhost:4001/api/departments');
      // const data = await response.json();
      // setDepartments(data.departments);

      // For now, using mock data
      setTimeout(() => {
        setDepartments(mockDepartments);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error fetching departments:', error);
      setSnackbar({
        open: true,
        message: 'Error fetching departments',
        severity: 'error'
      });
      setLoading(false);
    }
  };

  const calculateStatistics = () => {
    const stats = {
      totalDepartments: mockDepartments.length,
      activeDepartments: mockDepartments.filter(d => d.status === 'active').length,
      clinicalDepartments: mockDepartments.filter(d => d.departmentType === 'clinical').length,
      supportDepartments: mockDepartments.filter(d => d.departmentType === 'support').length,
      totalStaff: mockDepartments.reduce((sum, d) => sum + d.totalStaff, 0),
      totalBeds: mockDepartments.reduce((sum, d) => sum + d.totalBeds, 0),
      totalPatients: mockDepartments.reduce((sum, d) => sum + d.averagePatients, 0),
      averageSatisfaction: mockDepartments.reduce((sum, d) => sum + d.patientSatisfaction, 0) / mockDepartments.length
    };
    setStatistics(stats);
  };

  const filterDepartments = () => {
    let filtered = departments;

    if (searchTerm) {
      filtered = filtered.filter(dept =>
        dept.departmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dept.departmentCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dept.headOfDepartment.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dept.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(dept => dept.departmentType === typeFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(dept => dept.status === statusFilter);
    }

    setFilteredDepartments(filtered);
  };

  const handleAdd = () => {
    setEditingDepartment(null);
    setFormData({
      departmentCode: '',
      departmentName: '',
      description: '',
      departmentType: 'clinical',
      category: 'medical',
      parentDepartment: '',
      headOfDepartment: '',
      assistantHead: '',
      totalStaff: 0,
      totalDoctors: 0,
      totalNurses: 0,
      totalBeds: 0,
      opdRooms: 0,
      ipdRooms: 0,
      floor: 1,
      wing: 'A',
      extension: '',
      email: '',
      establishedDate: new Date().toISOString().split('T')[0],
      operatingHours: '24x7',
      emergencyServices: false,
      consultationFee: 500,
      followUpFee: 300,
      specializations: [],
      equipment: [],
      services: [],
      certifications: [],
      accreditations: [],
      insuranceAccepted: true,
      tpaAccepted: true,
      onlineBooking: true,
      telemedicine: false,
      homeVisits: false,
      researchActivities: false,
      teachingDepartment: false,
      traineePositions: 0,
      budget: 0,
      revenue: 0,
      patientCapacity: 0,
      averagePatients: 0,
      waitingTime: 15,
      patientSatisfaction: 4.5,
      qualityRating: 4.0,
      complianceScore: 95,
      safetyRecord: 'excellent',
      cleanlinessRating: 4.8,
      equipmentStatus: 'good',
      maintenanceSchedule: 'monthly',
      emergencyProtocol: '',
      evacuationPlan: '',
      infectionControl: 'standard',
      wasteManagement: 'compliant',
      dataBackup: 'daily',
      securityLevel: 'standard',
      accessControl: 'keycard',
      cctv: true,
      fireSupression: true,
      status: 'active',
      isActive: true,
      notes: '',
      achievements: '',
      futureExpansions: ''
    });
    setDialogOpen(true);
  };

  const handleEdit = (department) => {
    setEditingDepartment(department);
    setFormData(department);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingDepartment) {
        // Update existing department
        const updatedDepartments = departments.map(dept =>
          dept.id === editingDepartment.id ? { ...formData, id: editingDepartment.id } : dept
        );
        setDepartments(updatedDepartments);
        setSnackbar({
          open: true,
          message: 'Department updated successfully',
          severity: 'success'
        });
      } else {
        // Add new department
        const newDepartment = {
          ...formData,
          id: Date.now(),
          lastUpdated: new Date().toISOString().split('T')[0]
        };
        setDepartments([...departments, newDepartment]);
        setSnackbar({
          open: true,
          message: 'Department added successfully',
          severity: 'success'
        });
      }
      setDialogOpen(false);
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Error saving department',
        severity: 'error'
      });
    }
  };

  const handleDelete = async (departmentId) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        const updatedDepartments = departments.filter(dept => dept.id !== departmentId);
        setDepartments(updatedDepartments);
        setSnackbar({
          open: true,
          message: 'Department deleted successfully',
          severity: 'success'
        });
      } catch (error) {
        setSnackbar({
          open: true,
          message: 'Error deleting department',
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

  const getDepartmentTypeIcon = (type) => {
    const deptType = departmentTypes.find(dt => dt.value === type);
    return deptType ? deptType.icon : <DepartmentIcon />;
  };

  const getDepartmentTypeLabel = (type) => {
    const deptType = departmentTypes.find(dt => dt.value === type);
    return deptType ? deptType.label : type;
  };

  const getDepartmentTypeColor = (type) => {
    const deptType = departmentTypes.find(dt => dt.value === type);
    return deptType ? deptType.color : 'default';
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
              Departments Management
            </Typography>
            <Typography variant="subtitle1" color="textSecondary">
              Manage hospital departments, staff allocation, and department operations
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAdd}
            size="large"
          >
            Add Department
          </Button>
        </Box>

        {/* Statistics Cards */}
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} sm={6} md={3}>
            <StatisticsCard
              title="Total Departments"
              value={statistics.totalDepartments}
              icon={<DepartmentIcon />}
              color="primary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatisticsCard
              title="Total Staff"
              value={statistics.totalStaff}
              icon={<PeopleIcon />}
              color="info"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatisticsCard
              title="Total Beds"
              value={statistics.totalBeds}
              icon={<HospitalIcon />}
              color="warning"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatisticsCard
              title="Avg. Satisfaction"
              value={`${statistics.averageSatisfaction.toFixed(1)}/5`}
              icon={<StarIcon />}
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
                placeholder="Search departments..."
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
                <InputLabel>Department Type</InputLabel>
                <Select
                  value={typeFilter}
                  label="Department Type"
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <MenuItem value="all">All Types</MenuItem>
                  {departmentTypes.map((type) => (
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

        {/* Departments Table */}
        <Paper>
          {loading && <LinearProgress />}
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Department Details</TableCell>
                  <TableCell>Type & Category</TableCell>
                  <TableCell>Head of Department</TableCell>
                  <TableCell align="center">Staff</TableCell>
                  <TableCell align="center">Beds</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell align="right">Consultation Fee</TableCell>
                  <TableCell align="center">Satisfaction</TableCell>
                  <TableCell align="center">Status</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredDepartments
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((department) => (
                    <TableRow key={department.id} hover>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          {getDepartmentTypeIcon(department.departmentType)}
                          <Box ml={1}>
                            <Typography variant="body2" fontWeight="bold">
                              {department.departmentName}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              {department.departmentCode}
                            </Typography>
                            {department.emergencyServices && (
                              <Chip
                                size="small"
                                label="Emergency"
                                color="error"
                                icon={<EmergencyIcon />}
                                sx={{ ml: 1 }}
                              />
                            )}
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={getDepartmentTypeLabel(department.departmentType)}
                          color={getDepartmentTypeColor(department.departmentType)}
                          variant="outlined"
                        />
                        <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                          {department.category.replace('_', ' ').toUpperCase()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {department.headOfDepartment}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          Ext: {department.extension}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Box>
                          <Typography variant="body2">
                            <strong>{department.totalStaff}</strong> Total
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            Doctors: {department.totalDoctors}
                          </Typography>
                          <Typography variant="caption" color="textSecondary" display="block">
                            Nurses: {department.totalNurses}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2" fontWeight="medium">
                          {department.totalBeds}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          Floor {department.floor}, Wing {department.wing}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {department.operatingHours}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight="medium">
                          {department.consultationFee > 0 ? formatCurrency(department.consultationFee) : 'Free'}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Box display="flex" alignItems="center" justifyContent="center">
                          <StarIcon color="warning" fontSize="small" />
                          <Typography variant="body2" sx={{ ml: 0.5 }}>
                            {department.patientSatisfaction.toFixed(1)}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          size="small"
                          label={department.status}
                          color={getStatusColor(department.status)}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="View Details">
                          <IconButton size="small" color="info">
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit Department">
                          <IconButton size="small" onClick={() => handleEdit(department)}>
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Department">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDelete(department.id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                {filteredDepartments.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={10} align="center" sx={{ py: 3 }}>
                      <Typography variant="body1" color="textSecondary">
                        No departments found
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
            count={filteredDepartments.length}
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
            {editingDepartment ? 'Edit Department' : 'Add New Department'}
          </DialogTitle>
          <DialogContent>
            <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
              <Tab label="Basic Information" />
              <Tab label="Staff & Resources" />
              <Tab label="Services & Operations" />
              <Tab label="Performance & Quality" />
            </Tabs>

            {/* Basic Information Tab */}
            <TabPanel value={tabValue} index={0}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Department Code"
                    value={formData.departmentCode}
                    onChange={(e) => handleInputChange('departmentCode', e.target.value)}
                    margin="normal"
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Department Name"
                    value={formData.departmentName}
                    onChange={(e) => handleInputChange('departmentName', e.target.value)}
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
                    <InputLabel>Department Type</InputLabel>
                    <Select
                      value={formData.departmentType}
                      label="Department Type"
                      onChange={(e) => handleInputChange('departmentType', e.target.value)}
                    >
                      {departmentTypes.map((type) => (
                        <MenuItem key={type.value} value={type.value}>
                          {type.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Category</InputLabel>
                    <Select
                      value={formData.category}
                      label="Category"
                      onChange={(e) => handleInputChange('category', e.target.value)}
                    >
                      {categories.map((cat) => (
                        <MenuItem key={cat} value={cat}>
                          {cat.replace('_', ' ').toUpperCase()}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Head of Department"
                    value={formData.headOfDepartment}
                    onChange={(e) => handleInputChange('headOfDepartment', e.target.value)}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Assistant Head"
                    value={formData.assistantHead}
                    onChange={(e) => handleInputChange('assistantHead', e.target.value)}
                    margin="normal"
                  />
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
                  <TextField
                    fullWidth
                    label="Extension"
                    value={formData.extension}
                    onChange={(e) => handleInputChange('extension', e.target.value)}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Established Date"
                    type="date"
                    value={formData.establishedDate}
                    onChange={(e) => handleInputChange('establishedDate', e.target.value)}
                    margin="normal"
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Operating Hours"
                    value={formData.operatingHours}
                    onChange={(e) => handleInputChange('operatingHours', e.target.value)}
                    margin="normal"
                    placeholder="e.g., 24x7 or 08:00-18:00"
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

            {/* Staff & Resources Tab */}
            <TabPanel value={tabValue} index={1}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Total Staff"
                    type="number"
                    value={formData.totalStaff}
                    onChange={(e) => handleInputChange('totalStaff', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0 }}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Total Doctors"
                    type="number"
                    value={formData.totalDoctors}
                    onChange={(e) => handleInputChange('totalDoctors', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0 }}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Total Nurses"
                    type="number"
                    value={formData.totalNurses}
                    onChange={(e) => handleInputChange('totalNurses', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0 }}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Total Beds"
                    type="number"
                    value={formData.totalBeds}
                    onChange={(e) => handleInputChange('totalBeds', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0 }}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="OPD Rooms"
                    type="number"
                    value={formData.opdRooms}
                    onChange={(e) => handleInputChange('opdRooms', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0 }}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="IPD Rooms"
                    type="number"
                    value={formData.ipdRooms}
                    onChange={(e) => handleInputChange('ipdRooms', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Budget (Annual)"
                    type="number"
                    value={formData.budget}
                    onChange={(e) => handleInputChange('budget', parseFloat(e.target.value))}
                    margin="normal"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Revenue (Annual)"
                    type="number"
                    value={formData.revenue}
                    onChange={(e) => handleInputChange('revenue', parseFloat(e.target.value))}
                    margin="normal"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Specializations</InputLabel>
                    <Select
                      multiple
                      value={formData.specializations}
                      onChange={(e) => handleInputChange('specializations', e.target.value)}
                      input={<OutlinedInput label="Specializations" />}
                      renderValue={(selected) => selected.join(', ')}
                    >
                      {specializations.map((spec) => (
                        <MenuItem key={spec} value={spec}>
                          <Checkbox checked={formData.specializations.indexOf(spec) > -1} />
                          <ListItemText primary={spec} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Equipment</InputLabel>
                    <Select
                      multiple
                      value={formData.equipment}
                      onChange={(e) => handleInputChange('equipment', e.target.value)}
                      input={<OutlinedInput label="Equipment" />}
                      renderValue={(selected) => selected.join(', ')}
                    >
                      {equipmentList.map((eq) => (
                        <MenuItem key={eq} value={eq}>
                          <Checkbox checked={formData.equipment.indexOf(eq) > -1} />
                          <ListItemText primary={eq} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Services & Operations Tab */}
            <TabPanel value={tabValue} index={2}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Consultation Fee"
                    type="number"
                    value={formData.consultationFee}
                    onChange={(e) => handleInputChange('consultationFee', parseFloat(e.target.value))}
                    margin="normal"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Follow-up Fee"
                    type="number"
                    value={formData.followUpFee}
                    onChange={(e) => handleInputChange('followUpFee', parseFloat(e.target.value))}
                    margin="normal"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Services Offered</InputLabel>
                    <Select
                      multiple
                      value={formData.services}
                      onChange={(e) => handleInputChange('services', e.target.value)}
                      input={<OutlinedInput label="Services Offered" />}
                      renderValue={(selected) => selected.join(', ')}
                    >
                      {servicesList.map((service) => (
                        <MenuItem key={service} value={service}>
                          <Checkbox checked={formData.services.indexOf(service) > -1} />
                          <ListItemText primary={service} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                    Service Features
                  </Typography>
                  <Box display="flex" gap={2} flexWrap="wrap">
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.emergencyServices}
                          onChange={(e) => handleInputChange('emergencyServices', e.target.checked)}
                        />
                      }
                      label="Emergency Services"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.onlineBooking}
                          onChange={(e) => handleInputChange('onlineBooking', e.target.checked)}
                        />
                      }
                      label="Online Booking"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.telemedicine}
                          onChange={(e) => handleInputChange('telemedicine', e.target.checked)}
                        />
                      }
                      label="Telemedicine"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.homeVisits}
                          onChange={(e) => handleInputChange('homeVisits', e.target.checked)}
                        />
                      }
                      label="Home Visits"
                    />
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                    Academic & Research
                  </Typography>
                  <Box display="flex" gap={2} flexWrap="wrap">
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.teachingDepartment}
                          onChange={(e) => handleInputChange('teachingDepartment', e.target.checked)}
                        />
                      }
                      label="Teaching Department"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.researchActivities}
                          onChange={(e) => handleInputChange('researchActivities', e.target.checked)}
                        />
                      }
                      label="Research Activities"
                    />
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
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Emergency Protocol"
                    value={formData.emergencyProtocol}
                    onChange={(e) => handleInputChange('emergencyProtocol', e.target.value)}
                    margin="normal"
                    multiline
                    rows={3}
                  />
                </Grid>
              </Grid>
            </TabPanel>

            {/* Performance & Quality Tab */}
            <TabPanel value={tabValue} index={3}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Average Daily Patients"
                    type="number"
                    value={formData.averagePatients}
                    onChange={(e) => handleInputChange('averagePatients', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Average Waiting Time (minutes)"
                    type="number"
                    value={formData.waitingTime}
                    onChange={(e) => handleInputChange('waitingTime', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Patient Satisfaction (1-5)"
                    type="number"
                    value={formData.patientSatisfaction}
                    onChange={(e) => handleInputChange('patientSatisfaction', parseFloat(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0, max: 5, step: 0.1 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Quality Rating (1-5)"
                    type="number"
                    value={formData.qualityRating}
                    onChange={(e) => handleInputChange('qualityRating', parseFloat(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0, max: 5, step: 0.1 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Compliance Score (%)"
                    type="number"
                    value={formData.complianceScore}
                    onChange={(e) => handleInputChange('complianceScore', parseInt(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0, max: 100 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Safety Record</InputLabel>
                    <Select
                      value={formData.safetyRecord}
                      label="Safety Record"
                      onChange={(e) => handleInputChange('safetyRecord', e.target.value)}
                    >
                      <MenuItem value="excellent">Excellent</MenuItem>
                      <MenuItem value="good">Good</MenuItem>
                      <MenuItem value="average">Average</MenuItem>
                      <MenuItem value="needs_improvement">Needs Improvement</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Cleanliness Rating (1-5)"
                    type="number"
                    value={formData.cleanlinessRating}
                    onChange={(e) => handleInputChange('cleanlinessRating', parseFloat(e.target.value))}
                    margin="normal"
                    inputProps={{ min: 0, max: 5, step: 0.1 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Equipment Status</InputLabel>
                    <Select
                      value={formData.equipmentStatus}
                      label="Equipment Status"
                      onChange={(e) => handleInputChange('equipmentStatus', e.target.value)}
                    >
                      <MenuItem value="excellent">Excellent</MenuItem>
                      <MenuItem value="good">Good</MenuItem>
                      <MenuItem value="average">Average</MenuItem>
                      <MenuItem value="needs_repair">Needs Repair</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Achievements"
                    value={formData.achievements}
                    onChange={(e) => handleInputChange('achievements', e.target.value)}
                    margin="normal"
                    multiline
                    rows={3}
                    placeholder="Awards, certifications, recognitions..."
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Future Expansion Plans"
                    value={formData.futureExpansions}
                    onChange={(e) => handleInputChange('futureExpansions', e.target.value)}
                    margin="normal"
                    multiline
                    rows={3}
                    placeholder="Planned improvements, new services, equipment upgrades..."
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Additional Notes"
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    margin="normal"
                    multiline
                    rows={2}
                  />
                </Grid>
              </Grid>
            </TabPanel>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} variant="contained">
              {editingDepartment ? 'Update' : 'Add'} Department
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

export default DepartmentsManagementPage;