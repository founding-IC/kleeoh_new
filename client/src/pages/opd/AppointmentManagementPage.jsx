/**
 * OPD Appointment Management Page for Kleeoh Enterprise Medical Platform
 * Enterprise-grade appointment scheduling, queue management, and consultation workflow
 */

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { usePatientNavigation } from '../../hooks/usePatientNavigation';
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
  Badge,
  Avatar,
  Divider,
  Paper,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Autocomplete,
  Switch,
  FormControlLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  LinearProgress,
  Skeleton
} from '@mui/material';
import {
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  AccessTime as TimeIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Phone as PhoneIcon,
  Sms as SmsIcon,
  Print as PrintIcon,
  QueueMusic as QueueIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  CalendarToday as CalendarIcon,
  LocalHospital as HospitalIcon,
  NotificationImportant as AlertIcon,
  PlayArrow as StartIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  CheckCircleOutline as CompleteIcon,
  Warning as EmergencyIcon,
  ExpandMore as ExpandMoreIcon,
  Visibility as ViewIcon,
  Assignment as ConsultationIcon,
  AttachMoney as BillingIcon
} from '@mui/icons-material';
// import { DatePicker } from '@mui/x-date-pickers/DatePicker';
// import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { format, isToday, isTomorrow, parseISO, startOfDay, endOfDay } from 'date-fns';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const AppointmentManagementPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);
  const { getClickableRowProps } = usePatientNavigation();

  // State Management
  const [currentTab, setCurrentTab] = useState(0);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [queueView, setQueueView] = useState(false);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Filters
  const [filters, setFilters] = useState({
    doctor: '',
    department: '',
    status: '',
    appointmentType: '',
    priority: '',
    searchTerm: ''
  });

  // Dialogs
  const [appointmentDialogOpen, setAppointmentDialogOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [rescheduleDialogOpen, setRescheduleDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [consultationDialogOpen, setConsultationDialogOpen] = useState(false);

  // Mock Data
  const mockAppointments = [
    {
      id: 1,
      tokenNumber: 'OPD-001',
      patientName: 'Amit Rao',
      uhid: 'KLE18556',
      mobile: '9876543210',
      age: 45,
      gender: 'Male',
      appointmentDate: '2025-09-28',
      appointmentTime: '09:00',
      doctor: 'Dr. Arun Kumar',
      doctorId: 1,
      department: 'Cardiology',
      appointmentType: 'New Consultation',
      priority: 'Normal',
      status: 'Scheduled',
      chiefComplaint: 'Chest pain and breathlessness',
      checkedIn: false,
      checkedInTime: null,
      estimatedWaitTime: 15,
      queuePosition: 1,
      consultationStarted: false,
      consultationCompleted: false,
      fee: 500,
      paymentStatus: 'Paid'
    },
    {
      id: 2,
      tokenNumber: 'OPD-002',
      patientName: 'Sachinkumar Godha',
      uhid: 'KLE18547',
      mobile: '9876543211',
      age: 35,
      gender: 'Male',
      appointmentDate: '2025-09-28',
      appointmentTime: '09:30',
      doctor: 'Dr. Priya Patel',
      doctorId: 2,
      department: 'Internal Medicine',
      appointmentType: 'Follow-up',
      priority: 'Normal',
      status: 'Checked-in',
      chiefComplaint: 'Follow-up for diabetes management',
      checkedIn: true,
      checkedInTime: '09:15',
      estimatedWaitTime: 25,
      queuePosition: 2,
      consultationStarted: false,
      consultationCompleted: false,
      fee: 400,
      paymentStatus: 'Paid'
    },
    {
      id: 3,
      tokenNumber: 'OPD-003',
      patientName: 'Rashmiben Patel',
      uhid: 'KLE18550',
      mobile: '9876543212',
      age: 60,
      gender: 'Female',
      appointmentDate: '2025-09-28',
      appointmentTime: '10:00',
      doctor: 'Dr. Arun Kumar',
      doctorId: 1,
      department: 'Cardiology',
      appointmentType: 'New Consultation',
      priority: 'Urgent',
      status: 'In Progress',
      chiefComplaint: 'Severe chest pain, emergency referral',
      checkedIn: true,
      checkedInTime: '09:45',
      estimatedWaitTime: 0,
      queuePosition: 0,
      consultationStarted: true,
      consultationCompleted: false,
      fee: 500,
      paymentStatus: 'Paid'
    },
    {
      id: 4,
      tokenNumber: 'OPD-004',
      patientName: 'Vikram Singh',
      uhid: 'KLE18558',
      mobile: '9876543213',
      age: 28,
      gender: 'Male',
      appointmentDate: '2025-09-28',
      appointmentTime: '10:30',
      doctor: 'Dr. Meera Singh',
      doctorId: 3,
      department: 'General Surgery',
      appointmentType: 'Health Checkup',
      priority: 'Normal',
      status: 'Completed',
      chiefComplaint: 'Annual health checkup',
      checkedIn: true,
      checkedInTime: '10:00',
      estimatedWaitTime: 0,
      queuePosition: 0,
      consultationStarted: true,
      consultationCompleted: true,
      fee: 600,
      paymentStatus: 'Paid'
    }
  ];

  const mockDoctors = [
    { id: 1, name: 'Dr. Arun Kumar', department: 'Cardiology', currentQueue: 2 },
    { id: 2, name: 'Dr. Priya Patel', department: 'Internal Medicine', currentQueue: 1 },
    { id: 3, name: 'Dr. Meera Singh', department: 'General Surgery', currentQueue: 0 },
    { id: 4, name: 'Dr. Rajesh Patel', department: 'Orthopedics', currentQueue: 3 }
  ];

  const departments = ['All', 'Cardiology', 'Internal Medicine', 'General Surgery', 'Orthopedics', 'Pediatrics', 'Gynecology'];
  const appointmentStatuses = ['All', 'Scheduled', 'Checked-in', 'In Progress', 'Completed', 'Cancelled', 'No Show'];
  const appointmentTypes = ['All', 'New Consultation', 'Follow-up', 'Health Checkup', 'Emergency', 'Second Opinion'];
  const priorities = ['All', 'Normal', 'Urgent', 'Emergency'];

  // Initialize data
  useEffect(() => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setAppointments(mockAppointments);
      setFilteredAppointments(mockAppointments);
      setLoading(false);
    }, 1000);
  }, [selectedDate]);

  // Filter appointments
  useEffect(() => {
    let filtered = appointments.filter(appointment => {
      const matchesDoctor = !filters.doctor || appointment.doctorId.toString() === filters.doctor;
      const matchesDepartment = !filters.department || filters.department === 'All' || appointment.department === filters.department;
      const matchesStatus = !filters.status || filters.status === 'All' || appointment.status === filters.status;
      const matchesType = !filters.appointmentType || filters.appointmentType === 'All' || appointment.appointmentType === filters.appointmentType;
      const matchesPriority = !filters.priority || filters.priority === 'All' || appointment.priority === filters.priority;
      const matchesSearch = !filters.searchTerm ||
        appointment.patientName.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        appointment.uhid.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        appointment.mobile.includes(filters.searchTerm) ||
        appointment.tokenNumber.toLowerCase().includes(filters.searchTerm.toLowerCase());

      return matchesDoctor && matchesDepartment && matchesStatus && matchesType && matchesPriority && matchesSearch;
    });

    setFilteredAppointments(filtered);
    setPage(0);
  }, [appointments, filters]);

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({ ...prev, [filterName]: value }));
  };

  const handleTabChange = (event, newValue) => {
    setCurrentTab(newValue);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Scheduled': return 'info';
      case 'Checked-in': return 'warning';
      case 'In Progress': return 'primary';
      case 'Completed': return 'success';
      case 'Cancelled': return 'error';
      case 'No Show': return 'error';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Emergency': return 'error';
      case 'Urgent': return 'warning';
      case 'Normal': return 'success';
      default: return 'default';
    }
  };

  const handleCheckIn = (appointmentId) => {
    setAppointments(prev => prev.map(apt =>
      apt.id === appointmentId
        ? { ...apt, status: 'Checked-in', checkedIn: true, checkedInTime: format(new Date(), 'HH:mm') }
        : apt
    ));
  };

  const handleStartConsultation = (appointmentId) => {
    setAppointments(prev => prev.map(apt =>
      apt.id === appointmentId
        ? { ...apt, status: 'In Progress', consultationStarted: true }
        : apt
    ));
  };

  const handleCompleteConsultation = (appointmentId) => {
    setAppointments(prev => prev.map(apt =>
      apt.id === appointmentId
        ? { ...apt, status: 'Completed', consultationCompleted: true }
        : apt
    ));
  };

  const renderFilters = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          <FilterIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          Filters & Search
        </Typography>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              size="small"
              label="Search"
              placeholder="Search by name, UHID, mobile, or token"
              value={filters.searchTerm}
              onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'action.active' }} />
              }}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Department</InputLabel>
              <Select
                value={filters.department}
                label="Department"
                onChange={(e) => handleFilterChange('department', e.target.value)}
              >
                {departments.map((dept) => (
                  <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Doctor</InputLabel>
              <Select
                value={filters.doctor}
                label="Doctor"
                onChange={(e) => handleFilterChange('doctor', e.target.value)}
              >
                <MenuItem value="">All Doctors</MenuItem>
                {mockDoctors.map((doctor) => (
                  <MenuItem key={doctor.id} value={doctor.id.toString()}>
                    {doctor.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={filters.status}
                label="Status"
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                {appointmentStatuses.map((status) => (
                  <MenuItem key={status} value={status}>{status}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Priority</InputLabel>
              <Select
                value={filters.priority}
                label="Priority"
                onChange={(e) => handleFilterChange('priority', e.target.value)}
              >
                {priorities.map((priority) => (
                  <MenuItem key={priority} value={priority}>{priority}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={1}>
            <Button
              variant="outlined"
              onClick={() => setFilters({ doctor: '', department: '', status: '', appointmentType: '', priority: '', searchTerm: '' })}
              size="small"
            >
              Clear
            </Button>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderAppointmentsList = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            Appointments for {format(selectedDate, 'dd MMM yyyy')}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={queueView}
                  onChange={(e) => setQueueView(e.target.checked)}
                />
              }
              label="Queue View"
            />
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={() => setLoading(true)}
              size="small"
            >
              Refresh
            </Button>
          </Box>
        </Box>

        {loading ? (
          <Box sx={{ my: 3 }}>
            {[...Array(5)].map((_, index) => (
              <Skeleton key={index} variant="rectangular" height={60} sx={{ mb: 1 }} />
            ))}
          </Box>
        ) : queueView ? (
          renderQueueView()
        ) : (
          renderTableView()
        )}
      </CardContent>
    </Card>
  );

  const renderQueueView = () => (
    <Grid container spacing={2}>
      {mockDoctors.map((doctor) => {
        const doctorAppointments = filteredAppointments.filter(apt => apt.doctorId === doctor.id);
        const waitingCount = doctorAppointments.filter(apt => apt.status === 'Checked-in').length;
        const inProgressCount = doctorAppointments.filter(apt => apt.status === 'In Progress').length;

        return (
          <Grid item xs={12} md={6} lg={3} key={doctor.id}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main' }}>
                    {doctor.name.charAt(3)}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                      {doctor.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {doctor.department}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <Chip
                    label={`${waitingCount} Waiting`}
                    size="small"
                    color="warning"
                    icon={<QueueIcon />}
                  />
                  <Chip
                    label={`${inProgressCount} In Progress`}
                    size="small"
                    color="primary"
                    icon={<ConsultationIcon />}
                  />
                </Box>

                <List dense>
                  {doctorAppointments
                    .filter(apt => ['Scheduled', 'Checked-in', 'In Progress'].includes(apt.status))
                    .sort((a, b) => a.queuePosition - b.queuePosition)
                    .map((appointment) => (
                      <ListItem
                        key={appointment.id}
                        sx={{
                          border: 1,
                          borderColor: 'divider',
                          borderRadius: 1,
                          mb: 1,
                          bgcolor: appointment.status === 'In Progress' ? 'primary.light' : 'background.paper'
                        }}
                      >
                        <ListItemIcon>
                          <Badge
                            badgeContent={appointment.tokenNumber.split('-')[1]}
                            color="primary"
                          >
                            <PersonIcon />
                          </Badge>
                        </ListItemIcon>
                        <ListItemText
                          primary={appointment.patientName}
                          secondary={`${appointment.appointmentTime} | ${appointment.priority}`}
                        />
                        <ListItemSecondaryAction>
                          <Chip
                            label={appointment.status}
                            size="small"
                            color={getStatusColor(appointment.status)}
                          />
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))
                  }
                </List>
              </CardContent>
            </Card>
          </Grid>
        );
      })}
    </Grid>
  );

  const renderTableView = () => (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Token</TableCell>
            <TableCell>Patient</TableCell>
            <TableCell>Time</TableCell>
            <TableCell>Doctor</TableCell>
            <TableCell>Type</TableCell>
            <TableCell>Priority</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="center">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredAppointments
            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
            .map((appointment) => (
              <TableRow
                key={appointment.id}
                hover
                {...getClickableRowProps(appointment)}
              >
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    {appointment.tokenNumber}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                      {appointment.patientName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {appointment.uhid} | {appointment.age}Y {appointment.gender}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {appointment.appointmentTime}
                  </Typography>
                  {appointment.checkedInTime && (
                    <Typography variant="caption" color="success.main">
                      Checked in: {appointment.checkedInTime}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {appointment.doctor}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {appointment.department}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {appointment.appointmentType}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={appointment.priority}
                    size="small"
                    color={getPriorityColor(appointment.priority)}
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={appointment.status}
                    size="small"
                    color={getStatusColor(appointment.status)}
                  />
                </TableCell>
                <TableCell align="center">
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    {appointment.status === 'Scheduled' && (
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleCheckIn(appointment.id)}
                        title="Check In"
                      >
                        <CheckIcon />
                      </IconButton>
                    )}

                    {appointment.status === 'Checked-in' && (
                      <IconButton
                        size="small"
                        color="success"
                        onClick={() => handleStartConsultation(appointment.id)}
                        title="Start Consultation"
                      >
                        <StartIcon />
                      </IconButton>
                    )}

                    {appointment.status === 'In Progress' && (
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleCompleteConsultation(appointment.id)}
                        title="Complete Consultation"
                      >
                        <CompleteIcon />
                      </IconButton>
                    )}

                    <IconButton size="small" title="View Details">
                      <ViewIcon />
                    </IconButton>

                    <IconButton size="small" title="Edit">
                      <EditIcon />
                    </IconButton>

                    {appointment.status !== 'Completed' && (
                      <IconButton size="small" color="error" title="Cancel">
                        <CancelIcon />
                      </IconButton>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>

      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filteredAppointments.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={(event, newPage) => setPage(newPage)}
        onRowsPerPageChange={(event) => {
          setRowsPerPage(parseInt(event.target.value, 10));
          setPage(0);
        }}
      />
    </TableContainer>
  );

  const renderDashboard = () => (
    <Grid container spacing={3}>
      {/* Quick Stats */}
      <Grid item xs={12}>
        <Grid container spacing={2}>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <ScheduleIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  {filteredAppointments.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Appointments
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <CheckIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  {filteredAppointments.filter(apt => apt.status === 'Checked-in').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Checked In
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <ConsultationIcon sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  {filteredAppointments.filter(apt => apt.status === 'In Progress').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  In Progress
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <CompleteIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  {filteredAppointments.filter(apt => apt.status === 'Completed').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Completed
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Grid>

      {/* Doctor Queue Overview */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Doctor Queue Overview
            </Typography>
            <Grid container spacing={2}>
              {mockDoctors.map((doctor) => {
                const doctorAppointments = filteredAppointments.filter(apt => apt.doctorId === doctor.id);
                const waitingCount = doctorAppointments.filter(apt => apt.status === 'Checked-in').length;
                const inProgressCount = doctorAppointments.filter(apt => apt.status === 'In Progress').length;
                const completedCount = doctorAppointments.filter(apt => apt.status === 'Completed').length;

                return (
                  <Grid item xs={12} md={3} key={doctor.id}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Avatar sx={{ bgcolor: 'primary.main', mx: 'auto', mb: 1 }}>
                        {doctor.name.charAt(3)}
                      </Avatar>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                        {doctor.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {doctor.department}
                      </Typography>

                      <Box sx={{ display: 'flex', justifyContent: 'space-around', mt: 2 }}>
                        <Box>
                          <Typography variant="h6" color="warning.main">{waitingCount}</Typography>
                          <Typography variant="caption">Waiting</Typography>
                        </Box>
                        <Box>
                          <Typography variant="h6" color="primary.main">{inProgressCount}</Typography>
                          <Typography variant="caption">Active</Typography>
                        </Box>
                        <Box>
                          <Typography variant="h6" color="success.main">{completedCount}</Typography>
                          <Typography variant="caption">Done</Typography>
                        </Box>
                      </Box>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 3 }}>
          APPOINTMENT MANAGEMENT - TEST
        </Typography>
        <Typography variant="body1">
          This is a test to see if the component renders. If you can see this, the component is working.
        </Typography>
        <Box sx={{ mt: 2 }}>
          <Typography variant="h6">Current Tab: {currentTab}</Typography>
          <Typography variant="h6">Selected Date: {selectedDate.toDateString()}</Typography>
          <Typography variant="h6">Appointments Count: {appointments.length}</Typography>
        </Box>
      </Box>
    </MainLayout>
  );
};

export default AppointmentManagementPage;