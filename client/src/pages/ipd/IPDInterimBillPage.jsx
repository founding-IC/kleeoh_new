import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Stepper,
  Step,
  StepLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Tabs,
  Tab,
  Checkbox,
  FormControlLabel,
  Divider,
  Avatar,
  LinearProgress,
  Tooltip
} from '@mui/material';
import {
  Receipt as ReceiptIcon,
  Person as PersonIcon,
  MedicalServices as MedicalIcon,
  Payment as PaymentIcon,
  Print as PrintIcon,
  Download as DownloadIcon,
  Search as SearchIcon,
  CalendarToday as CalendarIcon,
  LocalHospital as HospitalIcon,
  AccountBalance as BankIcon,
  LocalPharmacy as PharmacyIcon,
  Science as LabIcon,
  Healing as ProcedureIcon,
  Hotel as RoomIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Warning as WarningIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  Send as SendIcon,
  Save as SaveIcon
} from '@mui/icons-material';
// import { DatePicker } from '@mui/x-date-pickers/DatePicker';
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
// import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { MainLayout } from '../../components/layout';

const IPDInterimBillPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [charges, setCharges] = useState([]);
  const [selectedCharges, setSelectedCharges] = useState([]);
  const [billData, setBillData] = useState({
    billNumber: '',
    billDate: new Date(),
    billPeriod: {
      from: new Date(),
      to: new Date()
    },
    billType: 'interim',
    totalAmount: 0,
    paidAmount: 0,
    balanceAmount: 0,
    discount: 0,
    cgst: 0,
    sgst: 0,
    igst: 0,
    notes: '',
    authorizedBy: '',
    printCopies: 1
  });
  const [interimBills, setInterimBills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const steps = ['Select Patient', 'Select Charges', 'Bill Details', 'Generate Bill'];

  const chargeCategories = [
    { id: 'room', name: 'Room Charges', icon: <RoomIcon />, color: '#2196F3' },
    { id: 'doctor', name: 'Doctor Charges', icon: <MedicalIcon />, color: '#4CAF50' },
    { id: 'medicine', name: 'Medicine', icon: <PharmacyIcon />, color: '#FF9800' },
    { id: 'lab', name: 'Lab Tests', icon: <LabIcon />, color: '#9C27B0' },
    { id: 'procedure', name: 'Procedures', icon: <ProcedureIcon />, color: '#F44336' },
    { id: 'other', name: 'Other Charges', icon: <HospitalIcon />, color: '#795548' }
  ];

  useEffect(() => {
    fetchIPDPatients();
    fetchInterimBills();
  }, []);

  useEffect(() => {
    if (selectedPatient) {
      fetchPatientCharges();
      generateBillNumber();
    }
  }, [selectedPatient]);

  useEffect(() => {
    calculateTotals();
  }, [selectedCharges, billData.discount]);

  const fetchIPDPatients = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4001/api/billing/ipd/patients');
      const data = await response.json();
      setPatients(data.patients || []);
    } catch (error) {
      console.error('Failed to fetch IPD patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientCharges = async () => {
    if (!selectedPatient) return;

    try {
      setLoading(true);
      const response = await fetch(`http://localhost:4001/api/billing/ipd/charges/${selectedPatient.uhid}`);
      const data = await response.json();
      setCharges(data.charges || []);
    } catch (error) {
      console.error('Failed to fetch patient charges:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchInterimBills = async () => {
    try {
      const response = await fetch('http://localhost:4001/api/billing/interim-bills');
      const data = await response.json();
      setInterimBills(data.bills || []);
    } catch (error) {
      console.error('Failed to fetch interim bills:', error);
    }
  };

  const generateBillNumber = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const time = String(now.getTime()).slice(-6);

    setBillData(prev => ({
      ...prev,
      billNumber: `IB/${year}${month}${day}${time}`
    }));
  };

  const calculateTotals = () => {
    const subtotal = selectedCharges.reduce((sum, charge) => sum + (charge.amount * charge.quantity), 0);
    const discountAmount = (subtotal * billData.discount) / 100;
    const taxableAmount = subtotal - discountAmount;
    const cgst = (taxableAmount * 9) / 100;
    const sgst = (taxableAmount * 9) / 100;
    const totalAmount = taxableAmount + cgst + sgst;

    setBillData(prev => ({
      ...prev,
      totalAmount,
      cgst,
      sgst,
      balanceAmount: totalAmount - prev.paidAmount
    }));
  };

  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    setActiveStep(1);
  };

  const handleChargeSelect = (charge) => {
    const existingIndex = selectedCharges.findIndex(c => c.id === charge.id);
    if (existingIndex >= 0) {
      setSelectedCharges(prev => prev.filter(c => c.id !== charge.id));
    } else {
      setSelectedCharges(prev => [...prev, { ...charge, quantity: 1 }]);
    }
  };

  const updateChargeQuantity = (chargeId, quantity) => {
    setSelectedCharges(prev =>
      prev.map(charge =>
        charge.id === chargeId ? { ...charge, quantity: Math.max(1, quantity) } : charge
      )
    );
  };

  const handleNext = () => {
    if (activeStep < steps.length - 1) {
      setActiveStep(activeStep + 1);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep(activeStep - 1);
    }
  };

  const generateInterimBill = async () => {
    try {
      setLoading(true);

      const billPayload = {
        ...billData,
        patientId: selectedPatient.id,
        uhid: selectedPatient.uhid,
        charges: selectedCharges,
        billType: 'interim'
      };

      const response = await fetch('http://localhost:4001/api/billing/interim-bills', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(billPayload),
      });

      const result = await response.json();
      if (result.success) {
        setActiveStep(0);
        setSelectedPatient(null);
        setSelectedCharges([]);
        setBillData({
          billNumber: '',
          billDate: new Date(),
          billPeriod: { from: new Date(), to: new Date() },
          billType: 'interim',
          totalAmount: 0,
          paidAmount: 0,
          balanceAmount: 0,
          discount: 0,
          cgst: 0,
          sgst: 0,
          igst: 0,
          notes: '',
          authorizedBy: '',
          printCopies: 1
        });
        fetchInterimBills();
        alert('Interim bill generated successfully!');
      }
    } catch (error) {
      console.error('Failed to generate interim bill:', error);
      alert('Failed to generate interim bill');
    } finally {
      setLoading(false);
    }
  };

  const printBill = (bill) => {
    window.print();
  };

  const downloadBill = async (billId) => {
    try {
      const response = await fetch(`http://localhost:4001/api/billing/interim-bills/${billId}/pdf`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `interim-bill-${billId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Failed to download bill:', error);
    }
  };

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.uhid.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCharges = charges.filter(charge =>
    charge.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderPatientSelection = () => (
    <Card elevation={3}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <PersonIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Select IPD Patient</Typography>
        </Box>

        <TextField
          fullWidth
          placeholder="Search by name or UHID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />
          }}
          sx={{ mb: 2 }}
        />

        <TableContainer component={Paper} elevation={1}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>UHID</TableCell>
                <TableCell>Patient Name</TableCell>
                <TableCell>Room</TableCell>
                <TableCell>Admission Date</TableCell>
                <TableCell>Doctor</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPatients.map((patient) => (
                <TableRow key={patient.uhid} hover>
                  <TableCell>
                    <Chip label={patient.uhid} color="primary" size="small" />
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center">
                      <Avatar sx={{ mr: 1, bgcolor: 'primary.main' }}>
                        {patient.name.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          {patient.name}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {patient.age} years, {patient.gender}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{patient.roomNumber}</TableCell>
                  <TableCell>{new Date(patient.admissionDate).toLocaleDateString()}</TableCell>
                  <TableCell>{patient.consultingDoctor}</TableCell>
                  <TableCell>
                    <Chip
                      label={patient.status}
                      color={patient.status === 'Active' ? 'success' : 'warning'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => handlePatientSelect(patient)}
                      startIcon={<CheckIcon />}
                    >
                      Select
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );

  const renderChargeSelection = () => (
    <Card elevation={3}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <MedicalIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Select Charges for Interim Bill</Typography>
        </Box>

        <Alert severity="info" sx={{ mb: 2 }}>
          <Typography variant="body2">
            Select charges incurred during the current billing period for patient: <strong>{selectedPatient?.name}</strong> (UHID: {selectedPatient?.uhid})
          </Typography>
        </Alert>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          {chargeCategories.map((category) => (
            <Grid item xs={12} md={2} key={category.id}>
              <Card
                sx={{
                  height: '100px',
                  cursor: 'pointer',
                  border: '2px solid transparent',
                  '&:hover': {
                    borderColor: category.color,
                    transform: 'translateY(-2px)',
                    boxShadow: 3
                  }
                }}
              >
                <CardContent sx={{ textAlign: 'center', p: 1 }}>
                  <Box color={category.color} sx={{ mb: 1 }}>
                    {category.icon}
                  </Box>
                  <Typography variant="caption" display="block">
                    {category.name}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {filteredCharges.filter(c => c.category === category.id).length} items
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <TextField
          fullWidth
          placeholder="Search charges..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />
          }}
          sx={{ mb: 2 }}
        />

        <TableContainer component={Paper} elevation={1}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox />
                </TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Rate</TableCell>
                <TableCell>Quantity</TableCell>
                <TableCell>Amount</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredCharges.map((charge) => {
                const isSelected = selectedCharges.some(c => c.id === charge.id);
                const selectedCharge = selectedCharges.find(c => c.id === charge.id);

                return (
                  <TableRow key={charge.id} hover>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={isSelected}
                        onChange={() => handleChargeSelect(charge)}
                      />
                    </TableCell>
                    <TableCell>{charge.description}</TableCell>
                    <TableCell>
                      <Chip
                        label={charge.category}
                        size="small"
                        color={charge.category === 'room' ? 'primary' : 'default'}
                      />
                    </TableCell>
                    <TableCell>{new Date(charge.date).toLocaleDateString()}</TableCell>
                    <TableCell>₹{charge.rate}</TableCell>
                    <TableCell>
                      {isSelected ? (
                        <TextField
                          type="number"
                          size="small"
                          value={selectedCharge?.quantity || 1}
                          onChange={(e) => updateChargeQuantity(charge.id, parseInt(e.target.value))}
                          inputProps={{ min: 1, style: { width: '60px' } }}
                        />
                      ) : (
                        charge.quantity
                      )}
                    </TableCell>
                    <TableCell>
                      ₹{(charge.rate * (selectedCharge?.quantity || charge.quantity)).toFixed(2)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {selectedCharges.length > 0 && (
          <Box mt={2} p={2} bgcolor="grey.50" borderRadius={1}>
            <Typography variant="h6" gutterBottom>
              Selected Charges Summary
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2">
                  Total Items: {selectedCharges.length}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" align="right">
                  Subtotal: ₹{selectedCharges.reduce((sum, charge) => sum + (charge.rate * charge.quantity), 0).toFixed(2)}
                </Typography>
              </Grid>
            </Grid>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const renderBillDetails = () => (
    <Card elevation={3}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <ReceiptIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Interim Bill Details</Typography>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Bill Number"
              value={billData.billNumber}
              disabled
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            {/* <LocalizationProvider dateAdapter={AdapterDateFns}> */}
              {/* <DatePicker
                label="Bill Date"
                value={billData.billDate}
                onChange={(date) => setBillData(prev => ({ ...prev, billDate: date }))}
                renderInput={(params) => <TextField {...params} fullWidth />}
              /> */}
              <TextField
                label="Bill Date"
                type="date"
                value={billData.billDate}
                onChange={(e) => setBillData(prev => ({ ...prev, billDate: e.target.value }))}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            {/* </LocalizationProvider> */}
          </Grid>
          <Grid item xs={12} md={6}>
            {/* <LocalizationProvider dateAdapter={AdapterDateFns}> */}
              {/* <DatePicker
                label="Period From"
                value={billData.billPeriod.from}
                onChange={(date) => setBillData(prev => ({
                  ...prev,
                  billPeriod: { ...prev.billPeriod, from: date }
                }))}
                renderInput={(params) => <TextField {...params} fullWidth />}
              /> */}
              <TextField
                label="Period From"
                type="date"
                value={billData.billPeriod.from}
                onChange={(e) => setBillData(prev => ({
                  ...prev,
                  billPeriod: { ...prev.billPeriod, from: e.target.value }
                }))}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            {/* </LocalizationProvider> */}
          </Grid>
          <Grid item xs={12} md={6}>
            {/* <LocalizationProvider dateAdapter={AdapterDateFns}> */}
              {/* <DatePicker
                label="Period To"
                value={billData.billPeriod.to}
                onChange={(date) => setBillData(prev => ({
                  ...prev,
                  billPeriod: { ...prev.billPeriod, to: date }
                }))}
                renderInput={(params) => <TextField {...params} fullWidth />}
              /> */}
              <TextField
                label="Period To"
                type="date"
                value={billData.billPeriod.to}
                onChange={(e) => setBillData(prev => ({
                  ...prev,
                  billPeriod: { ...prev.billPeriod, to: e.target.value }
                }))}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            {/* </LocalizationProvider> */}
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Discount (%)"
              type="number"
              value={billData.discount}
              onChange={(e) => setBillData(prev => ({ ...prev, discount: parseFloat(e.target.value) || 0 }))}
              inputProps={{ min: 0, max: 100, step: 0.01 }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Authorized By"
              value={billData.authorizedBy}
              onChange={(e) => setBillData(prev => ({ ...prev, authorizedBy: e.target.value }))}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Notes"
              multiline
              rows={3}
              value={billData.notes}
              onChange={(e) => setBillData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Additional notes for the interim bill..."
            />
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        <Typography variant="h6" gutterBottom>
          Bill Summary
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography variant="body2" color="textSecondary">Subtotal</Typography>
              <Typography variant="h6">
                ₹{selectedCharges.reduce((sum, charge) => sum + (charge.rate * charge.quantity), 0).toFixed(2)}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography variant="body2" color="textSecondary">Discount</Typography>
              <Typography variant="h6" color="error">
                -₹{((selectedCharges.reduce((sum, charge) => sum + (charge.rate * charge.quantity), 0) * billData.discount) / 100).toFixed(2)}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography variant="body2" color="textSecondary">CGST (9%)</Typography>
              <Typography variant="h6">₹{billData.cgst.toFixed(2)}</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography variant="body2" color="textSecondary">SGST (9%)</Typography>
              <Typography variant="h6">₹{billData.sgst.toFixed(2)}</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12}>
            <Paper elevation={2} sx={{ p: 2, bgcolor: 'primary.main', color: 'white' }}>
              <Typography variant="body2">Total Amount</Typography>
              <Typography variant="h4">₹{billData.totalAmount.toFixed(2)}</Typography>
            </Paper>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderBillGeneration = () => (
    <Card elevation={3}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <CheckIcon color="success" sx={{ mr: 1 }} />
          <Typography variant="h6">Generate Interim Bill</Typography>
        </Box>

        <Alert severity="success" sx={{ mb: 3 }}>
          <Typography variant="body2">
            Ready to generate interim bill for <strong>{selectedPatient?.name}</strong> with total amount of <strong>₹{billData.totalAmount.toFixed(2)}</strong>
          </Typography>
        </Alert>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Print Copies</InputLabel>
              <Select
                value={billData.printCopies}
                onChange={(e) => setBillData(prev => ({ ...prev, printCopies: e.target.value }))}
              >
                <MenuItem value={1}>1 Copy</MenuItem>
                <MenuItem value={2}>2 Copies</MenuItem>
                <MenuItem value={3}>3 Copies</MenuItem>
                <MenuItem value={4}>4 Copies</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box display="flex" gap={2}>
              <Button
                variant="outlined"
                startIcon={<ViewIcon />}
                onClick={() => setPreviewOpen(true)}
                fullWidth
              >
                Preview
              </Button>
              <Button
                variant="contained"
                startIcon={<ReceiptIcon />}
                onClick={generateInterimBill}
                disabled={loading}
                fullWidth
              >
                Generate Bill
              </Button>
            </Box>
          </Grid>
        </Grid>

        {loading && <LinearProgress sx={{ mt: 2 }} />}
      </CardContent>
    </Card>
  );

  const renderInterimBillsList = () => (
    <Card elevation={3}>
      <CardContent>
        <Box display="flex" alignItems="center" justify="space-between" mb={2}>
          <Box display="flex" alignItems="center">
            <ReceiptIcon color="primary" sx={{ mr: 1 }} />
            <Typography variant="h6">Interim Bills History</Typography>
          </Box>
          <Chip label={`${interimBills.length} Bills`} color="primary" />
        </Box>

        <TableContainer component={Paper} elevation={1}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Bill Number</TableCell>
                <TableCell>Patient</TableCell>
                <TableCell>UHID</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Period</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {interimBills.map((bill) => (
                <TableRow key={bill.id} hover>
                  <TableCell>
                    <Chip label={bill.billNumber} color="primary" size="small" />
                  </TableCell>
                  <TableCell>{bill.patientName}</TableCell>
                  <TableCell>{bill.uhid}</TableCell>
                  <TableCell>{new Date(bill.billDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Typography variant="caption">
                      {new Date(bill.periodFrom).toLocaleDateString()} - {new Date(bill.periodTo).toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell>₹{bill.totalAmount}</TableCell>
                  <TableCell>
                    <Chip
                      label={bill.status}
                      color={bill.status === 'Generated' ? 'success' : 'warning'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Box display="flex" gap={1}>
                      <Tooltip title="View">
                        <IconButton size="small" color="primary">
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Print">
                        <IconButton size="small" color="secondary" onClick={() => printBill(bill)}>
                          <PrintIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Download">
                        <IconButton size="small" color="success" onClick={() => downloadBill(bill.id)}>
                          <DownloadIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );

  return (
    <MainLayout>
    {/* <LocalizationProvider dateAdapter={AdapterDateFns}> */}
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Paper elevation={3} sx={{ p: 3 }}>
          <Box display="flex" alignItems="center" mb={3}>
            <ReceiptIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
            <Box>
              <Typography variant="h4" component="h1" gutterBottom>
                IPD Interim Billing
              </Typography>
              <Typography variant="subtitle1" color="textSecondary">
                Generate interim bills for ongoing IPD treatments
              </Typography>
            </Box>
          </Box>

          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} sx={{ mb: 3 }}>
            <Tab label="Generate Bill" icon={<ReceiptIcon />} />
            <Tab label="Bills History" icon={<ViewIcon />} />
          </Tabs>

          {activeTab === 0 && (
            <Box>
              <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                {steps.map((label) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>

              {activeStep === 0 && renderPatientSelection()}
              {activeStep === 1 && renderChargeSelection()}
              {activeStep === 2 && renderBillDetails()}
              {activeStep === 3 && renderBillGeneration()}

              <Box display="flex" justifyContent="space-between" mt={3}>
                <Button
                  onClick={handleBack}
                  disabled={activeStep === 0}
                  startIcon={<CancelIcon />}
                >
                  Back
                </Button>
                <Button
                  variant="contained"
                  onClick={handleNext}
                  disabled={
                    activeStep >= steps.length - 1 ||
                    (activeStep === 0 && !selectedPatient) ||
                    (activeStep === 1 && selectedCharges.length === 0)
                  }
                  endIcon={<CheckIcon />}
                >
                  {activeStep === steps.length - 1 ? 'Finish' : 'Next'}
                </Button>
              </Box>
            </Box>
          )}

          {activeTab === 1 && renderInterimBillsList()}
        </Paper>

        <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>Bill Preview</DialogTitle>
          <DialogContent>
            <Typography variant="body2">
              Bill preview functionality would be implemented here with proper bill formatting.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPreviewOpen(false)}>Close</Button>
            <Button variant="contained" startIcon={<PrintIcon />}>
              Print
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    {/* </LocalizationProvider> */}    </MainLayout>

  );
};

export default IPDInterimBillPage;