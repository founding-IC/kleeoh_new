/**
 * Appointment Calendar Page for Kleeoh Enterprise Medical Platform
 * Full-screen appointment calendar with enterprise features
 */

import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Paper,
  Breadcrumbs,
  Link,
  Alert,
  Fab,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon
} from '@mui/material';
import {
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  Add as AddIcon,
  CalendarToday as CalendarIcon,
  People as PeopleIcon,
  Schedule as ScheduleIcon,
  Assessment as ReportsIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import AppointmentCalendar from '../../components/appointments/AppointmentCalendar';
import { FeatureFlag } from '../../components/feature-controlled';
import { selectUser, selectOrganization } from '../../store/slices/authSlice';

const AppointmentCalendarPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);

  const [speedDialOpen, setSpeedDialOpen] = useState(false);

  const handleSpeedDialToggle = () => {
    setSpeedDialOpen(!speedDialOpen);
  };

  const handleSpeedDialClose = () => {
    setSpeedDialOpen(false);
  };

  const speedDialActions = [
    {
      icon: <AddIcon />,
      name: 'New Appointment',
      onClick: () => {
        // Navigate to new appointment form
        console.log('New appointment');
      }
    },
    {
      icon: <PeopleIcon />,
      name: 'Patient List',
      onClick: () => {
        // Navigate to patient list
        console.log('Patient list');
      }
    },
    {
      icon: <ScheduleIcon />,
      name: 'Schedule Management',
      onClick: () => {
        // Navigate to schedule management
        console.log('Schedule management');
      }
    },
    {
      icon: <ReportsIcon />,
      name: 'Appointment Reports',
      onClick: () => {
        // Navigate to appointment reports
        console.log('Appointment reports');
      }
    }
  ];

  return (
    <MainLayout>
      <Box sx={{ flexGrow: 1, p: 3 }}>
          {/* Breadcrumbs */}
          <Breadcrumbs
            aria-label="breadcrumb"
            separator={<NavigateNextIcon fontSize="small" />}
            sx={{ mb: 3 }}
          >
            <Link
              underline="hover"
              sx={{ display: 'flex', alignItems: 'center' }}
              color="inherit"
              href="/dashboard"
            >
              <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
              Dashboard
            </Link>
            <Link
              underline="hover"
              sx={{ display: 'flex', alignItems: 'center' }}
              color="inherit"
              href="/appointments"
            >
              <CalendarIcon sx={{ mr: 0.5 }} fontSize="inherit" />
              Appointments
            </Link>
            <Typography
              sx={{ display: 'flex', alignItems: 'center' }}
              color="text.primary"
            >
              Calendar
            </Typography>
          </Breadcrumbs>

          {/* Page Header */}
          <Box mb={3}>
            <Typography variant="h4" component="h1" gutterBottom>
              Appointment Calendar
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Manage appointments with weekly calendar view, 24-hour timeline, and real-time updates
            </Typography>
          </Box>

          {/* Role-based access info */}
          <Alert severity="info" sx={{ mb: 3 }}>
            <strong>Admin View:</strong> You can see all doctors' appointments. Use the doctor filter to view specific schedules.
          </Alert>

          {/* Calendar Component */}
          <Paper sx={{ height: 'calc(100vh - 250px)', overflow: 'hidden' }}>
            <AppointmentCalendar
              view="week"
              height="calc(100vh - 300px)"
              showToolbar={true}
              onAppointmentClick={(appointment) => {
                console.log('Appointment clicked:', appointment);
                // Handle appointment click
              }}
            />
          </Paper>

          {/* Speed Dial for Quick Actions */}
          <SpeedDial
            ariaLabel="Quick Actions"
            sx={{ position: 'fixed', bottom: 24, right: 24 }}
            icon={<SpeedDialIcon />}
            onClose={handleSpeedDialClose}
            onOpen={handleSpeedDialToggle}
            open={speedDialOpen}
          >
            {speedDialActions.map((action) => (
              <SpeedDialAction
                key={action.name}
                icon={action.icon}
                tooltipTitle={action.name}
                tooltipOpen
                onClick={() => {
                  action.onClick();
                  handleSpeedDialClose();
                }}
              />
            ))}
          </SpeedDial>
        </Box>
    </MainLayout>
  );
};

export default AppointmentCalendarPage;