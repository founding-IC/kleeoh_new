/**
 * OPD Bills List Page for Kleeoh Enterprise Medical Platform
 * Enterprise-grade billing list with comprehensive feature flag integration
 */

import React, { useState } from 'react';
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Pagination,
  Grid,
  InputAdornment,
  Tooltip,
  Menu,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Receipt as ReceiptIcon,
  Visibility as ViewIcon,
  Payment as PaymentIcon,
  MoreVert as MoreVertIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const OPDBillsListPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  // State management
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [recordsPerPage, setRecordsPerPage] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedBill, setSelectedBill] = useState(null);

  // Mock data - in real app, this would come from APIs
  const mockBills = [
    {
      id: 1,
      date: '24-09-2025',
      billNumber: '2526/3917',
      uhid: '18556',
      patientName: 'AMIT RAO',
      amount: 1500,
      status: 'Paid',
      paymentMethod: 'Cash',
      doctorName: 'Dr. Smith'
    },
    {
      id: 2,
      date: '24-09-2025',
      billNumber: '2526/3916',
      uhid: '18547',
      patientName: 'SACHINKUMAR GODHA',
      amount: 2800,
      status: 'Pending',
      paymentMethod: 'Insurance',
      doctorName: 'Dr. Johnson'
    },
    {
      id: 3,
      date: '24-09-2025',
      billNumber: '2526/3915',
      uhid: '18550',
      patientName: 'RASHMIBEN PATEL',
      amount: 950,
      status: 'Paid',
      paymentMethod: 'UPI',
      doctorName: 'Dr. Wilson'
    },
    {
      id: 4,
      date: '23-09-2025',
      billNumber: '2526/3914',
      uhid: '18532',
      patientName: 'PRIYA SHARMA',
      amount: 750,
      status: 'Partially Paid',
      paymentMethod: 'Cash',
      doctorName: 'Dr. Brown'
    },
    {
      id: 5,
      date: '23-09-2025',
      billNumber: '2526/3913',
      uhid: '18529',
      patientName: 'RAJESH KUMAR',
      amount: 3200,
      status: 'Pending',
      paymentMethod: 'Insurance',
      doctorName: 'Dr. Davis'
    }
  ];

  const filteredBills = mockBills.filter(bill => {
    const matchesSearch =
      bill.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bill.billNumber.includes(searchTerm) ||
      bill.uhid.includes(searchTerm);

    const matchesStatus = statusFilter === 'All' || bill.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredBills.length / recordsPerPage);
  const startIndex = (currentPage - 1) * recordsPerPage;
  const paginatedBills = filteredBills.slice(startIndex, startIndex + recordsPerPage);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Paid': return 'success';
      case 'Pending': return 'warning';
      case 'Partially Paid': return 'info';
      case 'Cancelled': return 'error';
      default: return 'default';
    }
  };

  const handleMenuOpen = (event, bill) => {
    setAnchorEl(event.currentTarget);
    setSelectedBill(bill);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedBill(null);
  };

  const handleAction = (action, bill) => {
    console.log(`${action} action for bill:`, bill);
    handleMenuClose();
    // In real app: Handle specific actions
  };

  const handleNewBill = () => {
    console.log('Navigate to new OPD bill page');
    // In real app: navigate('/opd/billing/new');
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ReceiptIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              OPD BILLS
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleNewBill}
            sx={{ minWidth: 150 }}
          >
            GENERATE BILL
          </Button>
        </Box>

        {/* Filters and Search */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Search Bills"
                  placeholder="Search by patient name, bill number, or UHID"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={statusFilter}
                    label="Status"
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <MenuItem value="All">All</MenuItem>
                    <MenuItem value="Paid">Paid</MenuItem>
                    <MenuItem value="Pending">Pending</MenuItem>
                    <MenuItem value="Partially Paid">Partially Paid</MenuItem>
                    <MenuItem value="Cancelled">Cancelled</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Records</InputLabel>
                  <Select
                    value={recordsPerPage}
                    label="Records"
                    onChange={(e) => setRecordsPerPage(e.target.value)}
                  >
                    <MenuItem value={10}>10</MenuItem>
                    <MenuItem value={25}>25</MenuItem>
                    <MenuItem value={50}>50</MenuItem>
                    <MenuItem value={100}>100</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <FeatureFlag flag="ADVANCED_REPORTING">
                    <Button
                      variant="outlined"
                      startIcon={<DownloadIcon />}
                      onClick={() => console.log('Export bills')}
                    >
                      EXPORT
                    </Button>
                  </FeatureFlag>
                  <Button
                    variant="outlined"
                    startIcon={<FilterIcon />}
                    onClick={() => console.log('Advanced filters')}
                  >
                    FILTERS
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Bills Table */}
        <Card>
          <CardContent sx={{ p: 0 }}>
            <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
              <Typography variant="h6">
                SHOWING 1 TO {Math.min(recordsPerPage, filteredBills.length)} OF {filteredBills.length} ENTRIES
              </Typography>
            </Box>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'grey.50' }}>
                    <TableCell sx={{ fontWeight: 'bold' }}>DATE</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>BILL NUMBER</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>UHID</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>PATIENT NAME</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} align="right">AMOUNT</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>STATUS</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>PAYMENT</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>DOCTOR</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} align="center">ACTIONS</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedBills.map((bill) => (
                    <TableRow
                      key={bill.id}
                      hover
                      sx={{
                        '&:hover': {
                          backgroundColor: 'action.hover',
                          cursor: 'pointer'
                        }
                      }}
                    >
                      <TableCell>{bill.date}</TableCell>
                      <TableCell>
                        <Typography sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                          {bill.billNumber}
                        </Typography>
                      </TableCell>
                      <TableCell>{bill.uhid}</TableCell>
                      <TableCell>
                        <Typography sx={{ fontWeight: 'bold' }}>
                          {bill.patientName}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography sx={{ fontWeight: 'bold' }}>
                          ₹{bill.amount.toLocaleString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={bill.status}
                          color={getStatusColor(bill.status)}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{bill.paymentMethod}</TableCell>
                      <TableCell>{bill.doctorName}</TableCell>
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          onClick={(e) => handleMenuOpen(e, bill)}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {paginatedBills.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                        <Typography color="text.secondary">
                          No bills found matching your criteria.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination */}
            {totalPages > 1 && (
              <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
                <Pagination
                  count={totalPages}
                  page={currentPage}
                  onChange={(event, page) => setCurrentPage(page)}
                  color="primary"
                  showFirstButton
                  showLastButton
                />
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Action Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={() => handleAction('view', selectedBill)}>
            <ListItemIcon>
              <ViewIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>View Bill</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => handleAction('edit', selectedBill)}>
            <ListItemIcon>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Edit Bill</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => handleAction('print', selectedBill)}>
            <ListItemIcon>
              <PrintIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Print Bill</ListItemText>
          </MenuItem>
          <FeatureFlag flag="PAYMENT_PROCESSING">
            <MenuItem onClick={() => handleAction('payment', selectedBill)}>
              <ListItemIcon>
                <PaymentIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Process Payment</ListItemText>
            </MenuItem>
          </FeatureFlag>
          <FeatureFlag flag="BILL_MANAGEMENT">
            <MenuItem
              onClick={() => handleAction('delete', selectedBill)}
              sx={{ color: 'error.main' }}
            >
              <ListItemIcon>
                <DeleteIcon fontSize="small" color="error" />
              </ListItemIcon>
              <ListItemText>Delete Bill</ListItemText>
            </MenuItem>
          </FeatureFlag>
        </Menu>

        {/* Summary Cards */}
        <FeatureFlag flag="DASHBOARD_ANALYTICS_WIDGET">
          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Today's Bills
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                    12
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Total Amount
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                    ₹45,250
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Pending Bills
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                    3
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Collection Rate
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'info.main' }}>
                    78%
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </FeatureFlag>
      </Box>
    </MainLayout>
  );
};

export default OPDBillsListPage;