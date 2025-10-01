/**
 * Doctor-specific Calendar View Component
 * Personalized appointment calendar for individual doctors
 */

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Card,
  CardHeader,
  CardContent,
  Typography,
  Avatar,
  Chip,
  Button,
  IconButton,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  useTheme,
  alpha
} from '@mui/material';
import {
  Person as PersonIcon,
  Schedule as ScheduleIcon,
  AccessTime as TimeIcon,
  VideoCall as VideoIcon,
  Phone as PhoneIcon,
  Today as TodayIcon,
  NavigateNext as NextIcon,
  NavigateBefore as PrevIcon
} from '@mui/icons-material';

import { selectUser } from '../../store/slices/authSlice';
import AppointmentCalendar from './AppointmentCalendar';

const DoctorCalendarView = ({
  doctorId = null,
  viewMode = 'today', // 'today', 'week'
  isCompact = false
}) => {
  const theme = useTheme();
  const user = useSelector(selectUser);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDoctor, setSelectedDoctor] = useState(doctorId || user?.id);

  // Mock doctor info
  const doctorInfo = {
    id: selectedDoctor,
    name: user?.full_name || 'Dr. Current User',
    avatar: user?.full_name?.charAt(0) || 'DR',
    specialty: 'General Medicine',
    nextAppointment: '2:00 PM - Sarah Johnson'
  };

  // Check if current user can view this doctor's calendar
  const canViewCalendar = () => {
    // Current user can always view their own calendar
    if (selectedDoctor === user?.id) return true;

    // Admin/front desk can view all calendars
    if (user?.role === 'admin' || user?.role === 'receptionist') return true;

    return false;
  };

  if (!canViewCalendar()) {
    return (
      <Card>
        <CardContent>
          <Alert severity="warning">
            You don't have permission to view this doctor's calendar.
          </Alert>
        </CardContent>
      </Card>
    );
  }

  const TodayView = () => (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6">
          Today's Schedule
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {currentDate.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric'
          })}
        </Typography>
      </Box>

      {/* Next appointment highlight */}
      <Alert severity="info" sx={{ mb: 2 }}>
        <strong>Next:</strong> {doctorInfo.nextAppointment}
      </Alert>

      {/* Today's appointment list */}
      <List dense>
        {/* Mock appointments for today */}
        {[
          { time: '9:00 AM', patient: 'John Doe', type: 'Consultation', priority: 'High' },
          { time: '10:30 AM', patient: 'Jane Smith', type: 'Follow-up', priority: 'Medium' },
          { time: '2:00 PM', patient: 'Sarah Johnson', type: 'Check-up', priority: 'Low', isNext: true },
          { time: '3:30 PM', patient: 'Mike Wilson', type: 'Emergency', priority: 'Urgent' }
        ].map((apt, index) => (
          <React.Fragment key={index}>
            <ListItem
              sx={{
                bgcolor: apt.isNext ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                borderRadius: 1,
                mb: 0.5
              }}
            >
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                  {apt.patient.charAt(0)}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={apt.patient}
                secondary={`${apt.time} • ${apt.type}`}
              />
              <Chip
                label={apt.priority}
                size="small"
                color={
                  apt.priority === 'Urgent' ? 'error' :
                  apt.priority === 'High' ? 'warning' :
                  apt.priority === 'Medium' ? 'info' : 'success'
                }
              />
            </ListItem>
            {index < 3 && <Divider variant="inset" />}
          </React.Fragment>
        ))}
      </List>
    </Box>
  );

  const WeekView = () => (
    <AppointmentCalendar
      doctorFilter={selectedDoctor}
      height={isCompact ? 300 : 500}
      showToolbar={!isCompact}
      isWidget={isCompact}
    />
  );

  return (
    <Card>
      <CardHeader
        avatar={
          <Avatar sx={{ bgcolor: 'primary.main' }}>
            {doctorInfo.avatar}
          </Avatar>
        }
        title={doctorInfo.name}
        subheader={doctorInfo.specialty}
        action={
          <Box display="flex" gap={1}>
            <IconButton
              size="small"
              onClick={() => {
                const newDate = new Date(currentDate);
                newDate.setDate(currentDate.getDate() - 1);
                setCurrentDate(newDate);
              }}
            >
              <PrevIcon />
            </IconButton>
            <Button
              size="small"
              startIcon={<TodayIcon />}
              onClick={() => setCurrentDate(new Date())}
            >
              Today
            </Button>
            <IconButton
              size="small"
              onClick={() => {
                const newDate = new Date(currentDate);
                newDate.setDate(currentDate.getDate() + 1);
                setCurrentDate(newDate);
              }}
            >
              <NextIcon />
            </IconButton>
          </Box>
        }
      />
      <CardContent>
        {viewMode === 'today' ? <TodayView /> : <WeekView />}
      </CardContent>
    </Card>
  );
};

export default DoctorCalendarView;