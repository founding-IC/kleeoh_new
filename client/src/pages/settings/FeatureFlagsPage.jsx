import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Checkbox,
  FormGroup,
  Divider,
  Tab,
  Tabs,
  Avatar,
  Badge,
  Tooltip,
  LinearProgress
} from '@mui/material';
import {
  Flag as FlagIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Visibility as ViewIcon,
  VisibilityOff as HideIcon,
  ExpandMore as ExpandMoreIcon,
  Info as InfoIcon,
  Warning as WarningIcon,
  CheckCircle as SuccessIcon,
  Cancel as ErrorIcon,
  TrendingUp as TrendingIcon,
  Code as CodeIcon,
  Science as ExperimentIcon,
  Security as SecurityIcon,
  Speed as PerformanceIcon,
  BugReport as BugIcon,
  NewReleases as ReleaseIcon,
  Group as GroupIcon,
  Business as BusinessIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';

const FeatureFlagsPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEnvironment, setSelectedEnvironment] = useState('production');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [featureFlags, setFeatureFlags] = useState([
    {
      id: 1,
      name: 'AI_DIAGNOSTIC_SUGGESTIONS',
      displayName: 'AI Diagnostic Suggestions',
      description: 'Enable AI-powered diagnostic suggestions for doctors',
      category: 'AI',
      isEnabled: true,
      rolloutPercentage: 100,
      targetAudience: 'doctors',
      environments: {
        development: true,
        staging: true,
        production: true
      },
      dependencies: ['AI_ASSISTANT'],
      createdBy: 'system',
      createdAt: '2025-09-01',
      lastModified: '2025-09-28',
      usageStats: {
        activeUsers: 24,
        totalUsage: 1250,
        errorRate: 0.02
      },
      impact: 'high',
      status: 'stable'
    },
    {
      id: 2,
      name: 'VOICE_TO_TEXT_TRANSCRIPTION',
      displayName: 'Voice-to-Text Transcription',
      description: 'Voice transcription in consultation notes',
      category: 'AI',
      isEnabled: true,
      rolloutPercentage: 75,
      targetAudience: 'all_users',
      environments: {
        development: true,
        staging: true,
        production: false
      },
      dependencies: [],
      createdBy: 'admin',
      createdAt: '2025-09-15',
      lastModified: '2025-09-29',
      usageStats: {
        activeUsers: 8,
        totalUsage: 340,
        errorRate: 0.05
      },
      impact: 'medium',
      status: 'experimental'
    },
    {
      id: 3,
      name: 'QR_HEALTH_RECORDS_GENERATION',
      displayName: 'QR Health Records',
      description: 'Generate QR codes for patient health records',
      category: 'Mobile',
      isEnabled: true,
      rolloutPercentage: 100,
      targetAudience: 'all_users',
      environments: {
        development: true,
        staging: true,
        production: true
      },
      dependencies: ['PATIENT_MANAGEMENT'],
      createdBy: 'admin',
      createdAt: '2025-08-20',
      lastModified: '2025-09-25',
      usageStats: {
        activeUsers: 35,
        totalUsage: 890,
        errorRate: 0.01
      },
      impact: 'high',
      status: 'stable'
    },
    {
      id: 4,
      name: 'OCR_INSURANCE_CARD_SCAN',
      displayName: 'OCR Insurance Card Scanning',
      description: 'Automatically extract data from insurance cards',
      category: 'OCR',
      isEnabled: false,
      rolloutPercentage: 25,
      targetAudience: 'billing_staff',
      environments: {
        development: true,
        staging: false,
        production: false
      },
      dependencies: ['OCR_PRO'],
      createdBy: 'developer',
      createdAt: '2025-09-20',
      lastModified: '2025-09-29',
      usageStats: {
        activeUsers: 3,
        totalUsage: 45,
        errorRate: 0.12
      },
      impact: 'medium',
      status: 'testing'
    },
    {
      id: 5,
      name: 'ADVANCED_ANALYTICS_DASHBOARD',
      displayName: 'Advanced Analytics',
      description: 'Enterprise-level analytics and reporting',
      category: 'Analytics',
      isEnabled: true,
      rolloutPercentage: 100,
      targetAudience: 'admin_users',
      environments: {
        development: true,
        staging: true,
        production: true
      },
      dependencies: ['ENTERPRISE_SUBSCRIPTION'],
      createdBy: 'system',
      createdAt: '2025-07-10',
      lastModified: '2025-09-20',
      usageStats: {
        activeUsers: 12,
        totalUsage: 567,
        errorRate: 0.003
      },
      impact: 'high',
      status: 'stable'
    }
  ]);

  const [environments, setEnvironments] = useState([
    {
      name: 'development',
      displayName: 'Development',
      status: 'active',
      lastDeployment: '2025-09-29 10:30:00',
      totalFlags: 45,
      enabledFlags: 42
    },
    {
      name: 'staging',
      displayName: 'Staging',
      status: 'active',
      lastDeployment: '2025-09-28 16:45:00',
      totalFlags: 45,
      enabledFlags: 38
    },
    {
      name: 'production',
      displayName: 'Production',
      status: 'active',
      lastDeployment: '2025-09-27 09:15:00',
      totalFlags: 45,
      enabledFlags: 32
    }
  ]);

  const categories = [
    'All',
    'AI',
    'OCR',
    'Mobile',
    'Analytics',
    'Security',
    'Performance',
    'UI/UX',
    'Integration'
  ];

  const audienceTypes = [
    'all_users',
    'doctors',
    'nurses',
    'admin_users',
    'billing_staff',
    'pharmacists',
    'beta_testers'
  ];

  const impactLevels = {
    'low': { color: '#4caf50', label: 'Low' },
    'medium': { color: '#ff9800', label: 'Medium' },
    'high': { color: '#f44336', label: 'High' }
  };

  const statusTypes = {
    'stable': { color: '#4caf50', icon: <SuccessIcon /> },
    'experimental': { color: '#ff9800', icon: <ExperimentIcon /> },
    'testing': { color: '#2196f3', icon: <BugIcon /> },
    'deprecated': { color: '#f44336', icon: <ErrorIcon /> }
  };

  const [selectedFlag, setSelectedFlag] = useState(null);
  const [flagDialogOpen, setFlagDialogOpen] = useState(false);
  const [newFlag, setNewFlag] = useState({
    name: '',
    displayName: '',
    description: '',
    category: 'UI/UX',
    isEnabled: false,
    rolloutPercentage: 0,
    targetAudience: 'all_users',
    dependencies: [],
    impact: 'low'
  });

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleCreateFlag = () => {
    setSelectedFlag(null);
    setNewFlag({
      name: '',
      displayName: '',
      description: '',
      category: 'UI/UX',
      isEnabled: false,
      rolloutPercentage: 0,
      targetAudience: 'all_users',
      dependencies: [],
      impact: 'low'
    });
    setFlagDialogOpen(true);
  };

  const handleEditFlag = (flag) => {
    setSelectedFlag(flag);
    setNewFlag({
      name: flag.name,
      displayName: flag.displayName,
      description: flag.description,
      category: flag.category,
      isEnabled: flag.isEnabled,
      rolloutPercentage: flag.rolloutPercentage,
      targetAudience: flag.targetAudience,
      dependencies: flag.dependencies,
      impact: flag.impact
    });
    setFlagDialogOpen(true);
  };

  const handleSaveFlag = () => {
    if (selectedFlag) {
      setFeatureFlags(prev => prev.map(flag =>
        flag.id === selectedFlag.id
          ? { ...flag, ...newFlag, lastModified: new Date().toISOString().split('T')[0] }
          : flag
      ));
    } else {
      setFeatureFlags(prev => [...prev, {
        id: prev.length + 1,
        ...newFlag,
        environments: {
          development: false,
          staging: false,
          production: false
        },
        createdBy: 'admin',
        createdAt: new Date().toISOString().split('T')[0],
        lastModified: new Date().toISOString().split('T')[0],
        usageStats: {
          activeUsers: 0,
          totalUsage: 0,
          errorRate: 0
        },
        status: 'experimental'
      }]);
    }
    setFlagDialogOpen(false);
  };

  const toggleFlag = (flagId, environment = null) => {
    setFeatureFlags(prev => prev.map(flag =>
      flag.id === flagId
        ? environment
          ? {
              ...flag,
              environments: {
                ...flag.environments,
                [environment]: !flag.environments[environment]
              }
            }
          : { ...flag, isEnabled: !flag.isEnabled }
        : flag
    ));
  };

  const filteredFlags = featureFlags.filter(flag => {
    const matchesSearch = flag.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         flag.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         flag.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || flag.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const renderFlagList = () => (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <TextField
          placeholder="Search feature flags..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ minWidth: 300 }}
          InputProps={{
            startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
          }}
        />
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Environment</InputLabel>
          <Select
            value={selectedEnvironment}
            label="Environment"
            onChange={(e) => setSelectedEnvironment(e.target.value)}
          >
            {environments.map((env) => (
              <MenuItem key={env.name} value={env.name}>
                {env.displayName}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Category</InputLabel>
          <Select
            value={selectedCategory}
            label="Category"
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map((category) => (
              <MenuItem key={category} value={category.toLowerCase()}>
                {category}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreateFlag}
        >
          Create Flag
        </Button>
      </Box>

      <Grid container spacing={3}>
        {filteredFlags.map((flag) => (
          <Grid item xs={12} lg={6} key={flag.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                      {flag.displayName}
                      <Chip
                        label={flag.category}
                        size="small"
                        sx={{ ml: 1 }}
                        color="primary"
                        variant="outlined"
                      />
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      {flag.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {flag.description}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'end', gap: 1 }}>
                    <Switch
                      checked={flag.environments[selectedEnvironment]}
                      onChange={() => toggleFlag(flag.id, selectedEnvironment)}
                      size="small"
                    />
                    <Chip
                      label={statusTypes[flag.status].label || flag.status}
                      size="small"
                      sx={{
                        bgcolor: statusTypes[flag.status].color,
                        color: 'white'
                      }}
                      icon={statusTypes[flag.status].icon}
                    />
                  </Box>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Rollout:</strong> {flag.rolloutPercentage}%
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={flag.rolloutPercentage}
                    sx={{ height: 6, borderRadius: 3, mb: 1 }}
                  />
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Target:</strong> {flag.targetAudience.replace('_', ' ')}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Impact:</strong>
                    <Chip
                      label={impactLevels[flag.impact].label}
                      size="small"
                      sx={{
                        ml: 1,
                        bgcolor: impactLevels[flag.impact].color,
                        color: 'white'
                      }}
                    />
                  </Typography>
                </Box>

                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography variant="subtitle2">Usage Statistics</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Grid container spacing={2}>
                      <Grid item xs={4}>
                        <Typography variant="body2" color="text.secondary">Active Users</Typography>
                        <Typography variant="h6">{flag.usageStats.activeUsers}</Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography variant="body2" color="text.secondary">Total Usage</Typography>
                        <Typography variant="h6">{flag.usageStats.totalUsage}</Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography variant="body2" color="text.secondary">Error Rate</Typography>
                        <Typography variant="h6" color={flag.usageStats.errorRate > 0.05 ? 'error' : 'success'}>
                          {(flag.usageStats.errorRate * 100).toFixed(1)}%
                        </Typography>
                      </Grid>
                    </Grid>

                    {flag.dependencies.length > 0 && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          <strong>Dependencies:</strong>
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {flag.dependencies.map((dep, index) => (
                            <Chip key={index} label={dep} size="small" variant="outlined" />
                          ))}
                        </Box>
                      </Box>
                    )}
                  </AccordionDetails>
                </Accordion>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    Modified: {flag.lastModified}
                  </Typography>
                  <Box>
                    <IconButton size="small" onClick={() => handleEditFlag(flag)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton size="small" color="error">
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  const renderEnvironments = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        Environment Management
      </Typography>
      <Grid container spacing={3}>
        {environments.map((env) => (
          <Grid item xs={12} md={4} key={env.name}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {env.displayName}
                  </Typography>
                  <Chip
                    label={env.status}
                    size="small"
                    color={env.status === 'active' ? 'success' : 'error'}
                  />
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Last Deployment: {env.lastDeployment}
                </Typography>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="body2">
                    <strong>Total Flags:</strong> {env.totalFlags}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Enabled:</strong> {env.enabledFlags}
                  </Typography>
                </Box>

                <LinearProgress
                  variant="determinate"
                  value={(env.enabledFlags / env.totalFlags) * 100}
                  sx={{ height: 8, borderRadius: 4, mb: 2 }}
                />

                <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                  <Button size="small" startIcon={<ViewIcon />}>
                    View Flags
                  </Button>
                  <Button size="small" startIcon={<RefreshIcon />}>
                    Sync
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  const renderAnalytics = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        Feature Flag Analytics
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Flag Usage Overview
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">Most Used Flags</Typography>
                {featureFlags
                  .sort((a, b) => b.usageStats.totalUsage - a.usageStats.totalUsage)
                  .slice(0, 5)
                  .map((flag) => (
                    <Box key={flag.id} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">{flag.displayName}</Typography>
                      <Typography variant="body2" color="primary">
                        {flag.usageStats.totalUsage} uses
                      </Typography>
                    </Box>
                  ))
                }
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Error Rates
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">Flags with High Error Rates</Typography>
                {featureFlags
                  .filter(flag => flag.usageStats.errorRate > 0.05)
                  .map((flag) => (
                    <Box key={flag.id} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">{flag.displayName}</Typography>
                      <Typography variant="body2" color="error">
                        {(flag.usageStats.errorRate * 100).toFixed(1)}%
                      </Typography>
                    </Box>
                  ))
                }
                {featureFlags.filter(flag => flag.usageStats.errorRate > 0.05).length === 0 && (
                  <Typography variant="body2" color="success.main">
                    All flags are performing well!
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <FlagIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              FEATURE FLAGS MANAGEMENT
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={() => console.log('Saving feature flag configurations...')}
          >
            Save Configuration
          </Button>
        </Box>

        {/* Alert for important information */}
        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="body2">
            Feature flags allow you to control feature rollout, conduct A/B tests, and manage deployments safely.
            Changes are applied immediately to the selected environment.
          </Typography>
        </Alert>

        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs value={activeTab} onChange={handleTabChange}>
            <Tab label="Feature Flags" />
            <Tab label="Environments" />
            <Tab label="Analytics" />
          </Tabs>
        </Paper>

        {/* Tab Content */}
        <Box sx={{ mt: 3 }}>
          {activeTab === 0 && renderFlagList()}
          {activeTab === 1 && renderEnvironments()}
          {activeTab === 2 && renderAnalytics()}
        </Box>

        {/* Feature Flag Creation/Edit Dialog */}
        <Dialog
          open={flagDialogOpen}
          onClose={() => setFlagDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            {selectedFlag ? 'Edit Feature Flag' : 'Create Feature Flag'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Flag Name (Code)"
                  value={newFlag.name}
                  onChange={(e) => setNewFlag(prev => ({ ...prev, name: e.target.value.toUpperCase().replace(/\s/g, '_') }))}
                  placeholder="AI_DIAGNOSTIC_SUGGESTIONS"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Display Name"
                  value={newFlag.displayName}
                  onChange={(e) => setNewFlag(prev => ({ ...prev, displayName: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Description"
                  value={newFlag.description}
                  onChange={(e) => setNewFlag(prev => ({ ...prev, description: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={newFlag.category}
                    label="Category"
                    onChange={(e) => setNewFlag(prev => ({ ...prev, category: e.target.value }))}
                  >
                    {categories.slice(1).map((category) => (
                      <MenuItem key={category} value={category}>{category}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Target Audience</InputLabel>
                  <Select
                    value={newFlag.targetAudience}
                    label="Target Audience"
                    onChange={(e) => setNewFlag(prev => ({ ...prev, targetAudience: e.target.value }))}
                  >
                    {audienceTypes.map((audience) => (
                      <MenuItem key={audience} value={audience}>
                        {audience.replace('_', ' ')}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Rollout Percentage"
                  value={newFlag.rolloutPercentage}
                  onChange={(e) => setNewFlag(prev => ({ ...prev, rolloutPercentage: parseInt(e.target.value) }))}
                  inputProps={{ min: 0, max: 100 }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Impact Level</InputLabel>
                  <Select
                    value={newFlag.impact}
                    label="Impact Level"
                    onChange={(e) => setNewFlag(prev => ({ ...prev, impact: e.target.value }))}
                  >
                    {Object.entries(impactLevels).map(([key, value]) => (
                      <MenuItem key={key} value={key}>{value.label}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={newFlag.isEnabled}
                      onChange={(e) => setNewFlag(prev => ({ ...prev, isEnabled: e.target.checked }))}
                    />
                  }
                  label="Enable flag by default"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setFlagDialogOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSaveFlag}>
              {selectedFlag ? 'Update' : 'Create'} Flag
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default FeatureFlagsPage;