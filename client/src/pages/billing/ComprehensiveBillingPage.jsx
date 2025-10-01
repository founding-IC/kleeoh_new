/**
 * Comprehensive Billing Page for Kleeoh Enterprise Medical Platform
 * Enterprise-grade billing system with service rates, quantities, discounts, and real-time calculations
 */

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Chip,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Paper,
  Divider,
  Tab,
  Tabs,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  FormControlLabel,
  Checkbox,
  Autocomplete,
  Tooltip
} from '@mui/material';
import {
  Receipt as BillingIcon,
  Person as PersonIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Save as SaveIcon,
  Print as PrintIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  AttachMoney as MoneyIcon,
  Percent as PercentIcon,
  LocalOffer as DiscountIcon,
  AccountBalance as PaymentIcon,
  ExpandMore as ExpandMoreIcon,
  MedicalServices as ServiceIcon,
  Calculate as CalculatorIcon,
  Assignment as InvoiceIcon,
  Security as InsuranceIcon,
  Check as CheckIcon,
  Warning as WarningIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const ComprehensiveBillingPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  const [currentTab, setCurrentTab] = useState(0);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientSearchOpen, setPatientSearchOpen] = useState(false);
  const [serviceSearchOpen, setServiceSearchOpen] = useState(false);
  const [billPreviewOpen, setBillPreviewOpen] = useState(false);

  const [billData, setBillData] = useState({
    // Patient Information
    patientId: '',
    uhid: '',
    patientName: '',
    age: '',
    gender: '',
    mobileNumber: '',

    // Bill Information
    billNumber: `BL${Date.now()}`,
    billDate: new Date().toISOString().split('T')[0],
    billType: 'OPD',
    departmentId: '',
    doctorId: '',

    // Services and Items
    services: [],

    // Payment Information
    paymentMode: 'Cash',
    paidAmount: 0,

    // Discount Information
    hospitalDiscountPercent: 0,
    hospitalDiscountAmount: 0,
    doctorDiscountPercent: 0,
    doctorDiscountAmount: 0,
    corporateDiscountPercent: 0,
    corporateDiscountAmount: 0,
    seniorCitizenDiscount: false,
    seniorCitizenDiscountPercent: 5,
    seniorCitizenDiscountAmount: 0,
    employeeDiscount: false,
    employeeDiscountPercent: 10,
    employeeDiscountAmount: 0,
    customDiscountAmount: 0,
    discountReason: '',

    // Tax Information
    cgstPercent: 9,
    sgstPercent: 9,
    igstPercent: 18,
    taxApplicable: true,

    // Insurance Information
    insuranceApplicable: false,
    insuranceProvider: '',
    policyNumber: '',
    claimAmount: 0,
    approvalNumber: '',
    patientCoPayPercent: 10,

    // Additional Information
    referenceNumber: '',
    notes: '',
    urgency: 'Normal'
  });

  // Mock data
  const mockPatients = [
    {
      id: 1,
      uhid: 'KLE18556',
      name: 'AMIT RAO',
      age: 45,
      gender: 'Male',
      mobile: '9876543210',
      insuranceStatus: 'Active'
    },
    {
      id: 2,
      uhid: 'KLE18547',
      name: 'SACHINKUMAR GODHA',
      age: 38,
      gender: 'Male',
      mobile: '9876543211',
      insuranceStatus: 'None'
    }
  ];

  const mockServices = [
    {
      id: 1,
      code: 'CONS001',
      name: 'General Consultation',
      category: 'Consultation',
      rate: 500,
      taxable: true,
      unit: 'Session'
    },
    {
      id: 2,
      code: 'LAB001',
      name: 'Complete Blood Count (CBC)',
      category: 'Laboratory',
      rate: 300,
      taxable: true,
      unit: 'Test'
    },
    {
      id: 3,
      code: 'RAD001',
      name: 'Chest X-Ray',
      category: 'Radiology',
      rate: 800,
      taxable: true,
      unit: 'Film'
    },
    {
      id: 4,
      code: 'PROC001',
      name: 'Minor Surgery',
      category: 'Procedure',
      rate: 2500,
      taxable: true,
      unit: 'Procedure'
    },
    {
      id: 5,
      code: 'MED001',
      name: 'Paracetamol 500mg',
      category: 'Medicine',
      rate: 2,
      taxable: false,
      unit: 'Tablet'
    }
  ];

  const paymentModes = ['Cash', 'Card', 'UPI', 'Bank Transfer', 'Cheque', 'Insurance'];
  const billTypes = ['OPD', 'IPD', 'Emergency', 'Pharmacy', 'Laboratory', 'Radiology'];

  // Calculations
  const calculateBillTotals = () => {
    const grossAmount = billData.services.reduce((total, service) => {
      return total + (service.rate * service.quantity);
    }, 0);

    // Calculate discounts
    const hospitalDiscount = (grossAmount * billData.hospitalDiscountPercent) / 100;
    const doctorDiscount = (grossAmount * billData.doctorDiscountPercent) / 100;
    const corporateDiscount = (grossAmount * billData.corporateDiscountPercent) / 100;
    const seniorDiscount = billData.seniorCitizenDiscount ? (grossAmount * billData.seniorCitizenDiscountPercent) / 100 : 0;
    const employeeDiscount = billData.employeeDiscount ? (grossAmount * billData.employeeDiscountPercent) / 100 : 0;

    const totalDiscountAmount = hospitalDiscount + doctorDiscount + corporateDiscount +
                               seniorDiscount + employeeDiscount + billData.customDiscountAmount;

    const discountedAmount = grossAmount - totalDiscountAmount;

    // Calculate tax
    const taxableAmount = billData.services.reduce((total, service) => {
      return service.taxable ? total + (service.rate * service.quantity) : total;
    }, 0) - totalDiscountAmount;

    const cgstAmount = billData.taxApplicable ? (taxableAmount * billData.cgstPercent) / 100 : 0;
    const sgstAmount = billData.taxApplicable ? (taxableAmount * billData.sgstPercent) / 100 : 0;
    const totalTaxAmount = cgstAmount + sgstAmount;

    const netAmount = discountedAmount + totalTaxAmount;
    const balanceAmount = netAmount - billData.paidAmount;

    return {
      grossAmount,
      totalDiscountAmount,
      discountedAmount,
      taxableAmount,
      cgstAmount,
      sgstAmount,
      totalTaxAmount,
      netAmount,
      balanceAmount
    };
  };

  const handleInputChange = (field, value) => {
    setBillData(prev => ({ ...prev, [field]: value }));
  };

  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    handleInputChange('patientId', patient.id);
    handleInputChange('uhid', patient.uhid);
    handleInputChange('patientName', patient.name);
    handleInputChange('age', patient.age);
    handleInputChange('gender', patient.gender);
    handleInputChange('mobileNumber', patient.mobile);
    setPatientSearchOpen(false);
  };

  const handleAddService = (service) => {
    const newService = {
      ...service,
      quantity: 1,
      discount: 0,
      discountType: 'amount'
    };

    setBillData(prev => ({
      ...prev,
      services: [...prev.services, newService]
    }));
    setServiceSearchOpen(false);
  };

  const handleServiceUpdate = (index, field, value) => {
    setBillData(prev => ({
      ...prev,
      services: prev.services.map((service, i) =>
        i === index ? { ...service, [field]: value } : service
      )
    }));
  };

  const handleRemoveService = (index) => {
    setBillData(prev => ({
      ...prev,
      services: prev.services.filter((_, i) => i !== index)
    }));
  };

  const handleSaveBill = () => {
    console.log('Saving bill:', billData);
    // In real app: API call to save bill
  };

  const totals = calculateBillTotals();

  const renderPatientSelection = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <PersonIcon color="primary" />
          <Typography variant="h6">Patient Information</Typography>
          <Button
            variant="outlined"
            startIcon={<SearchIcon />}
            onClick={() => setPatientSearchOpen(true)}
          >
            Search Patient
          </Button>
        </Box>

        {selectedPatient ? (
          <Box sx={{ p: 2, bgcolor: 'success.light', borderRadius: 1 }}>
            <Typography variant="h6" color="success.dark">
              {selectedPatient.name}
            </Typography>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={6} md={3}>
                <Typography><strong>UHID:</strong> {selectedPatient.uhid}</Typography>
              </Grid>
              <Grid item xs={6} md={3}>
                <Typography><strong>Age:</strong> {selectedPatient.age} years</Typography>
              </Grid>
              <Grid item xs={6} md={3}>
                <Typography><strong>Gender:</strong> {selectedPatient.gender}</Typography>
              </Grid>
              <Grid item xs={6} md={3}>
                <Typography><strong>Mobile:</strong> {selectedPatient.mobile}</Typography>
              </Grid>
            </Grid>
          </Box>
        ) : (
          <Alert severity="warning">
            Please search and select a patient to proceed with billing.
          </Alert>
        )}

        <Grid container spacing={2} sx={{ mt: 2 }}>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              label="Bill Number"
              value={billData.billNumber}
              onChange={(e) => handleInputChange('billNumber', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              label="Bill Date"
              type="date"
              value={billData.billDate}
              onChange={(e) => handleInputChange('billDate', e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Bill Type</InputLabel>
              <Select
                value={billData.billType}
                label="Bill Type"
                onChange={(e) => handleInputChange('billType', e.target.value)}
              >
                {billTypes.map((type) => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Payment Mode</InputLabel>
              <Select
                value={billData.paymentMode}
                label="Payment Mode"
                onChange={(e) => handleInputChange('paymentMode', e.target.value)}
              >
                {paymentModes.map((mode) => (
                  <MenuItem key={mode} value={mode}>{mode}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderServicesSection = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ServiceIcon />
            Services & Items ({billData.services.length})
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setServiceSearchOpen(true)}
          >
            Add Service
          </Button>
        </Box>

        {billData.services.length > 0 ? (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Service</TableCell>
                  <TableCell align="right">Rate</TableCell>
                  <TableCell align="center">Quantity</TableCell>
                  <TableCell align="right">Discount</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {billData.services.map((service, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                          {service.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {service.code} • {service.category}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <TextField
                        type="number"
                        size="small"
                        value={service.rate}
                        onChange={(e) => handleServiceUpdate(index, 'rate', parseFloat(e.target.value) || 0)}
                        InputProps={{
                          startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>
                        }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <IconButton
                          size="small"
                          onClick={() => handleServiceUpdate(index, 'quantity', Math.max(1, service.quantity - 1))}
                        >
                          <RemoveIcon />
                        </IconButton>
                        <TextField
                          type="number"
                          size="small"
                          value={service.quantity}
                          onChange={(e) => handleServiceUpdate(index, 'quantity', parseInt(e.target.value) || 1)}
                          sx={{ width: 60, mx: 1 }}
                          inputProps={{ min: 1, style: { textAlign: 'center' } }}
                        />
                        <IconButton
                          size="small"
                          onClick={() => handleServiceUpdate(index, 'quantity', service.quantity + 1)}
                        >
                          <AddIcon />
                        </IconButton>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <TextField
                        type="number"
                        size="small"
                        value={service.discount || 0}
                        onChange={(e) => handleServiceUpdate(index, 'discount', parseFloat(e.target.value) || 0)}
                        InputProps={{
                          startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography sx={{ fontWeight: 'bold' }}>
                        ₹{((service.rate * service.quantity) - (service.discount || 0)).toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleRemoveService(index)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Alert severity="info">
            No services added yet. Click "Add Service" to add services to this bill.
          </Alert>
        )}
      </CardContent>
    </Card>
  );

  const renderDiscountsSection = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DiscountIcon />
          Discounts & Offers
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Hospital Discount (%)"
              type="number"
              value={billData.hospitalDiscountPercent}
              onChange={(e) => handleInputChange('hospitalDiscountPercent', parseFloat(e.target.value) || 0)}
              InputProps={{
                endAdornment: <PercentIcon />
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Doctor Discount (%)"
              type="number"
              value={billData.doctorDiscountPercent}
              onChange={(e) => handleInputChange('doctorDiscountPercent', parseFloat(e.target.value) || 0)}
              InputProps={{
                endAdornment: <PercentIcon />
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Corporate Discount (%)"
              type="number"
              value={billData.corporateDiscountPercent}
              onChange={(e) => handleInputChange('corporateDiscountPercent', parseFloat(e.target.value) || 0)}
              InputProps={{
                endAdornment: <PercentIcon />
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Custom Discount Amount"
              type="number"
              value={billData.customDiscountAmount}
              onChange={(e) => handleInputChange('customDiscountAmount', parseFloat(e.target.value) || 0)}
              InputProps={{
                startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={billData.seniorCitizenDiscount}
                  onChange={(e) => handleInputChange('seniorCitizenDiscount', e.target.checked)}
                />
              }
              label={`Senior Citizen Discount (${billData.seniorCitizenDiscountPercent}%)`}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={billData.employeeDiscount}
                  onChange={(e) => handleInputChange('employeeDiscount', e.target.checked)}
                />
              }
              label={`Employee Discount (${billData.employeeDiscountPercent}%)`}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Discount Reason"
              value={billData.discountReason}
              onChange={(e) => handleInputChange('discountReason', e.target.value)}
              placeholder="Reason for applying discount"
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderBillSummary = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CalculatorIcon />
          Bill Summary
        </Typography>

        <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
          <Grid container spacing={1}>
            <Grid item xs={8}>
              <Typography>Gross Amount:</Typography>
            </Grid>
            <Grid item xs={4} textAlign="right">
              <Typography sx={{ fontWeight: 'bold' }}>₹{totals.grossAmount.toFixed(2)}</Typography>
            </Grid>

            <Grid item xs={8}>
              <Typography>Total Discount:</Typography>
            </Grid>
            <Grid item xs={4} textAlign="right">
              <Typography color="error.main">-₹{totals.totalDiscountAmount.toFixed(2)}</Typography>
            </Grid>

            <Grid item xs={8}>
              <Typography>Discounted Amount:</Typography>
            </Grid>
            <Grid item xs={4} textAlign="right">
              <Typography>₹{totals.discountedAmount.toFixed(2)}</Typography>
            </Grid>

            {billData.taxApplicable && (
              <>
                <Grid item xs={8}>
                  <Typography>CGST ({billData.cgstPercent}%):</Typography>
                </Grid>
                <Grid item xs={4} textAlign="right">
                  <Typography>₹{totals.cgstAmount.toFixed(2)}</Typography>
                </Grid>

                <Grid item xs={8}>
                  <Typography>SGST ({billData.sgstPercent}%):</Typography>
                </Grid>
                <Grid item xs={4} textAlign="right">
                  <Typography>₹{totals.sgstAmount.toFixed(2)}</Typography>
                </Grid>
              </>
            )}

            <Divider sx={{ width: '100%', my: 1 }} />

            <Grid item xs={8}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Net Amount:</Typography>
            </Grid>
            <Grid item xs={4} textAlign="right">
              <Typography variant="h6" sx={{ fontWeight: 'bold' }} color="primary">
                ₹{totals.netAmount.toFixed(2)}
              </Typography>
            </Grid>

            <Grid item xs={8}>
              <Typography>Paid Amount:</Typography>
            </Grid>
            <Grid item xs={4} textAlign="right">
              <TextField
                type="number"
                size="small"
                value={billData.paidAmount}
                onChange={(e) => handleInputChange('paidAmount', parseFloat(e.target.value) || 0)}
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>
                }}
              />
            </Grid>

            <Grid item xs={8}>
              <Typography sx={{ fontWeight: 'bold' }}>Balance Amount:</Typography>
            </Grid>
            <Grid item xs={4} textAlign="right">
              <Typography
                sx={{ fontWeight: 'bold' }}
                color={totals.balanceAmount > 0 ? 'error.main' : 'success.main'}
              >
                ₹{totals.balanceAmount.toFixed(2)}
              </Typography>
            </Grid>
          </Grid>
        </Box>

        <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSaveBill}
            disabled={!selectedPatient || billData.services.length === 0}
          >
            Save Bill
          </Button>
          <Button
            variant="outlined"
            startIcon={<PrintIcon />}
            onClick={() => setBillPreviewOpen(true)}
            disabled={!selectedPatient || billData.services.length === 0}
          >
            Preview & Print
          </Button>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <BillingIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              COMPREHENSIVE BILLING
            </Typography>
          </Box>
        </Box>

        {/* Patient Selection */}
        {renderPatientSelection()}

        {/* Services Section */}
        {renderServicesSection()}

        <Grid container spacing={3}>
          {/* Discounts */}
          <Grid item xs={12} md={8}>
            {renderDiscountsSection()}
          </Grid>

          {/* Bill Summary */}
          <Grid item xs={12} md={4}>
            {renderBillSummary()}
          </Grid>
        </Grid>

        {/* Patient Search Dialog */}
        <Dialog
          open={patientSearchOpen}
          onClose={() => setPatientSearchOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Search Patient</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Search by UHID, Name, or Mobile"
              margin="dense"
              variant="outlined"
            />
            <List>
              {mockPatients.map((patient) => (
                <ListItem
                  key={patient.id}
                  button
                  onClick={() => handlePatientSelect(patient)}
                  sx={{ border: 1, borderColor: 'divider', borderRadius: 1, mb: 1 }}
                >
                  <ListItemIcon>
                    <PersonIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={patient.name}
                    secondary={`UHID: ${patient.uhid} | Age: ${patient.age} | Mobile: ${patient.mobile}`}
                  />
                </ListItem>
              ))}
            </List>
          </DialogContent>
        </Dialog>

        {/* Service Search Dialog */}
        <Dialog
          open={serviceSearchOpen}
          onClose={() => setServiceSearchOpen(false)}
          maxWidth="lg"
          fullWidth
        >
          <DialogTitle>Add Service</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Search services"
              margin="dense"
              variant="outlined"
            />
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Code</TableCell>
                    <TableCell>Service Name</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Rate</TableCell>
                    <TableCell>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mockServices.map((service) => (
                    <TableRow key={service.id}>
                      <TableCell>{service.code}</TableCell>
                      <TableCell>{service.name}</TableCell>
                      <TableCell>{service.category}</TableCell>
                      <TableCell>₹{service.rate}</TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => handleAddService(service)}
                        >
                          Add
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </DialogContent>
        </Dialog>

        {/* Bill Preview Dialog */}
        <Dialog
          open={billPreviewOpen}
          onClose={() => setBillPreviewOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Bill Preview</DialogTitle>
          <DialogContent>
            <Typography variant="h6" gutterBottom>
              {organization?.org_name || 'Hospital Name'}
            </Typography>
            <Typography variant="body2" gutterBottom>
              Bill Number: {billData.billNumber} | Date: {billData.billDate}
            </Typography>
            <Typography variant="body2" gutterBottom>
              Patient: {selectedPatient?.name} ({selectedPatient?.uhid})
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6">Net Amount: ₹{totals.netAmount.toFixed(2)}</Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setBillPreviewOpen(false)}>Close</Button>
            <Button variant="contained" startIcon={<PrintIcon />}>
              Print Bill
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default ComprehensiveBillingPage;