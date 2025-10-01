import React, { useState } from 'react';
import { MainLayout } from '../../components/layout';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  TextField,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  LinearProgress,
  Tooltip,
  Badge
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
  LocalPharmacy as PharmacyIcon,
  Warning as WarningIcon,
  TrendingDown as LowStockIcon,
  Schedule as ExpiryIcon,
  Inventory as InventoryIcon,
  ShoppingCart as OrderIcon
} from '@mui/icons-material';

const PharmacyInventoryPage = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [medicines] = useState([
    {
      id: 1,
      name: 'Paracetamol 500mg',
      brand: 'Crocin',
      manufacturer: 'GSK',
      batchNo: 'PCM001',
      expiryDate: '2024-12-31',
      quantity: 500,
      minStock: 100,
      unitPrice: 2.50,
      mrp: 3.00,
      location: 'A-01-001',
      status: 'In Stock',
      category: 'Analgesic'
    },
    {
      id: 2,
      name: 'Amoxicillin 250mg',
      brand: 'Amoxil',
      manufacturer: 'Abbott',
      batchNo: 'AMX002',
      expiryDate: '2024-06-30',
      quantity: 25,
      minStock: 50,
      unitPrice: 8.50,
      mrp: 10.00,
      location: 'A-02-015',
      status: 'Low Stock',
      category: 'Antibiotic'
    },
    {
      id: 3,
      name: 'Aspirin 75mg',
      brand: 'Disprin',
      manufacturer: 'Reckitt',
      batchNo: 'ASP003',
      expiryDate: '2024-03-15',
      quantity: 150,
      minStock: 100,
      unitPrice: 1.25,
      mrp: 1.50,
      location: 'A-01-025',
      status: 'Near Expiry',
      category: 'Cardiovascular'
    }
  ]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'In Stock': return 'success';
      case 'Low Stock': return 'warning';
      case 'Out of Stock': return 'error';
      case 'Near Expiry': return 'warning';
      case 'Expired': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Low Stock': return <LowStockIcon />;
      case 'Near Expiry': return <ExpiryIcon />;
      case 'Expired': return <WarningIcon />;
      default: return <InventoryIcon />;
    }
  };

  const calculateDaysToExpiry = (expiryDate) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getStockLevel = (quantity, minStock) => {
    const percentage = (quantity / (minStock * 2)) * 100;
    return Math.min(percentage, 100);
  };

  const filteredMedicines = medicines.filter(medicine =>
    medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    medicine.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
    medicine.manufacturer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    medicine.batchNo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockCount = medicines.filter(m => m.status === 'Low Stock' || m.quantity < m.minStock).length;
  const nearExpiryCount = medicines.filter(m => {
    const days = calculateDaysToExpiry(m.expiryDate);
    return days <= 90 && days > 0;
  }).length;
  const totalValue = medicines.reduce((sum, m) => sum + (m.quantity * m.unitPrice), 0);

  const MedicineDialog = () => (
    <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
      <DialogTitle>
        {selectedMedicine ? 'Edit Medicine' : 'Add New Medicine'}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Medicine Name"
              defaultValue={selectedMedicine?.name || ''}
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Brand Name"
              defaultValue={selectedMedicine?.brand || ''}
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Manufacturer"
              defaultValue={selectedMedicine?.manufacturer || ''}
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select defaultValue={selectedMedicine?.category || ''}>
                <MenuItem value="Analgesic">Analgesic</MenuItem>
                <MenuItem value="Antibiotic">Antibiotic</MenuItem>
                <MenuItem value="Cardiovascular">Cardiovascular</MenuItem>
                <MenuItem value="Diabetes">Diabetes</MenuItem>
                <MenuItem value="Respiratory">Respiratory</MenuItem>
                <MenuItem value="Gastrointestinal">Gastrointestinal</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Batch Number"
              defaultValue={selectedMedicine?.batchNo || ''}
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              type="date"
              label="Expiry Date"
              defaultValue={selectedMedicine?.expiryDate || ''}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Quantity"
              type="number"
              defaultValue={selectedMedicine?.quantity || ''}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Minimum Stock"
              type="number"
              defaultValue={selectedMedicine?.minStock || ''}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Location"
              defaultValue={selectedMedicine?.location || ''}
              placeholder="e.g., A-01-001"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Unit Price (₹)"
              type="number"
              step="0.01"
              defaultValue={selectedMedicine?.unitPrice || ''}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="MRP (₹)"
              type="number"
              step="0.01"
              defaultValue={selectedMedicine?.mrp || ''}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
        <Button variant="contained" onClick={() => setOpenDialog(false)}>
          {selectedMedicine ? 'Update' : 'Add'} Medicine
        </Button>
      </DialogActions>
    </Dialog>
  );

  return (
    <MainLayout>
    <Box sx={{ flexGrow: 1, p: 3 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Pharmacy Inventory
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Manage medicine stock, expiry dates, and inventory levels
          </Typography>
        </Box>
        <Box>
          <Button
            variant="outlined"
            startIcon={<OrderIcon />}
            sx={{ mr: 1 }}
          >
            Order Stock
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setSelectedMedicine(null);
              setOpenDialog(true);
            }}
          >
            Add Medicine
          </Button>
        </Box>
      </Box>

      {/* Alerts */}
      {(lowStockCount > 0 || nearExpiryCount > 0) && (
        <Grid container spacing={2} mb={3}>
          {lowStockCount > 0 && (
            <Grid item xs={12} md={6}>
              <Alert severity="warning" icon={<LowStockIcon />}>
                <Typography variant="body1">
                  <strong>{lowStockCount}</strong> medicines are running low on stock. Consider reordering.
                </Typography>
              </Alert>
            </Grid>
          )}
          {nearExpiryCount > 0 && (
            <Grid item xs={12} md={6}>
              <Alert severity="error" icon={<ExpiryIcon />}>
                <Typography variant="body1">
                  <strong>{nearExpiryCount}</strong> medicines will expire within 90 days.
                </Typography>
              </Alert>
            </Grid>
          )}
        </Grid>
      )}

      {/* Summary Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Medicines
              </Typography>
              <Typography variant="h4" color="primary">
                {medicines.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Low Stock Items
              </Typography>
              <Typography variant="h4" color="warning.main">
                <Badge badgeContent={lowStockCount} color="warning">
                  {lowStockCount}
                </Badge>
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Near Expiry
              </Typography>
              <Typography variant="h4" color="error.main">
                <Badge badgeContent={nearExpiryCount} color="error">
                  {nearExpiryCount}
                </Badge>
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Value
              </Typography>
              <Typography variant="h4" color="success.main">
                ₹{totalValue.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Search and Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search medicines, brands, batch numbers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />
                }}
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select defaultValue="">
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="Analgesic">Analgesic</MenuItem>
                  <MenuItem value="Antibiotic">Antibiotic</MenuItem>
                  <MenuItem value="Cardiovascular">Cardiovascular</MenuItem>
                  <MenuItem value="Diabetes">Diabetes</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select defaultValue="">
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="In Stock">In Stock</MenuItem>
                  <MenuItem value="Low Stock">Low Stock</MenuItem>
                  <MenuItem value="Out of Stock">Out of Stock</MenuItem>
                  <MenuItem value="Near Expiry">Near Expiry</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Manufacturer</InputLabel>
                <Select defaultValue="">
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="GSK">GSK</MenuItem>
                  <MenuItem value="Abbott">Abbott</MenuItem>
                  <MenuItem value="Reckitt">Reckitt</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <Button variant="outlined" fullWidth>
                Clear Filters
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Medicines Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Medicine Inventory
          </Typography>

          <TableContainer component={Paper} elevation={0}>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: 'grey.50' }}>
                  <TableCell><strong>Medicine</strong></TableCell>
                  <TableCell><strong>Batch</strong></TableCell>
                  <TableCell><strong>Quantity</strong></TableCell>
                  <TableCell><strong>Location</strong></TableCell>
                  <TableCell><strong>Expiry</strong></TableCell>
                  <TableCell><strong>Price</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredMedicines.map((medicine) => (
                  <TableRow key={medicine.id} hover>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {medicine.name}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {medicine.brand} | {medicine.manufacturer}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="primary">
                        {medicine.batchNo}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {medicine.quantity} units
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={getStockLevel(medicine.quantity, medicine.minStock)}
                          color={medicine.quantity < medicine.minStock ? 'warning' : 'success'}
                          sx={{ mt: 0.5, height: 4 }}
                        />
                        <Typography variant="caption" color="textSecondary">
                          Min: {medicine.minStock}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {medicine.location}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2">
                          {new Date(medicine.expiryDate).toLocaleDateString()}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {calculateDaysToExpiry(medicine.expiryDate)} days
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        ₹{medicine.unitPrice.toFixed(2)}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        MRP: ₹{medicine.mrp.toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Tooltip title={medicine.status}>
                        <Chip
                          label={medicine.status}
                          size="small"
                          color={getStatusColor(medicine.status)}
                          icon={getStatusIcon(medicine.status)}
                        />
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <IconButton size="small" color="primary">
                          <ViewIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="secondary"
                          onClick={() => {
                            setSelectedMedicine(medicine);
                            setOpenDialog(true);
                          }}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton size="small" color="error">
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <MedicineDialog />
    </Box>    </MainLayout>

  );
};

export default PharmacyInventoryPage;