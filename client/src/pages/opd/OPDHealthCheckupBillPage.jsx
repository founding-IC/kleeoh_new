/**
 * OPD Health Checkup Bill Page for Kleeoh Enterprise Medical Platform
 * Enterprise-grade health checkup package billing system with comprehensive business logic
 */

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Alert,
  Autocomplete,
  InputAdornment,
  Stepper,
  Step,
  StepLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Checkbox,
  FormControlLabel
} from '@mui/material';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  Print as PrintIcon,
  Save as SaveIcon,
  Search as SearchIcon,
  Receipt as ReceiptIcon,
  LocalHospital as HospitalIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  Calculate as CalculateIcon,
  Payment as PaymentIcon,
  HealthAndSafety as HealthIcon,
  Science as LabIcon,
  Assignment as AssignmentIcon,
  ExpandMore as ExpandMoreIcon,
  Schedule as ScheduleIcon,
  AttachMoney as MoneyIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const OPDHealthCheckupBillPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  // State management
  const [activeStep, setActiveStep] = useState(0);
  const [billData, setBillData] = useState({
    billNumber: '',
    patientInfo: null,
    selectedPackages: [],
    additionalTests: [],
    corporateInfo: null,
    discount: 0,
    taxAmount: 0,
    totalAmount: 0,
    paymentMode: 'Cash',
    scheduledDate: new Date().toISOString().split('T')[0],
    scheduledTime: '09:00'
  });

  const [packageDialogOpen, setPackageDialogOpen] = useState(false);
  const [testDialogOpen, setTestDialogOpen] = useState(false);
  const [corporateDialogOpen, setCorporateDialogOpen] = useState(false);
  const [patientSearchTerm, setPatientSearchTerm] = useState('');

  // Mock data for patients - in real app, this would come from database API
  const mockPatients = [
    {
      id: 1,
      uhid: 'KLH001',
      name: 'John Doe',
      age: 45,
      gender: 'Male',
      mobile: '9876543210',
      email: 'john.doe@email.com',
      address: '123 Main Street, Ahmedabad',
      lastCheckup: '2024-06-15'
    },
    {
      id: 2,
      uhid: 'KLH002',
      name: 'Sarah Johnson',
      age: 32,
      gender: 'Female',
      mobile: '9876543211',
      email: 'sarah.johnson@email.com',
      address: '456 Oak Avenue, Ahmedabad',
      lastCheckup: '2024-08-20'
    },
    {
      id: 3,
      uhid: 'KLH003',
      name: 'Robert Brown',
      age: 68,
      gender: 'Male',
      mobile: '9876543212',
      email: 'robert.brown@email.com',
      address: '789 Pine Road, Ahmedabad',
      lastCheckup: '2024-05-10'
    }
  ];

  // Comprehensive health checkup packages with real-world pricing and tests
  const healthCheckupPackages = [
    {
      id: 1,
      name: 'Basic Health Checkup',
      code: 'BHC001',
      price: 1500,
      discountPrice: 1200,
      duration: 90,
      fasting: true,
      category: 'Basic',
      ageGroup: '18-60',
      description: 'Essential health screening for general wellness',
      tests: [
        'Complete Blood Count (CBC)',
        'Blood Sugar (Fasting)',
        'Lipid Profile',
        'Liver Function Test',
        'Kidney Function Test',
        'Urine Routine',
        'ECG',
        'Chest X-Ray',
        'Blood Pressure Check',
        'BMI Assessment'
      ],
      includes: {
        consultation: true,
        reports: true,
        followUp: true
      },
      popularity: 95
    },
    {
      id: 2,
      name: 'Executive Health Checkup',
      code: 'EHC001',
      price: 5500,
      discountPrice: 4500,
      duration: 180,
      fasting: true,
      category: 'Premium',
      ageGroup: '25-65',
      description: 'Comprehensive health assessment for executives and professionals',
      tests: [
        'Complete Blood Count (CBC)',
        'Comprehensive Metabolic Panel',
        'HbA1c (Diabetes)',
        'Thyroid Function Test',
        'Vitamin D3',
        'Vitamin B12',
        'Lipid Profile Advanced',
        'Liver Function Test',
        'Kidney Function Test',
        'Cardiac Enzymes',
        'Tumor Markers (Basic)',
        'Urine Routine & Microscopy',
        'Stool Routine',
        'ECG',
        'Echocardiogram',
        'Chest X-Ray',
        'Ultrasound Abdomen',
        'Stress Test',
        'Pulmonary Function Test',
        'Eye Examination',
        'Audiometry'
      ],
      includes: {
        consultation: true,
        reports: true,
        followUp: true,
        dietician: true,
        healthCard: true
      },
      popularity: 88
    },
    {
      id: 3,
      name: 'Senior Citizen Health Checkup',
      code: 'SHC001',
      price: 4200,
      discountPrice: 3500,
      duration: 150,
      fasting: true,
      category: 'Specialized',
      ageGroup: '60+',
      description: 'Specialized health screening for senior citizens',
      tests: [
        'Complete Blood Count (CBC)',
        'HbA1c (Diabetes)',
        'Thyroid Function Test',
        'Lipid Profile',
        'Liver Function Test',
        'Kidney Function Test',
        'Calcium & Phosphorus',
        'Vitamin D3',
        'Vitamin B12',
        'Prostate Specific Antigen (PSA) - Male',
        'Urine Routine',
        'ECG',
        'Chest X-Ray',
        'Ultrasound Abdomen',
        'Bone Density Test',
        'Eye Examination',
        'Hearing Test',
        'Blood Pressure Monitoring'
      ],
      includes: {
        consultation: true,
        reports: true,
        followUp: true,
        geriatricConsultation: true
      },
      popularity: 78
    },
    {
      id: 4,
      name: 'Women\'s Health Checkup',
      code: 'WHC001',
      price: 3800,
      discountPrice: 3200,
      duration: 140,
      fasting: true,
      category: 'Gender Specific',
      ageGroup: '21-65',
      description: 'Comprehensive health screening for women',
      tests: [
        'Complete Blood Count (CBC)',
        'Blood Sugar (Fasting)',
        'HbA1c',
        'Thyroid Function Test',
        'Hormonal Profile (FSH, LH, Estrogen)',
        'Vitamin D3',
        'Iron Studies',
        'Lipid Profile',
        'Liver Function Test',
        'Kidney Function Test',
        'CA-125 (Ovarian Cancer)',
        'Urine Routine',
        'ECG',
        'Chest X-Ray',
        'Breast Examination',
        'Pap Smear',
        'Pelvic Ultrasound',
        'Mammography (Age 40+)',
        'Bone Density Test'
      ],
      includes: {
        consultation: true,
        reports: true,
        followUp: true,
        gynecologistConsultation: true
      },
      popularity: 85
    },
    {
      id: 5,
      name: 'Cardiac Health Checkup',
      code: 'CHC001',
      price: 6500,
      discountPrice: 5500,
      duration: 120,
      fasting: true,
      category: 'Specialized',
      ageGroup: '30+',
      description: 'Comprehensive cardiac health assessment',
      tests: [
        'Complete Blood Count (CBC)',
        'Lipid Profile Advanced',
        'HbA1c',
        'Homocysteine',
        'hs-CRP',
        'Troponin-I',
        'NT-proBNP',
        'Thyroid Function Test',
        'ECG (12 Lead)',
        'Echocardiogram',
        'TMT (Stress Test)',
        'Chest X-Ray',
        '24-Hour Holter Monitoring',
        'Carotid Doppler',
        'Ankle Brachial Index'
      ],
      includes: {
        consultation: true,
        reports: true,
        followUp: true,
        cardiologistConsultation: true,
        riskAssessment: true
      },
      popularity: 72
    }
  ];

  // Additional individual tests that can be added
  const additionalTests = [
    { id: 'T001', name: 'Vitamin D3', price: 800, category: 'Vitamin', fasting: false },
    { id: 'T002', name: 'Vitamin B12', price: 600, category: 'Vitamin', fasting: false },
    { id: 'T003', name: 'HsCRP', price: 900, category: 'Cardiac', fasting: false },
    { id: 'T004', name: 'Homocysteine', price: 1200, category: 'Cardiac', fasting: true },
    { id: 'T005', name: 'PSA Total', price: 700, category: 'Tumor Marker', fasting: false },
    { id: 'T006', name: 'CA-125', price: 800, category: 'Tumor Marker', fasting: false },
    { id: 'T007', name: 'CEA', price: 750, category: 'Tumor Marker', fasting: false },
    { id: 'T008', name: 'AFP', price: 700, category: 'Tumor Marker', fasting: false },
    { id: 'T009', name: 'Ferritin', price: 600, category: 'Iron Studies', fasting: false },
    { id: 'T010', name: 'TIBC', price: 500, category: 'Iron Studies', fasting: false }
  ];

  const mockCorporates = [
    { id: 1, name: 'Apollo Munich Health Insurance', code: 'APOLLO-001', coverage: '100%', cashless: true },
    { id: 2, name: 'Star Health Insurance', code: 'STAR-001', coverage: '90%', cashless: true },
    { id: 3, name: 'HDFC ERGO Health Insurance', code: 'HDFC-001', coverage: '80%', cashless: false },
    { id: 4, name: 'ICICI Lombard Health Insurance', code: 'ICICI-001', coverage: '85%', cashless: true },
    { id: 5, name: 'Corporate Health Plan - TCS', code: 'TCS-001', coverage: '100%', cashless: true }
  ];

  const steps = [
    'Patient Selection',
    'Package Selection',
    'Billing & Payment',
    'Scheduling & Confirmation'
  ];

  // Generate bill number
  useEffect(() => {
    const generateHealthCheckupBillNumber = () => {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      const time = String(today.getHours()).padStart(2, '0') + String(today.getMinutes()).padStart(2, '0');
      return `HCB/${year}${month}${day}${time}`;
    };

    setBillData(prev => ({
      ...prev,
      billNumber: generateHealthCheckupBillNumber()
    }));
  }, []);

  // Calculate totals
  useEffect(() => {
    const packageTotal = billData.selectedPackages.reduce((sum, pkg) => sum + pkg.discountPrice, 0);
    const testsTotal = billData.additionalTests.reduce((sum, test) => sum + test.price, 0);
    const subtotal = packageTotal + testsTotal;
    const discountAmount = (subtotal * billData.discount) / 100;
    const taxableAmount = subtotal - discountAmount;
    const taxAmount = (taxableAmount * 5) / 100; // 5% GST for healthcare
    const totalAmount = taxableAmount + taxAmount;

    setBillData(prev => ({
      ...prev,
      taxAmount,
      totalAmount
    }));
  }, [billData.selectedPackages, billData.additionalTests, billData.discount]);

  const handlePatientSelect = (patient) => {
    setBillData(prev => ({
      ...prev,
      patientInfo: patient
    }));
    setActiveStep(1); // Move to package selection
  };

  const handlePackageAdd = (packageItem) => {
    const existingPackage = billData.selectedPackages.find(p => p.id === packageItem.id);
    if (!existingPackage) {
      setBillData(prev => ({
        ...prev,
        selectedPackages: [...prev.selectedPackages, { ...packageItem, quantity: 1 }]
      }));
    }
    setPackageDialogOpen(false);
  };

  const handlePackageRemove = (packageId) => {
    setBillData(prev => ({
      ...prev,
      selectedPackages: prev.selectedPackages.filter(p => p.id !== packageId)
    }));
  };

  const handleTestAdd = (test) => {
    const existingTest = billData.additionalTests.find(t => t.id === test.id);
    if (!existingTest) {
      setBillData(prev => ({
        ...prev,
        additionalTests: [...prev.additionalTests, test]
      }));
    }
    setTestDialogOpen(false);
  };

  const handleTestRemove = (testId) => {
    setBillData(prev => ({
      ...prev,
      additionalTests: prev.additionalTests.filter(t => t.id !== testId)
    }));
  };

  const handleCorporateSelect = (corporate) => {
    setBillData(prev => ({
      ...prev,
      corporateInfo: corporate
    }));
    setCorporateDialogOpen(false);
  };

  const handleSaveBill = () => {
    console.log('Saving health checkup bill:', billData);
    // In real app: API call to save bill and schedule checkup
  };

  const handlePrintBill = () => {
    console.log('Printing health checkup bill:', billData);
    // In real app: Generate and print bill
  };

  const renderPatientSelection = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Alert severity="info" sx={{ mb: 2 }}>
          Search and select patient for health checkup billing. New patients can be registered from the patient management section.
        </Alert>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{
              backgroundColor: 'primary.main',
              color: 'white',
              p: 2,
              m: -2,
              mb: 2
            }}>
              SELECT PATIENT FOR HEALTH CHECKUP
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Search Patient"
                  placeholder="Search by UHID, Name, or Mobile"
                  value={patientSearchTerm}
                  onChange={(e) => setPatientSearchTerm(e.target.value)}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <SearchIcon />
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="BILL NO"
                  value={billData.billNumber}
                  disabled
                  sx={{ backgroundColor: 'grey.100' }}
                />
              </Grid>
            </Grid>

            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle1" gutterBottom>
                Available Patients:
              </Typography>
              <Grid container spacing={2}>
                {mockPatients.map((patient) => (
                  <Grid item xs={12} md={6} lg={4} key={patient.id}>
                    <Card
                      variant="outlined"
                      sx={{
                        cursor: 'pointer',
                        '&:hover': { backgroundColor: 'action.hover' },
                        border: billData.patientInfo?.id === patient.id ? 2 : 1,
                        borderColor: billData.patientInfo?.id === patient.id ? 'primary.main' : 'divider'
                      }}
                      onClick={() => handlePatientSelect(patient)}
                    >
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <PersonIcon color="primary" />
                          <Typography variant="h6">{patient.name}</Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                          UHID: {patient.uhid} | {patient.age} {patient.gender}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Mobile: {patient.mobile}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Last Checkup: {patient.lastCheckup}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderPackageSelection = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            HEALTH CHECKUP PACKAGES & TESTS
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setPackageDialogOpen(true)}
            >
              ADD PACKAGE
            </Button>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() => setTestDialogOpen(true)}
            >
              ADD TEST
            </Button>
          </Box>
        </Box>

        {/* Selected Packages */}
        <Accordion defaultExpanded>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <HealthIcon color="primary" />
              <Typography variant="h6">Selected Packages</Typography>
              <Chip
                label={billData.selectedPackages.length}
                size="small"
                color={billData.selectedPackages.length > 0 ? 'primary' : 'default'}
              />
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            {billData.selectedPackages.length > 0 ? (
              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: 'grey.50' }}>
                      <TableCell>Package Details</TableCell>
                      <TableCell align="center">Duration</TableCell>
                      <TableCell align="right">Original Price</TableCell>
                      <TableCell align="right">Discounted Price</TableCell>
                      <TableCell align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {billData.selectedPackages.map((pkg) => (
                      <TableRow key={pkg.id}>
                        <TableCell>
                          <Box>
                            <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                              {pkg.name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {pkg.description}
                            </Typography>
                            <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                              <Chip label={pkg.category} size="small" variant="outlined" />
                              <Chip label={pkg.ageGroup} size="small" variant="outlined" />
                              {pkg.fasting && <Chip label="Fasting Required" size="small" color="warning" />}
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Typography>{pkg.duration} mins</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography sx={{ textDecoration: 'line-through', color: 'text.secondary' }}>
                            ₹{pkg.price}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography sx={{ fontWeight: 'bold', color: 'success.main' }}>
                            ₹{pkg.discountPrice}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <IconButton
                            color="error"
                            onClick={() => handlePackageRemove(pkg.id)}
                          >
                            <RemoveIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Alert severity="info">
                No packages selected. Click "ADD PACKAGE" to select health checkup packages.
              </Alert>
            )}
          </AccordionDetails>
        </Accordion>

        {/* Additional Tests */}
        <Accordion sx={{ mt: 2 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <LabIcon color="secondary" />
              <Typography variant="h6">Additional Tests</Typography>
              <Chip
                label={billData.additionalTests.length}
                size="small"
                color={billData.additionalTests.length > 0 ? 'secondary' : 'default'}
              />
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            {billData.additionalTests.length > 0 ? (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: 'grey.50' }}>
                      <TableCell>Test Name</TableCell>
                      <TableCell align="center">Category</TableCell>
                      <TableCell align="center">Fasting</TableCell>
                      <TableCell align="right">Price</TableCell>
                      <TableCell align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {billData.additionalTests.map((test) => (
                      <TableRow key={test.id}>
                        <TableCell>{test.name}</TableCell>
                        <TableCell align="center">
                          <Chip label={test.category} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell align="center">
                          {test.fasting ? (
                            <Chip label="Yes" size="small" color="warning" />
                          ) : (
                            <Chip label="No" size="small" color="success" />
                          )}
                        </TableCell>
                        <TableCell align="right">₹{test.price}</TableCell>
                        <TableCell align="center">
                          <IconButton
                            color="error"
                            size="small"
                            onClick={() => handleTestRemove(test.id)}
                          >
                            <RemoveIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Alert severity="info">
                No additional tests selected. Click "ADD TEST" to add individual tests.
              </Alert>
            )}
          </AccordionDetails>
        </Accordion>
      </Grid>
    </Grid>
  );

  const renderBillingPayment = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={8}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              BILLING DETAILS
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Discount %"
                  type="number"
                  value={billData.discount}
                  onChange={(e) => setBillData(prev => ({ ...prev, discount: parseFloat(e.target.value) || 0 }))}
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Payment Mode</InputLabel>
                  <Select
                    value={billData.paymentMode}
                    label="Payment Mode"
                    onChange={(e) => setBillData(prev => ({ ...prev, paymentMode: e.target.value }))}
                  >
                    <MenuItem value="Cash">Cash</MenuItem>
                    <MenuItem value="Card">Credit/Debit Card</MenuItem>
                    <MenuItem value="UPI">UPI Payment</MenuItem>
                    <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
                    <MenuItem value="Insurance">Insurance</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<BusinessIcon />}
                  onClick={() => setCorporateDialogOpen(true)}
                  sx={{ height: 56 }}
                >
                  {billData.corporateInfo ? billData.corporateInfo.name : 'SELECT INSURANCE / TPA'}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              BILL SUMMARY
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>Packages:</Typography>
                <Typography>₹{billData.selectedPackages.reduce((sum, p) => sum + p.discountPrice, 0)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>Additional Tests:</Typography>
                <Typography>₹{billData.additionalTests.reduce((sum, t) => sum + t.price, 0)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>Subtotal:</Typography>
                <Typography>₹{billData.selectedPackages.reduce((sum, p) => sum + p.discountPrice, 0) + billData.additionalTests.reduce((sum, t) => sum + t.price, 0)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>Discount:</Typography>
                <Typography>-₹{(((billData.selectedPackages.reduce((sum, p) => sum + p.discountPrice, 0) + billData.additionalTests.reduce((sum, t) => sum + t.price, 0)) * billData.discount) / 100).toFixed(2)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>GST (5%):</Typography>
                <Typography>₹{billData.taxAmount.toFixed(2)}</Typography>
              </Box>
              <Divider />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Total Amount:</Typography>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                  ₹{billData.totalAmount.toFixed(2)}
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderSchedulingConfirmation = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Alert severity="success" sx={{ mb: 2 }}>
          Bill generated successfully! Please schedule the health checkup appointment.
        </Alert>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              SCHEDULE APPOINTMENT
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Checkup Date"
                  type="date"
                  value={billData.scheduledDate}
                  onChange={(e) => setBillData(prev => ({ ...prev, scheduledDate: e.target.value }))}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Preferred Time"
                  type="time"
                  value={billData.scheduledTime}
                  onChange={(e) => setBillData(prev => ({ ...prev, scheduledTime: e.target.value }))}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <Alert severity="info" sx={{ mt: 1 }}>
                  {billData.selectedPackages.some(p => p.fasting) || billData.additionalTests.some(t => t.fasting) ? (
                    <Typography>
                      <strong>Fasting Required:</strong> Please fast for 8-12 hours before the checkup.
                    </Typography>
                  ) : (
                    <Typography>
                      <strong>No Fasting Required:</strong> You can have normal meals before the checkup.
                    </Typography>
                  )}
                </Alert>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              APPOINTMENT SUMMARY
            </Typography>
            {billData.patientInfo && (
              <Box>
                <Typography><strong>Patient:</strong> {billData.patientInfo.name}</Typography>
                <Typography><strong>UHID:</strong> {billData.patientInfo.uhid}</Typography>
                <Typography><strong>Mobile:</strong> {billData.patientInfo.mobile}</Typography>
                <Typography><strong>Package(s):</strong> {billData.selectedPackages.map(p => p.name).join(', ')}</Typography>
                <Typography><strong>Total Amount:</strong> ₹{billData.totalAmount.toFixed(2)}</Typography>
                <Typography><strong>Payment Mode:</strong> {billData.paymentMode}</Typography>
                <Typography><strong>Scheduled Date:</strong> {billData.scheduledDate}</Typography>
                <Typography><strong>Scheduled Time:</strong> {billData.scheduledTime}</Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return renderPatientSelection();
      case 1:
        return renderPackageSelection();
      case 2:
        return renderBillingPayment();
      case 3:
        return renderSchedulingConfirmation();
      default:
        return 'Unknown step';
    }
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <HealthIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              HEALTH CHECKUP BILL
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<SearchIcon />}
              onClick={() => console.log('View Checkup History')}
            >
              CHECKUP HISTORY
            </Button>
            <FeatureFlag flag="ADVANCED_BILLING">
              <Button
                variant="contained"
                startIcon={<ScheduleIcon />}
                onClick={() => console.log('Schedule Bulk Checkups')}
              >
                BULK CHECKUPS
              </Button>
            </FeatureFlag>
          </Box>
        </Box>

        {/* Progress Stepper */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stepper activeStep={activeStep} orientation="horizontal">
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </CardContent>
        </Card>

        {/* Step Content */}
        <Box sx={{ mb: 3 }}>
          {getStepContent(activeStep)}
        </Box>

        {/* Navigation Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
          <Button
            disabled={activeStep === 0}
            onClick={() => setActiveStep(prev => prev - 1)}
          >
            Back
          </Button>

          <Box sx={{ display: 'flex', gap: 2 }}>
            {activeStep === steps.length - 1 ? (
              <>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSaveBill}
                  disabled={!billData.patientInfo || billData.selectedPackages.length === 0}
                >
                  SAVE & SCHEDULE
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<PrintIcon />}
                  onClick={handlePrintBill}
                  disabled={!billData.patientInfo || billData.selectedPackages.length === 0}
                >
                  PRINT BILL
                </Button>
                <FeatureFlag flag="ADVANCED_BILLING">
                  <Button
                    variant="contained"
                    startIcon={<PaymentIcon />}
                    color="success"
                    disabled={!billData.patientInfo || billData.selectedPackages.length === 0}
                  >
                    PROCESS PAYMENT
                  </Button>
                </FeatureFlag>
              </>
            ) : (
              <Button
                variant="contained"
                onClick={() => setActiveStep(prev => prev + 1)}
                disabled={
                  (activeStep === 0 && !billData.patientInfo) ||
                  (activeStep === 1 && billData.selectedPackages.length === 0)
                }
              >
                Next
              </Button>
            )}
          </Box>
        </Box>

        {/* Package Selection Dialog */}
        <Dialog
          open={packageDialogOpen}
          onClose={() => setPackageDialogOpen(false)}
          maxWidth="lg"
          fullWidth
        >
          <DialogTitle>
            Select Health Checkup Package
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2}>
              {healthCheckupPackages.map((pkg) => (
                <Grid item xs={12} md={6} key={pkg.id}>
                  <Card
                    variant="outlined"
                    sx={{ cursor: 'pointer', '&:hover': { backgroundColor: 'action.hover' } }}
                    onClick={() => handlePackageAdd(pkg)}
                  >
                    <CardContent>
                      <Typography variant="h6" gutterBottom>{pkg.name}</Typography>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {pkg.description}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                        <Chip label={pkg.category} size="small" />
                        <Chip label={pkg.ageGroup} size="small" variant="outlined" />
                        <Chip label={`${pkg.duration} mins`} size="small" variant="outlined" />
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                          <Typography sx={{ textDecoration: 'line-through', color: 'text.secondary' }}>
                            ₹{pkg.price}
                          </Typography>
                          <Typography variant="h6" color="success.main">
                            ₹{pkg.discountPrice}
                          </Typography>
                        </Box>
                        <Typography variant="body2" color="primary.main">
                          {pkg.tests.length} Tests
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPackageDialogOpen(false)}>Cancel</Button>
          </DialogActions>
        </Dialog>

        {/* Additional Test Selection Dialog */}
        <Dialog
          open={testDialogOpen}
          onClose={() => setTestDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            Select Additional Tests
          </DialogTitle>
          <DialogContent>
            <List>
              {additionalTests.map((test) => (
                <ListItem
                  key={test.id}
                  button
                  onClick={() => handleTestAdd(test)}
                  disabled={billData.additionalTests.some(t => t.id === test.id)}
                >
                  <ListItemText
                    primary={test.name}
                    secondary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip label={test.category} size="small" variant="outlined" />
                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                          ₹{test.price}
                        </Typography>
                        {test.fasting && <Chip label="Fasting" size="small" color="warning" />}
                      </Box>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setTestDialogOpen(false)}>Cancel</Button>
          </DialogActions>
        </Dialog>

        {/* Corporate/Insurance Selection Dialog */}
        <Dialog
          open={corporateDialogOpen}
          onClose={() => setCorporateDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            Select Insurance Provider / Corporate Plan
          </DialogTitle>
          <DialogContent>
            <List>
              {mockCorporates.map((corporate) => (
                <ListItem
                  key={corporate.id}
                  button
                  onClick={() => handleCorporateSelect(corporate)}
                >
                  <ListItemText
                    primary={corporate.name}
                    secondary={`Code: ${corporate.code} | Coverage: ${corporate.coverage} | Cashless: ${corporate.cashless ? 'Yes' : 'No'}`}
                  />
                </ListItem>
              ))}
            </List>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCorporateDialogOpen(false)}>Cancel</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default OPDHealthCheckupBillPage;