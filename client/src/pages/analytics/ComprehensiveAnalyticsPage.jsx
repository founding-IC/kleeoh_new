import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Tabs,
  Tab,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert,
  LinearProgress,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Badge,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  FormControlLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  AppBar,
  Toolbar,
  Tooltip
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Dashboard as DashboardIcon,
  Assessment as AnalyticsIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  People as PeopleIcon,
  LocalHospital as HospitalIcon,
  AttachMoney as MoneyIcon,
  Schedule as ScheduleIcon,
  Inventory as InventoryIcon,
  Psychology as PsychologyIcon,
  Print as PrintIcon,
  GetApp as ExportIcon,
  Share as ShareIcon,
  Refresh as RefreshIcon,
  FilterList as FilterIcon,
  CalendarToday as CalendarIcon,
  Timeline as TimelineIcon,
  PieChart as PieChartIcon,
  BarChart as BarChartIcon,
  ShowChart as LineChartIcon,
  TableChart as TableChartIcon,
  Visibility as ViewIcon,
  Download as DownloadIcon,
  Email as EmailIcon,
  Settings as SettingsIcon
} from '@mui/icons-material';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';

const ComprehensiveAnalyticsPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [dateRange, setDateRange] = useState('last30days');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [loading, setLoading] = useState(false);

  // Mock data for analytics
  const mockKPIs = {
    totalPatients: { value: 1547, change: 12.5, trend: 'up' },
    totalRevenue: { value: 284560, change: 8.3, trend: 'up' },
    averageWaitTime: { value: 23, change: -15.2, trend: 'down' },
    patientSatisfaction: { value: 4.7, change: 5.1, trend: 'up' },
    bedOccupancy: { value: 78, change: -3.2, trend: 'down' },
    appointmentNoShow: { value: 12, change: -8.5, trend: 'down' }
  };

  const mockDepartmentStats = [
    { name: 'OPD', patients: 342, revenue: 45680, satisfaction: 4.6 },
    { name: 'IPD', patients: 156, revenue: 189430, satisfaction: 4.8 },
    { name: 'Emergency', patients: 89, revenue: 23650, satisfaction: 4.4 },
    { name: 'Dental', patients: 234, revenue: 18900, satisfaction: 4.7 },
    { name: 'Pharmacy', patients: 726, revenue: 6900, satisfaction: 4.5 }
  ];

  const mockRevenueData = [
    { month: 'Jan', opd: 45000, ipd: 180000, pharmacy: 8000, dental: 15000 },
    { month: 'Feb', opd: 52000, ipd: 195000, pharmacy: 8500, dental: 17000 },
    { month: 'Mar', opd: 48000, ipd: 175000, pharmacy: 7800, dental: 16500 }
  ];

  const mockTopProcedures = [
    { name: 'General Consultation', count: 342, revenue: 51300 },
    { name: 'Blood Test', count: 289, revenue: 14450 },
    { name: 'X-Ray', count: 156, revenue: 9360 },
    { name: 'Dental Cleaning', count: 134, revenue: 16080 },
    { name: 'ECG', count: 98, revenue: 4900 }
  ];

  const mockPatientFlow = [
    { hour: '08:00', opd: 12, emergency: 2, total: 14 },
    { hour: '09:00', opd: 24, emergency: 4, total: 28 },
    { hour: '10:00', opd: 32, emergency: 3, total: 35 },
    { hour: '11:00', opd: 28, emergency: 5, total: 33 },
    { hour: '12:00', opd: 18, emergency: 2, total: 20 },
    { hour: '13:00', opd: 22, emergency: 3, total: 25 },
    { hour: '14:00', opd: 26, emergency: 4, total: 30 },
    { hour: '15:00', opd: 20, emergency: 6, total: 26 },
    { hour: '16:00', opd: 15, emergency: 3, total: 18 },
    { hour: '17:00', opd: 8, emergency: 2, total: 10 }
  ];

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  const KPICard = ({ title, value, unit, change, trend, icon }) => (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography color="text.secondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4" component="div">
              {unit === '$' ? `$${value.toLocaleString()}` :
               unit === '%' ? `${value}%` :
               unit === 'min' ? `${value} min` :
               unit === '/5' ? `${value}/5` : value.toLocaleString()}
            </Typography>
            <Box display="flex" alignItems="center" mt={1}>
              {trend === 'up' ? (
                <TrendingUpIcon color="success" fontSize="small" />
              ) : (
                <TrendingDownIcon color="error" fontSize="small" />
              )}
              <Typography
                variant="body2"
                color={trend === 'up' ? 'success.main' : 'error.main'}
                sx={{ ml: 0.5 }}
              >
                {Math.abs(change)}% vs last period
              </Typography>
            </Box>
          </Box>
          <Avatar sx={{ bgcolor: 'primary.main' }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  const OverviewTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h5">Hospital Overview Dashboard</Typography>
          <Box>
            <FormControl size="small" sx={{ mr: 2, minWidth: 120 }}>
              <InputLabel>Date Range</InputLabel>
              <Select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
              >
                <MenuItem value="today">Today</MenuItem>
                <MenuItem value="last7days">Last 7 Days</MenuItem>
                <MenuItem value="last30days">Last 30 Days</MenuItem>
                <MenuItem value="last90days">Last 90 Days</MenuItem>
                <MenuItem value="custom">Custom Range</MenuItem>
              </Select>
            </FormControl>
            <Button startIcon={<RefreshIcon />} variant="outlined" onClick={() => setLoading(true)}>
              Refresh
            </Button>
          </Box>
        </Box>
      </Grid>

      {/* KPI Cards */}
      <Grid item xs={12} sm={6} md={4}>
        <KPICard
          title="Total Patients"
          value={mockKPIs.totalPatients.value}
          change={mockKPIs.totalPatients.change}
          trend={mockKPIs.totalPatients.trend}
          icon={<PeopleIcon />}
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4}>
        <KPICard
          title="Total Revenue"
          value={mockKPIs.totalRevenue.value}
          unit="$"
          change={mockKPIs.totalRevenue.change}
          trend={mockKPIs.totalRevenue.trend}
          icon={<MoneyIcon />}
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4}>
        <KPICard
          title="Avg Wait Time"
          value={mockKPIs.averageWaitTime.value}
          unit="min"
          change={mockKPIs.averageWaitTime.change}
          trend={mockKPIs.averageWaitTime.trend}
          icon={<ScheduleIcon />}
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4}>
        <KPICard
          title="Patient Satisfaction"
          value={mockKPIs.patientSatisfaction.value}
          unit="/5"
          change={mockKPIs.patientSatisfaction.change}
          trend={mockKPIs.patientSatisfaction.trend}
          icon={<PsychologyIcon />}
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4}>
        <KPICard
          title="Bed Occupancy"
          value={mockKPIs.bedOccupancy.value}
          unit="%"
          change={mockKPIs.bedOccupancy.change}
          trend={mockKPIs.bedOccupancy.trend}
          icon={<HospitalIcon />}
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4}>
        <KPICard
          title="No-Show Rate"
          value={mockKPIs.appointmentNoShow.value}
          unit="%"
          change={mockKPIs.appointmentNoShow.change}
          trend={mockKPIs.appointmentNoShow.trend}
          icon={<ScheduleIcon />}
        />
      </Grid>

      {/* Department Performance */}
      <Grid item xs={12} md={8}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Department Performance
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Department</TableCell>
                    <TableCell align="right">Patients</TableCell>
                    <TableCell align="right">Revenue</TableCell>
                    <TableCell align="right">Satisfaction</TableCell>
                    <TableCell align="right">Performance</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mockDepartmentStats.map((dept) => (
                    <TableRow key={dept.name}>
                      <TableCell>{dept.name}</TableCell>
                      <TableCell align="right">{dept.patients}</TableCell>
                      <TableCell align="right">${dept.revenue.toLocaleString()}</TableCell>
                      <TableCell align="right">{dept.satisfaction}/5</TableCell>
                      <TableCell align="right">
                        <LinearProgress
                          variant="determinate"
                          value={(dept.satisfaction / 5) * 100}
                          sx={{ width: 60 }}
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

      {/* Top Procedures */}
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Top Procedures
            </Typography>
            <List>
              {mockTopProcedures.map((procedure, index) => (
                <ListItem key={index} divider>
                  <ListItemText
                    primary={procedure.name}
                    secondary={`${procedure.count} procedures • $${procedure.revenue.toLocaleString()}`}
                  />
                  <Chip
                    label={`#${index + 1}`}
                    size="small"
                    color="primary"
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Patient Flow Chart */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Daily Patient Flow Pattern
            </Typography>
            <Box sx={{ height: 300, display: 'flex', alignItems: 'end', justifyContent: 'space-around', p: 2 }}>
              {mockPatientFlow.map((hour) => (
                <Box key={hour.hour} display="flex" flexDirection="column" alignItems="center">
                  <Tooltip title={`Total: ${hour.total} patients`}>
                    <Box
                      sx={{
                        height: `${(hour.total / 35) * 200}px`,
                        width: 40,
                        bgcolor: 'primary.main',
                        borderRadius: 1,
                        mb: 1,
                        cursor: 'pointer'
                      }}
                    />
                  </Tooltip>
                  <Typography variant="caption">{hour.hour}</Typography>
                </Box>
              ))}
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const RevenueAnalyticsTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>
          Revenue Analytics & Financial Reports
        </Typography>
      </Grid>

      {/* Revenue Summary Cards */}
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Monthly Revenue
            </Typography>
            <Typography variant="h4">$284.5K</Typography>
            <Typography color="success.main" variant="body2">
              +8.3% from last month
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Outstanding Amount
            </Typography>
            <Typography variant="h4">$45.2K</Typography>
            <Typography color="warning.main" variant="body2">
              15.9% of total revenue
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Insurance Claims
            </Typography>
            <Typography variant="h4">$128.7K</Typography>
            <Typography color="info.main" variant="body2">
              45.2% of total revenue
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Cash Payments
            </Typography>
            <Typography variant="h4">$110.6K</Typography>
            <Typography color="success.main" variant="body2">
              38.9% of total revenue
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      {/* Revenue Breakdown Chart */}
      <Grid item xs={12} md={8}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Revenue Breakdown by Department (Last 3 Months)
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Month</TableCell>
                    <TableCell align="right">OPD</TableCell>
                    <TableCell align="right">IPD</TableCell>
                    <TableCell align="right">Pharmacy</TableCell>
                    <TableCell align="right">Dental</TableCell>
                    <TableCell align="right">Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mockRevenueData.map((row) => (
                    <TableRow key={row.month}>
                      <TableCell>{row.month}</TableCell>
                      <TableCell align="right">${row.opd.toLocaleString()}</TableCell>
                      <TableCell align="right">${row.ipd.toLocaleString()}</TableCell>
                      <TableCell align="right">${row.pharmacy.toLocaleString()}</TableCell>
                      <TableCell align="right">${row.dental.toLocaleString()}</TableCell>
                      <TableCell align="right">
                        <strong>${(row.opd + row.ipd + row.pharmacy + row.dental).toLocaleString()}</strong>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>

      {/* Payment Methods */}
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Payment Methods
            </Typography>
            <List>
              {[
                { method: 'Cash', amount: 110600, percentage: 38.9 },
                { method: 'Insurance', amount: 128700, percentage: 45.2 },
                { method: 'Credit Card', amount: 32400, percentage: 11.4 },
                { method: 'Bank Transfer', amount: 12860, percentage: 4.5 }
              ].map((payment) => (
                <ListItem key={payment.method}>
                  <ListItemText
                    primary={payment.method}
                    secondary={`$${payment.amount.toLocaleString()}`}
                  />
                  <Chip
                    label={`${payment.percentage}%`}
                    size="small"
                    variant="outlined"
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Financial Ratios */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Financial Performance Indicators
            </Typography>
            <Grid container spacing={2}>
              {[
                { name: 'Revenue Per Patient', value: '$184', target: '$200', progress: 92 },
                { name: 'Average Bill Amount', value: '$298', target: '$320', progress: 93 },
                { name: 'Collection Rate', value: '84.1%', target: '90%', progress: 93 },
                { name: 'Days in A/R', value: '28 days', target: '25 days', progress: 89 },
                { name: 'Cost per Patient', value: '$145', target: '$140', progress: 96 },
                { name: 'Profit Margin', value: '26.5%', target: '30%', progress: 88 }
              ].map((indicator) => (
                <Grid item xs={12} sm={6} md={4} key={indicator.name}>
                  <Box p={2} border={1} borderColor="divider" borderRadius={1}>
                    <Typography variant="subtitle2" gutterBottom>
                      {indicator.name}
                    </Typography>
                    <Typography variant="h6">{indicator.value}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Target: {indicator.target}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={indicator.progress}
                      sx={{ mt: 1 }}
                    />
                  </Box>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const OperationalAnalyticsTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>
          Operational Analytics & Performance Metrics
        </Typography>
      </Grid>

      {/* Operational KPIs */}
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Patient Throughput
            </Typography>
            <Typography variant="h4">47.3</Typography>
            <Typography variant="caption">patients/day</Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Staff Efficiency
            </Typography>
            <Typography variant="h4">89%</Typography>
            <Typography variant="caption">utilization rate</Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Equipment Uptime
            </Typography>
            <Typography variant="h4">96.2%</Typography>
            <Typography variant="caption">availability</Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Average LOS
            </Typography>
            <Typography variant="h4">3.4</Typography>
            <Typography variant="caption">days (IPD)</Typography>
          </CardContent>
        </Card>
      </Grid>

      {/* Resource Utilization */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Resource Utilization
            </Typography>
            <List>
              {[
                { resource: 'ICU Beds', utilization: 85, total: 20, occupied: 17 },
                { resource: 'General Beds', utilization: 72, total: 80, occupied: 58 },
                { resource: 'OT Rooms', utilization: 91, total: 6, occupied: 5 },
                { resource: 'Lab Equipment', utilization: 78, total: 12, occupied: 9 },
                { resource: 'Radiology Units', utilization: 68, total: 4, occupied: 3 }
              ].map((item) => (
                <ListItem key={item.resource}>
                  <ListItemText
                    primary={item.resource}
                    secondary={`${item.occupied}/${item.total} units occupied`}
                  />
                  <Box sx={{ width: 100, mr: 2 }}>
                    <LinearProgress
                      variant="determinate"
                      value={item.utilization}
                      color={item.utilization > 90 ? 'error' : item.utilization > 75 ? 'warning' : 'success'}
                    />
                  </Box>
                  <Typography variant="body2">{item.utilization}%</Typography>
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Quality Metrics */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Quality & Safety Metrics
            </Typography>
            <List>
              {[
                { metric: 'Patient Safety Score', value: 4.8, target: 4.5, status: 'good' },
                { metric: 'Infection Rate', value: 1.2, target: 2.0, status: 'good' },
                { metric: 'Readmission Rate', value: 8.5, target: 10.0, status: 'good' },
                { metric: 'Medication Errors', value: 0.3, target: 0.5, status: 'good' },
                { metric: 'Patient Falls', value: 2.1, target: 3.0, status: 'good' }
              ].map((item) => (
                <ListItem key={item.metric}>
                  <ListItemText
                    primary={item.metric}
                    secondary={`Target: ${item.target}`}
                  />
                  <Typography
                    variant="h6"
                    color={item.status === 'good' ? 'success.main' : 'warning.main'}
                  >
                    {item.value}
                  </Typography>
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Wait Time Analysis */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Wait Time Analysis by Department
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Department</TableCell>
                    <TableCell align="right">Avg Wait Time</TableCell>
                    <TableCell align="right">Target</TableCell>
                    <TableCell align="right">Peak Hour Wait</TableCell>
                    <TableCell align="right">Patient Volume</TableCell>
                    <TableCell align="right">Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[
                    { dept: 'Emergency', avg: 8, target: 10, peak: 15, volume: 89, status: 'good' },
                    { dept: 'OPD', avg: 23, target: 25, peak: 35, volume: 342, status: 'good' },
                    { dept: 'Lab', avg: 12, target: 15, peak: 20, volume: 567, status: 'good' },
                    { dept: 'Radiology', avg: 18, target: 20, peak: 28, volume: 234, status: 'good' },
                    { dept: 'Pharmacy', avg: 7, target: 10, peak: 12, volume: 726, status: 'good' }
                  ].map((row) => (
                    <TableRow key={row.dept}>
                      <TableCell>{row.dept}</TableCell>
                      <TableCell align="right">{row.avg} min</TableCell>
                      <TableCell align="right">{row.target} min</TableCell>
                      <TableCell align="right">{row.peak} min</TableCell>
                      <TableCell align="right">{row.volume}</TableCell>
                      <TableCell align="right">
                        <Chip
                          label={row.status === 'good' ? 'On Target' : 'Needs Attention'}
                          color={row.status === 'good' ? 'success' : 'warning'}
                          size="small"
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
    </Grid>
  );

  const CustomReportsTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>
          Custom Reports & Advanced Analytics
        </Typography>
      </Grid>

      {/* Report Builder */}
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Report Builder
            </Typography>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Report Type</InputLabel>
              <Select defaultValue="">
                <MenuItem value="financial">Financial Report</MenuItem>
                <MenuItem value="operational">Operational Report</MenuItem>
                <MenuItem value="clinical">Clinical Report</MenuItem>
                <MenuItem value="custom">Custom Dashboard</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Time Period</InputLabel>
              <Select defaultValue="">
                <MenuItem value="daily">Daily</MenuItem>
                <MenuItem value="weekly">Weekly</MenuItem>
                <MenuItem value="monthly">Monthly</MenuItem>
                <MenuItem value="quarterly">Quarterly</MenuItem>
                <MenuItem value="yearly">Yearly</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Department</InputLabel>
              <Select defaultValue="">
                <MenuItem value="all">All Departments</MenuItem>
                <MenuItem value="opd">OPD</MenuItem>
                <MenuItem value="ipd">IPD</MenuItem>
                <MenuItem value="emergency">Emergency</MenuItem>
                <MenuItem value="lab">Laboratory</MenuItem>
              </Select>
            </FormControl>
            <Button variant="contained" fullWidth sx={{ mb: 1 }}>
              Generate Report
            </Button>
            <Button variant="outlined" fullWidth>
              Save as Template
            </Button>
          </CardContent>
        </Card>
      </Grid>

      {/* Saved Reports */}
      <Grid item xs={12} md={8}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Saved Reports & Templates
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Report Name</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Created</TableCell>
                    <TableCell>Last Run</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[
                    { name: 'Monthly Revenue Summary', type: 'Financial', created: '2024-01-15', lastRun: '2024-03-01' },
                    { name: 'Patient Satisfaction Analysis', type: 'Clinical', created: '2024-02-10', lastRun: '2024-03-15' },
                    { name: 'Department Performance', type: 'Operational', created: '2024-01-20', lastRun: '2024-03-10' },
                    { name: 'Insurance Claims Report', type: 'Financial', created: '2024-02-05', lastRun: '2024-03-12' }
                  ].map((report, index) => (
                    <TableRow key={index}>
                      <TableCell>{report.name}</TableCell>
                      <TableCell>
                        <Chip label={report.type} size="small" />
                      </TableCell>
                      <TableCell>{report.created}</TableCell>
                      <TableCell>{report.lastRun}</TableCell>
                      <TableCell>
                        <IconButton size="small">
                          <ViewIcon />
                        </IconButton>
                        <IconButton size="small">
                          <DownloadIcon />
                        </IconButton>
                        <IconButton size="small">
                          <EmailIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>

      {/* Scheduled Reports */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Scheduled Reports & Automation
            </Typography>
            <Alert severity="info" sx={{ mb: 2 }}>
              Set up automated reports to be generated and delivered on schedule
            </Alert>
            <List>
              {[
                { name: 'Daily Operations Summary', schedule: 'Daily at 8:00 AM', recipients: 'admin@hospital.com, ceo@hospital.com' },
                { name: 'Weekly Financial Report', schedule: 'Every Monday at 9:00 AM', recipients: 'finance@hospital.com' },
                { name: 'Monthly Performance Dashboard', schedule: '1st of every month', recipients: 'board@hospital.com' }
              ].map((scheduled, index) => (
                <ListItem key={index} divider>
                  <ListItemText
                    primary={scheduled.name}
                    secondary={`${scheduled.schedule} • Recipients: ${scheduled.recipients}`}
                  />
                  <FormControlLabel
                    control={<Switch defaultChecked />}
                    label="Active"
                  />
                </ListItem>
              ))}
            </List>
            <Button startIcon={<AddIcon />} variant="outlined" sx={{ mt: 2 }}>
              Schedule New Report
            </Button>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const tabs = [
    { label: 'Overview Dashboard', icon: <DashboardIcon /> },
    { label: 'Revenue Analytics', icon: <MoneyIcon /> },
    { label: 'Operational Metrics', icon: <AnalyticsIcon /> },
    { label: 'Custom Reports', icon: <TableChartIcon /> },
    { label: 'Predictive Analytics', icon: <TimelineIcon /> },
    { label: 'Benchmarking', icon: <TrendingUpIcon /> }
  ];

  return (
    <FeatureFlag feature="analytics_reporting">
      <SubscriptionGate requiredTier="enterprise">
        <Box sx={{ width: '100%' }}>
          <AppBar position="static" color="default" elevation={1}>
            <Toolbar>
              <AnalyticsIcon sx={{ mr: 2, color: 'primary.main' }} />
              <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                Comprehensive Analytics & Reporting System
              </Typography>
              <FormControlLabel
                control={
                  <Switch
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                    size="small"
                  />
                }
                label="Auto Refresh"
                sx={{ mr: 2 }}
              />
              <Button startIcon={<ExportIcon />} sx={{ mr: 1 }}>
                Export All
              </Button>
              <Button startIcon={<SettingsIcon />}>
                Settings
              </Button>
            </Toolbar>
          </AppBar>

          <Tabs
            value={activeTab}
            onChange={(e, newValue) => setActiveTab(newValue)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            {tabs.map((tab, index) => (
              <Tab
                key={index}
                icon={tab.icon}
                label={tab.label}
                iconPosition="start"
              />
            ))}
          </Tabs>

          <TabPanel value={activeTab} index={0}>
            {OverviewTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={1}>
            {RevenueAnalyticsTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={2}>
            {OperationalAnalyticsTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={3}>
            {CustomReportsTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={4}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Predictive Analytics & Forecasting
                    </Typography>
                    <Alert severity="info">
                      Advanced predictive analytics powered by machine learning will be implemented in PHASE 4.
                      This will include patient demand forecasting, resource optimization, and risk prediction models.
                    </Alert>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>

          <TabPanel value={activeTab} index={5}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Benchmarking & Industry Comparisons
                    </Typography>
                    <Alert severity="info">
                      Industry benchmarking and comparative analytics will be integrated to provide context
                      for hospital performance against regional and national standards.
                    </Alert>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>

          {loading && (
            <Box
              position="fixed"
              top={0}
              left={0}
              right={0}
              zIndex={9999}
            >
              <LinearProgress />
            </Box>
          )}
        </Box>
      </SubscriptionGate>
    </FeatureFlag>
  );
};

export default ComprehensiveAnalyticsPage;