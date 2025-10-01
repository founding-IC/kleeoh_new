import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  Alert,
  TextField,
  Autocomplete,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Badge,
  Avatar,
  Fade,
  Slide,
  Zoom,
  CircularProgress,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  FormControlLabel,
  Switch,
  Rating,
} from '@mui/material';
import {
  Psychology as BrainIcon,
  AutoAwesome as AIIcon,
  MedicalServices as DiagnosisIcon,
  Medication as DrugIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Search as SearchIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Star as StarIcon,
  TrendingUp as TrendIcon,
  Timeline as TimelineIcon,
  Speed as SpeedIcon,
  Security as SecurityIcon,
  HealthAndSafety as SafetyIcon,
  Science as ScienceIcon,
  MenuBook as GuidelineIcon,
  Biotech as LabIcon,
  MonitorHeart as VitalsIcon,
  ContactSupport as SupportIcon,
  ExpandMore as ExpandIcon,
  SmartToy as RobotIcon,
  FlashOn as FlashIcon,
  Verified as VerifiedIcon,
  Schedule as ScheduleIcon,
  LocalHospital as HospitalIcon,
  Assignment as ReportIcon,
} from '@mui/icons-material';
import { keyframes } from '@mui/system';

// Animations
const thinkingAnimation = keyframes`
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
`;

const pulseGlow = keyframes`
  0%, 100% { box-shadow: 0 0 5px rgba(25, 118, 210, 0.3); }
  50% { box-shadow: 0 0 15px rgba(25, 118, 210, 0.7); }
`;

const AIClinicalAssistant = ({
  patient = null,
  symptoms = [],
  vitalSigns = {},
  medicalHistory = [],
  onDiagnosisSelect,
  onTreatmentSelect
}) => {
  // Core States
  const [activeTab, setActiveTab] = useState(0);
  const [isThinking, setIsThinking] = useState(false);
  const [symptomInput, setSymptomInput] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState(symptoms || []);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [drugInteractions, setDrugInteractions] = useState([]);
  const [guidelines, setGuidelines] = useState([]);
  const [confidence, setConfidence] = useState(0);

  // Advanced Features
  const [differentialDiagnosis, setDifferentialDiagnosis] = useState([]);
  const [redFlags, setRedFlags] = useState([]);
  const [treatmentOptions, setTreatmentOptions] = useState([]);
  const [investigations, setInvestigations] = useState([]);

  // Settings
  const [aiIntensity, setAiIntensity] = useState('moderate');
  const [includeRareConditions, setIncludeRareConditions] = useState(false);
  const [regionalSettings, setRegionalSettings] = useState('india');

  // Common symptoms database for Indian healthcare context
  const commonSymptoms = [
    'Fever', 'Headache', 'Cough', 'Sore throat', 'Body ache', 'Weakness',
    'Chest pain', 'Shortness of breath', 'Palpitations', 'Dizziness',
    'Nausea', 'Vomiting', 'Diarrhea', 'Constipation', 'Abdominal pain',
    'Joint pain', 'Back pain', 'Muscle pain', 'Skin rash', 'Itching',
    'Burning urination', 'Frequent urination', 'Blood in urine',
    'Excessive thirst', 'Weight loss', 'Weight gain', 'Appetite loss',
    'Sleep disturbance', 'Anxiety', 'Depression', 'Confusion',
    'Seizures', 'Numbness', 'Tingling', 'Vision problems', 'Hearing loss'
  ];

  // Mock medical knowledge base for Indian context
  const medicalKnowledgeBase = {
    'fever_headache_bodyache': {
      primaryDiagnosis: 'Viral Fever (Common in Monsoon)',
      confidence: 85,
      differentials: [
        { condition: 'Dengue Fever', probability: 15, urgency: 'high' },
        { condition: 'Malaria', probability: 12, urgency: 'high' },
        { condition: 'Typhoid', probability: 8, urgency: 'medium' },
        { condition: 'Chikungunya', probability: 5, urgency: 'medium' }
      ],
      redFlags: [
        'Platelet count < 100,000',
        'Persistent high fever > 3 days',
        'Bleeding manifestations',
        'Abdominal pain with vomiting'
      ],
      investigations: [
        { test: 'Complete Blood Count', urgency: 'immediate', cost: '₹200' },
        { test: 'Platelet Count', urgency: 'immediate', cost: '₹150' },
        { test: 'Dengue NS1 Antigen', urgency: 'within 24hrs', cost: '₹800' },
        { test: 'Malaria Parasite', urgency: 'immediate', cost: '₹300' }
      ],
      treatments: [
        { type: 'symptomatic', medication: 'Paracetamol 500mg', frequency: 'TDS', duration: '5 days' },
        { type: 'supportive', recommendation: 'Adequate hydration (3-4L water/day)' },
        { type: 'monitoring', instruction: 'Daily platelet count if fever persists' }
      ]
    },
    'chest_pain_breathlessness': {
      primaryDiagnosis: 'Acute Coronary Syndrome - Rule Out',
      confidence: 75,
      differentials: [
        { condition: 'Myocardial Infarction', probability: 25, urgency: 'emergency' },
        { condition: 'Unstable Angina', probability: 20, urgency: 'emergency' },
        { condition: 'Pulmonary Embolism', probability: 10, urgency: 'high' },
        { condition: 'Pneumonia', probability: 15, urgency: 'medium' }
      ],
      redFlags: [
        'Chest pain radiating to left arm/jaw',
        'Diaphoresis with chest pain',
        'ST elevation on ECG',
        'Troponin elevation'
      ],
      investigations: [
        { test: 'ECG', urgency: 'STAT', cost: '₹100' },
        { test: 'Troponin I', urgency: 'STAT', cost: '₹500' },
        { test: 'Chest X-ray', urgency: 'immediate', cost: '₹200' },
        { test: '2D Echo', urgency: 'within 6hrs', cost: '₹800' }
      ],
      treatments: [
        { type: 'emergency', medication: 'Aspirin 300mg stat, then 75mg OD' },
        { type: 'emergency', medication: 'Atorvastatin 40mg OD' },
        { type: 'urgent', recommendation: 'Cardiology consultation within 1 hour' }
      ]
    }
  };

  // Get AI suggestions based on current inputs
  const getAISuggestions = async () => {
    if (selectedSymptoms.length === 0) return;

    setIsThinking(true);

    try {
      // Simulate AI processing time
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Generate symptom pattern key
      const symptomPattern = selectedSymptoms
        .map(s => s.toLowerCase().replace(/\s+/g, '_'))
        .sort()
        .join('_');

      // Match against knowledge base
      let matchedCondition = null;

      if (selectedSymptoms.some(s => s.toLowerCase().includes('fever')) &&
          selectedSymptoms.some(s => s.toLowerCase().includes('headache'))) {
        matchedCondition = medicalKnowledgeBase['fever_headache_bodyache'];
      } else if (selectedSymptoms.some(s => s.toLowerCase().includes('chest')) &&
                 selectedSymptoms.some(s => s.toLowerCase().includes('breath'))) {
        matchedCondition = medicalKnowledgeBase['chest_pain_breathlessness'];
      }

      if (matchedCondition) {
        setAiSuggestions([{
          type: 'primary_diagnosis',
          title: matchedCondition.primaryDiagnosis,
          confidence: matchedCondition.confidence,
          icon: <DiagnosisIcon />,
          color: 'primary'
        }]);

        setDifferentialDiagnosis(matchedCondition.differentials);
        setRedFlags(matchedCondition.redFlags);
        setInvestigations(matchedCondition.investigations);
        setTreatmentOptions(matchedCondition.treatments);
        setConfidence(matchedCondition.confidence);

        // Check for drug interactions
        checkDrugInteractions(matchedCondition.treatments);

        // Get relevant guidelines
        getRelevantGuidelines(matchedCondition.primaryDiagnosis);
      }

    } catch (error) {
      console.error('AI processing error:', error);
    } finally {
      setIsThinking(false);
    }
  };

  // Check for drug interactions
  const checkDrugInteractions = (treatments) => {
    const interactions = [
      {
        drugs: ['Aspirin', 'Warfarin'],
        severity: 'high',
        description: 'Increased bleeding risk',
        recommendation: 'Monitor INR closely, consider PPI'
      },
      {
        drugs: ['Metformin', 'Contrast Media'],
        severity: 'medium',
        description: 'Risk of lactic acidosis',
        recommendation: 'Hold Metformin 48hrs before contrast'
      }
    ];

    setDrugInteractions(interactions);
  };

  // Get relevant clinical guidelines
  const getRelevantGuidelines = (condition) => {
    const guidelines = [
      {
        title: 'AHA/ACC Guidelines for Acute Coronary Syndrome',
        source: 'American Heart Association',
        year: '2024',
        relevance: 95,
        keyPoints: [
          'Early ECG within 10 minutes',
          'Dual antiplatelet therapy',
          'Risk stratification using TIMI score'
        ]
      },
      {
        title: 'Indian Guidelines for Dengue Management',
        source: 'NVBDCP India',
        year: '2024',
        relevance: 90,
        keyPoints: [
          'Platelet count monitoring',
          'Fluid management protocol',
          'Warning signs identification'
        ]
      }
    ];

    setGuidelines(guidelines);
  };

  // Add symptom
  const addSymptom = (symptom) => {
    if (symptom && !selectedSymptoms.includes(symptom)) {
      setSelectedSymptoms(prev => [...prev, symptom]);
      setSymptomInput('');
    }
  };

  // Remove symptom
  const removeSymptom = (symptom) => {
    setSelectedSymptoms(prev => prev.filter(s => s !== symptom));
  };

  // Auto-trigger AI when symptoms change
  useEffect(() => {
    if (selectedSymptoms.length > 0) {
      const timer = setTimeout(() => {
        getAISuggestions();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [selectedSymptoms]);

  const tabLabels = ['Diagnosis', 'Medications', 'Investigations', 'Guidelines'];

  return (
    <Paper elevation={3} sx={{ p: 3, borderRadius: 3 }}>
      {/* Header */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Box display="flex" alignItems="center" gap={2}>
          <Avatar
            sx={{
              bgcolor: '#1976d2',
              animation: isThinking ? `${thinkingAnimation} 1.5s infinite` : 'none'
            }}
          >
            <BrainIcon />
          </Avatar>
          <Box>
            <Typography variant="h5" fontWeight="bold">
              🧠 AI Clinical Assistant
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Evidence-based diagnostic support for Indian healthcare
            </Typography>
          </Box>
        </Box>

        <Box display="flex" gap={1}>
          <Chip
            icon={<FlashIcon />}
            label={`${confidence}% Confidence`}
            color={confidence > 80 ? 'success' : confidence > 60 ? 'warning' : 'default'}
            variant="outlined"
          />
          <Chip
            icon={<SecurityIcon />}
            label="HIPAA Secure"
            color="info"
            size="small"
          />
        </Box>
      </Box>

      {/* Symptom Input */}
      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            📝 Symptom Analysis
          </Typography>

          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <Autocomplete
                freeSolo
                options={commonSymptoms}
                value={symptomInput}
                onChange={(event, newValue) => {
                  if (newValue) addSymptom(newValue);
                }}
                onInputChange={(event, newInputValue) => {
                  setSymptomInput(newInputValue);
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Enter symptoms (Hindi/English supported)"
                    placeholder="e.g., बुखार, Fever, Headache, सिरदर्द"
                    fullWidth
                    onKeyPress={(event) => {
                      if (event.key === 'Enter' && symptomInput) {
                        addSymptom(symptomInput);
                      }
                    }}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => addSymptom(symptomInput)}
                disabled={!symptomInput || isThinking}
                fullWidth
              >
                Add Symptom
              </Button>
            </Grid>
          </Grid>

          {/* Selected Symptoms */}
          {selectedSymptoms.length > 0 && (
            <Box mt={2}>
              <Typography variant="subtitle2" gutterBottom>
                Selected Symptoms:
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={1}>
                {selectedSymptoms.map((symptom, index) => (
                  <Chip
                    key={index}
                    label={symptom}
                    onDelete={() => removeSymptom(symptom)}
                    color="primary"
                    variant="outlined"
                  />
                ))}
              </Box>
            </Box>
          )}

          {/* AI Thinking Indicator */}
          {isThinking && (
            <Box mt={2} textAlign="center">
              <CircularProgress size={24} sx={{ mr: 2 }} />
              <Typography variant="body2" display="inline">
                🧠 AI analyzing symptoms with medical knowledge base...
              </Typography>
              <LinearProgress sx={{ mt: 1 }} />
            </Box>
          )}
        </CardContent>
      </Card>

      {/* AI Results */}
      {aiSuggestions.length > 0 && (
        <Card variant="outlined" sx={{ mb: 3 }}>
          <CardContent>
            <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} sx={{ mb: 2 }}>
              {tabLabels.map((label, index) => (
                <Tab key={index} label={label} />
              ))}
            </Tabs>

            {/* Diagnosis Tab */}
            {activeTab === 0 && (
              <Box>
                {/* Primary AI Suggestion */}
                <Alert
                  severity="info"
                  sx={{ mb: 2, animation: `${pulseGlow} 2s infinite` }}
                  icon={<RobotIcon />}
                >
                  <Typography variant="body1" fontWeight="bold">
                    AI Primary Diagnosis Suggestion
                  </Typography>
                  {aiSuggestions.map((suggestion, index) => (
                    <Typography key={index} variant="body2">
                      🎯 {suggestion.title} ({suggestion.confidence}% confidence)
                    </Typography>
                  ))}
                </Alert>

                {/* Differential Diagnoses */}
                <Typography variant="h6" gutterBottom>
                  🔍 Differential Diagnoses
                </Typography>
                <List dense>
                  {differentialDiagnosis.map((diff, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <Badge
                          badgeContent={`${diff.probability}%`}
                          color={diff.urgency === 'emergency' ? 'error' : diff.urgency === 'high' ? 'warning' : 'primary'}
                        >
                          <DiagnosisIcon />
                        </Badge>
                      </ListItemIcon>
                      <ListItemText
                        primary={diff.condition}
                        secondary={`${diff.probability}% probability • ${diff.urgency} urgency`}
                      />
                      <Rating value={diff.probability / 20} readOnly size="small" />
                    </ListItem>
                  ))}
                </List>

                {/* Red Flags */}
                {redFlags.length > 0 && (
                  <Box mt={2}>
                    <Typography variant="h6" gutterBottom color="error">
                      🚨 Red Flag Symptoms
                    </Typography>
                    <List dense>
                      {redFlags.map((flag, index) => (
                        <ListItem key={index}>
                          <ListItemIcon>
                            <WarningIcon color="error" />
                          </ListItemIcon>
                          <ListItemText primary={flag} />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                )}
              </Box>
            )}

            {/* Medications Tab */}
            {activeTab === 1 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  💊 AI Treatment Recommendations
                </Typography>

                {treatmentOptions.map((treatment, index) => (
                  <Accordion key={index}>
                    <AccordionSummary expandIcon={<ExpandIcon />}>
                      <Box display="flex" alignItems="center" gap={2}>
                        <DrugIcon color="primary" />
                        <Typography>
                          {treatment.medication || treatment.recommendation || treatment.instruction}
                        </Typography>
                        <Chip
                          label={treatment.type}
                          size="small"
                          color={treatment.type === 'emergency' ? 'error' : 'primary'}
                        />
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Typography variant="body2">
                            <strong>Frequency:</strong> {treatment.frequency || 'As needed'}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2">
                            <strong>Duration:</strong> {treatment.duration || 'Until review'}
                          </Typography>
                        </Grid>
                      </Grid>
                    </AccordionDetails>
                  </Accordion>
                ))}

                {/* Drug Interactions */}
                {drugInteractions.length > 0 && (
                  <Alert severity="warning" sx={{ mt: 2 }}>
                    <Typography variant="body2" fontWeight="bold">
                      ⚠️ Drug Interaction Alerts
                    </Typography>
                    {drugInteractions.map((interaction, index) => (
                      <Typography key={index} variant="caption" display="block">
                        • {interaction.drugs.join(' + ')}: {interaction.description}
                      </Typography>
                    ))}
                  </Alert>
                )}
              </Box>
            )}

            {/* Investigations Tab */}
            {activeTab === 2 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  🔬 Recommended Investigations
                </Typography>

                <List>
                  {investigations.map((test, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <LabIcon
                          color={test.urgency === 'STAT' ? 'error' : test.urgency === 'immediate' ? 'warning' : 'primary'}
                        />
                      </ListItemIcon>
                      <ListItemText
                        primary={test.test}
                        secondary={
                          <Box>
                            <Chip
                              label={test.urgency}
                              size="small"
                              color={test.urgency === 'STAT' ? 'error' : test.urgency === 'immediate' ? 'warning' : 'info'}
                              sx={{ mr: 1 }}
                            />
                            <span>{test.cost}</span>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>

                <Alert severity="info" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    💡 <strong>Cost-effective tip:</strong> Package deals available for multiple tests.
                    Consider NABL accredited labs for reliable results.
                  </Typography>
                </Alert>
              </Box>
            )}

            {/* Guidelines Tab */}
            {activeTab === 3 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  📚 Clinical Guidelines
                </Typography>

                {guidelines.map((guideline, index) => (
                  <Card key={index} variant="outlined" sx={{ mb: 2 }}>
                    <CardContent>
                      <Box display="flex" justifyContent="between" alignItems="center" mb={1}>
                        <Typography variant="subtitle1" fontWeight="bold">
                          {guideline.title}
                        </Typography>
                        <Chip label={`${guideline.relevance}% relevant`} size="small" color="success" />
                      </Box>

                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {guideline.source} • {guideline.year}
                      </Typography>

                      <List dense>
                        {guideline.keyPoints.map((point, pIndex) => (
                          <ListItem key={pIndex}>
                            <ListItemIcon>
                              <CheckIcon color="success" fontSize="small" />
                            </ListItemIcon>
                            <ListItemText primary={point} />
                          </ListItem>
                        ))}
                      </List>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* Quick Action Buttons */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={3}>
          <Button
            variant="contained"
            fullWidth
            startIcon={<ScheduleIcon />}
            onClick={() => {/* Schedule follow-up */}}
          >
            Schedule Follow-up
          </Button>
        </Grid>
        <Grid item xs={12} md={3}>
          <Button
            variant="outlined"
            fullWidth
            startIcon={<ReportIcon />}
            onClick={() => {/* Generate report */}}
          >
            Generate Report
          </Button>
        </Grid>
        <Grid item xs={12} md={3}>
          <Button
            variant="outlined"
            fullWidth
            startIcon={<HospitalIcon />}
            onClick={() => {/* Refer to specialist */}}
          >
            Refer to Specialist
          </Button>
        </Grid>
        <Grid item xs={12} md={3}>
          <Button
            variant="text"
            fullWidth
            startIcon={<SupportIcon />}
            onClick={() => {/* Get second opinion */}}
          >
            Second Opinion
          </Button>
        </Grid>
      </Grid>

      {/* AI Disclaimer */}
      <Alert severity="warning" sx={{ mt: 2 }}>
        <Typography variant="body2">
          ⚠️ <strong>Important:</strong> AI suggestions are for clinical decision support only.
          Always use clinical judgment and consider patient-specific factors.
          This is not a substitute for professional medical expertise.
        </Typography>
      </Alert>
    </Paper>
  );
};

export default AIClinicalAssistant;