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
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Badge,
  Tooltip,
  AppBar,
  Toolbar,
  Slider,
  Rating,
  Avatar,
  Drawer
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Analytics as AnalyticsIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Assessment as AssessmentIcon,
  Dashboard as DashboardIcon,
  Speed as SpeedIcon,
  DataUsage as DataIcon,
  Timeline as TimelineIcon,
  PieChart as PieChartIcon,
  BarChart as BarChartIcon,
  ShowChart as LineChartIcon,
  TableChart as TableIcon,
  Psychology as AIIcon,
  AutoAwesome as PredictiveIcon,
  Compare as CompareIcon,
  Insights as InsightsIcon,
  TrendingFlat as ForecastIcon,
  Warning as AlertIcon,
  CheckCircle as SuccessIcon,
  Schedule as ScheduleIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  GetApp as ExportIcon,
  Share as ShareIcon,
  Print as PrintIcon,
  Notifications as NotificationIcon,
  Security as SecurityIcon,
  Storage as DatabaseIcon,
  Cloud as CloudIcon,
  Computer as SystemIcon,
  People as UsersIcon,
  LocalHospital as HospitalIcon,
  AttachMoney as RevenueIcon,
  EventNote as AppointmentIcon,
  MedicalServices as TreatmentIcon,
  Inventory as InventoryIcon,
  BusinessCenter as BusinessIcon,
  AccountBalance as FinanceIcon,
  Group as PatientIcon,
  Star as StarIcon
} from '@mui/icons-material';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';

const AdvancedAnalyticsPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [timeRange, setTimeRange] = useState('lastMonth');
  const [refreshing, setRefreshing] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState(null);

  // Mock comprehensive analytics data
  const mockKPIs = {
    patientGrowth: {
      current: 1547,
      previous: 1382,
      growth: 11.9,
      trend: 'up',
      forecast: 1678
    },
    revenueGrowth: {
      current: 284560,
      previous: 251230,
      growth: 13.3,
      trend: 'up',
      forecast: 310450
    },
    operationalEfficiency: {
      current: 87.2,
      previous: 83.1,
      growth: 4.9,
      trend: 'up',
      target: 90
    },
    patientSatisfaction: {
      current: 4.7,
      previous: 4.5,
      growth: 4.4,
      trend: 'up',
      target: 4.8
    },
    costPerPatient: {
      current: 142,
      previous: 156,
      growth: -9.0,
      trend: 'down',
      target: 135
    },
    bedUtilization: {
      current: 78.3,
      previous: 75.8,
      growth: 3.3,
      trend: 'up',
      optimal: 85
    }
  };

  const mockPredictiveAnalytics = {
    patientDemandForecast: [
      { period: 'Next Week', predicted: 95, confidence: 92, actual: null },
      { period: 'Next Month', predicted: 412, confidence: 87, actual: null },
      { period: 'Next Quarter', predicted: 1245, confidence: 78, actual: null }
    ],
    revenueForecast: [
      { period: 'Q2 2024', predicted: 310450, confidence: 89, variance: 15230 },
      { period: 'Q3 2024', predicted: 345670, confidence: 82, variance: 18940 },
      { period: 'Q4 2024', predicted: 378920, confidence: 76, variance: 22110 }
    ],
    resourceOptimization: {
      staffing: {
        current: 45,
        optimal: 42,
        efficiency: 93.3,
        recommendation: 'Reduce by 3 staff members during off-peak hours'
      },
      equipment: {
        utilization: 68.7,
        optimal: 75,
        efficiency: 91.6,
        recommendation: 'Increase utilization of MRI equipment during evening hours'
      },
      beds: {
        occupancy: 78.3,
        optimal: 85,
        efficiency: 92.1,
        recommendation: 'Implement dynamic bed allocation system'
      }
    }
  };

  const mockBusinessIntelligence = {
    marketAnalysis: {
      marketShare: 23.4,
      competitors: [
        { name: 'City Medical Center', share: 28.1, trend: 'down' },
        { name: 'Regional Hospital', share: 19.7, trend: 'up' },
        { name: 'Healthcare Plus', share: 15.2, trend: 'stable' },
        { name: 'Others', share: 13.6, trend: 'stable' }
      ],
      growthOpportunities: [
        'Expand pediatric services',
        'Add specialized cardiac unit',
        'Implement telemedicine programs'
      ]
    },
    patientSegmentation: [
      { segment: 'Chronic Care', percentage: 35, revenue: 145230, growth: 8.2 },
      { segment: 'Emergency Care', percentage: 25, revenue: 89450, growth: 12.1 },
      { segment: 'Preventive Care', percentage: 20, revenue: 67890, growth: 15.3 },
      { segment: 'Surgical Procedures', percentage: 12, revenue: 156780, growth: 6.7 },
      { segment: 'Diagnostic Services', percentage: 8, revenue: 34560, growth: 9.8 }
    ],
    profitabilityAnalysis: [
      { department: 'Cardiology', revenue: 78900, costs: 45600, margin: 42.2 },
      { department: 'Orthopedics', revenue: 65400, costs: 38900, margin: 40.5 },
      { department: 'Emergency', revenue: 89450, costs: 56700, margin: 36.6 },
      { department: 'Pediatrics', revenue: 45600, costs: 29800, margin: 34.6 },
      { department: 'General Medicine', revenue: 123400, costs: 82100, margin: 33.5 }
    ]
  };

  const mockAlerts = [
    {
      id: 'ALERT001',
      type: 'performance',
      severity: 'high',
      title: 'Patient Wait Time Exceeded',
      description: 'Average wait time in Emergency Department exceeded 30 minutes threshold',
      value: '35 minutes',
      threshold: '30 minutes',
      trend: 'increasing',
      timestamp: '2024-03-15 14:30'
    },
    {
      id: 'ALERT002',
      type: 'financial',
      severity: 'medium',
      title: 'Revenue Target Behind',
      description: 'Monthly revenue is 8% behind target with 10 days remaining',
      value: '$261,450',
      threshold: '$284,000',
      trend: 'stable',
      timestamp: '2024-03-15 09:15'
    },
    {
      id: 'ALERT003',
      type: 'operational',
      severity: 'low',
      title: 'Bed Occupancy Optimal',
      description: 'ICU bed occupancy reached optimal level of 85%',
      value: '85%',
      threshold: '85%',
      trend: 'stable',
      timestamp: '2024-03-15 08:45'
    }
  ];

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  const MetricCard = ({ title, current, previous, growth, trend, target, unit = '', icon }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Box>
            <Typography color="text.secondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4" component="div">
              {unit === '$' ? `$${current.toLocaleString()}` :
               unit === '%' ? `${current}%` :
               unit === '/5' ? `${current}/5` : current.toLocaleString()}
              {unit && unit !== '$' && unit !== '%' && unit !== '/5' && ` ${unit}`}
            </Typography>
          </Box>
          <Avatar sx={{ bgcolor: 'primary.main' }}>
            {icon}
          </Avatar>
        </Box>

        <Box display="flex" alignItems="center" mb={1}>
          {trend === 'up' ? (
            <TrendingUpIcon color="success" fontSize="small" />
          ) : (
            <TrendingDownIcon color="error" fontSize="small" />
          )}
          <Typography
            variant="body2"
            color={trend === 'up' ? 'success.main' : 'error.main'}
            sx={{ ml: 0.5, mr: 1 }}
          >
            {Math.abs(growth)}%
          </Typography>
          <Typography variant="body2" color="text.secondary">
            vs previous period
          </Typography>
        </Box>

        {target && (
          <Box>
            <Typography variant="caption" color="text.secondary">
              Target: {unit === '$' ? `$${target.toLocaleString()}` :
                      unit === '%' ? `${target}%` :
                      unit === '/5' ? `${target}/5` : target.toLocaleString()}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={(current / target) * 100}
              sx={{ mt: 0.5 }}
              color={current >= target ? 'success' : 'primary'}
            />
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const ExecutiveDashboardTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h5">Executive Dashboard</Typography>
          <Box>
            <FormControl size="small" sx={{ mr: 2, minWidth: 120 }}>
              <InputLabel>Time Range</InputLabel>
              <Select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
              >
                <MenuItem value="lastWeek">Last Week</MenuItem>
                <MenuItem value="lastMonth">Last Month</MenuItem>
                <MenuItem value="lastQuarter">Last Quarter</MenuItem>
                <MenuItem value="lastYear">Last Year</MenuItem>
              </Select>
            </FormControl>
            <Button
              startIcon={<RefreshIcon />}
              variant="outlined"
              onClick={() => setRefreshing(true)}
            >
              Refresh
            </Button>
          </Box>
        </Box>
      </Grid>

      {/* Executive KPIs */}
      <Grid item xs={12} sm={6} md={4}>
        <MetricCard
          title="Patient Growth"
          current={mockKPIs.patientGrowth.current}
          previous={mockKPIs.patientGrowth.previous}
          growth={mockKPIs.patientGrowth.growth}
          trend={mockKPIs.patientGrowth.trend}
          target={mockKPIs.patientGrowth.forecast}
          icon={<PatientIcon />}
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4}>
        <MetricCard
          title="Revenue Growth"
          current={mockKPIs.revenueGrowth.current}
          previous={mockKPIs.revenueGrowth.previous}
          growth={mockKPIs.revenueGrowth.growth}
          trend={mockKPIs.revenueGrowth.trend}
          target={mockKPIs.revenueGrowth.forecast}
          unit="$"
          icon={<RevenueIcon />}
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4}>
        <MetricCard
          title="Operational Efficiency"
          current={mockKPIs.operationalEfficiency.current}
          previous={mockKPIs.operationalEfficiency.previous}
          growth={mockKPIs.operationalEfficiency.growth}
          trend={mockKPIs.operationalEfficiency.trend}
          target={mockKPIs.operationalEfficiency.target}
          unit="%"
          icon={<SpeedIcon />}
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4}>
        <MetricCard
          title="Patient Satisfaction"
          current={mockKPIs.patientSatisfaction.current}
          previous={mockKPIs.patientSatisfaction.previous}
          growth={mockKPIs.patientSatisfaction.growth}
          trend={mockKPIs.patientSatisfaction.trend}
          target={mockKPIs.patientSatisfaction.target}
          unit="/5"
          icon={<StarIcon />}
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4}>
        <MetricCard
          title="Cost per Patient"
          current={mockKPIs.costPerPatient.current}
          previous={mockKPIs.costPerPatient.previous}
          growth={mockKPIs.costPerPatient.growth}
          trend={mockKPIs.costPerPatient.trend}
          target={mockKPIs.costPerPatient.target}
          unit="$"
          icon={<FinanceIcon />}
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4}>
        <MetricCard
          title="Bed Utilization"
          current={mockKPIs.bedUtilization.current}
          previous={mockKPIs.bedUtilization.previous}
          growth={mockKPIs.bedUtilization.growth}
          trend={mockKPIs.bedUtilization.trend}
          target={mockKPIs.bedUtilization.optimal}
          unit="%"
          icon={<HospitalIcon />}
        />
      </Grid>

      {/* Strategic Insights */}
      <Grid item xs={12} md={8}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Strategic Business Insights
            </Typography>
            <List>
              <ListItem>
                <ListItemIcon>
                  <InsightsIcon color="success" />
                </ListItemIcon>
                <ListItemText
                  primary="Patient Volume Growth Accelerating"
                  secondary="12% month-over-month growth indicates strong market demand. Consider expanding capacity."
                />
                <Chip label="Opportunity" color="success" size="small" />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <TrendingUpIcon color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary="Revenue Per Patient Increasing"
                  secondary="Average revenue per patient up 8.3% due to enhanced service offerings."
                />
                <Chip label="Positive Trend" color="primary" size="small" />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <AlertIcon color="warning" />
                </ListItemIcon>
                <ListItemText
                  primary="Operational Bottlenecks Identified"
                  secondary="Emergency department wait times exceeded target. Staffing optimization recommended."
                />
                <Chip label="Action Required" color="warning" size="small" />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <PredictiveIcon color="info" />
                </ListItemIcon>
                <ListItemText
                  primary="AI Predictions Highly Accurate"
                  secondary="Machine learning models achieving 94% accuracy in patient demand forecasting."
                />
                <Chip label="AI Insight" color="info" size="small" />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Alerts Summary */}
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Active Alerts
            </Typography>
            <List>
              {mockAlerts.slice(0, 3).map((alert) => (
                <ListItem key={alert.id} button onClick={() => setAlertsOpen(true)}>
                  <ListItemIcon>
                    <Badge
                      badgeContent="!"
                      color={alert.severity === 'high' ? 'error' : alert.severity === 'medium' ? 'warning' : 'info'}
                    >
                      <AlertIcon
                        color={alert.severity === 'high' ? 'error' : alert.severity === 'medium' ? 'warning' : 'info'}
                      />
                    </Badge>
                  </ListItemIcon>
                  <ListItemText
                    primary={alert.title}
                    secondary={alert.description}
                    primaryTypographyProps={{ variant: 'body2' }}
                    secondaryTypographyProps={{ variant: 'caption' }}
                  />
                </ListItem>
              ))}
            </List>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => setAlertsOpen(true)}
              sx={{ mt: 1 }}
            >
              View All Alerts
            </Button>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const PredictiveAnalyticsTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>
          Predictive Analytics & AI Forecasting
        </Typography>
      </Grid>

      {/* Demand Forecasting */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Patient Demand Forecasting
            </Typography>
            <List>
              {mockPredictiveAnalytics.patientDemandForecast.map((forecast, index) => (
                <ListItem key={index}>
                  <ListItemText
                    primary={forecast.period}
                    secondary={`Predicted: ${forecast.predicted} patients`}
                  />
                  <Box textAlign="right">
                    <Typography variant="body2" color="primary">
                      {forecast.confidence}% confidence
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={forecast.confidence}
                      sx={{ width: 60, mt: 0.5 }}
                    />
                  </Box>
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Revenue Forecasting */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Revenue Forecasting
            </Typography>
            <List>
              {mockPredictiveAnalytics.revenueForecast.map((forecast, index) => (
                <ListItem key={index}>
                  <ListItemText
                    primary={forecast.period}
                    secondary={`$${forecast.predicted.toLocaleString()} ± $${forecast.variance.toLocaleString()}`}
                  />
                  <Box textAlign="right">
                    <Typography variant="body2" color="primary">
                      {forecast.confidence}% confidence
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={forecast.confidence}
                      sx={{ width: 60, mt: 0.5 }}
                    />
                  </Box>
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Resource Optimization */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              AI-Powered Resource Optimization
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                  <UsersIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>Staffing</Typography>
                  <Typography variant="h4" color="primary">
                    {mockPredictiveAnalytics.resourceOptimization.staffing.efficiency}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Efficiency Score
                  </Typography>
                  <Alert severity="info" sx={{ mt: 2 }}>
                    {mockPredictiveAnalytics.resourceOptimization.staffing.recommendation}
                  </Alert>
                </Paper>
              </Grid>
              <Grid item xs={12} md={4}>
                <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                  <SystemIcon sx={{ fontSize: 48, color: 'success.main', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>Equipment</Typography>
                  <Typography variant="h4" color="success.main">
                    {mockPredictiveAnalytics.resourceOptimization.equipment.efficiency}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Efficiency Score
                  </Typography>
                  <Alert severity="success" sx={{ mt: 2 }}>
                    {mockPredictiveAnalytics.resourceOptimization.equipment.recommendation}
                  </Alert>
                </Paper>
              </Grid>
              <Grid item xs={12} md={4}>
                <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                  <HospitalIcon sx={{ fontSize: 48, color: 'warning.main', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>Bed Management</Typography>
                  <Typography variant="h4" color="warning.main">
                    {mockPredictiveAnalytics.resourceOptimization.beds.efficiency}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Efficiency Score
                  </Typography>
                  <Alert severity="warning" sx={{ mt: 2 }}>
                    {mockPredictiveAnalytics.resourceOptimization.beds.recommendation}
                  </Alert>
                </Paper>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      {/* Predictive Model Performance */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Predictive Model Performance
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Model Type</TableCell>
                    <TableCell>Accuracy</TableCell>
                    <TableCell>Confidence Interval</TableCell>
                    <TableCell>Last Updated</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[
                    { type: 'Patient Demand', accuracy: 94.2, confidence: '±3.2%', updated: '2024-03-15', status: 'Active' },
                    { type: 'Revenue Forecast', accuracy: 89.7, confidence: '±5.8%', updated: '2024-03-14', status: 'Active' },
                    { type: 'Resource Utilization', accuracy: 91.5, confidence: '±4.1%', updated: '2024-03-15', status: 'Active' },
                    { type: 'Patient Risk Assessment', accuracy: 87.3, confidence: '±6.2%', updated: '2024-03-13', status: 'Training' }
                  ].map((model, index) => (
                    <TableRow key={index}>
                      <TableCell>{model.type}</TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <Typography>{model.accuracy}%</Typography>
                          <LinearProgress
                            variant="determinate"
                            value={model.accuracy}
                            sx={{ width: 60, ml: 2 }}
                          />
                        </Box>
                      </TableCell>
                      <TableCell>{model.confidence}</TableCell>
                      <TableCell>{model.updated}</TableCell>
                      <TableCell>
                        <Chip
                          label={model.status}
                          size="small"
                          color={model.status === 'Active' ? 'success' : 'warning'}
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small">
                          <SettingsIcon />
                        </IconButton>
                        <IconButton size="small">
                          <RefreshIcon />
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
    </Grid>
  );

  const BusinessIntelligenceTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>
          Business Intelligence & Market Analysis
        </Typography>
      </Grid>

      {/* Market Share Analysis */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Market Share Analysis
            </Typography>
            <Box textAlign="center" mb={3}>
              <Typography variant="h3" color="primary">
                {mockBusinessIntelligence.marketAnalysis.marketShare}%
              </Typography>
              <Typography color="text.secondary">
                Current Market Share
              </Typography>
            </Box>
            <List>
              {mockBusinessIntelligence.marketAnalysis.competitors.map((competitor, index) => (
                <ListItem key={index}>
                  <ListItemText
                    primary={competitor.name}
                    secondary={`${competitor.share}% market share`}
                  />
                  <Box display="flex" alignItems="center">
                    {competitor.trend === 'up' && <TrendingUpIcon color="error" fontSize="small" />}
                    {competitor.trend === 'down' && <TrendingDownIcon color="success" fontSize="small" />}
                    {competitor.trend === 'stable' && <TrendingFlat color="primary" fontSize="small" />}
                    <Typography variant="caption" sx={{ ml: 0.5 }}>
                      {competitor.trend}
                    </Typography>
                  </Box>
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Growth Opportunities */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Strategic Growth Opportunities
            </Typography>
            <List>
              {mockBusinessIntelligence.marketAnalysis.growthOpportunities.map((opportunity, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <TrendingUpIcon color="success" />
                  </ListItemIcon>
                  <ListItemText primary={opportunity} />
                  <Button size="small" variant="outlined">
                    Analyze
                  </Button>
                </ListItem>
              ))}
            </List>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" gutterBottom>
              Market Expansion Potential
            </Typography>
            <Box display="flex" alignItems="center" mb={1}>
              <Typography variant="body2" sx={{ minWidth: 120 }}>
                Pediatric Services
              </Typography>
              <LinearProgress variant="determinate" value={85} sx={{ flexGrow: 1, mr: 2 }} />
              <Typography variant="body2">85%</Typography>
            </Box>
            <Box display="flex" alignItems="center" mb={1}>
              <Typography variant="body2" sx={{ minWidth: 120 }}>
                Cardiac Unit
              </Typography>
              <LinearProgress variant="determinate" value={72} sx={{ flexGrow: 1, mr: 2 }} />
              <Typography variant="body2">72%</Typography>
            </Box>
            <Box display="flex" alignItems="center">
              <Typography variant="body2" sx={{ minWidth: 120 }}>
                Telemedicine
              </Typography>
              <LinearProgress variant="determinate" value={91} sx={{ flexGrow: 1, mr: 2 }} />
              <Typography variant="body2">91%</Typography>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Patient Segmentation */}
      <Grid item xs={12} md={8}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Patient Segmentation Analysis
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Segment</TableCell>
                    <TableCell align="right">Percentage</TableCell>
                    <TableCell align="right">Revenue</TableCell>
                    <TableCell align="right">Growth Rate</TableCell>
                    <TableCell align="right">Profitability</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mockBusinessIntelligence.patientSegmentation.map((segment) => (
                    <TableRow key={segment.segment}>
                      <TableCell>{segment.segment}</TableCell>
                      <TableCell align="right">{segment.percentage}%</TableCell>
                      <TableCell align="right">${segment.revenue.toLocaleString()}</TableCell>
                      <TableCell align="right">
                        <Box display="flex" alignItems="center" justifyContent="flex-end">
                          <TrendingUpIcon color="success" fontSize="small" sx={{ mr: 0.5 }} />
                          {segment.growth}%
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <LinearProgress
                          variant="determinate"
                          value={(segment.revenue / 200000) * 100}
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

      {/* Department Profitability */}
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Department Profitability
            </Typography>
            <List>
              {mockBusinessIntelligence.profitabilityAnalysis.map((dept, index) => (
                <ListItem key={index}>
                  <ListItemText
                    primary={dept.department}
                    secondary={`${dept.margin}% margin`}
                  />
                  <Box textAlign="right">
                    <Typography variant="body2">
                      ${dept.revenue.toLocaleString()}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={dept.margin}
                      sx={{ width: 50, mt: 0.5 }}
                      color={dept.margin > 40 ? 'success' : dept.margin > 35 ? 'warning' : 'error'}
                    />
                  </Box>
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const PerformanceOptimizationTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>
          Performance Optimization & System Intelligence
        </Typography>
      </Grid>

      {/* System Performance Metrics */}
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <DatabaseIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
            <Typography variant="h4" color="primary">
              99.7%
            </Typography>
            <Typography color="text.secondary">
              Database Uptime
            </Typography>
            <LinearProgress
              variant="determinate"
              value={99.7}
              sx={{ mt: 1 }}
              color="success"
            />
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <CloudIcon sx={{ fontSize: 48, color: 'info.main', mb: 2 }} />
            <Typography variant="h4" color="info.main">
              1.2s
            </Typography>
            <Typography color="text.secondary">
              Avg Response Time
            </Typography>
            <LinearProgress
              variant="determinate"
              value={80}
              sx={{ mt: 1 }}
              color="success"
            />
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <SecurityIcon sx={{ fontSize: 48, color: 'success.main', mb: 2 }} />
            <Typography variant="h4" color="success.main">
              100%
            </Typography>
            <Typography color="text.secondary">
              Security Score
            </Typography>
            <LinearProgress
              variant="determinate"
              value={100}
              sx={{ mt: 1 }}
              color="success"
            />
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <UsersIcon sx={{ fontSize: 48, color: 'warning.main', mb: 2 }} />
            <Typography variant="h4" color="warning.main">
              1,247
            </Typography>
            <Typography color="text.secondary">
              Active Users
            </Typography>
            <LinearProgress
              variant="determinate"
              value={85}
              sx={{ mt: 1 }}
              color="warning"
            />
          </CardContent>
        </Card>
      </Grid>

      {/* Performance Recommendations */}
      <Grid item xs={12} md={8}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              AI-Generated Performance Recommendations
            </Typography>
            <List>
              <ListItem>
                <ListItemIcon>
                  <AIIcon color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary="Database Query Optimization"
                  secondary="Identified 15 slow queries that can be optimized to improve response time by 25%"
                />
                <Box>
                  <Chip label="High Impact" color="error" size="small" sx={{ mr: 1 }} />
                  <Button size="small" variant="outlined">
                    Implement
                  </Button>
                </Box>
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <SpeedIcon color="success" />
                </ListItemIcon>
                <ListItemText
                  primary="Cache Implementation"
                  secondary="Adding Redis cache for frequently accessed patient data will reduce load times"
                />
                <Box>
                  <Chip label="Medium Impact" color="warning" size="small" sx={{ mr: 1 }} />
                  <Button size="small" variant="outlined">
                    Schedule
                  </Button>
                </Box>
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <CloudIcon color="info" />
                </ListItemIcon>
                <ListItemText
                  primary="Auto-scaling Configuration"
                  secondary="Configure automatic scaling during peak hours to maintain performance"
                />
                <Box>
                  <Chip label="Low Impact" color="success" size="small" sx={{ mr: 1 }} />
                  <Button size="small" variant="outlined">
                    Plan
                  </Button>
                </Box>
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* System Health */}
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              System Health Score
            </Typography>
            <Box textAlign="center" mb={3}>
              <Box position="relative" display="inline-flex">
                <CircularProgress
                  variant="determinate"
                  value={92}
                  size={120}
                  thickness={6}
                  color="success"
                />
                <Box
                  position="absolute"
                  top={0}
                  left={0}
                  bottom={0}
                  right={0}
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Typography variant="h4" color="success.main">
                    92%
                  </Typography>
                </Box>
              </Box>
              <Typography color="text.secondary" sx={{ mt: 2 }}>
                Overall System Health
              </Typography>
            </Box>
            <List dense>
              <ListItem>
                <ListItemText primary="Server Performance" />
                <Chip label="Excellent" color="success" size="small" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Database Health" />
                <Chip label="Good" color="success" size="small" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Network Latency" />
                <Chip label="Fair" color="warning" size="small" />
              </ListItem>
              <ListItem>
                <ListItemText primary="Security Status" />
                <Chip label="Excellent" color="success" size="small" />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Performance Trends */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Performance Trends & Optimization History
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Optimization</TableCell>
                    <TableCell>Implementation Date</TableCell>
                    <TableCell>Performance Gain</TableCell>
                    <TableCell>Cost Savings</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Next Review</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[
                    { optimization: 'Database Indexing', date: '2024-03-10', gain: '+32%', savings: '$2,400', status: 'Complete', review: '2024-06-10' },
                    { optimization: 'API Caching', date: '2024-03-05', gain: '+18%', savings: '$1,200', status: 'Complete', review: '2024-05-05' },
                    { optimization: 'Image Compression', date: '2024-02-28', gain: '+25%', savings: '$800', status: 'Complete', review: '2024-04-28' },
                    { optimization: 'Load Balancing', date: '2024-03-15', gain: '+15%', savings: '$1,800', status: 'In Progress', review: '2024-04-15' }
                  ].map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.optimization}</TableCell>
                      <TableCell>{item.date}</TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <TrendingUpIcon color="success" fontSize="small" sx={{ mr: 0.5 }} />
                          {item.gain}
                        </Box>
                      </TableCell>
                      <TableCell>{item.savings}</TableCell>
                      <TableCell>
                        <Chip
                          label={item.status}
                          size="small"
                          color={item.status === 'Complete' ? 'success' : 'warning'}
                        />
                      </TableCell>
                      <TableCell>{item.review}</TableCell>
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

  const tabs = [
    { label: 'Executive Dashboard', icon: <DashboardIcon /> },
    { label: 'Predictive Analytics', icon: <PredictiveIcon /> },
    { label: 'Business Intelligence', icon: <BusinessIcon /> },
    { label: 'Performance Optimization', icon: <SpeedIcon /> },
    { label: 'Real-time Monitoring', icon: <TimelineIcon /> },
    { label: 'Custom Analytics', icon: <AssessmentIcon /> }
  ];

  return (
    <FeatureFlag feature="advanced_analytics">
      <SubscriptionGate requiredTier="enterprise">
        <Box sx={{ width: '100%' }}>
          <AppBar position="static" color="default" elevation={1}>
            <Toolbar>
              <AnalyticsIcon sx={{ mr: 2, color: 'primary.main' }} />
              <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                Advanced Analytics & Business Intelligence
              </Typography>
              <Badge badgeContent={mockAlerts.length} color="error">
                <IconButton onClick={() => setAlertsOpen(true)}>
                  <NotificationIcon />
                </IconButton>
              </Badge>
              <Button startIcon={<ExportIcon />} sx={{ mr: 1, ml: 2 }}>
                Export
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
            {ExecutiveDashboardTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={1}>
            {PredictiveAnalyticsTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={2}>
            {BusinessIntelligenceTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={3}>
            {PerformanceOptimizationTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={4}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Real-time System Monitoring
                    </Typography>
                    <Alert severity="info">
                      Real-time monitoring dashboard with live data streams, system alerts,
                      and performance metrics will provide continuous oversight of all
                      hospital operations and system performance.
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
                      Custom Analytics Builder
                    </Typography>
                    <Alert severity="info">
                      Drag-and-drop analytics builder allowing users to create custom
                      dashboards, reports, and visualizations tailored to specific
                      departmental needs and KPIs.
                    </Alert>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>

          {/* Alerts Dialog */}
          <Dialog open={alertsOpen} onClose={() => setAlertsOpen(false)} maxWidth="md" fullWidth>
            <DialogTitle>System Alerts & Notifications</DialogTitle>
            <DialogContent>
              <List>
                {mockAlerts.map((alert) => (
                  <ListItem key={alert.id}>
                    <ListItemIcon>
                      <Badge
                        badgeContent="!"
                        color={alert.severity === 'high' ? 'error' : alert.severity === 'medium' ? 'warning' : 'info'}
                      >
                        <AlertIcon
                          color={alert.severity === 'high' ? 'error' : alert.severity === 'medium' ? 'warning' : 'info'}
                        />
                      </Badge>
                    </ListItemIcon>
                    <ListItemText
                      primary={alert.title}
                      secondary={
                        <Box>
                          <Typography variant="body2">{alert.description}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {alert.timestamp}
                          </Typography>
                        </Box>
                      }
                    />
                    <Button
                      size="small"
                      color={alert.severity === 'high' ? 'error' : alert.severity === 'medium' ? 'warning' : 'info'}
                    >
                      Acknowledge
                    </Button>
                  </ListItem>
                ))}
              </List>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setAlertsOpen(false)}>Close</Button>
            </DialogActions>
          </Dialog>

          {refreshing && (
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

export default AdvancedAnalyticsPage;