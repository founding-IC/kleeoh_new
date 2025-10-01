import React, { useState, useRef, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Tabs,
  Tab,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  Chip,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert,
  LinearProgress,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Badge,
  Tooltip,
  AppBar,
  Toolbar,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Drawer,
  Switch,
  FormControlLabel,
  Rating,
  Slider
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Psychology as AIIcon,
  CameraAlt as CameraIcon,
  Scanner as ScannerIcon,
  RecordVoiceOver as VoiceIcon,
  Image as ImageIcon,
  Description as DocumentIcon,
  Healing as DiagnosisIcon,
  MedicalServices as TreatmentIcon,
  Warning as AlertIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  CloudUpload as UploadIcon,
  Download as DownloadIcon,
  Send as SendIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Share as ShareIcon,
  Print as PrintIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Timeline as TimelineIcon,
  Assignment as ReportIcon,
  Science as LabIcon,
  LocalHospital as HospitalIcon,
  SmartToy as BotIcon,
  AutoAwesome as MagicIcon,
  DataUsage as AnalyticsIcon,
  Speed as PerformanceIcon,
  Security as SecurityIcon
} from '@mui/icons-material';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';

const AIIntegratedSystemPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedImage, setSelectedImage] = useState(null);
  const [ocrResults, setOcrResults] = useState(null);
  const [aiProcessing, setAiProcessing] = useState(false);
  const [voiceRecording, setVoiceRecording] = useState(false);
  const [clinicalRecommendations, setClinicalRecommendations] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const fileInputRef = useRef(null);

  // Mock data for AI system
  const mockPatients = [
    {
      id: 'PAT001',
      name: 'John Smith',
      age: 45,
      symptoms: ['Chest pain', 'Shortness of breath', 'Fatigue'],
      vitals: { bp: '140/90', pulse: 88, temp: 98.6, spo2: 96 },
      riskFactors: ['Hypertension', 'Smoking', 'Family history'],
      aiRiskScore: 7.2
    },
    {
      id: 'PAT002',
      name: 'Sarah Johnson',
      age: 32,
      symptoms: ['Abdominal pain', 'Nausea', 'Fever'],
      vitals: { bp: '120/80', pulse: 95, temp: 101.2, spo2: 98 },
      riskFactors: ['None'],
      aiRiskScore: 4.8
    }
  ];

  const mockOCRResults = {
    documentType: 'Lab Report',
    confidence: 0.94,
    extractedData: {
      patientName: 'John Smith',
      patientId: 'PAT001',
      testDate: '2024-03-15',
      tests: [
        { name: 'Hemoglobin', value: '12.5', unit: 'g/dL', normalRange: '13.8-17.2', status: 'Low' },
        { name: 'WBC Count', value: '7800', unit: '/μL', normalRange: '4500-11000', status: 'Normal' },
        { name: 'Creatinine', value: '1.8', unit: 'mg/dL', normalRange: '0.6-1.2', status: 'High' },
        { name: 'Glucose', value: '145', unit: 'mg/dL', normalRange: '70-100', status: 'High' }
      ]
    },
    aiInsights: [
      'Possible kidney dysfunction indicated by elevated creatinine',
      'Diabetes management may need adjustment based on glucose levels',
      'Anemia workup recommended for low hemoglobin'
    ]
  };

  const mockClinicalDecisions = [
    {
      id: 'CD001',
      category: 'Diagnosis Support',
      confidence: 0.87,
      recommendation: 'Consider acute coronary syndrome based on symptoms and risk factors',
      reasoning: 'Patient presents with chest pain, shortness of breath, and multiple cardiovascular risk factors',
      suggestedTests: ['ECG', 'Troponin levels', 'Chest X-ray'],
      urgency: 'High',
      references: ['AHA Guidelines 2023', 'ESC Guidelines']
    },
    {
      id: 'CD002',
      category: 'Treatment Suggestion',
      confidence: 0.92,
      recommendation: 'Initiate dual antiplatelet therapy and statin',
      reasoning: 'Evidence-based treatment for suspected ACS with high cardiovascular risk',
      suggestedMedications: ['Aspirin 81mg', 'Clopidogrel 75mg', 'Atorvastatin 40mg'],
      urgency: 'Medium',
      references: ['ACC/AHA Guidelines', 'Latest Meta-analysis']
    },
    {
      id: 'CD003',
      category: 'Drug Interaction Alert',
      confidence: 0.95,
      recommendation: 'Monitor for bleeding risk with current medication combination',
      reasoning: 'Patient on anticoagulant therapy - increased bleeding risk with antiplatelet agents',
      monitoring: ['INR levels', 'Bleeding assessment', 'Hemoglobin levels'],
      urgency: 'High',
      references: ['FDA Safety Alert', 'Clinical Pharmacology']
    }
  ];

  const mockAIAnalytics = {
    systemPerformance: {
      accuracy: 94.2,
      uptime: 99.8,
      responseTimes: 1.2,
      predictiveAccuracy: 87.5
    },
    usageStats: {
      ocrProcessed: 1547,
      clinicalDecisions: 892,
      voiceTranscriptions: 445,
      imageAnalyses: 267
    }
  };

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);
      setAiProcessing(true);
      // Simulate OCR processing
      setTimeout(() => {
        setOcrResults(mockOCRResults);
        setAiProcessing(false);
      }, 3000);
    }
  };

  const handleVoiceRecording = () => {
    setVoiceRecording(!voiceRecording);
    if (!voiceRecording) {
      // Simulate voice recording and transcription
      setTimeout(() => {
        setVoiceRecording(false);
        // Add transcribed text to clinical notes
      }, 5000);
    }
  };

  const OCRDocumentProcessingTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>
          AI-Powered OCR Document Processing
        </Typography>
      </Grid>

      {/* Upload Section */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Document Upload & Processing
            </Typography>
            <Box
              sx={{
                border: '2px dashed',
                borderColor: 'primary.main',
                borderRadius: 2,
                p: 4,
                textAlign: 'center',
                cursor: 'pointer',
                '&:hover': { backgroundColor: 'action.hover' }
              }}
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Upload Medical Document
              </Typography>
              <Typography color="text.secondary">
                Drag & drop or click to upload lab reports, prescriptions, medical records
              </Typography>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                style={{ display: 'none' }}
                accept="image/*,.pdf,.doc,.docx"
              />
            </Box>

            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                Supported Document Types
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={1}>
                {['Lab Reports', 'Prescriptions', 'Medical Records', 'X-Ray Reports', 'Discharge Summaries'].map((type) => (
                  <Chip key={type} label={type} size="small" variant="outlined" />
                ))}
              </Box>
            </Box>

            {aiProcessing && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="body2" gutterBottom>
                  Processing document with AI...
                </Typography>
                <LinearProgress />
              </Box>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* OCR Results */}
      <Grid item xs={12} md={6}>
        {ocrResults ? (
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  OCR Results - {ocrResults.documentType}
                </Typography>
                <Chip
                  label={`${(ocrResults.confidence * 100).toFixed(1)}% Confidence`}
                  color="success"
                  size="small"
                />
              </Box>

              <Typography variant="subtitle2" gutterBottom>
                Extracted Information
              </Typography>
              <Typography>Patient: {ocrResults.extractedData.patientName}</Typography>
              <Typography>ID: {ocrResults.extractedData.patientId}</Typography>
              <Typography>Date: {ocrResults.extractedData.testDate}</Typography>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" gutterBottom>
                Test Results
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Test</TableCell>
                      <TableCell>Value</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {ocrResults.extractedData.tests.map((test, index) => (
                      <TableRow key={index}>
                        <TableCell>{test.name}</TableCell>
                        <TableCell>{test.value} {test.unit}</TableCell>
                        <TableCell>
                          <Chip
                            label={test.status}
                            size="small"
                            color={test.status === 'Normal' ? 'success' :
                                  test.status === 'High' ? 'error' : 'warning'}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" gutterBottom>
                AI Clinical Insights
              </Typography>
              <List>
                {ocrResults.aiInsights.map((insight, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <AIIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText primary={insight} />
                  </ListItem>
                ))}
              </List>

              <Box sx={{ mt: 2 }}>
                <Button variant="contained" size="small" sx={{ mr: 1 }}>
                  Add to Patient Record
                </Button>
                <Button variant="outlined" size="small">
                  Export Results
                </Button>
              </Box>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="center" alignItems="center" minHeight={300}>
                <Typography variant="h6" color="text.secondary">
                  Upload a document to see OCR results
                </Typography>
              </Box>
            </CardContent>
          </Card>
        )}
      </Grid>

      {/* Processing History */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Recent OCR Processing History
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Document Type</TableCell>
                    <TableCell>Patient</TableCell>
                    <TableCell>Processed Date</TableCell>
                    <TableCell>Confidence</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[
                    { type: 'Lab Report', patient: 'John Smith', date: '2024-03-15', confidence: 94, status: 'Completed' },
                    { type: 'Prescription', patient: 'Sarah Johnson', date: '2024-03-14', confidence: 97, status: 'Completed' },
                    { type: 'X-Ray Report', patient: 'Mike Wilson', date: '2024-03-13', confidence: 89, status: 'Review Required' },
                    { type: 'Discharge Summary', patient: 'Lisa Brown', date: '2024-03-12', confidence: 92, status: 'Completed' }
                  ].map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.type}</TableCell>
                      <TableCell>{item.patient}</TableCell>
                      <TableCell>{item.date}</TableCell>
                      <TableCell>{item.confidence}%</TableCell>
                      <TableCell>
                        <Chip
                          label={item.status}
                          size="small"
                          color={item.status === 'Completed' ? 'success' : 'warning'}
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small">
                          <ViewIcon />
                        </IconButton>
                        <IconButton size="small">
                          <EditIcon />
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

  const ClinicalDecisionSupportTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>
          AI Clinical Decision Support System
        </Typography>
      </Grid>

      {/* Patient Selection */}
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Patient Assessment
            </Typography>
            <List>
              {mockPatients.map((patient) => (
                <ListItem
                  key={patient.id}
                  button
                  selected={selectedPatient?.id === patient.id}
                  onClick={() => setSelectedPatient(patient)}
                  sx={{ border: 1, borderColor: 'divider', mb: 1, borderRadius: 1 }}
                >
                  <ListItemText
                    primary={patient.name}
                    secondary={`Age: ${patient.age} • Risk Score: ${patient.aiRiskScore}/10`}
                  />
                  <Chip
                    label={patient.aiRiskScore >= 7 ? 'High Risk' : patient.aiRiskScore >= 4 ? 'Medium Risk' : 'Low Risk'}
                    size="small"
                    color={patient.aiRiskScore >= 7 ? 'error' : patient.aiRiskScore >= 4 ? 'warning' : 'success'}
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Clinical Recommendations */}
      <Grid item xs={12} md={8}>
        {selectedPatient ? (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                AI Clinical Recommendations - {selectedPatient.name}
              </Typography>

              <Alert severity="info" sx={{ mb: 3 }}>
                AI Risk Assessment Score: {selectedPatient.aiRiskScore}/10
                {selectedPatient.aiRiskScore >= 7 && ' - Immediate attention recommended'}
              </Alert>

              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    Current Symptoms
                  </Typography>
                  <Box display="flex" flexWrap="wrap" gap={1}>
                    {selectedPatient.symptoms.map((symptom) => (
                      <Chip key={symptom} label={symptom} size="small" />
                    ))}
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    Risk Factors
                  </Typography>
                  <Box display="flex" flexWrap="wrap" gap={1}>
                    {selectedPatient.riskFactors.map((factor) => (
                      <Chip key={factor} label={factor} size="small" color="warning" />
                    ))}
                  </Box>
                </Grid>
              </Grid>

              <Typography variant="h6" gutterBottom>
                AI-Generated Recommendations
              </Typography>
              {mockClinicalDecisions.map((decision) => (
                <Accordion key={decision.id}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Box display="flex" alignItems="center" width="100%">
                      <AIIcon sx={{ mr: 2, color: 'primary.main' }} />
                      <Box flexGrow={1}>
                        <Typography variant="subtitle1">{decision.category}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          Confidence: {(decision.confidence * 100).toFixed(1)}%
                        </Typography>
                      </Box>
                      <Chip
                        label={decision.urgency}
                        size="small"
                        color={decision.urgency === 'High' ? 'error' : decision.urgency === 'Medium' ? 'warning' : 'success'}
                      />
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Typography variant="subtitle2" gutterBottom>
                      Recommendation
                    </Typography>
                    <Typography paragraph>{decision.recommendation}</Typography>

                    <Typography variant="subtitle2" gutterBottom>
                      Clinical Reasoning
                    </Typography>
                    <Typography paragraph>{decision.reasoning}</Typography>

                    {decision.suggestedTests && (
                      <>
                        <Typography variant="subtitle2" gutterBottom>
                          Suggested Tests
                        </Typography>
                        <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
                          {decision.suggestedTests.map((test) => (
                            <Chip key={test} label={test} size="small" variant="outlined" />
                          ))}
                        </Box>
                      </>
                    )}

                    {decision.suggestedMedications && (
                      <>
                        <Typography variant="subtitle2" gutterBottom>
                          Suggested Medications
                        </Typography>
                        <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
                          {decision.suggestedMedications.map((med) => (
                            <Chip key={med} label={med} size="small" variant="outlined" color="primary" />
                          ))}
                        </Box>
                      </>
                    )}

                    <Typography variant="subtitle2" gutterBottom>
                      Evidence References
                    </Typography>
                    <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
                      {decision.references.map((ref) => (
                        <Chip key={ref} label={ref} size="small" variant="outlined" color="secondary" />
                      ))}
                    </Box>

                    <Box sx={{ mt: 2 }}>
                      <Button variant="contained" size="small" sx={{ mr: 1 }}>
                        Accept Recommendation
                      </Button>
                      <Button variant="outlined" size="small" sx={{ mr: 1 }}>
                        Modify
                      </Button>
                      <Button variant="text" size="small">
                        More Details
                      </Button>
                    </Box>
                  </AccordionDetails>
                </Accordion>
              ))}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
                <Typography variant="h6" color="text.secondary">
                  Select a patient to view AI clinical recommendations
                </Typography>
              </Box>
            </CardContent>
          </Card>
        )}
      </Grid>
    </Grid>
  );

  const VoiceTranscriptionTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>
          AI Voice Transcription & Clinical Notes
        </Typography>
      </Grid>

      {/* Voice Recording Interface */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Voice Recording
            </Typography>
            <Box textAlign="center" py={4}>
              <IconButton
                size="large"
                onClick={handleVoiceRecording}
                sx={{
                  width: 120,
                  height: 120,
                  bgcolor: voiceRecording ? 'error.main' : 'primary.main',
                  color: 'white',
                  '&:hover': {
                    bgcolor: voiceRecording ? 'error.dark' : 'primary.dark'
                  }
                }}
              >
                <VoiceIcon sx={{ fontSize: 48 }} />
              </IconButton>
              <Typography variant="h6" sx={{ mt: 2 }}>
                {voiceRecording ? 'Recording...' : 'Tap to Start Recording'}
              </Typography>
              {voiceRecording && (
                <Box sx={{ mt: 2 }}>
                  <LinearProgress />
                  <Typography variant="body2" color="text.secondary">
                    Listening and transcribing in real-time...
                  </Typography>
                </Box>
              )}
            </Box>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" gutterBottom>
              Quick Voice Commands
            </Typography>
            <List>
              {[
                'Start consultation for [Patient Name]',
                'Add vital signs: BP [value], Pulse [value]',
                'Patient complains of [symptoms]',
                'Prescribe [medication] [dosage]',
                'Schedule follow-up in [timeframe]'
              ].map((command, index) => (
                <ListItem key={index}>
                  <ListItemText
                    primary={command}
                    primaryTypographyProps={{ variant: 'body2' }}
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Transcription Results */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Live Transcription
            </Typography>
            <TextField
              multiline
              rows={10}
              fullWidth
              placeholder="Transcribed text will appear here..."
              value="Patient John Smith, 45-year-old male, presents with chief complaint of chest pain radiating to left arm, onset 2 hours ago. Associated symptoms include shortness of breath and diaphoresis. Patient has history of hypertension and smoking. Vital signs: Blood pressure 140 over 90, pulse 88, temperature 98.6, oxygen saturation 96 percent."
              variant="outlined"
            />

            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                AI-Extracted Structured Data
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Chief Complaint</Typography>
                  <Typography>Chest pain radiating to left arm</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Onset</Typography>
                  <Typography>2 hours ago</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Associated Symptoms</Typography>
                  <Typography>Shortness of breath, diaphoresis</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Medical History</Typography>
                  <Typography>Hypertension, smoking</Typography>
                </Grid>
              </Grid>
            </Box>

            <Box sx={{ mt: 2 }}>
              <Button variant="contained" size="small" sx={{ mr: 1 }}>
                Save to Patient Record
              </Button>
              <Button variant="outlined" size="small">
                Generate SOAP Note
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Transcription History */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Recent Transcriptions
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Patient</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Duration</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Accuracy</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[
                    { patient: 'John Smith', date: '2024-03-15 09:30', duration: '12:45', type: 'Consultation', accuracy: 96 },
                    { patient: 'Sarah Johnson', date: '2024-03-15 08:15', duration: '8:20', type: 'Follow-up', accuracy: 94 },
                    { patient: 'Mike Wilson', date: '2024-03-14 16:45', duration: '15:30', type: 'Consultation', accuracy: 98 },
                    { patient: 'Lisa Brown', date: '2024-03-14 14:20', duration: '6:15', type: 'Prescription', accuracy: 97 }
                  ].map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.patient}</TableCell>
                      <TableCell>{item.date}</TableCell>
                      <TableCell>{item.duration}</TableCell>
                      <TableCell>
                        <Chip label={item.type} size="small" />
                      </TableCell>
                      <TableCell>{item.accuracy}%</TableCell>
                      <TableCell>
                        <IconButton size="small">
                          <ViewIcon />
                        </IconButton>
                        <IconButton size="small">
                          <EditIcon />
                        </IconButton>
                        <IconButton size="small">
                          <DownloadIcon />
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

  const AIAnalyticsTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom>
          AI System Performance & Analytics
        </Typography>
      </Grid>

      {/* System Performance Metrics */}
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              AI Model Accuracy
            </Typography>
            <Typography variant="h4">{mockAIAnalytics.systemPerformance.accuracy}%</Typography>
            <LinearProgress
              variant="determinate"
              value={mockAIAnalytics.systemPerformance.accuracy}
              sx={{ mt: 1 }}
            />
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              System Uptime
            </Typography>
            <Typography variant="h4">{mockAIAnalytics.systemPerformance.uptime}%</Typography>
            <LinearProgress
              variant="determinate"
              value={mockAIAnalytics.systemPerformance.uptime}
              color="success"
              sx={{ mt: 1 }}
            />
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Avg Response Time
            </Typography>
            <Typography variant="h4">{mockAIAnalytics.systemPerformance.responseTimes}s</Typography>
            <Typography variant="body2" color="success.main">
              Within target
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Typography color="text.secondary" gutterBottom>
              Predictive Accuracy
            </Typography>
            <Typography variant="h4">{mockAIAnalytics.systemPerformance.predictiveAccuracy}%</Typography>
            <LinearProgress
              variant="determinate"
              value={mockAIAnalytics.systemPerformance.predictiveAccuracy}
              color="info"
              sx={{ mt: 1 }}
            />
          </CardContent>
        </Card>
      </Grid>

      {/* Usage Statistics */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              AI Feature Usage (Last 30 Days)
            </Typography>
            <List>
              <ListItem>
                <ListItemIcon><ScannerIcon /></ListItemIcon>
                <ListItemText
                  primary="OCR Document Processing"
                  secondary={`${mockAIAnalytics.usageStats.ocrProcessed} documents processed`}
                />
              </ListItem>
              <ListItem>
                <ListItemIcon><DiagnosisIcon /></ListItemIcon>
                <ListItemText
                  primary="Clinical Decision Support"
                  secondary={`${mockAIAnalytics.usageStats.clinicalDecisions} recommendations provided`}
                />
              </ListItem>
              <ListItem>
                <ListItemIcon><VoiceIcon /></ListItemIcon>
                <ListItemText
                  primary="Voice Transcription"
                  secondary={`${mockAIAnalytics.usageStats.voiceTranscriptions} sessions transcribed`}
                />
              </ListItem>
              <ListItem>
                <ListItemIcon><ImageIcon /></ListItemIcon>
                <ListItemText
                  primary="Medical Image Analysis"
                  secondary={`${mockAIAnalytics.usageStats.imageAnalyses} images analyzed`}
                />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Model Performance by Category */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              AI Model Performance by Category
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Category</TableCell>
                    <TableCell align="right">Accuracy</TableCell>
                    <TableCell align="right">Usage</TableCell>
                    <TableCell align="right">Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[
                    { category: 'Cardiology', accuracy: 96, usage: 245, status: 'Excellent' },
                    { category: 'Radiology', accuracy: 94, usage: 189, status: 'Excellent' },
                    { category: 'Laboratory', accuracy: 98, usage: 567, status: 'Excellent' },
                    { category: 'Dermatology', accuracy: 92, usage: 123, status: 'Good' },
                    { category: 'Emergency', accuracy: 89, usage: 78, status: 'Good' }
                  ].map((row) => (
                    <TableRow key={row.category}>
                      <TableCell>{row.category}</TableCell>
                      <TableCell align="right">{row.accuracy}%</TableCell>
                      <TableCell align="right">{row.usage}</TableCell>
                      <TableCell align="right">
                        <Chip
                          label={row.status}
                          size="small"
                          color={row.status === 'Excellent' ? 'success' : 'info'}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>

      {/* AI Settings and Configuration */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              AI System Configuration
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Model Settings
                </Typography>
                <FormControlLabel
                  control={<Switch defaultChecked />}
                  label="Enable Real-time Processing"
                />
                <FormControlLabel
                  control={<Switch defaultChecked />}
                  label="Auto-approval for High Confidence Results"
                />
                <FormControlLabel
                  control={<Switch />}
                  label="Enhanced Security Mode"
                />
                <FormControlLabel
                  control={<Switch defaultChecked />}
                  label="Multi-language Support"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Confidence Thresholds
                </Typography>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2">OCR Processing: 85%</Typography>
                  <Slider defaultValue={85} valueLabelDisplay="auto" />
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2">Clinical Decisions: 80%</Typography>
                  <Slider defaultValue={80} valueLabelDisplay="auto" />
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2">Voice Transcription: 90%</Typography>
                  <Slider defaultValue={90} valueLabelDisplay="auto" />
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const tabs = [
    { label: 'OCR Document Processing', icon: <ScannerIcon /> },
    { label: 'Clinical Decision Support', icon: <DiagnosisIcon /> },
    { label: 'Voice Transcription', icon: <VoiceIcon /> },
    { label: 'Medical Image Analysis', icon: <ImageIcon /> },
    { label: 'AI Analytics & Performance', icon: <AnalyticsIcon /> },
    { label: 'Model Training & Updates', icon: <SettingsIcon /> }
  ];

  return (
    <FeatureFlag feature="ai_integration">
      <SubscriptionGate requiredTier="enterprise">
        <Box sx={{ width: '100%' }}>
          <AppBar position="static" color="default" elevation={1}>
            <Toolbar>
              <AIIcon sx={{ mr: 2, color: 'primary.main' }} />
              <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                AI-Integrated Medical System
              </Typography>
              <Chip
                label="AI Active"
                color="success"
                size="small"
                icon={<BotIcon />}
                sx={{ mr: 2 }}
              />
              <Button startIcon={<SettingsIcon />}>
                AI Settings
              </Button>
            </Toolbar>
          </AppBar>

          <Tabs
            value={activeTab}
            onChange={(e, newValue) => setActiveTab(newValue)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            {tabs.map((tab, index) => (
              <Tab
                key={index}
                icon={tab.icon}
                label={tab.label}
                iconPosition="start"
              />
            ))}
          </Tabs>

          <TabPanel value={activeTab} index={0}>
            {OCRDocumentProcessingTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={1}>
            {ClinicalDecisionSupportTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={2}>
            {VoiceTranscriptionTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={3}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Medical Image Analysis & AI Diagnostics
                    </Typography>
                    <Alert severity="info">
                      Advanced medical image analysis including X-ray, MRI, CT scan interpretation
                      with AI-powered diagnostic assistance will be implemented with specialized
                      medical imaging models and DICOM integration.
                    </Alert>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>

          <TabPanel value={activeTab} index={4}>
            {AIAnalyticsTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={5}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      AI Model Training & Updates
                    </Typography>
                    <Alert severity="info">
                      Continuous learning capabilities, model retraining workflows,
                      and AI model version management will be implemented for
                      maintaining and improving AI performance over time.
                    </Alert>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>
        </Box>
      </SubscriptionGate>
    </FeatureFlag>
  );
};

export default AIIntegratedSystemPage;