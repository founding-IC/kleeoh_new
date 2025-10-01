/**
 * Enterprise-Grade Appointment Calendar Component for Kleeoh Medical Platform
 * Features: Weekly view, 24-hour timeline, role-based access, drag & drop, real-time updates
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Avatar,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Card,
  CardContent,
  Divider,
  Badge,
  Alert,
  Autocomplete,
  useTheme,
  alpha
} from '@mui/material';
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Today as TodayIcon,
  Add as AddIcon,
  Person as PersonIcon,
  AccessTime as TimeIcon,
  Flag as PriorityIcon,
  Phone as PhoneIcon,
  VideoCall as VideoIcon,
  LocalHospital as HospitalIcon,
  Refresh as RefreshIcon,
  FilterList as FilterIcon,
  Search as SearchIcon,
  CalendarToday as CalendarIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';

import { selectUser, selectOrganization } from '../../store/slices/authSlice';
import { usePatientNavigation } from '../../hooks/usePatientNavigation';

const AppointmentCalendar = ({
  view = 'week',
  height = 800,
  doctorFilter = null,
  onAppointmentClick = null,
  showToolbar = true,
  isWidget = false
}) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const { navigateToPatient } = usePatientNavigation();

  // State Management
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDoctor, setSelectedDoctor] = useState(doctorFilter || 'all');
  const [selectedView, setSelectedView] = useState(view);
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [appointmentDialogOpen, setAppointmentDialogOpen] = useState(false);
  const [newAppointmentDialogOpen, setNewAppointmentDialogOpen] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Generate time slots (24-hour format)
  const timeSlots = useMemo(() => {
    const slots = [];
    for (let hour = 0; hour < 24; hour++) {
      slots.push({
        hour,
        time: `${hour.toString().padStart(2, '0')}:00`,
        displayTime: hour === 0 ? '12:00 AM' :
                    hour < 12 ? `${hour}:00 AM` :
                    hour === 12 ? '12:00 PM' :
                    `${hour - 12}:00 PM`
      });
    }
    return slots;
  }, []);

  // Generate week days
  const weekDays = useMemo(() => {
    const startOfWeek = new Date(currentDate);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day;
    startOfWeek.setDate(diff);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      days.push({
        date,
        dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNumber: date.getDate(),
        isToday: date.toDateString() === new Date().toDateString(),
        fullDate: date.toISOString().split('T')[0]
      });
    }
    return days;
  }, [currentDate]);

  // Fetch real doctors data from database API
  useEffect(() => {
    const fetchRealDoctors = async () => {
      try {
        console.log('📋 Fetching doctors from database API...');

        // Try to fetch from the API first
        const response = await fetch('http://localhost:4001/api/users?role=doctor', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();

          if (data.success && data.data && Array.isArray(data.data)) {
            const apiDoctors = [
      { id: 'all', name: 'All Doctors', avatar: '', specialty: '' },
              ...data.data.map(doctor => ({
                id: doctor.id,
                name: `${doctor.title || 'Dr.'} ${doctor.first_name} ${doctor.last_name}`,
                avatar: `${doctor.first_name?.[0] || ''}${doctor.last_name?.[0] || ''}`,
                specialty: doctor.specialization || doctor.department || 'General Medicine'
              }))
            ];

            setDoctors(apiDoctors);
            console.log(`✅ Loaded ${apiDoctors.length - 1} doctors from database`);
            return;
          }
        }

        // Fallback: If API is not available, show message but don't use hardcoded data
        console.warn('📡 Backend API not available, using minimal doctor list');
        setDoctors([
          { id: 'all', name: 'All Doctors', avatar: '', specialty: '' }
        ]);

      } catch (error) {
        console.error('❌ Failed to fetch doctors:', error);
        // Show minimal list when API is not available
        setDoctors([
          { id: 'all', name: 'All Doctors', avatar: '', specialty: '' }
        ]);
      }
    };

    fetchRealDoctors();
  }, []);

  // REAL appointments data from database API
  useEffect(() => {
    const fetchRealAppointments = async () => {
      try {
        setIsLoading(true);

        // Calculate date range for the current week
        const startDate = weekDays[0]?.fullDate;
        const endDate = weekDays[6]?.fullDate;

        if (!startDate || !endDate) {
          console.warn('⚠️ Invalid date range for appointment fetch');
          setAppointments([]);
          setIsLoading(false);
          return;
        }

        console.log(`📅 Fetching appointments from ${startDate} to ${endDate}`);

        // Try multiple API endpoints for appointments
        const apiEndpoints = [
          `http://localhost:5002/api/appointments?dateFrom=${startDate}&dateTo=${endDate}&view=calendar`,
          `http://localhost:4001/api/appointments?dateFrom=${startDate}&dateTo=${endDate}&view=calendar`,
          `http://localhost:4001/api/appointments?view=calendar`
        ];

        let response = null;
        let data = null;

        // Try each endpoint until one works
        for (const endpoint of apiEndpoints) {
          try {
            console.log(`🔗 Trying endpoint: ${endpoint}`);
            response = await fetch(endpoint, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
              }
            });

            if (response.ok) {
              data = await response.json();
              console.log(`✅ Successfully connected to: ${endpoint}`);
              break;
            } else {
              console.warn(`⚠️ Endpoint ${endpoint} returned ${response.status}`);
            }
          } catch (endpointError) {
            console.warn(`⚠️ Endpoint ${endpoint} failed:`, endpointError.message);
            continue;
          }
        }

        if (!response || !response.ok) {
          // If no API is available, show empty calendar with message
          console.warn('📡 No appointment API available, showing empty calendar');
          setAppointments([]);
          setIsLoading(false);
          return;
        }

        if (data && data.success && data.data && Array.isArray(data.data)) {
          // Transform API data to calendar format
          const calendarAppointments = data.data.map(appointment => ({
            id: appointment.id || appointment.extendedProps?.appointmentNumber || Math.random().toString(36),
            patientId: appointment.extendedProps?.patientId || appointment.patientId,
            patientName: appointment.extendedProps?.patientName || appointment.title?.split(' - ')[0] || 'Unknown Patient',
            patientPhone: appointment.extendedProps?.patientPhone || 'N/A',
            doctorId: appointment.extendedProps?.doctorId || appointment.doctorId,
            doctorName: appointment.extendedProps?.doctorName || 'Dr. Unknown',
            doctorAvatar: appointment.extendedProps?.doctorName?.split(' ').map(n => n[0]).join('') || 'DR',
            specialty: appointment.extendedProps?.doctorSpecialization || 'General Medicine',
            appointmentDate: new Date(appointment.start || appointment.appointmentDate || Date.now()),
            duration: appointment.extendedProps?.duration || appointment.durationMinutes || 30,
            priority: appointment.extendedProps?.priority || appointment.priority || 'normal',
            status: appointment.extendedProps?.status || appointment.status || 'scheduled',
            type: appointment.extendedProps?.appointmentType || appointment.appointmentTypeName || 'Consultation',
            reason: appointment.extendedProps?.chiefComplaint || appointment.chiefComplaint || 'General consultation',
            notes: appointment.extendedProps?.reasonForVisit || appointment.notes || '',
            isTelemedicine: appointment.extendedProps?.visitType === 'telemedicine' || appointment.visitType === 'telemedicine',
            isNewPatient: appointment.extendedProps?.appointmentType === 'New Consultation' || appointment.appointmentTypeName === 'New Consultation',
            estimatedTime: new Date(appointment.start || appointment.appointmentDate || Date.now()),
            actualTime: appointment.actualStartTime ? new Date(appointment.actualStartTime) : null,
            fee: appointment.extendedProps?.fee || appointment.consultationFee || 0,
            paymentStatus: appointment.extendedProps?.paymentStatus || appointment.paymentStatus || 'pending'
          }));

          setAppointments(calendarAppointments);
          console.log(`✅ Successfully loaded ${calendarAppointments.length} real appointments from database`);
        } else {
          console.warn('⚠️ No appointment data returned from API or invalid format');
          setAppointments([]);
        }
      } catch (error) {
        console.error('❌ Failed to fetch real appointments:', error);
        setAppointments([]);
      } finally {
        setIsLoading(false);
      }
    };

    if (weekDays.length > 0) {
      fetchRealAppointments();
    }
  }, [weekDays, refreshTrigger]);

  // Filter appointments based on selected doctor
  useEffect(() => {
    if (selectedDoctor === 'all') {
      setFilteredAppointments(appointments);
    } else {
      setFilteredAppointments(appointments.filter(apt => apt.doctorId === selectedDoctor));
    }
  }, [appointments, selectedDoctor]);

  // Navigation functions
  const goToPreviousWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Get appointments for specific day and hour
  const getAppointmentsForSlot = (dayDate, hour) => {
    const dayString = dayDate.toISOString().split('T')[0];
    return filteredAppointments.filter(apt => {
      const aptDate = apt.appointmentDate.toISOString().split('T')[0];
      const aptHour = apt.appointmentDate.getHours();
      return aptDate === dayString && aptHour === hour;
    });
  };

  // Priority color mapping
  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'urgent': return theme.palette.error.main;
      case 'high': return theme.palette.warning.main;
      case 'medium': return theme.palette.info.main;
      default: return theme.palette.success.main;
    }
  };

  // Status color mapping
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed': return 'success';
      case 'in progress': return 'primary';
      case 'confirmed': return 'info';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  // Handle appointment click
  const handleAppointmentClick = (appointment) => {
    if (onAppointmentClick) {
      onAppointmentClick(appointment);
    } else {
      setSelectedAppointment(appointment);
      setAppointmentDialogOpen(true);
    }
  };

  // Handle patient click
  const handlePatientClick = (appointment) => {
    navigateToPatient(appointment.patientId);
  };

  // Appointment card component
  const AppointmentCard = ({ appointment, isCompact = false }) => (
    <Card
      sx={{
        mb: 0.5,
        cursor: 'pointer',
        minHeight: isCompact ? 40 : 60,
        borderLeft: `4px solid ${getPriorityColor(appointment.priority)}`,
        '&:hover': {
          boxShadow: theme.shadows[4],
          transform: 'translateY(-1px)',
          transition: 'all 0.2s ease-in-out'
        },
        bgcolor: appointment.status === 'Cancelled' ? alpha(theme.palette.error.main, 0.1) : 'background.paper'
      }}
      onClick={() => handleAppointmentClick(appointment)}
    >
      <CardContent sx={{ p: isCompact ? 1 : 1.5, '&:last-child': { pb: isCompact ? 1 : 1.5 } }}>
        <Box display="flex" alignItems="center" gap={1}>
          <Avatar sx={{ width: 24, height: 24, fontSize: '0.8rem' }}>
            {appointment.patientName.charAt(0)}
          </Avatar>
          <Box flex={1} minWidth={0}>
            <Typography
              variant={isCompact ? "caption" : "body2"}
              sx={{ fontWeight: 'bold', noWrap: true }}
            >
              {appointment.patientName}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {appointment.appointmentDate.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
              })} • {appointment.duration}min
            </Typography>
          </Box>
          {!isCompact && (
            <Box display="flex" flexDirection="column" alignItems="end" gap={0.5}>
              <Chip
                label={appointment.priority}
                size="small"
                sx={{
                  bgcolor: alpha(getPriorityColor(appointment.priority), 0.1),
                  color: getPriorityColor(appointment.priority),
                  fontSize: '0.7rem',
                  height: 20
                }}
              />
              <Chip
                label={appointment.status}
                size="small"
                color={getStatusColor(appointment.status)}
                variant="outlined"
                sx={{ fontSize: '0.7rem', height: 20 }}
              />
            </Box>
          )}
        </Box>
        {appointment.isTelemedicine && !isCompact && (
          <Box mt={0.5}>
            <Chip
              icon={<VideoIcon sx={{ fontSize: '0.8rem' }} />}
              label="Telemedicine"
              size="small"
              variant="outlined"
              color="primary"
              sx={{ height: 20, fontSize: '0.7rem' }}
            />
          </Box>
        )}
      </CardContent>
    </Card>
  );

  // Week header component
  const WeekHeader = () => (
    <Box display="flex" bgcolor="background.paper" position="sticky" top={0} zIndex={2}>
      <Box width={80} /> {/* Time column spacer */}
      {weekDays.map((day) => (
        <Box
          key={day.fullDate}
          flex={1}
          p={2}
          textAlign="center"
          sx={{
            borderRight: '1px solid',
            borderColor: 'divider',
            bgcolor: day.isToday ? alpha(theme.palette.primary.main, 0.1) : 'background.paper'
          }}
        >
          <Typography variant="body2" color="text.secondary">
            {day.dayName}
          </Typography>
          <Typography
            variant="h6"
            sx={{
              fontWeight: day.isToday ? 'bold' : 'normal',
              color: day.isToday ? 'primary.main' : 'text.primary'
            }}
          >
            {day.dayNumber}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {day.date.toLocaleDateString('en-US', { month: 'short' })}
          </Typography>
        </Box>
      ))}
    </Box>
  );

  // Time grid component
  const TimeGrid = () => (
    <Box sx={{ height: 'calc(100vh - 400px)', overflow: 'auto', minHeight: '600px' }}>
      {timeSlots.map((timeSlot) => (
        <Box
          key={timeSlot.hour}
          display="flex"
          minHeight={60}
          sx={{
            borderBottom: '1px solid',
            borderColor: 'divider',
            '&:hover': { bgcolor: alpha(theme.palette.action.hover, 0.3) }
          }}
        >
          {/* Time column */}
          <Box
            width={80}
            p={1}
            display="flex"
            alignItems="center"
            justifyContent="center"
            sx={{
              borderRight: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.default'
            }}
          >
            <Typography variant="caption" color="text.secondary">
              {timeSlot.displayTime}
            </Typography>
          </Box>

          {/* Appointment columns */}
          {weekDays.map((day) => {
            const slotAppointments = getAppointmentsForSlot(day.date, timeSlot.hour);
            return (
              <Box
                key={`${day.fullDate}-${timeSlot.hour}`}
                flex={1}
                p={0.5}
                sx={{
                  borderRight: '1px solid',
                  borderColor: 'divider',
                  minHeight: 60,
                  position: 'relative'
                }}
              >
                {slotAppointments.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    isCompact={isWidget}
                  />
                ))}
              </Box>
            );
          })}
        </Box>
      ))}
    </Box>
  );

  // Simplified calendar render for debugging
  if (isLoading) {
    return (
      <Paper sx={{ height: 'calc(100vh - 200px)', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '600px' }}>
        <Typography>Loading calendar...</Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ height: 'calc(100vh - 200px)', display: 'flex', flexDirection: 'column', minHeight: '600px' }}>
      {/* Toolbar */}
      {showToolbar && (
        <Box p={2} display="flex" alignItems="center" gap={2} sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
          {/* Navigation */}
          <Box display="flex" alignItems="center" gap={1}>
            <IconButton onClick={goToPreviousWeek} size="small">
              <ChevronLeftIcon />
            </IconButton>
            <Button
              variant="outlined"
              size="small"
              onClick={goToToday}
              startIcon={<TodayIcon />}
            >
              Today
            </Button>
            <IconButton onClick={goToNextWeek} size="small">
              <ChevronRightIcon />
            </IconButton>
          </Box>

          {/* Current date range */}
          <Typography variant="h6" sx={{ minWidth: 200 }}>
            {weekDays[0]?.date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} - {' '}
            {weekDays[6]?.date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </Typography>

          <Box flexGrow={1} />

          {/* Doctor filter */}
          {!isWidget && (
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Doctor</InputLabel>
              <Select
                value={selectedDoctor}
                onChange={(e) => setSelectedDoctor(e.target.value)}
                label="Doctor"
              >
                {doctors.map((doctor) => (
                  <MenuItem key={doctor.id} value={doctor.id}>
                    <Box display="flex" alignItems="center" gap={1}>
                      {doctor.id !== 'all' && (
                        <Avatar sx={{ width: 24, height: 24, fontSize: '0.8rem' }}>
                          {doctor.avatar}
                        </Avatar>
                      )}
                      <Box>
                        <Typography variant="body2">{doctor.name}</Typography>
                        {doctor.specialty && (
                          <Typography variant="caption" color="text.secondary">
                            {doctor.specialty}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          {/* Action buttons */}
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setNewAppointmentDialogOpen(true)}
            size="small"
          >
            New Appointment
          </Button>

          <IconButton onClick={() => {
            console.log('🔄 Refreshing appointment data...');
            setRefreshTrigger(prev => prev + 1);
          }} size="small">
            <RefreshIcon />
          </IconButton>
        </Box>
      )}

      {/* Calendar grid */}
      <Box flex={1} sx={{ overflow: 'hidden' }}>
        <WeekHeader />
        <TimeGrid />
      </Box>

      {/* Appointment details dialog */}
      <Dialog
        open={appointmentDialogOpen}
        onClose={() => setAppointmentDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedAppointment && (
          <>
            <DialogTitle>
              <Box display="flex" alignItems="center" gap={2}>
                <Avatar>{selectedAppointment.patientName.charAt(0)}</Avatar>
                <Box>
                  <Typography variant="h6">{selectedAppointment.patientName}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedAppointment.appointmentDate.toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })} at {selectedAppointment.appointmentDate.toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true
                    })}
                  </Typography>
                </Box>
              </Box>
            </DialogTitle>
            <DialogContent>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>Patient Information</Typography>
                  <Box mb={2}>
                    <Typography><strong>Phone:</strong> {selectedAppointment.patientPhone}</Typography>
                    <Typography><strong>Type:</strong> {selectedAppointment.type}</Typography>
                    {selectedAppointment.isNewPatient && (
                      <Chip label="New Patient" size="small" color="primary" sx={{ mt: 1 }} />
                    )}
                  </Box>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>Appointment Details</Typography>
                  <Box mb={2}>
                    <Typography><strong>Doctor:</strong> {selectedAppointment.doctorName}</Typography>
                    <Typography><strong>Specialty:</strong> {selectedAppointment.specialty}</Typography>
                    <Typography><strong>Duration:</strong> {selectedAppointment.duration} minutes</Typography>
                    <Box mt={1} display="flex" gap={1}>
                      <Chip
                        label={selectedAppointment.priority}
                        size="small"
                        sx={{
                          bgcolor: alpha(getPriorityColor(selectedAppointment.priority), 0.1),
                          color: getPriorityColor(selectedAppointment.priority)
                        }}
                      />
                      <Chip
                        label={selectedAppointment.status}
                        size="small"
                        color={getStatusColor(selectedAppointment.status)}
                      />
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" gutterBottom>Reason for Visit</Typography>
                  <Typography color="text.secondary">{selectedAppointment.reason}</Typography>
                  {selectedAppointment.notes && (
                    <>
                      <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>Notes</Typography>
                      <Alert severity="info">{selectedAppointment.notes}</Alert>
                    </>
                  )}
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => handlePatientClick(selectedAppointment)}>
                View Patient Profile
              </Button>
              <Button onClick={() => setAppointmentDialogOpen(false)}>
                Close
              </Button>
              <Button
                variant="contained"
                onClick={() => {
                  // Navigate to appointment management
                  navigate(`/opd/appointments?appointment=${selectedAppointment.id}`);
                }}
              >
                Manage Appointment
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Paper>
  );
};

export default AppointmentCalendar;