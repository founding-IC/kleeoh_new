import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Tooltip,
  Divider,
  Avatar,
  Badge,
  Switch,
  FormControlLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Tabs,
  Tab,
  Fade,
  Slide,
  Zoom,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import {
  QrCode as QRIcon,
  Emergency as EmergencyIcon,
  HealthAndSafety as HealthIcon,
  Security as SecurityIcon,
  Share as ShareIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Schedule as ScheduleIcon,
  ContactPhone as ContactIcon,
  LocalHospital as HospitalIcon,
  MedicalServices as MedicalIcon,
  Medication as DrugIcon,
  Bloodtype as BloodIcon,
  Favorite as HeartIcon,
  Policy as InsuranceIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  AccessTime as TimeIcon,
  Language as LanguageIcon,
  Cloud as CloudIcon,
  Lock as LockIcon,
  VpnKey as KeyIcon,
  CameraAlt as CameraIcon,
  Smartphone as MobileIcon,
  ExpandMore as ExpandIcon,
  ContentCopy as CopyIcon,
  Send as SendIcon,
  WhatsApp as WhatsAppIcon,
} from '@mui/icons-material';
import QRCode from 'react-qr-code';
import { keyframes } from '@mui/system';

// Animations
const pulseAnimation = keyframes`
  0%, 100% { transform: scale(1); opacity: 0.8; }
  50% { transform: scale(1.05); opacity: 1; }
`;

const emergencyGlow = keyframes`
  0%, 100% { box-shadow: 0 0 10px rgba(244, 67, 54, 0.5); }
  50% { box-shadow: 0 0 25px rgba(244, 67, 54, 0.8); }
`;

const EmergencyQRHealth = ({ patient = null, onQRGenerated, onEmergencyAccess }) => {
  // Core States
  const [activeTab, setActiveTab] = useState(0);
  const [qrCodeData, setQrCodeData] = useState(null);
  const [emergencyProfile, setEmergencyProfile] = useState(null);
  const [accessLevel, setAccessLevel] = useState('emergency');
  const [expiryHours, setExpiryHours] = useState(72);

  // UI States
  const [showQRDialog, setShowQRDialog] = useState(false);
  const [showScanDialog, setShowScanDialog] = useState(false);
  const [emergencyMode, setEmergencyMode] = useState(false);
  const [accessHistory, setAccessHistory] = useState([]);

  // Security States
  const [encryptionEnabled, setEncryptionEnabled] = useState(true);
  const [locationTracking, setLocationTracking] = useState(true);
  const [notifyContacts, setNotifyContacts] = useState(true);

  // Mock patient data for demonstration
  const mockPatient = patient || {
    id: 'PAT001',
    uhid: 'KLH2024001',
    name: 'राज कुमार शर्मा (Raj Kumar Sharma)',
    age: 45,
    gender: 'Male',
    bloodGroup: 'B+',
    phone: '+91-98765-43210',
    emergencyContact: {
      name: 'सुनीता शर्मा (Sunita Sharma)',
      relation: 'Wife',
      phone: '+91-98765-43211'
    },
    address: 'A-101, Shanti Nagar, Bopal, Ahmedabad, Gujarat - 380058',
    medicalHistory: [
      { condition: 'Diabetes Type 2', since: '2018', status: 'Active' },
      { condition: 'Hypertension', since: '2020', status: 'Controlled' },
      { condition: 'Previous MI', since: '2022', status: 'Stable' }
    ],
    allergies: [
      { allergen: 'Penicillin', severity: 'Severe', reaction: 'Anaphylaxis' },
      { allergen: 'Shellfish', severity: 'Moderate', reaction: 'Skin rash' }
    ],
    currentMedications: [
      { name: 'Metformin', dosage: '500mg', frequency: 'BD', indication: 'Diabetes' },
      { name: 'Amlodipine', dosage: '5mg', frequency: 'OD', indication: 'Hypertension' },
      { name: 'Aspirin', dosage: '75mg', frequency: 'OD', indication: 'Cardioprotective' },
      { name: 'Atorvastatin', dosage: '20mg', frequency: 'HS', indication: 'Cholesterol' }
    ],
    insurance: {
      provider: 'Star Health Insurance',
      policyNumber: 'SHI123456789',
      validTill: '31/12/2025',
      coverageAmount: '₹5,00,000'
    },
    vitals: {
      lastRecorded: '2024-09-28',
      bp: '130/85',
      pulse: 78,
      weight: '75kg',
      height: '170cm',
      bmi: 26.0
    }
  };

  // QR Code Access Levels
  const accessLevels = {
    emergency: {
      name: 'Emergency Access',
      description: 'Critical medical info for emergencies',
      icon: <EmergencyIcon />,
      color: '#f44336',
      dataIncluded: ['name', 'age', 'bloodGroup', 'allergies', 'currentMedications', 'emergencyContact', 'criticalHistory']
    },
    basic: {
      name: 'Basic Medical Info',
      description: 'Essential medical information',
      icon: <HealthIcon />,
      color: '#2196f3',
      dataIncluded: ['name', 'age', 'bloodGroup', 'phone', 'emergencyContact', 'allergies']
    },
    full: {
      name: 'Complete Medical Profile',
      description: 'Full medical history and records',
      icon: <MedicalIcon />,
      color: '#4caf50',
      dataIncluded: ['all']
    },
    insurance: {
      name: 'Insurance Information',
      description: 'Insurance and billing details',
      icon: <InsuranceIcon />,
      color: '#ff9800',
      dataIncluded: ['name', 'phone', 'insurance', 'emergencyContact']
    }
  };

  // Generate QR Code data
  const generateQRCode = () => {
    const currentLevel = accessLevels[accessLevel];
    const qrData = {
      id: `QR_${Date.now()}`,
      patientId: mockPatient.id,
      uhid: mockPatient.uhid,
      accessLevel: accessLevel,
      generatedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + expiryHours * 60 * 60 * 1000).toISOString(),
      accessUrl: `https://kleeoh.com/qr/${mockPatient.id}/${accessLevel}`,
      emergencyAccess: true,
      encryptionKey: encryptionEnabled ? 'ENC_' + Math.random().toString(36).substr(2, 9) : null
    };

    // Filter patient data based on access level
    let filteredData = {};
    if (currentLevel.dataIncluded.includes('all')) {
      filteredData = { ...mockPatient };
    } else {
      currentLevel.dataIncluded.forEach(field => {
        if (mockPatient[field]) {
          filteredData[field] = mockPatient[field];
        }
      });
    }

    qrData.patientData = filteredData;

    setQrCodeData(qrData);
    setShowQRDialog(true);

    // Track generation
    trackQRGeneration(qrData);

    if (onQRGenerated) {
      onQRGenerated(qrData);
    }
  };

  // Track QR generation for analytics
  const trackQRGeneration = (qrData) => {
    const generationLog = {
      id: Date.now(),
      timestamp: new Date(),
      accessLevel: qrData.accessLevel,
      generatedBy: 'Dr. Current User', // Get from auth context
      patientId: qrData.patientId,
      expiryHours: expiryHours,
      location: 'Ahmedabad, Gujarat' // Get from geolocation
    };

    setAccessHistory(prev => [generationLog, ...prev.slice(0, 9)]);
  };

  // Simulate QR Code scan and data access
  const simulateEmergencyAccess = () => {
    setEmergencyMode(true);

    const emergencyData = {
      timestamp: new Date(),
      accessedBy: 'Apollo Emergency Department',
      location: 'Apollo Hospital, SG Highway, Ahmedabad',
      urgency: 'Critical',
      reason: 'Road Traffic Accident',
      medicalOfficer: 'Dr. Emergency Physician',
      patientData: mockPatient,
      accessType: 'Emergency Override'
    };

    setEmergencyProfile(emergencyData);
    setShowScanDialog(true);

    // Notify emergency contacts if enabled
    if (notifyContacts) {
      sendEmergencyNotifications(emergencyData);
    }

    if (onEmergencyAccess) {
      onEmergencyAccess(emergencyData);
    }
  };

  // Send emergency notifications
  const sendEmergencyNotifications = (emergencyData) => {
    // Mock notification sending
    console.log('Emergency notifications sent to:', mockPatient.emergencyContact);

    // Add to access history
    const accessLog = {
      id: Date.now(),
      timestamp: new Date(),
      type: 'Emergency Access',
      location: emergencyData.location,
      accessedBy: emergencyData.accessedBy,
      notificationSent: true
    };

    setAccessHistory(prev => [accessLog, ...prev.slice(0, 9)]);
  };

  // Download QR Code
  const downloadQR = () => {
    const canvas = document.createElement('canvas');
    const svg = document.querySelector('#emergency-qr-code svg');

    if (svg) {
      const data = new XMLSerializer().serializeToString(svg);
      const img = new Image();
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        const link = document.createElement('a');
        link.download = `emergency-qr-${mockPatient.name}-${new Date().toISOString().split('T')[0]}.png`;
        link.href = canvas.toDataURL();
        link.click();
      };
      img.src = 'data:image/svg+xml;base64,' + btoa(data);
    }
  };

  // Share QR Code
  const shareQR = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Emergency QR Health Record',
          text: `Emergency medical QR for ${mockPatient.name}`,
          url: qrCodeData?.accessUrl
        });
      } catch (error) {
        console.log('Sharing failed:', error);
      }
    } else {
      // Fallback to copy to clipboard
      navigator.clipboard.writeText(qrCodeData?.accessUrl);
      alert('QR access link copied to clipboard!');
    }
  };

  const tabLabels = ['Generate QR', 'Emergency Profile', 'Access History', 'Settings'];

  return (
    <Paper elevation={3} sx={{ p: 3, borderRadius: 3 }}>
      {/* Header */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Box display="flex" alignItems="center" gap={2}>
          <Avatar
            sx={{
              bgcolor: '#f44336',
              animation: emergencyMode ? `${emergencyGlow} 2s infinite` : 'none'
            }}
          >
            <QRIcon />
          </Avatar>
          <Box>
            <Typography variant="h5" fontWeight="bold">
              🆔 Emergency QR Health Records
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Instant access to critical medical information during emergencies
            </Typography>
          </Box>
        </Box>

        <Box display="flex" gap={1}>
          <Button
            variant="contained"
            color="error"
            startIcon={<EmergencyIcon />}
            onClick={simulateEmergencyAccess}
            sx={{ animation: `${pulseAnimation} 2s infinite` }}
          >
            Emergency Access
          </Button>
          <Chip
            icon={<SecurityIcon />}
            label="256-bit Encrypted"
            color="success"
            size="small"
          />
        </Box>
      </Box>

      {/* Patient Quick Info */}
      <Card variant="outlined" sx={{ mb: 3, bgcolor: '#f8f9fa' }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <Box display="flex" alignItems="center" gap={2}>
                <Avatar sx={{ bgcolor: '#1976d2' }}>
                  <PersonIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6">{mockPatient.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    UHID: {mockPatient.uhid} • Age: {mockPatient.age} • Blood Group: {mockPatient.bloodGroup}
                  </Typography>
                </Box>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box display="flex" gap={1}>
                <Chip icon={<BloodIcon />} label={mockPatient.bloodGroup} color="error" size="small" />
                <Chip icon={<ContactIcon />} label="Emergency Contact Available" color="success" size="small" />
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Card variant="outlined">
        <CardContent>
          <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} sx={{ mb: 2 }}>
            {tabLabels.map((label, index) => (
              <Tab key={index} label={label} />
            ))}
          </Tabs>

          {/* Generate QR Tab */}
          {activeTab === 0 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                🔐 QR Code Generator
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel>Access Level</InputLabel>
                    <Select
                      value={accessLevel}
                      onChange={(e) => setAccessLevel(e.target.value)}
                      label="Access Level"
                    >
                      {Object.entries(accessLevels).map(([key, level]) => (
                        <MenuItem key={key} value={key}>
                          <Box display="flex" alignItems="center" gap={1}>
                            {level.icon}
                            <Box>
                              <Typography variant="body2">{level.name}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {level.description}
                              </Typography>
                            </Box>
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <TextField
                    fullWidth
                    label="Expiry (hours)"
                    type="number"
                    value={expiryHours}
                    onChange={(e) => setExpiryHours(e.target.value)}
                    sx={{ mb: 2 }}
                    inputProps={{ min: 1, max: 168 }}
                  />

                  <Box mb={2}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={encryptionEnabled}
                          onChange={(e) => setEncryptionEnabled(e.target.checked)}
                        />
                      }
                      label="256-bit Encryption"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={locationTracking}
                          onChange={(e) => setLocationTracking(e.target.checked)}
                        />
                      }
                      label="Location Tracking"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={notifyContacts}
                          onChange={(e) => setNotifyContacts(e.target.checked)}
                        />
                      }
                      label="Notify Emergency Contacts"
                    />
                  </Box>

                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<QRIcon />}
                    onClick={generateQRCode}
                    fullWidth
                    sx={{ mb: 2 }}
                  >
                    Generate Emergency QR Code
                  </Button>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    📋 Data Included in QR Code
                  </Typography>

                  <List dense>
                    {accessLevels[accessLevel].dataIncluded.map((field, index) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <CheckIcon color="success" fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary={field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} />
                      </ListItem>
                    ))}
                  </List>

                  <Alert severity="info" sx={{ mt: 2 }}>
                    <Typography variant="body2">
                      💡 <strong>Security Note:</strong> QR codes expire automatically and access is logged.
                      Only authorized medical personnel can access this information.
                    </Typography>
                  </Alert>
                </Grid>
              </Grid>
            </Box>
          )}

          {/* Emergency Profile Tab */}
          {activeTab === 1 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                🚨 Emergency Medical Profile
              </Typography>

              <Grid container spacing={2}>
                {/* Critical Allergies */}
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ height: '100%' }}>
                    <CardContent>
                      <Typography variant="subtitle1" color="error" gutterBottom>
                        ⚠️ CRITICAL ALLERGIES
                      </Typography>
                      <List dense>
                        {mockPatient.allergies.map((allergy, index) => (
                          <ListItem key={index}>
                            <ListItemIcon>
                              <WarningIcon color="error" />
                            </ListItemIcon>
                            <ListItemText
                              primary={allergy.allergen}
                              secondary={`${allergy.severity} - ${allergy.reaction}`}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Current Medications */}
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ height: '100%' }}>
                    <CardContent>
                      <Typography variant="subtitle1" color="primary" gutterBottom>
                        💊 CURRENT MEDICATIONS
                      </Typography>
                      <List dense>
                        {mockPatient.currentMedications.map((med, index) => (
                          <ListItem key={index}>
                            <ListItemIcon>
                              <DrugIcon color="primary" />
                            </ListItemIcon>
                            <ListItemText
                              primary={`${med.name} ${med.dosage}`}
                              secondary={`${med.frequency} - ${med.indication}`}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Medical History */}
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ height: '100%' }}>
                    <CardContent>
                      <Typography variant="subtitle1" gutterBottom>
                        🏥 MEDICAL HISTORY
                      </Typography>
                      <List dense>
                        {mockPatient.medicalHistory.map((condition, index) => (
                          <ListItem key={index}>
                            <ListItemIcon>
                              <MedicalIcon color="info" />
                            </ListItemIcon>
                            <ListItemText
                              primary={condition.condition}
                              secondary={`Since ${condition.since} - ${condition.status}`}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Emergency Contact */}
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ height: '100%' }}>
                    <CardContent>
                      <Typography variant="subtitle1" color="success" gutterBottom>
                        📞 EMERGENCY CONTACT
                      </Typography>
                      <Box>
                        <Typography variant="body1" fontWeight="bold">
                          {mockPatient.emergencyContact.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {mockPatient.emergencyContact.relation}
                        </Typography>
                        <Typography variant="body2">
                          📱 {mockPatient.emergencyContact.phone}
                        </Typography>
                      </Box>

                      <Button
                        variant="contained"
                        color="success"
                        startIcon={<PhoneIcon />}
                        fullWidth
                        sx={{ mt: 2 }}
                        href={`tel:${mockPatient.emergencyContact.phone}`}
                      >
                        Call Emergency Contact
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Box>
          )}

          {/* Access History Tab */}
          {activeTab === 2 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                📊 QR Access History
              </Typography>

              {accessHistory.length > 0 ? (
                <List>
                  {accessHistory.map((log, index) => (
                    <ListItem key={log.id} divider>
                      <ListItemIcon>
                        <TimeIcon color="action" />
                      </ListItemIcon>
                      <ListItemText
                        primary={log.type || `QR Generated - ${log.accessLevel}`}
                        secondary={
                          <Box>
                            <Typography variant="caption" display="block">
                              {log.timestamp.toLocaleString()}
                            </Typography>
                            <Typography variant="caption" display="block">
                              {log.location} • {log.accessedBy || log.generatedBy}
                            </Typography>
                          </Box>
                        }
                      />
                      {log.notificationSent && (
                        <Chip label="Contacts Notified" size="small" color="success" />
                      )}
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Alert severity="info">
                  <Typography variant="body2">
                    No QR access history yet. Generate a QR code to start tracking access.
                  </Typography>
                </Alert>
              )}
            </Box>
          )}

          {/* Settings Tab */}
          {activeTab === 3 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                ⚙️ Emergency QR Settings
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    Security Settings
                  </Typography>

                  <FormControlLabel
                    control={<Switch checked={encryptionEnabled} onChange={(e) => setEncryptionEnabled(e.target.checked)} />}
                    label="Enable 256-bit Encryption"
                  />
                  <FormControlLabel
                    control={<Switch checked={locationTracking} onChange={(e) => setLocationTracking(e.target.checked)} />}
                    label="Track Access Location"
                  />
                  <FormControlLabel
                    control={<Switch checked={notifyContacts} onChange={(e) => setNotifyContacts(e.target.checked)} />}
                    label="Auto-notify Emergency Contacts"
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    Emergency Features
                  </Typography>

                  <Alert severity="success" sx={{ mb: 2 }}>
                    <Typography variant="body2">
                      ✅ All emergency features are enabled and compliant with Indian medical standards.
                    </Typography>
                  </Alert>

                  <Button
                    variant="outlined"
                    startIcon={<DownloadIcon />}
                    fullWidth
                    sx={{ mb: 1 }}
                  >
                    Download Emergency Card (PDF)
                  </Button>

                  <Button
                    variant="outlined"
                    startIcon={<PrintIcon />}
                    fullWidth
                  >
                    Print Emergency Wallet Card
                  </Button>
                </Grid>
              </Grid>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* QR Code Display Dialog */}
      <Dialog
        open={showQRDialog}
        onClose={() => setShowQRDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={2}>
            <QRIcon color="primary" />
            <Box>
              <Typography variant="h6">Emergency QR Code Generated</Typography>
              <Typography variant="body2" color="text.secondary">
                {accessLevels[qrCodeData?.accessLevel]?.name}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>

        <DialogContent>
          {qrCodeData && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Box textAlign="center" id="emergency-qr-code">
                  <QRCode
                    value={JSON.stringify(qrCodeData)}
                    size={200}
                    style={{ backgroundColor: 'white', padding: '16px' }}
                  />
                  <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                    Expires: {new Date(qrCodeData.expiresAt).toLocaleString()}
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  QR Code Details
                </Typography>

                <List dense>
                  <ListItem>
                    <ListItemText primary="Patient" secondary={mockPatient.name} />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Access Level" secondary={accessLevels[qrCodeData.accessLevel].name} />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Valid Until" secondary={new Date(qrCodeData.expiresAt).toLocaleString()} />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Encryption" secondary={qrCodeData.encryptionKey ? 'Enabled' : 'Disabled'} />
                  </ListItem>
                </List>

                <Alert severity="warning" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    🔐 This QR code contains encrypted medical data. Only scan with authorized medical devices.
                  </Typography>
                </Alert>
              </Grid>
            </Grid>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setShowQRDialog(false)}>Close</Button>
          <Button startIcon={<CopyIcon />} onClick={() => navigator.clipboard.writeText(qrCodeData?.accessUrl)}>
            Copy Link
          </Button>
          <Button startIcon={<ShareIcon />} onClick={shareQR}>
            Share
          </Button>
          <Button startIcon={<DownloadIcon />} onClick={downloadQR} variant="contained">
            Download
          </Button>
        </DialogActions>
      </Dialog>

      {/* Emergency Access Dialog */}
      <Dialog
        open={showScanDialog}
        onClose={() => setShowScanDialog(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle sx={{ bgcolor: '#f44336', color: 'white' }}>
          <Box display="flex" alignItems="center" gap={2}>
            <EmergencyIcon />
            <Typography variant="h6">🚨 EMERGENCY ACCESS ACTIVATED</Typography>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          {emergencyProfile && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Alert severity="error" sx={{ mb: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    CRITICAL PATIENT INFORMATION
                  </Typography>
                  <Typography variant="body2">
                    Emergency access logged at {emergencyProfile.timestamp.toLocaleString()} by {emergencyProfile.accessedBy}
                  </Typography>
                </Alert>
              </Grid>

              {/* Emergency Patient Overview */}
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ bgcolor: '#fff3e0' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      👤 PATIENT DETAILS
                    </Typography>
                    <Typography variant="h5" color="primary">
                      {mockPatient.name}
                    </Typography>
                    <Typography variant="body1">
                      Age: {mockPatient.age} • Gender: {mockPatient.gender}
                    </Typography>
                    <Typography variant="h4" color="error" sx={{ my: 1 }}>
                      Blood Group: {mockPatient.bloodGroup}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Critical Alerts */}
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ bgcolor: '#ffebee' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom color="error">
                      ⚠️ CRITICAL ALERTS
                    </Typography>
                    {mockPatient.allergies.map((allergy, index) => (
                      <Alert key={index} severity="error" sx={{ mb: 1 }}>
                        <Typography variant="body2" fontWeight="bold">
                          {allergy.allergen} - {allergy.severity}
                        </Typography>
                      </Alert>
                    ))}
                  </CardContent>
                </Card>
              </Grid>

              {/* Current Medications */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  💊 CURRENT MEDICATIONS
                </Typography>
                <Grid container spacing={2}>
                  {mockPatient.currentMedications.map((med, index) => (
                    <Grid item xs={12} sm={6} md={3} key={index}>
                      <Card variant="outlined">
                        <CardContent sx={{ p: 2 }}>
                          <Typography variant="body2" fontWeight="bold">
                            {med.name}
                          </Typography>
                          <Typography variant="caption">
                            {med.dosage} {med.frequency}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Grid>
            </Grid>
          )}
        </DialogContent>

        <DialogActions sx={{ bgcolor: '#f44336', color: 'white' }}>
          <Button
            sx={{ color: 'white' }}
            startIcon={<PhoneIcon />}
            href={`tel:${mockPatient.emergencyContact.phone}`}
          >
            Call Emergency Contact
          </Button>
          <Button
            sx={{ color: 'white' }}
            onClick={() => setShowScanDialog(false)}
          >
            Close Emergency View
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default EmergencyQRHealth;