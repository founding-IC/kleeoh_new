/**
 * Advanced Billing Page for Kleeoh Enterprise Medical Platform
 * Enterprise-grade billing with insurance integration, TPA processing, and automated workflows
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
  Accordion,
  AccordionSummary,
  AccordionDetails,
  FormControlLabel,
  Checkbox,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Stepper,
  Step,
  StepLabel,
  LinearProgress,
  Tooltip,
  Badge,
  Avatar
} from '@mui/material';
import {
  Receipt as BillingIcon,
  Security as InsuranceIcon,
  AccountBalance as TPAIcon,
  Person as PersonIcon,
  CreditCard as PaymentIcon,
  Save as SaveIcon,
  Print as PrintIcon,
  Send as SendIcon,
  Check as ApproveIcon,
  Close as RejectIcon,
  Upload as UploadIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Schedule as PendingIcon,
  AttachMoney as MoneyIcon,
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Search as SearchIcon,
  AssignmentTurnedIn as ClaimIcon,
  ContactPhone as ContactIcon,
  Email as EmailIcon,
  Assessment as ReportIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const AdvancedBillingPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  const [currentTab, setCurrentTab] = useState(0);
  const [billingMode, setBillingMode] = useState('direct'); // 'direct', 'insurance', 'tpa'
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [claimPreviewOpen, setClaimPreviewOpen] = useState(false);

  const [billingData, setBillingData] = useState({
    // Patient Information
    patientId: '',
    uhid: '',
    patientName: '',

    // Bill Information
    billNumber: `ADV${Date.now()}`,
    billDate: new Date().toISOString().split('T')[0],
    billType: 'OPD',

    // Insurance Information
    insuranceApplicable: false,
    insuranceProvider: '',
    policyNumber: '',
    membershipNumber: '',
    groupNumber: '',
    employerName: '',
    relationshipToInsured: 'Self',

    // TPA Information
    tpaApplicable: false,
    tpaCompany: '',
    tpaCardNumber: '',
    approvalNumber: '',
    preAuthorizationRequired: false,
    preAuthAmount: 0,
    approvedAmount: 0,
    claimNumber: '',

    // Coverage Details
    coverageType: 'Individual', // Individual, Family, Group
    coverageAmount: 0,
    deductibleAmount: 0,
    coPaymentPercent: 10,
    coPaymentAmount: 0,
    copayType: 'percentage', // percentage, fixed

    // Financial Breakdown
    grossAmount: 0,
    insuranceCoverage: 0,
    tpaDeduction: 0,
    patientResponsibility: 0,
    outstandingAmount: 0,

    // Claim Processing
    claimStatus: 'Draft', // Draft, Submitted, Under Review, Approved, Rejected, Paid
    claimSubmissionDate: '',
    expectedSettlementDate: '',
    claimDocuments: [],
    rejectionReason: '',

    // Payment Information
    paymentMode: 'Cash',
    cashlessApproval: false,
    preApprovalRequired: false,

    // Additional Information
    treatmentType: 'Outpatient',
    emergencyTreatment: false,
    chronicCondition: false,
    specialApprovalRequired: false,
    notes: ''
  });

  // Mock data
  const mockInsuranceProviders = [
    {
      id: 1,
      name: 'Star Health Insurance',
      code: 'STAR',
      contactNumber: '1800-425-2255',
      emailId: 'claims@starhealth.in',
      maxCoverage: 500000,
      network: 'Yes'
    },
    {
      id: 2,
      name: 'HDFC ERGO Health Insurance',
      code: 'HDFC',
      contactNumber: '1800-266-0700',
      emailId: 'health.claims@hdfcergo.com',
      maxCoverage: 1000000,
      network: 'Yes'
    },
    {
      id: 3,
      name: 'ICICI Lombard Health Insurance',
      code: 'ICICI',
      contactNumber: '1800-266-7766',
      emailId: 'health@icicilombard.com',
      maxCoverage: 2000000,
      network: 'Yes'
    }
  ];

  const mockTPACompanies = [
    {
      id: 1,
      name: 'Medi Assist India TPA',
      code: 'MEDI',
      contactNumber: '1800-102-4477',
      emailId: 'claims@mediassist.in',
      processingTime: '3-5 days',
      network: 'Yes'
    },
    {
      id: 2,
      name: 'Vidal Health TPA',
      code: 'VIDAL',
      contactNumber: '1800-425-8200',
      emailId: 'claims@vidalhealth.com',
      processingTime: '2-4 days',
      network: 'Yes'
    },
    {
      id: 3,
      name: 'MD India Healthcare Services',
      code: 'MDHC',
      contactNumber: '1800-102-2556',
      emailId: 'claims@mdindia.org',
      processingTime: '4-6 days',
      network: 'Yes'
    }
  ];

  const claimStatuses = ['Draft', 'Submitted', 'Under Review', 'Query Raised', 'Approved', 'Rejected', 'Paid'];
  const relationshipOptions = ['Self', 'Spouse', 'Child', 'Parent', 'Sibling', 'Other'];
  const coverageTypes = ['Individual', 'Family', 'Group', 'Employee'];
  const treatmentTypes = ['Outpatient', 'Inpatient', 'Daycare', 'Emergency'];

  const handleInputChange = (field, value) => {
    setBillingData(prev => ({ ...prev, [field]: value }));
  };

  const calculateInsuranceCoverage = () => {
    const grossAmount = billingData.grossAmount;
    const deductible = billingData.deductibleAmount;
    const coveragePercent = 100 - billingData.coPaymentPercent;

    const eligibleAmount = Math.max(0, grossAmount - deductible);
    const insuranceCoverage = (eligibleAmount * coveragePercent) / 100;
    const coPaymentAmount = billingData.copayType === 'percentage'
      ? (eligibleAmount * billingData.coPaymentPercent) / 100
      : billingData.coPaymentAmount;

    return {
      insuranceCoverage: Math.min(insuranceCoverage, billingData.coverageAmount),
      coPaymentAmount,
      patientResponsibility: grossAmount - insuranceCoverage + coPaymentAmount
    };
  };

  const submitClaim = () => {
    setBillingData(prev => ({
      ...prev,
      claimStatus: 'Submitted',
      claimSubmissionDate: new Date().toISOString().split('T')[0],
      claimNumber: `CLM${Date.now()}`
    }));
    console.log('Claim submitted:', billingData);
  };

  const renderInsuranceInformation = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <FormControlLabel
          control={
            <Switch
              checked={billingData.insuranceApplicable}
              onChange={(e) => handleInputChange('insuranceApplicable', e.target.checked)}
            />
          }
          label="Insurance Applicable"
        />
      </Grid>

      {billingData.insuranceApplicable && (
        <>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <InsuranceIcon />
                  Insurance Details
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>Insurance Provider</InputLabel>
                      <Select
                        value={billingData.insuranceProvider}
                        label="Insurance Provider"
                        onChange={(e) => handleInputChange('insuranceProvider', e.target.value)}
                      >
                        {mockInsuranceProviders.map((provider) => (
                          <MenuItem key={provider.id} value={provider.name}>
                            {provider.name} ({provider.code})
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Policy Number"
                      value={billingData.policyNumber}
                      onChange={(e) => handleInputChange('policyNumber', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Membership Number"
                      value={billingData.membershipNumber}
                      onChange={(e) => handleInputChange('membershipNumber', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Group Number"
                      value={billingData.groupNumber}
                      onChange={(e) => handleInputChange('groupNumber', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <FormControl fullWidth>
                      <InputLabel>Relationship to Insured</InputLabel>
                      <Select
                        value={billingData.relationshipToInsured}
                        label="Relationship to Insured"
                        onChange={(e) => handleInputChange('relationshipToInsured', e.target.value)}
                      >
                        {relationshipOptions.map((relation) => (
                          <MenuItem key={relation} value={relation}>{relation}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Employer Name"
                      value={billingData.employerName}
                      onChange={(e) => handleInputChange('employerName', e.target.value)}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Coverage Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <FormControl fullWidth>
                      <InputLabel>Coverage Type</InputLabel>
                      <Select
                        value={billingData.coverageType}
                        label="Coverage Type"
                        onChange={(e) => handleInputChange('coverageType', e.target.value)}
                      >
                        {coverageTypes.map((type) => (
                          <MenuItem key={type} value={type}>{type}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Coverage Amount"
                      type="number"
                      value={billingData.coverageAmount}
                      onChange={(e) => handleInputChange('coverageAmount', parseFloat(e.target.value) || 0)}
                      InputProps={{
                        startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>
                      }}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Deductible Amount"
                      type="number"
                      value={billingData.deductibleAmount}
                      onChange={(e) => handleInputChange('deductibleAmount', parseFloat(e.target.value) || 0)}
                      InputProps={{
                        startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>
                      }}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Co-payment (%)"
                      type="number"
                      value={billingData.coPaymentPercent}
                      onChange={(e) => handleInputChange('coPaymentPercent', parseFloat(e.target.value) || 0)}
                      InputProps={{
                        endAdornment: <Typography>%</Typography>
                      }}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </>
      )}
    </Grid>
  );

  const renderTPAInformation = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <FormControlLabel
          control={
            <Switch
              checked={billingData.tpaApplicable}
              onChange={(e) => handleInputChange('tpaApplicable', e.target.checked)}
            />
          }
          label="TPA Applicable"
        />
      </Grid>

      {billingData.tpaApplicable && (
        <>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <TPAIcon />
                  TPA Details
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>TPA Company</InputLabel>
                      <Select
                        value={billingData.tpaCompany}
                        label="TPA Company"
                        onChange={(e) => handleInputChange('tpaCompany', e.target.value)}
                      >
                        {mockTPACompanies.map((tpa) => (
                          <MenuItem key={tpa.id} value={tpa.name}>
                            {tpa.name} ({tpa.code})
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="TPA Card Number"
                      value={billingData.tpaCardNumber}
                      onChange={(e) => handleInputChange('tpaCardNumber', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Approval Number"
                      value={billingData.approvalNumber}
                      onChange={(e) => handleInputChange('approvalNumber', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={billingData.preAuthorizationRequired}
                          onChange={(e) => handleInputChange('preAuthorizationRequired', e.target.checked)}
                        />
                      }
                      label="Pre-authorization Required"
                    />
                  </Grid>
                  {billingData.preAuthorizationRequired && (
                    <>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          label="Pre-auth Amount"
                          type="number"
                          value={billingData.preAuthAmount}
                          onChange={(e) => handleInputChange('preAuthAmount', parseFloat(e.target.value) || 0)}
                          InputProps={{
                            startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>
                          }}
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          label="Approved Amount"
                          type="number"
                          value={billingData.approvedAmount}
                          onChange={(e) => handleInputChange('approvedAmount', parseFloat(e.target.value) || 0)}
                          InputProps={{
                            startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>
                          }}
                        />
                      </Grid>
                    </>
                  )}
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Cashless & Approvals
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={billingData.cashlessApproval}
                          onChange={(e) => handleInputChange('cashlessApproval', e.target.checked)}
                        />
                      }
                      label="Cashless Approval Obtained"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={billingData.emergencyTreatment}
                          onChange={(e) => handleInputChange('emergencyTreatment', e.target.checked)}
                        />
                      }
                      label="Emergency Treatment"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>Treatment Type</InputLabel>
                      <Select
                        value={billingData.treatmentType}
                        label="Treatment Type"
                        onChange={(e) => handleInputChange('treatmentType', e.target.value)}
                      >
                        {treatmentTypes.map((type) => (
                          <MenuItem key={type} value={type}>{type}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </>
      )}
    </Grid>
  );

  const renderClaimProcessing = () => {
    const calculations = calculateInsuranceCoverage();

    return (
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ClaimIcon />
                Claim Information
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Claim Number"
                    value={billingData.claimNumber}
                    disabled
                    helperText="Auto-generated on submission"
                  />
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Claim Status</InputLabel>
                    <Select
                      value={billingData.claimStatus}
                      label="Claim Status"
                      onChange={(e) => handleInputChange('claimStatus', e.target.value)}
                    >
                      {claimStatuses.map((status) => (
                        <MenuItem key={status} value={status}>{status}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Submission Date"
                    type="date"
                    value={billingData.claimSubmissionDate}
                    onChange={(e) => handleInputChange('claimSubmissionDate', e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Expected Settlement"
                    type="date"
                    value={billingData.expectedSettlementDate}
                    onChange={(e) => handleInputChange('expectedSettlementDate', e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                {billingData.claimStatus === 'Rejected' && (
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Rejection Reason"
                      multiline
                      rows={3}
                      value={billingData.rejectionReason}
                      onChange={(e) => handleInputChange('rejectionReason', e.target.value)}
                    />
                  </Grid>
                )}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Financial Breakdown
              </Typography>
              <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                <Grid container spacing={1}>
                  <Grid item xs={8}>
                    <Typography>Gross Amount:</Typography>
                  </Grid>
                  <Grid item xs={4} textAlign="right">
                    <Typography sx={{ fontWeight: 'bold' }}>₹{billingData.grossAmount.toFixed(2)}</Typography>
                  </Grid>

                  <Grid item xs={8}>
                    <Typography>Insurance Coverage:</Typography>
                  </Grid>
                  <Grid item xs={4} textAlign="right">
                    <Typography color="success.main">₹{calculations.insuranceCoverage.toFixed(2)}</Typography>
                  </Grid>

                  <Grid item xs={8}>
                    <Typography>Co-payment:</Typography>
                  </Grid>
                  <Grid item xs={4} textAlign="right">
                    <Typography color="warning.main">₹{calculations.coPaymentAmount.toFixed(2)}</Typography>
                  </Grid>

                  <Divider sx={{ width: '100%', my: 1 }} />

                  <Grid item xs={8}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Patient Responsibility:</Typography>
                  </Grid>
                  <Grid item xs={4} textAlign="right">
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }} color="primary">
                      ₹{calculations.patientResponsibility.toFixed(2)}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>

              <TextField
                fullWidth
                label="Gross Amount"
                type="number"
                value={billingData.grossAmount}
                onChange={(e) => handleInputChange('grossAmount', parseFloat(e.target.value) || 0)}
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>
                }}
                sx={{ mt: 2 }}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Claim Documents
              </Typography>
              <Alert severity="info" sx={{ mb: 2 }}>
                Upload required documents for claim processing
              </Alert>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button variant="outlined" startIcon={<UploadIcon />}>
                  Upload Bills
                </Button>
                <Button variant="outlined" startIcon={<UploadIcon />}>
                  Upload Reports
                </Button>
                <Button variant="outlined" startIcon={<UploadIcon />}>
                  Upload Discharge Summary
                </Button>
                <Button variant="outlined" startIcon={<UploadIcon />}>
                  Upload ID Proof
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<SendIcon />}
                  onClick={submitClaim}
                  disabled={billingData.claimStatus !== 'Draft'}
                >
                  Submit Claim
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<PrintIcon />}
                  onClick={() => setClaimPreviewOpen(true)}
                >
                  Preview Claim
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<RefreshIcon />}
                  onClick={() => console.log('Check claim status')}
                >
                  Check Status
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  const renderProviderNetworks = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Insurance Providers
            </Typography>
            <List>
              {mockInsuranceProviders.map((provider) => (
                <ListItem key={provider.id}>
                  <ListItemIcon>
                    <InsuranceIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={provider.name}
                    secondary={
                      <Box>
                        <Typography variant="caption" display="block">
                          Code: {provider.code} | Max Coverage: ₹{provider.maxCoverage.toLocaleString()}
                        </Typography>
                        <Typography variant="caption" display="block">
                          Contact: {provider.contactNumber} | {provider.emailId}
                        </Typography>
                        <Chip
                          label={provider.network ? 'Network Partner' : 'Non-Network'}
                          color={provider.network ? 'success' : 'default'}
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
            <Typography variant="h6" gutterBottom>
              TPA Companies
            </Typography>
            <List>
              {mockTPACompanies.map((tpa) => (
                <ListItem key={tpa.id}>
                  <ListItemIcon>
                    <TPAIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={tpa.name}
                    secondary={
                      <Box>
                        <Typography variant="caption" display="block">
                          Code: {tpa.code} | Processing: {tpa.processingTime}
                        </Typography>
                        <Typography variant="caption" display="block">
                          Contact: {tpa.contactNumber} | {tpa.emailId}
                        </Typography>
                        <Chip
                          label={tpa.network ? 'Network Partner' : 'Non-Network'}
                          color={tpa.network ? 'success' : 'default'}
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
    </Grid>
  );

  const tabContent = [
    { label: 'Insurance Information', content: renderInsuranceInformation() },
    { label: 'TPA Processing', content: renderTPAInformation() },
    { label: 'Claim Management', content: renderClaimProcessing() },
    { label: 'Provider Networks', content: renderProviderNetworks() }
  ];

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <BillingIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              ADVANCED BILLING & INSURANCE
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<ReportIcon />}
              onClick={() => console.log('View reports')}
            >
              BILLING REPORTS
            </Button>
          </Box>
        </Box>

        {/* Billing Mode Selection */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Billing Mode
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant={billingMode === 'direct' ? 'contained' : 'outlined'}
                onClick={() => setBillingMode('direct')}
                startIcon={<PaymentIcon />}
              >
                Direct Payment
              </Button>
              <Button
                variant={billingMode === 'insurance' ? 'contained' : 'outlined'}
                onClick={() => setBillingMode('insurance')}
                startIcon={<InsuranceIcon />}
              >
                Insurance Billing
              </Button>
              <Button
                variant={billingMode === 'tpa' ? 'contained' : 'outlined'}
                onClick={() => setBillingMode('tpa')}
                startIcon={<TPAIcon />}
              >
                TPA Processing
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* Tab Navigation */}
        <Card sx={{ mb: 3 }}>
          <Tabs
            value={currentTab}
            onChange={(e, newValue) => setCurrentTab(newValue)}
            variant="fullWidth"
          >
            {tabContent.map((tab, index) => (
              <Tab key={index} label={tab.label} />
            ))}
          </Tabs>
        </Card>

        {/* Tab Content */}
        <Box>
          {tabContent[currentTab].content}
        </Box>

        {/* Claim Preview Dialog */}
        <Dialog
          open={claimPreviewOpen}
          onClose={() => setClaimPreviewOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Claim Preview</DialogTitle>
          <DialogContent>
            <Typography variant="h6" gutterBottom>
              Insurance Claim Summary
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography><strong>Claim Number:</strong> {billingData.claimNumber || 'TBD'}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography><strong>Status:</strong> {billingData.claimStatus}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography><strong>Insurance Provider:</strong> {billingData.insuranceProvider}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography><strong>TPA Company:</strong> {billingData.tpaCompany}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography><strong>Gross Amount:</strong> ₹{billingData.grossAmount.toFixed(2)}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography><strong>Patient Responsibility:</strong> ₹{calculateInsuranceCoverage().patientResponsibility.toFixed(2)}</Typography>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setClaimPreviewOpen(false)}>Close</Button>
            <Button variant="contained" startIcon={<PrintIcon />}>
              Print Claim
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default AdvancedBillingPage;