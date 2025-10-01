/**
 * Enhanced OPD Consultation Page for Kleeoh Enterprise Medical Platform
 * Advanced consultation with AI-assisted diagnosis workflow and treatment planning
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
  Avatar,
  Badge,
  Stack,
  Autocomplete,
  LinearProgress,
  Tooltip,
  Switch
} from '@mui/material';
import {
  Assignment as ConsultationIcon,
  Person as PersonIcon,
  Psychology as AIIcon,
  MedicalServices as TreatmentIcon,
  Science as LabIcon,
  Save as SaveIcon,
  Print as PrintIcon,
  VoiceChat as VoiceIcon,
  Camera as PhotoIcon,
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Schedule as ScheduleIcon,
  Healing as PrescriptionIcon,
  MonitorHeart as VitalIcon,
  BiotechOutlined as DiagnosisIcon,
  TaskAlt as CompleteIcon,
  Search as SearchIcon,
  Timeline as TimelineIcon,
  Assessment as AssessmentIcon,
  LocalPharmacy as PharmacyIcon,
  Send as SendIcon,
  Star as StarIcon,
  TrendingUp as TrendIcon,
  Lightbulb as InsightIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const EnhancedConsultationPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  const [currentStep, setCurrentStep] = useState(0);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [aiAssistanceEnabled, setAiAssistanceEnabled] = useState(true);

  const [consultationData, setConsultationData] = useState({
    // Patient Information
    patientId: '',
    appointmentId: '',

    // Consultation Basic Info
    consultationDate: new Date().toISOString().split('T')[0],
    consultationTime: new Date().toTimeString().slice(0, 5),
    consultationType: 'OPD',
    priority: 'Normal',

    // Chief Complaint
    chiefComplaint: '',
    historyOfPresentIllness: '',
    duration: '',
    onsetType: 'Gradual',
    severity: 'Mild',

    // Medical History
    pastMedicalHistory: '',
    pastSurgicalHistory: '',
    familyHistory: '',
    socialHistory: '',
    allergies: '',
    currentMedications: [],

    // Physical Examination
    generalAppearance: '',
    vitalSigns: {
      temperature: '',
      bloodPressure: '',
      pulse: '',
      respiratoryRate: '',
      oxygenSaturation: '',
      height: '',
      weight: '',
      bmi: ''
    },
    systemicExamination: {
      cardiovascular: '',
      respiratory: '',
      gastrointestinal: '',
      neurological: '',
      musculoskeletal: '',
      dermatological: ''
    },

    // Diagnosis & Assessment
    provisionalDiagnosis: [],
    differentialDiagnosis: [],
    finalDiagnosis: [],
    icdCodes: [],

    // AI Insights
    aiSuggestions: {
      diagnosisConfidence: 0,
      suggestedDiagnoses: [],
      riskFactors: [],
      recommendedTests: [],
      drugInteractions: [],
      alerts: []
    },

    // Treatment Plan
    treatmentPlan: {
      immediate: '',
      shortTerm: '',
      longTerm: '',
      lifestyle: '',
      followUp: ''
    },

    // Investigations
    investigationsOrdered: [],
    investigationResults: [],

    // Medications
    prescriptions: [],

    // Follow-up
    followUpRequired: true,
    followUpDate: '',
    followUpInstructions: '',

    // Consultation Notes
    clinicalNotes: '',
    doctorNotes: '',
    patientEducation: '',

    // Quality Metrics
    consultationDuration: 0,
    patientSatisfaction: 0,
    completenessScore: 0
  });

  // Mock data
  const mockPatient = {
    id: 1,
    uhid: 'KLE18556',
    name: 'AMIT RAO',
    age: 45,
    gender: 'Male',
    mobile: '9876543210',
    lastVisit: '2025-09-20',
    allergies: ['Penicillin', 'Sulfa drugs'],
    chronicConditions: ['Hypertension', 'Diabetes Type 2'],
    currentMedications: ['Metformin 500mg BD', 'Amlodipine 5mg OD']
  };

  const steps = [
    { label: 'Patient & Chief Complaint', icon: <PersonIcon /> },
    { label: 'History & Examination', icon: <VitalIcon /> },
    { label: 'AI-Assisted Diagnosis', icon: <AIIcon /> },
    { label: 'Treatment Planning', icon: <TreatmentIcon /> },
    { label: 'Prescriptions & Orders', icon: <PrescriptionIcon /> },
    { label: 'Follow-up & Documentation', icon: <CompleteIcon /> }
  ];

  const diagnosisOptions = [
    { code: 'I10', name: 'Essential Hypertension', category: 'Cardiovascular' },
    { code: 'E11', name: 'Type 2 Diabetes Mellitus', category: 'Endocrine' },
    { code: 'J44', name: 'COPD', category: 'Respiratory' },
    { code: 'M79.9', name: 'Musculoskeletal Pain', category: 'Musculoskeletal' },
    { code: 'K30', name: 'Functional Dyspepsia', category: 'Gastrointestinal' }
  ];

  const medicineOptions = [
    { name: 'Paracetamol', strength: '500mg', form: 'Tablet' },
    { name: 'Metformin', strength: '500mg', form: 'Tablet' },
    { name: 'Amlodipine', strength: '5mg', form: 'Tablet' },
    { name: 'Omeprazole', strength: '20mg', form: 'Capsule' },
    { name: 'Aspirin', strength: '75mg', form: 'Tablet' }
  ];

  const investigationOptions = [
    { code: 'CBC', name: 'Complete Blood Count', category: 'Hematology' },
    { code: 'FBS', name: 'Fasting Blood Sugar', category: 'Biochemistry' },
    { code: 'HbA1c', name: 'Glycated Hemoglobin', category: 'Biochemistry' },
    { code: 'ECG', name: 'Electrocardiogram', category: 'Cardiology' },
    { code: 'CXR', name: 'Chest X-Ray', category: 'Radiology' }
  ];

  const handleInputChange = (field, value) => {
    setConsultationData(prev => ({ ...prev, [field]: value }));
  };

  const handleNestedInputChange = (parent, field, value) => {
    setConsultationData(prev => ({
      ...prev,
      [parent]: { ...prev[parent], [field]: value }
    }));
  };

  const handleNext = () => {
    setCurrentStep(prev => prev + 1);
  };

  const handleBack = () => {
    setCurrentStep(prev => prev - 1);
  };

  const generateAISuggestions = () => {
    // Mock AI analysis
    const mockSuggestions = {
      diagnosisConfidence: 85,
      suggestedDiagnoses: [
        { name: 'Type 2 Diabetes Mellitus', confidence: 90, reasoning: 'Based on symptoms and history' },
        { name: 'Metabolic Syndrome', confidence: 75, reasoning: 'Multiple risk factors present' }
      ],
      riskFactors: ['Family history of diabetes', 'Obesity', 'Sedentary lifestyle'],
      recommendedTests: ['HbA1c', 'Fasting Lipid Profile', 'Microalbumin'],
      drugInteractions: [],
      alerts: ['Patient has documented allergy to Penicillin']
    };

    setConsultationData(prev => ({
      ...prev,
      aiSuggestions: mockSuggestions
    }));
  };

  const addDiagnosis = (diagnosis, type = 'provisional') => {
    const field = type === 'provisional' ? 'provisionalDiagnosis' :
                  type === 'differential' ? 'differentialDiagnosis' : 'finalDiagnosis';

    setConsultationData(prev => ({
      ...prev,
      [field]: [...prev[field], diagnosis]
    }));
  };

  const addMedication = (medication) => {
    const newPrescription = {
      ...medication,
      dosage: '1 tablet',
      frequency: 'BD',
      duration: '7 days',
      instructions: 'After meals'
    };

    setConsultationData(prev => ({
      ...prev,
      prescriptions: [...prev.prescriptions, newPrescription]
    }));
  };

  const renderPatientAndComplaint = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Patient Information
            </Typography>
            {mockPatient && (
              <Box sx={{ p: 2, bgcolor: 'info.light', borderRadius: 1, mb: 2 }}>
                <Grid container spacing={2}>
                  <Grid item xs={6} md={3}>
                    <Typography><strong>Name:</strong> {mockPatient.name}</Typography>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Typography><strong>UHID:</strong> {mockPatient.uhid}</Typography>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Typography><strong>Age:</strong> {mockPatient.age} years</Typography>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Typography><strong>Gender:</strong> {mockPatient.gender}</Typography>
                  </Grid>
                </Grid>
                <Box sx={{ mt: 1 }}>
                  <Typography variant="body2">
                    <strong>Known Allergies:</strong> {mockPatient.allergies.join(', ')}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Chronic Conditions:</strong> {mockPatient.chronicConditions.join(', ')}
                  </Typography>
                </Box>
              </Box>
            )}
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Chief Complaint
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Chief Complaint"
                  multiline
                  rows={3}
                  value={consultationData.chiefComplaint}
                  onChange={(e) => handleInputChange('chiefComplaint', e.target.value)}
                  placeholder="Patient's main concern or symptom"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="History of Present Illness"
                  multiline
                  rows={4}
                  value={consultationData.historyOfPresentIllness}
                  onChange={(e) => handleInputChange('historyOfPresentIllness', e.target.value)}
                  placeholder="Detailed history of the current complaint"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Duration"
                  value={consultationData.duration}
                  onChange={(e) => handleInputChange('duration', e.target.value)}
                  placeholder="e.g., 3 days, 2 weeks"
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Severity</InputLabel>
                  <Select
                    value={consultationData.severity}
                    label="Severity"
                    onChange={(e) => handleInputChange('severity', e.target.value)}
                  >
                    <MenuItem value="Mild">Mild</MenuItem>
                    <MenuItem value="Moderate">Moderate</MenuItem>
                    <MenuItem value="Severe">Severe</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Medical History Summary
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Past Medical History"
                  multiline
                  rows={2}
                  value={consultationData.pastMedicalHistory}
                  onChange={(e) => handleInputChange('pastMedicalHistory', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Current Medications"
                  multiline
                  rows={2}
                  value={mockPatient.currentMedications.join(', ')}
                  disabled
                  helperText="From patient records"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Known Allergies"
                  value={mockPatient.allergies.join(', ')}
                  disabled
                  helperText="From patient records"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderHistoryAndExamination = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Vital Signs
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Blood Pressure"
                  value={consultationData.vitalSigns.bloodPressure}
                  onChange={(e) => handleNestedInputChange('vitalSigns', 'bloodPressure', e.target.value)}
                  placeholder="120/80"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Pulse (bpm)"
                  value={consultationData.vitalSigns.pulse}
                  onChange={(e) => handleNestedInputChange('vitalSigns', 'pulse', e.target.value)}
                  placeholder="72"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Temperature (°F)"
                  value={consultationData.vitalSigns.temperature}
                  onChange={(e) => handleNestedInputChange('vitalSigns', 'temperature', e.target.value)}
                  placeholder="98.6"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="SpO2 (%)"
                  value={consultationData.vitalSigns.oxygenSaturation}
                  onChange={(e) => handleNestedInputChange('vitalSigns', 'oxygenSaturation', e.target.value)}
                  placeholder="98"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Weight (kg)"
                  value={consultationData.vitalSigns.weight}
                  onChange={(e) => handleNestedInputChange('vitalSigns', 'weight', e.target.value)}
                  placeholder="70"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Height (cm)"
                  value={consultationData.vitalSigns.height}
                  onChange={(e) => handleNestedInputChange('vitalSigns', 'height', e.target.value)}
                  placeholder="170"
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
              General Examination
            </Typography>
            <TextField
              fullWidth
              label="General Appearance"
              multiline
              rows={6}
              value={consultationData.generalAppearance}
              onChange={(e) => handleInputChange('generalAppearance', e.target.value)}
              placeholder="Patient appears comfortable, well-nourished, no acute distress"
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
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Cardiovascular System"
                  multiline
                  rows={3}
                  value={consultationData.systemicExamination.cardiovascular}
                  onChange={(e) => handleNestedInputChange('systemicExamination', 'cardiovascular', e.target.value)}
                  placeholder="Heart sounds, murmurs, edema"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Respiratory System"
                  multiline
                  rows={3}
                  value={consultationData.systemicExamination.respiratory}
                  onChange={(e) => handleNestedInputChange('systemicExamination', 'respiratory', e.target.value)}
                  placeholder="Breath sounds, chest movements"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Gastrointestinal System"
                  multiline
                  rows={3}
                  value={consultationData.systemicExamination.gastrointestinal}
                  onChange={(e) => handleNestedInputChange('systemicExamination', 'gastrointestinal', e.target.value)}
                  placeholder="Abdomen examination findings"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Neurological System"
                  multiline
                  rows={3}
                  value={consultationData.systemicExamination.neurological}
                  onChange={(e) => handleNestedInputChange('systemicExamination', 'neurological', e.target.value)}
                  placeholder="Mental status, reflexes, motor/sensory"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderAIAssistedDiagnosis = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AIIcon />
                AI-Assisted Diagnosis
              </Typography>
              <Button
                variant="contained"
                startIcon={<InsightIcon />}
                onClick={generateAISuggestions}
              >
                Generate AI Insights
              </Button>
            </Box>

            {consultationData.aiSuggestions.suggestedDiagnoses.length > 0 && (
              <Alert severity="info" sx={{ mb: 2 }}>
                AI Analysis Complete - Confidence Score: {consultationData.aiSuggestions.diagnosisConfidence}%
              </Alert>
            )}
          </CardContent>
        </Card>
      </Grid>

      {consultationData.aiSuggestions.suggestedDiagnoses.length > 0 && (
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                AI Suggested Diagnoses
              </Typography>
              <List>
                {consultationData.aiSuggestions.suggestedDiagnoses.map((diagnosis, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <DiagnosisIcon />
                    </ListItemIcon>
                    <ListItemText
                      primary={diagnosis.name}
                      secondary={
                        <Box>
                          <LinearProgress
                            variant="determinate"
                            value={diagnosis.confidence}
                            sx={{ width: '100%', mb: 0.5 }}
                          />
                          <Typography variant="caption">
                            Confidence: {diagnosis.confidence}% - {diagnosis.reasoning}
                          </Typography>
                        </Box>
                      }
                    />
                    <Button
                      size="small"
                      onClick={() => addDiagnosis(diagnosis.name, 'provisional')}
                    >
                      Add
                    </Button>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      )}

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Manual Diagnosis Entry
            </Typography>
            <Autocomplete
              options={diagnosisOptions}
              getOptionLabel={(option) => `${option.code} - ${option.name}`}
              renderOption={(props, option) => (
                <Box component="li" {...props}>
                  <Box>
                    <Typography variant="body2">{option.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {option.code} • {option.category}
                    </Typography>
                  </Box>
                </Box>
              )}
              renderInput={(params) => (
                <TextField {...params} label="Search ICD Diagnoses" />
              )}
              onChange={(event, newValue) => {
                if (newValue) {
                  addDiagnosis(`${newValue.code} - ${newValue.name}`, 'provisional');
                }
              }}
            />

            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Provisional Diagnoses
              </Typography>
              {consultationData.provisionalDiagnosis.map((diagnosis, index) => (
                <Chip
                  key={index}
                  label={diagnosis}
                  onDelete={() => {
                    setConsultationData(prev => ({
                      ...prev,
                      provisionalDiagnosis: prev.provisionalDiagnosis.filter((_, i) => i !== index)
                    }));
                  }}
                  sx={{ mr: 1, mb: 1 }}
                />
              ))}
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {consultationData.aiSuggestions.recommendedTests.length > 0 && (
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                AI Recommended Investigations
              </Typography>
              <Grid container spacing={1}>
                {consultationData.aiSuggestions.recommendedTests.map((test, index) => (
                  <Grid item key={index}>
                    <Chip
                      label={test}
                      variant="outlined"
                      color="primary"
                      onClick={() => {
                        setConsultationData(prev => ({
                          ...prev,
                          investigationsOrdered: [...prev.investigationsOrdered, test]
                        }));
                      }}
                    />
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      )}
    </Grid>
  );

  const renderTreatmentPlanning = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Treatment Plan
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Immediate Treatment"
                  multiline
                  rows={3}
                  value={consultationData.treatmentPlan.immediate}
                  onChange={(e) => handleNestedInputChange('treatmentPlan', 'immediate', e.target.value)}
                  placeholder="Immediate interventions required"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Short-term Plan (1-4 weeks)"
                  multiline
                  rows={3}
                  value={consultationData.treatmentPlan.shortTerm}
                  onChange={(e) => handleNestedInputChange('treatmentPlan', 'shortTerm', e.target.value)}
                  placeholder="Short-term management plan"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Long-term Plan (> 1 month)"
                  multiline
                  rows={3}
                  value={consultationData.treatmentPlan.longTerm}
                  onChange={(e) => handleNestedInputChange('treatmentPlan', 'longTerm', e.target.value)}
                  placeholder="Long-term management strategy"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Lifestyle Modifications"
                  multiline
                  rows={3}
                  value={consultationData.treatmentPlan.lifestyle}
                  onChange={(e) => handleNestedInputChange('treatmentPlan', 'lifestyle', e.target.value)}
                  placeholder="Diet, exercise, behavioral changes"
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
              Patient Education
            </Typography>
            <TextField
              fullWidth
              label="Patient Education & Counseling"
              multiline
              rows={4}
              value={consultationData.patientEducation}
              onChange={(e) => handleInputChange('patientEducation', e.target.value)}
              placeholder="Information provided to patient about condition, treatment, and prevention"
            />
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderPrescriptionsAndOrders = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">
                Prescriptions ({consultationData.prescriptions.length})
              </Typography>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => {
                  // Open medication search dialog
                }}
              >
                Add Medicine
              </Button>
            </Box>

            <Autocomplete
              options={medicineOptions}
              getOptionLabel={(option) => `${option.name} ${option.strength} ${option.form}`}
              renderInput={(params) => (
                <TextField {...params} label="Search Medicines" />
              )}
              onChange={(event, newValue) => {
                if (newValue) {
                  addMedication(newValue);
                }
              }}
              sx={{ mb: 2 }}
            />

            {consultationData.prescriptions.length > 0 && (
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
                    {consultationData.prescriptions.map((prescription, index) => (
                      <TableRow key={index}>
                        <TableCell>{prescription.name} {prescription.strength}</TableCell>
                        <TableCell>{prescription.dosage}</TableCell>
                        <TableCell>{prescription.frequency}</TableCell>
                        <TableCell>{prescription.duration}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Investigation Orders
            </Typography>
            <Autocomplete
              options={investigationOptions}
              getOptionLabel={(option) => `${option.name} (${option.code})`}
              renderOption={(props, option) => (
                <Box component="li" {...props}>
                  <Box>
                    <Typography variant="body2">{option.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {option.code} • {option.category}
                    </Typography>
                  </Box>
                </Box>
              )}
              renderInput={(params) => (
                <TextField {...params} label="Search Investigations" />
              )}
              onChange={(event, newValue) => {
                if (newValue) {
                  setConsultationData(prev => ({
                    ...prev,
                    investigationsOrdered: [...prev.investigationsOrdered, newValue.name]
                  }));
                }
              }}
            />

            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Ordered Investigations
              </Typography>
              {consultationData.investigationsOrdered.map((investigation, index) => (
                <Chip
                  key={index}
                  label={investigation}
                  onDelete={() => {
                    setConsultationData(prev => ({
                      ...prev,
                      investigationsOrdered: prev.investigationsOrdered.filter((_, i) => i !== index)
                    }));
                  }}
                  sx={{ mr: 1, mb: 1 }}
                />
              ))}
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderFollowUpAndDocumentation = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Follow-up Instructions
            </Typography>
            <FormControlLabel
              control={
                <Checkbox
                  checked={consultationData.followUpRequired}
                  onChange={(e) => handleInputChange('followUpRequired', e.target.checked)}
                />
              }
              label="Follow-up Required"
            />

            {consultationData.followUpRequired && (
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Follow-up Date"
                    type="date"
                    value={consultationData.followUpDate}
                    onChange={(e) => handleInputChange('followUpDate', e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Follow-up Instructions"
                    multiline
                    rows={3}
                    value={consultationData.followUpInstructions}
                    onChange={(e) => handleInputChange('followUpInstructions', e.target.value)}
                    placeholder="Specific instructions for follow-up visit"
                  />
                </Grid>
              </Grid>
            )}
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Clinical Notes
            </Typography>
            <TextField
              fullWidth
              label="Additional Clinical Notes"
              multiline
              rows={6}
              value={consultationData.clinicalNotes}
              onChange={(e) => handleInputChange('clinicalNotes', e.target.value)}
              placeholder="Any additional observations or notes"
            />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Consultation Summary
            </Typography>
            <Alert severity="success" sx={{ mb: 2 }}>
              Consultation completed successfully. All required fields have been filled.
            </Alert>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<SaveIcon />}
                onClick={() => console.log('Saving consultation:', consultationData)}
              >
                Save Consultation
              </Button>
              <Button
                variant="outlined"
                startIcon={<PrintIcon />}
                onClick={() => console.log('Print consultation')}
              >
                Print Summary
              </Button>
              <FeatureFlag flag="VOICE_TO_TEXT_TRANSCRIPTION">
                <Button
                  variant="outlined"
                  startIcon={<VoiceIcon />}
                  onClick={() => console.log('Voice transcription')}
                >
                  Voice Notes
                </Button>
              </FeatureFlag>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const getStepContent = (step) => {
    switch (step) {
      case 0: return renderPatientAndComplaint();
      case 1: return renderHistoryAndExamination();
      case 2: return renderAIAssistedDiagnosis();
      case 3: return renderTreatmentPlanning();
      case 4: return renderPrescriptionsAndOrders();
      case 5: return renderFollowUpAndDocumentation();
      default: return 'Unknown step';
    }
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ConsultationIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              ENHANCED CONSULTATION
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={aiAssistanceEnabled}
                  onChange={(e) => setAiAssistanceEnabled(e.target.checked)}
                />
              }
              label="AI Assistance"
            />
          </Box>
        </Box>

        {/* Progress Stepper */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stepper activeStep={currentStep} alternativeLabel>
              {steps.map((step, index) => (
                <Step key={step.label}>
                  <StepLabel icon={step.icon}>
                    {step.label}
                  </StepLabel>
                </Step>
              ))}
            </Stepper>
          </CardContent>
        </Card>

        {/* Step Content */}
        <Box sx={{ mb: 3 }}>
          {getStepContent(currentStep)}
        </Box>

        {/* Navigation Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button
            disabled={currentStep === 0}
            onClick={handleBack}
          >
            Back
          </Button>
          <Button
            variant="contained"
            onClick={currentStep === steps.length - 1 ? () => console.log('Complete') : handleNext}
          >
            {currentStep === steps.length - 1 ? 'Complete Consultation' : 'Next'}
          </Button>
        </Box>
      </Box>
    </MainLayout>
  );
};

export default EnhancedConsultationPage;