/**
 * OPD Consultation Page for Kleeoh Enterprise Medical Platform
 * Enterprise-grade consultation documentation and clinical workflow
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
  Divider,
  Paper,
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
  RadioGroup,
  Radio,
  FormLabel,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Avatar,
  Badge,
  Stack,
  Autocomplete
} from '@mui/material';
import {
  Assignment as ConsultationIcon,
  Person as PersonIcon,
  LocalHospital as HospitalIcon,
  Description as NotesIcon,
  MedicalServices as TreatmentIcon,
  Science as LabIcon,
  Save as SaveIcon,
  Print as PrintIcon,
  Send as SendIcon,
  VoiceChat as VoiceIcon,
  Psychology as AIIcon,
  Camera as PhotoIcon,
  AttachFile as AttachIcon,
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Schedule as ScheduleIcon,
  Phone as PhoneIcon,
  VideoCall as VideoIcon,
  Healing as PrescriptionIcon,
  MonitorHeart as VitalIcon,
  BiotechOutlined as DiagnosisIcon,
  TaskAlt as CompleteIcon
} from '@mui/icons-material';
// import { format } from 'date-fns';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const ConsultationPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  // State Management
  const [currentPatient, setCurrentPatient] = useState(null);
  const [consultationStep, setConsultationStep] = useState(0);
  const [consultationData, setConsultationData] = useState({
    // Patient Information
    patientId: '',
    appointmentId: '',
    consultationDate: new Date().toISOString(),
    consultationType: 'OPD',

    // Clinical Assessment
    chiefComplaint: '',
    historyOfPresentIllness: '',
    pastMedicalHistory: '',
    familyHistory: '',
    socialHistory: '',
    allergies: '',
    currentMedications: '',

    // Physical Examination
    generalExamination: '',
    systemicExamination: {
      cardiovascular: '',
      respiratory: '',
      gastrointestinal: '',
      neurological: '',
      musculoskeletal: '',
      genitourinary: '',
      skin: ''
    },

    // Vital Signs
    vitalSigns: {
      bpSystolic: '',
      bpDiastolic: '',
      pulse: '',
      temperature: '',
      respiratoryRate: '',
      oxygenSaturation: '',
      weight: '',
      height: '',
      bmi: ''
    },

    // Diagnosis
    provisionalDiagnosis: '',
    finalDiagnosis: '',
    diagnosisCodes: [],
    differentialDiagnosis: '',

    // Treatment Plan
    treatmentPlan: '',
    medicationsPrescribed: [],
    proceduresPerformed: [],
    investigationsOrdered: [],

    // Follow-up
    followUpDate: '',
    followUpInstructions: '',
    dischargeInstructions: '',
    patientEducation: '',
    lifestyleRecommendations: '',

    // AI Enhancement
    aiDiagnosticSuggestions: [],
    aiConfidenceScore: 0,
    drugInteractionWarnings: [],
    allergyAlerts: [],

    // Consultation Outcome
    consultationOutcome: '',
    patientSatisfactionScore: 0,
    treatmentComplianceAssessment: '',

    // Financial
    consultationFee: 500,
    procedureCharges: 0,
    totalCharges: 500,

    // Documentation
    clinicalNotes: '',
    privateNotes: '',
    voiceNotesPath: '',
    consultationSummary: ''
  });

  const [activeTab, setActiveTab] = useState(0);
  const [aiSuggestionsOpen, setAiSuggestionsOpen] = useState(false);
  const [voiceRecording, setVoiceRecording] = useState(false);
  const [medicationDialog, setMedicationDialog] = useState(false);
  const [investigationDialog, setInvestigationDialog] = useState(false);

  // Mock Data
  const mockPatient = {
    id: 1,
    uhid: 'KLE18556',
    name: 'Amit Rao',
    age: 45,
    gender: 'Male',
    mobile: '9876543210',
    lastVisit: '2025-09-20',
    allergies: ['Penicillin', 'Sulfa drugs'],
    chronicConditions: ['Hypertension', 'Type 2 Diabetes'],
    currentMedications: [
      { name: 'Metformin', dosage: '500mg', frequency: 'Twice daily' },
      { name: 'Amlodipine', dosage: '5mg', frequency: 'Once daily' }
    ]
  };

  const consultationSteps = [
    'Patient History',
    'Physical Examination',
    'Vital Signs',
    'Diagnosis',
    'Treatment Plan',
    'Follow-up & Summary'
  ];

  const systemicExamSections = [
    { key: 'cardiovascular', label: 'Cardiovascular System' },
    { key: 'respiratory', label: 'Respiratory System' },
    { key: 'gastrointestinal', label: 'Gastrointestinal System' },
    { key: 'neurological', label: 'Neurological System' },
    { key: 'musculoskeletal', label: 'Musculoskeletal System' },
    { key: 'genitourinary', label: 'Genitourinary System' },
    { key: 'skin', label: 'Skin & Subcutaneous Tissue' }
  ];

  const mockMedications = [
    'Paracetamol', 'Ibuprofen', 'Amoxicillin', 'Metformin', 'Amlodipine',
    'Omeprazole', 'Atorvastatin', 'Aspirin', 'Ciprofloxacin', 'Prednisolone'
  ];

  const mockInvestigations = [
    'Complete Blood Count', 'ESR', 'CRP', 'Lipid Profile', 'Liver Function Test',
    'Kidney Function Test', 'Thyroid Function Test', 'ECG', 'Chest X-Ray', 'Ultrasound Abdomen'
  ];

  useEffect(() => {
    setCurrentPatient(mockPatient);
    // Initialize consultation data with patient info
    setConsultationData(prev => ({
      ...prev,
      patientId: mockPatient.id,
      consultationDate: new Date().toISOString()
    }));
  }, []);

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setConsultationData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setConsultationData(prev => ({ ...prev, [field]: value }));
    }
  };

  const calculateBMI = () => {
    const height = parseFloat(consultationData.vitalSigns.height);
    const weight = parseFloat(consultationData.vitalSigns.weight);
    if (height && weight) {
      const heightInMeters = height / 100;
      const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);
      handleInputChange('vitalSigns.bmi', bmi);
    }
  };

  const addMedication = () => {
    setMedicationDialog(true);
  };

  const addInvestigation = () => {
    setInvestigationDialog(true);
  };

  const renderPatientHeader = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Grid container spacing={2} alignItems="center">
          <Grid item>
            <Avatar sx={{ bgcolor: 'primary.main', width: 60, height: 60 }}>
              <PersonIcon sx={{ fontSize: 30 }} />
            </Avatar>
          </Grid>
          <Grid item xs>
            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
              {currentPatient?.name}
            </Typography>
            <Grid container spacing={4}>
              <Grid item>
                <Typography variant="body2" color="text.secondary">
                  <strong>UHID:</strong> {currentPatient?.uhid}
                </Typography>
              </Grid>
              <Grid item>
                <Typography variant="body2" color="text.secondary">
                  <strong>Age:</strong> {currentPatient?.age} years
                </Typography>
              </Grid>
              <Grid item>
                <Typography variant="body2" color="text.secondary">
                  <strong>Gender:</strong> {currentPatient?.gender}
                </Typography>
              </Grid>
              <Grid item>
                <Typography variant="body2" color="text.secondary">
                  <strong>Mobile:</strong> {currentPatient?.mobile}
                </Typography>
              </Grid>
              <Grid item>
                <Typography variant="body2" color="text.secondary">
                  <strong>Last Visit:</strong> {currentPatient?.lastVisit}
                </Typography>
              </Grid>
            </Grid>
          </Grid>
          <Grid item>
            <Stack direction="row" spacing={1}>
              {currentPatient?.allergies?.map((allergy, index) => (
                <Chip
                  key={index}
                  label={`Allergic to ${allergy}`}
                  color="error"
                  size="small"
                  icon={<WarningIcon />}
                />
              ))}
            </Stack>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderPatientHistory = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Present Illness
            </Typography>
            <TextField
              fullWidth
              label="Chief Complaint"
              multiline
              rows={3}
              value={consultationData.chiefComplaint}
              onChange={(e) => handleInputChange('chiefComplaint', e.target.value)}
              placeholder="Main symptoms or reason for visit"
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="History of Present Illness"
              multiline
              rows={4}
              value={consultationData.historyOfPresentIllness}
              onChange={(e) => handleInputChange('historyOfPresentIllness', e.target.value)}
              placeholder="Detailed history of current symptoms"
            />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Past Medical History
            </Typography>
            <TextField
              fullWidth
              label="Past Medical History"
              multiline
              rows={3}
              value={consultationData.pastMedicalHistory}
              onChange={(e) => handleInputChange('pastMedicalHistory', e.target.value)}
              placeholder="Previous medical conditions and treatments"
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Family History"
              multiline
              rows={2}
              value={consultationData.familyHistory}
              onChange={(e) => handleInputChange('familyHistory', e.target.value)}
              placeholder="Family medical history"
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Social History"
              multiline
              rows={2}
              value={consultationData.socialHistory}
              onChange={(e) => handleInputChange('socialHistory', e.target.value)}
              placeholder="Lifestyle, habits, occupation"
            />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Allergies & Current Medications
            </Typography>
            <TextField
              fullWidth
              label="Known Allergies"
              multiline
              rows={3}
              value={consultationData.allergies}
              onChange={(e) => handleInputChange('allergies', e.target.value)}
              placeholder="List all known allergies"
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Current Medications"
              multiline
              rows={3}
              value={consultationData.currentMedications}
              onChange={(e) => handleInputChange('currentMedications', e.target.value)}
              placeholder="List current medications with dosages"
            />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Patient's Current Medications
            </Typography>
            <List>
              {currentPatient?.currentMedications?.map((med, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <PrescriptionIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={med.name}
                    secondary={`${med.dosage} - ${med.frequency}`}
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderPhysicalExamination = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              General Examination
            </Typography>
            <TextField
              fullWidth
              label="General Examination Findings"
              multiline
              rows={4}
              value={consultationData.generalExamination}
              onChange={(e) => handleInputChange('generalExamination', e.target.value)}
              placeholder="General appearance, consciousness, pallor, icterus, cyanosis, clubbing, lymphadenopathy, edema"
            />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Systemic Examination
            </Typography>
            <Grid container spacing={2}>
              {systemicExamSections.map((section) => (
                <Grid item xs={12} md={6} key={section.key}>
                  <TextField
                    fullWidth
                    label={section.label}
                    multiline
                    rows={3}
                    value={consultationData.systemicExamination[section.key]}
                    onChange={(e) => handleInputChange(`systemicExamination.${section.key}`, e.target.value)}
                    placeholder={`${section.label} examination findings`}
                  />
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderVitalSigns = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={8}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <VitalIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Vital Signs
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6} md={3}>
                <TextField
                  fullWidth
                  label="BP Systolic"
                  type="number"
                  value={consultationData.vitalSigns.bpSystolic}
                  onChange={(e) => handleInputChange('vitalSigns.bpSystolic', e.target.value)}
                  InputProps={{ endAdornment: 'mmHg' }}
                />
              </Grid>
              <Grid item xs={6} md={3}>
                <TextField
                  fullWidth
                  label="BP Diastolic"
                  type="number"
                  value={consultationData.vitalSigns.bpDiastolic}
                  onChange={(e) => handleInputChange('vitalSigns.bpDiastolic', e.target.value)}
                  InputProps={{ endAdornment: 'mmHg' }}
                />
              </Grid>
              <Grid item xs={6} md={3}>
                <TextField
                  fullWidth
                  label="Pulse Rate"
                  type="number"
                  value={consultationData.vitalSigns.pulse}
                  onChange={(e) => handleInputChange('vitalSigns.pulse', e.target.value)}
                  InputProps={{ endAdornment: 'bpm' }}
                />
              </Grid>
              <Grid item xs={6} md={3}>
                <TextField
                  fullWidth
                  label="Temperature"
                  type="number"
                  step="0.1"
                  value={consultationData.vitalSigns.temperature}
                  onChange={(e) => handleInputChange('vitalSigns.temperature', e.target.value)}
                  InputProps={{ endAdornment: '°F' }}
                />
              </Grid>
              <Grid item xs={6} md={3}>
                <TextField
                  fullWidth
                  label="Respiratory Rate"
                  type="number"
                  value={consultationData.vitalSigns.respiratoryRate}
                  onChange={(e) => handleInputChange('vitalSigns.respiratoryRate', e.target.value)}
                  InputProps={{ endAdornment: '/min' }}
                />
              </Grid>
              <Grid item xs={6} md={3}>
                <TextField
                  fullWidth
                  label="Oxygen Saturation"
                  type="number"
                  value={consultationData.vitalSigns.oxygenSaturation}
                  onChange={(e) => handleInputChange('vitalSigns.oxygenSaturation', e.target.value)}
                  InputProps={{ endAdornment: '%' }}
                />
              </Grid>
              <Grid item xs={6} md={3}>
                <TextField
                  fullWidth
                  label="Weight"
                  type="number"
                  step="0.1"
                  value={consultationData.vitalSigns.weight}
                  onChange={(e) => {
                    handleInputChange('vitalSigns.weight', e.target.value);
                    calculateBMI();
                  }}
                  InputProps={{ endAdornment: 'kg' }}
                />
              </Grid>
              <Grid item xs={6} md={3}>
                <TextField
                  fullWidth
                  label="Height"
                  type="number"
                  value={consultationData.vitalSigns.height}
                  onChange={(e) => {
                    handleInputChange('vitalSigns.height', e.target.value);
                    calculateBMI();
                  }}
                  InputProps={{ endAdornment: 'cm' }}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="BMI"
                  value={consultationData.vitalSigns.bmi}
                  InputProps={{ readOnly: true, endAdornment: 'kg/m²' }}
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
              Vital Signs Chart
            </Typography>
            <Box sx={{ p: 2, textAlign: 'center', bgcolor: 'grey.100', borderRadius: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Visual chart representation of vital signs trends would appear here
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderDiagnosis = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={8}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <DiagnosisIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Clinical Diagnosis
            </Typography>
            <TextField
              fullWidth
              label="Provisional Diagnosis"
              multiline
              rows={3}
              value={consultationData.provisionalDiagnosis}
              onChange={(e) => handleInputChange('provisionalDiagnosis', e.target.value)}
              placeholder="Provisional or working diagnosis"
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Final Diagnosis"
              multiline
              rows={3}
              value={consultationData.finalDiagnosis}
              onChange={(e) => handleInputChange('finalDiagnosis', e.target.value)}
              placeholder="Final confirmed diagnosis"
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Differential Diagnosis"
              multiline
              rows={3}
              value={consultationData.differentialDiagnosis}
              onChange={(e) => handleInputChange('differentialDiagnosis', e.target.value)}
              placeholder="Other possible diagnoses to consider"
            />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={4}>
        <FeatureFlag flag="AI_DIAGNOSTIC_SUGGESTIONS">
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <AIIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                AI Suggestions
              </Typography>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<AIIcon />}
                onClick={() => setAiSuggestionsOpen(true)}
                sx={{ mb: 2 }}
              >
                Get AI Insights
              </Button>
              <Box sx={{ p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
                <Typography variant="body2" color="info.dark">
                  AI-powered diagnostic suggestions based on symptoms and examination findings
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </FeatureFlag>
      </Grid>
    </Grid>
  );

  const renderTreatmentPlan = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <TreatmentIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Treatment Plan
            </Typography>
            <TextField
              fullWidth
              label="Treatment Plan"
              multiline
              rows={4}
              value={consultationData.treatmentPlan}
              onChange={(e) => handleInputChange('treatmentPlan', e.target.value)}
              placeholder="Detailed treatment plan and recommendations"
              sx={{ mb: 3 }}
            />

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Medications Prescribed</Typography>
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={addMedication}
                    size="small"
                  >
                    Add Medication
                  </Button>
                </Box>
                <List>
                  {consultationData.medicationsPrescribed.map((med, index) => (
                    <ListItem key={index} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, mb: 1 }}>
                      <ListItemText
                        primary={med.name}
                        secondary={`${med.dosage} - ${med.frequency} for ${med.duration}`}
                      />
                      <IconButton size="small" onClick={() => console.log('Remove medication')}>
                        <RemoveIcon />
                      </IconButton>
                    </ListItem>
                  ))}
                </List>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Investigations Ordered</Typography>
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={addInvestigation}
                    size="small"
                  >
                    Add Investigation
                  </Button>
                </Box>
                <List>
                  {consultationData.investigationsOrdered.map((inv, index) => (
                    <ListItem key={index} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, mb: 1 }}>
                      <ListItemText
                        primary={inv.name}
                        secondary={inv.urgency}
                      />
                      <IconButton size="small" onClick={() => console.log('Remove investigation')}>
                        <RemoveIcon />
                      </IconButton>
                    </ListItem>
                  ))}
                </List>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderFollowUpSummary = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Follow-up Instructions
            </Typography>
            <TextField
              fullWidth
              label="Follow-up Date"
              type="date"
              value={consultationData.followUpDate}
              onChange={(e) => handleInputChange('followUpDate', e.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Follow-up Instructions"
              multiline
              rows={4}
              value={consultationData.followUpInstructions}
              onChange={(e) => handleInputChange('followUpInstructions', e.target.value)}
              placeholder="Instructions for follow-up care"
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Patient Education"
              multiline
              rows={3}
              value={consultationData.patientEducation}
              onChange={(e) => handleInputChange('patientEducation', e.target.value)}
              placeholder="Patient education and counseling provided"
            />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Consultation Summary
            </Typography>
            <TextField
              fullWidth
              label="Clinical Notes"
              multiline
              rows={4}
              value={consultationData.clinicalNotes}
              onChange={(e) => handleInputChange('clinicalNotes', e.target.value)}
              placeholder="Summary of clinical findings and decisions"
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Discharge Instructions"
              multiline
              rows={3}
              value={consultationData.dischargeInstructions}
              onChange={(e) => handleInputChange('dischargeInstructions', e.target.value)}
              placeholder="Instructions for patient after discharge"
            />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Consultation Outcome
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Consultation Outcome</InputLabel>
                  <Select
                    value={consultationData.consultationOutcome}
                    label="Consultation Outcome"
                    onChange={(e) => handleInputChange('consultationOutcome', e.target.value)}
                  >
                    <MenuItem value="Improved">Improved</MenuItem>
                    <MenuItem value="Stable">Stable</MenuItem>
                    <MenuItem value="Worsened">Worsened</MenuItem>
                    <MenuItem value="Referred">Referred</MenuItem>
                    <MenuItem value="Admitted">Admitted</MenuItem>
                    <MenuItem value="Discharged">Discharged</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Consultation Fee"
                  type="number"
                  value={consultationData.consultationFee}
                  onChange={(e) => handleInputChange('consultationFee', e.target.value)}
                  InputProps={{ startAdornment: '₹' }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Total Charges"
                  type="number"
                  value={consultationData.totalCharges}
                  InputProps={{ readOnly: true, startAdornment: '₹' }}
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
        return renderPatientHistory();
      case 1:
        return renderPhysicalExamination();
      case 2:
        return renderVitalSigns();
      case 3:
        return renderDiagnosis();
      case 4:
        return renderTreatmentPlan();
      case 5:
        return renderFollowUpSummary();
      default:
        return 'Unknown step';
    }
  };

  const handleNext = () => {
    setConsultationStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setConsultationStep((prevStep) => prevStep - 1);
  };

  const handleSaveConsultation = () => {
    console.log('Saving consultation:', consultationData);
    // In real app: API call to save consultation
  };

  const handleCompleteConsultation = () => {
    console.log('Completing consultation:', consultationData);
    // In real app: API call to complete consultation and update appointment status
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ConsultationIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              OPD CONSULTATION
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <FeatureFlag flag="VOICE_TO_TEXT_TRANSCRIPTION">
              <Button
                variant={voiceRecording ? 'contained' : 'outlined'}
                startIcon={<VoiceIcon />}
                onClick={() => setVoiceRecording(!voiceRecording)}
                color={voiceRecording ? 'error' : 'primary'}
              >
                {voiceRecording ? 'Stop Recording' : 'Voice Notes'}
              </Button>
            </FeatureFlag>
            <Button
              variant="outlined"
              startIcon={<SaveIcon />}
              onClick={handleSaveConsultation}
            >
              Save Draft
            </Button>
            <Button
              variant="contained"
              startIcon={<CompleteIcon />}
              onClick={handleCompleteConsultation}
            >
              Complete Consultation
            </Button>
          </Box>
        </Box>

        {/* Patient Header */}
        {renderPatientHeader()}

        {/* Consultation Stepper */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stepper activeStep={consultationStep} orientation="horizontal">
              {consultationSteps.map((label, index) => (
                <Step key={label}>
                  <StepLabel
                    onClick={() => setConsultationStep(index)}
                    sx={{ cursor: 'pointer' }}
                  >
                    {label}
                  </StepLabel>
                </Step>
              ))}
            </Stepper>
          </CardContent>
        </Card>

        {/* Step Content */}
        <Box sx={{ mb: 3 }}>
          {getStepContent(consultationStep)}
        </Box>

        {/* Navigation Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button
            disabled={consultationStep === 0}
            onClick={handleBack}
          >
            Back
          </Button>
          <Button
            variant="contained"
            onClick={consultationStep === consultationSteps.length - 1 ? handleCompleteConsultation : handleNext}
          >
            {consultationStep === consultationSteps.length - 1 ? 'Complete Consultation' : 'Next'}
          </Button>
        </Box>
      </Box>
    </MainLayout>
  );
};

export default ConsultationPage;