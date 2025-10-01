import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Button,
  IconButton,
  Alert,
  LinearProgress,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Paper,
  Tab,
  Tabs
} from '@mui/material';
import {
  Psychology as AIIcon,
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
  LightbulbOutlined as InsightIcon,
  AutoAwesome as AutoAwesomeIcon,
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  Schedule as ScheduleIcon,
  MonetizationOn as RevenueIcon,
  People as PeopleIcon
} from '@mui/icons-material';
import { MainLayout } from '../../components/layout';

const AIInsightsPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState([
    {
      id: 1,
      type: 'Clinical Decision Support',
      title: 'High Risk Patient Alert',
      description: 'Patient John Doe (UHID: 12345) shows early signs of diabetes based on recent lab results. Recommend HbA1c test.',
      confidence: 92,
      priority: 'High',
      category: 'Clinical',
      timestamp: '2024-01-15 10:30 AM',
      actionRequired: true
    },
    {
      id: 2,
      type: 'Operational Efficiency',
      title: 'Appointment Scheduling Optimization',
      description: 'Tuesday mornings show 40% higher no-show rates. Consider implementing reminder calls 24 hours before appointments.',
      confidence: 87,
      priority: 'Medium',
      category: 'Operations',
      timestamp: '2024-01-15 09:15 AM',
      actionRequired: false
    },
    {
      id: 3,
      type: 'Revenue Optimization',
      title: 'Underutilized Service Opportunity',
      description: 'Physiotherapy services are 60% underbooked. Marketing campaign to existing orthopedic patients could increase revenue by ₹25,000/month.',
      confidence: 78,
      priority: 'Medium',
      category: 'Financial',
      timestamp: '2024-01-15 08:45 AM',
      actionRequired: false
    }
  ]);

  const [aiMetrics, setAiMetrics] = useState({
    totalInsights: 156,
    implementedSuggestions: 89,
    avgConfidence: 84,
    revenueImpact: 125000
  });

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const generateNewInsights = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 3000);
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 90) return 'success';
    if (confidence >= 75) return 'primary';
    if (confidence >= 60) return 'warning';
    return 'error';
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'error';
      case 'Medium': return 'warning';
      case 'Low': return 'info';
      default: return 'default';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Clinical': return <AIIcon />;
      case 'Operations': return <ScheduleIcon />;
      case 'Financial': return <RevenueIcon />;
      default: return <InsightIcon />;
    }
  };

  const StatCard = ({ title, value, icon, color = 'primary', subtitle }) => (
    <Card elevation={2}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="h6">
              {title}
            </Typography>
            <Typography variant="h4" component="h2" color={color}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="textSecondary" mt={1}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box sx={{ color: `${color}.main` }}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  const TabPanel = ({ children, value, index, ...other }) => (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`ai-tabpanel-${index}`}
      aria-labelledby={`ai-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );

  return (
    <MainLayout>
      <Box sx={{ flexGrow: 1, p: 3 }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              AI Insights & Recommendations
            </Typography>
            <Typography variant="body1" color="textSecondary">
              AI-powered insights to optimize clinical decisions and operations
            </Typography>
          </Box>
          <Box>
            <Button
              variant="contained"
              startIcon={<AutoAwesomeIcon />}
            onClick={generateNewInsights}
            disabled={loading}
            sx={{ mr: 1 }}
          >
            Generate Insights
          </Button>
          <IconButton>
            <DownloadIcon />
          </IconButton>
        </Box>
      </Box>

      {loading && (
        <Box mb={3}>
          <Alert severity="info">
            <Typography variant="body1">
              AI is analyzing your data to generate new insights...
            </Typography>
          </Alert>
          <LinearProgress sx={{ mt: 1 }} />
        </Box>
      )}

      {/* AI Metrics */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Insights"
            value={aiMetrics.totalInsights}
            icon={<InsightIcon fontSize="large" />}
            color="primary"
            subtitle="Generated this month"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Implemented"
            value={aiMetrics.implementedSuggestions}
            icon={<TrendingUpIcon fontSize="large" />}
            color="success"
            subtitle="Suggestions acted upon"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Avg Confidence"
            value={`${aiMetrics.avgConfidence}%`}
            icon={<AIIcon fontSize="large" />}
            color="secondary"
            subtitle="AI prediction accuracy"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Revenue Impact"
            value={`₹${(aiMetrics.revenueImpact / 1000).toFixed(0)}K`}
            icon={<RevenueIcon fontSize="large" />}
            color="warning"
            subtitle="From implemented insights"
          />
        </Grid>
      </Grid>

      {/* AI Insights Tabs */}
      <Paper elevation={1}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={handleTabChange} aria-label="ai insights tabs">
            <Tab label="Recent Insights" />
            <Tab label="Clinical Recommendations" />
            <Tab label="Operational Insights" />
            <Tab label="Financial Opportunities" />
            <Tab label="AI Models" />
          </Tabs>
        </Box>

        <TabPanel value={activeTab} index={0}>
          <Typography variant="h6" gutterBottom>
            Latest AI-Generated Insights
          </Typography>

          <List>
            {insights.map((insight, index) => (
              <React.Fragment key={insight.id}>
                <ListItem alignItems="flex-start">
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: getPriorityColor(insight.priority) + '.light' }}>
                      {getCategoryIcon(insight.category)}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                        <Typography variant="h6" component="span">
                          {insight.title}
                        </Typography>
                        <Box>
                          <Chip
                            label={`${insight.confidence}% confidence`}
                            size="small"
                            color={getConfidenceColor(insight.confidence)}
                            sx={{ mr: 1 }}
                          />
                          <Chip
                            label={insight.priority}
                            size="small"
                            color={getPriorityColor(insight.priority)}
                          />
                        </Box>
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography variant="body2" color="textPrimary" paragraph>
                          {insight.description}
                        </Typography>
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                          <Typography variant="caption" color="textSecondary">
                            {insight.type} • {insight.timestamp}
                          </Typography>
                          {insight.actionRequired && (
                            <Button size="small" variant="outlined" color="primary">
                              Take Action
                            </Button>
                          )}
                        </Box>
                      </Box>
                    }
                  />
                </ListItem>
                {index < insights.length - 1 && <Divider variant="inset" component="li" />}
              </React.Fragment>
            ))}
          </List>
        </TabPanel>

        <TabPanel value={activeTab} index={1}>
          <Alert severity="info" sx={{ mb: 3 }}>
            <Typography variant="body1">
              <strong>Clinical Decision Support</strong> - AI recommendations for patient care and treatment optimization
            </Typography>
          </Alert>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    High-Risk Patients
                  </Typography>
                  <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography color="textSecondary">AI-identified high-risk patients requiring immediate attention</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Treatment Recommendations
                  </Typography>
                  <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography color="textSecondary">AI-suggested treatment plans and medication adjustments</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={activeTab} index={2}>
          <Alert severity="info" sx={{ mb: 3 }}>
            <Typography variant="body1">
              <strong>Operational Insights</strong> - Optimize hospital operations and resource utilization
            </Typography>
          </Alert>

          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Operational Efficiency Opportunities
                  </Typography>
                  <Box sx={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography color="textSecondary">Staff scheduling, resource allocation, and workflow optimization suggestions</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={activeTab} index={3}>
          <Alert severity="info" sx={{ mb: 3 }}>
            <Typography variant="body1">
              <strong>Financial Opportunities</strong> - Revenue optimization and cost reduction insights
            </Typography>
          </Alert>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Revenue Opportunities
                  </Typography>
                  <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography color="textSecondary">Underutilized services and revenue enhancement opportunities</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Cost Optimization
                  </Typography>
                  <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography color="textSecondary">Cost reduction opportunities and efficiency improvements</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={activeTab} index={4}>
          <Alert severity="info" sx={{ mb: 3 }}>
            <Typography variant="body1">
              <strong>AI Models & Performance</strong> - Monitor AI model accuracy and performance metrics
            </Typography>
          </Alert>

          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    AI Model Performance Dashboard
                  </Typography>
                  <Box sx={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography color="textSecondary">AI model accuracy, training metrics, and performance tracking</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
      </Paper>
      </Box>
    </MainLayout>
  );
};

export default AIInsightsPage;