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
  InputAdornment,
  Tabs,
  Tab,
  Alert,
  Divider
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  LocalHospital as VitalIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:4001/api';

const VitalChartsPage = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Search filters
  const [filters, setFilters] = useState({
    patient_id: '',
    from_date: '',
    to_date: '',
    location: ''
  });

  // Form data
  const [formData, setFormData] = useState({
    patient_id: '',
    admission_id: '',
    consultation_id: '',
    recorded_by_role: 'Nurse',
    location: 'Ward',
    ward: '',
    bed_number: '',

    // Basic Vitals
    temperature_celsius: '',
    temperature_fahrenheit: '',
    temperature_site: 'Oral',
    bp_systolic: '',
    bp_diastolic: '',
    bp_position: 'Sitting',
    pulse_rate: '',
    pulse_rhythm: 'Regular',
    respiratory_rate: '',

    // Oxygen Saturation
    spo2_percent: '',
    oxygen_support: false,
    oxygen_delivery_method: 'Room air',
    oxygen_flow_rate: '',

    // Pain Assessment
    pain_score: '',
    pain_scale_used: 'Numeric',
    pain_location: '',

    // Consciousness Level
    consciousness_level: 'Alert',
    glasgow_coma_scale: '',
    gcs_eye_response: '',
    gcs_verbal_response: '',
    gcs_motor_response: '',

    // Blood Glucose
    blood_glucose_mgdl: '',
    glucose_timing: 'Random',

    // Weight & Nutrition
    weight_kg: '',
    height_cm: '',

    // Intake & Output
    fluid_intake_ml: '',
    urine_output_ml: '',

    // Critical Care (if applicable)
    cvp_cmh2o: '',
    on_ventilator: false,
    ventilator_mode: '',

    // Assessments
    skin_condition: 'Warm',
    skin_color: 'Normal',
    edema_present: false,
    edema_location: '',

    // Observations
    trending: 'Stable',
    abnormal_findings: '',
    actions_taken: '',

    // Early Warning Score
    news_score: '',
    news_risk_level: 'Low',

    // Nursing Notes
    nursing_notes: ''
  });

  // Fetch vital charts
  const { data: vitalCharts = [], refetch } = useQuery({
    queryKey: ['vital-charts', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.patient_id) params.append('patient_id', filters.patient_id);
      if (filters.from_date) params.append('from_date', filters.from_date);
      if (filters.to_date) params.append('to_date', filters.to_date);
      if (filters.location) params.append('location', filters.location);

      const res = await axios.get(`${API_URL}/vital-charts?${params.toString()}`);
      return res.data.data || [];
    }
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data) => {
      const res = await axios.post(`${API_URL}/vital-charts`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Vital signs recorded successfully');
      queryClient.invalidateQueries(['vital-charts']);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to record vital signs');
    }
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await axios.put(`${API_URL}/vital-charts/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Vital signs updated successfully');
      queryClient.invalidateQueries(['vital-charts']);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update vital signs');
    }
  });

  const resetForm = () => {
    setFormData({
      patient_id: '',
      admission_id: '',
      consultation_id: '',
      recorded_by_role: 'Nurse',
      location: 'Ward',
      ward: '',
      bed_number: '',
      temperature_celsius: '',
      temperature_fahrenheit: '',
      temperature_site: 'Oral',
      bp_systolic: '',
      bp_diastolic: '',
      bp_position: 'Sitting',
      pulse_rate: '',
      pulse_rhythm: 'Regular',
      respiratory_rate: '',
      spo2_percent: '',
      oxygen_support: false,
      oxygen_delivery_method: 'Room air',
      oxygen_flow_rate: '',
      pain_score: '',
      pain_scale_used: 'Numeric',
      pain_location: '',
      consciousness_level: 'Alert',
      glasgow_coma_scale: '',
      gcs_eye_response: '',
      gcs_verbal_response: '',
      gcs_motor_response: '',
      blood_glucose_mgdl: '',
      glucose_timing: 'Random',
      weight_kg: '',
      height_cm: '',
      fluid_intake_ml: '',
      urine_output_ml: '',
      cvp_cmh2o: '',
      on_ventilator: false,
      ventilator_mode: '',
      skin_condition: 'Warm',
      skin_color: 'Normal',
      edema_present: false,
      edema_location: '',
      trending: 'Stable',
      abnormal_findings: '',
      actions_taken: '',
      news_score: '',
      news_risk_level: 'Low',
      nursing_notes: ''
    });
    setShowForm(false);
    setEditingId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.patient_id) {
      toast.error('Patient ID is required');
      return;
    }

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (vitalChart) => {
    setFormData({
      patient_id: vitalChart.patient_id || '',
      admission_id: vitalChart.admission_id || '',
      consultation_id: vitalChart.consultation_id || '',
      recorded_by_role: vitalChart.recorded_by_role || 'Nurse',
      location: vitalChart.location || 'Ward',
      ward: vitalChart.ward || '',
      bed_number: vitalChart.bed_number || '',
      temperature_celsius: vitalChart.temperature_celsius || '',
      temperature_fahrenheit: vitalChart.temperature_fahrenheit || '',
      temperature_site: vitalChart.temperature_site || 'Oral',
      bp_systolic: vitalChart.bp_systolic || '',
      bp_diastolic: vitalChart.bp_diastolic || '',
      bp_position: vitalChart.bp_position || 'Sitting',
      pulse_rate: vitalChart.pulse_rate || '',
      pulse_rhythm: vitalChart.pulse_rhythm || 'Regular',
      respiratory_rate: vitalChart.respiratory_rate || '',
      spo2_percent: vitalChart.spo2_percent || '',
      oxygen_support: vitalChart.oxygen_support || false,
      oxygen_delivery_method: vitalChart.oxygen_delivery_method || 'Room air',
      oxygen_flow_rate: vitalChart.oxygen_flow_rate || '',
      pain_score: vitalChart.pain_score || '',
      pain_scale_used: vitalChart.pain_scale_used || 'Numeric',
      pain_location: vitalChart.pain_location || '',
      consciousness_level: vitalChart.consciousness_level || 'Alert',
      glasgow_coma_scale: vitalChart.glasgow_coma_scale || '',
      gcs_eye_response: vitalChart.gcs_eye_response || '',
      gcs_verbal_response: vitalChart.gcs_verbal_response || '',
      gcs_motor_response: vitalChart.gcs_motor_response || '',
      blood_glucose_mgdl: vitalChart.blood_glucose_mgdl || '',
      glucose_timing: vitalChart.glucose_timing || 'Random',
      weight_kg: vitalChart.weight_kg || '',
      height_cm: vitalChart.height_cm || '',
      fluid_intake_ml: vitalChart.fluid_intake_ml || '',
      urine_output_ml: vitalChart.urine_output_ml || '',
      cvp_cmh2o: vitalChart.cvp_cmh2o || '',
      on_ventilator: vitalChart.on_ventilator || false,
      ventilator_mode: vitalChart.ventilator_mode || '',
      skin_condition: vitalChart.skin_condition || 'Warm',
      skin_color: vitalChart.skin_color || 'Normal',
      edema_present: vitalChart.edema_present || false,
      edema_location: vitalChart.edema_location || '',
      trending: vitalChart.trending || 'Stable',
      abnormal_findings: vitalChart.abnormal_findings || '',
      actions_taken: vitalChart.actions_taken || '',
      news_score: vitalChart.news_score || '',
      news_risk_level: vitalChart.news_risk_level || 'Low',
      nursing_notes: vitalChart.nursing_notes || ''
    });
    setEditingId(vitalChart.id);
    setShowForm(true);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <VitalIcon sx={{ fontSize: 40, color: 'primary.main' }} />
          <Typography variant="h4" fontWeight="bold">
            Vital Signs Monitoring
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          Record Vital Signs
        </Button>
      </Box>

      {showForm && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            {editingId ? 'Edit Vital Signs' : 'Record New Vital Signs'}
          </Typography>

          <Box component="form" onSubmit={handleSubmit}>
            <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} sx={{ mb: 3 }}>
              <Tab label="Patient Info" />
              <Tab label="Basic Vitals" />
              <Tab label="Advanced Assessment" />
              <Tab label="Clinical Notes" />
            </Tabs>

            {activeTab === 0 && (
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Patient ID"
                    required
                    value={formData.patient_id}
                    onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Admission ID"
                    value={formData.admission_id}
                    onChange={(e) => setFormData({ ...formData, admission_id: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Consultation ID"
                    value={formData.consultation_id}
                    onChange={(e) => setFormData({ ...formData, consultation_id: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    select
                    label="Recorded By Role"
                    value={formData.recorded_by_role}
                    onChange={(e) => setFormData({ ...formData, recorded_by_role: e.target.value })}
                  >
                    <MenuItem value="Nurse">Nurse</MenuItem>
                    <MenuItem value="Doctor">Doctor</MenuItem>
                    <MenuItem value="Paramedic">Paramedic</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    select
                    label="Location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  >
                    <MenuItem value="Ward">Ward</MenuItem>
                    <MenuItem value="ICU">ICU</MenuItem>
                    <MenuItem value="OT">OT</MenuItem>
                    <MenuItem value="Emergency">Emergency</MenuItem>
                    <MenuItem value="OPD">OPD</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} md={2}>
                  <TextField
                    fullWidth
                    label="Ward"
                    value={formData.ward}
                    onChange={(e) => setFormData({ ...formData, ward: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={2}>
                  <TextField
                    fullWidth
                    label="Bed Number"
                    value={formData.bed_number}
                    onChange={(e) => setFormData({ ...formData, bed_number: e.target.value })}
                  />
                </Grid>
              </Grid>
            )}

            {activeTab === 1 && (
              <Grid container spacing={2}>
                <Grid item xs={12}><Typography variant="subtitle1" fontWeight="bold" color="primary">Temperature</Typography></Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Temperature (°C)"
                    type="number"
                    value={formData.temperature_celsius}
                    onChange={(e) => setFormData({ ...formData, temperature_celsius: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Temperature (°F)"
                    type="number"
                    value={formData.temperature_fahrenheit}
                    onChange={(e) => setFormData({ ...formData, temperature_fahrenheit: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    select
                    label="Temperature Site"
                    value={formData.temperature_site}
                    onChange={(e) => setFormData({ ...formData, temperature_site: e.target.value })}
                  >
                    <MenuItem value="Oral">Oral</MenuItem>
                    <MenuItem value="Axillary">Axillary</MenuItem>
                    <MenuItem value="Rectal">Rectal</MenuItem>
                    <MenuItem value="Tympanic">Tympanic</MenuItem>
                    <MenuItem value="Temporal">Temporal</MenuItem>
                  </TextField>
                </Grid>

                <Grid item xs={12}><Divider /><Typography variant="subtitle1" fontWeight="bold" color="primary" sx={{ mt: 1 }}>Blood Pressure</Typography></Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Systolic BP"
                    type="number"
                    value={formData.bp_systolic}
                    onChange={(e) => setFormData({ ...formData, bp_systolic: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Diastolic BP"
                    type="number"
                    value={formData.bp_diastolic}
                    onChange={(e) => setFormData({ ...formData, bp_diastolic: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    select
                    label="Position"
                    value={formData.bp_position}
                    onChange={(e) => setFormData({ ...formData, bp_position: e.target.value })}
                  >
                    <MenuItem value="Sitting">Sitting</MenuItem>
                    <MenuItem value="Standing">Standing</MenuItem>
                    <MenuItem value="Lying">Lying</MenuItem>
                  </TextField>
                </Grid>

                <Grid item xs={12}><Divider /><Typography variant="subtitle1" fontWeight="bold" color="primary" sx={{ mt: 1 }}>Pulse & Respiratory</Typography></Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Pulse Rate (bpm)"
                    type="number"
                    value={formData.pulse_rate}
                    onChange={(e) => setFormData({ ...formData, pulse_rate: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    select
                    label="Pulse Rhythm"
                    value={formData.pulse_rhythm}
                    onChange={(e) => setFormData({ ...formData, pulse_rhythm: e.target.value })}
                  >
                    <MenuItem value="Regular">Regular</MenuItem>
                    <MenuItem value="Irregular">Irregular</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Respiratory Rate"
                    type="number"
                    value={formData.respiratory_rate}
                    onChange={(e) => setFormData({ ...formData, respiratory_rate: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="SpO2 (%)"
                    type="number"
                    value={formData.spo2_percent}
                    onChange={(e) => setFormData({ ...formData, spo2_percent: e.target.value })}
                  />
                </Grid>

                <Grid item xs={12}><Divider /><Typography variant="subtitle1" fontWeight="bold" color="primary" sx={{ mt: 1 }}>Blood Glucose</Typography></Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Blood Glucose (mg/dL)"
                    type="number"
                    value={formData.blood_glucose_mgdl}
                    onChange={(e) => setFormData({ ...formData, blood_glucose_mgdl: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    select
                    label="Timing"
                    value={formData.glucose_timing}
                    onChange={(e) => setFormData({ ...formData, glucose_timing: e.target.value })}
                  >
                    <MenuItem value="Fasting">Fasting</MenuItem>
                    <MenuItem value="Random">Random</MenuItem>
                    <MenuItem value="Post-prandial">Post-prandial</MenuItem>
                    <MenuItem value="Pre-meal">Pre-meal</MenuItem>
                  </TextField>
                </Grid>
              </Grid>
            )}

            {activeTab === 2 && (
              <Grid container spacing={2}>
                <Grid item xs={12}><Typography variant="subtitle1" fontWeight="bold" color="primary">Pain Assessment</Typography></Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Pain Score (0-10)"
                    type="number"
                    value={formData.pain_score}
                    onChange={(e) => setFormData({ ...formData, pain_score: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    select
                    label="Pain Scale"
                    value={formData.pain_scale_used}
                    onChange={(e) => setFormData({ ...formData, pain_scale_used: e.target.value })}
                  >
                    <MenuItem value="Numeric">Numeric</MenuItem>
                    <MenuItem value="FACES">FACES</MenuItem>
                    <MenuItem value="FLACC">FLACC</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Pain Location"
                    value={formData.pain_location}
                    onChange={(e) => setFormData({ ...formData, pain_location: e.target.value })}
                  />
                </Grid>

                <Grid item xs={12}><Divider /><Typography variant="subtitle1" fontWeight="bold" color="primary" sx={{ mt: 1 }}>Consciousness Level</Typography></Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    select
                    label="Consciousness Level"
                    value={formData.consciousness_level}
                    onChange={(e) => setFormData({ ...formData, consciousness_level: e.target.value })}
                  >
                    <MenuItem value="Alert">Alert</MenuItem>
                    <MenuItem value="Drowsy">Drowsy</MenuItem>
                    <MenuItem value="Stupor">Stupor</MenuItem>
                    <MenuItem value="Coma">Coma</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="GCS Total (3-15)"
                    type="number"
                    value={formData.glasgow_coma_scale}
                    onChange={(e) => setFormData({ ...formData, glasgow_coma_scale: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={2}>
                  <TextField
                    fullWidth
                    label="GCS Eye"
                    type="number"
                    value={formData.gcs_eye_response}
                    onChange={(e) => setFormData({ ...formData, gcs_eye_response: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={2}>
                  <TextField
                    fullWidth
                    label="GCS Verbal"
                    type="number"
                    value={formData.gcs_verbal_response}
                    onChange={(e) => setFormData({ ...formData, gcs_verbal_response: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={2}>
                  <TextField
                    fullWidth
                    label="GCS Motor"
                    type="number"
                    value={formData.gcs_motor_response}
                    onChange={(e) => setFormData({ ...formData, gcs_motor_response: e.target.value })}
                  />
                </Grid>

                <Grid item xs={12}><Divider /><Typography variant="subtitle1" fontWeight="bold" color="primary" sx={{ mt: 1 }}>Weight & Measurements</Typography></Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Weight (kg)"
                    type="number"
                    value={formData.weight_kg}
                    onChange={(e) => setFormData({ ...formData, weight_kg: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Height (cm)"
                    type="number"
                    value={formData.height_cm}
                    onChange={(e) => setFormData({ ...formData, height_cm: e.target.value })}
                  />
                </Grid>

                <Grid item xs={12}><Divider /><Typography variant="subtitle1" fontWeight="bold" color="primary" sx={{ mt: 1 }}>Intake & Output</Typography></Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Fluid Intake (mL)"
                    type="number"
                    value={formData.fluid_intake_ml}
                    onChange={(e) => setFormData({ ...formData, fluid_intake_ml: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Urine Output (mL)"
                    type="number"
                    value={formData.urine_output_ml}
                    onChange={(e) => setFormData({ ...formData, urine_output_ml: e.target.value })}
                  />
                </Grid>
              </Grid>
            )}

            {activeTab === 3 && (
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    select
                    label="Trending"
                    value={formData.trending}
                    onChange={(e) => setFormData({ ...formData, trending: e.target.value })}
                  >
                    <MenuItem value="Improving">Improving</MenuItem>
                    <MenuItem value="Stable">Stable</MenuItem>
                    <MenuItem value="Deteriorating">Deteriorating</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    select
                    label="NEWS Risk Level"
                    value={formData.news_risk_level}
                    onChange={(e) => setFormData({ ...formData, news_risk_level: e.target.value })}
                  >
                    <MenuItem value="Low">Low</MenuItem>
                    <MenuItem value="Medium">Medium</MenuItem>
                    <MenuItem value="High">High</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Abnormal Findings"
                    value={formData.abnormal_findings}
                    onChange={(e) => setFormData({ ...formData, abnormal_findings: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Actions Taken"
                    value={formData.actions_taken}
                    onChange={(e) => setFormData({ ...formData, actions_taken: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Nursing Notes"
                    value={formData.nursing_notes}
                    onChange={(e) => setFormData({ ...formData, nursing_notes: e.target.value })}
                  />
                </Grid>
              </Grid>
            )}

            <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
              <Button type="submit" variant="contained" disabled={createMutation.isPending || updateMutation.isPending}>
                {editingId ? 'Update Vital Signs' : 'Record Vital Signs'}
              </Button>
              <Button variant="outlined" onClick={resetForm}>
                Cancel
              </Button>
            </Box>
          </Box>
        </Paper>
      )}

      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6">Vital Signs Records</Typography>
          <IconButton onClick={refetch} color="primary">
            <RefreshIcon />
          </IconButton>
        </Box>

        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              label="Patient ID"
              size="small"
              value={filters.patient_id}
              onChange={(e) => setFilters({ ...filters, patient_id: e.target.value })}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                )
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              label="From Date"
              type="date"
              size="small"
              InputLabelProps={{ shrink: true }}
              value={filters.from_date}
              onChange={(e) => setFilters({ ...filters, from_date: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              label="To Date"
              type="date"
              size="small"
              InputLabelProps={{ shrink: true }}
              value={filters.to_date}
              onChange={(e) => setFilters({ ...filters, to_date: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              select
              label="Location"
              size="small"
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
            >
              <MenuItem value="">All Locations</MenuItem>
              <MenuItem value="Ward">Ward</MenuItem>
              <MenuItem value="ICU">ICU</MenuItem>
              <MenuItem value="OT">OT</MenuItem>
              <MenuItem value="Emergency">Emergency</MenuItem>
              <MenuItem value="OPD">OPD</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Record #</TableCell>
                <TableCell>Patient</TableCell>
                <TableCell>Date & Time</TableCell>
                <TableCell>Location</TableCell>
                <TableCell>Temp (°C)</TableCell>
                <TableCell>BP</TableCell>
                <TableCell>Pulse</TableCell>
                <TableCell>SpO2</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {vitalCharts.map((vitalChart) => (
                <TableRow key={vitalChart.id}>
                  <TableCell>{vitalChart.vital_record_number}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      {vitalChart.patient_name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {vitalChart.uhid}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {new Date(vitalChart.recorded_datetime).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Chip label={vitalChart.location} size="small" color="default" />
                  </TableCell>
                  <TableCell>{vitalChart.temperature_celsius || '-'}</TableCell>
                  <TableCell>
                    {vitalChart.bp_systolic && vitalChart.bp_diastolic
                      ? `${vitalChart.bp_systolic}/${vitalChart.bp_diastolic}`
                      : '-'}
                  </TableCell>
                  <TableCell>{vitalChart.pulse_rate || '-'}</TableCell>
                  <TableCell>{vitalChart.spo2_percent ? `${vitalChart.spo2_percent}%` : '-'}</TableCell>
                  <TableCell>
                    <Chip
                      label={vitalChart.trending || 'Stable'}
                      size="small"
                      color={
                        vitalChart.trending === 'Improving'
                          ? 'success'
                          : vitalChart.trending === 'Deteriorating'
                          ? 'error'
                          : 'default'
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton size="small" onClick={() => handleEdit(vitalChart)} color="primary">
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {vitalCharts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={10} align="center">
                    <Typography variant="body2" color="text.secondary">
                      No vital signs records found
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default VitalChartsPage;
