/**
 * IPD TPA (Third Party Administrator) Management Page
 * Enterprise-grade insurance claim and cashless treatment management for IPD patients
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
  LinearProgress,
  FormControlLabel,
  Switch,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar
} from '@mui/material';
import {
  AccountBalance as TPAIcon,
  Search as SearchIcon,
  Print as PrintIcon,
  Download as DownloadIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  ExpandMore as ExpandMoreIcon,
  Assignment as ClaimIcon,
  AttachMoney as CashlessIcon,
  Description as DocumentIcon,
  Schedule as PendingIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  CloudUpload as UploadIcon,
  Send as SubmitIcon,
  AccessTime as TimeIcon,
  VerifiedUser as VerifiedIcon
} from '@mui/icons-material';
// import { DatePicker } from '@mui/x-date-pickers/DatePicker';
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
// import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { MainLayout } from '../../components/layout';

const TPAPage = () => {
  // State Management
  const [activeTab, setActiveTab] = useState(0);
  const [tpaClaims, setTpaClaims] = useState([]);
  const [tpaCompanies, setTpaCompanies] = useState([]);
  const [cashlessRequests, setCashlessRequests] = useState([]);
  const [openClaimDialog, setOpenClaimDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [openCashlessDialog, setOpenCashlessDialog] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [claimStep, setClaimStep] = useState(0);
  const [filters, setFilters] = useState({
    uhid: '',
    patientName: '',
    dateFrom: null,
    dateTo: null,
    claimStatus: '',
    tpaCompany: '',
    claimType: ''
  });

  // Claim Form State
  const [claimForm, setClaimForm] = useState({
    patientInfo: null,
    tpaCompany: '',
    policyNumber: '',
    membershipId: '',
    claimType: 'cashless', // cashless, reimbursement
    sumInsured: 0,
    availableLimit: 0,
    claimAmount: 0,
    treatmentDetails: {
      primaryDiagnosis: '',
      secondaryDiagnosis: '',
      treatmentPlan: '',
      estimatedCost: 0,
      estimatedDuration: '',
      doctorRecommendation: ''
    },
    documents: [],
    preAuthRequired: true,
    urgency: 'routine',
    contactPerson: '',
    remarks: ''
  });

  const claimSteps = ['Patient Details', 'TPA Information', 'Treatment Details', 'Documents', 'Submit'];

  // Mock Data
  useEffect(() => {
    loadMockData();
  }, []);

  const loadMockData = () => {
    // Mock TPA companies
    const mockTPACompanies = [
      {
        id: 'TPA001',
        name: 'Star Health TPA',
        code: 'STAR',
        contactNumber: '1800-266-4141',
        email: 'claims@starhealth.in',
        website: 'www.starhealth.in',
        networkHospital: true,
        cashlessLimit: 500000,
        turnaroundTime: '2-4 hours',
        supportedServices: ['IPD', 'OPD', 'Emergency'],
        claimsEmail: 'ipdclaims@starhealth.in'
      },
      {
        id: 'TPA002',
        name: 'ICICI Lombard TPA',
        code: 'ICICI',
        contactNumber: '1800-266-7766',
        email: 'claims@icicilombard.com',
        website: 'www.icicilombard.com',
        networkHospital: true,
        cashlessLimit: 1000000,
        turnaroundTime: '1-3 hours',
        supportedServices: ['IPD', 'Emergency', 'Critical Care'],
        claimsEmail: 'corporateclaims@icicilombard.com'
      },
      {
        id: 'TPA003',
        name: 'HDFC ERGO TPA',
        code: 'HDFC',
        contactNumber: '1800-266-9696',
        email: 'claims@hdfcergo.com',
        website: 'www.hdfcergo.com',
        networkHospital: false,
        cashlessLimit: 300000,
        turnaroundTime: '4-6 hours',
        supportedServices: ['IPD', 'OPD'],
        claimsEmail: 'mediclaim@hdfcergo.com'
      }
    ];

    // Mock TPA claims
    const mockClaims = [
      {
        id: 'CLM001',
        claimNumber: 'CLM/2024/001',
        tpaClaimNumber: 'STAR/2024/IPD/12345',
        patientInfo: {
          uhid: 'PAT001',
          name: 'Rajesh Kumar',
          age: 45,
          gender: 'Male',
          policyNumber: 'STAR/POL/2024/001',
          membershipId: 'MEM001234'
        },
        tpaCompany: 'Star Health TPA',
        claimType: 'cashless',
        claimAmount: 125000,
        approvedAmount: 120000,
        deductibleAmount: 5000,
        sumInsured: 500000,
        treatmentDetails: {
          primaryDiagnosis: 'Acute Myocardial Infarction',
          secondaryDiagnosis: 'Hypertension',
          treatmentPlan: 'Angioplasty with stent placement',
          admissionDate: '2024-01-15',
          dischargeDate: '2024-01-20',
          lengthOfStay: 5
        },
        status: 'approved',
        preAuthNumber: 'PA/STAR/2024/001',
        preAuthAmount: 150000,
        submittedAt: '2024-01-14 10:00:00',
        approvedAt: '2024-01-14 14:30:00',
        claimedBy: 'Dr. Smith',
        processedBy: 'TPA Officer - Rahul Sharma',
        documents: [
          { type: 'Discharge Summary', status: 'uploaded', url: '/docs/discharge_001.pdf' },
          { type: 'Medical Bills', status: 'uploaded', url: '/docs/bills_001.pdf' },
          { type: 'Investigation Reports', status: 'uploaded', url: '/docs/reports_001.pdf' }
        ]
      },
      {
        id: 'CLM002',
        claimNumber: 'CLM/2024/002',
        tpaClaimNumber: 'ICICI/2024/IPD/67890',
        patientInfo: {
          uhid: 'PAT002',
          name: 'Priya Sharma',
          age: 32,
          gender: 'Female',
          policyNumber: 'ICICI/POL/2024/002',
          membershipId: 'MEM005678'
        },
        tpaCompany: 'ICICI Lombard TPA',
        claimType: 'reimbursement',
        claimAmount: 85000,
        approvedAmount: 0,
        sumInsured: 300000,
        treatmentDetails: {
          primaryDiagnosis: 'Appendicitis',
          treatmentPlan: 'Laparoscopic Appendectomy',
          admissionDate: '2024-01-16',
          estimatedDischarge: '2024-01-18'
        },
        status: 'pending',
        preAuthNumber: 'PA/ICICI/2024/002',
        submittedAt: '2024-01-16 09:00:00',
        claimedBy: 'Dr. Patel',
        documents: [
          { type: 'Pre-Auth Form', status: 'uploaded', url: '/docs/preauth_002.pdf' },
          { type: 'Medical History', status: 'pending', url: null }
        ]
      }
    ];

    // Mock cashless requests
    const mockCashlessRequests = [
      {
        id: 'CASH001',
        requestNumber: 'CASH/2024/001',
        patientInfo: {
          uhid: 'PAT003',
          name: 'Amit Patel',
          age: 58,
          gender: 'Male',
          policyNumber: 'STAR/POL/2024/003',
          membershipId: 'MEM009876'
        },
        tpaCompany: 'Star Health TPA',
        requestedAmount: 200000,
        approvedAmount: 180000,
        emergencyTreatment: true,
        status: 'approved',
        requestedAt: '2024-01-17 15:30:00',
        approvedAt: '2024-01-17 16:45:00',
        validUntil: '2024-01-20 23:59:59'
      }
    ];

    setTpaClaims(mockClaims);
    setTpaCompanies(mockTPACompanies);
    setCashlessRequests(mockCashlessRequests);
  };

  // Tab Content Components
  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  // Claims Management Tab
  const ClaimsManagementTab = () => (
    <Box>
      {/* Quick Actions */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={3}>
            <Button
              variant="contained"
              startIcon={<ClaimIcon />}
              fullWidth
              onClick={() => setOpenClaimDialog(true)}
            >
              New Claim
            </Button>
          </Grid>
          <Grid item xs={12} md={3}>
            <Button
              variant="outlined"
              startIcon={<CashlessIcon />}
              fullWidth
              onClick={() => setOpenCashlessDialog(true)}
            >
              Cashless Request
            </Button>
          </Grid>
          <Grid item xs={12} md={3}>
            <Button
              variant="outlined"
              startIcon={<UploadIcon />}
              fullWidth
            >
              Bulk Upload
            </Button>
          </Grid>
          <Grid item xs={12} md={3}>
            <Button
              variant="outlined"
              startIcon={<PrintIcon />}
              fullWidth
            >
              Print Reports
            </Button>
          </Grid>
        </Grid>
      </Paper>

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
            <FormControl fullWidth size="small">
              <InputLabel>TPA Company</InputLabel>
              <Select
                value={filters.tpaCompany}
                onChange={(e) => setFilters({ ...filters, tpaCompany: e.target.value })}
                label="TPA Company"
              >
                <MenuItem value="">All</MenuItem>
                {tpaCompanies.map(tpa => (
                  <MenuItem key={tpa.id} value={tpa.name}>{tpa.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Claim Status</InputLabel>
              <Select
                value={filters.claimStatus}
                onChange={(e) => setFilters({ ...filters, claimStatus: e.target.value })}
                label="Claim Status"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="approved">Approved</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
                <MenuItem value="under_review">Under Review</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Claim Type</InputLabel>
              <Select
                value={filters.claimType}
                onChange={(e) => setFilters({ ...filters, claimType: e.target.value })}
                label="Claim Type"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="cashless">Cashless</MenuItem>
                <MenuItem value="reimbursement">Reimbursement</MenuItem>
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

      {/* Claims Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: 'primary.50' }}>
              <TableCell><strong>Claim Details</strong></TableCell>
              <TableCell><strong>Patient Info</strong></TableCell>
              <TableCell><strong>TPA Company</strong></TableCell>
              <TableCell><strong>Treatment</strong></TableCell>
              <TableCell><strong>Claim Amount</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Date</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tpaClaims.map((claim) => (
              <TableRow key={claim.id} hover>
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="bold" color="primary">
                      {claim.claimNumber}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      TPA: {claim.tpaClaimNumber}
                    </Typography>
                    <br />
                    <Chip
                      label={claim.claimType}
                      size="small"
                      color={claim.claimType === 'cashless' ? 'success' : 'info'}
                    />
                  </Box>
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      {claim.patientInfo.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      UHID: {claim.patientInfo.uhid}
                    </Typography>
                    <br />
                    <Typography variant="caption" color="text.secondary">
                      Policy: {claim.patientInfo.policyNumber}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="bold">
                    {claim.tpaCompany}
                  </Typography>
                  {claim.preAuthNumber && (
                    <Typography variant="caption" color="success.main">
                      Pre-Auth: {claim.preAuthNumber}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="bold">
                    {claim.treatmentDetails.primaryDiagnosis}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {claim.treatmentDetails.treatmentPlan}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="bold">
                    ₹{claim.claimAmount.toLocaleString()}
                  </Typography>
                  {claim.approvedAmount > 0 && (
                    <Typography variant="caption" color="success.main">
                      Approved: ₹{claim.approvedAmount.toLocaleString()}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Chip
                    label={claim.status}
                    color={getStatusColor(claim.status)}
                    size="small"
                    icon={getStatusIcon(claim.status)}
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {new Date(claim.submittedAt).toLocaleDateString()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(claim.submittedAt).toLocaleTimeString()}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Tooltip title="View Details">
                      <IconButton size="small" onClick={() => handleViewClaim(claim)}>
                        <ViewIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Print Claim">
                      <IconButton size="small" color="primary">
                        <PrintIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {claim.status === 'pending' && (
                      <Tooltip title="Edit Claim">
                        <IconButton size="small">
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    <Tooltip title="Submit to TPA">
                      <IconButton size="small" color="success">
                        <SubmitIcon fontSize="small" />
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

  // TPA Companies Tab
  const TPACompaniesTab = () => (
    <Box>
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <TPAIcon sx={{ mr: 1, color: 'primary.main' }} />
        TPA Company Management
      </Typography>

      <Grid container spacing={3}>
        {tpaCompanies.map((tpa) => (
          <Grid item xs={12} md={6} lg={4} key={tpa.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                    <TPAIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h6" color="primary">
                      {tpa.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Code: {tpa.code}
                    </Typography>
                  </Box>
                </Box>

                <Grid container spacing={1} sx={{ mb: 2 }}>
                  <Grid item xs={12}>
                    <Typography variant="body2">
                      <strong>Contact:</strong> {tpa.contactNumber}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2">
                      <strong>Email:</strong> {tpa.email}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2">
                      <strong>Cashless Limit:</strong> ₹{tpa.cashlessLimit.toLocaleString()}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2">
                      <strong>Turnaround:</strong> {tpa.turnaroundTime}
                    </Typography>
                  </Grid>
                </Grid>

                <Box sx={{ mb: 2 }}>
                  <Chip
                    label={tpa.networkHospital ? "Network Hospital" : "Non-Network"}
                    color={tpa.networkHospital ? "success" : "warning"}
                    size="small"
                    icon={tpa.networkHospital ? <VerifiedIcon fontSize="small" /> : <WarningIcon fontSize="small" />}
                  />
                </Box>

                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button size="small" variant="outlined" fullWidth>
                    Contact
                  </Button>
                  <Button size="small" variant="contained" fullWidth>
                    New Claim
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  // Create Claim Dialog
  const CreateClaimDialog = () => (
    <Dialog open={openClaimDialog} onClose={() => setOpenClaimDialog(false)} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <ClaimIcon sx={{ mr: 1, color: 'primary.main' }} />
          Create TPA Claim
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        <Paper sx={{ mb: 3 }}>
          <Stepper activeStep={claimStep} sx={{ p: 3 }}>
            {claimSteps.map((label, index) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Paper>

        {claimStep === 0 && (
          <Box>
            <Typography variant="h6" gutterBottom color="primary">
              Patient Information
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Search by UHID or Name"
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
                  label="Admission Number"
                />
              </Grid>
            </Grid>

            {/* Mock Selected Patient */}
            <Card sx={{ mt: 3, border: '2px solid', borderColor: 'primary.main' }}>
              <CardContent>
                <Typography variant="h6" color="primary">Amit Patel</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>UHID:</strong> PAT003</Typography>
                    <Typography variant="body2"><strong>Age/Gender:</strong> 58Y Male</Typography>
                    <Typography variant="body2"><strong>Room:</strong> CCU-102</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2"><strong>Admission:</strong> 17-01-2024</Typography>
                    <Typography variant="body2"><strong>Department:</strong> Cardiology</Typography>
                    <Typography variant="body2"><strong>Doctor:</strong> Dr. Verma</Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Box>
        )}

        {claimStep === 1 && (
          <Box>
            <Typography variant="h6" gutterBottom color="primary">
              TPA & Insurance Information
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>TPA Company</InputLabel>
                  <Select
                    value={claimForm.tpaCompany}
                    onChange={(e) => setClaimForm({ ...claimForm, tpaCompany: e.target.value })}
                    label="TPA Company"
                  >
                    {tpaCompanies.map(tpa => (
                      <MenuItem key={tpa.id} value={tpa.name}>{tpa.name}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Policy Number"
                  value={claimForm.policyNumber}
                  onChange={(e) => setClaimForm({ ...claimForm, policyNumber: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Membership ID"
                  value={claimForm.membershipId}
                  onChange={(e) => setClaimForm({ ...claimForm, membershipId: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Claim Type</InputLabel>
                  <Select
                    value={claimForm.claimType}
                    onChange={(e) => setClaimForm({ ...claimForm, claimType: e.target.value })}
                    label="Claim Type"
                  >
                    <MenuItem value="cashless">Cashless Treatment</MenuItem>
                    <MenuItem value="reimbursement">Reimbursement</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Sum Insured"
                  type="number"
                  value={claimForm.sumInsured}
                  onChange={(e) => setClaimForm({ ...claimForm, sumInsured: parseInt(e.target.value) })}
                  InputProps={{ startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography> }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Available Limit"
                  type="number"
                  value={claimForm.availableLimit}
                  onChange={(e) => setClaimForm({ ...claimForm, availableLimit: parseInt(e.target.value) })}
                  InputProps={{ startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography> }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Claim Amount"
                  type="number"
                  value={claimForm.claimAmount}
                  onChange={(e) => setClaimForm({ ...claimForm, claimAmount: parseInt(e.target.value) })}
                  InputProps={{ startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography> }}
                />
              </Grid>
            </Grid>
          </Box>
        )}

        {claimStep === 2 && (
          <Box>
            <Typography variant="h6" gutterBottom color="primary">
              Treatment Details
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Primary Diagnosis"
                  value={claimForm.treatmentDetails.primaryDiagnosis}
                  onChange={(e) => setClaimForm({
                    ...claimForm,
                    treatmentDetails: { ...claimForm.treatmentDetails, primaryDiagnosis: e.target.value }
                  })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Secondary Diagnosis"
                  value={claimForm.treatmentDetails.secondaryDiagnosis}
                  onChange={(e) => setClaimForm({
                    ...claimForm,
                    treatmentDetails: { ...claimForm.treatmentDetails, secondaryDiagnosis: e.target.value }
                  })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Treatment Plan"
                  multiline
                  rows={3}
                  value={claimForm.treatmentDetails.treatmentPlan}
                  onChange={(e) => setClaimForm({
                    ...claimForm,
                    treatmentDetails: { ...claimForm.treatmentDetails, treatmentPlan: e.target.value }
                  })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Estimated Cost"
                  type="number"
                  value={claimForm.treatmentDetails.estimatedCost}
                  onChange={(e) => setClaimForm({
                    ...claimForm,
                    treatmentDetails: { ...claimForm.treatmentDetails, estimatedCost: parseInt(e.target.value) }
                  })}
                  InputProps={{ startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography> }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Estimated Duration"
                  value={claimForm.treatmentDetails.estimatedDuration}
                  onChange={(e) => setClaimForm({
                    ...claimForm,
                    treatmentDetails: { ...claimForm.treatmentDetails, estimatedDuration: e.target.value }
                  })}
                  placeholder="e.g., 3-5 days"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Doctor's Recommendation"
                  multiline
                  rows={3}
                  value={claimForm.treatmentDetails.doctorRecommendation}
                  onChange={(e) => setClaimForm({
                    ...claimForm,
                    treatmentDetails: { ...claimForm.treatmentDetails, doctorRecommendation: e.target.value }
                  })}
                />
              </Grid>
            </Grid>
          </Box>
        )}

        {claimStep === 3 && (
          <Box>
            <Typography variant="h6" gutterBottom color="primary">
              Required Documents
            </Typography>
            <Alert severity="info" sx={{ mb: 3 }}>
              Please upload the following documents for claim processing:
            </Alert>

            <Grid container spacing={2}>
              {[
                'Pre-Authorization Form',
                'Medical Certificate',
                'Diagnostic Reports',
                'Treatment Plan',
                'Cost Estimate',
                'ID Proof',
                'Insurance Policy Copy'
              ].map((docType, index) => (
                <Grid item xs={12} md={6} key={index}>
                  <Card variant="outlined">
                    <CardContent sx={{ py: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <DocumentIcon sx={{ mr: 1, color: 'primary.main' }} />
                          <Typography variant="body2">{docType}</Typography>
                        </Box>
                        <Button size="small" startIcon={<UploadIcon />}>
                          Upload
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {claimStep === 4 && (
          <Box>
            <Typography variant="h6" gutterBottom color="primary">
              Review & Submit
            </Typography>
            <Alert severity="success" sx={{ mb: 3 }}>
              Please review all details before submitting the claim to TPA.
            </Alert>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom color="primary">
                      Patient Details
                    </Typography>
                    <Typography variant="body2"><strong>Name:</strong> Amit Patel</Typography>
                    <Typography variant="body2"><strong>UHID:</strong> PAT003</Typography>
                    <Typography variant="body2"><strong>Policy:</strong> {claimForm.policyNumber}</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom color="primary">
                      Claim Summary
                    </Typography>
                    <Typography variant="body2"><strong>TPA:</strong> {claimForm.tpaCompany}</Typography>
                    <Typography variant="body2"><strong>Type:</strong> {claimForm.claimType}</Typography>
                    <Typography variant="body2"><strong>Amount:</strong> ₹{claimForm.claimAmount.toLocaleString()}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpenClaimDialog(false)}>Cancel</Button>
        {claimStep > 0 && (
          <Button onClick={() => setClaimStep(claimStep - 1)}>Back</Button>
        )}
        {claimStep < claimSteps.length - 1 ? (
          <Button variant="contained" onClick={() => setClaimStep(claimStep + 1)}>
            Next
          </Button>
        ) : (
          <Button variant="contained" color="success" onClick={handleSubmitClaim}>
            Submit Claim
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );

  // View Claim Dialog
  const ViewClaimDialog = () => (
    <Dialog open={openViewDialog} onClose={() => setOpenViewDialog(false)} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <ViewIcon sx={{ mr: 1, color: 'primary.main' }} />
            Claim Details - {selectedClaim?.claimNumber}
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
        {selectedClaim && (
          <Grid container spacing={3}>
            {/* Claim Status */}
            <Grid item xs={12}>
              <Alert severity={selectedClaim.status === 'approved' ? 'success' : selectedClaim.status === 'rejected' ? 'error' : 'info'}>
                <Typography variant="h6">
                  Claim Status: {selectedClaim.status.toUpperCase()}
                </Typography>
                {selectedClaim.status === 'approved' && (
                  <Typography variant="body2">
                    Approved Amount: ₹{selectedClaim.approvedAmount.toLocaleString()}
                  </Typography>
                )}
              </Alert>
            </Grid>

            {/* Patient Information */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Patient Information
                  </Typography>
                  <Typography variant="body2"><strong>Name:</strong> {selectedClaim.patientInfo.name}</Typography>
                  <Typography variant="body2"><strong>UHID:</strong> {selectedClaim.patientInfo.uhid}</Typography>
                  <Typography variant="body2"><strong>Age/Gender:</strong> {selectedClaim.patientInfo.age}Y {selectedClaim.patientInfo.gender}</Typography>
                  <Typography variant="body2"><strong>Policy Number:</strong> {selectedClaim.patientInfo.policyNumber}</Typography>
                  <Typography variant="body2"><strong>Membership ID:</strong> {selectedClaim.patientInfo.membershipId}</Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* TPA Information */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    TPA Information
                  </Typography>
                  <Typography variant="body2"><strong>TPA Company:</strong> {selectedClaim.tpaCompany}</Typography>
                  <Typography variant="body2"><strong>TPA Claim No:</strong> {selectedClaim.tpaClaimNumber}</Typography>
                  <Typography variant="body2"><strong>Claim Type:</strong> {selectedClaim.claimType}</Typography>
                  <Typography variant="body2"><strong>Sum Insured:</strong> ₹{selectedClaim.sumInsured.toLocaleString()}</Typography>
                  {selectedClaim.preAuthNumber && (
                    <Typography variant="body2"><strong>Pre-Auth No:</strong> {selectedClaim.preAuthNumber}</Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Treatment Details */}
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Treatment Details
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2"><strong>Primary Diagnosis:</strong></Typography>
                      <Typography variant="body2">{selectedClaim.treatmentDetails.primaryDiagnosis}</Typography>
                    </Grid>
                    {selectedClaim.treatmentDetails.secondaryDiagnosis && (
                      <Grid item xs={12} md={6}>
                        <Typography variant="body2"><strong>Secondary Diagnosis:</strong></Typography>
                        <Typography variant="body2">{selectedClaim.treatmentDetails.secondaryDiagnosis}</Typography>
                      </Grid>
                    )}
                    <Grid item xs={12}>
                      <Typography variant="body2"><strong>Treatment Plan:</strong></Typography>
                      <Typography variant="body2">{selectedClaim.treatmentDetails.treatmentPlan}</Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2"><strong>Admission Date:</strong> {selectedClaim.treatmentDetails.admissionDate}</Typography>
                      {selectedClaim.treatmentDetails.dischargeDate && (
                        <Typography variant="body2"><strong>Discharge Date:</strong> {selectedClaim.treatmentDetails.dischargeDate}</Typography>
                      )}
                    </Grid>
                    {selectedClaim.treatmentDetails.lengthOfStay && (
                      <Grid item xs={12} md={6}>
                        <Typography variant="body2"><strong>Length of Stay:</strong> {selectedClaim.treatmentDetails.lengthOfStay} days</Typography>
                      </Grid>
                    )}
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Financial Details */}
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Financial Details
                  </Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableBody>
                        <TableRow>
                          <TableCell><strong>Claim Amount</strong></TableCell>
                          <TableCell align="right">₹{selectedClaim.claimAmount.toLocaleString()}</TableCell>
                        </TableRow>
                        {selectedClaim.approvedAmount > 0 && (
                          <TableRow>
                            <TableCell><strong>Approved Amount</strong></TableCell>
                            <TableCell align="right" sx={{ color: 'success.main' }}>
                              ₹{selectedClaim.approvedAmount.toLocaleString()}
                            </TableCell>
                          </TableRow>
                        )}
                        {selectedClaim.deductibleAmount > 0 && (
                          <TableRow>
                            <TableCell><strong>Deductible Amount</strong></TableCell>
                            <TableCell align="right" sx={{ color: 'warning.main' }}>
                              ₹{selectedClaim.deductibleAmount.toLocaleString()}
                            </TableCell>
                          </TableRow>
                        )}
                        <TableRow>
                          <TableCell><strong>Sum Insured</strong></TableCell>
                          <TableCell align="right">₹{selectedClaim.sumInsured.toLocaleString()}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* Documents */}
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Documents
                  </Typography>
                  <List>
                    {selectedClaim.documents.map((doc, index) => (
                      <ListItem key={index}>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: doc.status === 'uploaded' ? 'success.main' : 'warning.main' }}>
                            <DocumentIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={doc.type}
                          secondary={
                            <Chip
                              label={doc.status}
                              size="small"
                              color={doc.status === 'uploaded' ? 'success' : 'warning'}
                            />
                          }
                        />
                        {doc.url && (
                          <Button size="small" variant="outlined">
                            Download
                          </Button>
                        )}
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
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
  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'under_review': return 'info';
      case 'rejected': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved': return <ApproveIcon fontSize="small" />;
      case 'pending': return <PendingIcon fontSize="small" />;
      case 'under_review': return <TimeIcon fontSize="small" />;
      case 'rejected': return <RejectIcon fontSize="small" />;
      default: return null;
    }
  };

  const handleSubmitClaim = () => {
    // Submit claim logic
    setClaimStep(0);
    setOpenClaimDialog(false);
  };

  const handleViewClaim = (claim) => {
    setSelectedClaim(claim);
    setOpenViewDialog(true);
  };

  return (
    <MainLayout>
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <TPAIcon sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
          TPA Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Comprehensive insurance claim processing and cashless treatment management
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
          <Tab label="Claims Management" icon={<ClaimIcon />} />
          <Tab label="TPA Companies" icon={<TPAIcon />} />
        </Tabs>
      </Paper>

      {/* Tab Panels */}
      <TabPanel value={activeTab} index={0}>
        <ClaimsManagementTab />
      </TabPanel>
      <TabPanel value={activeTab} index={1}>
        <TPACompaniesTab />
      </TabPanel>

      {/* Dialogs */}
      <CreateClaimDialog />
      <ViewClaimDialog />
    </Box>    </MainLayout>

  );
};

export default TPAPage;