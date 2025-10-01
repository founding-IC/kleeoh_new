/**
 * DOCTOR AVAILABILITY MANAGEMENT SYSTEM
 *
 * Features:
 * - Real-time availability checking and slot management
 * - Multi-doctor availability dashboard
 * - Schedule management and working hours configuration
 * - Appointment conflict detection with visual indicators
 * - Integration with production appointment API
 * - Drag-and-drop slot management
 * - Break and leave management
 * - Workload analytics and optimization
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Button,
  IconButton,
  Chip,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Tooltip,
  Badge,
  LinearProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemSecondaryAction,
  useTheme,
  alpha
} from '@mui/material';
import {
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  AccessTime as TimeIcon,
  EventAvailable as AvailableIcon,
  EventBusy as BusyIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Refresh as RefreshIcon,
  Analytics as AnalyticsIcon,
  CalendarToday as CalendarIcon,
  Notifications as NotificationIcon,
  LocalHospital as HospitalIcon
} from '@mui/icons-material';
// import { DatePicker, TimePicker } from '@mui/x-date-pickers';
// import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
// import { format, addMinutes, parseISO, isWithinInterval, startOfDay, endOfDay } from 'date-fns';

// API service for doctor availability
const availabilityAPI = {
  // Get doctor availability for a specific date
  getDoctorAvailability: async (doctorId, date, duration = 30) => {
    const response = await fetch(`/api/appointments/availability/${doctorId}?date=${date}&duration=${duration}`);
    if (!response.ok) throw new Error('Failed to fetch availability');
    return response.json();
  },

  // Get appointments for date range
  getAppointments: async (filters) => {
    const queryParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) queryParams.append(key, value);
    });

    const response = await fetch(`/api/appointments?${queryParams}`);
    if (!response.ok) throw new Error('Failed to fetch appointments');
    return response.json();
  }
};

const DoctorAvailabilityManager = () => {
  const theme = useTheme();

  // State management
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [availability, setAvailability] = useState({});
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Mock doctors data (in production, this would come from API)
  const doctors = [
    {
      id: 1,
      name: 'Dr. Sarah Johnson',
      specialization: 'Cardiology',
      avatar: '/avatars/sarah.jpg',
      workingHours: { start: '09:00', end: '17:00' },
      color: '#1976d2'
    },
    {
      id: 2,
      name: 'Dr. Michael Chen',
      specialization: 'Orthopedics',
      avatar: '/avatars/michael.jpg',
      workingHours: { start: '08:00', end: '16:00' },
      color: '#388e3c'
    },
    {
      id: 3,
      name: 'Dr. Emily Davis',
      specialization: 'Neurology',
      avatar: '/avatars/emily.jpg',
      workingHours: { start: '10:00', end: '18:00' },
      color: '#f57c00'
    },
    {
      id: 4,
      name: 'Dr. James Wilson',
      specialization: 'Pediatrics',
      avatar: '/avatars/james.jpg',
      workingHours: { start: '09:00', end: '17:00' },
      color: '#7b1fa2'
    }
  ];

  // Time slots for the day (15-minute intervals)
  const timeSlots = useMemo(() => {
    const slots = [];
    const startHour = 8; // 8 AM
    const endHour = 20;  // 8 PM

    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
        slots.push(time);
      }
    }
    return slots;
  }, []);

  // Load availability data
  const loadAvailability = useCallback(async () => {
    if (!selectedDoctor) return;

    setLoading(true);
    setError(null);

    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');

      // Load availability and appointments in parallel
      const [availabilityResponse, appointmentsResponse] = await Promise.all([
        availabilityAPI.getDoctorAvailability(selectedDoctor, dateStr),
        availabilityAPI.getAppointments({
          doctor_id: selectedDoctor,
          date: dateStr
        })
      ]);

      setAvailability(availabilityResponse.data);
      setAppointments(appointmentsResponse.data || []);
    } catch (err) {
      setError('Failed to load availability: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [selectedDoctor, selectedDate]);

  // Load data when dependencies change
  useEffect(() => {
    loadAvailability();
  }, [loadAvailability]);

  // Check if a time slot is available
  const isSlotAvailable = useCallback((time) => {
    if (!availability.availableSlots) return false;
    return availability.availableSlots.some(slot => slot.time === time);
  }, [availability]);

  // Check if a time slot has an appointment
  const getSlotAppointment = useCallback((time) => {
    return appointments.find(apt => apt.appointment_time === time);
  }, [appointments]);

  // Get slot status
  const getSlotStatus = useCallback((time) => {
    const appointment = getSlotAppointment(time);
    if (appointment) {
      return {
        type: 'appointment',
        status: appointment.status,
        data: appointment
      };
    }

    if (isSlotAvailable(time)) {
      return {
        type: 'available',
        status: 'available',
        data: null
      };
    }

    return {
      type: 'unavailable',
      status: 'unavailable',
      data: null
    };
  }, [getSlotAppointment, isSlotAvailable]);

  // Get status color
  const getStatusColor = (status) => {
    const colors = {
      'available': '#4caf50',
      'Scheduled': '#2196f3',
      'Confirmed': '#00bcd4',
      'Checked-in': '#ff9800',
      'In Progress': '#ff5722',
      'Completed': '#4caf50',
      'Cancelled': '#f44336',
      'No Show': '#9e9e9e',
      'unavailable': '#e0e0e0'
    };
    return colors[status] || '#e0e0e0';
  };

  // Calculate doctor workload for the day
  const calculateWorkload = (doctorId) => {
    const doctorAppointments = appointments.filter(apt => apt.doctor_id === doctorId);
    const totalMinutes = doctorAppointments.reduce((sum, apt) => sum + (apt.duration_minutes || 30), 0);
    const workingMinutes = 8 * 60; // 8 hours
    return Math.min((totalMinutes / workingMinutes) * 100, 100);
  };

  // Get doctor by ID
  const getDoctorById = (id) => doctors.find(doc => doc.id === parseInt(id));

  // Availability Timeline Component
  const AvailabilityTimeline = ({ doctorId }) => {
    const doctor = getDoctorById(doctorId);
    if (!doctor) return null;

    return (
      <Card sx={{ mb: 2 }}>
        <CardHeader
          avatar={
            <Avatar sx={{ bgcolor: doctor.color }}>
              <PersonIcon />
            </Avatar>
          }
          title={doctor.name}
          subheader={doctor.specialization}
          action={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="caption">
                Workload: {calculateWorkload(doctorId).toFixed(0)}%
              </Typography>
              <LinearProgress
                variant="determinate"
                value={calculateWorkload(doctorId)}
                sx={{ width: 100 }}
              />
            </Box>
          }
        />
        <CardContent>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {timeSlots.map((time) => {
              const slotStatus = getSlotStatus(time);
              const appointment = slotStatus.data;

              return (
                <Tooltip
                  key={time}
                  title={
                    appointment
                      ? `${appointment.patient_name} - ${appointment.appointment_type} (${appointment.status})`
                      : slotStatus.type === 'available'
                        ? 'Available slot'
                        : 'Unavailable'
                  }
                >
                  <Box
                    sx={{
                      width: 60,
                      height: 40,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems: 'center',
                      backgroundColor: getStatusColor(slotStatus.status),
                      color: slotStatus.type === 'unavailable' ? '#666' : 'white',
                      borderRadius: 1,
                      cursor: 'pointer',
                      border: appointment?.priority === 'Emergency' ? '2px solid red' : 'none',
                      '&:hover': {
                        opacity: 0.8
                      }
                    }}
                  >
                    <Typography variant="caption" sx={{ fontSize: '0.7rem', lineHeight: 1 }}>
                      {time}
                    </Typography>
                    {appointment && (
                      <Typography variant="caption" sx={{ fontSize: '0.6rem', lineHeight: 1 }}>
                        {appointment.patient_name?.split(' ')[0]}
                      </Typography>
                    )}
                  </Box>
                </Tooltip>
              );
            })}
          </Box>
        </CardContent>
      </Card>
    );
  };

  // Doctor Summary Card
  const DoctorSummaryCard = ({ doctor }) => {
    const doctorAppointments = appointments.filter(apt => apt.doctor_id === doctor.id);
    const workload = calculateWorkload(doctor.id);

    const statusCounts = doctorAppointments.reduce((acc, apt) => {
      acc[apt.status] = (acc[apt.status] || 0) + 1;
      return acc;
    }, {});

    return (
      <Card sx={{ height: '100%' }}>
        <CardHeader
          avatar={
            <Badge
              badgeContent={doctorAppointments.length}
              color="primary"
            >
              <Avatar sx={{ bgcolor: doctor.color }}>
                <PersonIcon />
              </Avatar>
            </Badge>
          }
          title={doctor.name}
          subheader={doctor.specialization}
          action={
            <IconButton
              onClick={() => setSelectedDoctor(doctor.id)}
              color={selectedDoctor === doctor.id ? 'primary' : 'default'}
            >
              <ScheduleIcon />
            </IconButton>
          }
        />
        <CardContent>
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Workload
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <LinearProgress
                variant="determinate"
                value={workload}
                sx={{ flexGrow: 1 }}
                color={workload > 80 ? 'error' : workload > 60 ? 'warning' : 'success'}
              />
              <Typography variant="body2">
                {workload.toFixed(0)}%
              </Typography>
            </Box>
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Today's Schedule
            </Typography>
            <Typography variant="h6">
              {doctorAppointments.length} appointments
            </Typography>
          </Box>

          <Box>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Status Breakdown
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {Object.entries(statusCounts).map(([status, count]) => (
                <Chip
                  key={status}
                  label={`${status}: ${count}`}
                  size="small"
                  color={status === 'Completed' ? 'success' : status === 'Cancelled' ? 'error' : 'default'}
                />
              ))}
            </Box>
          </Box>
        </CardContent>
      </Card>
    );
  };

  // Appointment Details List
  const AppointmentDetailsList = () => {
    const doctorAppointments = selectedDoctor
      ? appointments.filter(apt => apt.doctor_id === parseInt(selectedDoctor))
      : appointments;

    return (
      <Paper>
        <Box sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Appointment Details
          </Typography>
          <List>
            {doctorAppointments.map((appointment) => (
              <React.Fragment key={appointment.id}>
                <ListItem>
                  <ListItemAvatar>
                    <Avatar>
                      <PersonIcon />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="subtitle1">
                          {appointment.patient_name}
                        </Typography>
                        <Chip
                          size="small"
                          label={appointment.status}
                          color={appointment.status === 'Completed' ? 'success' : 'default'}
                        />
                        {appointment.priority === 'Emergency' && (
                          <Chip
                            size="small"
                            label="Emergency"
                            color="error"
                            icon={<WarningIcon />}
                          />
                        )}
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography variant="body2" color="textSecondary">
                          {appointment.appointment_time} - {appointment.appointment_type}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          Dr. {getDoctorById(appointment.doctor_id)?.name} | {appointment.duration_minutes} min
                        </Typography>
                        {appointment.chief_complaint && (
                          <Typography variant="caption" sx={{ display: 'block' }}>
                            Complaint: {appointment.chief_complaint}
                          </Typography>
                        )}
                      </Box>
                    }
                  />
                  <ListItemSecondaryAction>
                    <IconButton edge="end">
                      <EditIcon />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
                <Divider />
              </React.Fragment>
            ))}
          </List>
        </Box>
      </Paper>
    );
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            Doctor Availability Management
          </Typography>
          <Box>
            <IconButton onClick={loadAvailability}>
              <RefreshIcon />
            </IconButton>
          </Box>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Controls */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <DatePicker
                label="Date"
                value={selectedDate}
                onChange={setSelectedDate}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Doctor</InputLabel>
                <Select
                  value={selectedDoctor}
                  label="Doctor"
                  onChange={(e) => setSelectedDoctor(e.target.value)}
                >
                  <MenuItem value="">All Doctors</MenuItem>
                  {doctors.map((doctor) => (
                    <MenuItem key={doctor.id} value={doctor.id}>
                      {doctor.name} - {doctor.specialization}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                variant="contained"
                startIcon={<CalendarIcon />}
                onClick={loadAvailability}
                fullWidth
                disabled={loading}
              >
                {loading ? 'Loading...' : 'Refresh'}
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Doctor Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          {doctors.map((doctor) => (
            <Grid item xs={12} sm={6} md={3} key={doctor.id}>
              <DoctorSummaryCard doctor={doctor} />
            </Grid>
          ))}
        </Grid>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Grid container spacing={3}>
            {/* Availability Timeline */}
            <Grid item xs={12} lg={8}>
              <Box>
                <Typography variant="h6" gutterBottom>
                  Availability Timeline - {format(selectedDate, 'EEEE, MMMM dd, yyyy')}
                </Typography>
                {selectedDoctor ? (
                  <AvailabilityTimeline doctorId={parseInt(selectedDoctor)} />
                ) : (
                  doctors.map((doctor) => (
                    <AvailabilityTimeline key={doctor.id} doctorId={doctor.id} />
                  ))
                )}
              </Box>
            </Grid>

            {/* Appointment Details */}
            <Grid item xs={12} lg={4}>
              <AppointmentDetailsList />
            </Grid>
          </Grid>
        )}

        {/* Legend */}
        <Paper sx={{ p: 2, mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            Legend
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 20, height: 20, backgroundColor: '#4caf50', borderRadius: 1 }} />
                <Typography variant="body2">Available</Typography>
              </Box>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 20, height: 20, backgroundColor: '#2196f3', borderRadius: 1 }} />
                <Typography variant="body2">Scheduled</Typography>
              </Box>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 20, height: 20, backgroundColor: '#ff9800', borderRadius: 1 }} />
                <Typography variant="body2">In Progress</Typography>
              </Box>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 20, height: 20, backgroundColor: '#e0e0e0', borderRadius: 1 }} />
                <Typography variant="body2">Unavailable</Typography>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Box>
    </LocalizationProvider>
  );
};

export default DoctorAvailabilityManager;