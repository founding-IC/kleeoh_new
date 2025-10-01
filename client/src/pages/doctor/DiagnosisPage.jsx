import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  Button,
  Autocomplete,
  Chip,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Alert,
  Paper,
  Divider,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  LinearProgress,
  Badge,
  Avatar,
  Tooltip,
  Fab,
  useTheme,
  useMediaQuery,
  Drawer,
  AppBar,
  Toolbar,
  SwipeableDrawer,
  BottomNavigation,
  BottomNavigationAction,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Backdrop
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Print as PrintIcon,
  Assignment as DiagnosisIcon,
  LocalHospital as SymptomIcon,
  Science as TestIcon,
  Medication as TreatmentIcon,
  Psychology as AIIcon,
  ExpandMore as ExpandMoreIcon,
  Lightbulb as SuggestionIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Mic as VoiceIcon,
  VoiceOverOff as VoiceOffIcon,
  SmartToy as BotIcon,
  TrendingUp as TrendingIcon,
  Menu as MenuIcon,
  Close as CloseIcon,
  ArrowBack as ArrowBackIcon,
  MoreVert as MoreVertIcon,
  SwipeLeft as SwipeLeftIcon,
  TouchApp as TouchIcon,
  Fingerprint as FingerprintIcon,
  PhoneAndroid as MobileIcon,
  Tablet as TabletIcon,
  Reply as QuickIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import IntelligentSearch from '../../components/ui/IntelligentSearch';
import FloatingActionButton from '../../components/ui/FloatingActionButton';
import AIDiagnosticSuggestions from '../../components/ai/AIDiagnosticSuggestions';
import VoiceInput from '../../components/ui/VoiceInput';
import { MainLayout } from '../../components/layout';

const DiagnosisPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const isDesktop = useMediaQuery(theme.breakpoints.up('lg'));

  const [activeTab, setActiveTab] = useState(0);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);
  const [patientInfo, setPatientInfo] = useState({
    uhid: 'UHID12345',
    name: 'John Doe',
    age: 45,
    gender: 'Male',
    phone: '+91 9876543210'
  });

  const [chiefComplaint, setChiefComplaint] = useState('');
  const [symptoms, setSymptoms] = useState([]);
  const [provisionalDiagnosis, setProvisionalDiagnosis] = useState([]);
  const [finalDiagnosis, setFinalDiagnosis] = useState([]);
  const [investigations, setInvestigations] = useState([]);
  const [treatment, setTreatment] = useState([]);

  // AI Diagnostic States
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(true); // Feature flag controlled
  const [historyOfPresentIllness, setHistoryOfPresentIllness] = useState('');

  // Mock data for autocompletes
  const commonSymptoms = [
    'Fever', 'Headache', 'Cough', 'Chest Pain', 'Abdominal Pain',
    'Nausea', 'Vomiting', 'Diarrhea', 'Fatigue', 'Dizziness'
  ];

  const icdCodes = [
    { code: 'I10', description: 'Essential hypertension' },
    { code: 'E11', description: 'Type 2 diabetes mellitus' },
    { code: 'J44', description: 'Chronic obstructive pulmonary disease' },
    { code: 'M79.3', description: 'Panniculitis, unspecified' },
    { code: 'K59.0', description: 'Constipation' }
  ];

  const commonInvestigations = [
    'Complete Blood Count (CBC)', 'ESR', 'CRP', 'Blood Sugar',
    'Lipid Profile', 'Liver Function Test', 'Kidney Function Test',
    'Chest X-Ray', 'ECG', 'Echocardiography', 'CT Scan', 'MRI'
  ];

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const addSymptom = (symptom) => {
    if (symptom && !symptoms.find(s => s.name === symptom)) {
      setSymptoms([...symptoms, { name: symptom, severity: 'Moderate', duration: '2 days' }]);
    }
  };

  const removeSymptom = (index) => {
    setSymptoms(symptoms.filter((_, i) => i !== index));
  };

  const addDiagnosis = (diagnosis, type) => {
    const newDiagnosis = {
      code: diagnosis.code,
      description: diagnosis.description,
      type: type,
      confidence: 'High'
    };

    if (type === 'provisional') {
      setProvisionalDiagnosis([...provisionalDiagnosis, newDiagnosis]);
    } else {
      setFinalDiagnosis([...finalDiagnosis, newDiagnosis]);
    }
  };

  // AI Diagnostic Handlers
  const handleAIDiagnosisSelect = (diagnosis) => {
    const newDiagnosis = {
      code: diagnosis.icd_code || 'AI-' + Date.now(),
      description: diagnosis.condition || diagnosis.diagnosis,
      type: 'provisional',
      confidence: diagnosis.confidence || 'AI-Generated'
    };
    setProvisionalDiagnosis([...provisionalDiagnosis, newDiagnosis]);
  };

  const handleAITreatmentSelect = (treatment) => {
    const newTreatment = {
      id: Date.now(),
      medicine: treatment.medication || treatment.treatment,
      dosage: treatment.dosage || 'As directed',
      frequency: treatment.frequency || 'As needed',
      duration: treatment.duration || '5 days',
      source: 'AI-Recommended'
    };
    setTreatment([...treatment, newTreatment]);
  };

  // Prepare consultation data for AI analysis
  const getConsultationData = () => {
    return {
      chiefComplaint,
      historyOfPresentIllness,
      symptoms,
      vitalSigns: {
        bp_systolic: 120,
        bp_diastolic: 80,
        pulse: 75,
        temperature: 98.6,
        weight: 70,
        height: 170
      },
      physicalExamination: 'General examination normal'
    };
  };

  const getPatientData = () => {
    return {
      id: patientInfo.uhid,
      name: patientInfo.name,
      age: patientInfo.age,
      gender: patientInfo.gender,
      pastMedicalHistory: [],
      familyHistory: [],
      currentMedications: [],
      allergies: [],
      weight: 70,
      height: 170
    };
  };

  // Mobile-specific quick actions
  const mobileQuickActions = [
    {
      icon: <VoiceIcon />,
      name: 'Voice Note',
      action: () => console.log('Voice recording started'),
      color: 'primary'
    },
    {
      icon: <AIIcon />,
      name: 'AI Suggest',
      action: () => console.log('AI suggestions'),
      color: 'secondary'
    },
    {
      icon: <SaveIcon />,
      name: 'Quick Save',
      action: () => console.log('Quick save'),
      color: 'success'
    },
    {
      icon: <TestIcon />,
      name: 'Order Test',
      action: () => console.log('Order investigation'),
      color: 'info'
    }
  ];

  const handleDrawerToggle = () => {
    setMobileDrawerOpen(!mobileDrawerOpen);
  };

  const TabPanel = ({ children, value, index, ...other }) => (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`diagnosis-tabpanel-${index}`}
      aria-labelledby={`diagnosis-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );

  return (
    <MainLayout>
    <Box sx={{
      flexGrow: 1,
      p: isMobile ? 1 : 3,
      pb: isMobile ? 10 : 3, // Extra padding for mobile bottom navigation
      minHeight: '100vh',
      bgcolor: 'background.default'
    }}>
      {/* Mobile Header with Hamburger Menu */}
      {isMobile && (
        <AppBar
          position="sticky"
          elevation={1}
          sx={{
            top: 0,
            mb: 2,
            bgcolor: 'background.paper',
            color: 'text.primary'
          }}
        >
          <Toolbar variant="dense" sx={{ minHeight: 56 }}>
            <IconButton
              edge="start"
              color="inherit"
              aria-label="menu"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h6" component="div" noWrap>
                Diagnosis
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                {patientInfo.name} • {patientInfo.uhid}
              </Typography>
            </Box>
            <IconButton color="inherit" size="small">
              <MoreVertIcon />
            </IconButton>
          </Toolbar>
        </AppBar>
      )}

      {/* Desktop Header */}
      {!isMobile && (
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Diagnosis & Treatment
            </Typography>
            <Typography variant="body1" color="textSecondary">
              Patient: {patientInfo.name} | UHID: {patientInfo.uhid}
            </Typography>
          </Box>
          <Box>
            <Button variant="outlined" startIcon={<PrintIcon />} sx={{ mr: 1 }}>
              Print
            </Button>
            <Button variant="contained" startIcon={<SaveIcon />}>
              Save
            </Button>
          </Box>
        </Box>
      )}

      {/* Patient Info Card - Mobile Optimized */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card sx={{
          mb: isMobile ? 2 : 3,
          borderRadius: isMobile ? 2 : 1,
          boxShadow: isMobile ? 2 : 1
        }}>
          <CardContent sx={{ p: isMobile ? 2 : 3 }}>
            {isMobile ? (
              // Mobile Layout - Compact and Stacked
              <Box>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="h6" color="primary" fontWeight="bold">
                    {patientInfo.uhid}
                  </Typography>
                  <Chip
                    label={`${patientInfo.age}y • ${patientInfo.gender}`}
                    size="small"
                    color="secondary"
                    variant="outlined"
                  />
                </Box>
                <Typography variant="subtitle1" fontWeight="bold" mb={1}>
                  {patientInfo.name}
                </Typography>
                <Box display="flex" alignItems="center" gap={1}>
                  <Typography variant="body2" color="text.secondary">
                    📞 {patientInfo.phone}
                  </Typography>
                </Box>
              </Box>
            ) : (
              // Desktop Layout - Traditional Grid
              <Grid container spacing={3}>
                <Grid item xs={12} md={2}>
                  <Typography variant="h6" color="primary">
                    UHID: {patientInfo.uhid}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Typography variant="body1">
                    <strong>Name:</strong> {patientInfo.name}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={2}>
                  <Typography variant="body1">
                    <strong>Age:</strong> {patientInfo.age} years
                  </Typography>
                </Grid>
                <Grid item xs={12} md={2}>
                  <Typography variant="body1">
                    <strong>Gender:</strong> {patientInfo.gender}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Typography variant="body1">
                    <strong>Phone:</strong> {patientInfo.phone}
                  </Typography>
                </Grid>
              </Grid>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Main Content Tabs - Mobile Responsive */}
      <Paper elevation={isMobile ? 0 : 1} sx={{ borderRadius: isMobile ? 2 : 1 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          {isMobile ? (
            // Mobile: Horizontal scrollable tabs with icons only
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              aria-label="diagnosis tabs"
              variant="scrollable"
              scrollButtons="auto"
              allowScrollButtonsMobile
              sx={{
                '& .MuiTab-root': {
                  minWidth: 80,
                  minHeight: 72,
                  fontSize: '0.75rem',
                  padding: '8px 4px'
                },
                '& .MuiTabs-scrollButtons': {
                  width: 32
                }
              }}
            >
              <Tab
                label="Chief"
                icon={<SymptomIcon />}
                iconPosition="top"
                sx={{ fontSize: '0.7rem' }}
              />
              <Tab
                label="Symptoms"
                icon={<SymptomIcon />}
                iconPosition="top"
                sx={{ fontSize: '0.7rem' }}
              />
              <Tab
                label="Diagnosis"
                icon={<DiagnosisIcon />}
                iconPosition="top"
                sx={{ fontSize: '0.7rem' }}
              />
              <Tab
                label="Tests"
                icon={<TestIcon />}
                iconPosition="top"
                sx={{ fontSize: '0.7rem' }}
              />
              <Tab
                label="Treatment"
                icon={<TreatmentIcon />}
                iconPosition="top"
                sx={{ fontSize: '0.7rem' }}
              />
            </Tabs>
          ) : (
            // Desktop: Full labels with icons
            <Tabs value={activeTab} onChange={handleTabChange} aria-label="diagnosis tabs">
              <Tab label="Chief Complaint" icon={<SymptomIcon />} />
              <Tab label="Symptoms" icon={<SymptomIcon />} />
              <Tab label="Diagnosis" icon={<DiagnosisIcon />} />
              <Tab label="Investigations" icon={<TestIcon />} />
              <Tab label="Treatment" icon={<TreatmentIcon />} />
            </Tabs>
          )}
        </Box>

        <TabPanel value={activeTab} index={0}>
          <Box sx={{ p: isMobile ? 1 : 0 }}>
            <Typography variant={isMobile ? "subtitle1" : "h6"} gutterBottom fontWeight="bold">
              Chief Complaint
            </Typography>

            {/* Mobile: Voice input suggestion */}
            {isMobile && (
              <Box sx={{ mb: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip
                  icon={<VoiceIcon />}
                  label="Voice Input"
                  color="primary"
                  variant="outlined"
                  size="small"
                  onClick={() => console.log('Voice input')}
                  sx={{ borderRadius: 3 }}
                />
                <Chip
                  icon={<AIIcon />}
                  label="AI Suggest"
                  color="secondary"
                  variant="outlined"
                  size="small"
                  onClick={() => console.log('AI suggestions')}
                  sx={{ borderRadius: 3 }}
                />
              </Box>
            )}

            <Box sx={{ position: 'relative' }}>
              <TextField
                fullWidth
                multiline
                rows={isMobile ? 3 : 4}
                label="Chief Complaint"
                placeholder="Patient's primary concern or reason for visit..."
                value={chiefComplaint}
                onChange={(e) => setChiefComplaint(e.target.value)}
                sx={{
                  mb: 3,
                  '& .MuiInputBase-root': {
                    fontSize: isMobile ? '16px' : 'inherit', // Prevent zoom on iOS
                    borderRadius: isMobile ? 2 : 1
                  }
                }}
              />
              {/* Voice Input Component */}
              <Box sx={{
                position: 'absolute',
                top: 8,
                right: 8,
                zIndex: 1,
                bgcolor: 'background.paper',
                borderRadius: 1,
                p: 0.5
              }}>
                <VoiceInput
                  onTextChange={(text) => setChiefComplaint(prev => prev + ' ' + text)}
                  size="small"
                  continuous={false}
                  showTranscript={false}
                />
              </Box>
            </Box>

            <Typography variant={isMobile ? "subtitle1" : "h6"} gutterBottom fontWeight="bold">
              History of Present Illness
            </Typography>
            <Box sx={{ position: 'relative' }}>
              <TextField
                fullWidth
                multiline
                rows={isMobile ? 4 : 6}
                label="History of Present Illness"
                placeholder="Detailed history of the current illness..."
                value={historyOfPresentIllness}
                onChange={(e) => setHistoryOfPresentIllness(e.target.value)}
                sx={{
                  mb: 3,
                  '& .MuiInputBase-root': {
                    fontSize: isMobile ? '16px' : 'inherit',
                    borderRadius: isMobile ? 2 : 1
                  }
                }}
              />
              {/* Voice Input Component */}
              <Box sx={{
                position: 'absolute',
                top: 8,
                right: 8,
                zIndex: 1,
                bgcolor: 'background.paper',
                borderRadius: 1,
                p: 0.5
              }}>
                <VoiceInput
                  onTextChange={(text) => setHistoryOfPresentIllness(prev => prev + ' ' + text)}
                  size="small"
                  continuous={true}
                  showTranscript={false}
                />
              </Box>
            </Box>

            {/* Mobile: Quick actions at bottom */}
            {isMobile && (
              <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  size="small"
                  fullWidth
                >
                  Save Draft
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<AIIcon />}
                  size="small"
                  fullWidth
                >
                  AI Review
                </Button>
              </Box>
            )}
          </Box>
        </TabPanel>

        <TabPanel value={activeTab} index={1}>
          <Typography variant="h6" gutterBottom>
            Symptoms Assessment
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Autocomplete
                options={commonSymptoms}
                renderInput={(params) => (
                  <TextField {...params} label="Add Symptom" />
                )}
                onChange={(event, value) => value && addSymptom(value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                fullWidth
                sx={{ height: '56px' }}
              >
                Add Custom Symptom
              </Button>
            </Grid>
          </Grid>

          <Box mt={3}>
            <Typography variant="h6" gutterBottom>
              Current Symptoms
            </Typography>
            <List>
              {symptoms.map((symptom, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <SymptomIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={symptom.name}
                    secondary={`Severity: ${symptom.severity} | Duration: ${symptom.duration}`}
                  />
                  <IconButton onClick={() => removeSymptom(index)} color="error">
                    <DeleteIcon />
                  </IconButton>
                </ListItem>
              ))}
            </List>
          </Box>
        </TabPanel>

        <TabPanel value={activeTab} index={2}>
          <Typography variant="h6" gutterBottom>
            Diagnosis Management
          </Typography>

          {/* AI Diagnostic Suggestions */}
          {aiEnabled && (
            <Box sx={{ mb: 3 }}>
              <AIDiagnosticSuggestions
                patientData={getPatientData()}
                consultationData={getConsultationData()}
                onDiagnosisSelect={handleAIDiagnosisSelect}
                onTreatmentSelect={handleAITreatmentSelect}
                isEnabled={aiEnabled}
              />
            </Box>
          )}

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Provisional Diagnosis
                  </Typography>
                  <Autocomplete
                    options={icdCodes}
                    getOptionLabel={(option) => `${option.code} - ${option.description}`}
                    renderInput={(params) => (
                      <TextField {...params} label="Search ICD Code" />
                    )}
                    onChange={(event, value) => value && addDiagnosis(value, 'provisional')}
                    sx={{ mb: 2 }}
                  />

                  <List>
                    {provisionalDiagnosis.map((diagnosis, index) => (
                      <ListItem key={index} divider>
                        <ListItemText
                          primary={`${diagnosis.code} - ${diagnosis.description}`}
                          secondary={`Confidence: ${diagnosis.confidence}`}
                        />
                        <Chip label="Provisional" size="small" color="warning" />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom color="success.main">
                    Final Diagnosis
                  </Typography>
                  <Autocomplete
                    options={icdCodes}
                    getOptionLabel={(option) => `${option.code} - ${option.description}`}
                    renderInput={(params) => (
                      <TextField {...params} label="Search ICD Code" />
                    )}
                    onChange={(event, value) => value && addDiagnosis(value, 'final')}
                    sx={{ mb: 2 }}
                  />

                  <List>
                    {finalDiagnosis.map((diagnosis, index) => (
                      <ListItem key={index} divider>
                        <ListItemText
                          primary={`${diagnosis.code} - ${diagnosis.description}`}
                          secondary={`Confidence: ${diagnosis.confidence}`}
                        />
                        <Chip label="Final" size="small" color="success" />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={activeTab} index={3}>
          <Typography variant="h6" gutterBottom>
            Investigations & Lab Orders
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Autocomplete
                options={commonInvestigations}
                renderInput={(params) => (
                  <TextField {...params} label="Order Investigation" />
                )}
                onChange={(event, value) => {
                  if (value && !investigations.includes(value)) {
                    setInvestigations([...investigations, value]);
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl component="fieldset">
                <FormLabel component="legend">Priority</FormLabel>
                <RadioGroup row defaultValue="routine">
                  <FormControlLabel value="routine" control={<Radio />} label="Routine" />
                  <FormControlLabel value="urgent" control={<Radio />} label="Urgent" />
                  <FormControlLabel value="stat" control={<Radio />} label="STAT" />
                </RadioGroup>
              </FormControl>
            </Grid>
          </Grid>

          <Box mt={3}>
            <Typography variant="h6" gutterBottom>
              Ordered Investigations
            </Typography>
            <List>
              {investigations.map((investigation, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <TestIcon />
                  </ListItemIcon>
                  <ListItemText primary={investigation} />
                  <Chip label="Ordered" size="small" color="info" />
                  <IconButton
                    onClick={() => setInvestigations(investigations.filter((_, i) => i !== index))}
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </ListItem>
              ))}
            </List>
          </Box>
        </TabPanel>

        <TabPanel value={activeTab} index={4}>
          <Typography variant="h6" gutterBottom>
            Treatment Plan
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Alert severity="info" sx={{ mb: 3 }}>
                <Typography variant="body1">
                  <strong>Treatment Guidelines:</strong> Follow evidence-based medicine protocols. Consider patient allergies and drug interactions.
                </Typography>
              </Alert>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Medicine Name"
                placeholder="Enter medicine name..."
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Dosage"
                placeholder="e.g., 500mg"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Frequency"
                placeholder="e.g., Twice daily"
                sx={{ mb: 2 }}
              />
              <Button variant="contained" startIcon={<AddIcon />}>
                Add Medicine
              </Button>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                multiline
                rows={6}
                label="Additional Instructions"
                placeholder="Diet recommendations, lifestyle changes, follow-up instructions..."
              />
            </Grid>
          </Grid>

          <Box mt={3}>
            <Typography variant="h6" gutterBottom>
              Prescribed Medications
            </Typography>
            <Alert severity="warning" sx={{ mb: 2 }}>
              No medications prescribed yet. Add medicines using the form above.
            </Alert>
          </Box>
        </TabPanel>
      </Paper>

      {/* Mobile: Bottom Navigation for Quick Actions */}
      {isMobile && (
        <Paper
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 1000,
            borderRadius: '16px 16px 0 0',
            boxShadow: '0 -4px 20px rgba(0,0,0,0.1)'
          }}
          elevation={8}
        >
          <BottomNavigation
            value={activeTab}
            onChange={(event, newValue) => setActiveTab(newValue)}
            showLabels={false}
            sx={{
              height: 64,
              '& .MuiBottomNavigationAction-root': {
                minWidth: 'auto',
                padding: '6px 0 8px'
              },
              '& .MuiBottomNavigationAction-label': {
                fontSize: '0.6rem',
                marginTop: '2px'
              }
            }}
          >
            <BottomNavigationAction
              label="Chief"
              icon={<SymptomIcon />}
            />
            <BottomNavigationAction
              label="Symptoms"
              icon={<SymptomIcon />}
            />
            <BottomNavigationAction
              label="Diagnosis"
              icon={<DiagnosisIcon />}
            />
            <BottomNavigationAction
              label="Tests"
              icon={<TestIcon />}
            />
            <BottomNavigationAction
              label="Treatment"
              icon={<TreatmentIcon />}
            />
          </BottomNavigation>
        </Paper>
      )}

      {/* Mobile: Speed Dial for Quick Actions */}
      {isMobile && (
        <>
          <Backdrop
            open={speedDialOpen}
            sx={{ zIndex: 998 }}
            onClick={() => setSpeedDialOpen(false)}
          />
          <SpeedDial
            ariaLabel="Quick Medical Actions"
            sx={{
              position: 'fixed',
              bottom: 80,
              right: 16,
              zIndex: 999,
              '& .MuiFab-primary': {
                bgcolor: 'primary.main',
                '&:hover': {
                  bgcolor: 'primary.dark',
                  transform: 'scale(1.1)'
                }
              }
            }}
            icon={<SpeedDialIcon />}
            onClose={() => setSpeedDialOpen(false)}
            onOpen={() => setSpeedDialOpen(true)}
            open={speedDialOpen}
            direction="up"
          >
            {mobileQuickActions.map((action) => (
              <SpeedDialAction
                key={action.name}
                icon={action.icon}
                tooltipTitle={action.name}
                tooltipOpen
                onClick={() => {
                  action.action();
                  setSpeedDialOpen(false);
                }}
                sx={{
                  '& .MuiFab-root': {
                    bgcolor: `${action.color}.main`,
                    color: 'white',
                    width: 48,
                    height: 48,
                    '&:hover': {
                      bgcolor: `${action.color}.dark`,
                      transform: 'scale(1.1)'
                    }
                  },
                  '& .MuiSpeedDialAction-staticTooltipLabel': {
                    bgcolor: `${action.color}.main`,
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '0.75rem',
                    whiteSpace: 'nowrap'
                  }
                }}
              />
            ))}
          </SpeedDial>
        </>
      )}

      {/* Desktop: Floating Action Button */}
      {!isMobile && (
        <FloatingActionButton
          variant="speed-dial"
          position="bottom-right"
          customActions={[
            {
              icon: <VoiceIcon />,
              name: 'Voice Note',
              action: () => console.log('Voice note'),
              color: 'primary'
            },
            {
              icon: <AIIcon />,
              name: 'AI Insights',
              action: () => console.log('AI insights'),
              color: 'secondary'
            },
            {
              icon: <SaveIcon />,
              name: 'Save All',
              action: () => console.log('Save all'),
              color: 'success'
            }
          ]}
        />
      )}

      {/* Mobile: Swipeable Drawer for Extended Options */}
      {isMobile && (
        <SwipeableDrawer
          anchor="bottom"
          open={mobileDrawerOpen}
          onClose={() => setMobileDrawerOpen(false)}
          onOpen={() => setMobileDrawerOpen(true)}
          disableSwipeToOpen={false}
          sx={{
            '& .MuiDrawer-paper': {
              borderRadius: '16px 16px 0 0',
              maxHeight: '50vh'
            }
          }}
        >
          <Box sx={{ p: 2 }}>
            <Box sx={{
              width: 40,
              height: 4,
              bgcolor: 'grey.300',
              borderRadius: 2,
              mx: 'auto',
              mb: 2
            }} />
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Grid container spacing={2}>
              {mobileQuickActions.map((action, index) => (
                <Grid item xs={6} key={index}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={action.icon}
                    onClick={() => {
                      action.action();
                      setMobileDrawerOpen(false);
                    }}
                    sx={{
                      height: 56,
                      borderRadius: 2,
                      borderColor: `${action.color}.main`,
                      color: `${action.color}.main`,
                      '&:hover': {
                        bgcolor: `${action.color}.50`,
                        borderColor: `${action.color}.dark`
                      }
                    }}
                  >
                    {action.name}
                  </Button>
                </Grid>
              ))}
            </Grid>
          </Box>
        </SwipeableDrawer>
      )}
    </Box>    </MainLayout>

  );
};

export default DiagnosisPage;