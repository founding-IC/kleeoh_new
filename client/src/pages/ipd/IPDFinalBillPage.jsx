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
  Tooltip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Badge,
  Switch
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
  Save as SaveIcon,
  ExpandMore as ExpandMoreIcon,
  MonetizationOn as MoneyIcon,
  Description as DocumentIcon,
  Schedule as TimeIcon,
  CreditCard as CardIcon,
  Discount as DiscountIcon,
  Receipt as TaxIcon,
  LocalAtm as CashIcon,
  AccountBalanceWallet as WalletIcon,
  QrCode as QrCodeIcon
} from '@mui/icons-material';
// import { DatePicker } from '@mui/x-date-pickers/DatePicker';
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
// import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { MainLayout } from '../../components/layout';

const IPDFinalBillPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientHistory, setPatientHistory] = useState(null);
  const [finalBillData, setFinalBillData] = useState({
    billNumber: '',
    dischargeDate: new Date(),
    admissionDate: new Date(),
    totalStayDays: 0,
    roomCharges: 0,
    doctorCharges: 0,
    medicineCharges: 0,
    labCharges: 0,
    procedureCharges: 0,
    otherCharges: 0,
    subtotal: 0,
    discount: 0,
    discountType: 'percentage',
    cgst: 0,
    sgst: 0,
    igst: 0,
    totalAmount: 0,
    advancePaid: 0,
    interimBillsPaid: 0,
    balanceAmount: 0,
    paymentMode: 'cash',
    insuranceClaim: false,
    tpaAmount: 0,
    patientPayable: 0,
    notes: '',
    dischargedBy: '',
    printCopies: 2
  });
  const [finalBills, setFinalBills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedSections, setExpandedSections] = useState({
    room: true,
    doctor: true,
    medicine: true,
    lab: true,
    procedure: true,
    other: true
  });

  const steps = ['Select Patient', 'Review Charges', 'Payment Details', 'Generate Final Bill'];

  const paymentModes = [
    { value: 'cash', label: 'Cash', icon: <CashIcon /> },
    { value: 'card', label: 'Credit/Debit Card', icon: <CardIcon /> },
    { value: 'bank_transfer', label: 'Bank Transfer', icon: <BankIcon /> },
    { value: 'upi', label: 'UPI Payment', icon: <QrCodeIcon /> },
    { value: 'cheque', label: 'Cheque', icon: <DocumentIcon /> },
    { value: 'insurance', label: 'Insurance Claim', icon: <HospitalIcon /> }
  ];

  useEffect(() => {
    fetchDischargePatients();
    fetchFinalBills();
  }, []);

  useEffect(() => {
    if (selectedPatient) {
      fetchPatientHistory();
      generateFinalBillNumber();
      calculateStayDuration();
    }
  }, [selectedPatient]);

  useEffect(() => {
    calculateFinalBillTotals();
  }, [finalBillData.discount, finalBillData.discountType, finalBillData.insuranceClaim, finalBillData.tpaAmount]);

  const fetchDischargePatients = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4001/api/billing/ipd/discharge-patients');
      const data = await response.json();
      setPatients(data.patients || []);
    } catch (error) {
      console.error('Failed to fetch discharge patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientHistory = async () => {
    if (!selectedPatient) return;

    try {
      setLoading(true);
      const response = await fetch(`http://localhost:4001/api/billing/ipd/patient-history/${selectedPatient.uhid}`);
      const data = await response.json();
      setPatientHistory(data.history || null);

      if (data.history) {
        setFinalBillData(prev => ({
          ...prev,
          admissionDate: new Date(data.history.admissionDate),
          roomCharges: data.history.totalRoomCharges || 0,
          doctorCharges: data.history.totalDoctorCharges || 0,
          medicineCharges: data.history.totalMedicineCharges || 0,
          labCharges: data.history.totalLabCharges || 0,
          procedureCharges: data.history.totalProcedureCharges || 0,
          otherCharges: data.history.totalOtherCharges || 0,
          advancePaid: data.history.totalAdvancePaid || 0,
          interimBillsPaid: data.history.totalInterimBillsPaid || 0
        }));
      }
    } catch (error) {
      console.error('Failed to fetch patient history:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFinalBills = async () => {
    try {
      const response = await fetch('http://localhost:4001/api/billing/final-bills');
      const data = await response.json();
      setFinalBills(data.bills || []);
    } catch (error) {
      console.error('Failed to fetch final bills:', error);
    }
  };

  const generateFinalBillNumber = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const time = String(now.getTime()).slice(-6);

    setFinalBillData(prev => ({
      ...prev,
      billNumber: `FB/${year}${month}${day}${time}`
    }));
  };

  const calculateStayDuration = () => {
    if (selectedPatient) {
      const admission = new Date(selectedPatient.admissionDate);
      const discharge = new Date();
      const diffTime = Math.abs(discharge - admission);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      setFinalBillData(prev => ({
        ...prev,
        totalStayDays: diffDays,
        dischargeDate: discharge
      }));
    }
  };

  const calculateFinalBillTotals = () => {
    const subtotal = finalBillData.roomCharges + finalBillData.doctorCharges +
                   finalBillData.medicineCharges + finalBillData.labCharges +
                   finalBillData.procedureCharges + finalBillData.otherCharges;

    let discountAmount = 0;
    if (finalBillData.discountType === 'percentage') {
      discountAmount = (subtotal * finalBillData.discount) / 100;
    } else {
      discountAmount = finalBillData.discount;
    }

    const taxableAmount = subtotal - discountAmount;
    const cgst = (taxableAmount * 9) / 100;
    const sgst = (taxableAmount * 9) / 100;
    const totalAmount = taxableAmount + cgst + sgst;

    let patientPayable = totalAmount;
    if (finalBillData.insuranceClaim) {
      patientPayable = totalAmount - finalBillData.tpaAmount;
    }

    const balanceAmount = patientPayable - finalBillData.advancePaid - finalBillData.interimBillsPaid;

    setFinalBillData(prev => ({
      ...prev,
      subtotal,
      cgst,
      sgst,
      totalAmount,
      patientPayable,
      balanceAmount
    }));
  };

  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    setActiveStep(1);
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

  const generateFinalBill = async () => {
    try {
      setLoading(true);

      const billPayload = {
        ...finalBillData,
        patientId: selectedPatient.id,
        uhid: selectedPatient.uhid,
        billType: 'final'
      };

      const response = await fetch('http://localhost:4001/api/billing/final-bills', {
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
        setPatientHistory(null);
        setFinalBillData({
          billNumber: '',
          dischargeDate: new Date(),
          admissionDate: new Date(),
          totalStayDays: 0,
          roomCharges: 0,
          doctorCharges: 0,
          medicineCharges: 0,
          labCharges: 0,
          procedureCharges: 0,
          otherCharges: 0,
          subtotal: 0,
          discount: 0,
          discountType: 'percentage',
          cgst: 0,
          sgst: 0,
          igst: 0,
          totalAmount: 0,
          advancePaid: 0,
          interimBillsPaid: 0,
          balanceAmount: 0,
          paymentMode: 'cash',
          insuranceClaim: false,
          tpaAmount: 0,
          patientPayable: 0,
          notes: '',
          dischargedBy: '',
          printCopies: 2
        });
        fetchFinalBills();
        alert('Final bill generated successfully!');
      }
    } catch (error) {
      console.error('Failed to generate final bill:', error);
      alert('Failed to generate final bill');
    } finally {
      setLoading(false);
    }
  };

  const printBill = (bill) => {
    window.print();
  };

  const downloadBill = async (billId) => {
    try {
      const response = await fetch(`http://localhost:4001/api/billing/final-bills/${billId}/pdf`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `final-bill-${billId}.pdf`;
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

  const renderPatientSelection = () => (
    <Card elevation={3}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <PersonIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Select Patient for Discharge Billing</Typography>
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
                <TableCell>Stay Duration</TableCell>
                <TableCell>Doctor</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPatients.map((patient) => {
                const stayDays = Math.ceil((new Date() - new Date(patient.admissionDate)) / (1000 * 60 * 60 * 24));

                return (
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
                    <TableCell>
                      <Chip
                        label={`${stayDays} days`}
                        color={stayDays > 7 ? 'warning' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{patient.consultingDoctor}</TableCell>
                    <TableCell>
                      <Chip
                        label={patient.status}
                        color={patient.status === 'Ready for Discharge' ? 'success' : 'warning'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => handlePatientSelect(patient)}
                        startIcon={<CheckIcon />}
                        disabled={patient.status !== 'Ready for Discharge'}
                      >
                        Select
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );

  const renderChargeReview = () => (
    <Card elevation={3}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <MedicalIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Review Complete Charges</Typography>
        </Box>

        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="body2">
            Complete charge summary for patient: <strong>{selectedPatient?.name}</strong> (UHID: {selectedPatient?.uhid})
            <br />
            Stay Duration: {finalBillData.totalStayDays} days
            ({new Date(finalBillData.admissionDate).toLocaleDateString()} - {new Date(finalBillData.dischargeDate).toLocaleDateString()})
          </Typography>
        </Alert>

        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            {/* Room Charges Accordion */}
            <Accordion expanded={expandedSections.room} onChange={() => setExpandedSections(prev => ({ ...prev, room: !prev.room }))}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box display="flex" alignItems="center" width="100%">
                  <RoomIcon color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6" sx={{ flexGrow: 1 }}>Room Charges</Typography>
                  <Typography variant="h6" color="primary">₹{finalBillData.roomCharges.toFixed(2)}</Typography>
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <TextField
                  fullWidth
                  label="Room Charges"
                  type="number"
                  value={finalBillData.roomCharges}
                  onChange={(e) => setFinalBillData(prev => ({ ...prev, roomCharges: parseFloat(e.target.value) || 0 }))}
                  InputProps={{ startAdornment: '₹' }}
                />
                <Typography variant="caption" color="textSecondary" sx={{ mt: 1 }}>
                  Includes room rent, nursing charges, and allied services for {finalBillData.totalStayDays} days
                </Typography>
              </AccordionDetails>
            </Accordion>

            {/* Doctor Charges Accordion */}
            <Accordion expanded={expandedSections.doctor} onChange={() => setExpandedSections(prev => ({ ...prev, doctor: !prev.doctor }))}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box display="flex" alignItems="center" width="100%">
                  <MedicalIcon color="success" sx={{ mr: 1 }} />
                  <Typography variant="h6" sx={{ flexGrow: 1 }}>Doctor Charges</Typography>
                  <Typography variant="h6" color="success">₹{finalBillData.doctorCharges.toFixed(2)}</Typography>
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <TextField
                  fullWidth
                  label="Doctor Charges"
                  type="number"
                  value={finalBillData.doctorCharges}
                  onChange={(e) => setFinalBillData(prev => ({ ...prev, doctorCharges: parseFloat(e.target.value) || 0 }))}
                  InputProps={{ startAdornment: '₹' }}
                />
                <Typography variant="caption" color="textSecondary" sx={{ mt: 1 }}>
                  Consultation, visiting charges, and professional fees
                </Typography>
              </AccordionDetails>
            </Accordion>

            {/* Medicine Charges Accordion */}
            <Accordion expanded={expandedSections.medicine} onChange={() => setExpandedSections(prev => ({ ...prev, medicine: !prev.medicine }))}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box display="flex" alignItems="center" width="100%">
                  <PharmacyIcon color="warning" sx={{ mr: 1 }} />
                  <Typography variant="h6" sx={{ flexGrow: 1 }}>Medicine Charges</Typography>
                  <Typography variant="h6" color="warning">₹{finalBillData.medicineCharges.toFixed(2)}</Typography>
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <TextField
                  fullWidth
                  label="Medicine Charges"
                  type="number"
                  value={finalBillData.medicineCharges}
                  onChange={(e) => setFinalBillData(prev => ({ ...prev, medicineCharges: parseFloat(e.target.value) || 0 }))}
                  InputProps={{ startAdornment: '₹' }}
                />
                <Typography variant="caption" color="textSecondary" sx={{ mt: 1 }}>
                  Prescribed medicines, injections, and pharmacy items
                </Typography>
              </AccordionDetails>
            </Accordion>

            {/* Lab Charges Accordion */}
            <Accordion expanded={expandedSections.lab} onChange={() => setExpandedSections(prev => ({ ...prev, lab: !prev.lab }))}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box display="flex" alignItems="center" width="100%">
                  <LabIcon color="secondary" sx={{ mr: 1 }} />
                  <Typography variant="h6" sx={{ flexGrow: 1 }}>Lab Charges</Typography>
                  <Typography variant="h6" color="secondary">₹{finalBillData.labCharges.toFixed(2)}</Typography>
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <TextField
                  fullWidth
                  label="Lab Charges"
                  type="number"
                  value={finalBillData.labCharges}
                  onChange={(e) => setFinalBillData(prev => ({ ...prev, labCharges: parseFloat(e.target.value) || 0 }))}
                  InputProps={{ startAdornment: '₹' }}
                />
                <Typography variant="caption" color="textSecondary" sx={{ mt: 1 }}>
                  Laboratory tests, pathology, and diagnostic charges
                </Typography>
              </AccordionDetails>
            </Accordion>

            {/* Procedure Charges Accordion */}
            <Accordion expanded={expandedSections.procedure} onChange={() => setExpandedSections(prev => ({ ...prev, procedure: !prev.procedure }))}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box display="flex" alignItems="center" width="100%">
                  <ProcedureIcon color="error" sx={{ mr: 1 }} />
                  <Typography variant="h6" sx={{ flexGrow: 1 }}>Procedure Charges</Typography>
                  <Typography variant="h6" color="error">₹{finalBillData.procedureCharges.toFixed(2)}</Typography>
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <TextField
                  fullWidth
                  label="Procedure Charges"
                  type="number"
                  value={finalBillData.procedureCharges}
                  onChange={(e) => setFinalBillData(prev => ({ ...prev, procedureCharges: parseFloat(e.target.value) || 0 }))}
                  InputProps={{ startAdornment: '₹' }}
                />
                <Typography variant="caption" color="textSecondary" sx={{ mt: 1 }}>
                  Surgical procedures, OT charges, and operation theatre services
                </Typography>
              </AccordionDetails>
            </Accordion>

            {/* Other Charges Accordion */}
            <Accordion expanded={expandedSections.other} onChange={() => setExpandedSections(prev => ({ ...prev, other: !prev.other }))}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box display="flex" alignItems="center" width="100%">
                  <HospitalIcon sx={{ mr: 1 }} />
                  <Typography variant="h6" sx={{ flexGrow: 1 }}>Other Charges</Typography>
                  <Typography variant="h6">₹{finalBillData.otherCharges.toFixed(2)}</Typography>
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <TextField
                  fullWidth
                  label="Other Charges"
                  type="number"
                  value={finalBillData.otherCharges}
                  onChange={(e) => setFinalBillData(prev => ({ ...prev, otherCharges: parseFloat(e.target.value) || 0 }))}
                  InputProps={{ startAdornment: '₹' }}
                />
                <Typography variant="caption" color="textSecondary" sx={{ mt: 1 }}>
                  Miscellaneous charges, equipment usage, and other services
                </Typography>
              </AccordionDetails>
            </Accordion>
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper elevation={2} sx={{ p: 2, position: 'sticky', top: 20 }}>
              <Typography variant="h6" gutterBottom color="primary">
                Charge Summary
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="body2">Subtotal:</Typography>
                <Typography variant="body2" fontWeight="bold">₹{finalBillData.subtotal.toFixed(2)}</Typography>
              </Box>

              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="body2">Previous Payments:</Typography>
                <Typography variant="body2" color="success.main">
                  -₹{(finalBillData.advancePaid + finalBillData.interimBillsPaid).toFixed(2)}
                </Typography>
              </Box>

              <Divider sx={{ my: 1 }} />

              <Box display="flex" justifyContent="space-between">
                <Typography variant="h6" color="primary">Net Amount:</Typography>
                <Typography variant="h6" color="primary">
                  ₹{(finalBillData.subtotal - finalBillData.advancePaid - finalBillData.interimBillsPaid).toFixed(2)}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderPaymentDetails = () => (
    <Card elevation={3}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <PaymentIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Payment & Billing Details</Typography>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper elevation={1} sx={{ p: 2, mb: 2 }}>
              <Typography variant="h6" gutterBottom>Discount Details</Typography>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Discount Type</InputLabel>
                    <Select
                      value={finalBillData.discountType}
                      onChange={(e) => setFinalBillData(prev => ({ ...prev, discountType: e.target.value }))}
                    >
                      <MenuItem value="percentage">Percentage (%)</MenuItem>
                      <MenuItem value="amount">Fixed Amount (₹)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label={`Discount ${finalBillData.discountType === 'percentage' ? '(%)' : '(₹)'}`}
                    type="number"
                    value={finalBillData.discount}
                    onChange={(e) => setFinalBillData(prev => ({ ...prev, discount: parseFloat(e.target.value) || 0 }))}
                    inputProps={{ min: 0, step: 0.01 }}
                  />
                </Grid>
              </Grid>
            </Paper>

            <Paper elevation={1} sx={{ p: 2, mb: 2 }}>
              <Typography variant="h6" gutterBottom>Insurance & TPA</Typography>

              <FormControlLabel
                control={
                  <Switch
                    checked={finalBillData.insuranceClaim}
                    onChange={(e) => setFinalBillData(prev => ({ ...prev, insuranceClaim: e.target.checked }))}
                  />
                }
                label="Insurance Claim Applicable"
              />

              {finalBillData.insuranceClaim && (
                <TextField
                  fullWidth
                  label="TPA Approved Amount"
                  type="number"
                  value={finalBillData.tpaAmount}
                  onChange={(e) => setFinalBillData(prev => ({ ...prev, tpaAmount: parseFloat(e.target.value) || 0 }))}
                  InputProps={{ startAdornment: '₹' }}
                  sx={{ mt: 2 }}
                />
              )}
            </Paper>

            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>Payment Mode</Typography>

              <FormControl fullWidth>
                <InputLabel>Payment Mode</InputLabel>
                <Select
                  value={finalBillData.paymentMode}
                  onChange={(e) => setFinalBillData(prev => ({ ...prev, paymentMode: e.target.value }))}
                >
                  {paymentModes.map((mode) => (
                    <MenuItem key={mode.value} value={mode.value}>
                      <Box display="flex" alignItems="center">
                        {mode.icon}
                        <Typography sx={{ ml: 1 }}>{mode.label}</Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper elevation={2} sx={{ p: 3, bgcolor: 'grey.50' }}>
              <Typography variant="h6" gutterBottom color="primary">
                Final Bill Summary
              </Typography>

              <Grid container spacing={1}>
                <Grid item xs={8}>
                  <Typography variant="body2">Subtotal:</Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography variant="body2" align="right">₹{finalBillData.subtotal.toFixed(2)}</Typography>
                </Grid>

                <Grid item xs={8}>
                  <Typography variant="body2">Discount:</Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography variant="body2" align="right" color="error">
                    -₹{(finalBillData.discountType === 'percentage'
                      ? (finalBillData.subtotal * finalBillData.discount) / 100
                      : finalBillData.discount).toFixed(2)}
                  </Typography>
                </Grid>

                <Grid item xs={8}>
                  <Typography variant="body2">CGST (9%):</Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography variant="body2" align="right">₹{finalBillData.cgst.toFixed(2)}</Typography>
                </Grid>

                <Grid item xs={8}>
                  <Typography variant="body2">SGST (9%):</Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography variant="body2" align="right">₹{finalBillData.sgst.toFixed(2)}</Typography>
                </Grid>

                <Grid item xs={12}>
                  <Divider sx={{ my: 1 }} />
                </Grid>

                <Grid item xs={8}>
                  <Typography variant="body1" fontWeight="bold">Total Amount:</Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography variant="body1" fontWeight="bold" align="right">₹{finalBillData.totalAmount.toFixed(2)}</Typography>
                </Grid>

                {finalBillData.insuranceClaim && (
                  <>
                    <Grid item xs={8}>
                      <Typography variant="body2" color="success.main">TPA Amount:</Typography>
                    </Grid>
                    <Grid item xs={4}>
                      <Typography variant="body2" color="success.main" align="right">-₹{finalBillData.tpaAmount.toFixed(2)}</Typography>
                    </Grid>
                  </>
                )}

                <Grid item xs={8}>
                  <Typography variant="body2" color="warning.main">Advance Paid:</Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography variant="body2" color="warning.main" align="right">-₹{finalBillData.advancePaid.toFixed(2)}</Typography>
                </Grid>

                <Grid item xs={8}>
                  <Typography variant="body2" color="warning.main">Interim Bills Paid:</Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography variant="body2" color="warning.main" align="right">-₹{finalBillData.interimBillsPaid.toFixed(2)}</Typography>
                </Grid>

                <Grid item xs={12}>
                  <Divider sx={{ my: 1 }} />
                </Grid>

                <Grid item xs={8}>
                  <Typography variant="h6" color="primary">Balance Amount:</Typography>
                </Grid>
                <Grid item xs={4}>
                  <Typography variant="h6" color="primary" align="right">₹{finalBillData.balanceAmount.toFixed(2)}</Typography>
                </Grid>
              </Grid>
            </Paper>

            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Discharged By"
                  value={finalBillData.dischargedBy}
                  onChange={(e) => setFinalBillData(prev => ({ ...prev, dischargedBy: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  multiline
                  rows={3}
                  value={finalBillData.notes}
                  onChange={(e) => setFinalBillData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Additional notes for final bill..."
                />
              </Grid>
            </Grid>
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
          <Typography variant="h6">Generate Final Discharge Bill</Typography>
        </Box>

        <Alert severity="success" sx={{ mb: 3 }}>
          <Typography variant="body2">
            Ready to generate final discharge bill for <strong>{selectedPatient?.name}</strong>
            <br />
            Total amount: <strong>₹{finalBillData.totalAmount.toFixed(2)}</strong> |
            Balance to collect: <strong>₹{finalBillData.balanceAmount.toFixed(2)}</strong>
          </Typography>
        </Alert>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Print Copies</InputLabel>
              <Select
                value={finalBillData.printCopies}
                onChange={(e) => setFinalBillData(prev => ({ ...prev, printCopies: e.target.value }))}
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
                onClick={generateFinalBill}
                disabled={loading}
                fullWidth
                color="success"
              >
                Generate Final Bill
              </Button>
            </Box>
          </Grid>
        </Grid>

        {loading && <LinearProgress sx={{ mt: 2 }} />}
      </CardContent>
    </Card>
  );

  const renderFinalBillsList = () => (
    <Card elevation={3}>
      <CardContent>
        <Box display="flex" alignItems="center" justify="space-between" mb={2}>
          <Box display="flex" alignItems="center">
            <ReceiptIcon color="primary" sx={{ mr: 1 }} />
            <Typography variant="h6">Final Bills History</Typography>
          </Box>
          <Chip label={`${finalBills.length} Bills`} color="success" />
        </Box>

        <TableContainer component={Paper} elevation={1}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Bill Number</TableCell>
                <TableCell>Patient</TableCell>
                <TableCell>UHID</TableCell>
                <TableCell>Discharge Date</TableCell>
                <TableCell>Stay Duration</TableCell>
                <TableCell>Total Amount</TableCell>
                <TableCell>Balance</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {finalBills.map((bill) => (
                <TableRow key={bill.id} hover>
                  <TableCell>
                    <Chip label={bill.billNumber} color="success" size="small" />
                  </TableCell>
                  <TableCell>{bill.patientName}</TableCell>
                  <TableCell>{bill.uhid}</TableCell>
                  <TableCell>{new Date(bill.dischargeDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Chip label={`${bill.stayDays} days`} size="small" />
                  </TableCell>
                  <TableCell>₹{bill.totalAmount}</TableCell>
                  <TableCell>
                    <Typography
                      variant="body2"
                      color={bill.balanceAmount > 0 ? 'error' : 'success'}
                      fontWeight="bold"
                    >
                      ₹{bill.balanceAmount}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={bill.status}
                      color={bill.status === 'Paid' ? 'success' : 'warning'}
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
            <ReceiptIcon sx={{ fontSize: 40, color: 'success.main', mr: 2 }} />
            <Box>
              <Typography variant="h4" component="h1" gutterBottom>
                IPD Final Billing
              </Typography>
              <Typography variant="subtitle1" color="textSecondary">
                Generate comprehensive final discharge bills for IPD patients
              </Typography>
            </Box>
          </Box>

          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} sx={{ mb: 3 }}>
            <Tab label="Generate Final Bill" icon={<ReceiptIcon />} />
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
              {activeStep === 1 && renderChargeReview()}
              {activeStep === 2 && renderPaymentDetails()}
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
                    (activeStep === 0 && !selectedPatient)
                  }
                  endIcon={<CheckIcon />}
                >
                  {activeStep === steps.length - 1 ? 'Finish' : 'Next'}
                </Button>
              </Box>
            </Box>
          )}

          {activeTab === 1 && renderFinalBillsList()}
        </Paper>

        <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} maxWidth="lg" fullWidth>
          <DialogTitle>Final Bill Preview</DialogTitle>
          <DialogContent>
            <Typography variant="body2">
              Final bill preview functionality would be implemented here with comprehensive bill formatting.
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

export default IPDFinalBillPage;