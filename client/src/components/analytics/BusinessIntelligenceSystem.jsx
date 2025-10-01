import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Alert,
  LinearProgress,
  Tooltip,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Avatar,
  ButtonGroup,
  Menu
} from '@mui/material';
import {
  Dashboard,
  TrendingUp,
  TrendingDown,
  Analytics,
  Assessment,
  BarChart,
  PieChart,
  Timeline,
  People,
  MonetizationOn,
  Schedule,
  LocalHospital,
  Warning,
  CheckCircle,
  Download,
  Refresh,
  FilterList,
  DateRange,
  Print,
  Share,
  Insights,
  Science,
  Psychology,
  Speed,
  Target,
  Compare,
  Tune,
  AutoGraph,
  QueryStats,
  DataUsage,
  AccountBox,
  Business,
  Category,
  LocationOn,
  AccessTime,
  Star,
  AttachMoney,
  Add,
  Play,
  Edit
} from '@mui/icons-material';

const BusinessIntelligenceSystem = ({
  organizationId = 'ORG001',
  timeRange = '30days',
  enableRealTime = true,
  enablePredictive = true,
  enableCustomReports = true,
  compactView = false
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [dashboardData, setDashboardData] = useState({});
  const [analyticsData, setAnalyticsData] = useState({});
  const [reportsData, setReportsData] = useState({});
  const [predictiveInsights, setPredictiveInsights] = useState({});
  const [customReports, setCustomReports] = useState([]);
  const [selectedTimeRange, setSelectedTimeRange] = useState(timeRange);
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [filterMenuAnchor, setFilterMenuAnchor] = useState(null);
  const [reportDialog, setReportDialog] = useState(false);
  const [newReport, setNewReport] = useState({ name: '', type: '', filters: {} });

  useEffect(() => {
    fetchBusinessIntelligenceData();
    if (enableRealTime) {
      const interval = setInterval(fetchRealTimeUpdates, 30000);
      return () => clearInterval(interval);
    }
  }, [organizationId, selectedTimeRange, selectedDepartment]);

  const fetchBusinessIntelligenceData = async () => {
    try {
      const endpoints = [
        `/api/analytics/dashboard/${organizationId}?timeRange=${selectedTimeRange}`,
        `/api/analytics/business-intelligence`,
        '/api/analytics/sample-data'
      ];

      for (const endpoint of endpoints) {
        try {
          const response = await fetch(endpoint);
          if (response.ok) {
            const data = await response.json();
            setDashboardData(data.dashboard || generateSampleDashboard());
            setAnalyticsData(data.analytics || generateSampleAnalytics());
            setReportsData(data.reports || generateSampleReports());
            setPredictiveInsights(data.predictive || generatePredictiveInsights());
            setCustomReports(data.customReports || generateCustomReports());
            return;
          }
        } catch (error) {
          console.warn(`Endpoint ${endpoint} failed:`, error);
        }
      }

      setDashboardData(generateSampleDashboard());
      setAnalyticsData(generateSampleAnalytics());
      setReportsData(generateSampleReports());
      setPredictiveInsights(generatePredictiveInsights());
      setCustomReports(generateCustomReports());
    } catch (error) {
      console.error('Error fetching business intelligence data:', error);
    }
  };

  const fetchRealTimeUpdates = async () => {
    try {
      const response = await fetch(`/api/analytics/realtime/${organizationId}`);
      if (response.ok) {
        const updates = await response.json();
        setDashboardData(prev => ({ ...prev, ...updates.dashboard }));
      }
    } catch (error) {
      console.error('Error fetching real-time updates:', error);
    }
  };

  const generateSampleDashboard = () => ({
    overview: {
      totalPatients: 15847,
      totalRevenue: 2847329,
      appointmentsToday: 127,
      availableBeds: 23,
      patientSatisfaction: 4.8,
      avgWaitTime: 12,
      revenueGrowth: 15.3,
      patientGrowth: 8.7
    },
    trends: {
      revenue: [
        { month: 'Jan', amount: 245000, appointments: 890 },
        { month: 'Feb', amount: 267000, appointments: 945 },
        { month: 'Mar', amount: 298000, appointments: 1023 },
        { month: 'Apr', amount: 312000, appointments: 1087 },
        { month: 'May', amount: 334000, appointments: 1156 },
        { month: 'Jun', amount: 356000, appointments: 1234 }
      ],
      departments: [
        { name: 'Cardiology', revenue: 125000, patients: 450, satisfaction: 4.9 },
        { name: 'Orthopedics', revenue: 98000, patients: 380, satisfaction: 4.7 },
        { name: 'Neurology', revenue: 87000, patients: 320, satisfaction: 4.8 },
        { name: 'Emergency', revenue: 156000, patients: 890, satisfaction: 4.5 },
        { name: 'Pediatrics', revenue: 67000, patients: 280, satisfaction: 4.9 }
      ]
    },
    alerts: [
      { id: 1, type: 'warning', message: 'ICU capacity at 85%', severity: 'medium', timestamp: new Date() },
      { id: 2, type: 'success', message: 'Revenue target exceeded by 12%', severity: 'low', timestamp: new Date() },
      { id: 3, type: 'error', message: 'Staff shortage in Emergency dept', severity: 'high', timestamp: new Date() }
    ]
  });

  const generateSampleAnalytics = () => ({
    performance: {
      appointmentCompletionRate: 94.2,
      noShowRate: 5.8,
      avgAppointmentDuration: 23.5,
      patientRetentionRate: 87.3,
      staffUtilization: 78.9,
      bedOccupancyRate: 82.1
    },
    financial: {
      monthlyRevenue: 356000,
      costPerPatient: 127.50,
      profitMargin: 23.8,
      insuranceCollectionRate: 91.2,
      outstandingPayments: 45000,
      revenuePerDoctor: 89000
    },
    operational: {
      avgWaitTime: 12.3,
      patientThroughput: 145,
      equipmentUtilization: 76.4,
      inventoryTurnover: 8.2,
      emergencyResponseTime: 4.2,
      dischargeEfficiency: 89.7
    },
    quality: {
      patientSatisfactionScore: 4.8,
      readmissionRate: 3.2,
      infectionRate: 0.8,
      medicationErrorRate: 0.15,
      complicationRate: 1.4,
      mortalityRate: 0.6
    }
  });

  const generateSampleReports = () => ({
    monthly: [
      { id: 'RPT001', name: 'Monthly Revenue Report', type: 'Financial', lastRun: '2024-01-01', status: 'completed' },
      { id: 'RPT002', name: 'Patient Satisfaction Analysis', type: 'Quality', lastRun: '2024-01-01', status: 'completed' },
      { id: 'RPT003', name: 'Staff Performance Review', type: 'HR', lastRun: '2024-01-01', status: 'running' }
    ],
    weekly: [
      { id: 'RPT004', name: 'Appointment Analytics', type: 'Operational', lastRun: '2024-01-08', status: 'completed' },
      { id: 'RPT005', name: 'Inventory Status', type: 'Supply Chain', lastRun: '2024-01-08', status: 'completed' }
    ],
    daily: [
      { id: 'RPT006', name: 'Daily Operations Summary', type: 'Operational', lastRun: '2024-01-15', status: 'completed' },
      { id: 'RPT007', name: 'Emergency Department Metrics', type: 'Clinical', lastRun: '2024-01-15', status: 'completed' }
    ]
  });

  const generatePredictiveInsights = () => ({
    capacity: {
      prediction: 'Hospital will reach 95% capacity in next 7 days',
      confidence: 87,
      recommendation: 'Consider scheduling elective procedures for following week',
      impact: 'high'
    },
    revenue: {
      prediction: 'Monthly revenue projected to exceed target by 18%',
      confidence: 92,
      recommendation: 'Allocate additional resources to high-performing departments',
      impact: 'medium'
    },
    staffing: {
      prediction: 'Nursing shortage expected in ICU next month',
      confidence: 78,
      recommendation: 'Begin recruitment process for 3-5 ICU nurses',
      impact: 'high'
    },
    equipment: {
      prediction: 'MRI machine likely to require maintenance in 2 weeks',
      confidence: 83,
      recommendation: 'Schedule preventive maintenance to avoid downtime',
      impact: 'medium'
    }
  });

  const generateCustomReports = () => [
    { id: 'CUSTOM001', name: 'Cardiology Department ROI', creator: 'Dr. Smith', created: '2024-01-10', lastModified: '2024-01-12' },
    { id: 'CUSTOM002', name: 'Patient Journey Analysis', creator: 'Admin Team', created: '2024-01-08', lastModified: '2024-01-14' },
    { id: 'CUSTOM003', name: 'Telemedicine Adoption Rate', creator: 'IT Department', created: '2024-01-05', lastModified: '2024-01-15' }
  ];

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  const MetricCard = ({ title, value, trend, icon: Icon, color = 'primary' }) => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4">
              {typeof value === 'number' && title.toLowerCase().includes('revenue')
                ? `$${value.toLocaleString()}`
                : typeof value === 'number' && title.toLowerCase().includes('rate')
                ? `${value}%`
                : value
              }
            </Typography>
            {trend && (
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                {trend > 0 ? <TrendingUp color="success" /> : <TrendingDown color="error" />}
                <Typography
                  variant="body2"
                  color={trend > 0 ? 'success.main' : 'error.main'}
                  sx={{ ml: 0.5 }}
                >
                  {Math.abs(trend)}%
                </Typography>
              </Box>
            )}
          </Box>
          <Avatar sx={{ bgcolor: `${color}.main` }}>
            <Icon />
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  const renderDashboard = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5">Executive Dashboard</Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <FormControl size="small">
              <InputLabel>Time Range</InputLabel>
              <Select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
                label="Time Range"
              >
                <MenuItem value="7days">Last 7 Days</MenuItem>
                <MenuItem value="30days">Last 30 Days</MenuItem>
                <MenuItem value="90days">Last 90 Days</MenuItem>
                <MenuItem value="1year">Last Year</MenuItem>
              </Select>
            </FormControl>
            <IconButton onClick={() => fetchBusinessIntelligenceData()}>
              <Refresh />
            </IconButton>
          </Box>
        </Box>
      </Grid>

      <Grid item xs={12} md={3}>
        <MetricCard
          title="Total Patients"
          value={dashboardData.overview?.totalPatients}
          trend={dashboardData.overview?.patientGrowth}
          icon={People}
          color="primary"
        />
      </Grid>

      <Grid item xs={12} md={3}>
        <MetricCard
          title="Monthly Revenue"
          value={dashboardData.overview?.totalRevenue}
          trend={dashboardData.overview?.revenueGrowth}
          icon={MonetizationOn}
          color="success"
        />
      </Grid>

      <Grid item xs={12} md={3}>
        <MetricCard
          title="Today's Appointments"
          value={dashboardData.overview?.appointmentsToday}
          icon={Schedule}
          color="info"
        />
      </Grid>

      <Grid item xs={12} md={3}>
        <MetricCard
          title="Patient Satisfaction"
          value={dashboardData.overview?.patientSatisfaction}
          icon={Star}
          color="warning"
        />
      </Grid>

      <Grid item xs={12} md={8}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Revenue Trend</Typography>
          <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'grey.50' }}>
            <Typography variant="body1" color="textSecondary">
              Revenue Chart: ${dashboardData.trends?.revenue?.[dashboardData.trends.revenue.length - 1]?.amount?.toLocaleString()} (Latest Month)
            </Typography>
          </Box>
        </Paper>
      </Grid>

      <Grid item xs={12} md={4}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>System Alerts</Typography>
          <List>
            {dashboardData.alerts?.map((alert) => (
              <ListItem key={alert.id}>
                <ListItemIcon>
                  {alert.type === 'error' && <Warning color="error" />}
                  {alert.type === 'warning' && <Warning color="warning" />}
                  {alert.type === 'success' && <CheckCircle color="success" />}
                </ListItemIcon>
                <ListItemText
                  primary={alert.message}
                  secondary={alert.timestamp.toLocaleTimeString()}
                />
              </ListItem>
            ))}
          </List>
        </Paper>
      </Grid>

      <Grid item xs={12}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Department Performance</Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Department</TableCell>
                  <TableCell align="right">Revenue</TableCell>
                  <TableCell align="right">Patients</TableCell>
                  <TableCell align="right">Satisfaction</TableCell>
                  <TableCell align="right">Performance</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {dashboardData.trends?.departments?.map((dept) => (
                  <TableRow key={dept.name}>
                    <TableCell>{dept.name}</TableCell>
                    <TableCell align="right">${dept.revenue.toLocaleString()}</TableCell>
                    <TableCell align="right">{dept.patients}</TableCell>
                    <TableCell align="right">{dept.satisfaction}</TableCell>
                    <TableCell align="right">
                      <LinearProgress
                        variant="determinate"
                        value={(dept.revenue / 156000) * 100}
                        sx={{ width: 100 }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Grid>
    </Grid>
  );

  const renderAnalytics = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Performance Metrics</Typography>
          <Grid container spacing={2}>
            {Object.entries(analyticsData.performance || {}).map(([metric, value]) => (
              <Grid item xs={6} key={metric}>
                <Card variant="outlined">
                  <CardContent sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h5">{value}%</Typography>
                    <Typography variant="body2" color="textSecondary">
                      {metric.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Grid>

      <Grid item xs={12} md={6}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Financial Analytics</Typography>
          <Grid container spacing={2}>
            {Object.entries(analyticsData.financial || {}).map(([metric, value]) => (
              <Grid item xs={6} key={metric}>
                <Card variant="outlined">
                  <CardContent sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h5">
                      {metric.toLowerCase().includes('revenue') || metric.toLowerCase().includes('cost') || metric.toLowerCase().includes('payment')
                        ? `$${typeof value === 'number' ? value.toLocaleString() : value}`
                        : typeof value === 'number' ? `${value}%` : value
                      }
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {metric.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Grid>

      <Grid item xs={12} md={6}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Operational Efficiency</Typography>
          <Grid container spacing={2}>
            {Object.entries(analyticsData.operational || {}).map(([metric, value]) => (
              <Grid item xs={6} key={metric}>
                <Card variant="outlined">
                  <CardContent sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h5">
                      {metric.toLowerCase().includes('time') ? `${value} min`
                       : metric.toLowerCase().includes('rate') ? `${value}%`
                       : value}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {metric.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Grid>

      <Grid item xs={12} md={6}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Quality Indicators</Typography>
          <Grid container spacing={2}>
            {Object.entries(analyticsData.quality || {}).map(([metric, value]) => (
              <Grid item xs={6} key={metric}>
                <Card variant="outlined">
                  <CardContent sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h5">
                      {metric.toLowerCase().includes('score') ? value
                       : metric.toLowerCase().includes('rate') ? `${value}%`
                       : value}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {metric.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Grid>
    </Grid>
  );

  const renderReports = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5">Automated Reports</Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setReportDialog(true)}
          >
            Create Custom Report
          </Button>
        </Box>
      </Grid>

      {Object.entries(reportsData).map(([frequency, reports]) => (
        <Grid item xs={12} md={4} key={frequency}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom sx={{ textTransform: 'capitalize' }}>
              {frequency} Reports
            </Typography>
            <List>
              {reports.map((report) => (
                <ListItem key={report.id} sx={{ px: 0 }}>
                  <ListItemIcon>
                    <Assessment />
                  </ListItemIcon>
                  <ListItemText
                    primary={report.name}
                    secondary={
                      <Box>
                        <Typography variant="caption" display="block">
                          {report.type} • Last run: {report.lastRun}
                        </Typography>
                        <Chip
                          label={report.status}
                          size="small"
                          color={report.status === 'completed' ? 'success' : 'warning'}
                        />
                      </Box>
                    }
                  />
                  <IconButton size="small">
                    <Download />
                  </IconButton>
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>
      ))}

      <Grid item xs={12}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Custom Reports</Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Report Name</TableCell>
                  <TableCell>Creator</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell>Last Modified</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {customReports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell>{report.name}</TableCell>
                    <TableCell>{report.creator}</TableCell>
                    <TableCell>{report.created}</TableCell>
                    <TableCell>{report.lastModified}</TableCell>
                    <TableCell align="right">
                      <ButtonGroup size="small">
                        <Button startIcon={<Play />}>Run</Button>
                        <Button startIcon={<Edit />}>Edit</Button>
                        <Button startIcon={<Download />}>Export</Button>
                      </ButtonGroup>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Grid>
    </Grid>
  );

  const renderPredictiveInsights = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>AI-Powered Predictive Insights</Typography>
      </Grid>

      {Object.entries(predictiveInsights).map(([category, insight]) => (
        <Grid item xs={12} md={6} key={category}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Psychology sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6" sx={{ textTransform: 'capitalize' }}>
                  {category} Prediction
                </Typography>
                <Chip
                  label={`${insight.confidence}% confidence`}
                  size="small"
                  color={insight.confidence > 85 ? 'success' : insight.confidence > 70 ? 'warning' : 'error'}
                  sx={{ ml: 'auto' }}
                />
              </Box>

              <Alert severity={insight.impact === 'high' ? 'error' : insight.impact === 'medium' ? 'warning' : 'info'} sx={{ mb: 2 }}>
                {insight.prediction}
              </Alert>

              <Typography variant="body2" sx={{ mb: 2 }}>
                <strong>Recommendation:</strong> {insight.recommendation}
              </Typography>

              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button variant="outlined" size="small" startIcon={<Timeline />}>
                  View Trend
                </Button>
                <Button variant="outlined" size="small" startIcon={<Tune />}>
                  Adjust Parameters
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}

      <Grid item xs={12}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Predictive Model Performance</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <Card variant="outlined">
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="success.main">87%</Typography>
                  <Typography variant="body2">Model Accuracy</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card variant="outlined">
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="info.main">156</Typography>
                  <Typography variant="body2">Predictions Made</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card variant="outlined">
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="warning.main">23</Typography>
                  <Typography variant="body2">Actions Triggered</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card variant="outlined">
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="primary.main">$125K</Typography>
                  <Typography variant="body2">Cost Savings</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Paper>
      </Grid>
    </Grid>
  );

  return (
    <Box sx={{ p: compactView ? 1 : 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Business Intelligence & Analytics</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<Download />}>
            Export Dashboard
          </Button>
          <Button variant="outlined" startIcon={<Share />}>
            Share Report
          </Button>
        </Box>
      </Box>

      <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} sx={{ mb: 3 }}>
        <Tab label="Executive Dashboard" icon={<Dashboard />} />
        <Tab label="Advanced Analytics" icon={<Analytics />} />
        <Tab label="Automated Reports" icon={<Assessment />} />
        <Tab label="Predictive Insights" icon={<Psychology />} />
      </Tabs>

      <TabPanel value={activeTab} index={0}>
        {renderDashboard()}
      </TabPanel>

      <TabPanel value={activeTab} index={1}>
        {renderAnalytics()}
      </TabPanel>

      <TabPanel value={activeTab} index={2}>
        {renderReports()}
      </TabPanel>

      <TabPanel value={activeTab} index={3}>
        {renderPredictiveInsights()}
      </TabPanel>

      <Dialog open={reportDialog} onClose={() => setReportDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Create Custom Report</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Report Name"
                value={newReport.name}
                onChange={(e) => setNewReport({ ...newReport, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Report Type</InputLabel>
                <Select
                  value={newReport.type}
                  onChange={(e) => setNewReport({ ...newReport, type: e.target.value })}
                  label="Report Type"
                >
                  <MenuItem value="financial">Financial</MenuItem>
                  <MenuItem value="operational">Operational</MenuItem>
                  <MenuItem value="clinical">Clinical</MenuItem>
                  <MenuItem value="hr">Human Resources</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default BusinessIntelligenceSystem;