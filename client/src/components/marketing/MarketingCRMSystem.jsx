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
  Badge,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  ButtonGroup,
  Autocomplete
} from '@mui/material';
import {
  Campaign,
  Email,
  Sms,
  Phone,
  People,
  TrendingUp,
  Analytics,
  PersonAdd,
  Schedule,
  Assignment,
  Star,
  Favorite,
  Share,
  Send,
  Visibility,
  ClickAwayListener,
  Event,
  AttachMoney,
  LocalOffer,
  Loyalty,
  Psychology,
  HealthAndSafety,
  MedicalServices,
  Notifications,
  CampaignOutlined,
  GroupAdd,
  PersonSearch,
  FilterList,
  Download,
  Upload,
  Refresh,
  MoreVert,
  Edit,
  Delete,
  Archive,
  Unarchive,
  BookmarkBorder,
  Bookmark,
  Comment,
  ThumbUp,
  WhatsApp,
  Facebook,
  Instagram,
  Twitter,
  LinkedIn,
  YouTube,
  CalendarToday,
  Timeline,
  TrendingDown,
  CompareArrows,
  AutoGraph,
  Assessment,
  Description,
  PictureAsPdf,
  GetApp
} from '@mui/icons-material';

const MarketingCRMSystem = ({
  organizationId = 'ORG001',
  enableAutomation = true,
  enableSocialMedia = true,
  enableAnalytics = true,
  compactView = false
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [campaigns, setCampaigns] = useState([]);
  const [leads, setLeads] = useState([]);
  const [patients, setPatients] = useState([]);
  const [automationRules, setAutomationRules] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [socialMedia, setSocialMedia] = useState({});
  const [loyaltyProgram, setLoyaltyProgram] = useState({});
  const [campaignDialog, setCampaignDialog] = useState(false);
  const [leadDialog, setLeadDialog] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    name: '',
    type: 'email',
    target: 'all',
    message: '',
    schedule: '',
    budget: 0
  });
  const [selectedLead, setSelectedLead] = useState(null);

  useEffect(() => {
    fetchMarketingData();
  }, [organizationId]);

  const fetchMarketingData = async () => {
    try {
      const endpoints = [
        `/api/marketing/campaigns/${organizationId}`,
        `/api/crm/leads/${organizationId}`,
        '/api/marketing/sample-data'
      ];

      for (const endpoint of endpoints) {
        try {
          const response = await fetch(endpoint);
          if (response.ok) {
            const data = await response.json();
            setCampaigns(data.campaigns || generateSampleCampaigns());
            setLeads(data.leads || generateSampleLeads());
            setPatients(data.patients || generateSamplePatients());
            setAutomationRules(data.automation || generateAutomationRules());
            setAnalytics(data.analytics || generateAnalytics());
            setSocialMedia(data.socialMedia || generateSocialMediaData());
            setLoyaltyProgram(data.loyalty || generateLoyaltyProgram());
            return;
          }
        } catch (error) {
          console.warn(`Endpoint ${endpoint} failed:`, error);
        }
      }

      setCampaigns(generateSampleCampaigns());
      setLeads(generateSampleLeads());
      setPatients(generateSamplePatients());
      setAutomationRules(generateAutomationRules());
      setAnalytics(generateAnalytics());
      setSocialMedia(generateSocialMediaData());
      setLoyaltyProgram(generateLoyaltyProgram());
    } catch (error) {
      console.error('Error fetching marketing data:', error);
    }
  };

  const generateSampleCampaigns = () => [
    {
      id: 'CAM001',
      name: 'Annual Health Checkup Reminder',
      type: 'email',
      status: 'active',
      targetAudience: 'Patients 40+',
      sent: 2847,
      opened: 1923,
      clicked: 456,
      converted: 89,
      budget: 5000,
      roi: 340,
      startDate: '2024-01-10',
      endDate: '2024-01-31'
    },
    {
      id: 'CAM002',
      name: 'New Patient Welcome Series',
      type: 'automation',
      status: 'active',
      targetAudience: 'New Patients',
      sent: 567,
      opened: 489,
      clicked: 234,
      converted: 156,
      budget: 2000,
      roi: 780,
      startDate: '2024-01-01',
      endDate: 'ongoing'
    },
    {
      id: 'CAM003',
      name: 'Vaccination Drive Awareness',
      type: 'sms',
      status: 'completed',
      targetAudience: 'All Patients',
      sent: 8934,
      opened: 8567,
      clicked: 1234,
      converted: 567,
      budget: 3500,
      roi: 210,
      startDate: '2023-12-15',
      endDate: '2024-01-05'
    }
  ];

  const generateSampleLeads = () => [
    {
      id: 'LEAD001',
      name: 'Sarah Johnson',
      email: 'sarah.j@example.com',
      phone: '+1-555-0123',
      source: 'Website',
      status: 'qualified',
      score: 85,
      interest: 'Cardiology Consultation',
      lastContact: '2024-01-15',
      assignedTo: 'Dr. Wilson',
      notes: 'Referred by family member, interested in preventive care'
    },
    {
      id: 'LEAD002',
      name: 'Michael Chen',
      email: 'm.chen@example.com',
      phone: '+1-555-0124',
      source: 'Social Media',
      status: 'new',
      score: 65,
      interest: 'General Consultation',
      lastContact: '2024-01-14',
      assignedTo: 'Dr. Adams',
      notes: 'Inquired about telemedicine services'
    },
    {
      id: 'LEAD003',
      name: 'Emily Rodriguez',
      email: 'emily.r@example.com',
      phone: '+1-555-0125',
      source: 'Referral',
      status: 'contacted',
      score: 92,
      interest: 'Specialist Consultation',
      lastContact: '2024-01-13',
      assignedTo: 'Dr. Brown',
      notes: 'Urgent case, requires immediate attention'
    }
  ];

  const generateSamplePatients = () => [
    {
      id: 'PAT001',
      name: 'John Smith',
      email: 'john.smith@example.com',
      phone: '+1-555-0101',
      segment: 'VIP',
      lifetimeValue: 15000,
      lastVisit: '2024-01-10',
      loyaltyPoints: 2450,
      satisfaction: 5,
      referrals: 3
    },
    {
      id: 'PAT002',
      name: 'Maria Garcia',
      email: 'maria.g@example.com',
      phone: '+1-555-0102',
      segment: 'Regular',
      lifetimeValue: 8500,
      lastVisit: '2024-01-08',
      loyaltyPoints: 1200,
      satisfaction: 4,
      referrals: 1
    }
  ];

  const generateAutomationRules = () => [
    {
      id: 'AUTO001',
      name: 'New Patient Welcome',
      trigger: 'Patient Registration',
      action: 'Send Welcome Email Series',
      status: 'active',
      frequency: 'immediate',
      successRate: 94.2
    },
    {
      id: 'AUTO002',
      name: 'Appointment Reminder',
      trigger: '24 hours before appointment',
      action: 'Send SMS Reminder',
      status: 'active',
      frequency: 'daily',
      successRate: 87.5
    },
    {
      id: 'AUTO003',
      name: 'Follow-up Care',
      trigger: '7 days after visit',
      action: 'Send Follow-up Survey',
      status: 'active',
      frequency: 'weekly',
      successRate: 76.8
    }
  ];

  const generateAnalytics = () => ({
    overview: {
      totalLeads: 1247,
      convertedLeads: 423,
      conversionRate: 33.9,
      averageDealSize: 2450,
      customerLifetimeValue: 12500,
      campaignROI: 340
    },
    engagement: {
      emailOpenRate: 34.2,
      emailClickRate: 5.8,
      smsResponseRate: 12.4,
      socialMediaFollowers: 8945,
      websiteVisitors: 12456,
      appointmentBookings: 567
    },
    retention: {
      patientRetentionRate: 87.3,
      averageVisitsPerYear: 3.2,
      referralRate: 15.6,
      loyaltyProgramParticipation: 68.4,
      satisfactionScore: 4.7,
      churnRate: 12.7
    }
  });

  const generateSocialMediaData = () => ({
    platforms: [
      { name: 'Facebook', followers: 3245, engagement: 4.2, posts: 23, reach: 15678 },
      { name: 'Instagram', followers: 2156, engagement: 6.8, posts: 18, reach: 12345 },
      { name: 'Twitter', followers: 1234, engagement: 3.1, posts: 31, reach: 8934 },
      { name: 'LinkedIn', followers: 1876, engagement: 5.4, posts: 12, reach: 9876 }
    ],
    recentPosts: [
      { platform: 'Facebook', content: 'Health tips for winter season', likes: 234, shares: 45, comments: 23 },
      { platform: 'Instagram', content: 'Behind the scenes at our clinic', likes: 456, shares: 67, comments: 34 }
    ]
  });

  const generateLoyaltyProgram = () => ({
    totalMembers: 5643,
    activeMembers: 4231,
    pointsIssued: 234567,
    pointsRedeemed: 123456,
    topTier: 'Platinum',
    averagePoints: 1450,
    redemptionRate: 52.7
  });

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  const renderCampaigns = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5">Marketing Campaigns</Typography>
          <Button
            variant="contained"
            startIcon={<Campaign />}
            onClick={() => setCampaignDialog(true)}
          >
            Create Campaign
          </Button>
        </Box>
      </Grid>

      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Campaign Performance</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <TrendingUp sx={{ mr: 1, color: 'success.main' }} />
              <Typography variant="h4">{analytics.overview?.campaignROI}%</Typography>
            </Box>
            <Typography variant="body2" color="textSecondary">Average ROI</Typography>
            <LinearProgress variant="determinate" value={75} sx={{ mt: 1 }} />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Total Reach</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Visibility sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h4">
                {campaigns.reduce((sum, camp) => sum + camp.sent, 0).toLocaleString()}
              </Typography>
            </Box>
            <Typography variant="body2" color="textSecondary">Messages Sent</Typography>
            <LinearProgress variant="determinate" value={85} sx={{ mt: 1 }} />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Conversion Rate</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Target sx={{ mr: 1, color: 'warning.main' }} />
              <Typography variant="h4">{analytics.overview?.conversionRate}%</Typography>
            </Box>
            <Typography variant="body2" color="textSecondary">Lead to Patient</Typography>
            <LinearProgress variant="determinate" value={34} sx={{ mt: 1 }} />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Active Campaigns</Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Campaign Name</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Sent</TableCell>
                  <TableCell align="right">Open Rate</TableCell>
                  <TableCell align="right">Conversions</TableCell>
                  <TableCell align="right">ROI</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {campaigns.map((campaign) => (
                  <TableRow key={campaign.id}>
                    <TableCell>{campaign.name}</TableCell>
                    <TableCell>
                      <Chip
                        label={campaign.type}
                        size="small"
                        color={campaign.type === 'email' ? 'primary' : campaign.type === 'sms' ? 'secondary' : 'default'}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={campaign.status}
                        size="small"
                        color={campaign.status === 'active' ? 'success' : campaign.status === 'completed' ? 'default' : 'warning'}
                      />
                    </TableCell>
                    <TableCell align="right">{campaign.sent.toLocaleString()}</TableCell>
                    <TableCell align="right">{((campaign.opened / campaign.sent) * 100).toFixed(1)}%</TableCell>
                    <TableCell align="right">{campaign.converted}</TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                        {campaign.roi > 200 ? <TrendingUp color="success" /> : <TrendingDown color="error" />}
                        <Typography variant="body2" sx={{ ml: 0.5 }}>
                          {campaign.roi}%
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <ButtonGroup size="small">
                        <Button startIcon={<Analytics />}>View</Button>
                        <Button startIcon={<Edit />}>Edit</Button>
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

  const renderLeadManagement = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5">Lead Management</Typography>
          <Button
            variant="contained"
            startIcon={<PersonAdd />}
            onClick={() => setLeadDialog(true)}
          >
            Add Lead
          </Button>
        </Box>
      </Grid>

      <Grid item xs={12} md={3}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Total Leads</Typography>
            <Typography variant="h4" color="primary.main">
              {analytics.overview?.totalLeads?.toLocaleString()}
            </Typography>
            <Typography variant="body2" color="textSecondary">This month</Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={3}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Qualified Leads</Typography>
            <Typography variant="h4" color="success.main">
              {leads.filter(lead => lead.status === 'qualified').length}
            </Typography>
            <Typography variant="body2" color="textSecondary">Ready for contact</Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={3}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Conversion Rate</Typography>
            <Typography variant="h4" color="warning.main">
              {analytics.overview?.conversionRate}%
            </Typography>
            <Typography variant="body2" color="textSecondary">Lead to patient</Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={3}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Avg Deal Size</Typography>
            <Typography variant="h4" color="info.main">
              ${analytics.overview?.averageDealSize?.toLocaleString()}
            </Typography>
            <Typography variant="body2" color="textSecondary">Per conversion</Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Lead Pipeline</Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Contact</TableCell>
                  <TableCell>Source</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Score</TableCell>
                  <TableCell>Interest</TableCell>
                  <TableCell>Assigned To</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leads.map((lead) => (
                  <TableRow key={lead.id}>
                    <TableCell>{lead.name}</TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2">{lead.email}</Typography>
                        <Typography variant="caption" color="textSecondary">{lead.phone}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{lead.source}</TableCell>
                    <TableCell>
                      <Chip
                        label={lead.status}
                        size="small"
                        color={
                          lead.status === 'qualified' ? 'success' :
                          lead.status === 'contacted' ? 'warning' :
                          'default'
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <LinearProgress
                          variant="determinate"
                          value={lead.score}
                          sx={{ width: 50, mr: 1 }}
                        />
                        <Typography variant="body2">{lead.score}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{lead.interest}</TableCell>
                    <TableCell>{lead.assignedTo}</TableCell>
                    <TableCell align="right">
                      <ButtonGroup size="small">
                        <Button startIcon={<Phone />}>Call</Button>
                        <Button startIcon={<Email />}>Email</Button>
                        <Button startIcon={<Assignment />}>Convert</Button>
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

  const renderAutomation = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>Marketing Automation</Typography>
      </Grid>

      <Grid item xs={12} md={6}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Active Automation Rules</Typography>
          <List>
            {automationRules.map((rule) => (
              <ListItem key={rule.id}>
                <ListItemIcon>
                  <Psychology color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary={rule.name}
                  secondary={
                    <Box>
                      <Typography variant="body2">
                        Trigger: {rule.trigger} → Action: {rule.action}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                        <Chip label={rule.status} size="small" color="success" />
                        <Typography variant="caption" sx={{ ml: 1 }}>
                          Success Rate: {rule.successRate}%
                        </Typography>
                      </Box>
                    </Box>
                  }
                />
                <Switch checked={rule.status === 'active'} />
              </ListItem>
            ))}
          </List>
        </Paper>
      </Grid>

      <Grid item xs={12} md={6}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Automation Performance</Typography>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Card variant="outlined">
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="success.main">94.2%</Typography>
                  <Typography variant="body2">Email Delivery</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6}>
              <Card variant="outlined">
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="primary.main">87.5%</Typography>
                  <Typography variant="body2">SMS Delivery</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6}>
              <Card variant="outlined">
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="warning.main">76.8%</Typography>
                  <Typography variant="body2">Response Rate</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6}>
              <Card variant="outlined">
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="info.main">340%</Typography>
                  <Typography variant="body2">ROI</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Paper>
      </Grid>

      <Grid item xs={12}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Patient Journey Automation</Typography>
          <Stepper orientation="horizontal" activeStep={-1}>
            <Step>
              <StepLabel>Lead Capture</StepLabel>
            </Step>
            <Step>
              <StepLabel>Welcome Series</StepLabel>
            </Step>
            <Step>
              <StepLabel>Appointment Booking</StepLabel>
            </Step>
            <Step>
              <StepLabel>Pre-Visit Prep</StepLabel>
            </Step>
            <Step>
              <StepLabel>Post-Visit Follow-up</StepLabel>
            </Step>
            <Step>
              <StepLabel>Loyalty Engagement</StepLabel>
            </Step>
          </Stepper>
        </Paper>
      </Grid>
    </Grid>
  );

  const renderAnalyticsDashboard = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>Marketing Analytics</Typography>
      </Grid>

      <Grid item xs={12} md={4}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Engagement Metrics</Typography>
          <Grid container spacing={2}>
            {Object.entries(analytics.engagement || {}).map(([metric, value]) => (
              <Grid item xs={12} key={metric}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">
                    {metric.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </Typography>
                  <Typography variant="h6">
                    {metric.toLowerCase().includes('rate') ? `${value}%` : value.toLocaleString()}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={metric.toLowerCase().includes('rate') ? value : (value / 15000) * 100}
                  sx={{ mt: 1, mb: 2 }}
                />
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Grid>

      <Grid item xs={12} md={4}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Retention Metrics</Typography>
          <Grid container spacing={2}>
            {Object.entries(analytics.retention || {}).map(([metric, value]) => (
              <Grid item xs={12} key={metric}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">
                    {metric.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </Typography>
                  <Typography variant="h6">
                    {metric.toLowerCase().includes('rate') || metric.toLowerCase().includes('score') ? value : `${value}%`}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={metric.toLowerCase().includes('score') ? (value / 5) * 100 : value}
                  sx={{ mt: 1, mb: 2 }}
                />
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Grid>

      <Grid item xs={12} md={4}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Social Media Performance</Typography>
          <List>
            {socialMedia.platforms?.map((platform) => (
              <ListItem key={platform.name} sx={{ px: 0 }}>
                <ListItemIcon>
                  {platform.name === 'Facebook' && <Facebook color="primary" />}
                  {platform.name === 'Instagram' && <Instagram color="secondary" />}
                  {platform.name === 'Twitter' && <Twitter color="info" />}
                  {platform.name === 'LinkedIn' && <LinkedIn color="primary" />}
                </ListItemIcon>
                <ListItemText
                  primary={platform.name}
                  secondary={
                    <Box>
                      <Typography variant="caption">
                        {platform.followers.toLocaleString()} followers • {platform.engagement}% engagement
                      </Typography>
                    </Box>
                  }
                />
                <Typography variant="body2">{platform.posts} posts</Typography>
              </ListItem>
            ))}
          </List>
        </Paper>
      </Grid>

      <Grid item xs={12}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>Campaign ROI Comparison</Typography>
          <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'grey.50' }}>
            <Typography variant="body1" color="textSecondary">
              ROI Chart: Average {analytics.overview?.campaignROI}% ROI across all campaigns
            </Typography>
          </Box>
        </Paper>
      </Grid>
    </Grid>
  );

  return (
    <Box sx={{ p: compactView ? 1 : 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Marketing & CRM Integration</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<Download />}>
            Export Report
          </Button>
          <Button variant="outlined" startIcon={<Upload />}>
            Import Leads
          </Button>
        </Box>
      </Box>

      <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} sx={{ mb: 3 }}>
        <Tab label="Campaigns" icon={<Campaign />} />
        <Tab label="Lead Management" icon={<PersonSearch />} />
        <Tab label="Automation" icon={<Psychology />} />
        <Tab label="Analytics" icon={<Analytics />} />
      </Tabs>

      <TabPanel value={activeTab} index={0}>
        {renderCampaigns()}
      </TabPanel>

      <TabPanel value={activeTab} index={1}>
        {renderLeadManagement()}
      </TabPanel>

      <TabPanel value={activeTab} index={2}>
        {renderAutomation()}
      </TabPanel>

      <TabPanel value={activeTab} index={3}>
        {renderAnalyticsDashboard()}
      </TabPanel>

      <Dialog open={campaignDialog} onClose={() => setCampaignDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Create New Campaign</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Campaign Name"
                value={newCampaign.name}
                onChange={(e) => setNewCampaign({ ...newCampaign, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Campaign Type</InputLabel>
                <Select
                  value={newCampaign.type}
                  onChange={(e) => setNewCampaign({ ...newCampaign, type: e.target.value })}
                  label="Campaign Type"
                >
                  <MenuItem value="email">Email</MenuItem>
                  <MenuItem value="sms">SMS</MenuItem>
                  <MenuItem value="phone">Phone</MenuItem>
                  <MenuItem value="social">Social Media</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Target Audience</InputLabel>
                <Select
                  value={newCampaign.target}
                  onChange={(e) => setNewCampaign({ ...newCampaign, target: e.target.value })}
                  label="Target Audience"
                >
                  <MenuItem value="all">All Patients</MenuItem>
                  <MenuItem value="new">New Patients</MenuItem>
                  <MenuItem value="returning">Returning Patients</MenuItem>
                  <MenuItem value="vip">VIP Patients</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Campaign Message"
                value={newCampaign.message}
                onChange={(e) => setNewCampaign({ ...newCampaign, message: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
      </Dialog>

      <Dialog open={leadDialog} onClose={() => setLeadDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Lead</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField fullWidth label="Full Name" />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Email Address" type="email" />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Phone Number" type="tel" />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Lead Source</InputLabel>
                <Select label="Lead Source">
                  <MenuItem value="website">Website</MenuItem>
                  <MenuItem value="social">Social Media</MenuItem>
                  <MenuItem value="referral">Referral</MenuItem>
                  <MenuItem value="phone">Phone Inquiry</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default MarketingCRMSystem;