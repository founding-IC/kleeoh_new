/**
 * ENTERPRISE APPOINTMENT MANAGEMENT PAGE
 * Comprehensive appointment management combining calendar view and advanced features
 * Competing with Clinicea's appointment management capabilities
 */

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Card,
  CardContent,
  Grid,
  Button,
  IconButton,
  Chip,
  Avatar,
  Alert,
  Breadcrumbs,
  Link,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  InputAdornment,
  Switch,
  FormControlLabel,
  Paper,
  Divider
} from '@mui/material';
import {
  CalendarToday as CalendarIcon,
  ViewList as ListIcon,
  Analytics as AnalyticsIcon,
  Settings as SettingsIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Add as AddIcon,
  Refresh as RefreshIcon,
  NotificationsActive as NotificationsIcon,
  QueueMusic as QueueIcon,
  TrendingUp as TrendingUpIcon,
  Schedule as ScheduleIcon,
  Assessment as AssessmentIcon,
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon
} from '@mui/icons-material';

// Import our components
import AppointmentCalendar from '../../components/appointments/AppointmentCalendar';
// import AdvancedAppointmentSystem from '../../components/appointments/AdvancedAppointmentSystem';

const AppointmentManagementPage = () => {
  // State management
  const [activeTab, setActiveTab] = useState(0);
  const [viewMode, setViewMode] = useState('calendar');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [filters, setFilters] = useState({
    doctor: 'all',
    department: 'all',
    status: 'all',
    priority: 'all'
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [realTimeUpdates, setRealTimeUpdates] = useState(true);
  const [compactView, setCompactView] = useState(false);

  // Redux state
  const { user, organization } = useSelector((state) => state.auth);

  // Sample data for filters
  const doctors = [
    { id: 1, name: 'Dr. Sarah Johnson', specialization: 'Cardiology' },
    { id: 2, name: 'Dr. Michael Chen', specialization: 'Internal Medicine' },
    { id: 3, name: 'Dr. Emily Rodriguez', specialization: 'Pediatrics' },
    { id: 4, name: 'Dr. David Wilson', specialization: 'Orthopedics' },
    { id: 5, name: 'Dr. Lisa Thompson', specialization: 'Dermatology' }
  ];

  const departments = [
    'Cardiology',
    'Internal Medicine',
    'Pediatrics',
    'Orthopedics',
    'Dermatology',
    'Neurology',
    'Oncology',
    'Emergency'
  ];

  const statuses = [
    { value: 'scheduled', label: 'Scheduled', color: 'primary' },
    { value: 'confirmed', label: 'Confirmed', color: 'info' },
    { value: 'checked_in', label: 'Checked In', color: 'warning' },
    { value: 'in_progress', label: 'In Progress', color: 'secondary' },
    { value: 'completed', label: 'Completed', color: 'success' },
    { value: 'cancelled', label: 'Cancelled', color: 'default' },
    { value: 'no_show', label: 'No Show', color: 'error' }
  ];

  const priorities = [
    { value: 'normal', label: 'Normal', color: 'default' },
    { value: 'urgent', label: 'Urgent', color: 'warning' },
    { value: 'emergency', label: 'Emergency', color: 'error' }
  ];

  // Quick stats (would come from API)
  const quickStats = {
    todayTotal: 45,
    pending: 12,
    completed: 28,
    noShows: 3,
    revenue: 125400,
    waitTime: 18,
    satisfaction: 4.3,
    efficiency: 87
  };

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // Handle filter changes
  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      doctor: 'all',
      department: 'all',
      status: 'all',
      priority: 'all'
    });
    setSearchTerm('');
  };

  // Render tab panel
  const renderTabPanel = (value, index, children) => (
    <Box hidden={value !== index} sx={{ mt: 2 }}>
      {value === index && children}
    </Box>
  );

  // Render quick stats cards
  const renderQuickStats = () => (
    <Grid container spacing={2} sx={{ mb: 3 }}>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 2 }}>
            <Avatar sx={{ bgcolor: 'primary.main', mx: 'auto', mb: 1 }}>
              <ScheduleIcon />
            </Avatar>
            <Typography variant="h5" fontWeight="bold">
              {quickStats.todayTotal}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Today's Appointments
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 2 }}>
            <Avatar sx={{ bgcolor: 'warning.main', mx: 'auto', mb: 1 }}>
              <QueueIcon />
            </Avatar>
            <Typography variant="h5" fontWeight="bold">
              {quickStats.pending}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              In Queue
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 2 }}>
            <Avatar sx={{ bgcolor: 'success.main', mx: 'auto', mb: 1 }}>
              <TrendingUpIcon />
            </Avatar>
            <Typography variant="h5" fontWeight="bold">
              ₹{(quickStats.revenue / 1000).toFixed(0)}K
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Today's Revenue
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 2 }}>
            <Avatar sx={{ bgcolor: 'info.main', mx: 'auto', mb: 1 }}>
              <AssessmentIcon />
            </Avatar>
            <Typography variant="h5" fontWeight="bold">
              {quickStats.efficiency}%
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Efficiency Score
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  // Render filters and controls
  const renderFiltersAndControls = () => (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Grid container spacing={2} alignItems="center">
        {/* Search */}
        <Grid item xs={12} md={3}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search patients, doctors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              )
            }}
          />
        </Grid>

        {/* Doctor Filter */}
        <Grid item xs={12} md={2}>
          <FormControl fullWidth size="small">
            <InputLabel>Doctor</InputLabel>
            <Select
              value={filters.doctor}
              onChange={(e) => handleFilterChange('doctor', e.target.value)}
              label="Doctor"
            >
              <MenuItem value="all">All Doctors</MenuItem>
              {doctors.map((doctor) => (
                <MenuItem key={doctor.id} value={doctor.id}>
                  {doctor.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Department Filter */}
        <Grid item xs={12} md={2}>
          <FormControl fullWidth size="small">
            <InputLabel>Department</InputLabel>
            <Select
              value={filters.department}
              onChange={(e) => handleFilterChange('department', e.target.value)}
              label="Department"
            >
              <MenuItem value="all">All Departments</MenuItem>
              {departments.map((dept) => (
                <MenuItem key={dept} value={dept}>
                  {dept}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Status Filter */}
        <Grid item xs={12} md={2}>
          <FormControl fullWidth size="small">
            <InputLabel>Status</InputLabel>
            <Select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              label="Status"
            >
              <MenuItem value="all">All Statuses</MenuItem>
              {statuses.map((status) => (
                <MenuItem key={status.value} value={status.value}>
                  <Chip
                    label={status.label}
                    size="small"
                    color={status.color}
                    sx={{ mr: 1 }}
                  />
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Priority Filter */}
        <Grid item xs={12} md={1}>
          <FormControl fullWidth size="small">
            <InputLabel>Priority</InputLabel>
            <Select
              value={filters.priority}
              onChange={(e) => handleFilterChange('priority', e.target.value)}
              label="Priority"
            >
              <MenuItem value="all">All</MenuItem>
              {priorities.map((priority) => (
                <MenuItem key={priority.value} value={priority.value}>
                  {priority.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Action Buttons */}
        <Grid item xs={12} md={2}>
          <Box display="flex" gap={1}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<FilterIcon />}
              onClick={clearFilters}
            >
              Clear
            </Button>
            <IconButton
              size="small"
              color="primary"
              title="Refresh"
            >
              <RefreshIcon />
            </IconButton>
          </Box>
        </Grid>
      </Grid>

      {/* View Controls */}
      <Divider sx={{ my: 2 }} />
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Box display="flex" gap={2}>
          <FormControlLabel
            control={
              <Switch
                checked={realTimeUpdates}
                onChange={(e) => setRealTimeUpdates(e.target.checked)}
                size="small"
              />
            }
            label="Real-time Updates"
          />
          <FormControlLabel
            control={
              <Switch
                checked={compactView}
                onChange={(e) => setCompactView(e.target.checked)}
                size="small"
              />
            }
            label="Compact View"
          />
        </Box>

        <Box display="flex" gap={1}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<NotificationsIcon />}
            color="info"
          >
            Send Reminders
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            color="primary"
          >
            New Appointment
          </Button>
        </Box>
      </Box>
    </Paper>
  );

  return (
    <Box sx={{ width: '100%', p: 3 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 2 }}>
        <Link
          underline="hover"
          sx={{ display: 'flex', alignItems: 'center' }}
          color="inherit"
          href="/dashboard"
        >
          <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
          Dashboard
        </Link>
        <Typography
          sx={{ display: 'flex', alignItems: 'center' }}
          color="text.primary"
        >
          <ScheduleIcon sx={{ mr: 0.5 }} fontSize="inherit" />
          Appointment Management
        </Typography>
      </Breadcrumbs>

      {/* Page Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <div>
          <Typography variant="h4" gutterBottom>
            Appointment Management
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Enterprise appointment scheduling with real-time queue management and analytics
          </Typography>
        </div>

        <Box display="flex" gap={1}>
          <Chip
            icon={<TrendingUpIcon />}
            label={`${quickStats.efficiency}% Efficiency`}
            color="success"
            variant="outlined"
          />
          <Chip
            icon={<QueueIcon />}
            label={`${quickStats.pending} in Queue`}
            color="warning"
            variant="outlined"
          />
        </Box>
      </Box>

      {/* Quick Stats */}
      {renderQuickStats()}

      {/* Filters and Controls */}
      {renderFiltersAndControls()}

      {/* Alert for Demo */}
      <Alert severity="info" sx={{ mb: 2 }}>
        <Typography variant="body2">
          <strong>Enterprise Demo:</strong> This is a comprehensive appointment management system with real-time queue tracking,
          automated reminders, no-show analytics, and integration with multiple data sources.
          Features include drag-and-drop scheduling, bulk operations, and AI-powered insights.
        </Typography>
      </Alert>

      {/* Main Content Tabs */}
      <Card>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab
            icon={<CalendarIcon />}
            label="Calendar View"
            iconPosition="start"
          />
          <Tab
            icon={<ListIcon />}
            label="Advanced System"
            iconPosition="start"
          />
          <Tab
            icon={<AnalyticsIcon />}
            label="Analytics & Reports"
            iconPosition="start"
          />
          <Tab
            icon={<SettingsIcon />}
            label="Settings"
            iconPosition="start"
          />
        </Tabs>

        {/* Tab Panels */}
        {renderTabPanel(activeTab, 0,
          <AppointmentCalendar
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            filters={filters}
            searchTerm={searchTerm}
            compactView={compactView}
            realTimeUpdates={realTimeUpdates}
          />
        )}

        {renderTabPanel(activeTab, 1,
          <div>Advanced Appointment System - Coming Soon</div>
          // <AdvancedAppointmentSystem
          //   doctorId={filters.doctor !== 'all' ? filters.doctor : null}
          //   departmentId={filters.department !== 'all' ? filters.department : null}
          //   view="today"
          //   enableRealTimeQueue={realTimeUpdates}
          //   enableNoShowTracking={true}
          //   enableAutomatedReminders={true}
          //   compactView={compactView}
          // />
        )}

        {renderTabPanel(activeTab, 2,
          <Box p={3}>
            <Typography variant="h6" gutterBottom>
              Analytics & Reports
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Performance Metrics
                    </Typography>
                    <Box display="flex" justifyContent="space-between" mb={2}>
                      <Typography variant="body2" color="textSecondary">
                        Average Wait Time
                      </Typography>
                      <Typography variant="body1" fontWeight="bold">
                        {quickStats.waitTime} minutes
                      </Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" mb={2}>
                      <Typography variant="body2" color="textSecondary">
                        Patient Satisfaction
                      </Typography>
                      <Typography variant="body1" fontWeight="bold">
                        {quickStats.satisfaction}/5.0
                      </Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" mb={2}>
                      <Typography variant="body2" color="textSecondary">
                        No-Show Rate
                      </Typography>
                      <Typography variant="body1" fontWeight="bold" color="error.main">
                        6.7%
                      </Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2" color="textSecondary">
                        Revenue per Appointment
                      </Typography>
                      <Typography variant="body1" fontWeight="bold" color="success.main">
                        ₹{Math.round(quickStats.revenue / quickStats.todayTotal)}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Trend Analysis
                    </Typography>
                    <Typography variant="body2" color="textSecondary" paragraph>
                      Weekly appointment trends and patterns analysis will be displayed here.
                      This includes peak hours, seasonal variations, and doctor-wise performance.
                    </Typography>
                    <Button variant="outlined" fullWidth>
                      Generate Detailed Report
                    </Button>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Available Reports
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={4}>
                        <Button variant="outlined" fullWidth>
                          Daily Appointment Summary
                        </Button>
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <Button variant="outlined" fullWidth>
                          Doctor Performance Report
                        </Button>
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <Button variant="outlined" fullWidth>
                          Revenue Analysis
                        </Button>
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <Button variant="outlined" fullWidth>
                          No-Show Analysis
                        </Button>
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <Button variant="outlined" fullWidth>
                          Patient Satisfaction Survey
                        </Button>
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <Button variant="outlined" fullWidth>
                          Queue Efficiency Report
                        </Button>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        )}

        {renderTabPanel(activeTab, 3,
          <Box p={3}>
            <Typography variant="h6" gutterBottom>
              Appointment Settings
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      General Settings
                    </Typography>
                    <Box mb={2}>
                      <FormControlLabel
                        control={<Switch defaultChecked />}
                        label="Enable online booking"
                      />
                    </Box>
                    <Box mb={2}>
                      <FormControlLabel
                        control={<Switch defaultChecked />}
                        label="Send automatic reminders"
                      />
                    </Box>
                    <Box mb={2}>
                      <FormControlLabel
                        control={<Switch />}
                        label="Allow patient cancellation"
                      />
                    </Box>
                    <Box mb={2}>
                      <FormControlLabel
                        control={<Switch defaultChecked />}
                        label="Real-time queue updates"
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Notification Settings
                    </Typography>
                    <Box mb={2}>
                      <FormControlLabel
                        control={<Switch defaultChecked />}
                        label="SMS reminders"
                      />
                    </Box>
                    <Box mb={2}>
                      <FormControlLabel
                        control={<Switch defaultChecked />}
                        label="Email notifications"
                      />
                    </Box>
                    <Box mb={2}>
                      <FormControlLabel
                        control={<Switch />}
                        label="WhatsApp reminders"
                      />
                    </Box>
                    <Box mb={2}>
                      <FormControlLabel
                        control={<Switch defaultChecked />}
                        label="Push notifications"
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Advanced Configuration
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={4}>
                        <TextField
                          label="Default appointment duration"
                          type="number"
                          defaultValue="30"
                          InputProps={{
                            endAdornment: <InputAdornment position="end">min</InputAdornment>
                          }}
                          fullWidth
                          size="small"
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <TextField
                          label="Booking lead time"
                          type="number"
                          defaultValue="24"
                          InputProps={{
                            endAdornment: <InputAdornment position="end">hours</InputAdornment>
                          }}
                          fullWidth
                          size="small"
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <TextField
                          label="Cancellation window"
                          type="number"
                          defaultValue="4"
                          InputProps={{
                            endAdornment: <InputAdornment position="end">hours</InputAdornment>
                          }}
                          fullWidth
                          size="small"
                        />
                      </Grid>
                    </Grid>
                    <Box mt={2}>
                      <Button variant="contained" color="primary">
                        Save Settings
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        )}
      </Card>
    </Box>
  );
};

export default AppointmentManagementPage;