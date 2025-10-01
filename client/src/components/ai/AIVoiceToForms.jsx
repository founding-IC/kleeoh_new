import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  IconButton,
  Chip,
  LinearProgress,
  Alert,
  Card,
  CardContent,
  Tabs,
  Tab,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondary,
  Tooltip,
  Badge,
  Avatar,
  Slide,
  Fade,
} from '@mui/material';
import {
  Mic as MicIcon,
  MicOff as MicOffIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  Translate as TranslateIcon,
  AutoAwesome as AIIcon,
  Speed as SpeedIcon,
  Psychology as BrainIcon,
  RecordVoiceOver as VoiceIcon,
  SmartToy as SmartToyIcon,
  Language as LanguageIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Replay as ReplayIcon,
  VolumeUp as VolumeIcon,
  Assignment as FormIcon,
  HealthAndSafety as HealthIcon,
  LocalHospital as HospitalIcon,
  MedicalServices as MedicalIcon,
  Timeline as TimelineIcon,
  Analytics as AnalyticsIcon,
} from '@mui/icons-material';
import { keyframes } from '@mui/system';

// Animations
const pulseAnimation = keyframes`
  0% { transform: scale(1); opacity: 0.8; }
  50% { transform: scale(1.1); opacity: 1; }
  100% { transform: scale(1); opacity: 0.8; }
`;

const waveAnimation = keyframes`
  0%, 100% { height: 4px; }
  50% { height: 20px; }
`;

const AIVoiceToForms = ({ onFormUpdate, formType = 'consultation', patient = null }) => {
  // Voice Recording States
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [transcription, setTranscription] = useState('');
  const [confidence, setConfidence] = useState(0);

  // AI Processing States
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [processedData, setProcessedData] = useState({});
  const [language, setLanguage] = useState('en-IN'); // English (India)
  const [autoFill, setAutoFill] = useState(true);
  const [smartSuggestions, setSmartSuggestions] = useState(true);

  // UI States
  const [activeTab, setActiveTab] = useState(0);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [recentCommands, setRecentCommands] = useState([]);

  // Refs
  const mediaRecorderRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const timerRef = useRef(null);

  // Language Options for Indian Healthcare
  const languageOptions = [
    { code: 'en-IN', name: 'English (India)', flag: '🇮🇳' },
    { code: 'hi-IN', name: 'हिंदी', flag: '🇮🇳' },
    { code: 'gu-IN', name: 'ગુજરાતી', flag: '🇮🇳' },
    { code: 'mr-IN', name: 'मराठी', flag: '🇮🇳' },
    { code: 'ta-IN', name: 'தமிழ்', flag: '🇮🇳' },
    { code: 'te-IN', name: 'తెలుగు', flag: '🇮🇳' },
    { code: 'bn-IN', name: 'বাংলা', flag: '🇮🇳' },
    { code: 'kn-IN', name: 'ಕನ್ನಡ', flag: '🇮🇳' },
  ];

  // Medical Form Templates based on type
  const formTemplates = {
    consultation: {
      name: 'Clinical Consultation',
      fields: ['chief_complaint', 'history_present_illness', 'past_medical_history', 'examination_findings', 'diagnosis', 'treatment_plan'],
      icon: <MedicalIcon />,
      color: '#1976d2'
    },
    prescription: {
      name: 'Prescription',
      fields: ['medications', 'dosage', 'frequency', 'duration', 'instructions'],
      icon: <HospitalIcon />,
      color: '#388e3c'
    },
    assessment: {
      name: 'Patient Assessment',
      fields: ['vital_signs', 'symptoms', 'physical_examination', 'assessment', 'plan'],
      icon: <HealthIcon />,
      color: '#f57c00'
    },
    follow_up: {
      name: 'Follow-up Notes',
      fields: ['progress', 'response_to_treatment', 'side_effects', 'next_steps'],
      icon: <TimelineIcon />,
      color: '#7b1fa2'
    }
  };

  // Sample AI Voice Commands that doctors can use
  const voiceCommands = [
    {
      command: "मरीज़ की मुख्य शिकायत सिरदर्द है",
      translation: "Patient's chief complaint is headache",
      targetField: "chief_complaint",
      confidence: 98
    },
    {
      command: "Blood pressure 120 over 80, pulse 72, temperature 98.6",
      translation: "BP: 120/80 mmHg, Pulse: 72 bpm, Temp: 98.6°F",
      targetField: "vital_signs",
      confidence: 95
    },
    {
      command: "Prescribe Paracetamol 500mg twice daily after meals for 5 days",
      translation: "Tab. Paracetamol 500mg BD PC x 5 days",
      targetField: "medications",
      confidence: 97
    },
    {
      command: "Patient has diabetes and hypertension history",
      translation: "PMH: DM, HTN",
      targetField: "past_medical_history",
      confidence: 94
    }
  ];

  // Initialize audio context and analyzer
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Start voice recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        }
      });

      // Setup audio context for visualization
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;

      // Setup media recorder
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      const audioChunks = [];
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        processAudioWithAI(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);

        // Update audio level visualization
        if (analyserRef.current) {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
          setAudioLevel(average / 255);
        }
      }, 1000);

    } catch (error) {
      console.error('Error starting recording:', error);
      alert('माइक्रोफोन एक्सेस नहीं मिल सका। कृपया अनुमति दें।');
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setIsRecording(false);
    setAudioLevel(0);
  };

  // Process audio with AI (Mock implementation - replace with actual AI service)
  const processAudioWithAI = async (audioBlob) => {
    setIsProcessing(true);

    try {
      // Simulate AI processing time
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Mock AI response - replace with actual Speech-to-Text + NLP service
      const mockTranscription = generateMockTranscription();
      const mockProcessedData = processWithAI(mockTranscription);

      setTranscription(mockTranscription.text);
      setConfidence(mockTranscription.confidence);
      setProcessedData(mockProcessedData);
      setAiSuggestions(mockProcessedData.suggestions);

      // Auto-fill form if enabled
      if (autoFill && onFormUpdate) {
        onFormUpdate(mockProcessedData.formData);
      }

      // Add to recent commands
      setRecentCommands(prev => [
        {
          id: Date.now(),
          text: mockTranscription.text,
          timestamp: new Date(),
          language: language,
          processed: mockProcessedData
        },
        ...prev.slice(0, 4)
      ]);

    } catch (error) {
      console.error('AI processing error:', error);
      alert('AI प्रोसेसिंग में त्रुटि। कृपया पुनः प्रयास करें।');
    } finally {
      setIsProcessing(false);
    }
  };

  // Generate mock transcription (replace with actual AI service)
  const generateMockTranscription = () => {
    const samples = [
      {
        text: "मरीज़ को तीन दिन से बुखार और सिरदर्द है। बीपी 140 बाई 90 है।",
        translation: "Patient has fever and headache for 3 days. BP is 140/90.",
        confidence: 94
      },
      {
        text: "Patient complains of chest pain radiating to left arm since morning",
        translation: "Patient complains of chest pain radiating to left arm since morning",
        confidence: 97
      },
      {
        text: "Prescribe Paracetamol 500mg twice daily and Amoxicillin 250mg thrice daily",
        translation: "Tab. Paracetamol 500mg BD, Tab. Amoxicillin 250mg TDS",
        confidence: 96
      }
    ];

    return samples[Math.floor(Math.random() * samples.length)];
  };

  // Process transcription with AI to extract medical data
  const processWithAI = (transcription) => {
    // Mock AI processing - replace with actual medical NLP
    const formData = {};
    const suggestions = [];

    if (transcription.text.includes('बुखार') || transcription.text.includes('fever')) {
      formData.chief_complaint = 'Fever';
      formData.symptoms = 'Fever, malaise';
      suggestions.push({
        type: 'medication',
        text: 'Consider Paracetamol for fever',
        confidence: 89
      });
    }

    if (transcription.text.includes('सिरदर्द') || transcription.text.includes('headache')) {
      formData.chief_complaint = (formData.chief_complaint || '') + ' Headache';
      suggestions.push({
        type: 'investigation',
        text: 'Consider CT scan if severe headache',
        confidence: 75
      });
    }

    if (transcription.text.includes('chest pain')) {
      formData.chief_complaint = 'Chest pain';
      formData.examination_findings = 'Chest pain, needs cardiac evaluation';
      suggestions.push({
        type: 'urgent',
        text: 'URGENT: Consider ECG and cardiac enzymes',
        confidence: 95
      });
    }

    // Extract vital signs
    const bpMatch = transcription.text.match(/(\d+)\s*(?:बाई|over|\/)\s*(\d+)/);
    if (bpMatch) {
      formData.vital_signs = `BP: ${bpMatch[1]}/${bpMatch[2]} mmHg`;
    }

    return { formData, suggestions };
  };

  // Format recording time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Get current form template
  const currentTemplate = formTemplates[formType];

  return (
    <Paper elevation={3} sx={{ p: 3, borderRadius: 3 }}>
      {/* Header */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Box display="flex" alignItems="center" gap={2}>
          <Avatar sx={{ bgcolor: currentTemplate.color }}>
            {currentTemplate.icon}
          </Avatar>
          <Box>
            <Typography variant="h5" fontWeight="bold">
              🎙️ AI Voice-to-Forms
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {currentTemplate.name} • Speak in {languageOptions.find(l => l.code === language)?.name}
            </Typography>
          </Box>
        </Box>

        <Box display="flex" gap={1}>
          <Tooltip title="Language Settings">
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <Select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                startAdornment={
                  <LanguageIcon sx={{ mr: 1, fontSize: 16 }} />
                }
              >
                {languageOptions.map((lang) => (
                  <MenuItem key={lang.code} value={lang.code}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <span>{lang.flag}</span>
                      <span>{lang.name}</span>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Tooltip>
        </Box>
      </Box>

      {/* Main Recording Interface */}
      <Card variant="outlined" sx={{ mb: 3, bgcolor: isRecording ? '#f3e5f5' : '#fafafa' }}>
        <CardContent>
          <Grid container spacing={3} alignItems="center">
            {/* Recording Controls */}
            <Grid item xs={12} md={4}>
              <Box textAlign="center">
                <IconButton
                  size="large"
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isProcessing}
                  sx={{
                    width: 80,
                    height: 80,
                    bgcolor: isRecording ? '#f44336' : '#4caf50',
                    color: 'white',
                    '&:hover': {
                      bgcolor: isRecording ? '#d32f2f' : '#388e3c'
                    },
                    animation: isRecording ? `${pulseAnimation} 1.5s infinite` : 'none'
                  }}
                >
                  {isProcessing ? (
                    <SmartToyIcon fontSize="large" />
                  ) : isRecording ? (
                    <StopIcon fontSize="large" />
                  ) : (
                    <MicIcon fontSize="large" />
                  )}
                </IconButton>

                <Typography variant="h6" sx={{ mt: 1 }}>
                  {isProcessing ? 'AI Processing...' : isRecording ? 'Recording...' : 'Start Recording'}
                </Typography>

                {isRecording && (
                  <Typography variant="body2" color="error">
                    {formatTime(recordingTime)}
                  </Typography>
                )}
              </Box>
            </Grid>

            {/* Audio Visualization */}
            <Grid item xs={12} md={4}>
              <Box textAlign="center">
                <Typography variant="subtitle2" gutterBottom>
                  Audio Level
                </Typography>

                {/* Wave visualization */}
                <Box display="flex" justifyContent="center" alignItems="flex-end" gap={1} height={60}>
                  {[...Array(12)].map((_, i) => (
                    <Box
                      key={i}
                      sx={{
                        width: 4,
                        bgcolor: isRecording ? '#4caf50' : '#e0e0e0',
                        animation: isRecording ? `${waveAnimation} ${0.5 + Math.random() * 0.5}s infinite` : 'none',
                        animationDelay: `${i * 0.1}s`
                      }}
                    />
                  ))}
                </Box>

                <LinearProgress
                  variant="determinate"
                  value={audioLevel * 100}
                  sx={{ mt: 1, height: 8, borderRadius: 4 }}
                  color={audioLevel > 0.7 ? 'error' : audioLevel > 0.3 ? 'warning' : 'success'}
                />
              </Box>
            </Grid>

            {/* Smart Settings */}
            <Grid item xs={12} md={4}>
              <Box>
                <FormControlLabel
                  control={
                    <Switch
                      checked={autoFill}
                      onChange={(e) => setAutoFill(e.target.checked)}
                      color="primary"
                    />
                  }
                  label="Auto-fill Forms"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={smartSuggestions}
                      onChange={(e) => setSmartSuggestions(e.target.checked)}
                      color="primary"
                    />
                  }
                  label="Smart Suggestions"
                />
              </Box>
            </Grid>
          </Grid>

          {/* Processing Indicator */}
          {isProcessing && (
            <Box mt={2}>
              <LinearProgress sx={{ mb: 1 }} />
              <Typography variant="body2" textAlign="center" color="text.secondary">
                🧠 AI analyzing medical context... Please wait
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Transcription Results */}
      {transcription && (
        <Fade in={!!transcription}>
          <Card variant="outlined" sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <VoiceIcon color="primary" />
                <Typography variant="h6">Transcription</Typography>
                <Chip
                  label={`${confidence}% confidence`}
                  color={confidence > 90 ? 'success' : confidence > 70 ? 'warning' : 'error'}
                  size="small"
                />
              </Box>

              <Typography variant="body1" sx={{ p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                {transcription}
              </Typography>

              <Box display="flex" gap={1} mt={2}>
                <Button startIcon={<EditIcon />} size="small">
                  Edit
                </Button>
                <Button startIcon={<ReplayIcon />} size="small">
                  Re-record
                </Button>
                <Button startIcon={<SaveIcon />} size="small" variant="contained">
                  Accept & Fill Form
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Fade>
      )}

      {/* AI Suggestions */}
      {aiSuggestions.length > 0 && smartSuggestions && (
        <Slide direction="up" in={aiSuggestions.length > 0}>
          <Card variant="outlined" sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <AIIcon color="secondary" />
                <Typography variant="h6">AI Medical Suggestions</Typography>
              </Box>

              <List dense>
                {aiSuggestions.map((suggestion, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      {suggestion.type === 'urgent' ? (
                        <WarningIcon color="error" />
                      ) : suggestion.type === 'medication' ? (
                        <HospitalIcon color="primary" />
                      ) : (
                        <AnalyticsIcon color="info" />
                      )}
                    </ListItemIcon>
                    <ListItemText
                      primary={suggestion.text}
                      secondary={`${suggestion.confidence}% confidence • ${suggestion.type}`}
                    />
                    <Button size="small" variant="outlined">
                      Apply
                    </Button>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Slide>
      )}

      {/* Recent Commands */}
      {recentCommands.length > 0 && (
        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Recent Voice Commands
            </Typography>

            <List dense>
              {recentCommands.map((command) => (
                <ListItem key={command.id}>
                  <ListItemIcon>
                    <VolumeIcon color="action" />
                  </ListItemIcon>
                  <ListItemText
                    primary={command.text}
                    secondary={`${command.timestamp.toLocaleTimeString()} • ${command.language}`}
                  />
                  <Button size="small" startIcon={<ReplayIcon />}>
                    Use Again
                  </Button>
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      )}

      {/* Voice Command Examples */}
      <Card variant="outlined" sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            🗣️ Example Voice Commands
          </Typography>

          <Grid container spacing={2}>
            {voiceCommands.map((cmd, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="body2" fontWeight="bold" color="primary">
                    "{cmd.command}"
                  </Typography>
                  <Typography variant="caption" display="block" sx={{ mt: 1, fontStyle: 'italic' }}>
                    → {cmd.translation}
                  </Typography>
                  <Chip
                    label={`→ ${cmd.targetField}`}
                    size="small"
                    color="secondary"
                    sx={{ mt: 1 }}
                  />
                </Paper>
              </Grid>
            ))}
          </Grid>

          <Alert severity="info" sx={{ mt: 2 }}>
            <Typography variant="body2">
              💡 <strong>Pro Tip:</strong> Speak clearly and naturally. Our AI understands medical terminology in multiple Indian languages and can auto-fill forms instantly!
            </Typography>
          </Alert>
        </CardContent>
      </Card>
    </Paper>
  );
};

export default AIVoiceToForms;