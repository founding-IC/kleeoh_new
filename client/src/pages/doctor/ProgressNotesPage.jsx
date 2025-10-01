import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Card,
  CardContent,
  IconButton,
  Chip,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Alert,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Search as SearchIcon,
  Visibility as ViewIcon,
  CheckCircle as FinalizeIcon,
  ExpandMore as ExpandMoreIcon
} from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:4001/api';

const ProgressNotesPage = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState(0);
  const [showDialog, setShowDialog] = useState(false);
  const [viewDialog, setViewDialog] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [selectedNote, setSelectedNote] = useState(null);

  // Search filters
  const [filters, setFilters] = useState({
    patient_id: '',
    admission_id: '',
    doctor_id: '',
    from_date: '',
    to_date: '',
    note_status: ''
  });

  // Form data
  const [formData, setFormData] = useState({
    patient_id: '',
    admission_id: '',
    doctor_id: 1,
    department: 'General Medicine',
    specialty: '',
    note_type: 'Daily Progress',

    // Subjective
    chief_complaint: '',
    patient_complaints: '',
    symptoms: '',
    symptom_duration: '',
    patient_narrative: '',

    // Objective
    general_condition: 'Comfortable',
    consciousness_level: 'Alert',

    // Vital Signs
    temperature: '',
    pulse_rate: '',
    blood_pressure_systolic: '',
    blood_pressure_diastolic: '',
    respiratory_rate: '',
    spo2: '',
    weight_kg: '',
    height_cm: '',
    bmi: '',
    pain_score: '',

    // Physical Examination
    cardiovascular_system: '',
    respiratory_system: '',
    gastrointestinal_system: '',
    central_nervous_system: '',
    musculoskeletal_system: '',
    skin_examination: '',
    local_examination: '',
    other_examination: '',

    // Input/Output Monitoring
    fluid_intake_ml: '',
    urine_output_ml: '',
    other_output: '',
    fluid_balance_ml: '',

    // Investigations
    investigation_results: '',
    new_lab_results: '',
    imaging_findings: '',
    pending_investigations: '',

    // Assessment
    current_diagnosis: '',
    condition_status: 'Stable',
    comorbidities: '',
    complications: '',
    concerns: '',
    differential_diagnosis: '',

    // Current Treatment
    current_medications: '',
    iv_fluids: '',
    oxygen_therapy: false,
    oxygen_flow_rate: '',
    diet_orders: '',
    activity_level: 'Bed rest',

    // Plan
    treatment_plan: '',
    medication_changes: '',
    investigations_ordered: '',
    consultations_requested: '',
    procedures_planned: '',
    discharge_planning: '',
    follow_up_plan: '',

    // Nursing Instructions
    nursing_instructions: '',
    monitoring_instructions: '',
    precautions: '',
    special_care_requirements: '',

    // Progress & Outcome
    progress_summary: '',
    response_to_treatment: '',
    expected_course: '',
    estimated_discharge_date: '',

    // Communication
    family_communication: '',
    patient_education: '',
    counseling_provided: '',

    // Multidisciplinary Input
    nursing_notes: '',
    physiotherapy_notes: '',
    dietician_notes: '',
    other_team_notes: '',

    // Critical Events
    critical_events: '',
    interventions_performed: '',
    emergency_response: '',

    // Quality & Safety
    infection_control_measures: '',
    fall_risk_assessment: 'Low',
    pressure_ulcer_risk: 'Low',
    safety_concerns: '',

    created_by: 1
  });

  // Fetch progress notes
  const { data: progressNotes = [], refetch } = useQuery({
    queryKey: ['progress-notes', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.patient_id) params.append('patient_id', filters.patient_id);
      if (filters.admission_id) params.append('admission_id', filters.admission_id);
      if (filters.doctor_id) params.append('doctor_id', filters.doctor_id);
      if (filters.from_date) params.append('from_date', filters.from_date);
      if (filters.to_date) params.append('to_date', filters.to_date);
      if (filters.note_status) params.append('note_status', filters.note_status);

      const res = await axios.get(`${API_URL}/progress-notes?${params.toString()}`);
      return res.data || [];
    }
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data) => {
      const res = await axios.post(`${API_URL}/progress-notes`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Progress note created successfully');
      queryClient.invalidateQueries(['progress-notes']);
      handleCloseDialog();
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to create progress note');
    }
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await axios.put(`${API_URL}/progress-notes/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Progress note updated successfully');
      queryClient.invalidateQueries(['progress-notes']);
      handleCloseDialog();
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to update progress note');
    }
  });

  // Finalize mutation
  const finalizeMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axios.post(`${API_URL}/progress-notes/${id}/finalize`, {
        finalized_by: 1
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Progress note finalized successfully');
      queryClient.invalidateQueries(['progress-notes']);
      setViewDialog(false);
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to finalize progress note');
    }
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axios.delete(`${API_URL}/progress-notes/${id}`);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Progress note cancelled successfully');
      queryClient.invalidateQueries(['progress-notes']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to cancel progress note');
    }
  });

  const handleOpenDialog = (note = null) => {
    if (note) {
      setEditingNote(note);
      setFormData(note);
    } else {
      setEditingNote(null);
      resetForm();
    }
    setShowDialog(true);
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
    setEditingNote(null);
    resetForm();
  };

  const handleViewNote = async (id) => {
    try {
      const res = await axios.get(`${API_URL}/progress-notes/${id}`);
      setSelectedNote(res.data);
      setViewDialog(true);
    } catch (error) {
      toast.error('Failed to load progress note');
    }
  };

  const handleSubmit = () => {
    if (!formData.patient_id) {
      toast.error('Please select a patient');
      return;
    }

    if (editingNote) {
      updateMutation.mutate({ id: editingNote.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: '',
      admission_id: '',
      doctor_id: 1,
      department: 'General Medicine',
      specialty: '',
      note_type: 'Daily Progress',
      chief_complaint: '',
      patient_complaints: '',
      symptoms: '',
      symptom_duration: '',
      patient_narrative: '',
      general_condition: 'Comfortable',
      consciousness_level: 'Alert',
      temperature: '',
      pulse_rate: '',
      blood_pressure_systolic: '',
      blood_pressure_diastolic: '',
      respiratory_rate: '',
      spo2: '',
      weight_kg: '',
      height_cm: '',
      bmi: '',
      pain_score: '',
      cardiovascular_system: '',
      respiratory_system: '',
      gastrointestinal_system: '',
      central_nervous_system: '',
      musculoskeletal_system: '',
      skin_examination: '',
      local_examination: '',
      other_examination: '',
      fluid_intake_ml: '',
      urine_output_ml: '',
      other_output: '',
      fluid_balance_ml: '',
      investigation_results: '',
      new_lab_results: '',
      imaging_findings: '',
      pending_investigations: '',
      current_diagnosis: '',
      condition_status: 'Stable',
      comorbidities: '',
      complications: '',
      concerns: '',
      differential_diagnosis: '',
      current_medications: '',
      iv_fluids: '',
      oxygen_therapy: false,
      oxygen_flow_rate: '',
      diet_orders: '',
      activity_level: 'Bed rest',
      treatment_plan: '',
      medication_changes: '',
      investigations_ordered: '',
      consultations_requested: '',
      procedures_planned: '',
      discharge_planning: '',
      follow_up_plan: '',
      nursing_instructions: '',
      monitoring_instructions: '',
      precautions: '',
      special_care_requirements: '',
      progress_summary: '',
      response_to_treatment: '',
      expected_course: '',
      estimated_discharge_date: '',
      family_communication: '',
      patient_education: '',
      counseling_provided: '',
      nursing_notes: '',
      physiotherapy_notes: '',
      dietician_notes: '',
      other_team_notes: '',
      critical_events: '',
      interventions_performed: '',
      emergency_response: '',
      infection_control_measures: '',
      fall_risk_assessment: 'Low',
      pressure_ulcer_risk: 'Low',
      safety_concerns: '',
      created_by: 1
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      'Draft': 'default',
      'Finalized': 'success',
      'Cancelled': 'error',
      'Amended': 'warning'
    };
    return colors[status] || 'default';
  };

  const getConditionStatusColor = (status) => {
    const colors = {
      'Improving': 'success',
      'Stable': 'info',
      'Deteriorating': 'warning',
      'Critical': 'error'
    };
    return colors[status] || 'default';
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">
          Progress Notes (IPD)
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          New Progress Note
        </Button>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              label="Patient ID"
              value={filters.patient_id}
              onChange={(e) => setFilters({ ...filters, patient_id: e.target.value })}
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              label="Admission ID"
              value={filters.admission_id}
              onChange={(e) => setFilters({ ...filters, admission_id: e.target.value })}
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              type="date"
              label="From Date"
              value={filters.from_date}
              onChange={(e) => setFilters({ ...filters, from_date: e.target.value })}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              type="date"
              label="To Date"
              value={filters.to_date}
              onChange={(e) => setFilters({ ...filters, to_date: e.target.value })}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              select
              fullWidth
              label="Status"
              value={filters.note_status}
              onChange={(e) => setFilters({ ...filters, note_status: e.target.value })}
              size="small"
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="Draft">Draft</MenuItem>
              <MenuItem value="Finalized">Finalized</MenuItem>
              <MenuItem value="Cancelled">Cancelled</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Paper>

      {/* Progress Notes Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
              <TableCell><strong>Note #</strong></TableCell>
              <TableCell><strong>Date/Time</strong></TableCell>
              <TableCell><strong>Patient</strong></TableCell>
              <TableCell><strong>UHID</strong></TableCell>
              <TableCell><strong>Doctor</strong></TableCell>
              <TableCell><strong>Condition</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {progressNotes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">No progress notes found</TableCell>
              </TableRow>
            ) : (
              progressNotes.map((note) => (
                <TableRow key={note.id} hover>
                  <TableCell>{note.note_number}</TableCell>
                  <TableCell>
                    {new Date(note.note_date).toLocaleDateString()}<br />
                    <small>{note.note_time?.substring(0, 5)}</small>
                  </TableCell>
                  <TableCell>{note.patient_name}</TableCell>
                  <TableCell>{note.uhid}</TableCell>
                  <TableCell>{note.doctor_name}</TableCell>
                  <TableCell>
                    {note.condition_status && (
                      <Chip
                        label={note.condition_status}
                        color={getConditionStatusColor(note.condition_status)}
                        size="small"
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={note.note_status || 'Draft'}
                      color={getStatusColor(note.note_status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => handleViewNote(note.id)}
                      title="View Details"
                    >
                      <ViewIcon />
                    </IconButton>
                    {note.note_status === 'Draft' && (
                      <>
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleOpenDialog(note)}
                          title="Edit"
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => deleteMutation.mutate(note.id)}
                          title="Cancel"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Create/Edit Dialog */}
      <Dialog
        open={showDialog}
        onClose={handleCloseDialog}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          {editingNote ? 'Edit Progress Note' : 'New Progress Note'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
              <Tab label="Basic Info" />
              <Tab label="Subjective" />
              <Tab label="Objective" />
              <Tab label="Assessment" />
              <Tab label="Plan" />
              <Tab label="Other" />
            </Tabs>

            {/* Tab 0: Basic Info */}
            {activeTab === 0 && (
              <Box sx={{ mt: 3 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Patient ID *"
                      value={formData.patient_id}
                      onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Admission ID"
                      value={formData.admission_id}
                      onChange={(e) => setFormData({ ...formData, admission_id: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Department"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Specialty"
                      value={formData.specialty}
                      onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      select
                      fullWidth
                      label="Note Type"
                      value={formData.note_type}
                      onChange={(e) => setFormData({ ...formData, note_type: e.target.value })}
                    >
                      <MenuItem value="Daily Progress">Daily Progress</MenuItem>
                      <MenuItem value="Admission">Admission</MenuItem>
                      <MenuItem value="Transfer">Transfer</MenuItem>
                      <MenuItem value="Pre-Op">Pre-Op</MenuItem>
                      <MenuItem value="Post-Op">Post-Op</MenuItem>
                    </TextField>
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Tab 1: Subjective */}
            {activeTab === 1 && (
              <Box sx={{ mt: 3 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Chief Complaint"
                      value={formData.chief_complaint}
                      onChange={(e) => setFormData({ ...formData, chief_complaint: e.target.value })}
                      multiline
                      rows={2}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Patient Complaints"
                      value={formData.patient_complaints}
                      onChange={(e) => setFormData({ ...formData, patient_complaints: e.target.value })}
                      multiline
                      rows={2}
                    />
                  </Grid>
                  <Grid item xs={12} md={8}>
                    <TextField
                      fullWidth
                      label="Symptoms"
                      value={formData.symptoms}
                      onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
                      multiline
                      rows={2}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Symptom Duration"
                      value={formData.symptom_duration}
                      onChange={(e) => setFormData({ ...formData, symptom_duration: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Patient Narrative"
                      value={formData.patient_narrative}
                      onChange={(e) => setFormData({ ...formData, patient_narrative: e.target.value })}
                      multiline
                      rows={3}
                    />
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Tab 2: Objective */}
            {activeTab === 2 && (
              <Box sx={{ mt: 3 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      select
                      fullWidth
                      label="General Condition"
                      value={formData.general_condition}
                      onChange={(e) => setFormData({ ...formData, general_condition: e.target.value })}
                    >
                      <MenuItem value="Comfortable">Comfortable</MenuItem>
                      <MenuItem value="Distressed">Distressed</MenuItem>
                      <MenuItem value="Critical">Critical</MenuItem>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      select
                      fullWidth
                      label="Consciousness Level"
                      value={formData.consciousness_level}
                      onChange={(e) => setFormData({ ...formData, consciousness_level: e.target.value })}
                    >
                      <MenuItem value="Alert">Alert</MenuItem>
                      <MenuItem value="Drowsy">Drowsy</MenuItem>
                      <MenuItem value="Confused">Confused</MenuItem>
                      <MenuItem value="Unconscious">Unconscious</MenuItem>
                    </TextField>
                  </Grid>

                  <Grid item xs={12}>
                    <Typography variant="subtitle2" gutterBottom>Vital Signs</Typography>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Temperature (°C)"
                      value={formData.temperature}
                      onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Pulse Rate (bpm)"
                      value={formData.pulse_rate}
                      onChange={(e) => setFormData({ ...formData, pulse_rate: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <TextField
                      fullWidth
                      type="number"
                      label="BP Systolic"
                      value={formData.blood_pressure_systolic}
                      onChange={(e) => setFormData({ ...formData, blood_pressure_systolic: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <TextField
                      fullWidth
                      type="number"
                      label="BP Diastolic"
                      value={formData.blood_pressure_diastolic}
                      onChange={(e) => setFormData({ ...formData, blood_pressure_diastolic: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Respiratory Rate"
                      value={formData.respiratory_rate}
                      onChange={(e) => setFormData({ ...formData, respiratory_rate: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <TextField
                      fullWidth
                      type="number"
                      label="SPO2 (%)"
                      value={formData.spo2}
                      onChange={(e) => setFormData({ ...formData, spo2: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Weight (kg)"
                      value={formData.weight_kg}
                      onChange={(e) => setFormData({ ...formData, weight_kg: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Pain Score (0-10)"
                      value={formData.pain_score}
                      onChange={(e) => setFormData({ ...formData, pain_score: e.target.value })}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="subtitle2" gutterBottom>Physical Examination</Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Cardiovascular System"
                      value={formData.cardiovascular_system}
                      onChange={(e) => setFormData({ ...formData, cardiovascular_system: e.target.value })}
                      multiline
                      rows={2}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Respiratory System"
                      value={formData.respiratory_system}
                      onChange={(e) => setFormData({ ...formData, respiratory_system: e.target.value })}
                      multiline
                      rows={2}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Gastrointestinal System"
                      value={formData.gastrointestinal_system}
                      onChange={(e) => setFormData({ ...formData, gastrointestinal_system: e.target.value })}
                      multiline
                      rows={2}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Central Nervous System"
                      value={formData.central_nervous_system}
                      onChange={(e) => setFormData({ ...formData, central_nervous_system: e.target.value })}
                      multiline
                      rows={2}
                    />
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Tab 3: Assessment */}
            {activeTab === 3 && (
              <Box sx={{ mt: 3 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Current Diagnosis"
                      value={formData.current_diagnosis}
                      onChange={(e) => setFormData({ ...formData, current_diagnosis: e.target.value })}
                      multiline
                      rows={2}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      select
                      fullWidth
                      label="Condition Status"
                      value={formData.condition_status}
                      onChange={(e) => setFormData({ ...formData, condition_status: e.target.value })}
                    >
                      <MenuItem value="Improving">Improving</MenuItem>
                      <MenuItem value="Stable">Stable</MenuItem>
                      <MenuItem value="Deteriorating">Deteriorating</MenuItem>
                      <MenuItem value="Critical">Critical</MenuItem>
                    </TextField>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Comorbidities"
                      value={formData.comorbidities}
                      onChange={(e) => setFormData({ ...formData, comorbidities: e.target.value })}
                      multiline
                      rows={2}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Complications"
                      value={formData.complications}
                      onChange={(e) => setFormData({ ...formData, complications: e.target.value })}
                      multiline
                      rows={2}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Investigation Results"
                      value={formData.investigation_results}
                      onChange={(e) => setFormData({ ...formData, investigation_results: e.target.value })}
                      multiline
                      rows={3}
                    />
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Tab 4: Plan */}
            {activeTab === 4 && (
              <Box sx={{ mt: 3 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Treatment Plan"
                      value={formData.treatment_plan}
                      onChange={(e) => setFormData({ ...formData, treatment_plan: e.target.value })}
                      multiline
                      rows={3}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Current Medications"
                      value={formData.current_medications}
                      onChange={(e) => setFormData({ ...formData, current_medications: e.target.value })}
                      multiline
                      rows={2}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Medication Changes"
                      value={formData.medication_changes}
                      onChange={(e) => setFormData({ ...formData, medication_changes: e.target.value })}
                      multiline
                      rows={2}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Investigations Ordered"
                      value={formData.investigations_ordered}
                      onChange={(e) => setFormData({ ...formData, investigations_ordered: e.target.value })}
                      multiline
                      rows={2}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Nursing Instructions"
                      value={formData.nursing_instructions}
                      onChange={(e) => setFormData({ ...formData, nursing_instructions: e.target.value })}
                      multiline
                      rows={2}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Follow-up Plan"
                      value={formData.follow_up_plan}
                      onChange={(e) => setFormData({ ...formData, follow_up_plan: e.target.value })}
                      multiline
                      rows={2}
                    />
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Tab 5: Other */}
            {activeTab === 5 && (
              <Box sx={{ mt: 3 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Progress Summary"
                      value={formData.progress_summary}
                      onChange={(e) => setFormData({ ...formData, progress_summary: e.target.value })}
                      multiline
                      rows={3}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Family Communication"
                      value={formData.family_communication}
                      onChange={(e) => setFormData({ ...formData, family_communication: e.target.value })}
                      multiline
                      rows={2}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Nursing Notes"
                      value={formData.nursing_notes}
                      onChange={(e) => setFormData({ ...formData, nursing_notes: e.target.value })}
                      multiline
                      rows={2}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      select
                      fullWidth
                      label="Fall Risk Assessment"
                      value={formData.fall_risk_assessment}
                      onChange={(e) => setFormData({ ...formData, fall_risk_assessment: e.target.value })}
                    >
                      <MenuItem value="Low">Low</MenuItem>
                      <MenuItem value="Medium">Medium</MenuItem>
                      <MenuItem value="High">High</MenuItem>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      select
                      fullWidth
                      label="Pressure Ulcer Risk"
                      value={formData.pressure_ulcer_risk}
                      onChange={(e) => setFormData({ ...formData, pressure_ulcer_risk: e.target.value })}
                    >
                      <MenuItem value="Low">Low</MenuItem>
                      <MenuItem value="Medium">Medium</MenuItem>
                      <MenuItem value="High">High</MenuItem>
                    </TextField>
                  </Grid>
                </Grid>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSubmit}
            disabled={createMutation.isLoading || updateMutation.isLoading}
          >
            {editingNote ? 'Update' : 'Create'} Progress Note
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog
        open={viewDialog}
        onClose={() => setViewDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Progress Note Details</DialogTitle>
        <DialogContent>
          {selectedNote && (
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="h6">{selectedNote.note_number}</Typography>
                  <Chip
                    label={selectedNote.note_status || 'Draft'}
                    color={getStatusColor(selectedNote.note_status)}
                    sx={{ mr: 1 }}
                  />
                  {selectedNote.condition_status && (
                    <Chip
                      label={selectedNote.condition_status}
                      color={getConditionStatusColor(selectedNote.condition_status)}
                    />
                  )}
                </Grid>

                {selectedNote.current_diagnosis && (
                  <>
                    <Grid item xs={12}>
                      <Divider sx={{ my: 1 }} />
                      <Typography variant="subtitle2">Current Diagnosis</Typography>
                      <Typography variant="body2">{selectedNote.current_diagnosis}</Typography>
                    </Grid>
                  </>
                )}

                {selectedNote.treatment_plan && (
                  <>
                    <Grid item xs={12}>
                      <Divider sx={{ my: 1 }} />
                      <Typography variant="subtitle2">Treatment Plan</Typography>
                      <Typography variant="body2">{selectedNote.treatment_plan}</Typography>
                    </Grid>
                  </>
                )}

                {selectedNote.progress_summary && (
                  <>
                    <Grid item xs={12}>
                      <Divider sx={{ my: 1 }} />
                      <Typography variant="subtitle2">Progress Summary</Typography>
                      <Typography variant="body2">{selectedNote.progress_summary}</Typography>
                    </Grid>
                  </>
                )}
              </Grid>

              {selectedNote.note_status === 'Draft' && (
                <Box sx={{ mt: 3 }}>
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<FinalizeIcon />}
                    onClick={() => finalizeMutation.mutate(selectedNote.id)}
                    disabled={finalizeMutation.isLoading}
                  >
                    Finalize Note
                  </Button>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProgressNotesPage;
