/**
 * IPD Return Management Page
 * Enterprise-grade return processing for IPD medications, services, and items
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
  AccordionDetails,
  Checkbox,
  FormControlLabel,
  InputAdornment
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Print as PrintIcon,
  Download as DownloadIcon,
  Undo as ReturnIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  ExpandMore as ExpandMoreIcon,
  LocalPharmacy as PharmacyIcon,
  MedicalServices as ServiceIcon,
  Inventory as InventoryIcon,
  Warning as WarningIcon,
  Info as InfoIcon
} from '@mui/icons-material';
// import { DatePicker } from '@mui/x-date-pickers/DatePicker';
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
// import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { MainLayout } from '../../components/layout';

const IPDReturnPage = () => {
  // State Management
  const [activeTab, setActiveTab] = useState(0);
  const [returns, setReturns] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [returnableItems, setReturnableItems] = useState([]);
  const [openReturnDialog, setOpenReturnDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [returnStep, setReturnStep] = useState(0);
  const [filters, setFilters] = useState({
    uhid: '',
    patientName: '',
    dateFrom: null,
    dateTo: null,
    returnType: '',
    status: ''
  });

  // Return Form State
  const [returnForm, setReturnForm] = useState({
    patientInfo: null,
    returnType: 'medicine',
    returnItems: [],
    returnReason: '',
    authorizedBy: '',
    returnedBy: 'IPD Staff',
    totalReturnAmount: 0,
    refundMethod: 'cash',
    refundToAccount: '',
    remarks: ''
  });

  const returnSteps = ['Select Patient', 'Choose Items', 'Return Details', 'Confirmation'];

  // Mock Data
  useEffect(() => {
    loadMockData();
  }, []);

  const loadMockData = () => {
    // Mock returns data
    const mockReturns = [
      {
        id: 'RET001',
        returnNumber: 'IPD/RET/2024/001',
        patientInfo: {
          uhid: 'PAT001',
          name: 'Rajesh Kumar',
          age: 45,
          gender: 'Male',
          roomNumber: 'ICU-101',
          admissionDate: '2024-01-15'
        },
        returnType: 'medicine',
        returnItems: [
          {
            itemId: 'MED001',
            itemName: 'Paracetamol 500mg',
            chargedQty: 30,
            returnedQty: 10,
            unitPrice: 15,
            returnAmount: 150,
            reason: 'Excess medication after discharge'
          },
          {
            itemId: 'MED002',
            itemName: 'Amoxicillin 250mg',
            chargedQty: 21,
            returnedQty: 7,
            unitPrice: 25,
            returnAmount: 175,
            reason: 'Changed prescription'
          }
        ],
        totalReturnAmount: 325,
        returnReason: 'Patient discharge with unused medications',
        authorizedBy: 'Dr. Smith',
        returnedBy: 'Nurse Mary',
        status: 'approved',
        createdAt: '2024-01-18 10:30:00',
        approvedAt: '2024-01-18 11:15:00',
        refundMethod: 'cash'
      },
      {
        id: 'RET002',
        returnNumber: 'IPD/RET/2024/002',
        patientInfo: {
          uhid: 'PAT002',
          name: 'Priya Sharma',
          age: 32,
          gender: 'Female',
          roomNumber: 'GEN-205',
          admissionDate: '2024-01-14'
        },
        returnType: 'service',
        returnItems: [
          {
            itemId: 'SRV001',
            itemName: 'Blood Test - Complete Blood Count',
            chargedQty: 1,
            returnedQty: 1,
            unitPrice: 800,
            returnAmount: 800,
            reason: 'Test cancelled by doctor'
          }
        ],
        totalReturnAmount: 800,
        returnReason: 'Service cancelled before execution',
        authorizedBy: 'Dr. Patel',
        returnedBy: 'Lab Technician',
        status: 'pending',
        createdAt: '2024-01-17 14:20:00'
      }
    ];

    // Mock returnable items for current patient
    const mockReturnableItems = [
      {
        type: 'medicine',
        items: [
          {
            itemId: 'MED001',
            itemName: 'Paracetamol 500mg',
            chargedQty: 30,
            consumedQty: 20,
            returnableQty: 10,
            unitPrice: 15,
            chargedDate: '2024-01-15',
            expiryDate: '2025-06-30',
            batchNumber: 'P123456'
          },
          {
            itemId: 'MED002',
            itemName: 'Amoxicillin 250mg',
            chargedQty: 21,
            consumedQty: 14,
            returnableQty: 7,
            unitPrice: 25,
            chargedDate: '2024-01-16',
            expiryDate: '2025-12-31',
            batchNumber: 'A789012'
          }
        ]
      },
      {
        type: 'service',
        items: [
          {
            itemId: 'SRV001',
            itemName: 'MRI Scan - Brain',
            chargedQty: 1,
            consumedQty: 0,
            returnableQty: 1,
            unitPrice: 8500,
            chargedDate: '2024-01-17',
            scheduledDate: '2024-01-20',
            department: 'Radiology'
          }
        ]
      },
      {
        type: 'consumable',
        items: [
          {
            itemId: 'CON001',
            itemName: 'Disposable Syringe 5ml',
            chargedQty: 10,
            consumedQty: 6,
            returnableQty: 4,
            unitPrice: 12,
            chargedDate: '2024-01-15'
          }
        ]
      }
    ];

    setReturns(mockReturns);
    setReturnableItems(mockReturnableItems);
  };

  // Tab Content Components
  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  // Create Return Tab
  const CreateReturnTab = () => (
    <Box>
      <Paper sx={{ mb: 3 }}>
        <Stepper activeStep={returnStep} sx={{ p: 3 }}>
          {returnSteps.map((label, index) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      {/* Step Content */}
      {returnStep === 0 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <SearchIcon sx={{ mr: 1, color: 'primary.main' }} />
            Select Patient for Return
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Search by UHID or Name"
                variant="outlined"
                InputProps={{
                  endAdornment: (
                    <IconButton>
                      <SearchIcon />
                    </IconButton>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Room Number"
                variant="outlined"
              />
            </Grid>
          </Grid>

          {/* Mock Selected Patient */}
          <Card sx={{ mt: 3, border: '2px solid', borderColor: 'primary.main' }}>
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" color="primary">Amit Patel</Typography>
                  <Typography variant="body2"><strong>UHID:</strong> PAT003</Typography>
                  <Typography variant="body2"><strong>Age/Gender:</strong> 58Y Male</Typography>
                  <Typography variant="body2"><strong>Room:</strong> CCU-102</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2"><strong>Admission Date:</strong> 17-01-2024</Typography>
                  <Typography variant="body2"><strong>Department:</strong> Cardiology</Typography>
                  <Typography variant="body2"><strong>Attending Doctor:</strong> Dr. Verma</Typography>
                  <Typography variant="body2"><strong>Status:</strong> <Chip label="Active" color="success" size="small" /></Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Box sx={{ mt: 3 }}>
            <Button variant="contained" onClick={() => setReturnStep(1)}>
              Next: Choose Items
            </Button>
          </Box>
        </Paper>
      )}

      {returnStep === 1 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <InventoryIcon sx={{ mr: 1, color: 'primary.main' }} />
            Select Items to Return
          </Typography>

          <FormControl sx={{ mb: 3, minWidth: 200 }}>
            <InputLabel>Return Type</InputLabel>
            <Select
              value={returnForm.returnType}
              onChange={(e) => setReturnForm({ ...returnForm, returnType: e.target.value })}
              label="Return Type"
            >
              <MenuItem value="medicine">Medicines</MenuItem>
              <MenuItem value="service">Services</MenuItem>
              <MenuItem value="consumable">Consumables</MenuItem>
              <MenuItem value="equipment">Equipment</MenuItem>
            </Select>
          </FormControl>

          {/* Returnable Items */}
          {returnableItems
            .filter(category => category.type === returnForm.returnType)
            .map(category => (
              <Box key={category.type}>
                {category.items.map((item) => (
                  <Card key={item.itemId} sx={{ mb: 2, border: '1px solid #e0e0e0' }}>
                    <CardContent>
                      <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} md={1}>
                          <Checkbox />
                        </Grid>
                        <Grid item xs={12} md={4}>
                          <Typography variant="body1" fontWeight="bold">
                            {item.itemName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ID: {item.itemId}
                          </Typography>
                          {item.batchNumber && (
                            <Typography variant="caption" display="block">
                              Batch: {item.batchNumber}
                            </Typography>
                          )}
                        </Grid>
                        <Grid item xs={12} md={2}>
                          <Typography variant="body2">
                            <strong>Charged:</strong> {item.chargedQty}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Consumed:</strong> {item.consumedQty}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} md={2}>
                          <Typography variant="body2" color="success.main">
                            <strong>Returnable:</strong> {item.returnableQty}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Unit Price:</strong> ₹{item.unitPrice}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} md={2}>
                          <TextField
                            label="Return Qty"
                            type="number"
                            size="small"
                            inputProps={{ max: item.returnableQty, min: 0 }}
                            defaultValue={0}
                          />
                        </Grid>
                        <Grid item xs={12} md={1}>
                          <Typography variant="body2" fontWeight="bold" color="primary">
                            ₹{(item.unitPrice * item.returnableQty).toLocaleString()}
                          </Typography>
                        </Grid>
                      </Grid>

                      {returnForm.returnType === 'medicine' && item.expiryDate && (
                        <Alert severity="info" sx={{ mt: 2 }}>
                          <Typography variant="caption">
                            Expiry Date: {item.expiryDate} |
                            Charged Date: {item.chargedDate}
                          </Typography>
                        </Alert>
                      )}

                      {returnForm.returnType === 'service' && item.scheduledDate && (
                        <Alert severity="warning" sx={{ mt: 2 }}>
                          <Typography variant="caption">
                            Scheduled Date: {item.scheduledDate} |
                            Department: {item.department}
                          </Typography>
                        </Alert>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </Box>
            ))}

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button variant="outlined" onClick={() => setReturnStep(0)}>
              Back
            </Button>
            <Button variant="contained" onClick={() => setReturnStep(2)}>
              Next: Return Details
            </Button>
          </Box>
        </Paper>
      )}

      {returnStep === 2 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <EditIcon sx={{ mr: 1, color: 'primary.main' }} />
            Return Details
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Return Reason"
                multiline
                rows={3}
                value={returnForm.returnReason}
                onChange={(e) => setReturnForm({ ...returnForm, returnReason: e.target.value })}
                placeholder="Provide detailed reason for return..."
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Additional Remarks"
                multiline
                rows={3}
                value={returnForm.remarks}
                onChange={(e) => setReturnForm({ ...returnForm, remarks: e.target.value })}
                placeholder="Any additional notes..."
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Authorized By"
                value={returnForm.authorizedBy}
                onChange={(e) => setReturnForm({ ...returnForm, authorizedBy: e.target.value })}
                placeholder="Doctor/Staff name"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Returned By"
                value={returnForm.returnedBy}
                onChange={(e) => setReturnForm({ ...returnForm, returnedBy: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Refund Method</InputLabel>
                <Select
                  value={returnForm.refundMethod}
                  onChange={(e) => setReturnForm({ ...returnForm, refundMethod: e.target.value })}
                  label="Refund Method"
                >
                  <MenuItem value="cash">Cash Refund</MenuItem>
                  <MenuItem value="adjustment">Bill Adjustment</MenuItem>
                  <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
                  <MenuItem value="credit_note">Credit Note</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {returnForm.refundMethod === 'bank_transfer' && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Refund to Account Number"
                  value={returnForm.refundToAccount}
                  onChange={(e) => setReturnForm({ ...returnForm, refundToAccount: e.target.value })}
                  placeholder="Account number for refund"
                />
              </Grid>
            )}

            {/* Return Summary */}
            <Grid item xs={12}>
              <Card variant="outlined" sx={{ backgroundColor: 'primary.50' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Return Summary
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2">
                        <strong>Total Items:</strong> 3 items
                      </Typography>
                      <Typography variant="body2">
                        <strong>Return Type:</strong> {returnForm.returnType}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="h6" color="primary">
                        <strong>Total Return Amount: ₹1,250</strong>
                      </Typography>
                      <Typography variant="body2" color="success.main">
                        Refund Method: {returnForm.refundMethod}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button variant="outlined" onClick={() => setReturnStep(1)}>
              Back
            </Button>
            <Button variant="contained" onClick={() => setReturnStep(3)}>
              Next: Confirmation
            </Button>
          </Box>
        </Paper>
      )}

      {returnStep === 3 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <CheckCircle sx={{ mr: 1, color: 'success.main' }} />
            Confirm Return
          </Typography>

          <Alert severity="info" sx={{ mb: 3 }}>
            Please review all details before confirming the return. This action cannot be undone.
          </Alert>

          {/* Final Summary */}
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Patient Details
                  </Typography>
                  <Typography variant="body2"><strong>Name:</strong> Amit Patel</Typography>
                  <Typography variant="body2"><strong>UHID:</strong> PAT003</Typography>
                  <Typography variant="body2"><strong>Room:</strong> CCU-102</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Return Summary
                  </Typography>
                  <Typography variant="body2"><strong>Items:</strong> 3 items</Typography>
                  <Typography variant="body2"><strong>Amount:</strong> ₹1,250</Typography>
                  <Typography variant="body2"><strong>Refund:</strong> {returnForm.refundMethod}</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button variant="outlined" onClick={() => setReturnStep(2)}>
              Back
            </Button>
            <Button variant="contained" color="success" onClick={handleCreateReturn}>
              Confirm Return
            </Button>
          </Box>
        </Paper>
      )}
    </Box>
  );

  // Returns History Tab
  const ReturnsHistoryTab = () => (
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
            <FormControl fullWidth size="small">
              <InputLabel>Return Type</InputLabel>
              <Select
                value={filters.returnType}
                onChange={(e) => setFilters({ ...filters, returnType: e.target.value })}
                label="Return Type"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="medicine">Medicines</MenuItem>
                <MenuItem value="service">Services</MenuItem>
                <MenuItem value="consumable">Consumables</MenuItem>
                <MenuItem value="equipment">Equipment</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                label="Status"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="approved">Approved</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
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

      {/* Returns Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: 'primary.50' }}>
              <TableCell><strong>Return No.</strong></TableCell>
              <TableCell><strong>Patient Details</strong></TableCell>
              <TableCell><strong>Return Type</strong></TableCell>
              <TableCell><strong>Items Count</strong></TableCell>
              <TableCell><strong>Return Amount</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Created Date</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {returns.map((returnItem) => (
              <TableRow key={returnItem.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight="bold" color="primary">
                    {returnItem.returnNumber}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {returnItem.id}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      {returnItem.patientInfo.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      UHID: {returnItem.patientInfo.uhid} | Room: {returnItem.patientInfo.roomNumber}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    icon={getReturnTypeIcon(returnItem.returnType)}
                    label={getReturnTypeLabel(returnItem.returnType)}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="bold">
                    {returnItem.returnItems.length} items
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="bold" color="error.main">
                    ₹{returnItem.totalReturnAmount.toLocaleString()}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={returnItem.status}
                    color={getStatusColor(returnItem.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {new Date(returnItem.createdAt).toLocaleDateString()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(returnItem.createdAt).toLocaleTimeString()}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Tooltip title="View Details">
                      <IconButton size="small" onClick={() => handleViewReturn(returnItem)}>
                        <ViewIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {returnItem.status === 'pending' && (
                      <>
                        <Tooltip title="Approve">
                          <IconButton size="small" color="success">
                            <ApproveIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Reject">
                          <IconButton size="small" color="error">
                            <RejectIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                    <Tooltip title="Print">
                      <IconButton size="small" color="primary">
                        <PrintIcon fontSize="small" />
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

  // View Return Dialog
  const ViewReturnDialog = () => (
    <Dialog open={openViewDialog} onClose={() => setOpenViewDialog(false)} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <ViewIcon sx={{ mr: 1, color: 'primary.main' }} />
            Return Details - {selectedReturn?.returnNumber}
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
        {selectedReturn && (
          <Grid container spacing={3}>
            {/* Patient Information */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Patient Information
                  </Typography>
                  <Typography variant="body2"><strong>Name:</strong> {selectedReturn.patientInfo.name}</Typography>
                  <Typography variant="body2"><strong>UHID:</strong> {selectedReturn.patientInfo.uhid}</Typography>
                  <Typography variant="body2"><strong>Age/Gender:</strong> {selectedReturn.patientInfo.age}Y {selectedReturn.patientInfo.gender}</Typography>
                  <Typography variant="body2"><strong>Room:</strong> {selectedReturn.patientInfo.roomNumber}</Typography>
                  <Typography variant="body2"><strong>Admission:</strong> {selectedReturn.patientInfo.admissionDate}</Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Return Information */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Return Information
                  </Typography>
                  <Typography variant="body2"><strong>Return Type:</strong> {getReturnTypeLabel(selectedReturn.returnType)}</Typography>
                  <Typography variant="body2"><strong>Reason:</strong> {selectedReturn.returnReason}</Typography>
                  <Typography variant="body2"><strong>Authorized By:</strong> {selectedReturn.authorizedBy}</Typography>
                  <Typography variant="body2"><strong>Returned By:</strong> {selectedReturn.returnedBy}</Typography>
                  <Typography variant="body2"><strong>Status:</strong>
                    <Chip label={selectedReturn.status} color={getStatusColor(selectedReturn.status)} size="small" sx={{ ml: 1 }} />
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Return Items */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom color="primary">
                Returned Items
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: 'grey.50' }}>
                      <TableCell><strong>Item Name</strong></TableCell>
                      <TableCell><strong>Charged Qty</strong></TableCell>
                      <TableCell><strong>Returned Qty</strong></TableCell>
                      <TableCell><strong>Unit Price</strong></TableCell>
                      <TableCell><strong>Return Amount</strong></TableCell>
                      <TableCell><strong>Reason</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedReturn.returnItems.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Typography variant="body2" fontWeight="bold">
                            {item.itemName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ID: {item.itemId}
                          </Typography>
                        </TableCell>
                        <TableCell>{item.chargedQty}</TableCell>
                        <TableCell>{item.returnedQty}</TableCell>
                        <TableCell>₹{item.unitPrice}</TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight="bold" color="error.main">
                            ₹{item.returnAmount}
                          </Typography>
                        </TableCell>
                        <TableCell>{item.reason}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow sx={{ backgroundColor: 'error.50' }}>
                      <TableCell colSpan={4}>
                        <Typography variant="body1" fontWeight="bold">
                          Total Return Amount
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="h6" fontWeight="bold" color="error.main">
                          ₹{selectedReturn.totalReturnAmount}
                        </Typography>
                      </TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          </Grid>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpenViewDialog(false)}>Close</Button>
      </DialogActions>
    </Dialog>
  );

  // Helper Functions
  const getReturnTypeIcon = (type) => {
    switch (type) {
      case 'medicine': return <PharmacyIcon fontSize="small" />;
      case 'service': return <ServiceIcon fontSize="small" />;
      case 'consumable': return <InventoryIcon fontSize="small" />;
      default: return <InventoryIcon fontSize="small" />;
    }
  };

  const getReturnTypeLabel = (type) => {
    switch (type) {
      case 'medicine': return 'Medicines';
      case 'service': return 'Services';
      case 'consumable': return 'Consumables';
      case 'equipment': return 'Equipment';
      default: return type;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'error';
      default: return 'default';
    }
  };

  const handleCreateReturn = () => {
    // Create return logic
    setReturnStep(0);
    setOpenReturnDialog(false);
  };

  const handleViewReturn = (returnItem) => {
    setSelectedReturn(returnItem);
    setOpenViewDialog(true);
  };

  return (
    <MainLayout>
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <ReturnIcon sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
          IPD Return Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Process returns for IPD medications, services, and items with complete audit trail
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
          <Tab label="Create Return" icon={<AddIcon />} />
          <Tab label="Returns History" icon={<ReturnIcon />} />
        </Tabs>
      </Paper>

      {/* Tab Panels */}
      <TabPanel value={activeTab} index={0}>
        <CreateReturnTab />
      </TabPanel>
      <TabPanel value={activeTab} index={1}>
        <ReturnsHistoryTab />
      </TabPanel>

      {/* Dialogs */}
      <ViewReturnDialog />
    </Box>    </MainLayout>

  );
};

export default IPDReturnPage;