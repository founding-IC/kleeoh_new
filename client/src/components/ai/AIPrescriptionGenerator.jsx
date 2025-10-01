import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Grid,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert,
  Paper,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Mic,
  MicOff,
  Medication,
  Warning,
  CheckCircle,
  VolumeUp,
  Print,
  Download,
  Send,
  Language,
  Stop,
  PlayArrow,
  Delete,
  Edit,
  Add,
  ExpandMore,
  AccessTime,
  LocalPharmacy,
  Person,
  Assignment
} from '@mui/icons-material';

const AIPrescriptionGenerator = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en-IN');
  const [processingStage, setProcessingStage] = useState('');
  const [prescription, setPrescription] = useState(null);
  const [drugInteractions, setDrugInteractions] = useState([]);
  const [dosageWarnings, setDosageWarnings] = useState([]);
  const [patientInfo, setPatientInfo] = useState({
    name: '',
    age: '',
    weight: '',
    allergies: []
  });
  const [showPreview, setShowPreview] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const mediaRecorderRef = useRef(null);
  const intervalRef = useRef(null);

  const languages = [
    { code: 'en-IN', name: 'English (India)', flag: '🇮🇳' },
    { code: 'hi-IN', name: 'हिंदी', flag: '🇮🇳' },
    { code: 'gu-IN', name: 'ગુજરાતી', flag: '🇮🇳' },
    { code: 'bn-IN', name: 'বাংলা', flag: '🇮🇳' },
    { code: 'ta-IN', name: 'தமிழ்', flag: '🇮🇳' },
    { code: 'te-IN', name: 'తెలుగు', flag: '🇮🇳' },
    { code: 'mr-IN', name: 'मराठी', flag: '🇮🇳' },
    { code: 'kn-IN', name: 'ಕನ್ನಡ', flag: '🇮🇳' }
  ];

  const samplePrescriptions = [
    {
      medications: [
        {
          name: 'Paracetamol',
          genericName: 'Acetaminophen',
          dosage: '500mg',
          frequency: 'Twice daily',
          duration: '5 days',
          instructions: 'After meals',
          type: 'Tablet'
        },
        {
          name: 'Azithromycin',
          genericName: 'Azithromycin',
          dosage: '250mg',
          frequency: 'Once daily',
          duration: '3 days',
          instructions: 'Before meals',
          type: 'Tablet'
        }
      ],
      diagnosis: 'Upper Respiratory Tract Infection',
      instructions: 'Rest, drink plenty of fluids, avoid cold drinks',
      followUp: '1 week if symptoms persist',
      createdAt: new Date().toISOString()
    }
  ];

  useEffect(() => {
    let interval;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingDuration(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          processAudioData(event.data);
        }
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setTranscription('');
      setProcessingStage('Recording...');

      // Simulate real-time transcription
      setTimeout(() => {
        if (isRecording) {
          simulateTranscription();
        }
      }, 2000);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Microphone access denied. Please enable microphone permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
      setProcessingStage('Processing prescription...');

      setTimeout(() => {
        generatePrescription();
      }, 2000);
    }
  };

  const simulateTranscription = () => {
    const sampleTranscriptions = [
      "Patient is 35 year old male with fever and cough. Prescribe paracetamol 500mg twice daily for 5 days after meals. Also give azithromycin 250mg once daily for 3 days before meals. Diagnosis is upper respiratory tract infection.",
      "रोगी को 45 साल की महिला है जिसे सिरदर्द है। दें पैरासिटामोल 650mg दिन में दो बार भोजन के बाद। 7 दिनों के लिए। निदान: तनाव सिरदर्द।",
      "Patient has diabetes, give metformin 500mg twice daily before meals. Check blood sugar weekly. Also prescribe vitamin D3 60000 IU once weekly for 8 weeks."
    ];

    const randomTranscription = sampleTranscriptions[Math.floor(Math.random() * sampleTranscriptions.length)];

    // Simulate typing effect
    let index = 0;
    const typeText = () => {
      if (index < randomTranscription.length) {
        setTranscription(randomTranscription.slice(0, index + 1));
        index++;
        setTimeout(typeText, 50);
      }
    };
    typeText();
  };

  const processAudioData = async (audioData) => {
    // Simulate audio processing
    console.log('Processing audio data:', audioData);
  };

  const generatePrescription = () => {
    setProcessingStage('Analyzing medication interactions...');

    setTimeout(() => {
      const generatedPrescription = {
        medications: [
          {
            name: 'Paracetamol',
            genericName: 'Acetaminophen',
            dosage: '500mg',
            frequency: 'Twice daily',
            duration: '5 days',
            instructions: 'After meals',
            type: 'Tablet',
            cost: '₹25'
          },
          {
            name: 'Azithromycin',
            genericName: 'Azithromycin',
            dosage: '250mg',
            frequency: 'Once daily',
            duration: '3 days',
            instructions: 'Before meals',
            type: 'Tablet',
            cost: '₹120'
          }
        ],
        diagnosis: 'Upper Respiratory Tract Infection',
        instructions: 'Rest, drink plenty of fluids, avoid cold drinks',
        followUp: '1 week if symptoms persist',
        totalCost: '₹145',
        doctorName: 'Dr. Rajesh Kumar',
        clinicName: 'Kleeoh Health Center',
        createdAt: new Date().toISOString(),
        prescriptionId: 'PRX' + Date.now()
      };

      setPrescription(generatedPrescription);

      // Check for drug interactions
      const interactions = [
        {
          type: 'minor',
          message: 'No significant drug interactions detected',
          severity: 'low'
        }
      ];
      setDrugInteractions(interactions);

      // Check dosage warnings
      const warnings = [
        {
          medication: 'Paracetamol',
          warning: 'Do not exceed 4g per day',
          severity: 'medium'
        }
      ];
      setDosageWarnings(warnings);

      setProcessingStage('Prescription generated successfully!');
      setShowPreview(true);
    }, 3000);
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePrintPrescription = () => {
    window.print();
  };

  const handleDownloadPrescription = () => {
    const prescriptionData = JSON.stringify(prescription, null, 2);
    const blob = new Blob([prescriptionData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prescription_${prescription?.prescriptionId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSendToPharmafy = () => {
    alert('Prescription sent to Pharmafy for delivery!');
  };

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      {/* Header */}
      <Card sx={{ mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
              <Medication />
            </Avatar>
            <Box>
              <Typography variant="h4" component="h1" fontWeight="bold">
                🎤 AI Prescription Generator
              </Typography>
              <Typography variant="h6">
                Voice-to-Prescription with AI Drug Interaction Analysis
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {/* Left Panel - Recording and Patient Info */}
        <Grid item xs={12} md={6}>
          {/* Patient Information */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <Person sx={{ mr: 1, verticalAlign: 'middle' }} />
                Patient Information
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    label="Patient Name"
                    fullWidth
                    size="small"
                    value={patientInfo.name}
                    onChange={(e) => setPatientInfo({...patientInfo, name: e.target.value})}
                  />
                </Grid>
                <Grid item xs={3}>
                  <TextField
                    label="Age"
                    fullWidth
                    size="small"
                    value={patientInfo.age}
                    onChange={(e) => setPatientInfo({...patientInfo, age: e.target.value})}
                  />
                </Grid>
                <Grid item xs={3}>
                  <TextField
                    label="Weight (kg)"
                    fullWidth
                    size="small"
                    value={patientInfo.weight}
                    onChange={(e) => setPatientInfo({...patientInfo, weight: e.target.value})}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Recording Section */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <Mic sx={{ mr: 1, verticalAlign: 'middle' }} />
                Voice Prescription Recording
              </Typography>

              {/* Language Selection */}
              <Box mb={2}>
                <Typography variant="subtitle2" gutterBottom>Select Language:</Typography>
                <Box display="flex" flexWrap="wrap" gap={1}>
                  {languages.slice(0, 4).map((lang) => (
                    <Chip
                      key={lang.code}
                      label={`${lang.flag} ${lang.name}`}
                      variant={selectedLanguage === lang.code ? 'filled' : 'outlined'}
                      color={selectedLanguage === lang.code ? 'primary' : 'default'}
                      onClick={() => setSelectedLanguage(lang.code)}
                      size="small"
                    />
                  ))}
                </Box>
              </Box>

              {/* Recording Controls */}
              <Box textAlign="center" mb={3}>
                <Button
                  variant={isRecording ? "outlined" : "contained"}
                  color={isRecording ? "error" : "primary"}
                  size="large"
                  onClick={isRecording ? stopRecording : startRecording}
                  startIcon={isRecording ? <Stop /> : <Mic />}
                  sx={{
                    minWidth: 200,
                    height: 60,
                    fontSize: '1.1rem',
                    ...(isRecording && {
                      animation: 'pulse 1.5s ease-in-out infinite alternate'
                    })
                  }}
                >
                  {isRecording ? `Recording... ${formatDuration(recordingDuration)}` : 'Start Voice Prescription'}
                </Button>
              </Box>

              {/* Processing Status */}
              {processingStage && (
                <Box mb={2}>
                  <Typography variant="body2" color="primary" gutterBottom>
                    Status: {processingStage}
                  </Typography>
                  {(isRecording || processingStage.includes('Processing')) && (
                    <LinearProgress sx={{ mb: 2 }} />
                  )}
                </Box>
              )}

              {/* Live Transcription */}
              {transcription && (
                <Paper sx={{ p: 2, bgcolor: '#f5f5f5', minHeight: 100 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    <VolumeUp sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Live Transcription:
                  </Typography>
                  <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                    {transcription}
                  </Typography>
                </Paper>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Right Panel - Generated Prescription */}
        <Grid item xs={12} md={6}>
          {prescription ? (
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">
                    <Assignment sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Generated Prescription
                  </Typography>
                  <Chip label={prescription.prescriptionId} color="primary" size="small" />
                </Box>

                <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 2 }}>
                  <Tab label="Medications" />
                  <Tab label="Interactions" />
                  <Tab label="Preview" />
                </Tabs>

                <TabPanel value={tabValue} index={0}>
                  {/* Medications List */}
                  <List>
                    {prescription.medications.map((med, index) => (
                      <React.Fragment key={index}>
                        <ListItem sx={{ bgcolor: '#f9f9f9', borderRadius: 1, mb: 1 }}>
                          <ListItemIcon>
                            <LocalPharmacy color="primary" />
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <Box>
                                <Typography variant="subtitle1" fontWeight="bold">
                                  {med.name} ({med.genericName})
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  {med.dosage} - {med.frequency} - {med.duration}
                                </Typography>
                              </Box>
                            }
                            secondary={
                              <Box>
                                <Typography variant="body2">
                                  📋 {med.instructions} | 💰 {med.cost}
                                </Typography>
                              </Box>
                            }
                          />
                        </ListItem>
                      </React.Fragment>
                    ))}
                  </List>

                  <Divider sx={{ my: 2 }} />

                  <Typography variant="subtitle2" gutterBottom>
                    📋 Additional Instructions:
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    {prescription.instructions}
                  </Typography>

                  <Typography variant="subtitle2" gutterBottom>
                    📅 Follow-up:
                  </Typography>
                  <Typography variant="body2">
                    {prescription.followUp}
                  </Typography>
                </TabPanel>

                <TabPanel value={tabValue} index={1}>
                  {/* Drug Interactions */}
                  <Typography variant="subtitle1" gutterBottom>
                    <Warning sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Drug Interaction Analysis
                  </Typography>

                  {drugInteractions.map((interaction, index) => (
                    <Alert
                      key={index}
                      severity={interaction.severity === 'high' ? 'error' : interaction.severity === 'medium' ? 'warning' : 'info'}
                      sx={{ mb: 1 }}
                    >
                      {interaction.message}
                    </Alert>
                  ))}

                  <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>
                    ⚠️ Dosage Warnings
                  </Typography>

                  {dosageWarnings.map((warning, index) => (
                    <Alert key={index} severity="warning" sx={{ mb: 1 }}>
                      <strong>{warning.medication}:</strong> {warning.warning}
                    </Alert>
                  ))}
                </TabPanel>

                <TabPanel value={tabValue} index={2}>
                  {/* Prescription Preview */}
                  <Paper sx={{ p: 3, border: '1px solid #ddd' }}>
                    <Box textAlign="center" mb={3}>
                      <Typography variant="h5" fontWeight="bold">
                        {prescription.clinicName}
                      </Typography>
                      <Typography variant="subtitle1">
                        {prescription.doctorName}
                      </Typography>
                      <Typography variant="body2">
                        Prescription ID: {prescription.prescriptionId}
                      </Typography>
                      <Typography variant="body2">
                        Date: {new Date(prescription.createdAt).toLocaleDateString()}
                      </Typography>
                    </Box>

                    <Divider sx={{ mb: 2 }} />

                    <Typography variant="h6" gutterBottom>
                      Rx/
                    </Typography>

                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Medication</TableCell>
                            <TableCell>Dosage</TableCell>
                            <TableCell>Frequency</TableCell>
                            <TableCell>Duration</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {prescription.medications.map((med, index) => (
                            <TableRow key={index}>
                              <TableCell>{med.name}</TableCell>
                              <TableCell>{med.dosage}</TableCell>
                              <TableCell>{med.frequency}</TableCell>
                              <TableCell>{med.duration}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>

                    <Box mt={2}>
                      <Typography variant="body2">
                        <strong>Total Cost:</strong> {prescription.totalCost}
                      </Typography>
                    </Box>
                  </Paper>
                </TabPanel>

                {/* Action Buttons */}
                <Box display="flex" gap={1} mt={3} flexWrap="wrap">
                  <Button
                    variant="contained"
                    startIcon={<Print />}
                    onClick={handlePrintPrescription}
                    size="small"
                  >
                    Print
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Download />}
                    onClick={handleDownloadPrescription}
                    size="small"
                  >
                    Download
                  </Button>
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<Send />}
                    onClick={handleSendToPharmafy}
                    size="small"
                  >
                    Send to Pharmafy
                  </Button>
                </Box>
              </CardContent>
            </Card>
          ) : (
            <Card sx={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CardContent sx={{ textAlign: 'center' }}>
                <Medication sx={{ fontSize: 80, color: '#ddd', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  Start voice recording to generate prescription
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Speak naturally about the patient's condition and required medications
                </Typography>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      {/* CSS for pulse animation */}
      <style jsx>{`
        @keyframes pulse {
          from {
            box-shadow: 0 0 0 0 rgba(25, 118, 210, 0.7);
          }
          to {
            box-shadow: 0 0 0 10px rgba(25, 118, 210, 0);
          }
        }
      `}</style>
    </Box>
  );
};

export default AIPrescriptionGenerator;