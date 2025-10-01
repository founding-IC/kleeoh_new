/**
 * IPD Receipt Management Page
 * Enterprise-grade receipt generation and management for IPD patients
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Stepper,
  Step,
  StepLabel,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  FormControl,
  InputLabel,
  Select,
  Alert,
  Badge,
  Tooltip,
  Tab,
  Tabs,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Print as PrintIcon,
  Download as DownloadIcon,
  Receipt as ReceiptIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  Email as EmailIcon,
  Sms as SmsIcon,
  ExpandMore as ExpandMoreIcon,
  Payment as PaymentIcon,
  AccountBalance as BankIcon,
  CreditCard as CardIcon,
  Money as CashIcon,
  AttachMoney as MoneyIcon
} from '@mui/icons-material';
// import { DatePicker } from '@mui/x-date-pickers/DatePicker';
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
// import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { MainLayout } from '../../components/layout';

const IPDReceiptPage = () => {
  // State Management
  const [activeTab, setActiveTab] = useState(0);
  const [receipts, setReceipts] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [pendingBills, setPendingBills] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [openGenerateDialog, setOpenGenerateDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [filters, setFilters] = useState({
    uhid: '',
    patientName: '',
    dateFrom: null,
    dateTo: null,
    receiptType: '',
    paymentMethod: '',
    status: ''
  });

  // Receipt Generation State
  const [receiptForm, setReceiptForm] = useState({
    patientInfo: null,
    billId: '',
    receiptType: 'full_payment',
    paymentMethod: 'cash',
    paidAmount: 0,
    discountAmount: 0,
    refundAmount: 0,
    remarks: '',
    receivedBy: 'Front Desk',
    bankDetails: {
      bankName: '',
      transactionId: '',
      chequeNumber: '',
      upiRef: ''
    }
  });

  // Mock Data
  useEffect(() => {
    loadMockData();
  }, []);

  const loadMockData = () => {
    // Mock receipts data
    const mockReceipts = [
      {
        id: 'RCP001',
        receiptNumber: 'IPD/RCP/2024/001',
        patientInfo: {
          uhid: 'PAT001',
          name: 'Rajesh Kumar',
          age: 45,
          gender: 'Male',
          admissionDate: '2024-01-15'
        },
        billInfo: {
          billNumber: 'IPD/BILL/2024/001',
          totalAmount: 125000,
          discountAmount: 5000,
          netAmount: 120000
        },
        paymentInfo: {
          paidAmount: 50000,
          pendingAmount: 70000,
          paymentMethod: 'bank_transfer',
          transactionId: 'TXN123456789'
        },
        receiptType: 'partial_payment',
        createdBy: 'Dr. Smith',
        createdAt: '2024-01-16 10:30:00',
        status: 'completed',
        receivedBy: 'Billing Counter'
      },
      {
        id: 'RCP002',
        receiptNumber: 'IPD/RCP/2024/002',
        patientInfo: {
          uhid: 'PAT002',
          name: 'Priya Sharma',
          age: 32,
          gender: 'Female',
          admissionDate: '2024-01-14'
        },
        billInfo: {
          billNumber: 'IPD/BILL/2024/002',
          totalAmount: 85000,
          discountAmount: 2000,
          netAmount: 83000
        },
        paymentInfo: {
          paidAmount: 83000,
          pendingAmount: 0,
          paymentMethod: 'credit_card',
          cardLastFour: '****4532'
        },
        receiptType: 'full_payment',
        createdBy: 'Nurse Mary',
        createdAt: '2024-01-15 14:20:00',
        status: 'completed',
        receivedBy: 'IPD Counter'
      }
    ];

    // Mock pending bills
    const mockPendingBills = [
      {
        billId: 'IPD/BILL/2024/003',
        patientInfo: {
          uhid: 'PAT003',
          name: 'Amit Patel',
          age: 58,
          gender: 'Male'
        },
        totalAmount: 95000,
        advanceAmount: 20000,
        pendingAmount: 75000,
        admissionDate: '2024-01-17',
        department: 'Cardiology'
      }
    ];

    setReceipts(mockReceipts);
    setPendingBills(mockPendingBills);
  };

  // Tab Content Components
  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  // Generate Receipt Tab
  const GenerateReceiptTab = () => (
    <Box>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <AddIcon sx={{ mr: 1, color: 'primary.main' }} />
          Generate New Receipt
        </Typography>

        <Grid container spacing={3}>
          {/* Patient Search */}
          <Grid item xs={12} md={6}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="subtitle1" gutterBottom color="primary">
                  Patient Selection
                </Typography>
                <TextField
                  fullWidth
                  label="Search by UHID or Name"
                  variant="outlined"
                  sx={{ mb: 2 }}
                  InputProps={{
                    endAdornment: (
                      <IconButton>
                        <SearchIcon />
                      </IconButton>
                    )
                  }}
                />
                {selectedPatient && (
                  <Alert severity="success" sx={{ mt: 2 }}>
                    Patient selected: {selectedPatient.name} (UHID: {selectedPatient.uhid})
                  </Alert>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Pending Bills */}
          <Grid item xs={12} md={6}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="subtitle1" gutterBottom color="primary">
                  Pending Bills
                </Typography>
                {pendingBills.map((bill) => (
                  <Card key={bill.billId} variant="outlined" sx={{ mb: 1, cursor: 'pointer' }}>
                    <CardContent sx={{ py: 1 }}>
                      <Typography variant="body2" fontWeight="bold">
                        {bill.billId}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Amount: ₹{bill.pendingAmount.toLocaleString()} pending
                      </Typography>
                    </CardContent>
                  </Card>
                ))}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ mt: 3 }}
          onClick={() => setOpenGenerateDialog(true)}
        >
          Generate Receipt
        </Button>
      </Paper>
    </Box>
  );

  // Recent Receipts Tab
  const RecentReceiptsTab = () => (
    <Box>
      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              label="UHID"
              size="small"
              value={filters.uhid}
              onChange={(e) => setFilters({ ...filters, uhid: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              label="Patient Name"
              size="small"
              value={filters.patientName}
              onChange={(e) => setFilters({ ...filters, patientName: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Date From"
                value={filters.dateFrom}
                onChange={(date) => setFilters({ ...filters, dateFrom: date })}
                renderInput={(params) => <TextField {...params} size="small" fullWidth />}
              />
            </LocalizationProvider>
          </Grid>
          <Grid item xs={12} md={2}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Date To"
                value={filters.dateTo}
                onChange={(date) => setFilters({ ...filters, dateTo: date })}
                renderInput={(params) => <TextField {...params} size="small" fullWidth />}
              />
            </LocalizationProvider>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Payment Method</InputLabel>
              <Select
                value={filters.paymentMethod}
                onChange={(e) => setFilters({ ...filters, paymentMethod: e.target.value })}
                label="Payment Method"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="cash">Cash</MenuItem>
                <MenuItem value="credit_card">Credit Card</MenuItem>
                <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
                <MenuItem value="upi">UPI</MenuItem>
                <MenuItem value="cheque">Cheque</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <IconButton color="primary">
                <SearchIcon />
              </IconButton>
              <IconButton>
                <RefreshIcon />
              </IconButton>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Receipts Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: 'primary.50' }}>
              <TableCell><strong>Receipt No.</strong></TableCell>
              <TableCell><strong>Patient Details</strong></TableCell>
              <TableCell><strong>Bill Amount</strong></TableCell>
              <TableCell><strong>Paid Amount</strong></TableCell>
              <TableCell><strong>Payment Method</strong></TableCell>
              <TableCell><strong>Type</strong></TableCell>
              <TableCell><strong>Date</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {receipts.map((receipt) => (
              <TableRow key={receipt.id} hover>
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="bold" color="primary">
                      {receipt.receiptNumber}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {receipt.billInfo.billNumber}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      {receipt.patientInfo.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      UHID: {receipt.patientInfo.uhid} | {receipt.patientInfo.age}Y {receipt.patientInfo.gender}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="bold">
                    ₹{receipt.billInfo.netAmount.toLocaleString()}
                  </Typography>
                  {receipt.billInfo.discountAmount > 0 && (
                    <Typography variant="caption" color="success.main">
                      (Discount: ₹{receipt.billInfo.discountAmount.toLocaleString()})
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="bold" color="success.main">
                    ₹{receipt.paymentInfo.paidAmount.toLocaleString()}
                  </Typography>
                  {receipt.paymentInfo.pendingAmount > 0 && (
                    <Typography variant="caption" color="warning.main">
                      Pending: ₹{receipt.paymentInfo.pendingAmount.toLocaleString()}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Chip
                    icon={getPaymentIcon(receipt.paymentInfo.paymentMethod)}
                    label={getPaymentMethodLabel(receipt.paymentInfo.paymentMethod)}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={receipt.receiptType === 'full_payment' ? 'Full Payment' : 'Partial Payment'}
                    color={receipt.receiptType === 'full_payment' ? 'success' : 'warning'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {new Date(receipt.createdAt).toLocaleDateString()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(receipt.createdAt).toLocaleTimeString()}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Tooltip title="View Receipt">
                      <IconButton size="small" onClick={() => handleViewReceipt(receipt)}>
                        <ViewIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Print Receipt">
                      <IconButton size="small" color="primary">
                        <PrintIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Email Receipt">
                      <IconButton size="small" color="info">
                        <EmailIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit Receipt">
                      <IconButton size="small">
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  // Generate Receipt Dialog
  const GenerateReceiptDialog = () => (
    <Dialog open={openGenerateDialog} onClose={() => setOpenGenerateDialog(false)} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <ReceiptIcon sx={{ mr: 1, color: 'primary.main' }} />
          Generate IPD Receipt
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={3}>
          {/* Patient Information */}
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom color="primary">
              Patient Information
            </Typography>
            <Card variant="outlined">
              <CardContent>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>UHID:</strong> PAT003</Typography>
                    <Typography variant="body2"><strong>Name:</strong> Amit Patel</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>Age:</strong> 58Y Male</Typography>
                    <Typography variant="body2"><strong>Admission:</strong> 17-01-2024</Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Receipt Details */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Receipt Type</InputLabel>
              <Select
                value={receiptForm.receiptType}
                onChange={(e) => setReceiptForm({ ...receiptForm, receiptType: e.target.value })}
                label="Receipt Type"
              >
                <MenuItem value="full_payment">Full Payment</MenuItem>
                <MenuItem value="partial_payment">Partial Payment</MenuItem>
                <MenuItem value="advance_payment">Advance Payment</MenuItem>
                <MenuItem value="refund">Refund</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Payment Method</InputLabel>
              <Select
                value={receiptForm.paymentMethod}
                onChange={(e) => setReceiptForm({ ...receiptForm, paymentMethod: e.target.value })}
                label="Payment Method"
              >
                <MenuItem value="cash">Cash</MenuItem>
                <MenuItem value="credit_card">Credit Card</MenuItem>
                <MenuItem value="debit_card">Debit Card</MenuItem>
                <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
                <MenuItem value="upi">UPI</MenuItem>
                <MenuItem value="cheque">Cheque</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Payment Amounts */}
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Paid Amount"
              type="number"
              value={receiptForm.paidAmount}
              onChange={(e) => setReceiptForm({ ...receiptForm, paidAmount: parseInt(e.target.value) })}
              InputProps={{
                startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>
              }}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Discount Amount"
              type="number"
              value={receiptForm.discountAmount}
              onChange={(e) => setReceiptForm({ ...receiptForm, discountAmount: parseInt(e.target.value) })}
              InputProps={{
                startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>
              }}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Received By"
              value={receiptForm.receivedBy}
              onChange={(e) => setReceiptForm({ ...receiptForm, receivedBy: e.target.value })}
            />
          </Grid>

          {/* Bank Details (if applicable) */}
          {['bank_transfer', 'cheque', 'upi'].includes(receiptForm.paymentMethod) && (
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom color="primary">
                {receiptForm.paymentMethod === 'bank_transfer' ? 'Bank Transfer Details' :
                 receiptForm.paymentMethod === 'cheque' ? 'Cheque Details' : 'UPI Details'}
              </Typography>
              <Grid container spacing={2}>
                {receiptForm.paymentMethod === 'bank_transfer' && (
                  <>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        label="Bank Name"
                        value={receiptForm.bankDetails.bankName}
                        onChange={(e) => setReceiptForm({
                          ...receiptForm,
                          bankDetails: { ...receiptForm.bankDetails, bankName: e.target.value }
                        })}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        label="Transaction ID"
                        value={receiptForm.bankDetails.transactionId}
                        onChange={(e) => setReceiptForm({
                          ...receiptForm,
                          bankDetails: { ...receiptForm.bankDetails, transactionId: e.target.value }
                        })}
                      />
                    </Grid>
                  </>
                )}
                {receiptForm.paymentMethod === 'cheque' && (
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Cheque Number"
                      value={receiptForm.bankDetails.chequeNumber}
                      onChange={(e) => setReceiptForm({
                        ...receiptForm,
                        bankDetails: { ...receiptForm.bankDetails, chequeNumber: e.target.value }
                      })}
                    />
                  </Grid>
                )}
                {receiptForm.paymentMethod === 'upi' && (
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="UPI Reference"
                      value={receiptForm.bankDetails.upiRef}
                      onChange={(e) => setReceiptForm({
                        ...receiptForm,
                        bankDetails: { ...receiptForm.bankDetails, upiRef: e.target.value }
                      })}
                    />
                  </Grid>
                )}
              </Grid>
            </Grid>
          )}

          {/* Remarks */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Remarks"
              multiline
              rows={3}
              value={receiptForm.remarks}
              onChange={(e) => setReceiptForm({ ...receiptForm, remarks: e.target.value })}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpenGenerateDialog(false)}>Cancel</Button>
        <Button variant="contained" onClick={handleGenerateReceipt}>
          Generate Receipt
        </Button>
      </DialogActions>
    </Dialog>
  );

  // View Receipt Dialog
  const ViewReceiptDialog = () => (
    <Dialog open={openViewDialog} onClose={() => setOpenViewDialog(false)} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <ViewIcon sx={{ mr: 1, color: 'primary.main' }} />
            Receipt Details
          </Box>
          <Box>
            <IconButton color="primary">
              <PrintIcon />
            </IconButton>
            <IconButton color="primary">
              <DownloadIcon />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        {selectedReceipt && (
          <Box>
            {/* Receipt Preview */}
            <Paper sx={{ p: 3, border: '1px solid #ddd' }}>
              {/* Header */}
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <Typography variant="h5" fontWeight="bold">
                  KLEEOH HOSPITAL
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  IPD Payment Receipt
                </Typography>
                <Typography variant="h6" color="primary" sx={{ mt: 1 }}>
                  {selectedReceipt.receiptNumber}
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              {/* Patient Details */}
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={6}>
                  <Typography variant="body2"><strong>Patient Name:</strong> {selectedReceipt.patientInfo.name}</Typography>
                  <Typography variant="body2"><strong>UHID:</strong> {selectedReceipt.patientInfo.uhid}</Typography>
                  <Typography variant="body2"><strong>Age/Gender:</strong> {selectedReceipt.patientInfo.age}Y {selectedReceipt.patientInfo.gender}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2"><strong>Bill Number:</strong> {selectedReceipt.billInfo.billNumber}</Typography>
                  <Typography variant="body2"><strong>Admission Date:</strong> {selectedReceipt.patientInfo.admissionDate}</Typography>
                  <Typography variant="body2"><strong>Receipt Date:</strong> {new Date(selectedReceipt.createdAt).toLocaleDateString()}</Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              {/* Payment Details */}
              <TableContainer>
                <Table size="small">
                  <TableBody>
                    <TableRow>
                      <TableCell><strong>Total Bill Amount</strong></TableCell>
                      <TableCell align="right">₹{selectedReceipt.billInfo.totalAmount.toLocaleString()}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell><strong>Discount</strong></TableCell>
                      <TableCell align="right">₹{selectedReceipt.billInfo.discountAmount.toLocaleString()}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell><strong>Net Amount</strong></TableCell>
                      <TableCell align="right">₹{selectedReceipt.billInfo.netAmount.toLocaleString()}</TableCell>
                    </TableRow>
                    <TableRow sx={{ backgroundColor: 'primary.50' }}>
                      <TableCell><strong>Amount Paid</strong></TableCell>
                      <TableCell align="right"><strong>₹{selectedReceipt.paymentInfo.paidAmount.toLocaleString()}</strong></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell><strong>Pending Amount</strong></TableCell>
                      <TableCell align="right" sx={{ color: selectedReceipt.paymentInfo.pendingAmount > 0 ? 'warning.main' : 'success.main' }}>
                        ₹{selectedReceipt.paymentInfo.pendingAmount.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>

              <Divider sx={{ my: 2 }} />

              {/* Payment Method */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="body2">
                  <strong>Payment Method:</strong> {getPaymentMethodLabel(selectedReceipt.paymentInfo.paymentMethod)}
                </Typography>
                {selectedReceipt.paymentInfo.transactionId && (
                  <Typography variant="body2">
                    <strong>Transaction ID:</strong> {selectedReceipt.paymentInfo.transactionId}
                  </Typography>
                )}
              </Box>

              {/* Footer */}
              <Box sx={{ textAlign: 'center', mt: 3, pt: 2, borderTop: '1px solid #ddd' }}>
                <Typography variant="caption" color="text.secondary">
                  Generated by: {selectedReceipt.createdBy} | {selectedReceipt.receivedBy}
                </Typography>
                <br />
                <Typography variant="caption" color="text.secondary">
                  This is a computer generated receipt and does not require signature.
                </Typography>
              </Box>
            </Paper>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpenViewDialog(false)}>Close</Button>
      </DialogActions>
    </Dialog>
  );

  // Helper Functions
  const getPaymentIcon = (method) => {
    switch (method) {
      case 'cash': return <CashIcon fontSize="small" />;
      case 'credit_card':
      case 'debit_card': return <CardIcon fontSize="small" />;
      case 'bank_transfer': return <BankIcon fontSize="small" />;
      case 'upi': return <PaymentIcon fontSize="small" />;
      default: return <MoneyIcon fontSize="small" />;
    }
  };

  const getPaymentMethodLabel = (method) => {
    switch (method) {
      case 'cash': return 'Cash';
      case 'credit_card': return 'Credit Card';
      case 'debit_card': return 'Debit Card';
      case 'bank_transfer': return 'Bank Transfer';
      case 'upi': return 'UPI';
      case 'cheque': return 'Cheque';
      default: return method;
    }
  };

  const handleGenerateReceipt = () => {
    setIsGenerating(true);
    // Simulate receipt generation
    setTimeout(() => {
      setIsGenerating(false);
      setOpenGenerateDialog(false);
      // Add new receipt to list
      const newReceipt = {
        id: `RCP${receipts.length + 1}`,
        receiptNumber: `IPD/RCP/2024/${String(receipts.length + 1).padStart(3, '0')}`,
        ...receiptForm
      };
      setReceipts([newReceipt, ...receipts]);
    }, 2000);
  };

  const handleViewReceipt = (receipt) => {
    setSelectedReceipt(receipt);
    setOpenViewDialog(true);
  };

  return (
    <MainLayout>
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <ReceiptIcon sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
          IPD Receipt Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Generate, manage, and track IPD payment receipts with comprehensive billing integration
        </Typography>
      </Box>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(e, newValue) => setActiveTab(newValue)}
          variant="fullWidth"
          indicatorColor="primary"
        >
          <Tab label="Generate Receipt" icon={<AddIcon />} />
          <Tab label="Recent Receipts" icon={<ReceiptIcon />} />
        </Tabs>
      </Paper>

      {/* Tab Panels */}
      <TabPanel value={activeTab} index={0}>
        <GenerateReceiptTab />
      </TabPanel>
      <TabPanel value={activeTab} index={1}>
        <RecentReceiptsTab />
      </TabPanel>

      {/* Dialogs */}
      <GenerateReceiptDialog />
      <ViewReceiptDialog />
    </Box>    </MainLayout>

  );
};

export default IPDReceiptPage;