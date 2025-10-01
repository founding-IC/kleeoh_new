/**
 * OPD Billing Page for Kleeoh Enterprise Medical Platform
 * Enterprise-grade billing system with comprehensive feature flag integration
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
  InputAdornment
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
  Payment as PaymentIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const OPDBillingPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  // State management
  const [billData, setBillData] = useState({
    billNumber: '',
    patientInfo: null,
    services: [],
    corporateInfo: null,
    discount: 0,
    taxAmount: 0,
    totalAmount: 0
  });

  const [serviceDialogOpen, setServiceDialogOpen] = useState(false);
  const [corporateDialogOpen, setCorporateDialogOpen] = useState(false);
  const [patientSearchTerm, setPatientSearchTerm] = useState('');

  // Mock data - in real app, this would come from APIs
  const mockPatients = [
    { id: 1, uhid: 'KLH001', name: 'John Doe', age: 35, gender: 'Male', mobile: '9876543210' },
    { id: 2, uhid: 'KLH002', name: 'Jane Smith', age: 28, gender: 'Female', mobile: '9876543211' },
    { id: 3, uhid: 'KLH003', name: 'Robert Johnson', age: 45, gender: 'Male', mobile: '9876543212' }
  ];

  const mockServices = [
    { id: 1, name: 'OPD REGISTRATION CHARGE', amount: 100, category: 'Registration' },
    { id: 2, name: 'FIRST CONSULTATION', amount: 500, category: 'Consultation' },
    { id: 3, name: 'FOLLOW UP CONSULTATION', amount: 300, category: 'Consultation' },
    { id: 4, name: 'AMBULANCE ASCROTING DOCTOR', amount: 1000, category: 'Emergency' },
    { id: 5, name: 'MINOR DRESSING', amount: 200, category: 'Procedure' },
    { id: 6, name: 'MAJOR DRESSING', amount: 500, category: 'Procedure' },
    { id: 7, name: 'OPD EMERGENCY CASE', amount: 800, category: 'Emergency' },
    { id: 8, name: 'ASCITIC FLUID R/M', amount: 300, category: 'Procedure' },
    { id: 9, name: 'ASCITIC TAPPING', amount: 600, category: 'Procedure' },
    { id: 10, name: 'ASCITIC FLUID FOR CYTOLOGY', amount: 400, category: 'Lab Test' }
  ];

  const mockCorporates = [
    { id: 1, name: 'Hindalco Industries Ltd [Unit Birla Copper]', code: '178-10' },
    { id: 2, name: '20MICRONS', code: '306-11' },
    { id: 3, name: 'AARTI INDUSTRIES', code: 'AARTI001' },
    { id: 4, name: 'ABB', code: 'ABB001' },
    { id: 5, name: 'ACMECHEM LTD', code: 'ACME001' },
    { id: 6, name: 'ADITYA BIRLA CAPITAL', code: 'ABC001' },
    { id: 7, name: 'AGRO TECH FOOD', code: 'ATF001' },
    { id: 8, name: 'AIR LIQUIDE INDIA', code: 'ALI001' },
    { id: 9, name: 'AIRPORT AUTHORITY OF INDIA', code: 'AAI001' },
    { id: 10, name: 'AJANTA PHARMA', code: 'AJANTA001' }
  ];

  // Generate bill number
  useEffect(() => {
    const generateBillNumber = () => {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      const time = String(today.getHours()).padStart(2, '0') + String(today.getMinutes()).padStart(2, '0');
      return `2526/${year}${month}${day}${time}`;
    };

    setBillData(prev => ({
      ...prev,
      billNumber: generateBillNumber()
    }));
  }, []);

  // Calculate totals
  useEffect(() => {
    const subtotal = billData.services.reduce((sum, service) => sum + (service.amount * service.quantity), 0);
    const discountAmount = (subtotal * billData.discount) / 100;
    const taxableAmount = subtotal - discountAmount;
    const taxAmount = (taxableAmount * 18) / 100; // 18% GST
    const totalAmount = taxableAmount + taxAmount;

    setBillData(prev => ({
      ...prev,
      taxAmount,
      totalAmount
    }));
  }, [billData.services, billData.discount]);

  const handlePatientSelect = (patient) => {
    setBillData(prev => ({
      ...prev,
      patientInfo: patient
    }));
  };

  const handleServiceAdd = (service) => {
    const existingService = billData.services.find(s => s.id === service.id);
    if (existingService) {
      setBillData(prev => ({
        ...prev,
        services: prev.services.map(s =>
          s.id === service.id
            ? { ...s, quantity: s.quantity + 1 }
            : s
        )
      }));
    } else {
      setBillData(prev => ({
        ...prev,
        services: [...prev.services, { ...service, quantity: 1 }]
      }));
    }
    setServiceDialogOpen(false);
  };

  const handleServiceRemove = (serviceId) => {
    setBillData(prev => ({
      ...prev,
      services: prev.services.filter(s => s.id !== serviceId)
    }));
  };

  const handleQuantityChange = (serviceId, newQuantity) => {
    if (newQuantity < 1) {
      handleServiceRemove(serviceId);
      return;
    }

    setBillData(prev => ({
      ...prev,
      services: prev.services.map(s =>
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
    console.log('Saving bill:', billData);
    // In real app: API call to save bill
  };

  const handlePrintBill = () => {
    console.log('Printing bill:', billData);
    // In real app: Generate and print bill
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ReceiptIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              ADD NEW OPD BILL
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<SearchIcon />}
              onClick={() => console.log('List Bills')}
            >
              LIST BILLS
            </Button>
            <FeatureFlag flag="ADVANCED_BILLING">
              <Button
                variant="contained"
                startIcon={<CalculateIcon />}
                onClick={() => console.log('Generate Bill')}
              >
                GENERATE BILL
              </Button>
            </FeatureFlag>
          </Box>
        </Box>

        <Grid container spacing={3}>
          {/* Patient Details Section */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{
                  backgroundColor: 'grey.700',
                  color: 'white',
                  p: 1,
                  m: -2,
                  mb: 2
                }}>
                  PATIENT DETAILS
                </Typography>

                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="CASE NO"
                      placeholder="Search By Case No"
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
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      label="DATE"
                      type="date"
                      defaultValue={new Date().toISOString().split('T')[0]}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      label="TIME"
                      type="time"
                      defaultValue={new Date().toTimeString().slice(0, 5)}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Autocomplete
                      options={mockPatients}
                      getOptionLabel={(option) => `${option.name} (${option.uhid})`}
                      onChange={(event, value) => handlePatientSelect(value)}
                      renderInput={(params) => (
                        <TextField {...params} label="Patient Name" placeholder="Select Patient" />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="AGE / GENDER"
                      value={billData.patientInfo ? `${billData.patientInfo.age} / ${billData.patientInfo.gender}` : ''}
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="ADDRESS"
                      placeholder="Patient Address"
                      multiline
                      rows={2}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="PATIENT TYPE"
                      placeholder="Select Patient Type"
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<BusinessIcon />}
                      onClick={() => setCorporateDialogOpen(true)}
                      sx={{ height: 56 }}
                    >
                      {billData.corporateInfo ? billData.corporateInfo.name : 'TPA / COMPANY'}
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Services Section */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">
                    SERVICES & CHARGES
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setServiceDialogOpen(true)}
                  >
                    ADD SERVICE
                  </Button>
                </Box>

                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow sx={{ backgroundColor: 'grey.100' }}>
                        <TableCell>Service</TableCell>
                        <TableCell align="center">Quantity</TableCell>
                        <TableCell align="right">Rate</TableCell>
                        <TableCell align="right">Amount</TableCell>
                        <TableCell align="center">Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {billData.services.map((service) => (
                        <TableRow key={service.id}>
                          <TableCell>
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                {service.name}
                              </Typography>
                              <Chip
                                label={service.category}
                                size="small"
                                variant="outlined"
                                sx={{ mt: 0.5 }}
                              />
                            </Box>
                          </TableCell>
                          <TableCell align="center">
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                              <IconButton
                                size="small"
                                onClick={() => handleQuantityChange(service.id, service.quantity - 1)}
                              >
                                <RemoveIcon />
                              </IconButton>
                              <Typography sx={{ minWidth: 20, textAlign: 'center' }}>
                                {service.quantity}
                              </Typography>
                              <IconButton
                                size="small"
                                onClick={() => handleQuantityChange(service.id, service.quantity + 1)}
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
                              onClick={() => handleServiceRemove(service.id)}
                            >
                              <RemoveIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                      {billData.services.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={5} align="center">
                            <Typography color="text.secondary">
                              No services added. Click "ADD SERVICE" to add services.
                            </Typography>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Billing Summary */}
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
                      label="Payment Method"
                      select
                      defaultValue="Cash"
                    >
                      <MenuItem value="Cash">Cash</MenuItem>
                      <MenuItem value="Card">Card</MenuItem>
                      <MenuItem value="UPI">UPI</MenuItem>
                      <MenuItem value="Insurance">Insurance</MenuItem>
                    </TextField>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Total Amount */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  TOTAL AMOUNT
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography>Subtotal:</Typography>
                    <Typography>₹{billData.services.reduce((sum, s) => sum + (s.amount * s.quantity), 0)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography>Discount:</Typography>
                    <Typography>-₹{((billData.services.reduce((sum, s) => sum + (s.amount * s.quantity), 0) * billData.discount) / 100).toFixed(2)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography>Tax (18%):</Typography>
                    <Typography>₹{billData.taxAmount.toFixed(2)}</Typography>
                  </Box>
                  <Divider />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Total:</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                      ₹{billData.totalAmount.toFixed(2)}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Action Buttons */}
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSaveBill}
                disabled={!billData.patientInfo || billData.services.length === 0}
              >
                SAVE BILL
              </Button>
              <Button
                variant="outlined"
                startIcon={<PrintIcon />}
                onClick={handlePrintBill}
                disabled={!billData.patientInfo || billData.services.length === 0}
              >
                PRINT BILL
              </Button>
              <FeatureFlag flag="ADVANCED_BILLING">
                <Button
                  variant="contained"
                  startIcon={<PaymentIcon />}
                  color="success"
                  disabled={!billData.patientInfo || billData.services.length === 0}
                >
                  PROCESS PAYMENT
                </Button>
              </FeatureFlag>
            </Box>
          </Grid>
        </Grid>

        {/* Service Selection Dialog */}
        <Dialog
          open={serviceDialogOpen}
          onClose={() => setServiceDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            Select Service
          </DialogTitle>
          <DialogContent>
            <List>
              {mockServices.map((service) => (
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
                          ₹{service.amount}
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

        {/* Corporate Selection Dialog */}
        <Dialog
          open={corporateDialogOpen}
          onClose={() => setCorporateDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            Select Corporate / TPA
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
                    secondary={`Code: ${corporate.code}`}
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

export default OPDBillingPage;