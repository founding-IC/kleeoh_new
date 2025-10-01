/**
 * Main Dashboard Page for Kleeoh Enterprise Medical Platform
 * Enterprise-grade dashboard with comprehensive feature flag integration
 */

import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Badge
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  People as PeopleIcon,
  LocalHospital as HospitalIcon,
  Receipt as ReceiptIcon,
  Psychology as AIIcon,
  QrCode2 as QrCodeIcon,
  Notifications as NotificationsIcon,
  Schedule as ScheduleIcon,
  Assessment as AssessmentIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Speed as SpeedIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import AppointmentCalendarWidget from '../../components/dashboard/widgets/appointments/AppointmentCalendarWidget';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const MainDashboardPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  // Mock data - in real app, this would come from APIs
  const dashboardStats = {
    todayPatients: 45,
    todayRevenue: 125000,
    pendingAppointments: 12,
    activeBeds: 34,
    totalBeds: 50,
    pharmacyAlerts: 5
  };

  const recentPatients = [
    { id: 1, name: 'John Doe', uhid: 'KLH001', time: '10:30 AM', status: 'Waiting' },
    { id: 2, name: 'Jane Smith', uhid: 'KLH002', time: '11:15 AM', status: 'In Progress' },
    { id: 3, name: 'Robert Johnson', uhid: 'KLH003', time: '12:00 PM', status: 'Completed' },
    { id: 4, name: 'Mary Wilson', uhid: 'KLH004', time: '2:30 PM', status: 'Scheduled' }
  ];

  const quickActions = [
    {
      title: 'New Patient Registration',
      icon: <PeopleIcon />,
      color: 'primary',
      flagRequired: 'CORE_PATIENT_REGISTRATION',
      path: '/patients/new'
    },
    {
      title: 'OPD Billing',
      icon: <ReceiptIcon />,
      color: 'secondary',
      flagRequired: 'HMS_BILLING_PAGE',
      path: '/opd/billing'
    },
    {
      title: 'IPD Admission',
      icon: <HospitalIcon />,
      color: 'info',
      flagRequired: 'HMS_IPD_PAGE',
      path: '/ipd/admission'
    },
    {
      title: 'AI Insights',
      icon: <AIIcon />,
      color: 'warning',
      flagRequired: 'AI_INSIGHTS_PAGE',
      path: '/ai/insights'
    }
  ];

  const systemAlerts = [
    { type: 'warning', message: 'Low pharmacy stock: Paracetamol (5 units remaining)', time: '2 min ago' },
    { type: 'info', message: 'New AI diagnostic suggestion available for Patient KLH002', time: '15 min ago' },
    { type: 'success', message: 'System backup completed successfully', time: '1 hour ago' },
    { type: 'error', message: 'Failed payment for Bill #OPD2024001', time: '2 hours ago' }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Waiting': return 'warning';
      case 'In Progress': return 'info';
      case 'Completed': return 'success';
      case 'Scheduled': return 'default';
      default: return 'default';
    }
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'warning': return <WarningIcon color="warning" />;
      case 'error': return <WarningIcon color="error" />;
      case 'success': return <CheckCircleIcon color="success" />;
      case 'info': return <NotificationsIcon color="info" />;
      default: return <NotificationsIcon />;
    }
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Welcome Section */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom>
            Welcome back, {user?.full_name || 'User'}! 👋
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {organization?.org_name || 'Organization'} • {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </Typography>
        </Box>

        {/* Quick Stats */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                    <PeopleIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                      {dashboardStats.todayPatients}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Today's Patients
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <FeatureFlag
              flag="DASHBOARD_REVENUE_WIDGET"
              fallback={
                <SubscriptionGate
                  requiredTier="professional"
                  featureName="Revenue Widget"
                  showUpgradeCard={false}
                >
                  <Card sx={{ opacity: 0.6 }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                          <TrendingUpIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="h5">Pro Feature</Typography>
                          <Typography variant="body2">Revenue Tracking</Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </SubscriptionGate>
              }
            >
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                      <TrendingUpIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                        ₹{dashboardStats.todayRevenue.toLocaleString()}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Today's Revenue
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </FeatureFlag>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <FeatureFlag flag="HMS_APPOINTMENT_SCHEDULING">
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                      <ScheduleIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                        {dashboardStats.pendingAppointments}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Pending Appointments
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </FeatureFlag>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <FeatureFlag flag="HMS_BED_MANAGEMENT">
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                      <HospitalIcon />
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                        {dashboardStats.activeBeds}/{dashboardStats.totalBeds}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Bed Occupancy
                      </Typography>
                    </Box>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={(dashboardStats.activeBeds / dashboardStats.totalBeds) * 100}
                    sx={{ height: 6, borderRadius: 3 }}
                  />
                </CardContent>
              </Card>
            </FeatureFlag>
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          {/* Quick Actions */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Actions
                </Typography>
                <Grid container spacing={2}>
                  {quickActions.map((action, index) => (
                    <Grid item xs={6} key={index}>
                      <FeatureFlag
                        flag={action.flagRequired}
                        fallback={
                          <Button
                            variant="outlined"
                            fullWidth
                            sx={{ p: 2, opacity: 0.6 }}
                            disabled
                          >
                            <Box sx={{ textAlign: 'center' }}>
                              {action.icon}
                              <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                                {action.title}
                              </Typography>
                              <Chip label="Pro" size="small" sx={{ mt: 0.5 }} />
                            </Box>
                          </Button>
                        }
                      >
                        <Button
                          variant="outlined"
                          color={action.color}
                          fullWidth
                          sx={{ p: 2, minHeight: 80 }}
                          onClick={() => console.log(`Navigate to: ${action.path}`)}
                        >
                          <Box sx={{ textAlign: 'center' }}>
                            {action.icon}
                            <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                              {action.title}
                            </Typography>
                          </Box>
                        </Button>
                      </FeatureFlag>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Patients */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Patients
                </Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Patient</TableCell>
                        <TableCell>UHID</TableCell>
                        <TableCell>Time</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {recentPatients.map((patient) => (
                        <TableRow key={patient.id} hover>
                          <TableCell>{patient.name}</TableCell>
                          <TableCell>{patient.uhid}</TableCell>
                          <TableCell>{patient.time}</TableCell>
                          <TableCell>
                            <Chip
                              label={patient.status}
                              size="small"
                              color={getStatusColor(patient.status)}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Appointment Calendar Widget */}
          <Grid item xs={12} lg={8}>
            <FeatureFlag
              flag="APPOINTMENT_CALENDAR"
              fallback={
                <SubscriptionGate
                  requiredTier="professional"
                  featureName="Appointment Calendar"
                  showUpgradeCard={true}
                >
                  <Card sx={{ opacity: 0.6 }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Appointment Calendar
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Weekly calendar view with 24-hour timeline for managing appointments
                      </Typography>
                    </CardContent>
                  </Card>
                </SubscriptionGate>
              }
            >
              <AppointmentCalendarWidget
                variant="calendar"
                maxHeight={450}
                showHeader={true}
              />
            </FeatureFlag>
          </Grid>

          {/* AI Insights Widget */}
          <Grid item xs={12} lg={4}>
            <FeatureFlag
              flag="AI_INSIGHTS_PAGE"
              fallback={
                <SubscriptionGate
                  requiredTier="enterprise"
                  featureName="AI Insights Dashboard"
                  featureDescription="Get AI-powered insights and recommendations for your practice"
                >
                  <Card sx={{ opacity: 0.6 }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        🤖 AI Insights (Enterprise)
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Upgrade to Enterprise to unlock AI-powered insights and recommendations.
                      </Typography>
                    </CardContent>
                  </Card>
                </SubscriptionGate>
              }
            >
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    🤖 AI Insights
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'success.light' }}>
                          <AIIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary="High Risk Patient Alert"
                        secondary="Patient KLH002 shows elevated risk factors for diabetes"
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'info.light' }}>
                          <AssessmentIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary="Revenue Optimization"
                        secondary="Consider adding diagnostic package for cardiac patients"
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'warning.light' }}>
                          <SpeedIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary="Efficiency Suggestion"
                        secondary="Peak appointment time: 10-11 AM. Consider scheduling optimization"
                      />
                    </ListItem>
                  </List>
                </CardContent>
              </Card>
            </FeatureFlag>
          </Grid>

          {/* System Alerts */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="h6">
                    System Alerts
                  </Typography>
                  <Badge badgeContent={systemAlerts.length} color="error">
                    <NotificationsIcon />
                  </Badge>
                </Box>
                <List dense>
                  {systemAlerts.map((alert, index) => (
                    <React.Fragment key={index}>
                      <ListItem>
                        <ListItemAvatar>
                          {getAlertIcon(alert.type)}
                        </ListItemAvatar>
                        <ListItemText
                          primary={alert.message}
                          secondary={alert.time}
                        />
                      </ListItem>
                      {index < systemAlerts.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Feature Demo Section */}
        <Grid container spacing={3} sx={{ mt: 2 }}>
          <Grid item xs={12}>
            <Card sx={{ background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  🎉 Enterprise Feature Flag System Active
                </Typography>
                <Typography variant="body2" sx={{ mb: 2, opacity: 0.9 }}>
                  Your subscription tier: <strong>{organization?.subscription_tier?.toUpperCase() || 'STARTER'}</strong>
                  • Click the menu (☰) to explore all available features based on your subscription.
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Chip label="✅ Patient Management" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }} />
                  <Chip label="✅ Feature Flag System" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }} />
                  <Chip label="✅ Subscription Control" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }} />
                  <Chip label="✅ Enterprise Dashboard" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </MainLayout>
  );
};

export default MainDashboardPage;