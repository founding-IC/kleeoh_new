import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Tab,
  Tabs,
  Button,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  Checkbox,
  FormControlLabel,
  Alert,
  Divider,
  Avatar,
  Badge,
  Stepper,
  Step,
  StepLabel,
  LinearProgress,
  Autocomplete
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  CalendarToday as CalendarIcon,
  Person as PersonIcon,
  LocalHospital as HealthIcon,
  Assignment as PackageIcon,
  Payment as PaymentIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Email as EmailIcon,
  Sms as SmsIcon,
  PictureAsPdf as PdfIcon,
  Analytics as AnalyticsIcon
} from '@mui/icons-material';
import { FeatureFlag } from '../../components/feature-controlled';
import { MainLayout } from '../../components/layout';

const OPDHealthCheckupPage = () => {
  const [currentTab, setCurrentTab] = useState(0);
  const [selectedPackage, setSelectedPackage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogType, setDialogType] = useState('');
  const [selectedCheckup, setSelectedCheckup] = useState(null);

  // Mock data for health checkup packages
  const [healthPackages] = useState([
    {
      id: 1,
      name: 'Basic Health Checkup',
      code: 'BHC001',
      price: 2500,
      duration: 120, // minutes
      tests: ['CBC', 'Blood Sugar', 'Blood Pressure', 'BMI', 'ECG'],
      description: 'Comprehensive basic health screening for adults',
      ageGroup: '18-60',
      category: 'Basic',
      isActive: true,
      popularity: 85
    },
    {
      id: 2,
      name: 'Executive Health Checkup',
      code: 'EHC001',
      price: 5500,
      duration: 180,
      tests: ['CBC', 'Lipid Profile', 'Liver Function', 'Kidney Function', 'Thyroid', 'ECG', 'Chest X-Ray', 'Ultrasound Abdomen'],
      description: 'Complete health assessment for executives',
      ageGroup: '25-65',
      category: 'Premium',
      isActive: true,
      popularity: 92
    },
    {
      id: 3,
      name: 'Senior Citizen Checkup',
      code: 'SCC001',
      price: 4200,
      duration: 150,
      tests: ['CBC', 'Diabetes Panel', 'Cardiac Profile', 'Bone Density', 'Eye Checkup', 'Hearing Test'],
      description: 'Specialized health screening for senior citizens',
      ageGroup: '60+',
      category: 'Specialized',
      isActive: true,
      popularity: 78
    },
    {
      id: 4,
      name: 'Women\'s Health Checkup',
      code: 'WHC001',
      price: 3800,
      duration: 140,
      tests: ['CBC', 'Hormonal Profile', 'Breast Examination', 'Pap Smear', 'Pelvic Ultrasound', 'Bone Density'],
      description: 'Comprehensive health screening for women',
      ageGroup: '21-65',
      category: 'Gender Specific',
      isActive: true,
      popularity: 88
    }
  ]);

  // Mock data for scheduled checkups
  const [scheduledCheckups, setScheduledCheckups] = useState([
    {
      id: 1,
      checkupId: 'CHK001',
      patientId: 'PAT001',
      patientName: 'John Doe',
      age: 45,
      gender: 'Male',
      mobile: '+91 9876543210',
      packageId: 2,
      packageName: 'Executive Health Checkup',
      scheduledDate: '2024-01-15',
      scheduledTime: '09:00',
      status: 'Scheduled',
      priority: 'Normal',
      amount: 5500,
      paymentStatus: 'Paid',
      assignedDoctor: 'Dr. Smith',
      completedTests: [],
      totalTests: 8,
      progress: 0,
      notes: ''
    },
    {
      id: 2,
      checkupId: 'CHK002',
      patientId: 'PAT002',
      patientName: 'Sarah Johnson',
      age: 32,
      gender: 'Female',
      mobile: '+91 9876543211',
      packageId: 4,
      packageName: 'Women\'s Health Checkup',
      scheduledDate: '2024-01-15',
      scheduledTime: '10:30',
      status: 'In Progress',
      priority: 'Normal',
      amount: 3800,
      paymentStatus: 'Paid',
      assignedDoctor: 'Dr. Wilson',
      completedTests: ['CBC', 'Hormonal Profile'],
      totalTests: 6,
      progress: 33,
      notes: 'Patient arrived on time'
    },
    {
      id: 3,
      checkupId: 'CHK003',
      patientId: 'PAT003',
      patientName: 'Robert Brown',
      age: 68,
      gender: 'Male',
      mobile: '+91 9876543212',
      packageId: 3,
      packageName: 'Senior Citizen Checkup',
      scheduledDate: '2024-01-14',
      scheduledTime: '11:00',
      status: 'Completed',
      priority: 'High',
      amount: 4200,
      paymentStatus: 'Paid',
      assignedDoctor: 'Dr. Davis',
      completedTests: ['CBC', 'Diabetes Panel', 'Cardiac Profile', 'Bone Density', 'Eye Checkup', 'Hearing Test'],
      totalTests: 6,
      progress: 100,
      notes: 'All tests completed successfully. Report ready.'
    }
  ]);

  const [newCheckup, setNewCheckup] = useState({
    patientId: '',
    patientName: '',
    age: '',
    gender: '',
    mobile: '',
    packageId: '',
    scheduledDate: '',
    scheduledTime: '',
    priority: 'Normal',
    assignedDoctor: '',
    notes: ''
  });

  const tabs = [
    { label: 'Health Packages', icon: <PackageIcon /> },
    { label: 'Schedule Checkup', icon: <ScheduleIcon /> },
    { label: 'Checkup Queue', icon: <CalendarIcon /> },
    { label: 'Reports & Analytics', icon: <AnalyticsIcon /> }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Scheduled': return 'info';
      case 'In Progress': return 'warning';
      case 'Completed': return 'success';
      case 'Cancelled': return 'error';
      case 'No Show': return 'default';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'error';
      case 'Medium': return 'warning';
      case 'Normal': return 'info';
      default: return 'default';
    }
  };

  const handleScheduleCheckup = () => {
    const checkupData = {
      ...newCheckup,
      id: scheduledCheckups.length + 1,
      checkupId: `CHK${String(scheduledCheckups.length + 1).padStart(3, '0')}`,
      status: 'Scheduled',
      paymentStatus: 'Pending',
      completedTests: [],
      progress: 0,
      amount: healthPackages.find(p => p.id === parseInt(newCheckup.packageId))?.price || 0,
      packageName: healthPackages.find(p => p.id === parseInt(newCheckup.packageId))?.name || '',
      totalTests: healthPackages.find(p => p.id === parseInt(newCheckup.packageId))?.tests.length || 0
    };

    setScheduledCheckups([...scheduledCheckups, checkupData]);
    setNewCheckup({
      patientId: '',
      patientName: '',
      age: '',
      gender: '',
      mobile: '',
      packageId: '',
      scheduledDate: '',
      scheduledTime: '',
      priority: 'Normal',
      assignedDoctor: '',
      notes: ''
    });
    setOpenDialog(false);
  };

  const handleStatusUpdate = (checkupId, newStatus) => {
    setScheduledCheckups(prev => prev.map(checkup =>
      checkup.id === checkupId
        ? { ...checkup, status: newStatus }
        : checkup
    ));
  };

  const filteredCheckups = scheduledCheckups.filter(checkup => {
    const matchesSearch = checkup.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         checkup.checkupId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || checkup.status.toLowerCase() === filterStatus.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  const renderHealthPackages = () => (
    <Grid container spacing={3}>
      {healthPackages.map((pkg) => (
        <Grid item xs={12} md={6} lg={4} key={pkg.id}>
          <Card elevation={2} sx={{ height: '100%', position: 'relative' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                <Typography variant="h6" component="h3">
                  {pkg.name}
                </Typography>
                <Chip
                  label={pkg.category}
                  color="primary"
                  size="small"
                />
              </Box>

              <Typography variant="body2" color="textSecondary" paragraph>
                {pkg.description}
              </Typography>

              <Box mb={2}>
                <Typography variant="body2" fontWeight="bold">
                  Age Group: {pkg.ageGroup}
                </Typography>
                <Typography variant="body2">
                  Duration: {pkg.duration} minutes
                </Typography>
                <Typography variant="h6" color="primary" sx={{ mt: 1 }}>
                  ₹{pkg.price.toLocaleString()}
                </Typography>
              </Box>

              <Typography variant="body2" fontWeight="bold" gutterBottom>
                Included Tests:
              </Typography>
              <Box mb={2}>
                {pkg.tests.slice(0, 4).map((test, index) => (
                  <Chip
                    key={index}
                    label={test}
                    size="small"
                    variant="outlined"
                    sx={{ m: 0.5 }}
                  />
                ))}
                {pkg.tests.length > 4 && (
                  <Chip
                    label={`+${pkg.tests.length - 4} more`}
                    size="small"
                    color="primary"
                    sx={{ m: 0.5 }}
                  />
                )}
              </Box>

              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box display="flex" alignItems="center">
                  <Typography variant="body2" color="textSecondary">
                    Popularity: {pkg.popularity}%
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => {
                    setSelectedPackage(pkg.id);
                    setNewCheckup(prev => ({ ...prev, packageId: pkg.id }));
                    setDialogType('schedule');
                    setOpenDialog(true);
                  }}
                >
                  Schedule
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );

  const renderScheduleForm = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Schedule New Health Checkup
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Patient ID"
              value={newCheckup.patientId}
              onChange={(e) => setNewCheckup(prev => ({ ...prev, patientId: e.target.value }))}
              placeholder="Enter Patient ID or search"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Patient Name"
              value={newCheckup.patientName}
              onChange={(e) => setNewCheckup(prev => ({ ...prev, patientName: e.target.value }))}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Age"
              type="number"
              value={newCheckup.age}
              onChange={(e) => setNewCheckup(prev => ({ ...prev, age: e.target.value }))}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Gender</InputLabel>
              <Select
                value={newCheckup.gender}
                onChange={(e) => setNewCheckup(prev => ({ ...prev, gender: e.target.value }))}
                label="Gender"
              >
                <MenuItem value="Male">Male</MenuItem>
                <MenuItem value="Female">Female</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Mobile Number"
              value={newCheckup.mobile}
              onChange={(e) => setNewCheckup(prev => ({ ...prev, mobile: e.target.value }))}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Health Package</InputLabel>
              <Select
                value={newCheckup.packageId}
                onChange={(e) => setNewCheckup(prev => ({ ...prev, packageId: e.target.value }))}
                label="Health Package"
              >
                {healthPackages.map((pkg) => (
                  <MenuItem key={pkg.id} value={pkg.id}>
                    {pkg.name} - ₹{pkg.price.toLocaleString()}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Priority</InputLabel>
              <Select
                value={newCheckup.priority}
                onChange={(e) => setNewCheckup(prev => ({ ...prev, priority: e.target.value }))}
                label="Priority"
              >
                <MenuItem value="Normal">Normal</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="High">High</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Scheduled Date"
              type="date"
              value={newCheckup.scheduledDate}
              onChange={(e) => setNewCheckup(prev => ({ ...prev, scheduledDate: e.target.value }))}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Scheduled Time"
              type="time"
              value={newCheckup.scheduledTime}
              onChange={(e) => setNewCheckup(prev => ({ ...prev, scheduledTime: e.target.value }))}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Assigned Doctor"
              value={newCheckup.assignedDoctor}
              onChange={(e) => setNewCheckup(prev => ({ ...prev, assignedDoctor: e.target.value }))}
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Notes"
              multiline
              rows={3}
              value={newCheckup.notes}
              onChange={(e) => setNewCheckup(prev => ({ ...prev, notes: e.target.value }))}
            />
          </Grid>

          <Grid item xs={12}>
            <Box display="flex" gap={2}>
              <Button
                variant="contained"
                onClick={handleScheduleCheckup}
                disabled={!newCheckup.patientName || !newCheckup.packageId || !newCheckup.scheduledDate}
              >
                Schedule Checkup
              </Button>
              <Button
                variant="outlined"
                onClick={() => setNewCheckup({
                  patientId: '', patientName: '', age: '', gender: '', mobile: '',
                  packageId: '', scheduledDate: '', scheduledTime: '', priority: 'Normal',
                  assignedDoctor: '', notes: ''
                })}
              >
                Clear Form
              </Button>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderCheckupQueue = () => (
    <Box>
      {/* Search and Filter Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search by patient name or checkup ID"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'action.active' }} />
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Filter by Status</InputLabel>
                <Select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  label="Filter by Status"
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="scheduled">Scheduled</MenuItem>
                  <MenuItem value="in progress">In Progress</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={5}>
              <Box display="flex" gap={1} justifyContent="flex-end">
                <Button variant="outlined" startIcon={<FilterIcon />}>
                  More Filters
                </Button>
                <Button variant="outlined" startIcon={<DownloadIcon />}>
                  Export
                </Button>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setDialogType('schedule');
                    setOpenDialog(true);
                  }}
                >
                  New Checkup
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Checkup List */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Checkup ID</TableCell>
              <TableCell>Patient Details</TableCell>
              <TableCell>Package</TableCell>
              <TableCell>Scheduled</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Progress</TableCell>
              <TableCell>Priority</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredCheckups.map((checkup) => (
              <TableRow key={checkup.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight="bold">
                    {checkup.checkupId}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      {checkup.patientName}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {checkup.age}Y {checkup.gender} • {checkup.mobile}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {checkup.packageName}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2">
                      {checkup.scheduledDate}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {checkup.scheduledTime}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={checkup.status}
                    color={getStatusColor(checkup.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ minWidth: 120 }}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <LinearProgress
                        variant="determinate"
                        value={checkup.progress}
                        sx={{ flexGrow: 1, height: 6, borderRadius: 3 }}
                      />
                      <Typography variant="caption">
                        {checkup.progress}%
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="textSecondary">
                      {checkup.completedTests.length}/{checkup.totalTests} tests
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={checkup.priority}
                    color={getPriorityColor(checkup.priority)}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="bold">
                    ₹{checkup.amount.toLocaleString()}
                  </Typography>
                  <Chip
                    label={checkup.paymentStatus}
                    color={checkup.paymentStatus === 'Paid' ? 'success' : 'warning'}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Box display="flex" gap={0.5}>
                    <IconButton
                      size="small"
                      onClick={() => {
                        setSelectedCheckup(checkup);
                        setDialogType('view');
                        setOpenDialog(true);
                      }}
                    >
                      <ViewIcon />
                    </IconButton>
                    <IconButton size="small">
                      <EditIcon />
                    </IconButton>
                    <IconButton size="small">
                      <PrintIcon />
                    </IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  const renderAnalytics = () => (
    <Grid container spacing={3}>
      {/* Summary Cards */}
      <Grid item xs={12} md={3}>
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Box>
                <Typography variant="h4" color="primary">
                  {scheduledCheckups.length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Total Checkups
                </Typography>
              </Box>
              <HealthIcon color="primary" sx={{ fontSize: 40 }} />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={3}>
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Box>
                <Typography variant="h4" color="success.main">
                  {scheduledCheckups.filter(c => c.status === 'Completed').length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Completed
                </Typography>
              </Box>
              <CheckIcon color="success" sx={{ fontSize: 40 }} />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={3}>
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Box>
                <Typography variant="h4" color="warning.main">
                  {scheduledCheckups.filter(c => c.status === 'In Progress').length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  In Progress
                </Typography>
              </Box>
              <ScheduleIcon color="warning" sx={{ fontSize: 40 }} />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={3}>
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Box>
                <Typography variant="h4" color="primary">
                  ₹{scheduledCheckups.reduce((sum, c) => sum + c.amount, 0).toLocaleString()}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Total Revenue
                </Typography>
              </Box>
              <PaymentIcon color="primary" sx={{ fontSize: 40 }} />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Popular Packages */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Most Popular Packages
            </Typography>
            {healthPackages
              .sort((a, b) => b.popularity - a.popularity)
              .slice(0, 3)
              .map((pkg, index) => (
                <Box key={pkg.id} display="flex" alignItems="center" justifyContent="space-between" py={1}>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                      {index + 1}
                    </Avatar>
                    <Box>
                      <Typography variant="body1">{pkg.name}</Typography>
                      <Typography variant="caption" color="textSecondary">
                        {pkg.popularity}% popularity
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant="body2" fontWeight="bold">
                    ₹{pkg.price.toLocaleString()}
                  </Typography>
                </Box>
              ))
            }
          </CardContent>
        </Card>
      </Grid>

      {/* Recent Activity */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Recent Activity
            </Typography>
            {scheduledCheckups
              .sort((a, b) => new Date(b.scheduledDate) - new Date(a.scheduledDate))
              .slice(0, 5)
              .map((checkup) => (
                <Box key={checkup.id} display="flex" alignItems="center" gap={2} py={1}>
                  <Chip
                    label={checkup.status}
                    color={getStatusColor(checkup.status)}
                    size="small"
                  />
                  <Box flexGrow={1}>
                    <Typography variant="body2">
                      {checkup.patientName} - {checkup.packageName}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {checkup.scheduledDate} at {checkup.scheduledTime}
                    </Typography>
                  </Box>
                </Box>
              ))
            }
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  return (
    <MainLayout>
      {/* <FeatureFlag flag="HMS_OPD_HEALTH_CHECKUP"> */}
        <Box sx={{ flexGrow: 1, p: 3 }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              OPD Health Checkup Management
            </Typography>
            <Typography variant="body1" color="textSecondary">
              Comprehensive health checkup management for OPD patients
            </Typography>
          </Box>
          <Box display="flex" gap={2}>
            <Button variant="outlined" startIcon={<DownloadIcon />}>
              Export Data
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setDialogType('schedule');
                setOpenDialog(true);
              }}
            >
              Schedule Checkup
            </Button>
          </Box>
        </Box>

        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={currentTab}
            onChange={(e, newValue) => setCurrentTab(newValue)}
            variant="scrollable"
            scrollButtons="auto"
          >
            {tabs.map((tab, index) => (
              <Tab
                key={index}
                label={tab.label}
                icon={tab.icon}
                iconPosition="start"
              />
            ))}
          </Tabs>
        </Paper>

        {/* Tab Content */}
        {currentTab === 0 && renderHealthPackages()}
        {currentTab === 1 && renderScheduleForm()}
        {currentTab === 2 && renderCheckupQueue()}
        {currentTab === 3 && renderAnalytics()}

        {/* Dialog for Various Actions */}
        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            {dialogType === 'schedule' && 'Schedule Health Checkup'}
            {dialogType === 'view' && 'Checkup Details'}
            {dialogType === 'edit' && 'Edit Checkup'}
          </DialogTitle>
          <DialogContent>
            {dialogType === 'schedule' && (
              <Box sx={{ pt: 2 }}>
                {renderScheduleForm()}
              </Box>
            )}
            {dialogType === 'view' && selectedCheckup && (
              <Box sx={{ pt: 2 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Alert severity="info" sx={{ mb: 2 }}>
                      Checkup ID: {selectedCheckup.checkupId}
                    </Alert>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">Patient Name</Typography>
                    <Typography variant="body1">{selectedCheckup.patientName}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">Package</Typography>
                    <Typography variant="body1">{selectedCheckup.packageName}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">Status</Typography>
                    <Chip
                      label={selectedCheckup.status}
                      color={getStatusColor(selectedCheckup.status)}
                      size="small"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="textSecondary">Progress</Typography>
                    <LinearProgress
                      variant="determinate"
                      value={selectedCheckup.progress}
                      sx={{ mt: 1 }}
                    />
                    <Typography variant="caption">
                      {selectedCheckup.completedTests.length}/{selectedCheckup.totalTests} tests completed
                    </Typography>
                  </Grid>
                </Grid>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>
              {dialogType === 'schedule' ? 'Cancel' : 'Close'}
            </Button>
            {dialogType === 'schedule' && (
              <Button variant="contained" onClick={handleScheduleCheckup}>
                Schedule Checkup
              </Button>
            )}
          </DialogActions>
        </Dialog>
        </Box>
      {/* </FeatureFlag> */}
    </MainLayout>
  );
};

export default OPDHealthCheckupPage;