/**
 * IPD Billing Page for Kleeoh Enterprise Medical Platform
 * Enterprise-grade inpatient billing system with comprehensive multi-day billing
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
  ListItemIcon,
  Checkbox,
  Alert,
  Autocomplete,
  InputAdornment,
  Tabs,
  Tab,
  Stepper,
  Step,
  StepLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails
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
  Bed as BedIcon,
  Room as RoomIcon,
  MedicalServices as MedicalIcon,
  Science as LabIcon,
  LocalPharmacy as PharmacyIcon,
  ExpandMore as ExpandMoreIcon,
  Hotel as HotelIcon,
  AssignmentTurnedIn as AssignmentIcon,
  MonetizationOn as MoneyIcon,
  ContentPaste as PasteIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const IPDBillingPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  // State management
  const [activeStep, setActiveStep] = useState(0);
  const [currentTab, setCurrentTab] = useState(0);
  const [billData, setBillData] = useState({
    billNumber: '',
    patientInfo: null,
    admissionInfo: null,
    roomCharges: [],
    doctorCharges: [],
    procedureCharges: [],
    medicineCharges: [],
    labCharges: [],
    miscCharges: [],
    corporateInfo: null,
    discount: 0,
    advance: 0,
    taxAmount: 0,
    totalAmount: 0,
    billingType: 'Final Bill' // Interim Bill, Final Bill, Discharge Bill
  });

  const [serviceDialogOpen, setServiceDialogOpen] = useState(false);
  const [corporateDialogOpen, setCorporateDialogOpen] = useState(false);
  const [patientSearchTerm, setPatientSearchTerm] = useState('');
  const [serviceCategory, setServiceCategory] = useState('room');

  // Mock data for IPD patients with admission details
  const mockIPDPatients = [
    {
      id: 1,
      uhid: 'KLH001',
      name: 'Rajesh Kumar',
      age: 45,
      gender: 'Male',
      mobile: '9876543210',
      admissionDate: '2025-09-25',
      admissionNumber: 'ADM001',
      roomNumber: 'ICU-01',
      bedNumber: '101',
      primaryDoctor: 'Dr. Sharma',
      admittingDiagnosis: 'Myocardial Infarction',
      currentStatus: 'Admitted'
    },
    {
      id: 2,
      uhid: 'KLH002',
      name: 'Priya Patel',
      age: 32,
      gender: 'Female',
      mobile: '9876543211',
      admissionDate: '2025-09-26',
      admissionNumber: 'ADM002',
      roomNumber: 'GW-15',
      bedNumber: '205',
      primaryDoctor: 'Dr. Gupta',
      admittingDiagnosis: 'Pneumonia',
      currentStatus: 'Admitted'
    },
    {
      id: 3,
      uhid: 'KLH003',
      name: 'Anil Shah',
      age: 58,
      gender: 'Male',
      mobile: '9876543212',
      admissionDate: '2025-09-23',
      admissionNumber: 'ADM003',
      roomNumber: 'PVT-301',
      bedNumber: '301',
      primaryDoctor: 'Dr. Mehta',
      admittingDiagnosis: 'Diabetes Mellitus with complications',
      currentStatus: 'Ready for Discharge'
    }
  ];

  // Mock services categorized for IPD
  const mockIPDServices = {
    room: [
      { id: 'R001', name: 'ICU Room Charges', amount: 3500, category: 'Room', unit: 'per day' },
      { id: 'R002', name: 'General Ward', amount: 800, category: 'Room', unit: 'per day' },
      { id: 'R003', name: 'Private Room', amount: 1500, category: 'Room', unit: 'per day' },
      { id: 'R004', name: 'Semi-Private Room', amount: 1000, category: 'Room', unit: 'per day' },
      { id: 'R005', name: 'AC Charges', amount: 300, category: 'Room', unit: 'per day' }
    ],
    doctor: [
      { id: 'D001', name: 'Consultant Visit', amount: 800, category: 'Doctor', unit: 'per visit' },
      { id: 'D002', name: 'Daily Round', amount: 300, category: 'Doctor', unit: 'per day' },
      { id: 'D003', name: 'Specialist Consultation', amount: 1200, category: 'Doctor', unit: 'per visit' },
      { id: 'D004', name: 'Emergency Consultation', amount: 1500, category: 'Doctor', unit: 'per visit' },
      { id: 'D005', name: 'Pre-operative Assessment', amount: 600, category: 'Doctor', unit: 'per visit' }
    ],
    procedure: [
      { id: 'P001', name: 'Minor Surgery', amount: 5000, category: 'Procedure', unit: 'per procedure' },
      { id: 'P002', name: 'Major Surgery', amount: 25000, category: 'Procedure', unit: 'per procedure' },
      { id: 'P003', name: 'Angioplasty', amount: 150000, category: 'Procedure', unit: 'per procedure' },
      { id: 'P004', name: 'Endoscopy', amount: 3500, category: 'Procedure', unit: 'per procedure' },
      { id: 'P005', name: 'Biopsy', amount: 2500, category: 'Procedure', unit: 'per procedure' }
    ],
    medicine: [
      { id: 'M001', name: 'Injection (IV)', amount: 150, category: 'Medicine', unit: 'per dose' },
      { id: 'M002', name: 'Antibiotics Course', amount: 1200, category: 'Medicine', unit: 'per course' },
      { id: 'M003', name: 'Pain Management', amount: 800, category: 'Medicine', unit: 'per day' },
      { id: 'M004', name: 'Cardiac Medication', amount: 500, category: 'Medicine', unit: 'per day' },
      { id: 'M005', name: 'Insulin Therapy', amount: 300, category: 'Medicine', unit: 'per day' }
    ],
    lab: [
      { id: 'L001', name: 'Complete Blood Count', amount: 350, category: 'Lab Test', unit: 'per test' },
      { id: 'L002', name: 'Blood Sugar Test', amount: 120, category: 'Lab Test', unit: 'per test' },
      { id: 'L003', name: 'ECG', amount: 200, category: 'Lab Test', unit: 'per test' },
      { id: 'L004', name: 'X-Ray Chest', amount: 300, category: 'Lab Test', unit: 'per test' },
      { id: 'L005', name: 'CT Scan', amount: 4500, category: 'Lab Test', unit: 'per test' },
      { id: 'L006', name: 'MRI Scan', amount: 8500, category: 'Lab Test', unit: 'per test' }
    ],
    misc: [
      { id: 'MI001', name: 'Admission Kit', amount: 500, category: 'Miscellaneous', unit: 'per kit' },
      { id: 'MI002', name: 'Nursing Care', amount: 400, category: 'Miscellaneous', unit: 'per day' },
      { id: 'MI003', name: 'OT Charges', amount: 8000, category: 'Miscellaneous', unit: 'per use' },
      { id: 'MI004', name: 'Emergency Kit', amount: 1000, category: 'Miscellaneous', unit: 'per kit' },
      { id: 'MI005', name: 'Medical Equipment Rental', amount: 200, category: 'Miscellaneous', unit: 'per day' }
    ]
  };

  const mockCorporates = [
    { id: 1, name: 'ICICI Lombard General Insurance', code: 'ICICI-001', coverage: '80%' },
    { id: 2, name: 'Star Health Insurance', code: 'STAR-001', coverage: '100%' },
    { id: 3, name: 'HDFC ERGO Health Insurance', code: 'HDFC-001', coverage: '90%' },
    { id: 4, name: 'Bajaj Allianz Insurance', code: 'BAJAJ-001', coverage: '75%' },
    { id: 5, name: 'Max Bupa Health Insurance', code: 'MAX-001', coverage: '85%' }
  ];

  const steps = [
    'Patient Selection',
    'Service Addition',
    'Billing Calculation',
    'Payment & Finalization'
  ];

  const tabLabels = ['Room Charges', 'Doctor Charges', 'Procedures', 'Medicine', 'Lab Tests', 'Miscellaneous'];

  // Generate bill number
  useEffect(() => {
    const generateIPDBillNumber = () => {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      const time = String(today.getHours()).padStart(2, '0') + String(today.getMinutes()).padStart(2, '0');
      return `IPD/${year}${month}${day}${time}`;
    };

    setBillData(prev => ({
      ...prev,
      billNumber: generateIPDBillNumber()
    }));
  }, []);

  // Calculate totals from all service categories
  useEffect(() => {
    const calculateSubtotal = (services) => {
      return services.reduce((sum, service) => sum + (service.amount * service.quantity), 0);
    };

    const roomSubtotal = calculateSubtotal(billData.roomCharges);
    const doctorSubtotal = calculateSubtotal(billData.doctorCharges);
    const procedureSubtotal = calculateSubtotal(billData.procedureCharges);
    const medicineSubtotal = calculateSubtotal(billData.medicineCharges);
    const labSubtotal = calculateSubtotal(billData.labCharges);
    const miscSubtotal = calculateSubtotal(billData.miscCharges);

    const grossTotal = roomSubtotal + doctorSubtotal + procedureSubtotal + medicineSubtotal + labSubtotal + miscSubtotal;
    const discountAmount = (grossTotal * billData.discount) / 100;
    const taxableAmount = grossTotal - discountAmount;
    const taxAmount = (taxableAmount * 18) / 100; // 18% GST
    const totalAmount = taxableAmount + taxAmount - billData.advance;

    setBillData(prev => ({
      ...prev,
      taxAmount,
      totalAmount: Math.max(0, totalAmount) // Ensure non-negative
    }));
  }, [
    billData.roomCharges,
    billData.doctorCharges,
    billData.procedureCharges,
    billData.medicineCharges,
    billData.labCharges,
    billData.miscCharges,
    billData.discount,
    billData.advance
  ]);

  const handlePatientSelect = (patient) => {
    setBillData(prev => ({
      ...prev,
      patientInfo: patient,
      admissionInfo: {
        admissionNumber: patient.admissionNumber,
        admissionDate: patient.admissionDate,
        roomNumber: patient.roomNumber,
        bedNumber: patient.bedNumber,
        primaryDoctor: patient.primaryDoctor,
        diagnosis: patient.admittingDiagnosis
      }
    }));
    setActiveStep(1); // Move to service addition step
  };

  const handleServiceAdd = (service) => {
    const categoryMap = {
      'room': 'roomCharges',
      'doctor': 'doctorCharges',
      'procedure': 'procedureCharges',
      'medicine': 'medicineCharges',
      'lab': 'labCharges',
      'misc': 'miscCharges'
    };

    const chargeCategory = categoryMap[serviceCategory];

    const existingService = billData[chargeCategory].find(s => s.id === service.id);
    if (existingService) {
      setBillData(prev => ({
        ...prev,
        [chargeCategory]: prev[chargeCategory].map(s =>
          s.id === service.id
            ? { ...s, quantity: s.quantity + 1 }
            : s
        )
      }));
    } else {
      setBillData(prev => ({
        ...prev,
        [chargeCategory]: [...prev[chargeCategory], { ...service, quantity: 1 }]
      }));
    }
    setServiceDialogOpen(false);
  };

  const handleServiceRemove = (serviceId, category) => {
    setBillData(prev => ({
      ...prev,
      [category]: prev[category].filter(s => s.id !== serviceId)
    }));
  };

  const handleQuantityChange = (serviceId, newQuantity, category) => {
    if (newQuantity < 1) {
      handleServiceRemove(serviceId, category);
      return;
    }

    setBillData(prev => ({
      ...prev,
      [category]: prev[category].map(s =>
        s.id === serviceId
          ? { ...s, quantity: newQuantity }
          : s
      )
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
    console.log('Saving IPD bill:', billData);
    // In real app: API call to save bill
  };

  const handlePrintBill = () => {
    console.log('Printing IPD bill:', billData);
    // In real app: Generate and print bill
  };

  const renderServiceTable = (services, category, title, icon) => (
    <Accordion defaultExpanded>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {icon}
          <Typography variant="h6">{title}</Typography>
          <Chip
            label={services.length}
            size="small"
            color={services.length > 0 ? 'primary' : 'default'}
          />
        </Box>
      </AccordionSummary>
      <AccordionDetails>
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: 'grey.50' }}>
                <TableCell>Service</TableCell>
                <TableCell align="center">Quantity</TableCell>
                <TableCell align="right">Rate</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell align="center">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {services.map((service) => (
                <TableRow key={service.id}>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                        {service.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {service.unit}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                      <IconButton
                        size="small"
                        onClick={() => handleQuantityChange(service.id, service.quantity - 1, category)}
                      >
                        <RemoveIcon />
                      </IconButton>
                      <Typography sx={{ minWidth: 20, textAlign: 'center' }}>
                        {service.quantity}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => handleQuantityChange(service.id, service.quantity + 1, category)}
                      >
                        <AddIcon />
                      </IconButton>
                    </Box>
                  </TableCell>
                  <TableCell align="right">₹{service.amount}</TableCell>
                  <TableCell align="right">₹{service.amount * service.quantity}</TableCell>
                  <TableCell align="center">
                    <IconButton
                      color="error"
                      size="small"
                      onClick={() => handleServiceRemove(service.id, category)}
                    >
                      <RemoveIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {services.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    <Typography color="text.secondary">
                      No {title.toLowerCase()} added
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </AccordionDetails>
    </Accordion>
  );

  const renderPatientSelection = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Alert severity="info" sx={{ mb: 2 }}>
          Search and select an admitted patient to generate IPD bill. Only active IPD patients are shown.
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
              SELECT IPD PATIENT
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Search Patient"
                  placeholder="Search by UHID, Name, or Admission Number"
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
                Active IPD Patients:
              </Typography>
              <Grid container spacing={2}>
                {mockIPDPatients.map((patient) => (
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
                          Admission: {patient.admissionNumber}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Room: {patient.roomNumber} | Bed: {patient.bedNumber}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Doctor: {patient.primaryDoctor}
                        </Typography>
                        <Chip
                          label={patient.currentStatus}
                          size="small"
                          color={patient.currentStatus === 'Ready for Discharge' ? 'warning' : 'success'}
                          sx={{ mt: 1 }}
                        />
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

  const renderServiceAddition = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            IPD SERVICES & CHARGES
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Service Type</InputLabel>
              <Select
                value={serviceCategory}
                label="Service Type"
                onChange={(e) => setServiceCategory(e.target.value)}
              >
                <MenuItem value="room">Room Charges</MenuItem>
                <MenuItem value="doctor">Doctor Charges</MenuItem>
                <MenuItem value="procedure">Procedures</MenuItem>
                <MenuItem value="medicine">Medicine</MenuItem>
                <MenuItem value="lab">Lab Tests</MenuItem>
                <MenuItem value="misc">Miscellaneous</MenuItem>
              </Select>
            </FormControl>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setServiceDialogOpen(true)}
            >
              ADD SERVICE
            </Button>
          </Box>
        </Box>

        {/* Service Categories */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {renderServiceTable(billData.roomCharges, 'roomCharges', 'Room Charges', <HotelIcon />)}
          {renderServiceTable(billData.doctorCharges, 'doctorCharges', 'Doctor Charges', <MedicalIcon />)}
          {renderServiceTable(billData.procedureCharges, 'procedureCharges', 'Procedures', <AssignmentIcon />)}
          {renderServiceTable(billData.medicineCharges, 'medicineCharges', 'Medicine', <PharmacyIcon />)}
          {renderServiceTable(billData.labCharges, 'labCharges', 'Lab Tests', <LabIcon />)}
          {renderServiceTable(billData.miscCharges, 'miscCharges', 'Miscellaneous', <PasteIcon />)}
        </Box>
      </Grid>
    </Grid>
  );

  const renderBillingCalculation = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={8}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              BILLING SUMMARY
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
                <TextField
                  fullWidth
                  label="Advance Amount"
                  type="number"
                  value={billData.advance}
                  onChange={(e) => setBillData(prev => ({ ...prev, advance: parseFloat(e.target.value) || 0 }))}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">₹</InputAdornment>
                  }}
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Bill Type</InputLabel>
                  <Select
                    value={billData.billingType}
                    label="Bill Type"
                    onChange={(e) => setBillData(prev => ({ ...prev, billingType: e.target.value }))}
                  >
                    <MenuItem value="Interim Bill">Interim Bill</MenuItem>
                    <MenuItem value="Final Bill">Final Bill</MenuItem>
                    <MenuItem value="Discharge Bill">Discharge Bill</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<BusinessIcon />}
                  onClick={() => setCorporateDialogOpen(true)}
                  sx={{ height: 56 }}
                >
                  {billData.corporateInfo ? billData.corporateInfo.name : 'TPA / INSURANCE'}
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
              TOTAL CALCULATION
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {/* Category-wise totals */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Room Charges:</Typography>
                <Typography variant="body2">₹{billData.roomCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Doctor Charges:</Typography>
                <Typography variant="body2">₹{billData.doctorCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Procedures:</Typography>
                <Typography variant="body2">₹{billData.procedureCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Medicine:</Typography>
                <Typography variant="body2">₹{billData.medicineCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Lab Tests:</Typography>
                <Typography variant="body2">₹{billData.labCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Miscellaneous:</Typography>
                <Typography variant="body2">₹{billData.miscCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0)}</Typography>
              </Box>
              <Divider />

              {/* Final calculations */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>Gross Total:</Typography>
                <Typography>₹{
                  billData.roomCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0) +
                  billData.doctorCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0) +
                  billData.procedureCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0) +
                  billData.medicineCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0) +
                  billData.labCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0) +
                  billData.miscCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0)
                }</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>Discount:</Typography>
                <Typography>-₹{((
                  billData.roomCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0) +
                  billData.doctorCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0) +
                  billData.procedureCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0) +
                  billData.medicineCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0) +
                  billData.labCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0) +
                  billData.miscCharges.reduce((sum, s) => sum + (s.amount * s.quantity), 0)
                ) * billData.discount / 100).toFixed(2)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>Tax (18%):</Typography>
                <Typography>₹{billData.taxAmount.toFixed(2)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>Advance Paid:</Typography>
                <Typography>-₹{billData.advance}</Typography>
              </Box>
              <Divider />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Net Payable:</Typography>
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

  const renderPaymentFinalization = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Alert severity="success" sx={{ mb: 2 }}>
          Bill calculation completed. Review the details and proceed with payment processing.
        </Alert>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              PAYMENT DETAILS
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Payment Method</InputLabel>
                  <Select defaultValue="Cash">
                    <MenuItem value="Cash">Cash</MenuItem>
                    <MenuItem value="Card">Credit/Debit Card</MenuItem>
                    <MenuItem value="UPI">UPI Payment</MenuItem>
                    <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
                    <MenuItem value="Insurance">Insurance Claim</MenuItem>
                    <MenuItem value="Cheque">Cheque</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Payment Reference"
                  placeholder="Transaction ID / Cheque Number"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Remarks"
                  multiline
                  rows={3}
                  placeholder="Additional notes for billing..."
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
              PATIENT SUMMARY
            </Typography>
            {billData.patientInfo && (
              <Box>
                <Typography><strong>Patient:</strong> {billData.patientInfo.name}</Typography>
                <Typography><strong>UHID:</strong> {billData.patientInfo.uhid}</Typography>
                <Typography><strong>Admission:</strong> {billData.admissionInfo?.admissionNumber}</Typography>
                <Typography><strong>Room:</strong> {billData.admissionInfo?.roomNumber}</Typography>
                <Typography><strong>Doctor:</strong> {billData.admissionInfo?.primaryDoctor}</Typography>
                <Typography><strong>Diagnosis:</strong> {billData.admissionInfo?.diagnosis}</Typography>
                <Typography><strong>Bill Type:</strong> {billData.billingType}</Typography>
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
        return renderServiceAddition();
      case 2:
        return renderBillingCalculation();
      case 3:
        return renderPaymentFinalization();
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
            <BedIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              IPD BILLING
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<SearchIcon />}
              onClick={() => console.log('List IPD Bills')}
            >
              LIST BILLS
            </Button>
            <FeatureFlag flag="ADVANCED_BILLING">
              <Button
                variant="contained"
                startIcon={<CalculateIcon />}
                onClick={() => console.log('Generate Bill')}
              >
                INTERIM BILL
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
                  disabled={!billData.patientInfo}
                >
                  SAVE BILL
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<PrintIcon />}
                  onClick={handlePrintBill}
                  disabled={!billData.patientInfo}
                >
                  PRINT BILL
                </Button>
                <FeatureFlag flag="ADVANCED_BILLING">
                  <Button
                    variant="contained"
                    startIcon={<PaymentIcon />}
                    color="success"
                    disabled={!billData.patientInfo}
                  >
                    PROCESS PAYMENT
                  </Button>
                </FeatureFlag>
              </>
            ) : (
              <Button
                variant="contained"
                onClick={() => setActiveStep(prev => prev + 1)}
                disabled={activeStep === 0 && !billData.patientInfo}
              >
                Next
              </Button>
            )}
          </Box>
        </Box>

        {/* Service Selection Dialog */}
        <Dialog
          open={serviceDialogOpen}
          onClose={() => setServiceDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            Select {serviceCategory === 'room' ? 'Room Charges' :
                    serviceCategory === 'doctor' ? 'Doctor Charges' :
                    serviceCategory === 'procedure' ? 'Procedures' :
                    serviceCategory === 'medicine' ? 'Medicine' :
                    serviceCategory === 'lab' ? 'Lab Tests' : 'Miscellaneous Services'}
          </DialogTitle>
          <DialogContent>
            <List>
              {mockIPDServices[serviceCategory]?.map((service) => (
                <ListItem
                  key={service.id}
                  button
                  onClick={() => handleServiceAdd(service)}
                >
                  <ListItemText
                    primary={service.name}
                    secondary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip label={service.category} size="small" variant="outlined" />
                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                          ₹{service.amount} {service.unit}
                        </Typography>
                      </Box>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setServiceDialogOpen(false)}>Cancel</Button>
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
            Select Insurance Provider / TPA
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
                    secondary={`Code: ${corporate.code} | Coverage: ${corporate.coverage}`}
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

export default IPDBillingPage;