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
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  FormGroup,
  Checkbox,
  Badge,
  Rating,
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
  MedicalServices as DoctorIcon,
  School as EducationIcon,
  Badge as LicenseIcon,
  Schedule as ScheduleIcon,
  MonetizationOn as FeeIcon,
  Star as StarIcon,
  CalendarToday as CalendarIcon,
  Timeline as ExperienceIcon,
  LocalHospital as SpecializationIcon,
  WorkspacePremium as CertificationIcon,
  Language as LanguageIcon,
  LocationOn as LocationIcon,
  Group as PatientIcon,
  TrendingUp as RatingIcon,
} from '@mui/icons-material';
import { MainLayout } from '../../components/layout';

const DoctorManagementPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [specializationFilter, setSpecializationFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [dialogTab, setDialogTab] = useState(0);

  // Form state
  const [formData, setFormData] = useState({
    title: 'Dr.',
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    mobilePrimary: '',
    mobileSecondary: '',
    specialization: '',
    subSpecialization: '',
    qualification: '',
    medicalDegrees: [],
    experienceYears: 0,
    licenseNumber: '',
    registrationNumber: '',
    consultationFee: 0,
    followUpFee: 0,
    emergencyFee: 0,
    languages: [],
    departments: [],
    workingDays: [],
    workingHours: { start: '09:00', end: '18:00' },
    appointmentDuration: 30,
    maxAppointmentsPerDay: 20,
    clinicAddress: '',
    biography: '',
    achievements: [],
    certifications: [],
    status: 'active',
    isConsultant: false,
    isVisiting: false,
    acceptsInsurance: true,
    telemedicineEnabled: false
  });

  const specializations = [
    'Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Gynecology',
    'Surgery', 'Medicine', 'Radiology', 'Pathology', 'Anesthesiology',
    'Dermatology', 'Psychiatry', 'Ophthalmology', 'ENT', 'Urology',
    'Gastroenterology', 'Pulmonology', 'Nephrology', 'Endocrinology', 'Oncology'
  ];

  const subSpecializations = {
    'Cardiology': ['Interventional Cardiology', 'Electrophysiology', 'Heart Failure', 'Preventive Cardiology'],
    'Surgery': ['Cardiac Surgery', 'Neurosurgery', 'Plastic Surgery', 'Vascular Surgery', 'Laparoscopic Surgery'],
    'Medicine': ['Critical Care', 'Infectious Diseases', 'Rheumatology', 'Geriatrics'],
    'Pediatrics': ['Neonatology', 'Pediatric Cardiology', 'Pediatric Surgery', 'Developmental Pediatrics']
  };

  const medicalDegreeOptions = [
    'MBBS', 'MD', 'MS', 'DNB', 'DM', 'MCh', 'FRCS', 'MRCP', 'FACS', 'FACC',
    'Fellowship', 'PhD', 'DSc'
  ];

  const languageOptions = [
    'English', 'Hindi', 'Gujarati', 'Bengali', 'Tamil', 'Telugu', 'Marathi',
    'Kannada', 'Malayalam', 'Punjabi', 'Urdu', 'French', 'German'
  ];

  const departmentOptions = [
    'OPD', 'IPD', 'Emergency', 'ICU', 'Operation Theatre', 'Consultation',
    'Day Care', 'Diagnostic Center'
  ];

  const weekDays = [
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
  ];

  // Load doctors on component mount
  useEffect(() => {
    fetchDoctors();
  }, []);

  // Filter doctors based on search and filters
  useEffect(() => {
    let filtered = doctors;

    if (searchTerm) {
      filtered = filtered.filter(doctor =>
        doctor.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doctor.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doctor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doctor.licenseNumber?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (specializationFilter !== 'all') {
      filtered = filtered.filter(doctor => doctor.specialization === specializationFilter);
    }

    if (availabilityFilter !== 'all') {
      if (availabilityFilter === 'available') {
        filtered = filtered.filter(doctor => doctor.status === 'active' && doctor.availability === 'available');
      } else if (availabilityFilter === 'busy') {
        filtered = filtered.filter(doctor => doctor.availability === 'busy');
      } else if (availabilityFilter === 'offline') {
        filtered = filtered.filter(doctor => doctor.status === 'inactive' || doctor.availability === 'offline');
      }
    }

    setFilteredDoctors(filtered);
  }, [doctors, searchTerm, specializationFilter, availabilityFilter]);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      // Mock API call - replace with actual API
      const mockDoctors = [
        {
          id: 1,
          title: 'Dr.',
          firstName: 'John',
          middleName: 'David',
          lastName: 'Smith',
          email: 'john.smith@hospital.com',
          mobilePrimary: '+1-555-0101',
          mobileSecondary: '+1-555-0102',
          specialization: 'Cardiology',
          subSpecialization: 'Interventional Cardiology',
          qualification: 'MD, DM Cardiology',
          medicalDegrees: ['MBBS', 'MD', 'DM'],
          experienceYears: 15,
          licenseNumber: 'MED12345',
          registrationNumber: 'REG67890',
          consultationFee: 1500,
          followUpFee: 1000,
          emergencyFee: 2500,
          languages: ['English', 'Hindi', 'Gujarati'],
          departments: ['OPD', 'IPD', 'Emergency'],
          workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          workingHours: { start: '09:00', end: '18:00' },
          appointmentDuration: 30,
          maxAppointmentsPerDay: 25,
          clinicAddress: '123 Medical Center, Downtown',
          biography: 'Experienced cardiologist with expertise in interventional procedures...',
          achievements: ['Best Doctor Award 2023', 'Published 50+ research papers'],
          certifications: ['Board Certified Cardiologist', 'Advanced Cardiac Life Support'],
          status: 'active',
          availability: 'available',
          rating: 4.8,
          totalPatients: 1250,
          totalAppointments: 2800,
          isConsultant: true,
          isVisiting: false,
          acceptsInsurance: true,
          telemedicineEnabled: true,
          lastLogin: '2024-09-30T10:30:00Z',
          joinedDate: '2020-01-15',
          profileImageUrl: null
        },
        {
          id: 2,
          title: 'Dr.',
          firstName: 'Sarah',
          middleName: 'Marie',
          lastName: 'Johnson',
          email: 'sarah.johnson@hospital.com',
          mobilePrimary: '+1-555-0201',
          specialization: 'Pediatrics',
          subSpecialization: 'Neonatology',
          qualification: 'MD Pediatrics, Fellowship Neonatology',
          medicalDegrees: ['MBBS', 'MD', 'Fellowship'],
          experienceYears: 12,
          licenseNumber: 'MED54321',
          registrationNumber: 'REG09876',
          consultationFee: 1200,
          followUpFee: 800,
          emergencyFee: 2000,
          languages: ['English', 'Hindi'],
          departments: ['OPD', 'IPD'],
          workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          workingHours: { start: '08:00', end: '16:00' },
          appointmentDuration: 20,
          maxAppointmentsPerDay: 30,
          clinicAddress: '456 Children Hospital, Uptown',
          biography: 'Dedicated pediatrician specializing in newborn care...',
          achievements: ['Excellence in Pediatric Care 2023'],
          certifications: ['Pediatric Advanced Life Support', 'Neonatal Resuscitation'],
          status: 'active',
          availability: 'busy',
          rating: 4.9,
          totalPatients: 980,
          totalAppointments: 2100,
          isConsultant: false,
          isVisiting: true,
          acceptsInsurance: true,
          telemedicineEnabled: false,
          lastLogin: '2024-09-30T08:15:00Z',
          joinedDate: '2021-03-10',
          profileImageUrl: null
        },
        {
          id: 3,
          title: 'Dr.',
          firstName: 'Michael',
          middleName: 'Robert',
          lastName: 'Davis',
          email: 'michael.davis@hospital.com',
          mobilePrimary: '+1-555-0301',
          specialization: 'Orthopedics',
          subSpecialization: '',
          qualification: 'MS Orthopedics',
          medicalDegrees: ['MBBS', 'MS'],
          experienceYears: 8,
          licenseNumber: 'MED98765',
          registrationNumber: 'REG54321',
          consultationFee: 1000,
          followUpFee: 600,
          emergencyFee: 1800,
          languages: ['English', 'Hindi', 'Tamil'],
          departments: ['OPD', 'Operation Theatre'],
          workingDays: ['Monday', 'Wednesday', 'Friday', 'Saturday'],
          workingHours: { start: '10:00', end: '19:00' },
          appointmentDuration: 25,
          maxAppointmentsPerDay: 20,
          clinicAddress: '789 Bone & Joint Clinic, Central',
          biography: 'Orthopedic surgeon with focus on sports injuries...',
          achievements: ['Young Surgeon Award 2022'],
          certifications: ['Arthroscopy Certification'],
          status: 'active',
          availability: 'available',
          rating: 4.6,
          totalPatients: 650,
          totalAppointments: 1400,
          isConsultant: false,
          isVisiting: false,
          acceptsInsurance: false,
          telemedicineEnabled: true,
          lastLogin: '2024-09-29T14:20:00Z',
          joinedDate: '2022-06-01',
          profileImageUrl: null
        }
      ];
      setDoctors(mockDoctors);
    } catch (error) {
      console.error('Error fetching doctors:', error);
      showSnackbar('Error loading doctors', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDoctor = () => {
    setEditingDoctor(null);
    setFormData({
      title: 'Dr.',
      firstName: '',
      middleName: '',
      lastName: '',
      email: '',
      mobilePrimary: '',
      mobileSecondary: '',
      specialization: '',
      subSpecialization: '',
      qualification: '',
      medicalDegrees: [],
      experienceYears: 0,
      licenseNumber: '',
      registrationNumber: '',
      consultationFee: 0,
      followUpFee: 0,
      emergencyFee: 0,
      languages: [],
      departments: [],
      workingDays: [],
      workingHours: { start: '09:00', end: '18:00' },
      appointmentDuration: 30,
      maxAppointmentsPerDay: 20,
      clinicAddress: '',
      biography: '',
      achievements: [],
      certifications: [],
      status: 'active',
      isConsultant: false,
      isVisiting: false,
      acceptsInsurance: true,
      telemedicineEnabled: false
    });
    setDialogTab(0);
    setDialogOpen(true);
  };

  const handleEditDoctor = (doctor) => {
    setEditingDoctor(doctor);
    setFormData({ ...doctor });
    setDialogTab(0);
    setDialogOpen(true);
  };

  const handleDeleteDoctor = async (doctorId) => {
    if (window.confirm('Are you sure you want to delete this doctor?')) {
      try {
        showSnackbar('Doctor deleted successfully', 'success');
        setDoctors(doctors.filter(doctor => doctor.id !== doctorId));
      } catch (error) {
        showSnackbar('Error deleting doctor', 'error');
      }
    }
  };

  const handleSaveDoctor = async () => {
    try {
      // Validation
      if (!formData.firstName || !formData.lastName || !formData.email || !formData.specialization) {
        showSnackbar('Please fill in all required fields', 'error');
        return;
      }

      if (editingDoctor) {
        // Update existing doctor
        setDoctors(doctors.map(doctor =>
          doctor.id === editingDoctor.id ? { ...doctor, ...formData } : doctor
        ));
        showSnackbar('Doctor updated successfully', 'success');
      } else {
        // Create new doctor
        const newDoctor = {
          ...formData,
          id: Math.max(...doctors.map(d => d.id), 0) + 1,
          availability: 'available',
          rating: 0,
          totalPatients: 0,
          totalAppointments: 0,
          lastLogin: null,
          joinedDate: new Date().toISOString().split('T')[0],
          profileImageUrl: null
        };
        setDoctors([...doctors, newDoctor]);
        showSnackbar('Doctor created successfully', 'success');
      }

      setDialogOpen(false);
    } catch (error) {
      showSnackbar('Error saving doctor', 'error');
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const getAvailabilityColor = (availability) => {
    switch (availability) {
      case 'available': return 'success';
      case 'busy': return 'warning';
      case 'offline': return 'error';
      default: return 'default';
    }
  };

  const TabPanel = ({ children, value, index, ...other }) => (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`doctor-tabpanel-${index}`}
      aria-labelledby={`doctor-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Doctor Management
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Manage doctor profiles, specializations, and medical practice details
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={handleCreateDoctor}
            size="large"
            sx={{
              borderRadius: 2,
              px: 3,
              py: 1.5,
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            Add New Doctor
          </Button>
        </Box>

        {/* Statistics Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, borderLeft: 4, borderLeftColor: 'primary.main' }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="h4" component="div" color="primary.main">
                  {doctors.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Doctors
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, borderLeft: 4, borderLeftColor: 'success.main' }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="h4" component="div" color="success.main">
                  {doctors.filter(d => d.availability === 'available').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Available Now
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, borderLeft: 4, borderLeftColor: 'warning.main' }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="h4" component="div" color="warning.main">
                  {doctors.filter(d => d.isConsultant).length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Consultants
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, borderLeft: 4, borderLeftColor: 'info.main' }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="h4" component="div" color="info.main">
                  {new Set(doctors.map(d => d.specialization)).size}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Specializations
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
                  placeholder="Search doctors..."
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
                  <InputLabel>Specialization</InputLabel>
                  <Select
                    value={specializationFilter}
                    label="Specialization"
                    onChange={(e) => setSpecializationFilter(e.target.value)}
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="all">All Specializations</MenuItem>
                    {specializations.map((spec) => (
                      <MenuItem key={spec} value={spec}>
                        {spec}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Availability</InputLabel>
                  <Select
                    value={availabilityFilter}
                    label="Availability"
                    onChange={(e) => setAvailabilityFilter(e.target.value)}
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="all">All Statuses</MenuItem>
                    <MenuItem value="available">Available</MenuItem>
                    <MenuItem value="busy">Busy</MenuItem>
                    <MenuItem value="offline">Offline</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <Tooltip title="Advanced Filters">
                  <IconButton size="large" sx={{ borderRadius: 2, border: 1, borderColor: 'divider' }}>
                    <FilterIcon />
                  </IconButton>
                </Tooltip>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Doctors Table */}
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: 'grey.50' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Doctor Details</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Specialization</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Experience & Ratings</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Consultation Fees</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Availability</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Patients</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <Typography>Loading doctors...</Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredDoctors.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">No doctors found</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDoctors
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((doctor) => (
                      <TableRow key={doctor.id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar
                              sx={{
                                bgcolor: 'primary.main',
                                width: 56,
                                height: 56
                              }}
                            >
                              <DoctorIcon />
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle1" fontWeight={600}>
                                {doctor.title} {doctor.firstName} {doctor.lastName}
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                                <EmailIcon fontSize="small" color="action" />
                                <Typography variant="body2" color="text.secondary">
                                  {doctor.email}
                                </Typography>
                              </Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <PhoneIcon fontSize="small" color="action" />
                                <Typography variant="body2" color="text.secondary">
                                  {doctor.mobilePrimary}
                                </Typography>
                              </Box>
                              {doctor.licenseNumber && (
                                <Typography variant="caption" color="primary">
                                  License: {doctor.licenseNumber}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Chip
                              icon={<SpecializationIcon />}
                              label={doctor.specialization}
                              size="small"
                              color="primary"
                              variant="outlined"
                              sx={{ mb: 0.5 }}
                            />
                            {doctor.subSpecialization && (
                              <Typography variant="body2" color="text.secondary">
                                {doctor.subSpecialization}
                              </Typography>
                            )}
                            <Typography variant="caption" color="text.secondary" display="block">
                              {doctor.qualification}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
                              {doctor.isConsultant && (
                                <Chip label="Consultant" size="small" color="secondary" />
                              )}
                              {doctor.isVisiting && (
                                <Chip label="Visiting" size="small" color="info" />
                              )}
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                              <ExperienceIcon fontSize="small" color="action" />
                              <Typography variant="body2" fontWeight={500}>
                                {doctor.experienceYears} years
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <Rating
                                value={doctor.rating}
                                readOnly
                                size="small"
                                precision={0.1}
                              />
                              <Typography variant="body2" color="text.secondary">
                                ({doctor.rating})
                              </Typography>
                            </Box>
                            {doctor.telemedicineEnabled && (
                              <Chip label="Telemedicine" size="small" color="success" sx={{ mt: 0.5 }} />
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight={500}>
                              Consultation: ₹{doctor.consultationFee}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Follow-up: ₹{doctor.followUpFee}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Emergency: ₹{doctor.emergencyFee}
                            </Typography>
                            {doctor.acceptsInsurance && (
                              <Chip label="Insurance" size="small" color="info" sx={{ mt: 0.5 }} />
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Chip
                              label={doctor.availability}
                              color={getAvailabilityColor(doctor.availability)}
                              size="small"
                              sx={{ mb: 0.5 }}
                            />
                            <Typography variant="body2" color="text.secondary">
                              {doctor.workingHours.start} - {doctor.workingHours.end}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {doctor.appointmentDuration}min slots
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                              <PatientIcon fontSize="small" color="action" />
                              <Typography variant="body2" fontWeight={500}>
                                {doctor.totalPatients}
                              </Typography>
                            </Box>
                            <Typography variant="body2" color="text.secondary">
                              {doctor.totalAppointments} appointments
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                            <Tooltip title="Edit Doctor">
                              <IconButton
                                size="small"
                                onClick={() => handleEditDoctor(doctor)}
                                sx={{ color: 'primary.main' }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete Doctor">
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteDoctor(doctor.id)}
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
            count={filteredDoctors.length}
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

        {/* Add/Edit Doctor Dialog */}
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          maxWidth="lg"
          fullWidth
          PaperProps={{ sx: { borderRadius: 2, minHeight: '80vh' } }}
        >
          <DialogTitle sx={{ pb: 1 }}>
            <Typography variant="h6" component="div">
              {editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {editingDoctor ? 'Update doctor profile and medical information' : 'Create a new doctor profile with complete medical details'}
            </Typography>
          </DialogTitle>
          <Divider />

          {/* Dialog Tabs */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={dialogTab} onChange={(e, newValue) => setDialogTab(newValue)}>
              <Tab label="Basic Info" />
              <Tab label="Medical Details" />
              <Tab label="Practice Settings" />
              <Tab label="Achievements" />
            </Tabs>
          </Box>

          <DialogContent sx={{ p: 0, minHeight: 500 }}>
            {/* Basic Information Tab */}
            <TabPanel value={dialogTab} index={0}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={3}>
                  <TextField
                    fullWidth
                    select
                    label="Title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  >
                    <MenuItem value="Dr.">Dr.</MenuItem>
                    <MenuItem value="Prof.">Prof.</MenuItem>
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

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Clinic Address"
                    multiline
                    rows={2}
                    value={formData.clinicAddress}
                    onChange={(e) => setFormData({ ...formData, clinicAddress: e.target.value })}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Biography"
                    multiline
                    rows={4}
                    value={formData.biography}
                    onChange={(e) => setFormData({ ...formData, biography: e.target.value })}
                    placeholder="Brief professional biography..."
                  />
                </Grid>
              </Grid>
            </TabPanel>

            {/* Medical Details Tab */}
            <TabPanel value={dialogTab} index={1}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Primary Specialization *"
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  >
                    {specializations.map((spec) => (
                      <MenuItem key={spec} value={spec}>
                        {spec}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Sub-specialization"
                    value={formData.subSpecialization}
                    onChange={(e) => setFormData({ ...formData, subSpecialization: e.target.value })}
                    disabled={!formData.specialization || !subSpecializations[formData.specialization]}
                  >
                    {formData.specialization && subSpecializations[formData.specialization] &&
                      subSpecializations[formData.specialization].map((subSpec) => (
                        <MenuItem key={subSpec} value={subSpec}>
                          {subSpec}
                        </MenuItem>
                      ))}
                  </TextField>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Medical License Number *"
                    value={formData.licenseNumber}
                    onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Registration Number"
                    value={formData.registrationNumber}
                    onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Experience (Years) *"
                    type="number"
                    value={formData.experienceYears}
                    onChange={(e) => setFormData({ ...formData, experienceYears: parseInt(e.target.value) || 0 })}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Qualification"
                    value={formData.qualification}
                    onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                    placeholder="e.g., MBBS, MD, DNB"
                  />
                </Grid>

                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Languages Spoken</InputLabel>
                    <Select
                      multiple
                      value={formData.languages}
                      onChange={(e) => setFormData({ ...formData, languages: e.target.value })}
                      label="Languages Spoken"
                      renderValue={(selected) => selected.join(', ')}
                    >
                      {languageOptions.map((language) => (
                        <MenuItem key={language} value={language}>
                          <Checkbox checked={formData.languages.indexOf(language) > -1} />
                          {language}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Practice Settings Tab */}
            <TabPanel value={dialogTab} index={2}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Consultation Fee (₹) *"
                    type="number"
                    value={formData.consultationFee}
                    onChange={(e) => setFormData({ ...formData, consultationFee: parseInt(e.target.value) || 0 })}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Follow-up Fee (₹)"
                    type="number"
                    value={formData.followUpFee}
                    onChange={(e) => setFormData({ ...formData, followUpFee: parseInt(e.target.value) || 0 })}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Emergency Fee (₹)"
                    type="number"
                    value={formData.emergencyFee}
                    onChange={(e) => setFormData({ ...formData, emergencyFee: parseInt(e.target.value) || 0 })}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Appointment Duration (minutes)"
                    type="number"
                    value={formData.appointmentDuration}
                    onChange={(e) => setFormData({ ...formData, appointmentDuration: parseInt(e.target.value) || 30 })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Max Appointments/Day"
                    type="number"
                    value={formData.maxAppointmentsPerDay}
                    onChange={(e) => setFormData({ ...formData, maxAppointmentsPerDay: parseInt(e.target.value) || 20 })}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Working Hours Start"
                    type="time"
                    value={formData.workingHours.start}
                    onChange={(e) => setFormData({
                      ...formData,
                      workingHours: { ...formData.workingHours, start: e.target.value }
                    })}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Working Hours End"
                    type="time"
                    value={formData.workingHours.end}
                    onChange={(e) => setFormData({
                      ...formData,
                      workingHours: { ...formData.workingHours, end: e.target.value }
                    })}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle2" gutterBottom>Working Days</Typography>
                  <FormGroup row>
                    {weekDays.map((day) => (
                      <FormControlLabel
                        key={day}
                        control={
                          <Checkbox
                            checked={formData.workingDays.includes(day)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormData({
                                  ...formData,
                                  workingDays: [...formData.workingDays, day]
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  workingDays: formData.workingDays.filter(d => d !== day)
                                });
                              }
                            }}
                          />
                        }
                        label={day}
                      />
                    ))}
                  </FormGroup>
                </Grid>

                <Grid item xs={12}>
                  <FormGroup>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.isConsultant}
                          onChange={(e) => setFormData({ ...formData, isConsultant: e.target.checked })}
                        />
                      }
                      label="Consultant Doctor"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.isVisiting}
                          onChange={(e) => setFormData({ ...formData, isVisiting: e.target.checked })}
                        />
                      }
                      label="Visiting Doctor"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.acceptsInsurance}
                          onChange={(e) => setFormData({ ...formData, acceptsInsurance: e.target.checked })}
                        />
                      }
                      label="Accepts Insurance"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.telemedicineEnabled}
                          onChange={(e) => setFormData({ ...formData, telemedicineEnabled: e.target.checked })}
                        />
                      }
                      label="Telemedicine Enabled"
                    />
                  </FormGroup>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Achievements Tab */}
            <TabPanel value={dialogTab} index={3}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Typography variant="subtitle1" gutterBottom>
                    Professional Achievements
                  </Typography>
                  <TextField
                    fullWidth
                    label="Achievements"
                    multiline
                    rows={3}
                    placeholder="List professional achievements, awards, recognitions..."
                    helperText="Enter each achievement on a new line"
                  />
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle1" gutterBottom>
                    Certifications
                  </Typography>
                  <TextField
                    fullWidth
                    label="Certifications"
                    multiline
                    rows={3}
                    placeholder="List certifications, additional qualifications..."
                    helperText="Enter each certification on a new line"
                  />
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle1" gutterBottom>
                    Medical Degrees
                  </Typography>
                  <FormControl fullWidth>
                    <InputLabel>Medical Degrees</InputLabel>
                    <Select
                      multiple
                      value={formData.medicalDegrees}
                      onChange={(e) => setFormData({ ...formData, medicalDegrees: e.target.value })}
                      label="Medical Degrees"
                      renderValue={(selected) => selected.join(', ')}
                    >
                      {medicalDegreeOptions.map((degree) => (
                        <MenuItem key={degree} value={degree}>
                          <Checkbox checked={formData.medicalDegrees.indexOf(degree) > -1} />
                          {degree}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </TabPanel>
          </DialogContent>

          <Divider />
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setDialogOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button
              onClick={handleSaveDoctor}
              variant="contained"
              startIcon={editingDoctor ? <EditIcon /> : <AddIcon />}
            >
              {editingDoctor ? 'Update Doctor' : 'Create Doctor'}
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
          onClick={handleCreateDoctor}
        >
          <PersonAddIcon />
        </Fab>
      </Box>
    </MainLayout>
  );
};

export default DoctorManagementPage;