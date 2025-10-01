/**
 * Appointment Calendar Widget for Dashboard
 * Compact version of appointment calendar for dashboard integration
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Card,
  CardHeader,
  CardContent,
  CardActions,
  Box,
  Typography,
  Button,
  IconButton,
  Chip,
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Badge,
  useTheme,
  alpha
} from '@mui/material';
import {
  CalendarToday as CalendarIcon,
  MoreVert as MoreVertIcon,
  Add as AddIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  AccessTime as TimeIcon,
  Person as PersonIcon,
  VideoCall as VideoIcon,
  Today as TodayIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';

import AppointmentCalendar from '../../../appointments/AppointmentCalendar';
import { selectUser } from '../../../../store/slices/authSlice';

const AppointmentCalendarWidget = ({
  variant = 'today', // 'today', 'week', 'calendar'
  maxHeight = 400,
  showHeader = true
}) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const user = useSelector(selectUser);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState(variant);

  // Mock today's appointments
  const todaysAppointments = [
    {
      id: 1,
      time: '09:00 AM',
      patient: 'Amit Rao',
      avatar: 'AR',
      duration: 30,
      priority: 'High',
      status: 'Confirmed',
      type: 'Consultation',
      isNext: true
    },
    {
      id: 2,
      time: '09:30 AM',
      patient: 'Priya Sharma',
      avatar: 'PS',
      duration: 45,
      priority: 'Medium',
      status: 'Scheduled',
      type: 'Follow-up',
      isTelemedicine: true
    },
    {
      id: 3,
      time: '10:30 AM',
      patient: 'Rajesh Kumar',
      avatar: 'RK',
      duration: 30,
      priority: 'Low',
      status: 'Confirmed',
      type: 'Routine Check-up'
    },
    {
      id: 4,
      time: '11:00 AM',
      patient: 'Sunita Patel',
      avatar: 'SP',
      duration: 60,
      priority: 'Urgent',
      status: 'In Progress',
      type: 'Emergency'
    },
    {
      id: 5,
      time: '02:00 PM',
      patient: 'Vikram Singh',
      avatar: 'VS',
      duration: 30,
      priority: 'Medium',
      status: 'Scheduled',
      type: 'Consultation'
    }
  ];

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'urgent': return theme.palette.error.main;
      case 'high': return theme.palette.warning.main;
      case 'medium': return theme.palette.info.main;
      default: return theme.palette.success.main;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'in progress': return 'primary';
      case 'confirmed': return 'success';
      case 'scheduled': return 'info';
      default: return 'default';
    }
  };

  const handleAppointmentClick = (appointment) => {
    navigate(`/appointments/calendar?appointment=${appointment.id}`);
  };

  const handleViewCalendar = () => {
    navigate('/appointments/calendar');
  };

  const handleNewAppointment = () => {
    navigate('/appointments/new');
  };

  // Today's appointments list view
  const TodayView = () => (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6" color="primary">
          Today's Schedule
        </Typography>
        <Box display="flex" gap={1}>
          <Chip
            icon={<TodayIcon sx={{ fontSize: '0.8rem' }} />}
            label={`${todaysAppointments.length} appointments`}
            size="small"
            color="primary"
            variant="outlined"
          />
        </Box>
      </Box>

      {todaysAppointments.length === 0 ? (
        <Box textAlign="center" py={4}>
          <ScheduleIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
          <Typography variant="body2" color="text.secondary">
            No appointments scheduled for today
          </Typography>
          <Button
            size="small"
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={handleNewAppointment}
            sx={{ mt: 2 }}
          >
            Schedule Appointment
          </Button>
        </Box>
      ) : (
        <List dense>
          {todaysAppointments.map((appointment, index) => (
            <React.Fragment key={appointment.id}>
              <ListItem
                button
                onClick={() => handleAppointmentClick(appointment)}
                sx={{
                  borderRadius: 1,
                  mb: 0.5,
                  bgcolor: appointment.isNext ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                  border: appointment.isNext ? `1px solid ${alpha(theme.palette.primary.main, 0.3)}` : 'none',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.action.hover, 0.1)
                  }
                }}
              >
                <ListItemAvatar>
                  <Badge
                    color="primary"
                    variant="dot"
                    invisible={!appointment.isNext}
                    sx={{
                      '& .MuiBadge-badge': {
                        top: 8,
                        right: 8
                      }
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 36,
                        height: 36,
                        fontSize: '0.9rem',
                        bgcolor: getPriorityColor(appointment.priority),
                        color: 'white'
                      }}
                    >
                      {appointment.avatar}
                    </Avatar>
                  </Badge>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography variant="body2" fontWeight="bold">
                        {appointment.patient}
                      </Typography>
                      {appointment.isTelemedicine && (
                        <VideoIcon sx={{ fontSize: '1rem', color: 'primary.main' }} />
                      )}
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        {appointment.time} • {appointment.duration}min • {appointment.type}
                      </Typography>
                      <Box display="flex" gap={0.5} mt={0.5}>
                        <Chip
                          label={appointment.status}
                          size="small"
                          color={getStatusColor(appointment.status)}
                          sx={{ height: 18, fontSize: '0.65rem' }}
                        />
                      </Box>
                    </Box>
                  }
                />
                <ListItemSecondaryAction>
                  <Box textAlign="right">
                    <Typography variant="caption" color="text.secondary">
                      {appointment.time}
                    </Typography>
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: getPriorityColor(appointment.priority),
                        ml: 'auto',
                        mt: 0.5
                      }}
                    />
                  </Box>
                </ListItemSecondaryAction>
              </ListItem>
              {index < todaysAppointments.length - 1 && <Divider variant="inset" />}
            </React.Fragment>
          ))}
        </List>
      )}
    </Box>
  );

  // Mini calendar view
  const CalendarView = () => (
    <Box sx={{ height: maxHeight - 120 }}>
      <AppointmentCalendar
        view="week"
        height={maxHeight - 120}
        showToolbar={false}
        isWidget={true}
        onAppointmentClick={handleAppointmentClick}
      />
    </Box>
  );

  return (
    <Card sx={{ height: maxHeight }}>
      {showHeader && (
        <CardHeader
          avatar={
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              <CalendarIcon />
            </Avatar>
          }
          title="Appointments"
          subheader={
            view === 'today'
              ? `Today, ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}`
              : 'Weekly Calendar View'
          }
          action={
            <Box display="flex" alignItems="center" gap={1}>
              {view === 'calendar' && (
                <Box display="flex">
                  <IconButton size="small" onClick={() => {
                    const newDate = new Date(currentDate);
                    newDate.setDate(currentDate.getDate() - 7);
                    setCurrentDate(newDate);
                  }}>
                    <ChevronLeftIcon />
                  </IconButton>
                  <IconButton size="small" onClick={() => {
                    const newDate = new Date(currentDate);
                    newDate.setDate(currentDate.getDate() + 7);
                    setCurrentDate(newDate);
                  }}>
                    <ChevronRightIcon />
                  </IconButton>
                </Box>
              )}
              <IconButton size="small">
                <MoreVertIcon />
              </IconButton>
            </Box>
          }
        />
      )}

      <CardContent sx={{ height: maxHeight - (showHeader ? 140 : 60), overflow: 'auto', pb: 1 }}>
        {view === 'today' ? <TodayView /> : <CalendarView />}
      </CardContent>

      <CardActions sx={{ justifyContent: 'space-between', px: 2, py: 1 }}>
        <Button
          size="small"
          onClick={() => setView(view === 'today' ? 'calendar' : 'today')}
        >
          {view === 'today' ? 'Calendar View' : 'Today View'}
        </Button>
        <Box display="flex" gap={1}>
          <Button
            size="small"
            startIcon={<AddIcon />}
            onClick={handleNewAppointment}
          >
            New
          </Button>
          <Button
            size="small"
            variant="contained"
            onClick={handleViewCalendar}
          >
            View All
          </Button>
        </Box>
      </CardActions>
    </Card>
  );
};

export default AppointmentCalendarWidget;