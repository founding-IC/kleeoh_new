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
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
  Tab,
  Tabs,
  Avatar,
  Badge,
  Tooltip,
  LinearProgress,
  FormGroup,
  Checkbox
} from '@mui/material';
import {
  Palette as PaletteIcon,
  Upload as UploadIcon,
  Save as SaveIcon,
  Preview as PreviewIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  ColorLens as ColorIcon,
  Image as ImageIcon,
  Title as TextIcon,
  Style as StyleIcon,
  Visibility as ViewIcon,
  VisibilityOff as HideIcon,
  Business as BusinessIcon,
  Domain as DomainIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Language as LanguageIcon,
  Public as PublicIcon,
  Security as SecurityIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';

const WhiteLabelSettingsPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [previewMode, setPreviewMode] = useState(false);

  const [brandingSettings, setBrandingSettings] = useState({
    // Logo Settings
    logoUrl: '',
    logoWidth: 180,
    logoHeight: 60,
    logoPosition: 'left',
    showLogoInApp: true,
    showLogoInReports: true,
    showLogoInEmails: true,

    // Color Scheme
    primaryColor: '#1976d2',
    secondaryColor: '#dc004e',
    accentColor: '#ff9800',
    backgroundColor: '#ffffff',
    surfaceColor: '#f5f5f5',
    textPrimaryColor: '#212121',
    textSecondaryColor: '#757575',

    // Typography
    fontFamily: 'Roboto',
    fontSize: 'medium',
    fontWeight: 'normal',

    // Custom CSS
    customCss: '',
    enableCustomCss: false,

    // Favicon
    faviconUrl: '',
    appleTouchIconUrl: ''
  });

  const [organizationSettings, setOrganizationSettings] = useState({
    // Organization Details
    organizationName: 'Kleeoh Healthcare',
    organizationTagline: 'Advanced Medical Platform',
    organizationDescription: 'Comprehensive healthcare management solution',

    // Contact Information
    address: '123 Healthcare Street, Medical City',
    phone: '+1-555-0123',
    email: 'contact@kleeoh.com',
    website: 'https://www.kleeoh.com',

    // Social Media
    socialMedia: {
      facebook: '',
      twitter: '',
      linkedin: '',
      instagram: ''
    },

    // Legal Information
    termsOfServiceUrl: '',
    privacyPolicyUrl: '',
    cookiePolicyUrl: '',
    copyrightText: '© 2025 Kleeoh Healthcare. All rights reserved.',

    // Custom Footer
    customFooterText: '',
    showPoweredBy: true
  });

  const [domainSettings, setDomainSettings] = useState({
    // Custom Domain
    customDomain: '',
    subdomainPrefix: 'kleeoh',
    enableCustomDomain: false,
    sslCertificate: 'auto',
    domainVerificationStatus: 'pending',

    // SEO Settings
    metaTitle: 'Kleeoh Healthcare Platform',
    metaDescription: 'Advanced healthcare management platform for medical professionals',
    metaKeywords: 'healthcare, medical, platform, management',
    robotsTxt: 'User-agent: *\nDisallow:',

    // Analytics
    googleAnalyticsId: '',
    facebookPixelId: '',
    customAnalyticsCode: ''
  });

  const [emailSettings, setEmailSettings] = useState({
    // Email Branding
    emailHeaderLogo: true,
    emailFooterLogo: true,
    emailSignature: '',
    emailColors: {
      header: '#1976d2',
      background: '#f5f5f5',
      text: '#212121'
    },

    // Email Templates
    welcomeEmailTemplate: 'default',
    resetPasswordTemplate: 'default',
    appointmentReminderTemplate: 'default',

    // SMTP Settings
    smtpHost: '',
    smtpPort: 587,
    smtpUsername: '',
    smtpPassword: '',
    smtpSecure: true,
    fromEmail: 'noreply@kleeoh.com',
    fromName: 'Kleeoh Healthcare'
  });

  const colorThemes = [
    {
      name: 'Healthcare Blue',
      primary: '#1976d2',
      secondary: '#dc004e',
      accent: '#ff9800'
    },
    {
      name: 'Medical Green',
      primary: '#4caf50',
      secondary: '#2196f3',
      accent: '#ff5722'
    },
    {
      name: 'Corporate Gray',
      primary: '#607d8b',
      secondary: '#795548',
      accent: '#ffc107'
    },
    {
      name: 'Modern Purple',
      primary: '#9c27b0',
      secondary: '#673ab7',
      accent: '#e91e63'
    }
  ];

  const fontOptions = [
    'Roboto',
    'Open Sans',
    'Lato',
    'Montserrat',
    'Source Sans Pro',
    'Poppins',
    'Inter',
    'Nunito'
  ];

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleBrandingChange = (field, value) => {
    setBrandingSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleOrganizationChange = (field, value) => {
    setOrganizationSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleDomainChange = (field, value) => {
    setDomainSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleEmailChange = (field, value) => {
    setEmailSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const applyColorTheme = (theme) => {
    setBrandingSettings(prev => ({
      ...prev,
      primaryColor: theme.primary,
      secondaryColor: theme.secondary,
      accentColor: theme.accent
    }));
  };

  const handleLogoUpload = (type) => {
    // In a real app, this would handle file upload
    console.log(`Upload ${type} logo`);
  };

  const renderBrandingSettings = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <ImageIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Logo Settings
            </Typography>

            <Box sx={{ mb: 3, textAlign: 'center' }}>
              <Avatar
                src={brandingSettings.logoUrl}
                sx={{
                  width: 120,
                  height: 60,
                  mx: 'auto',
                  mb: 2,
                  borderRadius: 1
                }}
                variant="rounded"
              >
                <ImageIcon sx={{ fontSize: 40 }} />
              </Avatar>
              <Button
                variant="outlined"
                startIcon={<UploadIcon />}
                onClick={() => handleLogoUpload('main')}
                fullWidth
              >
                Upload Logo
              </Button>
            </Box>

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Logo Width (px)"
                  value={brandingSettings.logoWidth}
                  onChange={(e) => handleBrandingChange('logoWidth', parseInt(e.target.value))}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Logo Height (px)"
                  value={brandingSettings.logoHeight}
                  onChange={(e) => handleBrandingChange('logoHeight', parseInt(e.target.value))}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Logo Position</InputLabel>
                  <Select
                    value={brandingSettings.logoPosition}
                    label="Logo Position"
                    onChange={(e) => handleBrandingChange('logoPosition', e.target.value)}
                  >
                    <MenuItem value="left">Left</MenuItem>
                    <MenuItem value="center">Center</MenuItem>
                    <MenuItem value="right">Right</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" gutterBottom>
              Logo Display Options
            </Typography>
            <FormGroup>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={brandingSettings.showLogoInApp}
                    onChange={(e) => handleBrandingChange('showLogoInApp', e.target.checked)}
                  />
                }
                label="Show in Application"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={brandingSettings.showLogoInReports}
                    onChange={(e) => handleBrandingChange('showLogoInReports', e.target.checked)}
                  />
                }
                label="Show in Reports"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={brandingSettings.showLogoInEmails}
                    onChange={(e) => handleBrandingChange('showLogoInEmails', e.target.checked)}
                  />
                }
                label="Show in Emails"
              />
            </FormGroup>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <ColorIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Color Scheme
            </Typography>

            <Typography variant="subtitle2" gutterBottom>
              Quick Themes
            </Typography>
            <Grid container spacing={1} sx={{ mb: 3 }}>
              {colorThemes.map((theme, index) => (
                <Grid item xs={3} key={index}>
                  <Card
                    sx={{
                      cursor: 'pointer',
                      border: '2px solid',
                      borderColor: 'transparent',
                      '&:hover': { borderColor: 'primary.main' }
                    }}
                    onClick={() => applyColorTheme(theme)}
                  >
                    <CardContent sx={{ p: 1, textAlign: 'center' }}>
                      <Box
                        sx={{
                          height: 30,
                          mb: 1,
                          borderRadius: 1,
                          background: `linear-gradient(45deg, ${theme.primary}, ${theme.secondary})`
                        }}
                      />
                      <Typography variant="caption">{theme.name}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  type="color"
                  label="Primary Color"
                  value={brandingSettings.primaryColor}
                  onChange={(e) => handleBrandingChange('primaryColor', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  type="color"
                  label="Secondary Color"
                  value={brandingSettings.secondaryColor}
                  onChange={(e) => handleBrandingChange('secondaryColor', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  type="color"
                  label="Accent Color"
                  value={brandingSettings.accentColor}
                  onChange={(e) => handleBrandingChange('accentColor', e.target.value)}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card sx={{ mt: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <TextIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Typography
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Font Family</InputLabel>
                  <Select
                    value={brandingSettings.fontFamily}
                    label="Font Family"
                    onChange={(e) => handleBrandingChange('fontFamily', e.target.value)}
                  >
                    {fontOptions.map((font) => (
                      <MenuItem key={font} value={font}>{font}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Font Size</InputLabel>
                  <Select
                    value={brandingSettings.fontSize}
                    label="Font Size"
                    onChange={(e) => handleBrandingChange('fontSize', e.target.value)}
                  >
                    <MenuItem value="small">Small</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="large">Large</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Font Weight</InputLabel>
                  <Select
                    value={brandingSettings.fontWeight}
                    label="Font Weight"
                    onChange={(e) => handleBrandingChange('fontWeight', e.target.value)}
                  >
                    <MenuItem value="light">Light</MenuItem>
                    <MenuItem value="normal">Normal</MenuItem>
                    <MenuItem value="bold">Bold</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderOrganizationSettings = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <BusinessIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Organization Details
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Organization Name"
                  value={organizationSettings.organizationName}
                  onChange={(e) => handleOrganizationChange('organizationName', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Tagline"
                  value={organizationSettings.organizationTagline}
                  onChange={(e) => handleOrganizationChange('organizationTagline', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Description"
                  value={organizationSettings.organizationDescription}
                  onChange={(e) => handleOrganizationChange('organizationDescription', e.target.value)}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card sx={{ mt: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Contact Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Address"
                  value={organizationSettings.address}
                  onChange={(e) => handleOrganizationChange('address', e.target.value)}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={organizationSettings.phone}
                  onChange={(e) => handleOrganizationChange('phone', e.target.value)}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={organizationSettings.email}
                  onChange={(e) => handleOrganizationChange('email', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Website"
                  value={organizationSettings.website}
                  onChange={(e) => handleOrganizationChange('website', e.target.value)}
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
              Legal & Compliance
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Terms of Service URL"
                  value={organizationSettings.termsOfServiceUrl}
                  onChange={(e) => handleOrganizationChange('termsOfServiceUrl', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Privacy Policy URL"
                  value={organizationSettings.privacyPolicyUrl}
                  onChange={(e) => handleOrganizationChange('privacyPolicyUrl', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Cookie Policy URL"
                  value={organizationSettings.cookiePolicyUrl}
                  onChange={(e) => handleOrganizationChange('cookiePolicyUrl', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Copyright Text"
                  value={organizationSettings.copyrightText}
                  onChange={(e) => handleOrganizationChange('copyrightText', e.target.value)}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card sx={{ mt: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Footer Settings
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Custom Footer Text"
              value={organizationSettings.customFooterText}
              onChange={(e) => handleOrganizationChange('customFooterText', e.target.value)}
              sx={{ mb: 2 }}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={organizationSettings.showPoweredBy}
                  onChange={(e) => handleOrganizationChange('showPoweredBy', e.target.checked)}
                />
              }
              label="Show 'Powered by Kleeoh'"
            />
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderDomainSettings = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <DomainIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Custom Domain
            </Typography>
            <Alert severity="info" sx={{ mb: 2 }}>
              Configure your custom domain to provide a fully branded experience to your users.
            </Alert>

            <FormControlLabel
              control={
                <Switch
                  checked={domainSettings.enableCustomDomain}
                  onChange={(e) => handleDomainChange('enableCustomDomain', e.target.checked)}
                />
              }
              label="Enable Custom Domain"
              sx={{ mb: 2 }}
            />

            {domainSettings.enableCustomDomain && (
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Custom Domain"
                    value={domainSettings.customDomain}
                    onChange={(e) => handleDomainChange('customDomain', e.target.value)}
                    placeholder="app.yourdomain.com"
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>SSL Certificate</InputLabel>
                    <Select
                      value={domainSettings.sslCertificate}
                      label="SSL Certificate"
                      onChange={(e) => handleDomainChange('sslCertificate', e.target.value)}
                    >
                      <MenuItem value="auto">Auto-generated (Let's Encrypt)</MenuItem>
                      <MenuItem value="custom">Custom Certificate</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <Alert
                    severity={domainSettings.domainVerificationStatus === 'verified' ? 'success' : 'warning'}
                  >
                    Domain Status: {domainSettings.domainVerificationStatus}
                  </Alert>
                </Grid>
              </Grid>
            )}
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              SEO Settings
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Meta Title"
                  value={domainSettings.metaTitle}
                  onChange={(e) => handleDomainChange('metaTitle', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Meta Description"
                  value={domainSettings.metaDescription}
                  onChange={(e) => handleDomainChange('metaDescription', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Meta Keywords"
                  value={domainSettings.metaKeywords}
                  onChange={(e) => handleDomainChange('metaKeywords', e.target.value)}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card sx={{ mt: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Analytics Integration
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Google Analytics ID"
                  value={domainSettings.googleAnalyticsId}
                  onChange={(e) => handleDomainChange('googleAnalyticsId', e.target.value)}
                  placeholder="GA-XXXXXXXXX-X"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Facebook Pixel ID"
                  value={domainSettings.facebookPixelId}
                  onChange={(e) => handleDomainChange('facebookPixelId', e.target.value)}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderAdvancedSettings = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <StyleIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Custom CSS
            </Typography>
            <Alert severity="warning" sx={{ mb: 2 }}>
              Advanced feature: Custom CSS can override the default styling. Use with caution.
            </Alert>

            <FormControlLabel
              control={
                <Switch
                  checked={brandingSettings.enableCustomCss}
                  onChange={(e) => handleBrandingChange('enableCustomCss', e.target.checked)}
                />
              }
              label="Enable Custom CSS"
              sx={{ mb: 2 }}
            />

            {brandingSettings.enableCustomCss && (
              <TextField
                fullWidth
                multiline
                rows={10}
                label="Custom CSS"
                value={brandingSettings.customCss}
                onChange={(e) => handleBrandingChange('customCss', e.target.value)}
                placeholder="/* Add your custom CSS here */"
                sx={{ fontFamily: 'monospace' }}
              />
            )}
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Favicon Settings
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Button
                  variant="outlined"
                  startIcon={<UploadIcon />}
                  onClick={() => handleLogoUpload('favicon')}
                  fullWidth
                >
                  Upload Favicon (32x32px)
                </Button>
              </Grid>
              <Grid item xs={12}>
                <Button
                  variant="outlined"
                  startIcon={<UploadIcon />}
                  onClick={() => handleLogoUpload('apple-touch')}
                  fullWidth
                >
                  Upload Apple Touch Icon (180x180px)
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Preview & Export
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Button
                  variant="outlined"
                  startIcon={<PreviewIcon />}
                  onClick={() => setPreviewMode(true)}
                  fullWidth
                >
                  Preview Changes
                </Button>
              </Grid>
              <Grid item xs={12}>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  fullWidth
                >
                  Export Theme Configuration
                </Button>
              </Grid>
              <Grid item xs={12}>
                <Button
                  variant="outlined"
                  startIcon={<UploadIcon />}
                  fullWidth
                >
                  Import Theme Configuration
                </Button>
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
            <PaletteIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              WHITE LABEL SETTINGS
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<PreviewIcon />}
              onClick={() => setPreviewMode(!previewMode)}
            >
              {previewMode ? 'Exit Preview' : 'Preview'}
            </Button>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={() => console.log('Saving white label settings...')}
            >
              Save Settings
            </Button>
          </Box>
        </Box>

        {/* Preview Mode Alert */}
        {previewMode && (
          <Alert
            severity="info"
            sx={{ mb: 3 }}
            action={
              <Button color="inherit" size="small" onClick={() => setPreviewMode(false)}>
                Exit Preview
              </Button>
            }
          >
            Preview mode is active. Changes are shown as they would appear to your users.
          </Alert>
        )}

        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs value={activeTab} onChange={handleTabChange}>
            <Tab label="Branding" />
            <Tab label="Organization" />
            <Tab label="Domain & SEO" />
            <Tab label="Advanced" />
          </Tabs>
        </Paper>

        {/* Tab Content */}
        <Box sx={{ mt: 3 }}>
          {activeTab === 0 && renderBrandingSettings()}
          {activeTab === 1 && renderOrganizationSettings()}
          {activeTab === 2 && renderDomainSettings()}
          {activeTab === 3 && renderAdvancedSettings()}
        </Box>
      </Box>
    </MainLayout>
  );
};

export default WhiteLabelSettingsPage;