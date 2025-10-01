/**
 * IPD Discharge Page for Kleeoh Enterprise Medical Platform
 * Enterprise-grade patient discharge with comprehensive workflow and bed management integration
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
  Divider,
  Paper,
  Chip,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  FormControlLabel,
  Checkbox,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  ExitToApp as DischargeIcon,
  Person as PersonIcon,
  Bed as BedIcon,
  Print as PrintIcon,
  Save as SaveIcon,
  Receipt as BillIcon,
  Assignment as AssignmentIcon,
  MedicalServices as MedicalIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  LocalPharmacy as PharmacyIcon,
  Description as DocumentIcon,
  ExpandMore as ExpandMoreIcon,
  AccountBalance as PaymentIcon,
  Search as SearchIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const DischargePage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  const [activeStep, setActiveStep] = useState(0);
  const [selectedAdmission, setSelectedAdmission] = useState(null);
  const [admissionSearchOpen, setAdmissionSearchOpen] = useState(false);
  const [finalBillPreview, setFinalBillPreview] = useState(false);

  const [dischargeData, setDischargeData] = useState({
    // Admission Information
    admissionId: '',
    patientId: '',
    uhid: '',
    patientName: '',
    admissionDate: '',
    bedNumber: '',
    wardType: '',
    admittingDoctor: '',

    // Discharge Details
    dischargeDate: new Date().toISOString().split('T')[0],
    dischargeTime: new Date().toTimeString().slice(0, 5),
    dischargeType: 'Regular',
    dischargedBy: user?.id || '',
    dischargingDoctor: '',

    // Clinical Information
    finalDiagnosis: '',
    treatmentGiven: '',
    clinicalConditionAtDischarge: 'Improved',
    complicationsIfAny: '',

    // Discharge Summary
    admissionHistory: '',
    hospitalCourse: '',
    investigationsPerformed: '',
    proceduresPerformed: '',

    // Medications and Instructions
    dischargeInstructions: '',
    medicationsOnDischarge: [],
    dietInstructions: '',
    activityRestrictions: '',
    followUpInstructions: '',

    // Follow-up Care
    followUpRequired: true,
    followUpDate: '',
    followUpDoctor: '',
    nextAppointmentDate: '',

    // Financial Settlement
    totalBillAmount: 0,
    advancePaid: 0,
    balanceAmount: 0,
    finalPaymentMode: 'Cash',
    billSettled: false,

    // Bed Management
    bedVacatedTime: '',
    roomHandedOver: false,
    belongingsReturned: false,

    // Documentation
    dischargeSummaryGenerated: false,
    patientCopyGiven: false,
    insuranceDocumentsProvided: false,

    // Satisfaction and Feedback
    patientSatisfactionScore: 0,
    familySatisfactionScore: 0,
    feedbackComments: '',

    // System Fields
    dischargeStatus: 'In Process',
    notes: ''
  });

  // Mock data for admissions
  const mockAdmissions = [
    {
      id: 1,
      patientId: 1,
      uhid: 'KLE18556',
      patientName: 'AMIT RAO',
      age: 45,
      gender: 'Male',
      admissionDate: '2025-09-25',
      bedNumber: 'ICU-001',
      wardType: 'ICU',
      admittingDoctor: 'Dr. Smith',
      status: 'Active',
      lengthOfStay: 3,
      totalBillAmount: 45000,
      advancePaid: 20000
    },
    {
      id: 2,
      patientId: 2,
      uhid: 'KLE18547',
      patientName: 'SACHINKUMAR GODHA',
      age: 38,
      gender: 'Male',
      admissionDate: '2025-09-24',
      bedNumber: 'GW-015',
      wardType: 'General Ward',
      admittingDoctor: 'Dr. Johnson',
      status: 'Active',
      lengthOfStay: 4,
      totalBillAmount: 28000,
      advancePaid: 15000
    }
  ];

  const mockMedications = [
    {
      id: 1,
      medicine: 'Paracetamol 500mg',
      dosage: '1 tablet',
      frequency: 'TID',
      duration: '5 days',
      instructions: 'After meals'
    },
    {
      id: 2,
      medicine: 'Amoxicillin 250mg',
      dosage: '1 capsule',
      frequency: 'BID',
      duration: '7 days',
      instructions: 'Before meals'
    }
  ];

  const steps = [
    {
      label: 'Select Admission',
      description: 'Select the patient admission to be discharged'
    },
    {
      label: 'Clinical Summary',
      description: 'Complete clinical information and discharge summary'
    },
    {
      label: 'Medications & Instructions',
      description: 'Discharge medications and patient instructions'
    },
    {
      label: 'Financial Settlement',
      description: 'Final bill settlement and payment'
    },
    {
      label: 'Final Documentation',
      description: 'Complete discharge formalities and documentation'
    }
  ];

  const dischargeTypes = ['Regular', 'LAMA (Left Against Medical Advice)', 'Death', 'Transfer', 'Absconding'];
  const clinicalConditions = ['Improved', 'Stable', 'Same', 'Worsened', 'Critical'];
  const paymentModes = ['Cash', 'Card', 'UPI', 'Bank Transfer', 'Insurance Settlement'];

  const handleInputChange = (field, value) => {
    setDischargeData(prev => ({ ...prev, [field]: value }));
  };

  const handleAdmissionSelect = (admission) => {
    setSelectedAdmission(admission);
    setDischargeData(prev => ({
      ...prev,
      admissionId: admission.id,
      patientId: admission.patientId,
      uhid: admission.uhid,
      patientName: admission.patientName,
      admissionDate: admission.admissionDate,
      bedNumber: admission.bedNumber,
      wardType: admission.wardType,
      admittingDoctor: admission.admittingDoctor,
      totalBillAmount: admission.totalBillAmount,
      advancePaid: admission.advancePaid,
      balanceAmount: admission.totalBillAmount - admission.advancePaid
    }));
    setAdmissionSearchOpen(false);
  };

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleDischarge = () => {
    console.log('Processing discharge:', dischargeData);
    // In real app: API call to process discharge
    // This would also update bed status to available
  };

  const renderAdmissionSelection = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Alert severity="info" sx={{ mb: 2 }}>
          Search and select an active admission to begin the discharge process.
        </Alert>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <PersonIcon color="primary" />
              <Typography variant="h6">Active Admission</Typography>
              <Button
                variant="outlined"
                startIcon={<SearchIcon />}
                onClick={() => setAdmissionSearchOpen(true)}
              >
                Search Admissions
              </Button>
            </Box>

            {selectedAdmission ? (
              <Box sx={{ p: 2, bgcolor: 'success.light', borderRadius: 1 }}>
                <Typography variant="h6" color="success.dark">
                  {selectedAdmission.patientName}
                </Typography>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={6} md={3}>
                    <Typography><strong>UHID:</strong> {selectedAdmission.uhid}</Typography>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Typography><strong>Age:</strong> {selectedAdmission.age} years</Typography>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Typography><strong>Admission Date:</strong> {selectedAdmission.admissionDate}</Typography>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Typography><strong>Length of Stay:</strong> {selectedAdmission.lengthOfStay} days</Typography>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Typography><strong>Bed:</strong> {selectedAdmission.bedNumber}</Typography>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Typography><strong>Ward Type:</strong> {selectedAdmission.wardType}</Typography>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Typography><strong>Doctor:</strong> {selectedAdmission.admittingDoctor}</Typography>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Typography><strong>Total Bill:</strong> ₹{selectedAdmission.totalBillAmount}</Typography>
                  </Grid>
                </Grid>
              </Box>
            ) : (
              <Alert severity="warning">
                Please search and select an active admission to proceed.
              </Alert>
            )}

            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Discharge Date"
                  type="date"
                  value={dischargeData.dischargeDate}
                  onChange={(e) => handleInputChange('dischargeDate', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Discharge Time"
                  type="time"
                  value={dischargeData.dischargeTime}
                  onChange={(e) => handleInputChange('dischargeTime', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Discharge Type</InputLabel>
                  <Select
                    value={dischargeData.dischargeType}
                    label="Discharge Type"
                    onChange={(e) => handleInputChange('dischargeType', e.target.value)}
                  >
                    {dischargeTypes.map((type) => (
                      <MenuItem key={type} value={type}>{type}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderClinicalSummary = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Clinical Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Final Diagnosis"
                  multiline
                  rows={3}
                  value={dischargeData.finalDiagnosis}
                  onChange={(e) => handleInputChange('finalDiagnosis', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Treatment Given"
                  multiline
                  rows={3}
                  value={dischargeData.treatmentGiven}
                  onChange={(e) => handleInputChange('treatmentGiven', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Clinical Condition at Discharge</InputLabel>
                  <Select
                    value={dischargeData.clinicalConditionAtDischarge}
                    label="Clinical Condition at Discharge"
                    onChange={(e) => handleInputChange('clinicalConditionAtDischarge', e.target.value)}
                  >
                    {clinicalConditions.map((condition) => (
                      <MenuItem key={condition} value={condition}>{condition}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Complications (if any)"
                  multiline
                  rows={2}
                  value={dischargeData.complicationsIfAny}
                  onChange={(e) => handleInputChange('complicationsIfAny', e.target.value)}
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
              Discharge Summary
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Hospital Course"
                  multiline
                  rows={4}
                  value={dischargeData.hospitalCourse}
                  onChange={(e) => handleInputChange('hospitalCourse', e.target.value)}
                  placeholder="Brief description of patient's hospital stay and treatment"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Investigations Performed"
                  multiline
                  rows={3}
                  value={dischargeData.investigationsPerformed}
                  onChange={(e) => handleInputChange('investigationsPerformed', e.target.value)}
                  placeholder="Lab tests, imaging studies, etc."
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Procedures Performed"
                  multiline
                  rows={2}
                  value={dischargeData.proceduresPerformed}
                  onChange={(e) => handleInputChange('proceduresPerformed', e.target.value)}
                  placeholder="Surgical procedures, interventions, etc."
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderMedicationsAndInstructions = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Discharge Medications
            </Typography>
            <Alert severity="info" sx={{ mb: 2 }}>
              Add medications to be continued after discharge
            </Alert>

            {/* Mock medications display */}
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Medicine</TableCell>
                    <TableCell>Dosage</TableCell>
                    <TableCell>Frequency</TableCell>
                    <TableCell>Duration</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mockMedications.map((med) => (
                    <TableRow key={med.id}>
                      <TableCell>{med.medicine}</TableCell>
                      <TableCell>{med.dosage}</TableCell>
                      <TableCell>{med.frequency}</TableCell>
                      <TableCell>{med.duration}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Button
              variant="outlined"
              startIcon={<PharmacyIcon />}
              sx={{ mt: 2 }}
              onClick={() => console.log('Add medication')}
            >
              Add Medication
            </Button>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Patient Instructions
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Discharge Instructions"
                  multiline
                  rows={3}
                  value={dischargeData.dischargeInstructions}
                  onChange={(e) => handleInputChange('dischargeInstructions', e.target.value)}
                  placeholder="General instructions for patient care"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Diet Instructions"
                  multiline
                  rows={2}
                  value={dischargeData.dietInstructions}
                  onChange={(e) => handleInputChange('dietInstructions', e.target.value)}
                  placeholder="Dietary restrictions and recommendations"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Activity Restrictions"
                  multiline
                  rows={2}
                  value={dischargeData.activityRestrictions}
                  onChange={(e) => handleInputChange('activityRestrictions', e.target.value)}
                  placeholder="Physical activity limitations"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Follow-up Instructions"
                  multiline
                  rows={2}
                  value={dischargeData.followUpInstructions}
                  onChange={(e) => handleInputChange('followUpInstructions', e.target.value)}
                  placeholder="When to seek medical attention"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Follow-up Care
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={dischargeData.followUpRequired}
                      onChange={(e) => handleInputChange('followUpRequired', e.target.checked)}
                    />
                  }
                  label="Follow-up Required"
                />
              </Grid>
              {dischargeData.followUpRequired && (
                <>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Follow-up Date"
                      type="date"
                      value={dischargeData.followUpDate}
                      onChange={(e) => handleInputChange('followUpDate', e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Follow-up Doctor"
                      value={dischargeData.followUpDoctor}
                      onChange={(e) => handleInputChange('followUpDoctor', e.target.value)}
                    />
                  </Grid>
                </>
              )}
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderFinancialSettlement = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Final Bill Summary
            </Typography>
            <Box sx={{ p: 2, bgcolor: 'info.light', borderRadius: 1, mb: 2 }}>
              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <Typography><strong>Total Bill Amount:</strong></Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography>₹{dischargeData.totalBillAmount}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography><strong>Advance Paid:</strong></Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography>₹{dischargeData.advancePaid}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography><strong>Balance Amount:</strong></Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography color={dischargeData.balanceAmount > 0 ? 'error' : 'success'}>
                    ₹{dischargeData.balanceAmount}
                  </Typography>
                </Grid>
              </Grid>
            </Box>

            <Button
              variant="outlined"
              fullWidth
              startIcon={<BillIcon />}
              onClick={() => setFinalBillPreview(true)}
              sx={{ mb: 2 }}
            >
              View Final Bill
            </Button>

            {dischargeData.balanceAmount !== 0 && (
              <FormControl fullWidth>
                <InputLabel>Payment Mode</InputLabel>
                <Select
                  value={dischargeData.finalPaymentMode}
                  label="Payment Mode"
                  onChange={(e) => handleInputChange('finalPaymentMode', e.target.value)}
                >
                  {paymentModes.map((mode) => (
                    <MenuItem key={mode} value={mode}>{mode}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Bill Settlement Status
            </Typography>
            <FormControlLabel
              control={
                <Checkbox
                  checked={dischargeData.billSettled}
                  onChange={(e) => handleInputChange('billSettled', e.target.checked)}
                />
              }
              label="Bill Settled"
            />
            {dischargeData.billSettled && (
              <Alert severity="success" sx={{ mt: 2 }}>
                Bill has been settled. Patient can be discharged.
              </Alert>
            )}
            {!dischargeData.billSettled && dischargeData.balanceAmount > 0 && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                Outstanding balance of ₹{dischargeData.balanceAmount}. Please settle before discharge.
              </Alert>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderFinalDocumentation = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Documentation Checklist
            </Typography>
            <List>
              <ListItem>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={dischargeData.dischargeSummaryGenerated}
                      onChange={(e) => handleInputChange('dischargeSummaryGenerated', e.target.checked)}
                    />
                  }
                  label="Discharge Summary Generated"
                />
              </ListItem>
              <ListItem>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={dischargeData.patientCopyGiven}
                      onChange={(e) => handleInputChange('patientCopyGiven', e.target.checked)}
                    />
                  }
                  label="Patient Copy Given"
                />
              </ListItem>
              <ListItem>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={dischargeData.insuranceDocumentsProvided}
                      onChange={(e) => handleInputChange('insuranceDocumentsProvided', e.target.checked)}
                    />
                  }
                  label="Insurance Documents Provided"
                />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Bed Management
            </Typography>
            <List>
              <ListItem>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={dischargeData.roomHandedOver}
                      onChange={(e) => handleInputChange('roomHandedOver', e.target.checked)}
                    />
                  }
                  label="Room Handed Over"
                />
              </ListItem>
              <ListItem>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={dischargeData.belongingsReturned}
                      onChange={(e) => handleInputChange('belongingsReturned', e.target.checked)}
                    />
                  }
                  label="Patient Belongings Returned"
                />
              </ListItem>
              <ListItem>
                <TextField
                  fullWidth
                  label="Bed Vacated Time"
                  type="time"
                  value={dischargeData.bedVacatedTime}
                  onChange={(e) => handleInputChange('bedVacatedTime', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Patient Satisfaction
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Patient Satisfaction (1-10)"
                  type="number"
                  inputProps={{ min: 1, max: 10 }}
                  value={dischargeData.patientSatisfactionScore}
                  onChange={(e) => handleInputChange('patientSatisfactionScore', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Family Satisfaction (1-10)"
                  type="number"
                  inputProps={{ min: 1, max: 10 }}
                  value={dischargeData.familySatisfactionScore}
                  onChange={(e) => handleInputChange('familySatisfactionScore', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Feedback Comments"
                  multiline
                  rows={3}
                  value={dischargeData.feedbackComments}
                  onChange={(e) => handleInputChange('feedbackComments', e.target.value)}
                  placeholder="Any feedback or suggestions"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return renderAdmissionSelection();
      case 1:
        return renderClinicalSummary();
      case 2:
        return renderMedicationsAndInstructions();
      case 3:
        return renderFinancialSettlement();
      case 4:
        return renderFinalDocumentation();
      default:
        return 'Unknown step';
    }
  };

  const isStepValid = (step) => {
    switch (step) {
      case 0:
        return selectedAdmission !== null;
      case 1:
        return dischargeData.finalDiagnosis && dischargeData.treatmentGiven;
      case 2:
        return true; // Optional step
      case 3:
        return dischargeData.billSettled || dischargeData.balanceAmount === 0;
      case 4:
        return dischargeData.dischargeSummaryGenerated && dischargeData.roomHandedOver;
      default:
        return false;
    }
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <DischargeIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              IPD DISCHARGE
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <FeatureFlag flag="DISCHARGE_ANALYTICS">
              <Button
                variant="outlined"
                onClick={() => console.log('View discharge analytics')}
              >
                DISCHARGE ANALYTICS
              </Button>
            </FeatureFlag>
          </Box>
        </Box>

        {/* Stepper */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stepper activeStep={activeStep} orientation="horizontal">
              {steps.map((step, index) => (
                <Step key={step.label} completed={isStepValid(index)}>
                  <StepLabel>{step.label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </CardContent>
        </Card>

        {/* Form Content */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {steps[activeStep].label}
            </Typography>
            <Typography color="text.secondary" gutterBottom sx={{ mb: 3 }}>
              {steps[activeStep].description}
            </Typography>

            {getStepContent(activeStep)}

            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'space-between' }}>
              <Button
                disabled={activeStep === 0}
                onClick={handleBack}
              >
                Back
              </Button>

              <Box sx={{ display: 'flex', gap: 1 }}>
                {activeStep === steps.length - 1 ? (
                  <>
                    <Button
                      variant="contained"
                      onClick={handleDischarge}
                      startIcon={<DischargeIcon />}
                      disabled={!isStepValid(activeStep)}
                    >
                      DISCHARGE PATIENT
                    </Button>
                    <FeatureFlag flag="PRINT_DISCHARGE_SUMMARY">
                      <Button
                        variant="outlined"
                        startIcon={<PrintIcon />}
                        onClick={() => console.log('Print discharge summary')}
                      >
                        PRINT SUMMARY
                      </Button>
                    </FeatureFlag>
                  </>
                ) : (
                  <Button
                    variant="contained"
                    onClick={handleNext}
                    disabled={!isStepValid(activeStep)}
                  >
                    Next
                  </Button>
                )}
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Admission Search Dialog */}
        <Dialog
          open={admissionSearchOpen}
          onClose={() => setAdmissionSearchOpen(false)}
          maxWidth="lg"
          fullWidth
        >
          <DialogTitle>Select Active Admission</DialogTitle>
          <DialogContent>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Patient</TableCell>
                    <TableCell>UHID</TableCell>
                    <TableCell>Admission Date</TableCell>
                    <TableCell>Bed</TableCell>
                    <TableCell>Ward</TableCell>
                    <TableCell>Doctor</TableCell>
                    <TableCell>Length of Stay</TableCell>
                    <TableCell>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mockAdmissions.map((admission) => (
                    <TableRow key={admission.id}>
                      <TableCell>{admission.patientName}</TableCell>
                      <TableCell>{admission.uhid}</TableCell>
                      <TableCell>{admission.admissionDate}</TableCell>
                      <TableCell>{admission.bedNumber}</TableCell>
                      <TableCell>{admission.wardType}</TableCell>
                      <TableCell>{admission.admittingDoctor}</TableCell>
                      <TableCell>{admission.lengthOfStay} days</TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => handleAdmissionSelect(admission)}
                        >
                          Select
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </DialogContent>
        </Dialog>

        {/* Final Bill Preview Dialog */}
        <Dialog
          open={finalBillPreview}
          onClose={() => setFinalBillPreview(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Final Bill Preview</DialogTitle>
          <DialogContent>
            <Alert severity="info" sx={{ mb: 2 }}>
              This is a preview of the final bill. The detailed bill will be generated from the billing module.
            </Alert>
            <Typography variant="h6">
              Total Amount: ₹{dischargeData.totalBillAmount}
            </Typography>
            <Typography>
              Balance: ₹{dischargeData.balanceAmount}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setFinalBillPreview(false)}>Close</Button>
            <Button variant="contained" startIcon={<PrintIcon />}>
              Print Bill
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default DischargePage;