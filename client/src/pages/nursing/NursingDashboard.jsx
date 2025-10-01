/**
 * NURSING DASHBOARD
 * Task-oriented nursing dashboard with mobile-first design
 *
 * Features:
 * - Mobile-optimized task management
 * - Real-time patient status updates
 * - Medication administration tracking
 * - Vital signs monitoring
 * - Care plan execution
 * - Shift handover management
 * - Emergency alerts and notifications
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  IconButton,
  Badge,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Avatar,
  LinearProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
  Tabs,
  Tab,
  AppBar,
  Toolbar,
  Drawer,
  BottomNavigation,
  BottomNavigationAction,
  Fab,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  useTheme,
  useMediaQuery,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  CircularProgress,
  Tooltip
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Assignment as TaskIcon,
  LocalHospital as PatientIcon,
  Medication as MedicationIcon,
  MonitorHeart as VitalsIcon,
  Assignment as CareplanIcon,
  People as HandoverIcon,
  Notifications as AlertIcon,
  Add as AddIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Warning as WarningIcon,
  Error as EmergencyIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  FiberManualRecord as StatusIcon,
  Timer as TimerIcon,
  Camera as CameraIcon,
  Note as NoteIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  ExpandMore as ExpandMoreIcon,
  Refresh as RefreshIcon,
  FilterList as FilterIcon,
  Sort as SortIcon,
  Search as SearchIcon,
  MoreVert as MoreIcon,
  Notifications,
  Menu as MenuIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

const NursingDashboard = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // State management
  const [activeTab, setActiveTab] = useState(0);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [patients, setPatients] = useState([]);
  const [medications, setMedications] = useState([]);
  const [vitals, setVitals] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [showTaskDialog, setShowTaskDialog] = useState(false);
  const [showMedicationDialog, setShowMedicationDialog] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [shiftStatus, setShiftStatus] = useState('active');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);

  // Load initial data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setRefreshing(true);

    // Mock data for demonstration
    setTimeout(() => {
      setTasks([
        {
          id: 1,
          type: 'medication',
          title: 'Administer Insulin',
          patient: 'John Doe',
          room: '101A',
          time: '10:00 AM',
          priority: 'high',
          status: 'pending',
          dueIn: 15
        },
        {
          id: 2,
          type: 'vitals',
          title: 'Check Vital Signs',
          patient: 'Jane Smith',
          room: '102B',
          time: '10:30 AM',
          priority: 'medium',
          status: 'pending',
          dueIn: 45
        },
        {
          id: 3,
          type: 'assessment',
          title: 'Post-op Assessment',
          patient: 'Mike Johnson',
          room: '103A',
          time: '11:00 AM',
          priority: 'high',
          status: 'in-progress',
          dueIn: 75
        }
      ]);

      setPatients([
        {
          id: 1,
          name: 'John Doe',
          room: '101A',
          condition: 'Diabetes Type 2',
          status: 'stable',
          lastVitals: '09:00 AM',
          alerts: 2,
          age: 65,
          admissionDate: '2024-01-15'
        },
        {
          id: 2,
          name: 'Jane Smith',
          room: '102B',
          condition: 'Post-operative',
          status: 'critical',
          lastVitals: '09:30 AM',
          alerts: 1,
          age: 45,
          admissionDate: '2024-01-16'
        },
        {
          id: 3,
          name: 'Mike Johnson',
          room: '103A',
          condition: 'Pneumonia',
          status: 'improving',
          lastVitals: '08:45 AM',
          alerts: 0,
          age: 72,
          admissionDate: '2024-01-14'
        }
      ]);

      setMedications([
        {
          id: 1,
          patient: 'John Doe',
          medication: 'Insulin Humalog',
          dosage: '10 units',
          route: 'Subcutaneous',
          time: '10:00 AM',
          status: 'due'
        },
        {
          id: 2,
          patient: 'Jane Smith',
          medication: 'Morphine',
          dosage: '5mg',
          route: 'IV',
          time: '11:00 AM',
          status: 'scheduled'
        }
      ]);

      setAlerts([
        {
          id: 1,
          type: 'critical',
          message: 'Patient John Doe - Blood glucose level critical',
          time: '5 min ago',
          room: '101A'
        },
        {
          id: 2,
          type: 'warning',
          message: 'Medication due for Jane Smith',
          time: '10 min ago',
          room: '102B'
        }
      ]);

      setRefreshing(false);
    }, 1000);
  };

  const handleTaskComplete = (taskId) => {
    setTasks(tasks.map(task =>
      task.id === taskId
        ? { ...task, status: 'completed' }
        : task
    ));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'critical': return 'error';
      case 'stable': return 'success';
      case 'improving': return 'info';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  const TabPanel = ({ children, value, index, ...other }) => (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`nursing-tabpanel-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: isMobile ? 1 : 2 }}>
          {children}
        </Box>
      )}
    </div>
  );

  const TaskCard = ({ task }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <Card sx={{
        mb: 1,
        borderLeft: `4px solid ${theme.palette[getPriorityColor(task.priority)].main}`,
        opacity: task.status === 'completed' ? 0.7 : 1
      }}>
        <CardContent sx={{ p: isMobile ? 1.5 : 2, '&:last-child': { pb: 1.5 } }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                {task.title}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {task.patient} • Room {task.room}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                <Chip
                  label={task.time}
                  size="small"
                  icon={<ScheduleIcon />}
                  color={task.dueIn < 30 ? 'error' : 'default'}
                />
                <Chip
                  label={task.priority}
                  size="small"
                  color={getPriorityColor(task.priority)}
                />
                <Chip
                  label={task.status}
                  size="small"
                  variant="outlined"
                />
              </Box>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {task.status !== 'completed' && (
                <Tooltip title="Mark Complete">
                  <IconButton
                    size="small"
                    color="success"
                    onClick={() => handleTaskComplete(task.id)}
                  >
                    <CheckIcon />
                  </IconButton>
                </Tooltip>
              )}
              <Tooltip title="More Options">
                <IconButton size="small">
                  <MoreIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
          {task.dueIn < 30 && task.status !== 'completed' && (
            <Alert severity="warning" sx={{ mt: 1, fontSize: '0.75rem' }}>
              Due in {task.dueIn} minutes
            </Alert>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );

  const PatientCard = ({ patient }) => (
    <Card sx={{ mb: 1, cursor: 'pointer' }} onClick={() => setSelectedPatient(patient)}>
      <CardContent sx={{ p: isMobile ? 1.5 : 2, '&:last-child': { pb: 1.5 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{
            bgcolor: theme.palette[getStatusColor(patient.status)].main,
            width: 40,
            height: 40
          }}>
            <PersonIcon />
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle2" fontWeight="bold">
              {patient.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Room {patient.room} • {patient.condition}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
              <Chip
                label={patient.status}
                size="small"
                color={getStatusColor(patient.status)}
                icon={<StatusIcon />}
              />
              {patient.alerts > 0 && (
                <Badge badgeContent={patient.alerts} color="error">
                  <Chip
                    label="Alerts"
                    size="small"
                    color="error"
                    variant="outlined"
                  />
                </Badge>
              )}
            </Box>
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="caption" color="text.secondary">
              Last vitals
            </Typography>
            <Typography variant="body2">
              {patient.lastVitals}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{
      flexGrow: 1,
      bgcolor: 'background.default',
      minHeight: '100vh',
      pb: isMobile ? 8 : 0
    }}>
      {/* Mobile Header */}
      {isMobile && (
        <AppBar position="sticky" elevation={2}>
          <Toolbar>
            <IconButton
              edge="start"
              color="inherit"
              onClick={() => setDrawerOpen(true)}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              Nursing Dashboard
            </Typography>
            <Badge badgeContent={alerts.length} color="error">
              <IconButton color="inherit">
                <Notifications />
              </IconButton>
            </Badge>
            <IconButton color="inherit" onClick={loadDashboardData}>
              <RefreshIcon />
            </IconButton>
          </Toolbar>
        </AppBar>
      )}

      {/* Desktop Header */}
      {!isMobile && (
        <Box sx={{ p: 3, borderBottom: 1, borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h4" fontWeight="bold" gutterBottom>
                Nursing Dashboard
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                <Chip
                  label={`Shift: ${shiftStatus}`}
                  color="primary"
                  icon={<ScheduleIcon />}
                />
                <Typography variant="body2" color="text.secondary">
                  {patients.length} patients assigned
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button startIcon={<RefreshIcon />} onClick={loadDashboardData}>
                Refresh
              </Button>
              <Badge badgeContent={alerts.length} color="error">
                <Button startIcon={<AlertIcon />} color="error">
                  Alerts
                </Button>
              </Badge>
            </Box>
          </Box>
        </Box>
      )}

      {/* Quick Stats */}
      <Box sx={{ p: isMobile ? 1 : 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center', p: isMobile ? 1.5 : 2 }}>
                <TaskIcon sx={{ fontSize: 32, color: 'primary.main', mb: 1 }} />
                <Typography variant="h6" fontWeight="bold">
                  {tasks.filter(t => t.status === 'pending').length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Pending Tasks
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center', p: isMobile ? 1.5 : 2 }}>
                <PatientIcon sx={{ fontSize: 32, color: 'success.main', mb: 1 }} />
                <Typography variant="h6" fontWeight="bold">
                  {patients.length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Patients
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center', p: isMobile ? 1.5 : 2 }}>
                <MedicationIcon sx={{ fontSize: 32, color: 'warning.main', mb: 1 }} />
                <Typography variant="h6" fontWeight="bold">
                  {medications.filter(m => m.status === 'due').length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Meds Due
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center', p: isMobile ? 1.5 : 2 }}>
                <AlertIcon sx={{ fontSize: 32, color: 'error.main', mb: 1 }} />
                <Typography variant="h6" fontWeight="bold">
                  {alerts.length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Active Alerts
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* Main Content with Tabs */}
      <Box sx={{ px: isMobile ? 1 : 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={activeTab}
            onChange={(e, newValue) => setActiveTab(newValue)}
            variant={isMobile ? "scrollable" : "standard"}
            scrollButtons="auto"
          >
            <Tab label="Tasks" icon={<TaskIcon />} />
            <Tab label="Patients" icon={<PatientIcon />} />
            <Tab label="Medications" icon={<MedicationIcon />} />
            <Tab label="Vitals" icon={<VitalsIcon />} />
            <Tab label="Alerts" icon={<AlertIcon />} />
          </Tabs>
        </Box>

        {/* Tasks Tab */}
        <TabPanel value={activeTab} index={0}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" fontWeight="bold">
              Today's Tasks
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <IconButton size="small">
                <FilterIcon />
              </IconButton>
              <IconButton size="small">
                <SortIcon />
              </IconButton>
            </Box>
          </Box>

          {refreshing ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <AnimatePresence>
              {tasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </AnimatePresence>
          )}
        </TabPanel>

        {/* Patients Tab */}
        <TabPanel value={activeTab} index={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" fontWeight="bold">
              Assigned Patients
            </Typography>
            <TextField
              size="small"
              placeholder="Search patients..."
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
              }}
            />
          </Box>

          {patients.map((patient) => (
            <PatientCard key={patient.id} patient={patient} />
          ))}
        </TabPanel>

        {/* Medications Tab */}
        <TabPanel value={activeTab} index={2}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Medication Administration
          </Typography>

          <List>
            {medications.map((med) => (
              <ListItem key={med.id} divider>
                <ListItemIcon>
                  <MedicationIcon color={med.status === 'due' ? 'error' : 'primary'} />
                </ListItemIcon>
                <ListItemText
                  primary={`${med.medication} - ${med.dosage}`}
                  secondary={`${med.patient} • ${med.route} • ${med.time}`}
                />
                <ListItemSecondaryAction>
                  <Chip
                    label={med.status}
                    size="small"
                    color={med.status === 'due' ? 'error' : 'default'}
                  />
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        </TabPanel>

        {/* Vitals Tab */}
        <TabPanel value={activeTab} index={3}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Vital Signs Monitoring
          </Typography>

          <Alert severity="info" sx={{ mb: 2 }}>
            Next vital signs check due in 25 minutes
          </Alert>

          <Grid container spacing={2}>
            {patients.map((patient) => (
              <Grid item xs={12} md={6} key={patient.id}>
                <Card>
                  <CardContent>
                    <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                      {patient.name} - Room {patient.room}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Last recorded: {patient.lastVitals}
                    </Typography>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<VitalsIcon />}
                      fullWidth
                    >
                      Record Vitals
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </TabPanel>

        {/* Alerts Tab */}
        <TabPanel value={activeTab} index={4}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Active Alerts
          </Typography>

          <List>
            {alerts.map((alert) => (
              <ListItem key={alert.id} divider>
                <ListItemIcon>
                  <AlertIcon color={alert.type === 'critical' ? 'error' : 'warning'} />
                </ListItemIcon>
                <ListItemText
                  primary={alert.message}
                  secondary={`${alert.time} • Room ${alert.room}`}
                />
                <ListItemSecondaryAction>
                  <IconButton edge="end">
                    <CloseIcon />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        </TabPanel>
      </Box>

      {/* Mobile Bottom Navigation */}
      {isMobile && (
        <BottomNavigation
          value={activeTab}
          onChange={(event, newValue) => setActiveTab(newValue)}
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            borderTop: 1,
            borderColor: 'divider'
          }}
        >
          <BottomNavigationAction label="Tasks" icon={<TaskIcon />} />
          <BottomNavigationAction label="Patients" icon={<PatientIcon />} />
          <BottomNavigationAction label="Meds" icon={<MedicationIcon />} />
          <BottomNavigationAction label="Vitals" icon={<VitalsIcon />} />
          <BottomNavigationAction label="Alerts" icon={<AlertIcon />} />
        </BottomNavigation>
      )}

      {/* Floating Action Button */}
      <SpeedDial
        ariaLabel="Quick Actions"
        sx={{
          position: 'fixed',
          bottom: isMobile ? 70 : 16,
          right: 16
        }}
        icon={<SpeedDialIcon />}
        open={speedDialOpen}
        onClose={() => setSpeedDialOpen(false)}
        onOpen={() => setSpeedDialOpen(true)}
      >
        <SpeedDialAction
          icon={<TaskIcon />}
          tooltipTitle="New Task"
          onClick={() => setShowTaskDialog(true)}
        />
        <SpeedDialAction
          icon={<MedicationIcon />}
          tooltipTitle="Medication"
          onClick={() => setShowMedicationDialog(true)}
        />
        <SpeedDialAction
          icon={<VitalsIcon />}
          tooltipTitle="Record Vitals"
        />
        <SpeedDialAction
          icon={<EmergencyIcon />}
          tooltipTitle="Emergency"
        />
      </SpeedDial>

      {/* Mobile Drawer */}
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <Box sx={{ width: 250, p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Nursing Menu
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <List>
            <ListItem button>
              <ListItemIcon>
                <DashboardIcon />
              </ListItemIcon>
              <ListItemText primary="Dashboard" />
            </ListItem>
            <ListItem button>
              <ListItemIcon>
                <HandoverIcon />
              </ListItemIcon>
              <ListItemText primary="Shift Handover" />
            </ListItem>
            <ListItem button>
              <ListItemIcon>
                <CareplanIcon />
              </ListItemIcon>
              <ListItemText primary="Care Plans" />
            </ListItem>
          </List>
        </Box>
      </Drawer>
    </Box>
  );
};

export default NursingDashboard;