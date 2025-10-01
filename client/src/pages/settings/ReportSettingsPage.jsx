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
  Tabs
} from '@mui/material';
import {
  Assessment as ReportIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Schedule as ScheduleIcon,
  Email as EmailIcon,
  GetApp as DownloadIcon,
  Visibility as ViewIcon,
  Settings as SettingsIcon,
  BarChart as ChartIcon,
  TableChart as TableIcon,
  PictureAsPdf as PdfIcon,
  Description as CsvIcon,
  InsertDriveFile as ExcelIcon,
  Print as PrintIcon,
  Share as ShareIcon,
  Notifications as NotificationIcon,
  ExpandMore as ExpandMoreIcon,
  Event as CalendarIcon,
  AccessTime as TimeIcon,
  FilterList as FilterIcon,
  Palette as ThemeIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';

const ReportSettingsPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [reportTemplates, setReportTemplates] = useState([
    {
      id: 1,
      name: 'Daily Revenue Report',
      description: 'Daily revenue summary with payment breakdown',
      category: 'Financial',
      format: 'PDF',
      schedule: 'Daily',
      recipients: ['admin@kleeoh.com', 'finance@kleeoh.com'],
      lastGenerated: '2025-09-29 08:00:00',
      status: 'Active',
      parameters: {
        dateRange: 'yesterday',
        includeCharts: true,
        showPaymentMethods: true,
        currency: 'INR'
      }
    },
    {
      id: 2,
      name: 'Patient Statistics Report',
      description: 'Weekly patient visit and demographic analysis',
      category: 'Clinical',
      format: 'Excel',
      schedule: 'Weekly',
      recipients: ['doctors@kleeoh.com'],
      lastGenerated: '2025-09-28 18:00:00',
      status: 'Active',
      parameters: {
        dateRange: 'last_week',
        includeDemographics: true,
        showTrends: true,
        departmentFilter: 'all'
      }
    },
    {
      id: 3,
      name: 'Inventory Status Report',
      description: 'Current inventory levels and reorder alerts',
      category: 'Pharmacy',
      format: 'PDF',
      schedule: 'Weekly',
      recipients: ['pharmacy@kleeoh.com'],
      lastGenerated: '2025-09-27 09:00:00',
      status: 'Active',
      parameters: {
        showLowStock: true,
        showExpiring: true,
        includeSuppliers: true,
        alertThreshold: 10
      }
    }
  ]);

  const [scheduledReports, setScheduledReports] = useState([
    {
      id: 1,
      name: 'Monthly Financial Summary',
      schedule: 'Monthly',
      nextRun: '2025-10-01 09:00:00',
      format: 'PDF',
      recipients: 3,
      status: 'Active'
    },
    {
      id: 2,
      name: 'Weekly Staff Performance',
      schedule: 'Weekly',
      nextRun: '2025-10-06 10:00:00',
      format: 'Excel',
      recipients: 5,
      status: 'Active'
    }
  ]);

  const [globalSettings, setGlobalSettings] = useState({
    defaultFormat: 'PDF',
    defaultSchedule: 'Manual',
    autoEmailReports: true,
    includeCompanyLogo: true,
    includeTimestamp: true,
    reportTimeout: 300,
    maxFileSize: 50,
    retentionDays: 90,
    enableWatermark: false,
    theme: 'professional',
    timezone: 'Asia/Kolkata',
    dateFormat: 'DD/MM/YYYY',
    currency: 'INR'
  });

  const [selectedReport, setSelectedReport] = useState(null);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [newReport, setNewReport] = useState({
    name: '',
    description: '',
    category: 'Clinical',
    format: 'PDF',
    schedule: 'Manual',
    recipients: [],
    parameters: {}
  });

  const reportCategories = [
    'Clinical',
    'Financial',
    'Pharmacy',
    'Administrative',
    'Analytics',
    'Compliance'
  ];

  const reportFormats = [
    { value: 'PDF', label: 'PDF Document', icon: <PdfIcon /> },
    { value: 'Excel', label: 'Excel Spreadsheet', icon: <ExcelIcon /> },
    { value: 'CSV', label: 'CSV File', icon: <CsvIcon /> },
    { value: 'Chart', label: 'Interactive Chart', icon: <ChartIcon /> }
  ];

  const scheduleOptions = [
    { value: 'Manual', label: 'Manual Generation' },
    { value: 'Daily', label: 'Daily at 8:00 AM' },
    { value: 'Weekly', label: 'Weekly on Monday' },
    { value: 'Monthly', label: 'Monthly on 1st' },
    { value: 'Quarterly', label: 'Quarterly' },
    { value: 'Custom', label: 'Custom Schedule' }
  ];

  const themeOptions = [
    { value: 'professional', label: 'Professional Blue' },
    { value: 'medical', label: 'Medical Green' },
    { value: 'corporate', label: 'Corporate Gray' },
    { value: 'modern', label: 'Modern Purple' }
  ];

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleCreateReport = () => {
    setSelectedReport(null);
    setNewReport({
      name: '',
      description: '',
      category: 'Clinical',
      format: 'PDF',
      schedule: 'Manual',
      recipients: [],
      parameters: {}
    });
    setReportDialogOpen(true);
  };

  const handleEditReport = (report) => {
    setSelectedReport(report);
    setNewReport({
      name: report.name,
      description: report.description,
      category: report.category,
      format: report.format,
      schedule: report.schedule,
      recipients: report.recipients,
      parameters: report.parameters
    });
    setReportDialogOpen(true);
  };

  const handleSaveReport = () => {
    if (selectedReport) {
      setReportTemplates(prev => prev.map(report =>
        report.id === selectedReport.id
          ? { ...report, ...newReport }
          : report
      ));
    } else {
      setReportTemplates(prev => [...prev, {
        id: prev.length + 1,
        ...newReport,
        lastGenerated: 'Never',
        status: 'Active'
      }]);
    }
    setReportDialogOpen(false);
  };

  const handleSettingChange = (setting, value) => {
    setGlobalSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const renderReportTemplates = () => (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">
          Report Templates
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreateReport}
        >
          Create Template
        </Button>
      </Box>

      <Grid container spacing={3}>
        {reportTemplates.map((report) => (
          <Grid item xs={12} md={6} lg={4} key={report.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {report.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {report.description}
                    </Typography>
                  </Box>
                  <Chip
                    label={report.category}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Format:</strong> {report.format}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Schedule:</strong> {report.schedule}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Recipients:</strong> {report.recipients.length} users
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Last Generated:</strong> {report.lastGenerated}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Chip
                    label={report.status}
                    size="small"
                    color={report.status === 'Active' ? 'success' : 'error'}
                  />
                  <Box>
                    <IconButton size="small" title="Generate Now">
                      <DownloadIcon />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleEditReport(report)}>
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

  const renderScheduledReports = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        Scheduled Reports
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Report Name</TableCell>
              <TableCell>Schedule</TableCell>
              <TableCell>Next Run</TableCell>
              <TableCell>Format</TableCell>
              <TableCell>Recipients</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {scheduledReports.map((report) => (
              <TableRow key={report.id}>
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    {report.name}
                  </Typography>
                </TableCell>
                <TableCell>{report.schedule}</TableCell>
                <TableCell>{report.nextRun}</TableCell>
                <TableCell>
                  <Chip label={report.format} size="small" />
                </TableCell>
                <TableCell>{report.recipients} users</TableCell>
                <TableCell>
                  <Chip
                    label={report.status}
                    size="small"
                    color={report.status === 'Active' ? 'success' : 'error'}
                  />
                </TableCell>
                <TableCell align="center">
                  <IconButton size="small" title="Run Now">
                    <DownloadIcon />
                  </IconButton>
                  <IconButton size="small" title="Edit Schedule">
                    <EditIcon />
                  </IconButton>
                  <IconButton size="small" title="Pause" color="warning">
                    <ScheduleIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  const renderGlobalSettings = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <SettingsIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Default Settings
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Default Format</InputLabel>
                  <Select
                    value={globalSettings.defaultFormat}
                    label="Default Format"
                    onChange={(e) => handleSettingChange('defaultFormat', e.target.value)}
                  >
                    {reportFormats.map((format) => (
                      <MenuItem key={format.value} value={format.value}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {format.icon}
                          {format.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Default Schedule</InputLabel>
                  <Select
                    value={globalSettings.defaultSchedule}
                    label="Default Schedule"
                    onChange={(e) => handleSettingChange('defaultSchedule', e.target.value)}
                  >
                    {scheduleOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Report Theme</InputLabel>
                  <Select
                    value={globalSettings.theme}
                    label="Report Theme"
                    onChange={(e) => handleSettingChange('theme', e.target.value)}
                  >
                    {themeOptions.map((theme) => (
                      <MenuItem key={theme.value} value={theme.value}>
                        {theme.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Report Timeout (seconds)"
                  value={globalSettings.reportTimeout}
                  onChange={(e) => handleSettingChange('reportTimeout', parseInt(e.target.value))}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Max File Size (MB)"
                  value={globalSettings.maxFileSize}
                  onChange={(e) => handleSettingChange('maxFileSize', parseInt(e.target.value))}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <NotificationIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Report Options
            </Typography>
            <List>
              <ListItem>
                <ListItemText
                  primary="Auto-email Reports"
                  secondary="Automatically email scheduled reports"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={globalSettings.autoEmailReports}
                    onChange={(e) => handleSettingChange('autoEmailReports', e.target.checked)}
                  />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Include Company Logo"
                  secondary="Add company logo to report headers"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={globalSettings.includeCompanyLogo}
                    onChange={(e) => handleSettingChange('includeCompanyLogo', e.target.checked)}
                  />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Include Timestamp"
                  secondary="Add generation timestamp to reports"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={globalSettings.includeTimestamp}
                    onChange={(e) => handleSettingChange('includeTimestamp', e.target.checked)}
                  />
                </ListItemSecondaryAction>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Enable Watermark"
                  secondary="Add watermark to confidential reports"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={globalSettings.enableWatermark}
                    onChange={(e) => handleSettingChange('enableWatermark', e.target.checked)}
                  />
                </ListItemSecondaryAction>
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Data Retention & Security
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  type="number"
                  label="Report Retention (days)"
                  value={globalSettings.retentionDays}
                  onChange={(e) => handleSettingChange('retentionDays', parseInt(e.target.value))}
                  helperText="How long to keep generated reports"
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Timezone</InputLabel>
                  <Select
                    value={globalSettings.timezone}
                    label="Timezone"
                    onChange={(e) => handleSettingChange('timezone', e.target.value)}
                  >
                    <MenuItem value="Asia/Kolkata">Asia/Kolkata</MenuItem>
                    <MenuItem value="Asia/Mumbai">Asia/Mumbai</MenuItem>
                    <MenuItem value="Asia/Delhi">Asia/Delhi</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Date Format</InputLabel>
                  <Select
                    value={globalSettings.dateFormat}
                    label="Date Format"
                    onChange={(e) => handleSettingChange('dateFormat', e.target.value)}
                  >
                    <MenuItem value="DD/MM/YYYY">DD/MM/YYYY</MenuItem>
                    <MenuItem value="MM/DD/YYYY">MM/DD/YYYY</MenuItem>
                    <MenuItem value="YYYY-MM-DD">YYYY-MM-DD</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ReportIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              REPORT SETTINGS
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={() => console.log('Saving report settings...')}
          >
            Save Settings
          </Button>
        </Box>

        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs value={activeTab} onChange={handleTabChange}>
            <Tab label="Report Templates" />
            <Tab label="Scheduled Reports" />
            <Tab label="Global Settings" />
          </Tabs>
        </Paper>

        {/* Tab Content */}
        <Box sx={{ mt: 3 }}>
          {activeTab === 0 && renderReportTemplates()}
          {activeTab === 1 && renderScheduledReports()}
          {activeTab === 2 && renderGlobalSettings()}
        </Box>

        {/* Report Template Dialog */}
        <Dialog
          open={reportDialogOpen}
          onClose={() => setReportDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            {selectedReport ? 'Edit Report Template' : 'Create Report Template'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Report Name"
                  value={newReport.name}
                  onChange={(e) => setNewReport(prev => ({ ...prev, name: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={newReport.category}
                    label="Category"
                    onChange={(e) => setNewReport(prev => ({ ...prev, category: e.target.value }))}
                  >
                    {reportCategories.map((category) => (
                      <MenuItem key={category} value={category}>{category}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Description"
                  value={newReport.description}
                  onChange={(e) => setNewReport(prev => ({ ...prev, description: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Format</InputLabel>
                  <Select
                    value={newReport.format}
                    label="Format"
                    onChange={(e) => setNewReport(prev => ({ ...prev, format: e.target.value }))}
                  >
                    {reportFormats.map((format) => (
                      <MenuItem key={format.value} value={format.value}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {format.icon}
                          {format.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Schedule</InputLabel>
                  <Select
                    value={newReport.schedule}
                    label="Schedule"
                    onChange={(e) => setNewReport(prev => ({ ...prev, schedule: e.target.value }))}
                  >
                    {scheduleOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setReportDialogOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSaveReport}>
              {selectedReport ? 'Update' : 'Create'} Template
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default ReportSettingsPage;