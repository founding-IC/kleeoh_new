import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Tab,
  Tabs,
  Button,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  Checkbox,
  FormControlLabel,
  Alert,
  Divider,
  Avatar,
  Badge,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Switch,
  InputAdornment,
  Tooltip,
  Stepper,
  Step,
  StepLabel
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Receipt as ReceiptIcon,
  Email as EmailIcon,
  Sms as SmsIcon,
  PictureAsPdf as PdfIcon,
  Share as ShareIcon,
  QrCode as QrCodeIcon,
  Payment as PaymentIcon,
  AccountBox as PatientIcon,
  LocalHospital as HospitalIcon,
  DateRange as DateIcon,
  Money as MoneyIcon,
  ContentCopy as CopyIcon,
  WhatsApp as WhatsAppIcon,
  CloudDownload as CloudIcon,
  Settings as SettingsIcon,
  Description as TemplateIcon
} from '@mui/icons-material';
import { FeatureFlag } from '../../components/feature-controlled';
import { MainLayout } from '../../components/layout';

const OPDReceiptPage = () => {
  const [currentTab, setCurrentTab] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDateRange, setFilterDateRange] = useState('today');
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogType, setDialogType] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const printRef = useRef();

  // Mock data for receipts
  const [receipts, setReceipts] = useState([
    {
      id: 1,
      receiptNumber: 'OPD-RCP-001',
      billNumber: 'OPD-BILL-001',
      patientId: 'PAT001',
      patientName: 'John Doe',
      patientMobile: '+91 9876543210',
      consultationDate: '2024-01-15',
      doctorName: 'Dr. Smith',
      department: 'General Medicine',
      services: [
        { name: 'OPD Consultation', quantity: 1, rate: 500, amount: 500 },
        { name: 'ECG', quantity: 1, rate: 200, amount: 200 },
        { name: 'Blood Test', quantity: 1, rate: 300, amount: 300 }
      ],
      grossAmount: 1000,
      discountAmount: 50,
      taxAmount: 142.5,
      netAmount: 1092.5,
      paymentMethod: 'Cash',
      paymentStatus: 'Paid',
      receiptDate: '2024-01-15',
      receiptTime: '10:30 AM',
      createdBy: 'John Admin',
      printCount: 2,
      emailSent: true,
      smsSent: false,
      status: 'Active',
      organizationDetails: {
        name: 'City Hospital',
        address: '123 Main Street, City, State 12345',
        phone: '+91 1234567890',
        email: 'info@cityhospital.com',
        website: 'www.cityhospital.com',
        logo: '/logo.png'
      }
    },
    {
      id: 2,
      receiptNumber: 'OPD-RCP-002',
      billNumber: 'OPD-BILL-002',
      patientId: 'PAT002',
      patientName: 'Sarah Johnson',
      patientMobile: '+91 9876543211',
      consultationDate: '2024-01-15',
      doctorName: 'Dr. Wilson',
      department: 'Cardiology',
      services: [
        { name: 'Specialist Consultation', quantity: 1, rate: 800, amount: 800 },
        { name: 'ECHO Cardiogram', quantity: 1, rate: 1200, amount: 1200 }
      ],
      grossAmount: 2000,
      discountAmount: 100,
      taxAmount: 285,
      netAmount: 2185,
      paymentMethod: 'Card',
      paymentStatus: 'Paid',
      receiptDate: '2024-01-15',
      receiptTime: '11:45 AM',
      createdBy: 'Jane Admin',
      printCount: 1,
      emailSent: true,
      smsSent: true,
      status: 'Active',
      organizationDetails: {
        name: 'City Hospital',
        address: '123 Main Street, City, State 12345',
        phone: '+91 1234567890',
        email: 'info@cityhospital.com',
        website: 'www.cityhospital.com',
        logo: '/logo.png'
      }
    },
    {
      id: 3,
      receiptNumber: 'OPD-RCP-003',
      billNumber: 'OPD-BILL-003',
      patientId: 'PAT003',
      patientName: 'Robert Brown',
      patientMobile: '+91 9876543212',
      consultationDate: '2024-01-14',
      doctorName: 'Dr. Davis',
      department: 'Orthopedics',
      services: [
        { name: 'Orthopedic Consultation', quantity: 1, rate: 700, amount: 700 },
        { name: 'X-Ray', quantity: 2, rate: 400, amount: 800 },
        { name: 'Physiotherapy Session', quantity: 1, rate: 500, amount: 500 }
      ],
      grossAmount: 2000,
      discountAmount: 200,
      taxAmount: 270,
      netAmount: 2070,
      paymentMethod: 'UPI',
      paymentStatus: 'Paid',
      receiptDate: '2024-01-14',
      receiptTime: '03:15 PM',
      createdBy: 'Mike Admin',
      printCount: 3,
      emailSent: false,
      smsSent: true,
      status: 'Active',
      organizationDetails: {
        name: 'City Hospital',
        address: '123 Main Street, City, State 12345',
        phone: '+91 1234567890',
        email: 'info@cityhospital.com',
        website: 'www.cityhospital.com',
        logo: '/logo.png'
      }
    }
  ]);

  // Receipt templates
  const [receiptTemplates] = useState([
    {
      id: 1,
      name: 'Standard OPD Receipt',
      description: 'Default template for OPD receipts',
      isDefault: true,
      layout: 'standard',
      includeQR: true,
      includeLogo: true,
      headerColor: '#1976d2',
      fontSize: 'medium'
    },
    {
      id: 2,
      name: 'Minimal Receipt',
      description: 'Clean and minimal receipt design',
      isDefault: false,
      layout: 'minimal',
      includeQR: false,
      includeLogo: true,
      headerColor: '#424242',
      fontSize: 'small'
    },
    {
      id: 3,
      name: 'Detailed Receipt',
      description: 'Comprehensive receipt with all details',
      isDefault: false,
      layout: 'detailed',
      includeQR: true,
      includeLogo: true,
      headerColor: '#388e3c',
      fontSize: 'large'
    }
  ]);

  const [selectedTemplate, setSelectedTemplate] = useState(receiptTemplates[0]);
  const [receiptSettings, setReceiptSettings] = useState({
    autoEmail: true,
    autoSMS: false,
    includeTaxBreakdown: true,
    includePaymentQR: true,
    watermark: false,
    footer: 'Thank you for choosing our hospital'
  });

  const tabs = [
    { label: 'Receipt Management', icon: <ReceiptIcon /> },
    { label: 'Generate Receipt', icon: <AddIcon /> },
    { label: 'Templates', icon: <TemplateIcon /> },
    { label: 'Settings', icon: <SettingsIcon /> }
  ];

  const getPaymentMethodColor = (method) => {
    switch (method) {
      case 'Cash': return 'success';
      case 'Card': return 'primary';
      case 'UPI': return 'info';
      case 'Net Banking': return 'warning';
      default: return 'default';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'success';
      case 'Cancelled': return 'error';
      case 'Refunded': return 'warning';
      default: return 'default';
    }
  };

  const handlePrintReceipt = (receipt) => {
    setSelectedReceipt(receipt);
    setDialogType('print');
    setOpenDialog(true);

    // Update print count
    setReceipts(prev => prev.map(r =>
      r.id === receipt.id
        ? { ...r, printCount: r.printCount + 1 }
        : r
    ));
  };

  const handleEmailReceipt = async (receipt) => {
    // Simulate email sending
    await new Promise(resolve => setTimeout(resolve, 1000));

    setReceipts(prev => prev.map(r =>
      r.id === receipt.id
        ? { ...r, emailSent: true }
        : r
    ));

    alert(`Receipt ${receipt.receiptNumber} sent to patient email successfully!`);
  };

  const handleSMSReceipt = async (receipt) => {
    // Simulate SMS sending
    await new Promise(resolve => setTimeout(resolve, 1000));

    setReceipts(prev => prev.map(r =>
      r.id === receipt.id
        ? { ...r, smsSent: true }
        : r
    ));

    alert(`Receipt ${receipt.receiptNumber} sent to patient mobile successfully!`);
  };

  const handleDownloadPDF = (receipt) => {
    // Simulate PDF download
    const link = document.createElement('a');
    link.href = '#'; // In real implementation, this would be the PDF blob URL
    link.download = `${receipt.receiptNumber}.pdf`;
    link.click();
  };

  const filteredReceipts = receipts.filter(receipt => {
    const matchesSearch = receipt.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         receipt.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         receipt.billNumber.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === 'all' || receipt.status.toLowerCase() === filterStatus.toLowerCase();

    let matchesDate = true;
    if (filterDateRange !== 'all') {
      const receiptDate = new Date(receipt.receiptDate);
      const today = new Date();
      const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

      switch (filterDateRange) {
        case 'today':
          matchesDate = receiptDate.toDateString() === today.toDateString();
          break;
        case 'yesterday':
          matchesDate = receiptDate.toDateString() === yesterday.toDateString();
          break;
        case 'week':
          matchesDate = receiptDate >= weekAgo;
          break;
        default:
          matchesDate = true;
      }
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  const renderReceiptManagement = () => (
    <Box>
      {/* Search and Filter Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search receipts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'action.active' }} />
                }}
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  label="Status"
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="cancelled">Cancelled</MenuItem>
                  <MenuItem value="refunded">Refunded</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Date Range</InputLabel>
                <Select
                  value={filterDateRange}
                  onChange={(e) => setFilterDateRange(e.target.value)}
                  label="Date Range"
                >
                  <MenuItem value="all">All Dates</MenuItem>
                  <MenuItem value="today">Today</MenuItem>
                  <MenuItem value="yesterday">Yesterday</MenuItem>
                  <MenuItem value="week">This Week</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box display="flex" gap={1} justifyContent="flex-end">
                <Button variant="outlined" startIcon={<FilterIcon />}>
                  Advanced Filters
                </Button>
                <Button variant="outlined" startIcon={<DownloadIcon />}>
                  Export All
                </Button>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setDialogType('generate');
                    setOpenDialog(true);
                  }}
                >
                  Generate Receipt
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" color="primary">
                    {receipts.length}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Total Receipts
                  </Typography>
                </Box>
                <ReceiptIcon color="primary" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" color="success.main">
                    ₹{receipts.reduce((sum, r) => sum + r.netAmount, 0).toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Total Amount
                  </Typography>
                </Box>
                <MoneyIcon color="success" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" color="info.main">
                    {receipts.filter(r => r.emailSent).length}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Email Sent
                  </Typography>
                </Box>
                <EmailIcon color="info" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" color="warning.main">
                    {receipts.filter(r => r.smsSent).length}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    SMS Sent
                  </Typography>
                </Box>
                <SmsIcon color="warning" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Receipt List */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Receipt Details</TableCell>
              <TableCell>Patient Info</TableCell>
              <TableCell>Doctor & Services</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Payment</TableCell>
              <TableCell>Communication</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredReceipts.map((receipt) => (
              <TableRow key={receipt.id} hover>
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      {receipt.receiptNumber}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Bill: {receipt.billNumber}
                    </Typography>
                    <br />
                    <Typography variant="caption" color="textSecondary">
                      {receipt.receiptDate} • {receipt.receiptTime}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      {receipt.patientName}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      ID: {receipt.patientId}
                    </Typography>
                    <br />
                    <Typography variant="caption" color="textSecondary">
                      {receipt.patientMobile}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      {receipt.doctorName}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {receipt.department}
                    </Typography>
                    <br />
                    <Typography variant="caption" color="textSecondary">
                      {receipt.services.length} service(s)
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      ₹{receipt.netAmount.toLocaleString()}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Gross: ₹{receipt.grossAmount.toLocaleString()}
                    </Typography>
                    <br />
                    <Typography variant="caption" color="textSecondary">
                      Tax: ₹{receipt.taxAmount.toLocaleString()}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box>
                    <Chip
                      label={receipt.paymentMethod}
                      color={getPaymentMethodColor(receipt.paymentMethod)}
                      size="small"
                      sx={{ mb: 0.5 }}
                    />
                    <br />
                    <Chip
                      label={receipt.paymentStatus}
                      color={receipt.paymentStatus === 'Paid' ? 'success' : 'warning'}
                      size="small"
                      variant="outlined"
                    />
                  </Box>
                </TableCell>
                <TableCell>
                  <Box display="flex" flexDirection="column" gap={0.5}>
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <EmailIcon
                        fontSize="small"
                        color={receipt.emailSent ? 'success' : 'disabled'}
                      />
                      <Typography variant="caption">
                        {receipt.emailSent ? 'Sent' : 'Not sent'}
                      </Typography>
                    </Box>
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <SmsIcon
                        fontSize="small"
                        color={receipt.smsSent ? 'success' : 'disabled'}
                      />
                      <Typography variant="caption">
                        {receipt.smsSent ? 'Sent' : 'Not sent'}
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="textSecondary">
                      Printed: {receipt.printCount}x
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={receipt.status}
                    color={getStatusColor(receipt.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Box display="flex" flexDirection="column" gap={0.5}>
                    <Box display="flex" gap={0.5}>
                      <Tooltip title="View Receipt">
                        <IconButton
                          size="small"
                          onClick={() => {
                            setSelectedReceipt(receipt);
                            setDialogType('view');
                            setOpenDialog(true);
                          }}
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Print Receipt">
                        <IconButton
                          size="small"
                          onClick={() => handlePrintReceipt(receipt)}
                        >
                          <PrintIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Download PDF">
                        <IconButton
                          size="small"
                          onClick={() => handleDownloadPDF(receipt)}
                        >
                          <PdfIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    <Box display="flex" gap={0.5}>
                      <Tooltip title="Send Email">
                        <IconButton
                          size="small"
                          onClick={() => handleEmailReceipt(receipt)}
                          disabled={receipt.emailSent}
                        >
                          <EmailIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Send SMS">
                        <IconButton
                          size="small"
                          onClick={() => handleSMSReceipt(receipt)}
                          disabled={receipt.smsSent}
                        >
                          <SmsIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Share">
                        <IconButton size="small">
                          <ShareIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  const renderGenerateReceipt = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Generate New Receipt
        </Typography>

        <Alert severity="info" sx={{ mb: 3 }}>
          Generate receipts for completed consultations and paid bills
        </Alert>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Bill Number"
              placeholder="Enter bill number"
              helperText="Enter the bill number for which receipt needs to be generated"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Template</InputLabel>
              <Select
                value={selectedTemplate.id}
                onChange={(e) => setSelectedTemplate(receiptTemplates.find(t => t.id === e.target.value))}
                label="Template"
              >
                {receiptTemplates.map((template) => (
                  <MenuItem key={template.id} value={template.id}>
                    {template.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Communication Options
            </Typography>
            <Box display="flex" gap={2}>
              <FormControlLabel
                control={<Checkbox defaultChecked />}
                label="Auto-send via Email"
              />
              <FormControlLabel
                control={<Checkbox />}
                label="Auto-send via SMS"
              />
              <FormControlLabel
                control={<Checkbox defaultChecked />}
                label="Auto-print"
              />
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Box display="flex" gap={2}>
              <Button variant="contained" startIcon={<ReceiptIcon />}>
                Generate Receipt
              </Button>
              <Button variant="outlined" startIcon={<ViewIcon />}>
                Preview
              </Button>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderTemplates = () => (
    <Grid container spacing={3}>
      {receiptTemplates.map((template) => (
        <Grid item xs={12} md={4} key={template.id}>
          <Card elevation={selectedTemplate.id === template.id ? 4 : 1}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                <Typography variant="h6">
                  {template.name}
                </Typography>
                {template.isDefault && (
                  <Chip label="Default" color="primary" size="small" />
                )}
              </Box>

              <Typography variant="body2" color="textSecondary" paragraph>
                {template.description}
              </Typography>

              <Box mb={2}>
                <Typography variant="body2" fontWeight="bold">
                  Features:
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={0.5} mt={1}>
                  <Chip label={template.layout} size="small" variant="outlined" />
                  {template.includeQR && <Chip label="QR Code" size="small" variant="outlined" />}
                  {template.includeLogo && <Chip label="Logo" size="small" variant="outlined" />}
                  <Chip label={template.fontSize} size="small" variant="outlined" />
                </Box>
              </Box>

              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Button
                  variant={selectedTemplate.id === template.id ? "contained" : "outlined"}
                  size="small"
                  onClick={() => setSelectedTemplate(template)}
                >
                  {selectedTemplate.id === template.id ? "Selected" : "Select"}
                </Button>
                <Box>
                  <IconButton size="small">
                    <ViewIcon />
                  </IconButton>
                  <IconButton size="small">
                    <EditIcon />
                  </IconButton>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}

      <Grid item xs={12} md={4}>
        <Card sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 200 }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <AddIcon sx={{ fontSize: 60, color: 'grey.400', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Create New Template
            </Typography>
            <Button variant="outlined">
              Add Template
            </Button>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderSettings = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Default Settings
            </Typography>

            <List>
              <ListItem>
                <ListItemText
                  primary="Auto-send Email"
                  secondary="Automatically send receipt via email after generation"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={receiptSettings.autoEmail}
                    onChange={(e) => setReceiptSettings(prev => ({ ...prev, autoEmail: e.target.checked }))}
                  />
                </ListItemSecondaryAction>
              </ListItem>

              <ListItem>
                <ListItemText
                  primary="Auto-send SMS"
                  secondary="Automatically send receipt via SMS after generation"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={receiptSettings.autoSMS}
                    onChange={(e) => setReceiptSettings(prev => ({ ...prev, autoSMS: e.target.checked }))}
                  />
                </ListItemSecondaryAction>
              </ListItem>

              <ListItem>
                <ListItemText
                  primary="Include Tax Breakdown"
                  secondary="Show detailed tax calculation in receipt"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={receiptSettings.includeTaxBreakdown}
                    onChange={(e) => setReceiptSettings(prev => ({ ...prev, includeTaxBreakdown: e.target.checked }))}
                  />
                </ListItemSecondaryAction>
              </ListItem>

              <ListItem>
                <ListItemText
                  primary="Include Payment QR"
                  secondary="Add QR code for future payments"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={receiptSettings.includePaymentQR}
                    onChange={(e) => setReceiptSettings(prev => ({ ...prev, includePaymentQR: e.target.checked }))}
                  />
                </ListItemSecondaryAction>
              </ListItem>

              <ListItem>
                <ListItemText
                  primary="Watermark"
                  secondary="Add organization watermark to receipt"
                />
                <ListItemSecondaryAction>
                  <Switch
                    checked={receiptSettings.watermark}
                    onChange={(e) => setReceiptSettings(prev => ({ ...prev, watermark: e.target.checked }))}
                  />
                </ListItemSecondaryAction>
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Receipt Footer
            </Typography>

            <TextField
              fullWidth
              label="Footer Text"
              multiline
              rows={4}
              value={receiptSettings.footer}
              onChange={(e) => setReceiptSettings(prev => ({ ...prev, footer: e.target.value }))}
              helperText="This text will appear at the bottom of all receipts"
            />

            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              Numbering Settings
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Receipt Prefix"
                  defaultValue="OPD-RCP-"
                  helperText="Prefix for receipt numbers"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Next Number"
                  type="number"
                  defaultValue="004"
                  helperText="Next receipt number"
                />
              </Grid>
            </Grid>

            <Box mt={3}>
              <Button variant="contained">
                Save Settings
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderReceiptPreview = () => {
    if (!selectedReceipt) return null;

    return (
      <Box ref={printRef} sx={{ p: 3, bgcolor: 'white', color: 'black' }}>
        {/* Header */}
        <Box textAlign="center" mb={3}>
          <Typography variant="h5" fontWeight="bold">
            {selectedReceipt.organizationDetails.name}
          </Typography>
          <Typography variant="body2">
            {selectedReceipt.organizationDetails.address}
          </Typography>
          <Typography variant="body2">
            Phone: {selectedReceipt.organizationDetails.phone} | Email: {selectedReceipt.organizationDetails.email}
          </Typography>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {/* Receipt Info */}
        <Box display="flex" justifyContent="space-between" mb={2}>
          <Box>
            <Typography variant="h6" fontWeight="bold">
              RECEIPT
            </Typography>
            <Typography variant="body2">
              Receipt No: {selectedReceipt.receiptNumber}
            </Typography>
            <Typography variant="body2">
              Bill No: {selectedReceipt.billNumber}
            </Typography>
          </Box>
          <Box textAlign="right">
            <Typography variant="body2">
              Date: {selectedReceipt.receiptDate}
            </Typography>
            <Typography variant="body2">
              Time: {selectedReceipt.receiptTime}
            </Typography>
          </Box>
        </Box>

        {/* Patient Info */}
        <Box mb={2}>
          <Typography variant="body1" fontWeight="bold">
            Patient Information:
          </Typography>
          <Typography variant="body2">
            Name: {selectedReceipt.patientName}
          </Typography>
          <Typography variant="body2">
            Patient ID: {selectedReceipt.patientId}
          </Typography>
          <Typography variant="body2">
            Mobile: {selectedReceipt.patientMobile}
          </Typography>
        </Box>

        {/* Services Table */}
        <TableContainer component={Paper} variant="outlined" sx={{ mb: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Service</TableCell>
                <TableCell align="center">Qty</TableCell>
                <TableCell align="right">Rate</TableCell>
                <TableCell align="right">Amount</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {selectedReceipt.services.map((service, index) => (
                <TableRow key={index}>
                  <TableCell>{service.name}</TableCell>
                  <TableCell align="center">{service.quantity}</TableCell>
                  <TableCell align="right">₹{service.rate}</TableCell>
                  <TableCell align="right">₹{service.amount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Totals */}
        <Box display="flex" justifyContent="flex-end" mb={2}>
          <Box sx={{ minWidth: 200 }}>
            <Box display="flex" justifyContent="space-between">
              <Typography variant="body2">Gross Amount:</Typography>
              <Typography variant="body2">₹{selectedReceipt.grossAmount}</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between">
              <Typography variant="body2">Discount:</Typography>
              <Typography variant="body2">₹{selectedReceipt.discountAmount}</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between">
              <Typography variant="body2">Tax:</Typography>
              <Typography variant="body2">₹{selectedReceipt.taxAmount}</Typography>
            </Box>
            <Divider />
            <Box display="flex" justifyContent="space-between">
              <Typography variant="body1" fontWeight="bold">Net Amount:</Typography>
              <Typography variant="body1" fontWeight="bold">₹{selectedReceipt.netAmount}</Typography>
            </Box>
          </Box>
        </Box>

        {/* Payment Info */}
        <Box mb={2}>
          <Typography variant="body2">
            Payment Method: {selectedReceipt.paymentMethod}
          </Typography>
          <Typography variant="body2">
            Payment Status: {selectedReceipt.paymentStatus}
          </Typography>
        </Box>

        {/* Footer */}
        <Box textAlign="center" mt={3}>
          <Typography variant="body2">
            {receiptSettings.footer}
          </Typography>
        </Box>
      </Box>
    );
  };

  return (
    <MainLayout>
      {/* <FeatureFlag flag="HMS_OPD_RECEIPT"> */}
        <Box sx={{ flexGrow: 1, p: 3 }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              OPD Receipt Management
            </Typography>
            <Typography variant="body1" color="textSecondary">
              Generate and manage OPD billing receipts with digital delivery
            </Typography>
          </Box>
          <Box display="flex" gap={2}>
            <Button variant="outlined" startIcon={<DownloadIcon />}>
              Export Reports
            </Button>
            <Button
              variant="contained"
              startIcon={<ReceiptIcon />}
              onClick={() => {
                setDialogType('generate');
                setOpenDialog(true);
              }}
            >
              Generate Receipt
            </Button>
          </Box>
        </Box>

        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={currentTab}
            onChange={(e, newValue) => setCurrentTab(newValue)}
            variant="scrollable"
            scrollButtons="auto"
          >
            {tabs.map((tab, index) => (
              <Tab
                key={index}
                label={tab.label}
                icon={tab.icon}
                iconPosition="start"
              />
            ))}
          </Tabs>
        </Paper>

        {/* Tab Content */}
        {currentTab === 0 && renderReceiptManagement()}
        {currentTab === 1 && renderGenerateReceipt()}
        {currentTab === 2 && renderTemplates()}
        {currentTab === 3 && renderSettings()}

        {/* Dialog for Various Actions */}
        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          maxWidth={dialogType === 'print' || dialogType === 'view' ? 'md' : 'sm'}
          fullWidth
        >
          <DialogTitle>
            {dialogType === 'generate' && 'Generate Receipt'}
            {dialogType === 'view' && 'Receipt Details'}
            {dialogType === 'print' && 'Print Receipt'}
          </DialogTitle>
          <DialogContent>
            {dialogType === 'generate' && (
              <Box sx={{ pt: 2 }}>
                {renderGenerateReceipt()}
              </Box>
            )}
            {(dialogType === 'view' || dialogType === 'print') && renderReceiptPreview()}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>
              {dialogType === 'generate' ? 'Cancel' : 'Close'}
            </Button>
            {dialogType === 'generate' && (
              <Button variant="contained">
                Generate
              </Button>
            )}
            {dialogType === 'print' && (
              <Button
                variant="contained"
                startIcon={<PrintIcon />}
                onClick={() => window.print()}
              >
                Print
              </Button>
            )}
          </DialogActions>
        </Dialog>
        </Box>
      {/* </FeatureFlag> */}
    </MainLayout>
  );
};

export default OPDReceiptPage;