/**
 * IPD Dashboard Page for Kleeoh Enterprise Medical Platform
 * Comprehensive dashboard for inpatient department management with real-time analytics
 */

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  Avatar,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  Paper,
  Alert,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Badge,
  Tooltip,
  Tab,
  Tabs,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Hotel as BedIcon,
  Person as PersonIcon,
  LocalHospital as HospitalIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Assessment as AnalyticsIcon,
  AttachMoney as MoneyIcon,
  Schedule as ScheduleIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  AccessTime as TimeIcon,
  ExitToApp as DischargeIcon,
  Assignment as TaskIcon,
  Notifications as NotificationIcon,
  Add as AddIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Print as PrintIcon,
  Dashboard as DashboardIcon,
  CalendarToday as CalendarIcon,
  AccountBalance as BillingIcon,
  MedicalServices as MedicalIcon,
  Group as GroupIcon,
  EventNote as EventIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const IPDDashboardPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);
  const navigate = useNavigate();

  const [currentTab, setCurrentTab] = useState(0);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientDetailsOpen, setPatientDetailsOpen] = useState(false);

  // Mock data for dashboard metrics
  const dashboardMetrics = {
    totalBeds: 120,
    occupiedBeds: 85,
    availableBeds: 35,
    occupancyRate: 70.8,
    totalAdmissions: 245,
    dischargestoday: 12,
    admissionsToday: 8,
    pendingDischarges: 15,
    avgLengthOfStay: 4.2,
    revenue: {
      today: 125000,
      month: 3500000,
      growth: 12.5
    },
    criticalPatients: 6,
    overduePayments: 8,
    bedTurnoverRate: 0.85
  };

  // Mock active admissions data
  const activeAdmissions = [
    {
      id: 1,
      patientName: 'AMIT RAO',
      uhid: 'KLE18556',
      age: 45,
      gender: 'M',
      bedNumber: 'ICU-001',
      wardType: 'ICU',
      admissionDate: '2025-09-25',
      doctorName: 'Dr. Smith',
      diagnosis: 'Acute Myocardial Infarction',
      condition: 'Critical',
      lengthOfStay: 3,
      billAmount: 45000,
      insuranceStatus: 'Approved'
    },
    {
      id: 2,
      patientName: 'SACHINKUMAR GODHA',
      uhid: 'KLE18547',
      age: 38,
      gender: 'M',
      bedNumber: 'GW-015',
      wardType: 'General Ward',
      admissionDate: '2025-09-24',
      doctorName: 'Dr. Johnson',
      diagnosis: 'Pneumonia',
      condition: 'Stable',
      lengthOfStay: 4,
      billAmount: 28000,
      insuranceStatus: 'Pending'
    },
    {
      id: 3,
      patientName: 'RASHMIBEN PATEL',
      uhid: 'KLE18550',
      age: 52,
      gender: 'F',
      bedNumber: 'PVT-301',
      wardType: 'Private Room',
      admissionDate: '2025-09-23',
      doctorName: 'Dr. Wilson',
      diagnosis: 'Post-operative care',
      condition: 'Recovering',
      lengthOfStay: 5,
      billAmount: 65000,
      insuranceStatus: 'Approved'
    }
  ];

  // Mock pending discharges
  const pendingDischarges = [
    {
      id: 1,
      patientName: 'RAJESH KUMAR',
      uhid: 'KLE18545',
      bedNumber: 'GW-010',
      expectedDischarge: '2025-09-28',
      billStatus: 'Settled',
      documentStatus: 'Pending'
    },
    {
      id: 2,
      patientName: 'MEERA SHAH',
      uhid: 'KLE18548',
      bedNumber: 'PVT-205',
      expectedDischarge: '2025-09-28',
      billStatus: 'Pending',
      documentStatus: 'Ready'
    }
  ];

  // Today's tasks
  const todaysTasks = [
    { id: 1, task: 'Daily Rounds - ICU', priority: 'High', time: '09:00 AM', status: 'Completed' },
    { id: 2, task: 'Discharge Planning Meeting', priority: 'Medium', time: '11:00 AM', status: 'Pending' },
    { id: 3, task: 'Bed Allocation Review', priority: 'High', time: '02:00 PM', status: 'Pending' },
    { id: 4, task: 'Insurance Approvals Follow-up', priority: 'Medium', time: '04:00 PM', status: 'Pending' }
  ];

  const getConditionColor = (condition) => {
    switch (condition.toLowerCase()) {
      case 'critical': return 'error';
      case 'stable': return 'success';
      case 'recovering': return 'info';
      case 'deteriorating': return 'warning';
      default: return 'default';
    }
  };

  const handlePatientClick = (patient) => {
    setSelectedPatient(patient);
    setPatientDetailsOpen(true);
  };

  const handleNavigate = (path) => {
    navigate(path);
  };

  const renderOverviewCards = () => (
    <Grid container spacing={3}>
      {/* Bed Occupancy */}
      <Grid item xs={12} md={6} lg={3}>
        <Card sx={{ height: '100%', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  {dashboardMetrics.occupiedBeds}/{dashboardMetrics.totalBeds}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Bed Occupancy
                </Typography>
                <Typography variant="h6" sx={{ mt: 1 }}>
                  {dashboardMetrics.occupancyRate}%
                </Typography>
              </Box>
              <BedIcon sx={{ fontSize: 40, opacity: 0.8 }} />
            </Box>
            <LinearProgress
              variant="determinate"
              value={dashboardMetrics.occupancyRate}
              sx={{ mt: 2, bgcolor: 'rgba(255,255,255,0.2)', '& .MuiLinearProgress-bar': { bgcolor: 'white' } }}
            />
          </CardContent>
        </Card>
      </Grid>

      {/* Today's Admissions */}
      <Grid item xs={12} md={6} lg={3}>
        <Card sx={{ height: '100%', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  {dashboardMetrics.admissionsToday}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Today's Admissions
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                  <TrendingUpIcon sx={{ fontSize: 16, mr: 0.5 }} />
                  <Typography variant="body2">+12% from yesterday</Typography>
                </Box>
              </Box>
              <PersonIcon sx={{ fontSize: 40, opacity: 0.8 }} />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Today's Discharges */}
      <Grid item xs={12} md={6} lg={3}>
        <Card sx={{ height: '100%', background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  {dashboardMetrics.dischargestoday}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Today's Discharges
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {dashboardMetrics.pendingDischarges} pending
                </Typography>
              </Box>
              <DischargeIcon sx={{ fontSize: 40, opacity: 0.8 }} />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Revenue Today */}
      <Grid item xs={12} md={6} lg={3}>
        <Card sx={{ height: '100%', background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', color: 'white' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  ₹{(dashboardMetrics.revenue.today / 1000).toFixed(0)}K
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Today's Revenue
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                  <TrendingUpIcon sx={{ fontSize: 16, mr: 0.5 }} />
                  <Typography variant="body2">+{dashboardMetrics.revenue.growth}%</Typography>
                </Box>
              </Box>
              <MoneyIcon sx={{ fontSize: 40, opacity: 0.8 }} />
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderQuickActions = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DashboardIcon />
          Quick Actions
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<PersonIcon />}
              onClick={() => handleNavigate('/ipd/admission')}
              sx={{ py: 2 }}
            >
              New Admission
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<DischargeIcon />}
              onClick={() => handleNavigate('/ipd/discharge')}
              sx={{ py: 2 }}
            >
              Process Discharge
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<BedIcon />}
              onClick={() => handleNavigate('/ipd/bed-management')}
              sx={{ py: 2 }}
            >
              Bed Management
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<BillingIcon />}
              onClick={() => handleNavigate('/ipd/billing')}
              sx={{ py: 2 }}
            >
              IPD Billing
            </Button>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderActiveAdmissions = () => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <HospitalIcon />
            Active Admissions ({activeAdmissions.length})
          </Typography>
          <Button
            size="small"
            startIcon={<SearchIcon />}
            onClick={() => console.log('Search admissions')}
          >
            View All
          </Button>
        </Box>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Patient</TableCell>
                <TableCell>Bed</TableCell>
                <TableCell>Doctor</TableCell>
                <TableCell>Condition</TableCell>
                <TableCell>LOS</TableCell>
                <TableCell>Bill Amount</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {activeAdmissions.map((admission) => (
                <TableRow
                  key={admission.id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => handlePatientClick(admission)}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                        {admission.patientName.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                          {admission.patientName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {admission.uhid} • {admission.age}Y {admission.gender}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                      {admission.bedNumber}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {admission.wardType}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{admission.doctorName}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={admission.condition}
                      color={getConditionColor(admission.condition)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{admission.lengthOfStay} days</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                      ₹{admission.billAmount.toLocaleString()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {admission.insuranceStatus}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); console.log('View details'); }}>
                      <AnalyticsIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );

  const renderPendingDischarges = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DischargeIcon />
          Pending Discharges ({pendingDischarges.length})
        </Typography>

        <List>
          {pendingDischarges.map((discharge) => (
            <ListItem key={discharge.id} divider>
              <ListItemIcon>
                <Avatar sx={{ bgcolor: 'warning.main' }}>
                  <PersonIcon />
                </Avatar>
              </ListItemIcon>
              <ListItemText
                primary={discharge.patientName}
                secondary={
                  <Box>
                    <Typography variant="caption" display="block">
                      {discharge.uhid} • Bed: {discharge.bedNumber}
                    </Typography>
                    <Typography variant="caption" display="block">
                      Expected: {discharge.expectedDischarge}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                      <Chip
                        label={`Bill: ${discharge.billStatus}`}
                        color={discharge.billStatus === 'Settled' ? 'success' : 'warning'}
                        size="small"
                      />
                      <Chip
                        label={`Docs: ${discharge.documentStatus}`}
                        color={discharge.documentStatus === 'Ready' ? 'success' : 'warning'}
                        size="small"
                      />
                    </Box>
                  </Box>
                }
              />
              <Button
                size="small"
                variant="contained"
                onClick={() => handleNavigate('/ipd/discharge')}
              >
                Process
              </Button>
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  const renderTodaysTasks = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <TaskIcon />
          Today's Tasks
        </Typography>

        <List>
          {todaysTasks.map((task) => (
            <ListItem key={task.id} divider>
              <ListItemIcon>
                <Avatar sx={{
                  bgcolor: task.status === 'Completed' ? 'success.main' :
                          task.priority === 'High' ? 'error.main' : 'warning.main',
                  width: 32,
                  height: 32
                }}>
                  {task.status === 'Completed' ? <CheckIcon /> : <TimeIcon />}
                </Avatar>
              </ListItemIcon>
              <ListItemText
                primary={task.task}
                secondary={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                    <Typography variant="caption">{task.time}</Typography>
                    <Chip
                      label={task.priority}
                      color={task.priority === 'High' ? 'error' : 'warning'}
                      size="small"
                    />
                    <Chip
                      label={task.status}
                      color={task.status === 'Completed' ? 'success' : 'default'}
                      size="small"
                    />
                  </Box>
                }
              />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );

  const renderAlerts = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <NotificationIcon />
          Alerts & Notifications
        </Typography>

        <Alert severity="error" sx={{ mb: 1 }}>
          <Typography variant="body2">
            <strong>Critical:</strong> {dashboardMetrics.criticalPatients} patients require immediate attention
          </Typography>
        </Alert>

        <Alert severity="warning" sx={{ mb: 1 }}>
          <Typography variant="body2">
            <strong>Payment:</strong> {dashboardMetrics.overduePayments} patients have overdue payments
          </Typography>
        </Alert>

        <Alert severity="info">
          <Typography variant="body2">
            <strong>Capacity:</strong> ICU at 90% capacity, consider transferring stable patients
          </Typography>
        </Alert>
      </CardContent>
    </Card>
  );

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <HospitalIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                IPD Dashboard
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Comprehensive inpatient department management
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={() => console.log('Refresh data')}
            >
              Refresh
            </Button>
            <FeatureFlag flag="IPD_REPORTS">
              <Button
                variant="outlined"
                startIcon={<AnalyticsIcon />}
                onClick={() => console.log('View reports')}
              >
                Reports
              </Button>
            </FeatureFlag>
          </Box>
        </Box>

        {/* Overview Cards */}
        <Box sx={{ mb: 3 }}>
          {renderOverviewCards()}
        </Box>

        {/* Quick Actions */}
        <Box sx={{ mb: 3 }}>
          {renderQuickActions()}
        </Box>

        {/* Main Content Grid */}
        <Grid container spacing={3}>
          {/* Left Column */}
          <Grid item xs={12} lg={8}>
            <Box sx={{ mb: 3 }}>
              {renderActiveAdmissions()}
            </Box>
          </Grid>

          {/* Right Column */}
          <Grid item xs={12} lg={4}>
            <Box sx={{ mb: 3 }}>
              {renderPendingDischarges()}
            </Box>
            <Box sx={{ mb: 3 }}>
              {renderTodaysTasks()}
            </Box>
            <Box sx={{ mb: 3 }}>
              {renderAlerts()}
            </Box>
          </Grid>
        </Grid>

        {/* Patient Details Dialog */}
        <Dialog
          open={patientDetailsOpen}
          onClose={() => setPatientDetailsOpen(false)}
          maxWidth="md"
          fullWidth
        >
          {selectedPatient && (
            <>
              <DialogTitle>
                Patient Details - {selectedPatient.patientName}
              </DialogTitle>
              <DialogContent>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography><strong>UHID:</strong> {selectedPatient.uhid}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography><strong>Age/Gender:</strong> {selectedPatient.age}Y {selectedPatient.gender}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography><strong>Bed:</strong> {selectedPatient.bedNumber}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography><strong>Ward:</strong> {selectedPatient.wardType}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography><strong>Doctor:</strong> {selectedPatient.doctorName}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography><strong>Length of Stay:</strong> {selectedPatient.lengthOfStay} days</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography><strong>Diagnosis:</strong> {selectedPatient.diagnosis}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography><strong>Condition:</strong></Typography>
                    <Chip
                      label={selectedPatient.condition}
                      color={getConditionColor(selectedPatient.condition)}
                      size="small"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <Typography><strong>Bill Amount:</strong> ₹{selectedPatient.billAmount.toLocaleString()}</Typography>
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions>
                <Button onClick={() => setPatientDetailsOpen(false)}>Close</Button>
                <Button
                  variant="contained"
                  onClick={() => {
                    setPatientDetailsOpen(false);
                    navigate(`/patients/${selectedPatient.patientId}`);
                  }}
                >
                  View Full Details
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default IPDDashboardPage;