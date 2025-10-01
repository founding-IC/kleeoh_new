/**
 * Comprehensive Pharmacy Management Page for Kleeoh Enterprise Medical Platform
 * Complete pharmacy system with inventory, stock tracking, dispensing, and compliance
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  FormControlLabel,
  Checkbox,
  Badge,
  LinearProgress,
  Tooltip,
  Switch,
  Avatar,
  Stepper,
  Step,
  StepLabel
} from '@mui/material';
import {
  LocalPharmacy as PharmacyIcon,
  Inventory as InventoryIcon,
  ShoppingCart as SalesIcon,
  TrendingDown as LowStockIcon,
  Schedule as ExpiryIcon,
  Receipt as BillIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Save as SaveIcon,
  Print as PrintIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  QrCode as QRIcon,
  ExpandMore as ExpandMoreIcon,
  Assessment as ReportIcon,
  Science as ChemistIcon,
  Security as ComplianceIcon,
  LocalShipping as SupplierIcon,
  Calculate as CalculatorIcon,
  AccessTime as TimerIcon,
  Person as PatientIcon,
  Description as PrescriptionIcon,
  Star as StarIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const ComprehensivePharmacyPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  const [currentTab, setCurrentTab] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [prescriptionDialogOpen, setPrescriptionDialogOpen] = useState(false);
  const [addMedicineOpen, setAddMedicineOpen] = useState(false);
  const [saleDialogOpen, setSaleDialogOpen] = useState(false);

  // Comprehensive mock data
  const [inventory, setInventory] = useState([
    {
      id: 1,
      name: 'Paracetamol',
      strength: '500mg',
      form: 'Tablet',
      brand: 'Crocin',
      manufacturer: 'GSK Pharmaceuticals',
      batchNumber: 'PCM500001',
      manufacturingDate: '2024-01-15',
      expiryDate: '2026-01-14',
      quantity: 2500,
      minStockLevel: 500,
      maxStockLevel: 5000,
      unitCost: 2.50,
      mrp: 3.00,
      gst: 12,
      location: 'A-01-001',
      category: 'Analgesic',
      schedule: 'OTC',
      status: 'In Stock',
      supplier: 'ABC Medical Supplies',
      rackNo: 'A1',
      shelfNo: '001',
      temperature: 'Room Temperature',
      prescriptionRequired: false,
      narcotic: false
    },
    {
      id: 2,
      name: 'Amoxicillin',
      strength: '250mg',
      form: 'Capsule',
      brand: 'Amoxil',
      manufacturer: 'Abbott Healthcare',
      batchNumber: 'AMX250002',
      manufacturingDate: '2023-08-20',
      expiryDate: '2025-08-19',
      quantity: 85,
      minStockLevel: 100,
      maxStockLevel: 1000,
      unitCost: 8.50,
      mrp: 10.00,
      gst: 12,
      location: 'A-02-015',
      category: 'Antibiotic',
      schedule: 'H',
      status: 'Low Stock',
      supplier: 'XYZ Pharma Distributors',
      rackNo: 'A2',
      shelfNo: '015',
      temperature: 'Cool & Dry',
      prescriptionRequired: true,
      narcotic: false
    },
    {
      id: 3,
      name: 'Insulin',
      strength: '100IU/ml',
      form: 'Injection',
      brand: 'Humulin',
      manufacturer: 'Eli Lilly',
      batchNumber: 'INS100003',
      manufacturingDate: '2024-06-01',
      expiryDate: '2025-05-31',
      quantity: 45,
      minStockLevel: 25,
      maxStockLevel: 200,
      unitCost: 125.00,
      mrp: 150.00,
      gst: 5,
      location: 'R-01-001',
      category: 'Antidiabetic',
      schedule: 'H',
      status: 'In Stock',
      supplier: 'Cold Chain Pharma',
      rackNo: 'R1',
      shelfNo: '001',
      temperature: '2-8°C',
      prescriptionRequired: true,
      narcotic: false,
      coldChain: true
    }
  ]);

  const [sales, setSales] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [suppliers, setSuppliers] = useState([
    {
      id: 1,
      name: 'ABC Medical Supplies',
      contactPerson: 'John Smith',
      phone: '9876543210',
      email: 'orders@abcmedical.com',
      address: '123 Medical Street, Mumbai',
      gstNumber: 'GST123456789',
      drugLicense: 'DL-MH-001',
      rating: 4.5,
      paymentTerms: 'Net 30',
      status: 'Active'
    },
    {
      id: 2,
      name: 'XYZ Pharma Distributors',
      contactPerson: 'Sarah Johnson',
      phone: '9876543211',
      email: 'sales@xyzpharma.com',
      address: '456 Pharma Avenue, Delhi',
      gstNumber: 'GST987654321',
      drugLicense: 'DL-DL-002',
      rating: 4.2,
      paymentTerms: 'Net 45',
      status: 'Active'
    }
  ]);

  const tabs = [
    { label: 'Inventory Management', icon: <InventoryIcon /> },
    { label: 'Sales & Dispensing', icon: <SalesIcon /> },
    { label: 'Prescription Processing', icon: <PrescriptionIcon /> },
    { label: 'Purchase & Suppliers', icon: <SupplierIcon /> },
    { label: 'Stock Reports', icon: <ReportIcon /> },
    { label: 'Compliance & Audit', icon: <ComplianceIcon /> }
  ];

  const drugSchedules = ['OTC', 'H', 'H1', 'X'];
  const drugCategories = ['Analgesic', 'Antibiotic', 'Antidiabetic', 'Cardiovascular', 'Respiratory', 'Gastrointestinal'];
  const drugForms = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment', 'Drops'];

  const calculateStockValue = () => {
    return inventory.reduce((total, item) => total + (item.quantity * item.unitCost), 0);
  };

  const getLowStockItems = () => {
    return inventory.filter(item => item.quantity <= item.minStockLevel);
  };

  const getNearExpiryItems = () => {
    const threeMonthsFromNow = new Date();
    threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);

    return inventory.filter(item => new Date(item.expiryDate) <= threeMonthsFromNow);
  };

  const renderInventoryDashboard = () => {
    const totalValue = calculateStockValue();
    const lowStockItems = getLowStockItems();
    const nearExpiryItems = getNearExpiryItems();

    return (
      <Grid container spacing={3}>
        {/* Dashboard Cards */}
        <Grid item xs={12}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
                <CardContent>
                  <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                    {inventory.length}
                  </Typography>
                  <Typography variant="body2">Total Items</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
                <CardContent>
                  <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                    ₹{totalValue.toLocaleString()}
                  </Typography>
                  <Typography variant="body2">Stock Value</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
                <CardContent>
                  <Badge badgeContent={lowStockItems.length} color="error">
                    <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                      {lowStockItems.length}
                    </Typography>
                  </Badge>
                  <Typography variant="body2">Low Stock</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card sx={{ background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', color: 'white' }}>
                <CardContent>
                  <Badge badgeContent={nearExpiryItems.length} color="warning">
                    <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                      {nearExpiryItems.length}
                    </Typography>
                  </Badge>
                  <Typography variant="body2">Near Expiry</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>

        {/* Search and Add Medicine */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6">Inventory Management</Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setAddMedicineOpen(true)}
                >
                  Add Medicine
                </Button>
              </Box>
              <TextField
                fullWidth
                placeholder="Search medicines by name, brand, or batch number"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'action.active' }} />
                }}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Inventory Table */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Medicine Details</TableCell>
                      <TableCell>Batch Info</TableCell>
                      <TableCell>Stock</TableCell>
                      <TableCell>Location</TableCell>
                      <TableCell>Pricing</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {inventory.filter(item =>
                      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      item.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      item.batchNumber.toLowerCase().includes(searchTerm.toLowerCase())
                    ).map((medicine) => (
                      <TableRow key={medicine.id}>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                              {medicine.name} {medicine.strength}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {medicine.brand} • {medicine.form} • {medicine.manufacturer}
                            </Typography>
                            <Box sx={{ mt: 0.5 }}>
                              <Chip label={medicine.category} size="small" sx={{ mr: 0.5 }} />
                              <Chip label={medicine.schedule} size="small" color="primary" />
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">Batch: {medicine.batchNumber}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            Mfg: {medicine.manufacturingDate}
                          </Typography>
                          <Typography variant="caption" color={
                            new Date(medicine.expiryDate) <= new Date(Date.now() + 90*24*60*60*1000) ? 'error.main' : 'text.secondary'
                          } display="block">
                            Exp: {medicine.expiryDate}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                            {medicine.quantity} units
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={(medicine.quantity / medicine.maxStockLevel) * 100}
                            color={medicine.quantity <= medicine.minStockLevel ? 'error' : 'primary'}
                            sx={{ mt: 0.5 }}
                          />
                          <Typography variant="caption" color="text.secondary">
                            Min: {medicine.minStockLevel} | Max: {medicine.maxStockLevel}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{medicine.location}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            Rack: {medicine.rackNo} | Shelf: {medicine.shelfNo}
                          </Typography>
                          {medicine.temperature && (
                            <Typography variant="caption" display="block" color="info.main">
                              {medicine.temperature}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            Cost: ₹{medicine.unitCost}
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                            MRP: ₹{medicine.mrp}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            GST: {medicine.gst}%
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={medicine.status}
                            color={
                              medicine.status === 'In Stock' ? 'success' :
                              medicine.status === 'Low Stock' ? 'warning' :
                              medicine.status === 'Out of Stock' ? 'error' : 'default'
                            }
                            size="small"
                          />
                          {medicine.prescriptionRequired && (
                            <Chip label="Rx" color="primary" size="small" sx={{ ml: 0.5 }} />
                          )}
                          {medicine.coldChain && (
                            <Chip label="Cold Chain" color="info" size="small" sx={{ ml: 0.5 }} />
                          )}
                        </TableCell>
                        <TableCell>
                          <IconButton size="small" onClick={() => setSelectedMedicine(medicine)}>
                            <EditIcon />
                          </IconButton>
                          <IconButton size="small" color="error">
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  const renderSalesAndDispensing = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Sales & Dispensing</Typography>
              <Button
                variant="contained"
                startIcon={<SalesIcon />}
                onClick={() => setSaleDialogOpen(true)}
              >
                New Sale
              </Button>
            </Box>
            <Alert severity="info" sx={{ mb: 2 }}>
              Today's Sales: ₹15,240 | Items Dispensed: 125 | Prescriptions Filled: 45
            </Alert>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Quick Sale</Typography>
            <TextField
              fullWidth
              placeholder="Scan barcode or search medicine"
              sx={{ mb: 2 }}
              InputProps={{
                startAdornment: <QRIcon sx={{ mr: 1, color: 'action.active' }} />
              }}
            />
            <Button variant="outlined" fullWidth>
              Process Sale
            </Button>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Recent Sales</Typography>
            <List>
              <ListItem>
                <ListItemText
                  primary="Bill #PH001 - ₹245"
                  secondary="Paracetamol 500mg x 10 tablets - 10:30 AM"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Bill #PH002 - ₹1,850"
                  secondary="Prescription - Multiple items - 11:15 AM"
                />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderPrescriptionProcessing = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Prescription Processing</Typography>
              <Button
                variant="contained"
                startIcon={<PrescriptionIcon />}
                onClick={() => setPrescriptionDialogOpen(true)}
              >
                Process Prescription
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Pending Prescriptions</Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Rx Number</TableCell>
                    <TableCell>Patient</TableCell>
                    <TableCell>Doctor</TableCell>
                    <TableCell>Items</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell>RX001</TableCell>
                    <TableCell>John Doe</TableCell>
                    <TableCell>Dr. Smith</TableCell>
                    <TableCell>3 items</TableCell>
                    <TableCell>
                      <Chip label="Pending" color="warning" size="small" />
                    </TableCell>
                    <TableCell>
                      <Button size="small" variant="contained">
                        Fill
                      </Button>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderPurchaseAndSuppliers = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Suppliers</Typography>
            <List>
              {suppliers.map((supplier) => (
                <ListItem key={supplier.id}>
                  <ListItemIcon>
                    <Avatar>
                      <SupplierIcon />
                    </Avatar>
                  </ListItemIcon>
                  <ListItemText
                    primary={supplier.name}
                    secondary={
                      <Box>
                        <Typography variant="caption" display="block">
                          Contact: {supplier.contactPerson} | {supplier.phone}
                        </Typography>
                        <Typography variant="caption" display="block">
                          Rating: {supplier.rating}/5 | Terms: {supplier.paymentTerms}
                        </Typography>
                        <Chip
                          label={supplier.status}
                          color={supplier.status === 'Active' ? 'success' : 'error'}
                          size="small"
                        />
                      </Box>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Purchase Orders</Typography>
            <Button variant="contained" fullWidth sx={{ mb: 2 }}>
              Create Purchase Order
            </Button>
            <Alert severity="info">
              2 pending purchase orders worth ₹85,000
            </Alert>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderStockReports = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Stock Reports & Analytics</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={3}>
                <Button variant="outlined" fullWidth startIcon={<ReportIcon />}>
                  Stock Valuation
                </Button>
              </Grid>
              <Grid item xs={12} md={3}>
                <Button variant="outlined" fullWidth startIcon={<ExpiryIcon />}>
                  Expiry Report
                </Button>
              </Grid>
              <Grid item xs={12} md={3}>
                <Button variant="outlined" fullWidth startIcon={<LowStockIcon />}>
                  Low Stock Report
                </Button>
              </Grid>
              <Grid item xs={12} md={3}>
                <Button variant="outlined" fullWidth startIcon={<SalesIcon />}>
                  Sales Report
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Top Selling Items</Typography>
            <List>
              <ListItem>
                <ListItemText
                  primary="Paracetamol 500mg"
                  secondary="245 units sold this month"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Crocin Advance"
                  secondary="189 units sold this month"
                />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Stock Alerts</Typography>
            <List>
              {getLowStockItems().map((item) => (
                <ListItem key={item.id}>
                  <ListItemIcon>
                    <WarningIcon color="warning" />
                  </ListItemIcon>
                  <ListItemText
                    primary={`${item.name} ${item.strength}`}
                    secondary={`Current: ${item.quantity} | Min: ${item.minStockLevel}`}
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderComplianceAndAudit = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Compliance & Regulatory</Typography>
            <Alert severity="success" sx={{ mb: 2 }}>
              All compliance requirements are up to date
            </Alert>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="subtitle2">Drug License</Typography>
                    <Typography variant="body2" color="success.main">
                      Valid until: 31/12/2025
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="subtitle2">GST Registration</Typography>
                    <Typography variant="body2" color="success.main">
                      Active: GST123456789
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="subtitle2">Schedule H Audit</Typography>
                    <Typography variant="body2" color="success.main">
                      Last audit: 15/09/2024
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const getTabContent = (tabIndex) => {
    switch (tabIndex) {
      case 0: return renderInventoryDashboard();
      case 1: return renderSalesAndDispensing();
      case 2: return renderPrescriptionProcessing();
      case 3: return renderPurchaseAndSuppliers();
      case 4: return renderStockReports();
      case 5: return renderComplianceAndAudit();
      default: return renderInventoryDashboard();
    }
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <PharmacyIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              PHARMACY MANAGEMENT
            </Typography>
          </Box>
        </Box>

        {/* Tab Navigation */}
        <Card sx={{ mb: 3 }}>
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
        </Card>

        {/* Tab Content */}
        <Box>
          {getTabContent(currentTab)}
        </Box>

        {/* Add Medicine Dialog */}
        <Dialog
          open={addMedicineOpen}
          onClose={() => setAddMedicineOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Add New Medicine</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={6}>
                <TextField fullWidth label="Medicine Name" />
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="Strength" />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Form</InputLabel>
                  <Select>
                    {drugForms.map((form) => (
                      <MenuItem key={form} value={form}>{form}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="Brand" />
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="Manufacturer" />
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="Batch Number" />
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="Quantity" type="number" />
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="Unit Cost" type="number" />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAddMedicineOpen(false)}>Cancel</Button>
            <Button variant="contained">Add Medicine</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default ComprehensivePharmacyPage;