import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Stepper,
  Step,
  StepLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Tabs,
  Tab,
  Checkbox,
  FormControlLabel,
  Divider,
  Avatar,
  LinearProgress,
  Tooltip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Badge,
  Switch,
  RadioGroup,
  Radio,
  FormLabel,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemButton
} from '@mui/material';
import {
  MedicalServices as SurgeryIcon,
  Person as PersonIcon,
  AccessTime as TimeIcon,
  LocalHospital as HospitalIcon,
  Print as PrintIcon,
  Download as DownloadIcon,
  Search as SearchIcon,
  CalendarToday as CalendarIcon,
  Healing as ProcedureIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Warning as WarningIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  Send as SendIcon,
  Save as SaveIcon,
  ExpandMore as ExpandMoreIcon,
  PersonAdd as AnesthesiaIcon,
  Group as TeamIcon,
  Assignment as DocumentIcon,
  MonitorHeart as MonitorIcon,
  Bloodtype as BloodtypeIcon,
  Thermostat as TempIcon,
  Favorite as FavoriteIcon,
  Speed as VitalsIcon,
  Medication as DrugsIcon,
  Room as OperationRoomIcon,
  Build as InstrumentIcon,
  Timer as DurationIcon,
  EventNote as NotesIcon,
  Star as StarIcon,
  Add as AddIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
// import { DatePicker } from '@mui/x-date-pickers/DatePicker';
// import { TimePicker } from '@mui/x-date-pickers/TimePicker';
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
// import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { MainLayout } from '../../components/layout';

const OTSheetPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [otData, setOtData] = useState({
    otNumber: '',
    procedureDate: new Date(),
    patientInfo: {
      uhid: '',
      name: '',
      age: '',
      gender: '',
      weight: '',
      height: '',
      bloodGroup: '',
      allergies: ''
    },
    preOperative: {
      diagnosis: '',
      plannedProcedure: '',
      surgeonName: '',
      anesthetistName: '',
      assistantSurgeons: [''],
      operationTheatre: '',
      anesthesiaType: '',
      premedication: '',
      bloodArrangement: '',
      consent: false,
      fasting: false,
      investigations: ''
    },
    intraOperative: {
      actualProcedure: '',
      startTime: new Date(),
      endTime: new Date(),
      duration: '',
      anesthesiaStart: new Date(),
      anesthesiaEnd: new Date(),
      position: '',
      bloodLoss: '',
      bloodTransfusion: '',
      urinePassed: '',
      complications: '',
      specimens: '',
      implants: '',
      drains: ''
    },
    postOperative: {
      condition: '',
      consciousness: '',
      pulse: '',
      bp: '',
      respiration: '',
      temperature: '',
      oxygenSaturation: '',
      painScore: '',
      nausea: false,
      vomiting: false,
      instructions: '',
      followUp: '',
      recovery: ''
    },
    medications: [],
    instruments: [],
    team: [],
    notes: '',
    authorizedBy: ''
  });
  const [otSheets, setOtSheets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const steps = ['Patient Selection', 'Pre-Operative', 'Intra-Operative', 'Post-Operative', 'Complete Sheet'];

  const anesthesiaTypes = [
    'General Anesthesia',
    'Spinal Anesthesia',
    'Epidural Anesthesia',
    'Local Anesthesia',
    'Regional Block',
    'Sedation'
  ];

  const operationTheatres = [
    'OT-1 (Major Surgery)',
    'OT-2 (Minor Surgery)',
    'OT-3 (Emergency)',
    'OT-4 (Cardiac)',
    'OT-5 (Neuro Surgery)',
    'OT-6 (Orthopedic)'
  ];

  const positions = [
    'Supine',
    'Prone',
    'Lateral',
    'Trendelenburg',
    'Reverse Trendelenburg',
    'Lithotomy',
    'Fowler\'s'
  ];

  const conditions = [
    'Excellent',
    'Good',
    'Fair',
    'Critical'
  ];

  useEffect(() => {
    fetchSurgicalPatients();
    fetchOTSheets();
  }, []);

  useEffect(() => {
    if (selectedPatient) {
      generateOTNumber();
      populatePatientInfo();
    }
  }, [selectedPatient]);

  const fetchSurgicalPatients = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4001/api/ot/surgical-patients');
      const data = await response.json();
      setPatients(data.patients || []);
    } catch (error) {
      console.error('Failed to fetch surgical patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOTSheets = async () => {
    try {
      const response = await fetch('http://localhost:4001/api/ot/sheets');
      const data = await response.json();
      setOtSheets(data.sheets || []);
    } catch (error) {
      console.error('Failed to fetch OT sheets:', error);
    }
  };

  const generateOTNumber = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const time = String(now.getTime()).slice(-6);

    setOtData(prev => ({
      ...prev,
      otNumber: `OT/${year}${month}${day}${time}`
    }));
  };

  const populatePatientInfo = () => {
    if (selectedPatient) {
      setOtData(prev => ({
        ...prev,
        patientInfo: {
          uhid: selectedPatient.uhid,
          name: selectedPatient.name,
          age: selectedPatient.age,
          gender: selectedPatient.gender,
          weight: selectedPatient.weight || '',
          height: selectedPatient.height || '',
          bloodGroup: selectedPatient.bloodGroup || '',
          allergies: selectedPatient.allergies || ''
        }
      }));
    }
  };

  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    setActiveStep(1);
  };

  const handleNext = () => {
    if (activeStep < steps.length - 1) {
      setActiveStep(activeStep + 1);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep(activeStep - 1);
    }
  };

  const addAssistantSurgeon = () => {
    setOtData(prev => ({
      ...prev,
      preOperative: {
        ...prev.preOperative,
        assistantSurgeons: [...prev.preOperative.assistantSurgeons, '']
      }
    }));
  };

  const removeAssistantSurgeon = (index) => {
    setOtData(prev => ({
      ...prev,
      preOperative: {
        ...prev.preOperative,
        assistantSurgeons: prev.preOperative.assistantSurgeons.filter((_, i) => i !== index)
      }
    }));
  };

  const updateAssistantSurgeon = (index, value) => {
    setOtData(prev => ({
      ...prev,
      preOperative: {
        ...prev.preOperative,
        assistantSurgeons: prev.preOperative.assistantSurgeons.map((surgeon, i) =>
          i === index ? value : surgeon
        )
      }
    }));
  };

  const addMedication = () => {
    setOtData(prev => ({
      ...prev,
      medications: [
        ...prev.medications,
        { name: '', dose: '', route: '', time: '', frequency: '' }
      ]
    }));
  };

  const updateMedication = (index, field, value) => {
    setOtData(prev => ({
      ...prev,
      medications: prev.medications.map((med, i) =>
        i === index ? { ...med, [field]: value } : med
      )
    }));
  };

  const removeMedication = (index) => {
    setOtData(prev => ({
      ...prev,
      medications: prev.medications.filter((_, i) => i !== index)
    }));
  };

  const calculateDuration = () => {
    if (otData.intraOperative.startTime && otData.intraOperative.endTime) {
      const start = new Date(otData.intraOperative.startTime);
      const end = new Date(otData.intraOperative.endTime);
      const diff = end - start;
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      return `${hours}h ${minutes}m`;
    }
    return '';
  };

  const saveOTSheet = async () => {
    try {
      setLoading(true);

      const otSheetPayload = {
        ...otData,
        patientId: selectedPatient.id,
        duration: calculateDuration()
      };

      const response = await fetch('http://localhost:4001/api/ot/sheets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(otSheetPayload),
      });

      const result = await response.json();
      if (result.success) {
        setActiveStep(0);
        setSelectedPatient(null);
        setOtData({
          otNumber: '',
          procedureDate: new Date(),
          patientInfo: {
            uhid: '', name: '', age: '', gender: '', weight: '', height: '', bloodGroup: '', allergies: ''
          },
          preOperative: {
            diagnosis: '', plannedProcedure: '', surgeonName: '', anesthetistName: '', assistantSurgeons: [''],
            operationTheatre: '', anesthesiaType: '', premedication: '', bloodArrangement: '',
            consent: false, fasting: false, investigations: ''
          },
          intraOperative: {
            actualProcedure: '', startTime: new Date(), endTime: new Date(), duration: '',
            anesthesiaStart: new Date(), anesthesiaEnd: new Date(), position: '', bloodLoss: '',
            bloodTransfusion: '', urinePassed: '', complications: '', specimens: '', implants: '', drains: ''
          },
          postOperative: {
            condition: '', consciousness: '', pulse: '', bp: '', respiration: '', temperature: '',
            oxygenSaturation: '', painScore: '', nausea: false, vomiting: false,
            instructions: '', followUp: '', recovery: ''
          },
          medications: [],
          instruments: [],
          team: [],
          notes: '',
          authorizedBy: ''
        });
        fetchOTSheets();
        alert('OT Sheet saved successfully!');
      }
    } catch (error) {
      console.error('Failed to save OT sheet:', error);
      alert('Failed to save OT sheet');
    } finally {
      setLoading(false);
    }
  };

  const printOTSheet = (sheet) => {
    window.print();
  };

  const downloadOTSheet = async (sheetId) => {
    try {
      const response = await fetch(`http://localhost:4001/api/ot/sheets/${sheetId}/pdf`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ot-sheet-${sheetId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Failed to download OT sheet:', error);
    }
  };

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.uhid.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderPatientSelection = () => (
    <Card elevation={3}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <PersonIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Select Patient for Surgery</Typography>
        </Box>

        <TextField
          fullWidth
          placeholder="Search by name or UHID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />
          }}
          sx={{ mb: 2 }}
        />

        <TableContainer component={Paper} elevation={1}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>UHID</TableCell>
                <TableCell>Patient Name</TableCell>
                <TableCell>Age/Gender</TableCell>
                <TableCell>Planned Procedure</TableCell>
                <TableCell>Surgeon</TableCell>
                <TableCell>Schedule Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPatients.map((patient) => (
                <TableRow key={patient.uhid} hover>
                  <TableCell>
                    <Chip label={patient.uhid} color="primary" size="small" />
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center">
                      <Avatar sx={{ mr: 1, bgcolor: 'primary.main' }}>
                        {patient.name.charAt(0)}
                      </Avatar>
                      <Typography variant="body2" fontWeight="bold">
                        {patient.name}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{patient.age} / {patient.gender}</TableCell>
                  <TableCell>{patient.plannedProcedure}</TableCell>
                  <TableCell>{patient.surgeon}</TableCell>
                  <TableCell>{new Date(patient.scheduleDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Chip
                      label={patient.status}
                      color={patient.status === 'Scheduled' ? 'success' : 'warning'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => handlePatientSelect(patient)}
                      startIcon={<CheckIcon />}
                    >
                      Select
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );

  const renderPreOperative = () => (
    <Card elevation={3}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <DocumentIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Pre-Operative Details</Typography>
        </Box>

        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="body2">
            Pre-operative assessment for: <strong>{selectedPatient?.name}</strong> (UHID: {selectedPatient?.uhid})
          </Typography>
        </Alert>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Procedure Information
            </Typography>

            <TextField
              fullWidth
              label="Pre-operative Diagnosis"
              multiline
              rows={2}
              value={otData.preOperative.diagnosis}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                preOperative: { ...prev.preOperative, diagnosis: e.target.value }
              }))}
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Planned Procedure"
              multiline
              rows={2}
              value={otData.preOperative.plannedProcedure}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                preOperative: { ...prev.preOperative, plannedProcedure: e.target.value }
              }))}
              sx={{ mb: 2 }}
            />

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Operation Theatre</InputLabel>
              <Select
                value={otData.preOperative.operationTheatre}
                onChange={(e) => setOtData(prev => ({
                  ...prev,
                  preOperative: { ...prev.preOperative, operationTheatre: e.target.value }
                }))}
              >
                {operationTheatres.map((ot) => (
                  <MenuItem key={ot} value={ot}>{ot}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Surgical Team
            </Typography>

            <TextField
              fullWidth
              label="Primary Surgeon"
              value={otData.preOperative.surgeonName}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                preOperative: { ...prev.preOperative, surgeonName: e.target.value }
              }))}
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Anesthetist"
              value={otData.preOperative.anesthetistName}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                preOperative: { ...prev.preOperative, anesthetistName: e.target.value }
              }))}
              sx={{ mb: 2 }}
            />

            <Typography variant="body2" gutterBottom>
              Assistant Surgeons
            </Typography>
            {otData.preOperative.assistantSurgeons.map((surgeon, index) => (
              <Box key={index} display="flex" alignItems="center" mb={1}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder={`Assistant Surgeon ${index + 1}`}
                  value={surgeon}
                  onChange={(e) => updateAssistantSurgeon(index, e.target.value)}
                />
                {index > 0 && (
                  <IconButton onClick={() => removeAssistantSurgeon(index)} size="small">
                    <DeleteIcon />
                  </IconButton>
                )}
              </Box>
            ))}
            <Button
              startIcon={<AddIcon />}
              onClick={addAssistantSurgeon}
              size="small"
              sx={{ mb: 2 }}
            >
              Add Assistant
            </Button>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Anesthesia Details
            </Typography>

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Anesthesia Type</InputLabel>
              <Select
                value={otData.preOperative.anesthesiaType}
                onChange={(e) => setOtData(prev => ({
                  ...prev,
                  preOperative: { ...prev.preOperative, anesthesiaType: e.target.value }
                }))}
              >
                {anesthesiaTypes.map((type) => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Premedication"
              multiline
              rows={2}
              value={otData.preOperative.premedication}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                preOperative: { ...prev.preOperative, premedication: e.target.value }
              }))}
              sx={{ mb: 2 }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Pre-operative Preparation
            </Typography>

            <TextField
              fullWidth
              label="Blood Arrangement"
              value={otData.preOperative.bloodArrangement}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                preOperative: { ...prev.preOperative, bloodArrangement: e.target.value }
              }))}
              sx={{ mb: 2 }}
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={otData.preOperative.consent}
                  onChange={(e) => setOtData(prev => ({
                    ...prev,
                    preOperative: { ...prev.preOperative, consent: e.target.checked }
                  }))}
                />
              }
              label="Informed Consent Obtained"
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={otData.preOperative.fasting}
                  onChange={(e) => setOtData(prev => ({
                    ...prev,
                    preOperative: { ...prev.preOperative, fasting: e.target.checked }
                  }))}
                />
              }
              label="Patient Fasting Confirmed"
            />

            <TextField
              fullWidth
              label="Pre-operative Investigations"
              multiline
              rows={3}
              value={otData.preOperative.investigations}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                preOperative: { ...prev.preOperative, investigations: e.target.value }
              }))}
              sx={{ mt: 2 }}
              placeholder="Lab reports, X-rays, ECG, etc."
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderIntraOperative = () => (
    <Card elevation={3}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <SurgeryIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Intra-Operative Details</Typography>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Procedure Details
            </Typography>

            <TextField
              fullWidth
              label="Actual Procedure Performed"
              multiline
              rows={3}
              value={otData.intraOperative.actualProcedure}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                intraOperative: { ...prev.intraOperative, actualProcedure: e.target.value }
              }))}
              sx={{ mb: 2 }}
            />

            {/* <LocalizationProvider dateAdapter={AdapterDateFns}> */}
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  {/* <TimePicker
                    label="Surgery Start Time"
                    value={otData.intraOperative.startTime}
                    onChange={(time) => setOtData(prev => ({
                      ...prev,
                      intraOperative: { ...prev.intraOperative, startTime: time }
                    }))}
                    renderInput={(params) => <TextField {...params} fullWidth />}
                  /> */}
                  <TextField
                    label="Surgery Start Time"
                    type="time"
                    value={otData.intraOperative.startTime}
                    onChange={(e) => setOtData(prev => ({
                      ...prev,
                      intraOperative: { ...prev.intraOperative, startTime: e.target.value }
                    }))}
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={6}>
                  {/* <TimePicker
                    label="Surgery End Time"
                    value={otData.intraOperative.endTime}
                    onChange={(time) => setOtData(prev => ({
                      ...prev,
                      intraOperative: { ...prev.intraOperative, endTime: time }
                    }))}
                    renderInput={(params) => <TextField {...params} fullWidth />}
                  /> */}
                  <TextField
                    label="Surgery End Time"
                    type="time"
                    value={otData.intraOperative.endTime}
                    onChange={(e) => setOtData(prev => ({
                      ...prev,
                      intraOperative: { ...prev.intraOperative, endTime: e.target.value }
                    }))}
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
            {/* </LocalizationProvider> */}

            <TextField
              fullWidth
              label="Duration"
              value={calculateDuration()}
              disabled
              sx={{ mt: 2, mb: 2 }}
              InputProps={{
                startAdornment: <DurationIcon sx={{ mr: 1 }} />
              }}
            />

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Patient Position</InputLabel>
              <Select
                value={otData.intraOperative.position}
                onChange={(e) => setOtData(prev => ({
                  ...prev,
                  intraOperative: { ...prev.intraOperative, position: e.target.value }
                }))}
              >
                {positions.map((pos) => (
                  <MenuItem key={pos} value={pos}>{pos}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Anesthesia Timeline
            </Typography>

            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TimePicker
                    label="Anesthesia Start"
                    value={otData.intraOperative.anesthesiaStart}
                    onChange={(time) => setOtData(prev => ({
                      ...prev,
                      intraOperative: { ...prev.intraOperative, anesthesiaStart: time }
                    }))}
                    renderInput={(params) => <TextField {...params} fullWidth />}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TimePicker
                    label="Anesthesia End"
                    value={otData.intraOperative.anesthesiaEnd}
                    onChange={(time) => setOtData(prev => ({
                      ...prev,
                      intraOperative: { ...prev.intraOperative, anesthesiaEnd: time }
                    }))}
                    renderInput={(params) => <TextField {...params} fullWidth />}
                  />
                </Grid>
              </Grid>
            </LocalizationProvider>

            <Typography variant="h6" gutterBottom color="primary" sx={{ mt: 3 }}>
              Fluid Balance
            </Typography>

            <TextField
              fullWidth
              label="Estimated Blood Loss (ml)"
              type="number"
              value={otData.intraOperative.bloodLoss}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                intraOperative: { ...prev.intraOperative, bloodLoss: e.target.value }
              }))}
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Blood Transfusion (units)"
              value={otData.intraOperative.bloodTransfusion}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                intraOperative: { ...prev.intraOperative, bloodTransfusion: e.target.value }
              }))}
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Urine Output (ml)"
              type="number"
              value={otData.intraOperative.urinePassed}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                intraOperative: { ...prev.intraOperative, urinePassed: e.target.value }
              }))}
              sx={{ mb: 2 }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Complications & Events
            </Typography>

            <TextField
              fullWidth
              label="Intra-operative Complications"
              multiline
              rows={3}
              value={otData.intraOperative.complications}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                intraOperative: { ...prev.intraOperative, complications: e.target.value }
              }))}
              placeholder="Any complications or unexpected events during surgery"
              sx={{ mb: 2 }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Specimens & Implants
            </Typography>

            <TextField
              fullWidth
              label="Specimens Sent"
              multiline
              rows={2}
              value={otData.intraOperative.specimens}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                intraOperative: { ...prev.intraOperative, specimens: e.target.value }
              }))}
              placeholder="Specimens sent for histopathology"
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Implants Used"
              value={otData.intraOperative.implants}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                intraOperative: { ...prev.intraOperative, implants: e.target.value }
              }))}
              placeholder="Any implants, prosthesis, or foreign materials"
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Drains Placed"
              value={otData.intraOperative.drains}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                intraOperative: { ...prev.intraOperative, drains: e.target.value }
              }))}
              placeholder="Type and location of drains"
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderPostOperative = () => (
    <Card elevation={3}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <MonitorIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Post-Operative Assessment</Typography>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Patient Condition
            </Typography>

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Overall Condition</InputLabel>
              <Select
                value={otData.postOperative.condition}
                onChange={(e) => setOtData(prev => ({
                  ...prev,
                  postOperative: { ...prev.postOperative, condition: e.target.value }
                }))}
              >
                {conditions.map((condition) => (
                  <MenuItem key={condition} value={condition}>{condition}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Level of Consciousness"
              value={otData.postOperative.consciousness}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                postOperative: { ...prev.postOperative, consciousness: e.target.value }
              }))}
              placeholder="Alert, Drowsy, Sedated, etc."
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Recovery Status"
              multiline
              rows={2}
              value={otData.postOperative.recovery}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                postOperative: { ...prev.postOperative, recovery: e.target.value }
              }))}
              placeholder="Recovery room status and observations"
              sx={{ mb: 2 }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Vital Signs
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Pulse (bpm)"
                  type="number"
                  value={otData.postOperative.pulse}
                  onChange={(e) => setOtData(prev => ({
                    ...prev,
                    postOperative: { ...prev.postOperative, pulse: e.target.value }
                  }))}
                  InputProps={{
                    startAdornment: <FavoriteIcon sx={{ mr: 1 }} />
                  }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Blood Pressure"
                  value={otData.postOperative.bp}
                  onChange={(e) => setOtData(prev => ({
                    ...prev,
                    postOperative: { ...prev.postOperative, bp: e.target.value }
                  }))}
                  placeholder="120/80"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Respiration (/min)"
                  type="number"
                  value={otData.postOperative.respiration}
                  onChange={(e) => setOtData(prev => ({
                    ...prev,
                    postOperative: { ...prev.postOperative, respiration: e.target.value }
                  }))}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Temperature (°F)"
                  type="number"
                  value={otData.postOperative.temperature}
                  onChange={(e) => setOtData(prev => ({
                    ...prev,
                    postOperative: { ...prev.postOperative, temperature: e.target.value }
                  }))}
                  InputProps={{
                    startAdornment: <TempIcon sx={{ mr: 1 }} />
                  }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Oxygen Saturation (%)"
                  type="number"
                  value={otData.postOperative.oxygenSaturation}
                  onChange={(e) => setOtData(prev => ({
                    ...prev,
                    postOperative: { ...prev.postOperative, oxygenSaturation: e.target.value }
                  }))}
                  inputProps={{ min: 0, max: 100 }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Pain Score (0-10)"
                  type="number"
                  value={otData.postOperative.painScore}
                  onChange={(e) => setOtData(prev => ({
                    ...prev,
                    postOperative: { ...prev.postOperative, painScore: e.target.value }
                  }))}
                  inputProps={{ min: 0, max: 10 }}
                />
              </Grid>
            </Grid>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Symptoms
            </Typography>

            <FormControlLabel
              control={
                <Checkbox
                  checked={otData.postOperative.nausea}
                  onChange={(e) => setOtData(prev => ({
                    ...prev,
                    postOperative: { ...prev.postOperative, nausea: e.target.checked }
                  }))}
                />
              }
              label="Nausea"
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={otData.postOperative.vomiting}
                  onChange={(e) => setOtData(prev => ({
                    ...prev,
                    postOperative: { ...prev.postOperative, vomiting: e.target.checked }
                  }))}
                />
              }
              label="Vomiting"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Post-operative Care
            </Typography>

            <TextField
              fullWidth
              label="Post-operative Instructions"
              multiline
              rows={3}
              value={otData.postOperative.instructions}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                postOperative: { ...prev.postOperative, instructions: e.target.value }
              }))}
              placeholder="Immediate post-op care instructions"
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Follow-up Plan"
              multiline
              rows={2}
              value={otData.postOperative.followUp}
              onChange={(e) => setOtData(prev => ({
                ...prev,
                postOperative: { ...prev.postOperative, followUp: e.target.value }
              }))}
              placeholder="Follow-up schedule and care plan"
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderCompleteSheet = () => (
    <Card elevation={3}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <CheckIcon color="success" sx={{ mr: 1 }} />
          <Typography variant="h6">Complete OT Sheet</Typography>
        </Box>

        <Alert severity="success" sx={{ mb: 3 }}>
          <Typography variant="body2">
            OT Sheet ready for <strong>{selectedPatient?.name}</strong> - {otData.preOperative.plannedProcedure}
            <br />
            Duration: {calculateDuration()} | Condition: {otData.postOperative.condition}
          </Typography>
        </Alert>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Additional Notes"
              multiline
              rows={4}
              value={otData.notes}
              onChange={(e) => setOtData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Any additional observations or notes..."
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Authorized By"
              value={otData.authorizedBy}
              onChange={(e) => setOtData(prev => ({ ...prev, authorizedBy: e.target.value }))}
              placeholder="Surgeon name for authorization"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Box display="flex" gap={2} flexDirection="column">
              <Button
                variant="outlined"
                startIcon={<ViewIcon />}
                onClick={() => setPreviewOpen(true)}
                fullWidth
              >
                Preview OT Sheet
              </Button>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={saveOTSheet}
                disabled={loading}
                fullWidth
                color="success"
              >
                Save OT Sheet
              </Button>
            </Box>
          </Grid>
        </Grid>

        {loading && <LinearProgress sx={{ mt: 2 }} />}
      </CardContent>
    </Card>
  );

  const renderOTSheetsList = () => (
    <Card elevation={3}>
      <CardContent>
        <Box display="flex" alignItems="center" justify="space-between" mb={2}>
          <Box display="flex" alignItems="center">
            <DocumentIcon color="primary" sx={{ mr: 1 }} />
            <Typography variant="h6">OT Sheets History</Typography>
          </Box>
          <Chip label={`${otSheets.length} Sheets`} color="primary" />
        </Box>

        <TableContainer component={Paper} elevation={1}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>OT Number</TableCell>
                <TableCell>Patient</TableCell>
                <TableCell>UHID</TableCell>
                <TableCell>Procedure</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Duration</TableCell>
                <TableCell>Surgeon</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {otSheets.map((sheet) => (
                <TableRow key={sheet.id} hover>
                  <TableCell>
                    <Chip label={sheet.otNumber} color="primary" size="small" />
                  </TableCell>
                  <TableCell>{sheet.patientName}</TableCell>
                  <TableCell>{sheet.uhid}</TableCell>
                  <TableCell>{sheet.procedure}</TableCell>
                  <TableCell>{new Date(sheet.procedureDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Chip label={sheet.duration} size="small" />
                  </TableCell>
                  <TableCell>{sheet.surgeon}</TableCell>
                  <TableCell>
                    <Chip
                      label={sheet.status}
                      color={sheet.status === 'Completed' ? 'success' : 'warning'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Box display="flex" gap={1}>
                      <Tooltip title="View">
                        <IconButton size="small" color="primary">
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Print">
                        <IconButton size="small" color="secondary" onClick={() => printOTSheet(sheet)}>
                          <PrintIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Download">
                        <IconButton size="small" color="success" onClick={() => downloadOTSheet(sheet.id)}>
                          <DownloadIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );

  return (
    <MainLayout>
    {/* <LocalizationProvider dateAdapter={AdapterDateFns}> */}
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Paper elevation={3} sx={{ p: 3 }}>
          <Box display="flex" alignItems="center" mb={3}>
            <SurgeryIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
            <Box>
              <Typography variant="h4" component="h1" gutterBottom>
                Operation Theatre Sheet
              </Typography>
              <Typography variant="subtitle1" color="textSecondary">
                Comprehensive surgical procedure documentation and monitoring
              </Typography>
            </Box>
          </Box>

          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} sx={{ mb: 3 }}>
            <Tab label="Create OT Sheet" icon={<DocumentIcon />} />
            <Tab label="OT History" icon={<ViewIcon />} />
          </Tabs>

          {activeTab === 0 && (
            <Box>
              <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                {steps.map((label) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>

              {activeStep === 0 && renderPatientSelection()}
              {activeStep === 1 && renderPreOperative()}
              {activeStep === 2 && renderIntraOperative()}
              {activeStep === 3 && renderPostOperative()}
              {activeStep === 4 && renderCompleteSheet()}

              <Box display="flex" justifyContent="space-between" mt={3}>
                <Button
                  onClick={handleBack}
                  disabled={activeStep === 0}
                  startIcon={<CancelIcon />}
                >
                  Back
                </Button>
                <Button
                  variant="contained"
                  onClick={handleNext}
                  disabled={
                    activeStep >= steps.length - 1 ||
                    (activeStep === 0 && !selectedPatient)
                  }
                  endIcon={<CheckIcon />}
                >
                  {activeStep === steps.length - 1 ? 'Finish' : 'Next'}
                </Button>
              </Box>
            </Box>
          )}

          {activeTab === 1 && renderOTSheetsList()}
        </Paper>

        <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} maxWidth="lg" fullWidth>
          <DialogTitle>OT Sheet Preview</DialogTitle>
          <DialogContent>
            <Typography variant="body2">
              OT sheet preview functionality would be implemented here with comprehensive surgical documentation formatting.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPreviewOpen(false)}>Close</Button>
            <Button variant="contained" startIcon={<PrintIcon />}>
              Print
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    {/* </LocalizationProvider> */}    </MainLayout>

  );
};

export default OTSheetPage;