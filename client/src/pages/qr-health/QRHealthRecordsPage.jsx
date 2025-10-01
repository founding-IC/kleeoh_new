import React, { useState, useRef, useEffect } from 'react';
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
  Avatar,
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
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Fab,
  Drawer,
  Checkbox
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  QrCode as QRIcon,
  CameraAlt as ScannerIcon,
  MobileFriendly as MobileIcon,
  Security as SecurityIcon,
  Share as ShareIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  CloudSync as SyncIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Refresh as RefreshIcon,
  History as HistoryIcon,
  Person as PersonIcon,
  LocalHospital as HospitalIcon,
  MedicalServices as MedicalIcon,
  Assignment as RecordIcon,
  Warning as EmergencyIcon,
  Medication as MedicationIcon,
  EventNote as AppointmentIcon,
  Assessment as LabIcon,
  Image as ImageIcon,
  Lock as LockIcon,
  LockOpen as UnlockIcon,
  PhoneAndroid as PhoneIcon,
  Laptop as DesktopIcon,
  Tablet as TabletIcon,
  Settings as SettingsIcon,
  Notifications as NotificationIcon,
  Verified as VerifiedIcon,
  Warning as WarningIcon,
  Schedule as ScheduleIcon,
  AccessTime as TimeIcon
} from '@mui/icons-material';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';

const QRHealthRecordsPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [generatedQR, setGeneratedQR] = useState(null);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const [scannerActive, setScannerActive] = useState(false);
  const [accessLogs, setAccessLogs] = useState([]);
  const [privacySettings, setPrivacySettings] = useState({
    emergencyAccess: true,
    timeBasedAccess: false,
    locationBasedAccess: false,
    biometricRequired: true,
    autoExpiry: true
  });

  // Mock data
  const mockPatients = [
    {
      id: 'PAT001',
      name: 'John Smith',
      age: 45,
      phone: '+1234567890',
      email: 'john.smith@email.com',
      emergencyContact: 'Jane Smith (+1234567891)',
      bloodType: 'O+',
      allergies: ['Penicillin', 'Nuts'],
      chronicConditions: ['Hypertension', 'Diabetes Type 2'],
      currentMedications: ['Metformin 500mg', 'Lisinopril 10mg'],
      lastUpdated: '2024-03-15',
      qrStatus: 'Active',
      accessLevel: 'Full'
    },
    {
      id: 'PAT002',
      name: 'Sarah Johnson',
      age: 32,
      phone: '+1234567892',
      email: 'sarah.johnson@email.com',
      emergencyContact: 'Mike Johnson (+1234567893)',
      bloodType: 'A+',
      allergies: ['None'],
      chronicConditions: ['None'],
      currentMedications: ['Vitamin D'],
      lastUpdated: '2024-03-14',
      qrStatus: 'Active',
      accessLevel: 'Emergency Only'
    }
  ];

  const mockQRData = {
    qrCode: 'QR_MOCK_123456789',
    patientId: 'PAT001',
    generatedDate: '2024-03-15T10:30:00Z',
    expiryDate: '2024-06-15T10:30:00Z',
    accessLevel: 'Full',
    emergencyData: {
      name: 'John Smith',
      bloodType: 'O+',
      allergies: ['Penicillin', 'Nuts'],
      emergencyContact: 'Jane Smith (+1234567891)',
      criticalConditions: ['Diabetes Type 2'],
      currentMedications: ['Metformin 500mg', 'Lisinopril 10mg']
    },
    securityFeatures: {
      encrypted: true,
      timeRestricted: false,
      locationRestricted: false,
      biometricProtected: true
    }
  };

  const mockAccessLogs = [
    {
      id: 'AL001',
      timestamp: '2024-03-15 14:30:25',
      accessedBy: 'Dr. Wilson',
      facilityId: 'HOSP001',
      facilityName: 'City General Hospital',
      accessType: 'Emergency',
      location: 'Emergency Department',
      deviceInfo: 'Mobile Scanner',
      dataAccessed: ['Basic Info', 'Allergies', 'Current Medications'],
      status: 'Successful'
    },
    {
      id: 'AL002',
      timestamp: '2024-03-14 09:15:42',
      accessedBy: 'Nurse Mary',
      facilityId: 'CLINIC001',
      facilityName: 'Family Health Clinic',
      accessType: 'Routine',
      location: 'OPD',
      deviceInfo: 'Tablet Scanner',
      dataAccessed: ['Full Medical History'],
      status: 'Successful'
    },
    {
      id: 'AL003',
      timestamp: '2024-03-13 16:45:18',
      accessedBy: 'Unknown Device',
      facilityId: 'UNKNOWN',
      facilityName: 'Unknown Location',
      accessType: 'Unauthorized',
      location: 'Unknown',
      deviceInfo: 'Mobile Device',
      dataAccessed: ['Attempted Access'],
      status: 'Blocked'
    }
  ];

  const mockDeviceCompatibility = [
    { device: 'iPhone', version: 'iOS 14+', status: 'Compatible', features: ['Camera', 'Biometric', 'Offline'] },
    { device: 'Android', version: 'Android 8+', status: 'Compatible', features: ['Camera', 'Biometric', 'Offline'] },
    { device: 'iPad', version: 'iPadOS 14+', status: 'Compatible', features: ['Camera', 'Large Display'] },
    { device: 'Web Browser', version: 'Modern browsers', status: 'Limited', features: ['Camera', 'Online Only'] }
  ];

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  const generateQRCode = (patient) => {
    setSelectedPatient(patient);
    setGeneratedQR({
      ...mockQRData,
      patientId: patient.id,
      emergencyData: {
        ...mockQRData.emergencyData,
        name: patient.name,
        bloodType: patient.bloodType,
        allergies: patient.allergies,
        emergencyContact: patient.emergencyContact,
        currentMedications: patient.currentMedications
      }
    });
    setQrDialogOpen(true);
  };

  const QRGenerationTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>
          QR Health Records Generation
        </Typography>
      </Grid>

      {/* Patient Selection */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Select Patient for QR Generation
            </Typography>
            <TextField
              fullWidth
              placeholder="Search patients..."
              InputProps={{
                startAdornment: <PersonIcon sx={{ mr: 1, color: 'text.secondary' }} />
              }}
              sx={{ mb: 2 }}
            />
            <List>
              {mockPatients.map((patient) => (
                <ListItem
                  key={patient.id}
                  button
                  onClick={() => generateQRCode(patient)}
                  sx={{ border: 1, borderColor: 'divider', mb: 1, borderRadius: 1 }}
                >
                  <ListItemIcon>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      {patient.name.split(' ').map(n => n[0]).join('')}
                    </Avatar>
                  </ListItemIcon>
                  <ListItemText
                    primary={patient.name}
                    secondary={`${patient.id} • Age: ${patient.age} • Blood Type: ${patient.bloodType}`}
                  />
                  <Box>
                    <Chip
                      label={patient.qrStatus}
                      size="small"
                      color={patient.qrStatus === 'Active' ? 'success' : 'default'}
                      sx={{ mb: 1, display: 'block' }}
                    />
                    <Chip
                      label={patient.accessLevel}
                      size="small"
                      variant="outlined"
                    />
                  </Box>
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* QR Configuration */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              QR Code Configuration
            </Typography>

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Access Level</InputLabel>
              <Select defaultValue="full">
                <MenuItem value="emergency">Emergency Only</MenuItem>
                <MenuItem value="basic">Basic Information</MenuItem>
                <MenuItem value="full">Full Medical Record</MenuItem>
                <MenuItem value="custom">Custom Access</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Validity Period</InputLabel>
              <Select defaultValue="3months">
                <MenuItem value="1day">24 Hours</MenuItem>
                <MenuItem value="1week">1 Week</MenuItem>
                <MenuItem value="1month">1 Month</MenuItem>
                <MenuItem value="3months">3 Months</MenuItem>
                <MenuItem value="1year">1 Year</MenuItem>
                <MenuItem value="permanent">Permanent</MenuItem>
              </Select>
            </FormControl>

            <Typography variant="subtitle2" gutterBottom>
              Security Options
            </Typography>
            <FormControlLabel
              control={<Switch defaultChecked />}
              label="Encryption Enabled"
            />
            <FormControlLabel
              control={<Switch defaultChecked />}
              label="Biometric Protection"
            />
            <FormControlLabel
              control={<Switch />}
              label="Time-based Access"
            />
            <FormControlLabel
              control={<Switch />}
              label="Location Restrictions"
            />
            <FormControlLabel
              control={<Switch defaultChecked />}
              label="Access Logging"
            />

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" gutterBottom>
              Emergency Data Inclusion
            </Typography>
            <FormControlLabel
              control={<Checkbox defaultChecked />}
              label="Blood Type & Allergies"
            />
            <FormControlLabel
              control={<Checkbox defaultChecked />}
              label="Current Medications"
            />
            <FormControlLabel
              control={<Checkbox defaultChecked />}
              label="Chronic Conditions"
            />
            <FormControlLabel
              control={<Checkbox defaultChecked />}
              label="Emergency Contacts"
            />
            <FormControlLabel
              control={<Checkbox />}
              label="Recent Lab Results"
            />

            <Button
              variant="contained"
              fullWidth
              startIcon={<QRIcon />}
              sx={{ mt: 2 }}
              onClick={() => generateQRCode(mockPatients[0])}
            >
              Generate QR Code
            </Button>
          </CardContent>
        </Card>
      </Grid>

      {/* Generated QR Codes List */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Recently Generated QR Codes
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Patient</TableCell>
                    <TableCell>Generated Date</TableCell>
                    <TableCell>Expiry Date</TableCell>
                    <TableCell>Access Level</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Downloads</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[
                    { patient: 'John Smith', generated: '2024-03-15', expiry: '2024-06-15', level: 'Full', status: 'Active', downloads: 3 },
                    { patient: 'Sarah Johnson', generated: '2024-03-14', expiry: '2024-06-14', level: 'Emergency', status: 'Active', downloads: 1 },
                    { patient: 'Mike Wilson', generated: '2024-03-10', expiry: '2024-06-10', level: 'Basic', status: 'Active', downloads: 2 },
                    { patient: 'Lisa Brown', generated: '2024-03-08', expiry: '2024-03-15', level: 'Full', status: 'Expired', downloads: 5 }
                  ].map((qr, index) => (
                    <TableRow key={index}>
                      <TableCell>{qr.patient}</TableCell>
                      <TableCell>{qr.generated}</TableCell>
                      <TableCell>{qr.expiry}</TableCell>
                      <TableCell>
                        <Chip label={qr.level} size="small" />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={qr.status}
                          size="small"
                          color={qr.status === 'Active' ? 'success' : 'error'}
                        />
                      </TableCell>
                      <TableCell>{qr.downloads}</TableCell>
                      <TableCell>
                        <IconButton size="small">
                          <ViewIcon />
                        </IconButton>
                        <IconButton size="small">
                          <DownloadIcon />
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

      {/* QR Display Dialog */}
      <Dialog open={qrDialogOpen} onClose={() => setQrDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center">
            <QRIcon sx={{ mr: 2 }} />
            QR Health Record - {generatedQR?.emergencyData?.name}
          </Box>
        </DialogTitle>
        <DialogContent>
          {generatedQR && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Box textAlign="center">
                  <Typography variant="h6" gutterBottom>
                    QR Code
                  </Typography>
                  <Paper
                    elevation={3}
                    sx={{
                      width: 200,
                      height: 200,
                      margin: '0 auto',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f0f0f0 75%), linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)',
                      backgroundSize: '20px 20px',
                      backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px'
                    }}
                  >
                    <QRIcon sx={{ fontSize: 120, color: 'primary.main' }} />
                  </Paper>
                  <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                    QR Code: {generatedQR.qrCode}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Emergency Information
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemText
                      primary="Blood Type"
                      secondary={generatedQR.emergencyData.bloodType}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Allergies"
                      secondary={generatedQR.emergencyData.allergies.join(', ')}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Emergency Contact"
                      secondary={generatedQR.emergencyData.emergencyContact}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Current Medications"
                      secondary={generatedQR.emergencyData.currentMedications.join(', ')}
                    />
                  </ListItem>
                </List>

                <Divider sx={{ my: 2 }} />

                <Typography variant="subtitle2" gutterBottom>
                  Security Features
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={1}>
                  {generatedQR.securityFeatures.encrypted && (
                    <Chip label="Encrypted" size="small" color="success" icon={<LockIcon />} />
                  )}
                  {generatedQR.securityFeatures.biometricProtected && (
                    <Chip label="Biometric" size="small" color="info" icon={<VerifiedIcon />} />
                  )}
                  <Chip label={generatedQR.accessLevel} size="small" color="primary" />
                </Box>

                <Typography variant="caption" display="block" sx={{ mt: 2 }}>
                  Valid until: {new Date(generatedQR.expiryDate).toLocaleDateString()}
                </Typography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button startIcon={<DownloadIcon />}>Download PNG</Button>
          <Button startIcon={<PrintIcon />}>Print</Button>
          <Button startIcon={<ShareIcon />}>Share</Button>
          <Button onClick={() => setQrDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );

  const QRScannerTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>
          QR Code Scanner & Access System
        </Typography>
      </Grid>

      {/* Scanner Interface */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              QR Code Scanner
            </Typography>
            <Box
              sx={{
                border: '3px dashed',
                borderColor: scannerActive ? 'success.main' : 'primary.main',
                borderRadius: 2,
                height: 300,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: scannerActive ? 'success.light' : 'background.default',
                cursor: 'pointer'
              }}
              onClick={() => setScannerActive(!scannerActive)}
            >
              <ScannerIcon
                sx={{
                  fontSize: 80,
                  color: scannerActive ? 'success.main' : 'primary.main',
                  mb: 2
                }}
              />
              <Typography variant="h6" gutterBottom>
                {scannerActive ? 'Scanning...' : 'Tap to Start Scanner'}
              </Typography>
              <Typography color="text.secondary" textAlign="center">
                Position QR code within the frame
              </Typography>
              {scannerActive && (
                <LinearProgress sx={{ width: '80%', mt: 2 }} />
              )}
            </Box>

            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Scanner Settings
              </Typography>
              <FormControlLabel
                control={<Switch defaultChecked />}
                label="Auto-focus"
              />
              <FormControlLabel
                control={<Switch defaultChecked />}
                label="Flash/Torch"
              />
              <FormControlLabel
                control={<Switch />}
                label="Continuous Scanning"
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Scanned Information Display */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Patient Information
            </Typography>
            {scannerActive ? (
              <Alert severity="info">
                Scanning QR code... Patient information will appear here
              </Alert>
            ) : (
              <Box>
                <Typography variant="subtitle1" gutterBottom>
                  John Smith (ID: PAT001)
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Age</Typography>
                    <Typography>45 years</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Blood Type</Typography>
                    <Typography>O+</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">Allergies</Typography>
                    <Box display="flex" flexWrap="wrap" gap={1} mt={0.5}>
                      {['Penicillin', 'Nuts'].map((allergy) => (
                        <Chip key={allergy} label={allergy} size="small" color="error" />
                      ))}
                    </Box>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">Current Medications</Typography>
                    <List dense>
                      {['Metformin 500mg', 'Lisinopril 10mg'].map((med) => (
                        <ListItem key={med} sx={{ py: 0 }}>
                          <ListItemIcon>
                            <MedicationIcon fontSize="small" />
                          </ListItemIcon>
                          <ListItemText primary={med} />
                        </ListItem>
                      ))}
                    </List>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">Emergency Contact</Typography>
                    <Typography>Jane Smith (+1234567891)</Typography>
                  </Grid>
                </Grid>

                <Divider sx={{ my: 2 }} />

                <Typography variant="subtitle2" gutterBottom>
                  Access Level: Full Medical Record
                </Typography>
                <Box display="flex" gap={1} mb={2}>
                  <Chip label="Encrypted" size="small" color="success" icon={<LockIcon />} />
                  <Chip label="Verified" size="small" color="info" icon={<VerifiedIcon />} />
                </Box>

                <Button variant="contained" fullWidth sx={{ mb: 1 }}>
                  Access Full Medical Record
                </Button>
                <Button variant="outlined" fullWidth>
                  Emergency Information Only
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Quick Access Panel */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Quick Access Panel
            </Typography>
            <Grid container spacing={2}>
              {[
                { label: 'Emergency Info', icon: <EmergencyIcon />, color: 'error' },
                { label: 'Current Medications', icon: <MedicationIcon />, color: 'primary' },
                { label: 'Allergies', icon: <WarningIcon />, color: 'warning' },
                { label: 'Recent Labs', icon: <LabIcon />, color: 'info' },
                { label: 'Vital Signs', icon: <MedicalIcon />, color: 'success' },
                { label: 'Medical History', icon: <RecordIcon />, color: 'secondary' }
              ].map((item) => (
                <Grid item xs={6} sm={4} md={2} key={item.label}>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={item.icon}
                    color={item.color}
                    sx={{ height: 60, flexDirection: 'column', '& .MuiButton-startIcon': { margin: 0 } }}
                  >
                    <Typography variant="caption">{item.label}</Typography>
                  </Button>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const AccessControlTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>
          Access Control & Security Management
        </Typography>
      </Grid>

      {/* Privacy Settings */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Privacy & Security Settings
            </Typography>
            <List>
              <ListItem>
                <ListItemText
                  primary="Emergency Access Override"
                  secondary="Allow emergency personnel to access critical information without biometric verification"
                />
                <Switch
                  checked={privacySettings.emergencyAccess}
                  onChange={(e) => setPrivacySettings({...privacySettings, emergencyAccess: e.target.checked})}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Time-based Access Control"
                  secondary="Restrict access to specific time periods"
                />
                <Switch
                  checked={privacySettings.timeBasedAccess}
                  onChange={(e) => setPrivacySettings({...privacySettings, timeBasedAccess: e.target.checked})}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Location-based Restrictions"
                  secondary="Limit access to authorized healthcare facilities"
                />
                <Switch
                  checked={privacySettings.locationBasedAccess}
                  onChange={(e) => setPrivacySettings({...privacySettings, locationBasedAccess: e.target.checked})}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Biometric Authentication Required"
                  secondary="Require fingerprint/face ID for access"
                />
                <Switch
                  checked={privacySettings.biometricRequired}
                  onChange={(e) => setPrivacySettings({...privacySettings, biometricRequired: e.target.checked})}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Auto-expiry QR Codes"
                  secondary="Automatically expire QR codes after specified period"
                />
                <Switch
                  checked={privacySettings.autoExpiry}
                  onChange={(e) => setPrivacySettings({...privacySettings, autoExpiry: e.target.checked})}
                />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Access Permissions */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Access Level Permissions
            </Typography>
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>Emergency Access</Typography>
                <Chip label="Always Available" size="small" color="error" sx={{ ml: 'auto', mr: 1 }} />
              </AccordionSummary>
              <AccordionDetails>
                <List dense>
                  <ListItem>
                    <Checkbox defaultChecked />
                    <ListItemText primary="Name & Basic Demographics" />
                  </ListItem>
                  <ListItem>
                    <Checkbox defaultChecked />
                    <ListItemText primary="Blood Type" />
                  </ListItem>
                  <ListItem>
                    <Checkbox defaultChecked />
                    <ListItemText primary="Known Allergies" />
                  </ListItem>
                  <ListItem>
                    <Checkbox defaultChecked />
                    <ListItemText primary="Current Medications" />
                  </ListItem>
                  <ListItem>
                    <Checkbox defaultChecked />
                    <ListItemText primary="Emergency Contacts" />
                  </ListItem>
                  <ListItem>
                    <Checkbox defaultChecked />
                    <ListItemText primary="Critical Medical Conditions" />
                  </ListItem>
                </List>
              </AccordionDetails>
            </Accordion>

            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>Basic Access</Typography>
                <Chip label="Limited Information" size="small" color="warning" sx={{ ml: 'auto', mr: 1 }} />
              </AccordionSummary>
              <AccordionDetails>
                <List dense>
                  <ListItem>
                    <Checkbox defaultChecked />
                    <ListItemText primary="Emergency Information (above)" />
                  </ListItem>
                  <ListItem>
                    <Checkbox defaultChecked />
                    <ListItemText primary="Insurance Information" />
                  </ListItem>
                  <ListItem>
                    <Checkbox />
                    <ListItemText primary="Recent Visits Summary" />
                  </ListItem>
                  <ListItem>
                    <Checkbox />
                    <ListItemText primary="Vaccination Records" />
                  </ListItem>
                </List>
              </AccordionDetails>
            </Accordion>

            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>Full Access</Typography>
                <Chip label="Complete Record" size="small" color="success" sx={{ ml: 'auto', mr: 1 }} />
              </AccordionSummary>
              <AccordionDetails>
                <List dense>
                  <ListItem>
                    <Checkbox defaultChecked />
                    <ListItemText primary="All Basic & Emergency Information" />
                  </ListItem>
                  <ListItem>
                    <Checkbox defaultChecked />
                    <ListItemText primary="Complete Medical History" />
                  </ListItem>
                  <ListItem>
                    <Checkbox defaultChecked />
                    <ListItemText primary="Lab Results & Reports" />
                  </ListItem>
                  <ListItem>
                    <Checkbox defaultChecked />
                    <ListItemText primary="Imaging Studies" />
                  </ListItem>
                  <ListItem>
                    <Checkbox defaultChecked />
                    <ListItemText primary="Consultation Notes" />
                  </ListItem>
                  <ListItem>
                    <Checkbox />
                    <ListItemText primary="Billing Information" />
                  </ListItem>
                </List>
              </AccordionDetails>
            </Accordion>
          </CardContent>
        </Card>
      </Grid>

      {/* Authorized Facilities */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Authorized Healthcare Facilities
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Facility Name</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Location</TableCell>
                    <TableCell>Access Level</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[
                    { name: 'City General Hospital', type: 'Hospital', location: 'Downtown', access: 'Full', status: 'Active' },
                    { name: 'Family Health Clinic', type: 'Clinic', location: 'Suburban', access: 'Basic', status: 'Active' },
                    { name: 'Emergency Medical Center', type: 'Emergency', location: 'Highway', access: 'Emergency', status: 'Active' },
                    { name: 'Dental Care Plus', type: 'Dental', location: 'Mall', access: 'Limited', status: 'Pending' }
                  ].map((facility, index) => (
                    <TableRow key={index}>
                      <TableCell>{facility.name}</TableCell>
                      <TableCell>
                        <Chip label={facility.type} size="small" />
                      </TableCell>
                      <TableCell>{facility.location}</TableCell>
                      <TableCell>
                        <Chip
                          label={facility.access}
                          size="small"
                          color={
                            facility.access === 'Full' ? 'success' :
                            facility.access === 'Basic' ? 'info' :
                            facility.access === 'Emergency' ? 'error' : 'warning'
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={facility.status}
                          size="small"
                          color={facility.status === 'Active' ? 'success' : 'warning'}
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small">
                          <EditIcon />
                        </IconButton>
                        <IconButton size="small">
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <Button startIcon={<AddIcon />} variant="outlined" sx={{ mt: 2 }}>
              Add Authorized Facility
            </Button>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const AccessLogsTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>
          Access Logs & Security Monitoring
        </Typography>
      </Grid>

      {/* Summary Cards */}
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Total Accesses (30 days)
            </Typography>
            <Typography variant="h4">247</Typography>
            <Typography color="success.main" variant="body2">
              +12% from last month
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Emergency Accesses
            </Typography>
            <Typography variant="h4">18</Typography>
            <Typography color="error.main" variant="body2">
              Critical situations
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Blocked Attempts
            </Typography>
            <Typography variant="h4">5</Typography>
            <Typography color="warning.main" variant="body2">
              Security alerts
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Unique Facilities
            </Typography>
            <Typography variant="h4">12</Typography>
            <Typography color="info.main" variant="body2">
              Healthcare providers
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      {/* Access Logs Table */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">
                Recent Access Logs
              </Typography>
              <Box>
                <Button startIcon={<FilterIcon />} sx={{ mr: 1 }}>
                  Filter
                </Button>
                <Button startIcon={<RefreshIcon />}>
                  Refresh
                </Button>
              </Box>
            </Box>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Timestamp</TableCell>
                    <TableCell>Accessed By</TableCell>
                    <TableCell>Facility</TableCell>
                    <TableCell>Access Type</TableCell>
                    <TableCell>Data Accessed</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mockAccessLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">{log.timestamp.split(' ')[0]}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {log.timestamp.split(' ')[1]}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">{log.accessedBy}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {log.deviceInfo}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">{log.facilityName}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {log.location}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={log.accessType}
                          size="small"
                          color={
                            log.accessType === 'Emergency' ? 'error' :
                            log.accessType === 'Routine' ? 'success' : 'warning'
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Tooltip title={log.dataAccessed.join(', ')}>
                          <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                            {log.dataAccessed.join(', ')}
                          </Typography>
                        </Tooltip>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={log.status}
                          size="small"
                          color={log.status === 'Successful' ? 'success' : 'error'}
                          icon={log.status === 'Successful' ? <VerifiedIcon /> : <WarningIcon />}
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small">
                          <ViewIcon />
                        </IconButton>
                        {log.status === 'Blocked' && (
                          <IconButton size="small" color="error">
                            <SecurityIcon />
                          </IconButton>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>

      {/* Security Alerts */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Security Alerts & Notifications
            </Typography>
            <List>
              <ListItem>
                <ListItemIcon>
                  <Badge badgeContent="!" color="error">
                    <SecurityIcon color="error" />
                  </Badge>
                </ListItemIcon>
                <ListItemText
                  primary="Unauthorized Access Attempt"
                  secondary="Unknown device attempted to access QR code from unregistered location - 2024-03-13 16:45"
                />
                <Button size="small" color="error">
                  Investigate
                </Button>
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Badge badgeContent="!" color="warning">
                    <TimeIcon color="warning" />
                  </Badge>
                </ListItemIcon>
                <ListItemText
                  primary="QR Code Expiring Soon"
                  secondary="3 QR codes will expire within 7 days - Consider renewal"
                />
                <Button size="small" color="warning">
                  Review
                </Button>
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Badge badgeContent="✓" color="success">
                    <VerifiedIcon color="success" />
                  </Badge>
                </ListItemIcon>
                <ListItemText
                  primary="Emergency Access Successful"
                  secondary="Patient data accessed during emergency at City General Hospital - 2024-03-15 14:30"
                />
                <Button size="small" color="success">
                  Acknowledge
                </Button>
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const MobileCompatibilityTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>
          Mobile App & Device Compatibility
        </Typography>
      </Grid>

      {/* Mobile App Features */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Mobile App Features
            </Typography>
            <List>
              <ListItem>
                <ListItemIcon><QRIcon color="primary" /></ListItemIcon>
                <ListItemText
                  primary="QR Code Generation"
                  secondary="Generate secure QR codes on-the-go"
                />
              </ListItem>
              <ListItem>
                <ListItemIcon><ScannerIcon color="primary" /></ListItemIcon>
                <ListItemText
                  primary="QR Code Scanner"
                  secondary="Built-in camera scanner with auto-focus"
                />
              </ListItem>
              <ListItem>
                <ListItemIcon><SecurityIcon color="primary" /></ListItemIcon>
                <ListItemText
                  primary="Biometric Security"
                  secondary="Fingerprint and Face ID protection"
                />
              </ListItem>
              <ListItem>
                <ListItemIcon><SyncIcon color="primary" /></ListItemIcon>
                <ListItemText
                  primary="Offline Access"
                  secondary="Emergency information available offline"
                />
              </ListItem>
              <ListItem>
                <ListItemIcon><NotificationIcon color="primary" /></ListItemIcon>
                <ListItemText
                  primary="Real-time Alerts"
                  secondary="Push notifications for access attempts"
                />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Device Compatibility */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Device Compatibility Matrix
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Device</TableCell>
                    <TableCell>Version</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Features</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mockDeviceCompatibility.map((device, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          {device.device === 'iPhone' && <PhoneIcon sx={{ mr: 1 }} />}
                          {device.device === 'Android' && <PhoneIcon sx={{ mr: 1 }} />}
                          {device.device === 'iPad' && <TabletIcon sx={{ mr: 1 }} />}
                          {device.device === 'Web Browser' && <DesktopIcon sx={{ mr: 1 }} />}
                          {device.device}
                        </Box>
                      </TableCell>
                      <TableCell>{device.version}</TableCell>
                      <TableCell>
                        <Chip
                          label={device.status}
                          size="small"
                          color={device.status === 'Compatible' ? 'success' : 'warning'}
                        />
                      </TableCell>
                      <TableCell>
                        <Box display="flex" flexWrap="wrap" gap={0.5}>
                          {device.features.map((feature) => (
                            <Chip key={feature} label={feature} size="small" variant="outlined" />
                          ))}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>

      {/* Download Links */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Download Mobile Applications
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} md={3}>
                <Paper
                  elevation={2}
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    cursor: 'pointer',
                    '&:hover': { elevation: 4 }
                  }}
                >
                  <PhoneIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    iOS App
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    iPhone & iPad
                  </Typography>
                  <Button variant="contained" fullWidth>
                    App Store
                  </Button>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Paper
                  elevation={2}
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    cursor: 'pointer',
                    '&:hover': { elevation: 4 }
                  }}
                >
                  <PhoneIcon sx={{ fontSize: 48, color: 'success.main', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    Android App
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Android Devices
                  </Typography>
                  <Button variant="contained" fullWidth color="success">
                    Google Play
                  </Button>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Paper
                  elevation={2}
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    cursor: 'pointer',
                    '&:hover': { elevation: 4 }
                  }}
                >
                  <DesktopIcon sx={{ fontSize: 48, color: 'info.main', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    Web App
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Desktop & Mobile Browser
                  </Typography>
                  <Button variant="contained" fullWidth color="info">
                    Launch App
                  </Button>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Paper
                  elevation={2}
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    cursor: 'pointer',
                    '&:hover': { elevation: 4 }
                  }}
                >
                  <HospitalIcon sx={{ fontSize: 48, color: 'secondary.main', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    Hospital Portal
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Healthcare Providers
                  </Typography>
                  <Button variant="contained" fullWidth color="secondary">
                    Provider Login
                  </Button>
                </Paper>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      {/* Setup Instructions */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Setup Instructions
            </Typography>
            <Stepper orientation="vertical">
              <Step active>
                <StepLabel>Download the mobile app</StepLabel>
                <StepContent>
                  <Typography>
                    Download the QR Health Records app from your device's app store
                  </Typography>
                </StepContent>
              </Step>
              <Step active>
                <StepLabel>Create your health profile</StepLabel>
                <StepContent>
                  <Typography>
                    Sign up with your medical record number and verify your identity
                  </Typography>
                </StepContent>
              </Step>
              <Step active>
                <StepLabel>Set up biometric security</StepLabel>
                <StepContent>
                  <Typography>
                    Enable fingerprint or face recognition for secure access
                  </Typography>
                </StepContent>
              </Step>
              <Step active>
                <StepLabel>Generate your QR code</StepLabel>
                <StepContent>
                  <Typography>
                    Create your personalized QR code with your preferred privacy settings
                  </Typography>
                </StepContent>
              </Step>
              <Step active>
                <StepLabel>Share with healthcare providers</StepLabel>
                <StepContent>
                  <Typography>
                    Provide your QR code to authorized healthcare facilities
                  </Typography>
                </StepContent>
              </Step>
            </Stepper>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const tabs = [
    { label: 'QR Generation', icon: <QRIcon /> },
    { label: 'QR Scanner', icon: <ScannerIcon /> },
    { label: 'Access Control', icon: <SecurityIcon /> },
    { label: 'Access Logs', icon: <HistoryIcon /> },
    { label: 'Mobile Compatibility', icon: <MobileIcon /> },
    { label: 'System Integration', icon: <SyncIcon /> }
  ];

  return (
    <FeatureFlag feature="qr_health_records">
      <SubscriptionGate requiredTier="professional">
        <Box sx={{ width: '100%' }}>
          <AppBar position="static" color="default" elevation={1}>
            <Toolbar>
              <QRIcon sx={{ mr: 2, color: 'primary.main' }} />
              <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                Mobile QR Health Records System
              </Typography>
              <Chip
                label="Secure"
                color="success"
                size="small"
                icon={<SecurityIcon />}
                sx={{ mr: 2 }}
              />
              <Button startIcon={<DownloadIcon />} sx={{ mr: 1 }}>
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
            {QRGenerationTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={1}>
            {QRScannerTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={2}>
            {AccessControlTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={3}>
            {AccessLogsTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={4}>
            {MobileCompatibilityTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={5}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      System Integration & API Management
                    </Typography>
                    <Alert severity="info">
                      Advanced system integration features including EMR/EHR synchronization,
                      third-party healthcare system APIs, and blockchain-based record verification
                      will be implemented for seamless healthcare ecosystem integration.
                    </Alert>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>
        </Box>
      </SubscriptionGate>
    </FeatureFlag>
  );
};

export default QRHealthRecordsPage;