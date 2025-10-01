import React, { useState, useEffect } from 'react';
import { MainLayout } from '../../components/layout';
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
  Alert,
  Autocomplete,
  InputAdornment,
  Stepper,
  Step,
  StepLabel,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Switch,
  FormControlLabel,
  Tab,
  Tabs,
  Badge,
  Tooltip,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Undo as UndoIcon,
  Search as SearchIcon,
  Print as PrintIcon,
  Save as SaveIcon,
  Receipt as ReceiptIcon,
  LocalHospital as HospitalIcon,
  Person as PersonIcon,
  MonetizationOn as MoneyIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  AttachMoney as AttachMoneyIcon,
  Description as DescriptionIcon,
  DateRange as DateRangeIcon,
  Assignment as AssignmentIcon,
  Refresh as RefreshIcon,
  GetApp as DownloadIcon,
} from '@mui/icons-material';

const OPDReturnPage = () => {
  const [selectedBill, setSelectedBill] = useState(null);
  const [returnItems, setReturnItems] = useState([]);
  const [returnReason, setReturnReason] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStep, setActiveStep] = useState(0);
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(false);

  const [formData, setFormData] = useState({
    billNumber: '',
    patientUHID: '',
    patientName: '',
    doctorName: '',
    billDate: '',
    originalAmount: 0,
    returnAmount: 0,
    refundMethod: 'cash',
    returnDate: new Date().toISOString().split('T')[0],
    authorizedBy: '',
    remarks: '',
  });

  const sampleBills = [
    {
      id: 1,
      billNumber: 'OPD/2024/001234',
      patientUHID: 'UHID123456',
      patientName: 'Rajesh Kumar',
      doctorName: 'Dr. Priya Sharma',
      billDate: '2024-09-28',
      originalAmount: 2500,
      items: [
        { id: 1, name: 'Consultation Fee', amount: 500, quantity: 1, returnable: true },
        { id: 2, name: 'Blood Test - CBC', amount: 300, quantity: 1, returnable: true },
        { id: 3, name: 'X-Ray Chest', amount: 800, quantity: 1, returnable: false },
        { id: 4, name: 'Medicine - Paracetamol', amount: 150, quantity: 2, returnable: true },
        { id: 5, name: 'ECG', amount: 400, quantity: 1, returnable: false },
        { id: 6, name: 'Bandage & Dressing', amount: 350, quantity: 1, returnable: true },
      ],
      status: 'Paid',
      paymentMethod: 'Card',
    },
    {
      id: 2,
      billNumber: 'OPD/2024/001235',
      patientUHID: 'UHID789012',
      patientName: 'Meera Patel',
      doctorName: 'Dr. Arjun Singh',
      billDate: '2024-09-29',
      originalAmount: 1800,
      items: [
        { id: 1, name: 'Consultation Fee', amount: 600, quantity: 1, returnable: true },
        { id: 2, name: 'Ultrasound Abdomen', amount: 1200, quantity: 1, returnable: false },
      ],
      status: 'Paid',
      paymentMethod: 'Cash',
    },
    {
      id: 3,
      billNumber: 'OPD/2024/001236',
      patientUHID: 'UHID345678',
      patientName: 'Suresh Gupta',
      doctorName: 'Dr. Kavya Reddy',
      billDate: '2024-09-30',
      originalAmount: 3200,
      items: [
        { id: 1, name: 'Specialist Consultation', amount: 800, quantity: 1, returnable: true },
        { id: 2, name: 'MRI Brain', amount: 2400, quantity: 1, returnable: false },
      ],
      status: 'Paid',
      paymentMethod: 'UPI',
    },
  ];

  const returnReasons = [
    'Service not provided',
    'Patient cancelled appointment',
    'Billing error',
    'Duplicate charge',
    'Service quality issue',
    'Administrative error',
    'Patient request',
    'Other',
  ];

  const steps = ['Select Bill', 'Select Items', 'Return Details', 'Confirmation'];

  useEffect(() => {
    if (selectedBill) {
      setFormData({
        billNumber: selectedBill.billNumber,
        patientUHID: selectedBill.patientUHID,
        patientName: selectedBill.patientName,
        doctorName: selectedBill.doctorName,
        billDate: selectedBill.billDate,
        originalAmount: selectedBill.originalAmount,
        returnAmount: 0,
        refundMethod: 'cash',
        returnDate: new Date().toISOString().split('T')[0],
        authorizedBy: '',
        remarks: '',
      });
      setReturnItems([]);
      setActiveStep(1);
    }
  }, [selectedBill]);

  useEffect(() => {
    const totalReturn = returnItems.reduce((sum, item) => sum + item.returnAmount, 0);
    setFormData(prev => ({ ...prev, returnAmount: totalReturn }));
  }, [returnItems]);

  const handleBillSelect = (bill) => {
    setSelectedBill(bill);
  };

  const handleItemReturn = (item, returnQuantity, returnAmount) => {
    const existingIndex = returnItems.findIndex(ri => ri.id === item.id);

    if (returnQuantity === 0 || returnAmount === 0) {
      if (existingIndex >= 0) {
        setReturnItems(returnItems.filter(ri => ri.id !== item.id));
      }
    } else {
      const returnItem = {
        id: item.id,
        name: item.name,
        originalAmount: item.amount,
        originalQuantity: item.quantity,
        returnQuantity,
        returnAmount,
      };

      if (existingIndex >= 0) {
        const updated = [...returnItems];
        updated[existingIndex] = returnItem;
        setReturnItems(updated);
      } else {
        setReturnItems([...returnItems, returnItem]);
      }
    }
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

  const handleProcessReturn = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setConfirmDialog(false);
      alert('Return processed successfully!');
      handleReset();
    }, 2000);
  };

  const handleReset = () => {
    setSelectedBill(null);
    setReturnItems([]);
    setReturnReason('');
    setActiveStep(0);
    setFormData({
      billNumber: '',
      patientUHID: '',
      patientName: '',
      doctorName: '',
      billDate: '',
      originalAmount: 0,
      returnAmount: 0,
      refundMethod: 'cash',
      returnDate: new Date().toISOString().split('T')[0],
      authorizedBy: '',
      remarks: '',
    });
  };

  const filteredBills = sampleBills.filter(bill =>
    bill.billNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    bill.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    bill.patientUHID.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Search and Select Bill for Return
              </Typography>

              <TextField
                fullWidth
                placeholder="Search by Bill Number, Patient Name, or UHID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 3 }}
              />

              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Bill Number</TableCell>
                      <TableCell>Patient Details</TableCell>
                      <TableCell>Doctor</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredBills.map((bill) => (
                      <TableRow key={bill.id} hover>
                        <TableCell>
                          <Box>
                            <Typography variant="subtitle2" fontWeight="bold">
                              {bill.billNumber}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {bill.paymentMethod}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Typography variant="subtitle2">
                              {bill.patientName}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {bill.patientUHID}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>{bill.doctorName}</TableCell>
                        <TableCell>{bill.billDate}</TableCell>
                        <TableCell>
                          <Typography variant="subtitle2" fontWeight="bold">
                            ₹{bill.originalAmount.toLocaleString()}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={bill.status}
                            color="success"
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => handleBillSelect(bill)}
                            startIcon={<UndoIcon />}
                          >
                            Select for Return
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

      case 1:
        return (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Select Items to Return
              </Typography>

              <Alert severity="info" sx={{ mb: 3 }}>
                Select the items and quantities you want to return. Only returnable items are shown.
              </Alert>

              {selectedBill && (
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={12} md={6}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle1" fontWeight="bold">
                          {selectedBill.patientName}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {selectedBill.patientUHID} | {selectedBill.billNumber}
                        </Typography>
                        <Typography variant="body2">
                          Doctor: {selectedBill.doctorName}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle1" fontWeight="bold">
                          Return Summary
                        </Typography>
                        <Typography variant="body2">
                          Original Amount: ₹{selectedBill.originalAmount.toLocaleString()}
                        </Typography>
                        <Typography variant="body2" color="error">
                          Return Amount: ₹{formData.returnAmount.toLocaleString()}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              )}

              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Item</TableCell>
                      <TableCell>Original Qty</TableCell>
                      <TableCell>Original Amount</TableCell>
                      <TableCell>Return Qty</TableCell>
                      <TableCell>Return Amount</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedBill?.items.map((item) => (
                      <ItemReturnRow
                        key={item.id}
                        item={item}
                        onReturn={handleItemReturn}
                      />
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        );

      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Return Details
                  </Typography>

                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth>
                        <InputLabel>Return Reason</InputLabel>
                        <Select
                          value={returnReason}
                          onChange={(e) => setReturnReason(e.target.value)}
                          required
                        >
                          {returnReasons.map((reason) => (
                            <MenuItem key={reason} value={reason}>
                              {reason}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth>
                        <InputLabel>Refund Method</InputLabel>
                        <Select
                          value={formData.refundMethod}
                          onChange={(e) => setFormData({ ...formData, refundMethod: e.target.value })}
                        >
                          <MenuItem value="cash">Cash</MenuItem>
                          <MenuItem value="card">Card Refund</MenuItem>
                          <MenuItem value="upi">UPI</MenuItem>
                          <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
                          <MenuItem value="wallet">Wallet Credit</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Return Date"
                        type="date"
                        value={formData.returnDate}
                        onChange={(e) => setFormData({ ...formData, returnDate: e.target.value })}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Authorized By"
                        value={formData.authorizedBy}
                        onChange={(e) => setFormData({ ...formData, authorizedBy: e.target.value })}
                        placeholder="Enter authorizing person's name"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Remarks"
                        multiline
                        rows={3}
                        value={formData.remarks}
                        onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                        placeholder="Additional notes about the return..."
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Return Summary
                  </Typography>

                  <List dense>
                    {returnItems.map((item) => (
                      <ListItem key={item.id}>
                        <ListItemText
                          primary={item.name}
                          secondary={`Qty: ${item.returnQuantity}, Amount: ₹${item.returnAmount}`}
                        />
                      </ListItem>
                    ))}
                  </List>

                  <Divider sx={{ my: 2 }} />

                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6">
                      Total Return:
                    </Typography>
                    <Typography variant="h6" color="error">
                      ₹{formData.returnAmount.toLocaleString()}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        );

      case 3:
        return (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom color="primary">
                Confirm Return Details
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                        Bill Information
                      </Typography>
                      <Typography>Bill Number: {formData.billNumber}</Typography>
                      <Typography>Patient: {formData.patientName}</Typography>
                      <Typography>UHID: {formData.patientUHID}</Typography>
                      <Typography>Doctor: {formData.doctorName}</Typography>
                      <Typography>Original Amount: ₹{formData.originalAmount.toLocaleString()}</Typography>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                        Return Information
                      </Typography>
                      <Typography>Return Amount: ₹{formData.returnAmount.toLocaleString()}</Typography>
                      <Typography>Return Reason: {returnReason}</Typography>
                      <Typography>Refund Method: {formData.refundMethod}</Typography>
                      <Typography>Return Date: {formData.returnDate}</Typography>
                      <Typography>Authorized By: {formData.authorizedBy}</Typography>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                    Items Being Returned
                  </Typography>
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Item Name</TableCell>
                          <TableCell>Return Quantity</TableCell>
                          <TableCell>Return Amount</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {returnItems.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>{item.name}</TableCell>
                            <TableCell>{item.returnQuantity}</TableCell>
                            <TableCell>₹{item.returnAmount.toLocaleString()}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>
              </Grid>

              <Box sx={{ mt: 3, p: 2, bgcolor: 'warning.light', borderRadius: 1 }}>
                <Typography variant="body2">
                  <WarningIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Please verify all details before processing the return. This action cannot be undone.
                </Typography>
              </Box>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <MainLayout>
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          OPD Bill Return
        </Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleReset}
            sx={{ mr: 2 }}
          >
            Reset
          </Button>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => window.history.back()}
          >
            Back
          </Button>
        </Box>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stepper activeStep={activeStep} alternativeLabel>
            {steps.map((label, index) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </CardContent>
      </Card>

      {renderStepContent()}

      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
        <Button
          disabled={activeStep === 0}
          onClick={handleBack}
          startIcon={<ArrowBackIcon />}
        >
          Back
        </Button>

        <Box>
          {activeStep === steps.length - 1 ? (
            <Button
              variant="contained"
              onClick={() => setConfirmDialog(true)}
              startIcon={<SaveIcon />}
              disabled={returnItems.length === 0 || !returnReason}
            >
              Process Return
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={
                (activeStep === 0 && !selectedBill) ||
                (activeStep === 1 && returnItems.length === 0) ||
                (activeStep === 2 && (!returnReason || !formData.authorizedBy))
              }
            >
              Next
            </Button>
          )}
        </Box>
      </Box>

      <Dialog open={confirmDialog} onClose={() => setConfirmDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Confirm Return Processing</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Are you sure you want to process this return? This action cannot be undone.
          </Alert>
          <Typography>
            Total refund amount: <strong>₹{formData.returnAmount.toLocaleString()}</strong>
          </Typography>
          <Typography>
            Refund method: <strong>{formData.refundMethod}</strong>
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialog(false)}>Cancel</Button>
          <Button
            onClick={handleProcessReturn}
            variant="contained"
            color="primary"
            loading={loading}
          >
            Confirm Return
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
    </MainLayout>
  );
};

const ItemReturnRow = ({ item, onReturn }) => {
  const [returnQuantity, setReturnQuantity] = useState(0);
  const [returnAmount, setReturnAmount] = useState(0);
  const [isReturning, setIsReturning] = useState(false);

  const unitPrice = item.amount / item.quantity;

  useEffect(() => {
    const calculatedAmount = returnQuantity * unitPrice;
    setReturnAmount(calculatedAmount);
    onReturn(item, returnQuantity, calculatedAmount);
  }, [returnQuantity]);

  const handleToggleReturn = () => {
    if (isReturning) {
      setReturnQuantity(0);
      setReturnAmount(0);
      setIsReturning(false);
    } else {
      setIsReturning(true);
    }
  };

  if (!item.returnable) {
    return (
      <TableRow>
        <TableCell>{item.name}</TableCell>
        <TableCell>{item.quantity}</TableCell>
        <TableCell>₹{item.amount.toLocaleString()}</TableCell>
        <TableCell colSpan={3}>
          <Chip label="Non-returnable" color="error" size="small" />
        </TableCell>
      </TableRow>
    );
  }

  return (
    <TableRow>
      <TableCell>
        <Box display="flex" alignItems="center">
          <Switch
            checked={isReturning}
            onChange={handleToggleReturn}
            size="small"
            sx={{ mr: 1 }}
          />
          {item.name}
        </Box>
      </TableCell>
      <TableCell>{item.quantity}</TableCell>
      <TableCell>₹{item.amount.toLocaleString()}</TableCell>
      <TableCell>
        {isReturning && (
          <TextField
            type="number"
            size="small"
            value={returnQuantity}
            onChange={(e) => setReturnQuantity(Math.min(parseInt(e.target.value) || 0, item.quantity))}
            inputProps={{ min: 0, max: item.quantity }}
            sx={{ width: 80 }}
          />
        )}
      </TableCell>
      <TableCell>
        {isReturning && (
          <Typography fontWeight="bold" color="error">
            ₹{returnAmount.toLocaleString()}
          </Typography>
        )}
      </TableCell>
      <TableCell>
        {isReturning ? (
          <Chip label="Returning" color="warning" size="small" />
        ) : (
          <Chip label="Available" color="success" size="small" />
        )}
      </TableCell>
    </TableRow>
  );
};

export default OPDReturnPage;