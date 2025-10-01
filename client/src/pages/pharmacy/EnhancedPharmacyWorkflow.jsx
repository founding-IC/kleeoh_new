/**
 * ENHANCED PHARMACY WORKFLOW
 * Comprehensive pharmacy management with barcode scanning and drug interactions
 *
 * Features:
 * - Integrated barcode scanning for inventory and dispensing
 * - Real-time drug interaction checking
 * - Prescription verification and processing
 * - Inventory management with expiry tracking
 * - Patient medication history
 * - Automated alerts and notifications
 * - Mobile-optimized dispensing workflow
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  IconButton,
  Badge,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Avatar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Tabs,
  Tab,
  AppBar,
  Toolbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
  useTheme,
  useMediaQuery,
  CircularProgress,
  Tooltip,
  Stepper,
  Step,
  StepLabel,
  StepContent
} from '@mui/material';
import {
  QrCodeScanner as ScanIcon,
  LocalPharmacy as PharmacyIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Assignment as PrescriptionIcon,
  Inventory as InventoryIcon,
  Person as PatientIcon,
  Schedule as ExpiryIcon,
  Notifications as AlertIcon,
  Print as PrintIcon,
  Save as SaveIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Search as SearchIcon,
  ExpandMore as ExpandMoreIcon,
  Camera as CameraIcon,
  Security as VerifyIcon,
  Receipt as ReceiptIcon,
  History as HistoryIcon,
  Refresh as RefreshIcon,
  Warning as EmergencyIcon,
  Science as InteractionIcon,
  LocationOn as LocationIcon,
  Timer as TimerIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import BarcodeScanner from '../../components/pharmacy/BarcodeScanner';
import DrugInteractionChecker from '../../components/pharmacy/DrugInteractionChecker';
import { MainLayout } from '../../components/layout';

const EnhancedPharmacyWorkflow = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // State management
  const [activeTab, setActiveTab] = useState(0);
  const [showScanner, setShowScanner] = useState(false);
  const [scanType, setScanType] = useState('medication');
  const [currentPrescription, setCurrentPrescription] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [medications, setMedications] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [interactions, setInteractions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [dispensingStep, setDispensingStep] = useState(0);
  const [showInteractionChecker, setShowInteractionChecker] = useState(false);

  // Load initial data
  useEffect(() => {
    loadPharmacyData();
  }, []);

  const loadPharmacyData = async () => {
    // Mock data for demonstration
    setInventory([
      {
        id: 1,
        name: 'Paracetamol 500mg',
        barcode: '123456789012',
        currentStock: 150,
        minStock: 50,
        expiryDate: '2025-12-31',
        batchNumber: 'B2024001',
        location: 'A-1-2',
        price: 5.99,
        alerts: []
      },
      {
        id: 2,
        name: 'Amoxicillin 250mg',
        barcode: '987654321098',
        currentStock: 25,
        minStock: 30,
        expiryDate: '2024-06-30',
        batchNumber: 'A2024002',
        location: 'B-2-1',
        price: 12.50,
        alerts: ['LOW_STOCK', 'EXPIRES_SOON']
      }
    ]);

    setPrescriptions([
      {
        id: 1,
        prescriptionNumber: 'RX001',
        patientName: 'John Doe',
        patientId: 'PAT001',
        doctorName: 'Dr. Smith',
        date: '2024-01-20',
        status: 'pending',
        medications: [
          {
            name: 'Paracetamol 500mg',
            dosage: '500mg',
            frequency: 'Every 6 hours',
            quantity: 20,
            duration: '5 days'
          }
        ],
        priority: 'normal'
      },
      {
        id: 2,
        prescriptionNumber: 'RX002',
        patientName: 'Jane Smith',
        patientId: 'PAT002',
        doctorName: 'Dr. Johnson',
        date: '2024-01-20',
        status: 'ready',
        medications: [
          {
            name: 'Amoxicillin 250mg',
            dosage: '250mg',
            frequency: 'Three times daily',
            quantity: 21,
            duration: '7 days'
          },
          {
            name: 'Paracetamol 500mg',
            dosage: '500mg',
            frequency: 'As needed',
            quantity: 10,
            duration: 'PRN'
          }
        ],
        priority: 'urgent'
      }
    ]);

    setAlerts([
      {
        id: 1,
        type: 'stock',
        message: 'Amoxicillin 250mg - Low stock (25 units)',
        severity: 'warning',
        time: '10 min ago'
      },
      {
        id: 2,
        type: 'expiry',
        message: 'Amoxicillin 250mg - Expires in 5 months',
        severity: 'info',
        time: '1 hour ago'
      }
    ]);
  };

  /**
   * Handle barcode scan result
   */
  const handleScanResult = (result) => {
    console.log('Scan result:', result);

    if (result.status === 'success' && result.data) {
      switch (scanType) {
        case 'medication':
          handleMedicationScanned(result.data);
          break;
        case 'inventory':
          handleInventoryScanned(result.data);
          break;
        case 'prescription':
          handlePrescriptionScanned(result.data);
          break;
        default:
          break;
      }
    }

    setShowScanner(false);
  };

  /**
   * Handle medication scanned during dispensing
   */
  const handleMedicationScanned = (medicationData) => {
    // Add to current medications for interaction checking
    const newMedication = {
      name: medicationData.name,
      strength: medicationData.strength,
      barcode: medicationData.barcode || 'scanned'
    };

    setMedications(prev => [...prev, newMedication]);

    // Show success alert
    setAlerts(prev => [{
      id: Date.now(),
      type: 'success',
      message: `${medicationData.name} scanned successfully`,
      severity: 'success',
      time: 'Just now'
    }, ...prev]);

    // Auto-open interaction checker if multiple medications
    if (medications.length > 0) {
      setShowInteractionChecker(true);
    }
  };

  /**
   * Handle inventory item scanned
   */
  const handleInventoryScanned = (inventoryData) => {
    // Update inventory or add new item
    const existingIndex = inventory.findIndex(item => item.barcode === inventoryData.barcode);

    if (existingIndex >= 0) {
      // Update existing item
      setInventory(prev => prev.map((item, index) =>
        index === existingIndex
          ? { ...item, ...inventoryData, lastScanned: new Date() }
          : item
      ));
    } else {
      // Add new item
      setInventory(prev => [...prev, {
        ...inventoryData,
        id: Date.now(),
        lastScanned: new Date()
      }]);
    }
  };

  /**
   * Handle prescription scanned
   */
  const handlePrescriptionScanned = (prescriptionData) => {
    // Set current prescription for processing
    setCurrentPrescription(prescriptionData);
    setActiveTab(1); // Switch to dispensing tab
  };

  /**
   * Start dispensing workflow
   */
  const startDispensing = (prescription) => {
    setCurrentPrescription(prescription);
    setMedications(prescription.medications || []);
    setDispensingStep(0);
    setActiveTab(1);
  };

  /**
   * Complete dispensing step
   */
  const completeDispensingStep = () => {
    if (dispensingStep < 3) {
      setDispensingStep(dispensingStep + 1);
    } else {
      // Complete dispensing
      completePrescription();
    }
  };

  /**
   * Complete prescription
   */
  const completePrescription = () => {
    if (currentPrescription) {
      setPrescriptions(prev =>
        prev.map(p =>
          p.id === currentPrescription.id
            ? { ...p, status: 'dispensed', dispensedAt: new Date() }
            : p
        )
      );

      setCurrentPrescription(null);
      setMedications([]);
      setDispensingStep(0);

      // Show success message
      setAlerts(prev => [{
        id: Date.now(),
        type: 'success',
        message: `Prescription ${currentPrescription.prescriptionNumber} dispensed successfully`,
        severity: 'success',
        time: 'Just now'
      }, ...prev]);
    }
  };

  /**
   * Get status color
   */
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'ready': return 'info';
      case 'dispensed': return 'success';
      case 'expired': return 'error';
      default: return 'default';
    }
  };

  /**
   * Get priority color
   */
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'error';
      case 'high': return 'warning';
      case 'normal': return 'info';
      default: return 'default';
    }
  };

  const TabPanel = ({ children, value, index, ...other }) => (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`pharmacy-tabpanel-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: isMobile ? 1 : 3 }}>
          {children}
        </Box>
      )}
    </div>
  );

  return (
    <MainLayout>
    <Box sx={{
      flexGrow: 1,
      bgcolor: 'background.default',
      minHeight: '100vh'
    }}>
      {/* Header */}
      <AppBar position="sticky" elevation={2}>
        <Toolbar>
          <PharmacyIcon sx={{ mr: 2 }} />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Enhanced Pharmacy Workflow
          </Typography>
          <Badge badgeContent={alerts.length} color="error">
            <IconButton color="inherit">
              <AlertIcon />
            </IconButton>
          </Badge>
          <IconButton
            color="inherit"
            onClick={() => setShowScanner(true)}
          >
            <ScanIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Quick Stats */}
      <Box sx={{ p: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center', p: 2 }}>
                <PrescriptionIcon sx={{ fontSize: 32, color: 'primary.main', mb: 1 }} />
                <Typography variant="h6" fontWeight="bold">
                  {prescriptions.filter(p => p.status === 'pending').length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Pending RX
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center', p: 2 }}>
                <InventoryIcon sx={{ fontSize: 32, color: 'success.main', mb: 1 }} />
                <Typography variant="h6" fontWeight="bold">
                  {inventory.length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Items
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center', p: 2 }}>
                <WarningIcon sx={{ fontSize: 32, color: 'warning.main', mb: 1 }} />
                <Typography variant="h6" fontWeight="bold">
                  {inventory.filter(item => item.alerts && item.alerts.length > 0).length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Alerts
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center', p: 2 }}>
                <InteractionIcon sx={{ fontSize: 32, color: 'error.main', mb: 1 }} />
                <Typography variant="h6" fontWeight="bold">
                  {interactions.length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Interactions
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* Main Content Tabs */}
      <Box sx={{ px: 2 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={activeTab}
            onChange={(e, newValue) => setActiveTab(newValue)}
            variant={isMobile ? "scrollable" : "standard"}
            scrollButtons="auto"
          >
            <Tab label="Prescriptions" icon={<PrescriptionIcon />} />
            <Tab label="Dispensing" icon={<PharmacyIcon />} />
            <Tab label="Inventory" icon={<InventoryIcon />} />
            <Tab label="Interactions" icon={<InteractionIcon />} />
          </Tabs>
        </Box>

        {/* Prescriptions Tab */}
        <TabPanel value={activeTab} index={0}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" fontWeight="bold">
              Prescription Queue
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                startIcon={<ScanIcon />}
                onClick={() => {
                  setScanType('prescription');
                  setShowScanner(true);
                }}
                variant="outlined"
              >
                Scan RX
              </Button>
              <Button
                startIcon={<RefreshIcon />}
                onClick={loadPharmacyData}
              >
                Refresh
              </Button>
            </Box>
          </Box>

          {prescriptions.map((prescription) => (
            <Card key={prescription.id} sx={{ mb: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      {prescription.prescriptionNumber}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Patient: {prescription.patientName} • Doctor: {prescription.doctorName}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                      <Chip
                        label={prescription.status}
                        color={getStatusColor(prescription.status)}
                        size="small"
                      />
                      <Chip
                        label={prescription.priority}
                        color={getPriorityColor(prescription.priority)}
                        size="small"
                        variant="outlined"
                      />
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => startDispensing(prescription)}
                      disabled={prescription.status === 'dispensed'}
                    >
                      {prescription.status === 'dispensed' ? 'Dispensed' : 'Dispense'}
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<PrintIcon />}
                    >
                      Print
                    </Button>
                  </Box>
                </Box>

                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography variant="subtitle2">
                      Medications ({prescription.medications.length})
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <List dense>
                      {prescription.medications.map((med, index) => (
                        <ListItem key={index} divider>
                          <ListItemText
                            primary={med.name}
                            secondary={`${med.dosage} • ${med.frequency} • Qty: ${med.quantity}`}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </AccordionDetails>
                </Accordion>
              </CardContent>
            </Card>
          ))}
        </TabPanel>

        {/* Dispensing Tab */}
        <TabPanel value={activeTab} index={1}>
          {currentPrescription ? (
            <Box>
              <Typography variant="h6" gutterBottom>
                Dispensing: {currentPrescription.prescriptionNumber}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Patient: {currentPrescription.patientName}
              </Typography>

              <Stepper activeStep={dispensingStep} orientation="vertical" sx={{ mt: 3 }}>
                <Step>
                  <StepLabel>Verify Prescription</StepLabel>
                  <StepContent>
                    <Typography>Verify prescription details and patient identity</Typography>
                    <Box sx={{ mb: 2 }}>
                      <Button
                        variant="contained"
                        onClick={completeDispensingStep}
                        sx={{ mt: 1, mr: 1 }}
                      >
                        Verified
                      </Button>
                    </Box>
                  </StepContent>
                </Step>

                <Step>
                  <StepLabel>Scan Medications</StepLabel>
                  <StepContent>
                    <Typography>Scan each medication to verify and check stock</Typography>
                    <Box sx={{ display: 'flex', gap: 1, mt: 2, mb: 2 }}>
                      <Button
                        variant="outlined"
                        startIcon={<ScanIcon />}
                        onClick={() => {
                          setScanType('medication');
                          setShowScanner(true);
                        }}
                      >
                        Scan Medication
                      </Button>
                      <Button
                        variant="contained"
                        onClick={completeDispensingStep}
                        disabled={medications.length === 0}
                      >
                        Continue
                      </Button>
                    </Box>
                    {medications.length > 0 && (
                      <List dense>
                        {medications.map((med, index) => (
                          <ListItem key={index}>
                            <ListItemIcon>
                              <CheckIcon color="success" />
                            </ListItemIcon>
                            <ListItemText primary={med.name} />
                          </ListItem>
                        ))}
                      </List>
                    )}
                  </StepContent>
                </Step>

                <Step>
                  <StepLabel>Check Interactions</StepLabel>
                  <StepContent>
                    <Typography>Review drug interactions and alerts</Typography>
                    <Box sx={{ display: 'flex', gap: 1, mt: 2, mb: 2 }}>
                      <Button
                        variant="outlined"
                        startIcon={<InteractionIcon />}
                        onClick={() => setShowInteractionChecker(true)}
                      >
                        Check Interactions
                      </Button>
                      <Button
                        variant="contained"
                        onClick={completeDispensingStep}
                      >
                        Continue
                      </Button>
                    </Box>
                  </StepContent>
                </Step>

                <Step>
                  <StepLabel>Complete Dispensing</StepLabel>
                  <StepContent>
                    <Typography>Generate labels and complete the dispensing process</Typography>
                    <Box sx={{ display: 'flex', gap: 1, mt: 2, mb: 2 }}>
                      <Button
                        variant="outlined"
                        startIcon={<PrintIcon />}
                      >
                        Print Labels
                      </Button>
                      <Button
                        variant="contained"
                        color="success"
                        onClick={completeDispensingStep}
                      >
                        Complete
                      </Button>
                    </Box>
                  </StepContent>
                </Step>
              </Stepper>
            </Box>
          ) : (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <PharmacyIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                No Active Dispensing
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Select a prescription to start dispensing
              </Typography>
              <Button
                variant="contained"
                onClick={() => setActiveTab(0)}
              >
                View Prescriptions
              </Button>
            </Box>
          )}
        </TabPanel>

        {/* Inventory Tab */}
        <TabPanel value={activeTab} index={2}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" fontWeight="bold">
              Inventory Management
            </Typography>
            <Button
              startIcon={<ScanIcon />}
              onClick={() => {
                setScanType('inventory');
                setShowScanner(true);
              }}
              variant="contained"
            >
              Scan Item
            </Button>
          </Box>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Medication</TableCell>
                  <TableCell>Stock</TableCell>
                  <TableCell>Expiry</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Alerts</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {inventory.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <Typography variant="subtitle2">
                        {item.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Batch: {item.batchNumber}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {item.currentStock} units
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Min: {item.minStock}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {item.expiryDate}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={item.location} size="small" />
                    </TableCell>
                    <TableCell>
                      {item.alerts && item.alerts.map((alert, index) => (
                        <Chip
                          key={index}
                          label={alert.replace('_', ' ')}
                          size="small"
                          color="warning"
                          sx={{ mr: 0.5, mb: 0.5 }}
                        />
                      ))}
                    </TableCell>
                    <TableCell>
                      <IconButton size="small">
                        <ScanIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        {/* Interactions Tab */}
        <TabPanel value={activeTab} index={3}>
          <DrugInteractionChecker
            medications={medications}
            patientData={selectedPatient}
            onInteractionDetected={(interactions) => setInteractions(interactions)}
            realTimeChecking={true}
          />
        </TabPanel>
      </Box>

      {/* Barcode Scanner Dialog */}
      <BarcodeScanner
        isOpen={showScanner}
        onClose={() => setShowScanner(false)}
        onScanResult={handleScanResult}
        scanType={scanType}
        autoClose={true}
      />

      {/* Drug Interaction Checker Dialog */}
      <Dialog
        open={showInteractionChecker}
        onClose={() => setShowInteractionChecker(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>Drug Interaction Check</DialogTitle>
        <DialogContent>
          <DrugInteractionChecker
            medications={medications}
            patientData={selectedPatient}
            onInteractionDetected={(interactions) => setInteractions(interactions)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowInteractionChecker(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>    </MainLayout>

  );
};

export default EnhancedPharmacyWorkflow;