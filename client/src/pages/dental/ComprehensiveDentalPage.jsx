import React, { useState, useRef } from 'react';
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Slider,
  RadioGroup,
  FormControlLabel,
  Radio,
  Checkbox,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Alert,
  LinearProgress,
  Badge,
  Tooltip,
  AppBar,
  Toolbar
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Print as PrintIcon,
  Save as SaveIcon,
  Person as PersonIcon,
  LocalHospital as ToothIcon,
  Assignment as ProcedureIcon,
  Timeline as ChartIcon,
  EventNote as TreatmentIcon,
  Payment as BillingIcon,
  Camera as CameraIcon,
  Image as ImageIcon,
  Assessment as AssessmentIcon,
  Schedule as ScheduleIcon,
  Notifications as NotificationIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  GetApp as ExportIcon,
  Share as ShareIcon
} from '@mui/icons-material';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { MainLayout } from '../../components/layout';

const ComprehensiveDentalPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [chartView, setChartView] = useState('adult');
  const [selectedTooth, setSelectedTooth] = useState(null);
  const [treatmentPlan, setTreatmentPlan] = useState([]);
  const [procedures, setProcedures] = useState([]);
  const canvasRef = useRef(null);

  // Mock data
  const mockPatients = [
    {
      id: 'PAT001',
      name: 'John Smith',
      age: 35,
      phone: '+1234567890',
      lastVisit: '2024-03-15',
      nextAppointment: '2024-04-10',
      status: 'Active Treatment',
      chiefComplaint: 'Tooth pain upper right',
      riskLevel: 'Medium'
    },
    {
      id: 'PAT002',
      name: 'Sarah Johnson',
      age: 28,
      phone: '+1234567891',
      lastVisit: '2024-03-10',
      nextAppointment: '2024-04-05',
      status: 'Follow-up',
      chiefComplaint: 'Routine cleaning',
      riskLevel: 'Low'
    }
  ];

  const mockProcedures = [
    {
      id: 'PROC001',
      code: 'D0150',
      name: 'Comprehensive Oral Examination',
      category: 'Diagnostic',
      fee: 150,
      duration: 30,
      description: 'Complete examination of oral cavity'
    },
    {
      id: 'PROC002',
      code: 'D1110',
      name: 'Prophylaxis - Adult',
      category: 'Preventive',
      fee: 120,
      duration: 45,
      description: 'Routine dental cleaning'
    },
    {
      id: 'PROC003',
      code: 'D2150',
      name: 'Amalgam - Two Surfaces',
      category: 'Restorative',
      fee: 280,
      duration: 60,
      description: 'Two surface amalgam restoration'
    }
  ];

  const mockTreatmentHistory = [
    {
      id: 'TH001',
      date: '2024-03-15',
      procedure: 'Comprehensive Examination',
      tooth: '14',
      doctor: 'Dr. Wilson',
      status: 'Completed',
      notes: 'Cavity detected on mesial surface'
    },
    {
      id: 'TH002',
      date: '2024-03-10',
      procedure: 'X-Ray - Bitewing',
      tooth: 'Multiple',
      doctor: 'Dr. Wilson',
      status: 'Completed',
      notes: 'Clear images obtained'
    }
  ];

  const toothChart = {
    adult: {
      upper: [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28],
      lower: [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38]
    },
    pediatric: {
      upper: [55, 54, 53, 52, 51, 61, 62, 63, 64, 65],
      lower: [85, 84, 83, 82, 81, 71, 72, 73, 74, 75]
    }
  };

  const toothConditions = [
    { code: 'H', name: 'Healthy', color: '#4CAF50' },
    { code: 'C', name: 'Caries', color: '#F44336' },
    { code: 'F', name: 'Filled', color: '#2196F3' },
    { code: 'CR', name: 'Crown', color: '#FF9800' },
    { code: 'X', name: 'Extracted', color: '#757575' },
    { code: 'RCT', name: 'Root Canal', color: '#9C27B0' }
  ];

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  const PatientSelectionTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Patient Search
            </Typography>
            <TextField
              fullWidth
              placeholder="Search by name, ID, or phone"
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
              }}
              sx={{ mb: 2 }}
            />
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              fullWidth
              sx={{ mb: 2 }}
            >
              New Patient Registration
            </Button>
            <List>
              {mockPatients.map((patient) => (
                <ListItem
                  key={patient.id}
                  button
                  selected={selectedPatient?.id === patient.id}
                  onClick={() => setSelectedPatient(patient)}
                  sx={{ border: 1, borderColor: 'divider', mb: 1, borderRadius: 1 }}
                >
                  <ListItemIcon>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      {patient.name.split(' ').map(n => n[0]).join('')}
                    </Avatar>
                  </ListItemIcon>
                  <ListItemText
                    primary={patient.name}
                    secondary={`${patient.id} • Age: ${patient.age}`}
                  />
                  <Chip
                    label={patient.status}
                    size="small"
                    color={patient.status === 'Active Treatment' ? 'warning' : 'success'}
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={8}>
        {selectedPatient ? (
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  Patient Details - {selectedPatient.name}
                </Typography>
                <Box>
                  <IconButton>
                    <EditIcon />
                  </IconButton>
                  <IconButton>
                    <CameraIcon />
                  </IconButton>
                </Box>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Basic Information
                  </Typography>
                  <Typography>Patient ID: {selectedPatient.id}</Typography>
                  <Typography>Age: {selectedPatient.age} years</Typography>
                  <Typography>Phone: {selectedPatient.phone}</Typography>
                  <Typography>Last Visit: {selectedPatient.lastVisit}</Typography>
                  <Typography>Next Appointment: {selectedPatient.nextAppointment}</Typography>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Clinical Information
                  </Typography>
                  <Typography>Chief Complaint: {selectedPatient.chiefComplaint}</Typography>
                  <Typography>Status: {selectedPatient.status}</Typography>
                  <Box display="flex" alignItems="center" mt={1}>
                    <Typography>Risk Level: </Typography>
                    <Chip
                      label={selectedPatient.riskLevel}
                      size="small"
                      color={selectedPatient.riskLevel === 'High' ? 'error' :
                             selectedPatient.riskLevel === 'Medium' ? 'warning' : 'success'}
                      sx={{ ml: 1 }}
                    />
                  </Box>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" gutterBottom>
                Recent Treatment History
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Procedure</TableCell>
                      <TableCell>Tooth</TableCell>
                      <TableCell>Doctor</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {mockTreatmentHistory.map((treatment) => (
                      <TableRow key={treatment.id}>
                        <TableCell>{treatment.date}</TableCell>
                        <TableCell>{treatment.procedure}</TableCell>
                        <TableCell>{treatment.tooth}</TableCell>
                        <TableCell>{treatment.doctor}</TableCell>
                        <TableCell>
                          <Chip label={treatment.status} size="small" color="success" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="center" alignItems="center" minHeight={300}>
                <Typography variant="h6" color="text.secondary">
                  Select a patient to view details
                </Typography>
              </Box>
            </CardContent>
          </Card>
        )}
      </Grid>
    </Grid>
  );

  const DentalChartTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
              <Typography variant="h6">
                Dental Chart - {selectedPatient?.name || 'Select Patient'}
              </Typography>
              <Box>
                <FormControl size="small" sx={{ mr: 2 }}>
                  <Select
                    value={chartView}
                    onChange={(e) => setChartView(e.target.value)}
                  >
                    <MenuItem value="adult">Adult Chart</MenuItem>
                    <MenuItem value="pediatric">Pediatric Chart</MenuItem>
                  </Select>
                </FormControl>
                <Button startIcon={<SaveIcon />} variant="outlined" size="small">
                  Save Chart
                </Button>
              </Box>
            </Box>

            <Box mb={3}>
              <Typography variant="subtitle2" gutterBottom>
                Tooth Conditions Legend
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={1}>
                {toothConditions.map((condition) => (
                  <Chip
                    key={condition.code}
                    label={`${condition.code} - ${condition.name}`}
                    size="small"
                    sx={{
                      backgroundColor: condition.color,
                      color: 'white',
                      '&:hover': { backgroundColor: condition.color }
                    }}
                  />
                ))}
              </Box>
            </Box>

            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Upper Teeth
              </Typography>
              <Box display="flex" justifyContent="center" mb={3}>
                {toothChart[chartView].upper.map((toothNum) => (
                  <Box
                    key={toothNum}
                    onClick={() => setSelectedTooth(toothNum)}
                    sx={{
                      width: 40,
                      height: 40,
                      border: 2,
                      borderColor: selectedTooth === toothNum ? 'primary.main' : 'grey.300',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      mx: 0.5,
                      backgroundColor: 'background.paper',
                      '&:hover': {
                        borderColor: 'primary.main',
                        backgroundColor: 'primary.light'
                      }
                    }}
                  >
                    <Typography variant="caption" fontWeight="bold">
                      {toothNum}
                    </Typography>
                  </Box>
                ))}
              </Box>

              <Typography variant="subtitle2" gutterBottom>
                Lower Teeth
              </Typography>
              <Box display="flex" justifyContent="center">
                {toothChart[chartView].lower.map((toothNum) => (
                  <Box
                    key={toothNum}
                    onClick={() => setSelectedTooth(toothNum)}
                    sx={{
                      width: 40,
                      height: 40,
                      border: 2,
                      borderColor: selectedTooth === toothNum ? 'primary.main' : 'grey.300',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      mx: 0.5,
                      backgroundColor: 'background.paper',
                      '&:hover': {
                        borderColor: 'primary.main',
                        backgroundColor: 'primary.light'
                      }
                    }}
                  >
                    <Typography variant="caption" fontWeight="bold">
                      {toothNum}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>

            {selectedTooth && (
              <Card sx={{ mt: 3 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Tooth #{selectedTooth} Details
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Condition</InputLabel>
                        <Select defaultValue="">
                          {toothConditions.map((condition) => (
                            <MenuItem key={condition.code} value={condition.code}>
                              {condition.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Surface</InputLabel>
                        <Select defaultValue="">
                          <MenuItem value="M">Mesial</MenuItem>
                          <MenuItem value="D">Distal</MenuItem>
                          <MenuItem value="B">Buccal</MenuItem>
                          <MenuItem value="L">Lingual</MenuItem>
                          <MenuItem value="O">Occlusal</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Notes"
                        multiline
                        rows={2}
                        size="small"
                        placeholder="Enter clinical notes for this tooth..."
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Button variant="contained" size="small" sx={{ mr: 1 }}>
                        Update Tooth
                      </Button>
                      <Button variant="outlined" size="small">
                        Add to Treatment Plan
                      </Button>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const ProceduresTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={8}>
        <Card>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">Dental Procedures Library</Typography>
              <Button startIcon={<AddIcon />} variant="contained">
                Add New Procedure
              </Button>
            </Box>

            <Box mb={2}>
              <TextField
                size="small"
                placeholder="Search procedures..."
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
                }}
                sx={{ mr: 2 }}
              />
              <FormControl size="small" sx={{ minWidth: 120, mr: 2 }}>
                <InputLabel>Category</InputLabel>
                <Select defaultValue="">
                  <MenuItem value="">All Categories</MenuItem>
                  <MenuItem value="Diagnostic">Diagnostic</MenuItem>
                  <MenuItem value="Preventive">Preventive</MenuItem>
                  <MenuItem value="Restorative">Restorative</MenuItem>
                  <MenuItem value="Endodontic">Endodontic</MenuItem>
                  <MenuItem value="Periodontic">Periodontic</MenuItem>
                  <MenuItem value="Oral Surgery">Oral Surgery</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Code</TableCell>
                    <TableCell>Procedure Name</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Fee</TableCell>
                    <TableCell>Duration</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mockProcedures.map((procedure) => (
                    <TableRow key={procedure.id}>
                      <TableCell>{procedure.code}</TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {procedure.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {procedure.description}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={procedure.category} size="small" />
                      </TableCell>
                      <TableCell>${procedure.fee}</TableCell>
                      <TableCell>{procedure.duration} min</TableCell>
                      <TableCell>
                        <IconButton size="small">
                          <EditIcon />
                        </IconButton>
                        <IconButton size="small">
                          <DeleteIcon />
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

      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Procedure Categories
            </Typography>
            <List>
              {['Diagnostic', 'Preventive', 'Restorative', 'Endodontic', 'Periodontic', 'Oral Surgery', 'Orthodontic', 'Prosthodontic'].map((category) => (
                <ListItem key={category} button>
                  <ListItemIcon>
                    <ProcedureIcon />
                  </ListItemIcon>
                  <ListItemText primary={category} />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>

        <Card sx={{ mt: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Button fullWidth variant="outlined" sx={{ mb: 1 }}>
              Import Procedures
            </Button>
            <Button fullWidth variant="outlined" sx={{ mb: 1 }}>
              Export Procedures
            </Button>
            <Button fullWidth variant="outlined">
              Procedure Templates
            </Button>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const TreatmentPlanTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
              <Typography variant="h6">
                Treatment Plan - {selectedPatient?.name || 'Select Patient'}
              </Typography>
              <Box>
                <Button startIcon={<AddIcon />} variant="contained" sx={{ mr: 1 }}>
                  Add Treatment
                </Button>
                <Button startIcon={<PrintIcon />} variant="outlined">
                  Print Plan
                </Button>
              </Box>
            </Box>

            {selectedPatient && (
              <>
                <Alert severity="info" sx={{ mb: 3 }}>
                  Treatment plan for {selectedPatient.name} (ID: {selectedPatient.id})
                  <br />
                  Last updated: March 20, 2024 • Next review: April 20, 2024
                </Alert>

                <Stepper orientation="vertical">
                  {[
                    {
                      label: 'Emergency Treatment',
                      description: 'Immediate pain relief and infection control',
                      procedures: [
                        { name: 'Pain Management - Tooth #14', priority: 'High', status: 'Completed', date: '2024-03-15' },
                        { name: 'Antibiotic Prescription', priority: 'High', status: 'Completed', date: '2024-03-15' }
                      ]
                    },
                    {
                      label: 'Restorative Phase',
                      description: 'Restore damaged teeth and prevent further decay',
                      procedures: [
                        { name: 'Root Canal - Tooth #14', priority: 'High', status: 'Scheduled', date: '2024-04-10' },
                        { name: 'Crown - Tooth #14', priority: 'Medium', status: 'Pending', date: '2024-04-24' },
                        { name: 'Filling - Tooth #27', priority: 'Medium', status: 'Pending', date: '2024-05-08' }
                      ]
                    },
                    {
                      label: 'Preventive Care',
                      description: 'Maintain oral health and prevent future problems',
                      procedures: [
                        { name: 'Professional Cleaning', priority: 'Low', status: 'Pending', date: '2024-06-15' },
                        { name: 'Fluoride Treatment', priority: 'Low', status: 'Pending', date: '2024-06-15' },
                        { name: 'Oral Hygiene Education', priority: 'Low', status: 'Pending', date: '2024-06-15' }
                      ]
                    }
                  ].map((phase, index) => (
                    <Step key={index} active={true}>
                      <StepLabel>
                        <Typography variant="h6">{phase.label}</Typography>
                      </StepLabel>
                      <StepContent>
                        <Typography color="text.secondary" gutterBottom>
                          {phase.description}
                        </Typography>
                        <TableContainer component={Paper} variant="outlined" sx={{ mt: 2 }}>
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>Procedure</TableCell>
                                <TableCell>Priority</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Scheduled Date</TableCell>
                                <TableCell>Actions</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {phase.procedures.map((procedure, idx) => (
                                <TableRow key={idx}>
                                  <TableCell>{procedure.name}</TableCell>
                                  <TableCell>
                                    <Chip
                                      label={procedure.priority}
                                      size="small"
                                      color={
                                        procedure.priority === 'High' ? 'error' :
                                        procedure.priority === 'Medium' ? 'warning' : 'success'
                                      }
                                    />
                                  </TableCell>
                                  <TableCell>
                                    <Chip
                                      label={procedure.status}
                                      size="small"
                                      color={
                                        procedure.status === 'Completed' ? 'success' :
                                        procedure.status === 'Scheduled' ? 'info' : 'default'
                                      }
                                    />
                                  </TableCell>
                                  <TableCell>{procedure.date}</TableCell>
                                  <TableCell>
                                    <IconButton size="small">
                                      <ScheduleIcon />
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
                      </StepContent>
                    </Step>
                  ))}
                </Stepper>

                <Box mt={4}>
                  <Typography variant="h6" gutterBottom>
                    Treatment Summary
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6} md={3}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography color="text.secondary" gutterBottom>
                            Total Procedures
                          </Typography>
                          <Typography variant="h4">8</Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography color="text.secondary" gutterBottom>
                            Estimated Cost
                          </Typography>
                          <Typography variant="h4">$2,450</Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography color="text.secondary" gutterBottom>
                            Duration
                          </Typography>
                          <Typography variant="h4">3 months</Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography color="text.secondary" gutterBottom>
                            Progress
                          </Typography>
                          <Typography variant="h4">25%</Typography>
                          <LinearProgress variant="determinate" value={25} sx={{ mt: 1 }} />
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                </Box>
              </>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const tabs = [
    { label: 'Patient Selection', icon: <PersonIcon /> },
    { label: 'Dental Chart', icon: <ChartIcon /> },
    { label: 'Procedures', icon: <ProcedureIcon /> },
    { label: 'Treatment Planning', icon: <TreatmentIcon /> },
    { label: 'Imaging & Notes', icon: <ImageIcon /> },
    { label: 'Billing & Insurance', icon: <BillingIcon /> }
  ];

  return (
    <MainLayout>
    // <FeatureFlag feature="dental_module">
      // <SubscriptionGate requiredTier="professional">
        <div>
        <Box sx={{ width: '100%' }}>
          <AppBar position="static" color="default" elevation={1}>
            <Toolbar>
              <ToothIcon sx={{ mr: 2, color: 'primary.main' }} />
              <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                Comprehensive Dental Management System
              </Typography>
              <Button startIcon={<ExportIcon />} sx={{ mr: 1 }}>
                Export
              </Button>
              <Button startIcon={<ShareIcon />}>
                Share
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
            {PatientSelectionTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={1}>
            {DentalChartTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={2}>
            {ProceduresTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={3}>
            {TreatmentPlanTab()}
          </TabPanel>

          <TabPanel value={activeTab} index={4}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Dental Imaging & Clinical Notes
                    </Typography>
                    <Alert severity="info">
                      Imaging and clinical notes functionality will be implemented in the next phase.
                      This will include X-ray management, intraoral photography, and comprehensive clinical documentation.
                    </Alert>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>

          <TabPanel value={activeTab} index={5}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Dental Billing & Insurance Processing
                    </Typography>
                    <Alert severity="info">
                      Specialized dental billing and insurance processing will be integrated with the main billing system.
                      This will include ADA code management, dental insurance claim processing, and treatment financing options.
                    </Alert>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>
        </Box>
        </div>
      // </SubscriptionGate>
    // </FeatureFlag>    </MainLayout>

  );
};

export default ComprehensiveDentalPage;