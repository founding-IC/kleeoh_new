import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  MenuItem,
  IconButton,
  Tabs,
  Tab,
  Divider,
  Card,
  FormControlLabel,
  Checkbox,
  Alert
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Print as PrintIcon,
  Send as SendIcon,
  CheckCircle as SignIcon
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';

const API_URL = 'http://localhost:4001/api';

const PrescriptionsPage = () => {
  const queryClient = useQueryClient();
  const [openDialog, setOpenDialog] = useState(false);
  const [viewDialog, setViewDialog] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [filterStatus, setFilterStatus] = useState('');

  const [formData, setFormData] = useState({
    patient_id: '',
    consultation_id: '',
    appointment_id: '',
    admission_id: '',
    department: '',
    specialty: '',
    prescription_type: 'OPD',
    is_follow_up: false,
    chief_complaint: '',
    diagnosis: '',
    clinical_notes: '',
    temperature: '',
    blood_pressure: '',
    pulse_rate: '',
    weight_kg: '',
    known_allergies: '',
    drug_allergies: '',
    special_precautions: '',
    warnings: '',
    follow_up_required: false,
    follow_up_date: '',
    follow_up_instructions: '',
    diet_instructions: '',
    lifestyle_advice: '',
    activity_restrictions: '',
    general_instructions: '',
    do_and_donts: '',
    emergency_instructions: '',
    valid_days: 30
  });

  const [medicines, setMedicines] = useState([
    {
      medicine_name: '',
      generic_name: '',
      medicine_type: '',
      strength: '',
      dosage: '',
      frequency: '',
      route: 'Oral',
      timing: '',
      duration_days: '',
      quantity: '',
      quantity_unit: '',
      special_instructions: '',
      when_to_take: '',
      substitution_allowed: true,
      is_urgent: false,
      is_sos: false
    }
  ]);

  // Fetch prescriptions
  const { data: prescriptionsData = [], isLoading } = useQuery({
    queryKey: ['prescriptions', filterStatus],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filterStatus) params.append('prescription_status', filterStatus);
      const response = await fetch(`${API_URL}/prescriptions?${params}`);
      if (!response.ok) throw new Error('Failed to fetch prescriptions');
      const data = await response.json();
      return Array.isArray(data) ? data : (data.data && Array.isArray(data.data) ? data.data : []);
    }
  });

  const prescriptions = Array.isArray(prescriptionsData) ? prescriptionsData : [];

  // Fetch patients for dropdown
  const { data: patientsData = [] } = useQuery({
    queryKey: ['patients'],
    queryFn: async () => {
      const response = await fetch(`${API_URL}/patients`);
      if (!response.ok) throw new Error('Failed to fetch patients');
      const data = await response.json();
      return Array.isArray(data) ? data : (data.data && Array.isArray(data.data) ? data.data : []);
    }
  });

  const patients = Array.isArray(patientsData) ? patientsData : [];

  // Create prescription mutation
  const createMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetch(`${API_URL}/prescriptions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create prescription');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['prescriptions']);
      toast.success('E-Prescription created successfully');
      handleCloseDialog();
    },
    onError: (error) => {
      toast.error('Failed to create prescription: ' + error.message);
    }
  });

  // Sign prescription mutation
  const signMutation = useMutation({
    mutationFn: async (id) => {
      const response = await fetch(`${API_URL}/prescriptions/${id}/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error('Failed to sign prescription');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['prescriptions']);
      toast.success('Prescription signed and issued successfully');
    },
    onError: (error) => {
      toast.error('Failed to sign prescription: ' + error.message);
    }
  });

  const handleOpenDialog = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData({
      patient_id: '',
      consultation_id: '',
      appointment_id: '',
      admission_id: '',
      department: '',
      specialty: '',
      prescription_type: 'OPD',
      is_follow_up: false,
      chief_complaint: '',
      diagnosis: '',
      clinical_notes: '',
      temperature: '',
      blood_pressure: '',
      pulse_rate: '',
      weight_kg: '',
      known_allergies: '',
      drug_allergies: '',
      special_precautions: '',
      warnings: '',
      follow_up_required: false,
      follow_up_date: '',
      follow_up_instructions: '',
      diet_instructions: '',
      lifestyle_advice: '',
      activity_restrictions: '',
      general_instructions: '',
      do_and_donts: '',
      emergency_instructions: '',
      valid_days: 30
    });
    setMedicines([
      {
        medicine_name: '',
        generic_name: '',
        medicine_type: '',
        strength: '',
        dosage: '',
        frequency: '',
        route: 'Oral',
        timing: '',
        duration_days: '',
        quantity: '',
        quantity_unit: '',
        special_instructions: '',
        when_to_take: '',
        substitution_allowed: true,
        is_urgent: false,
        is_sos: false
      }
    ]);
    setActiveTab(0);
  };

  const handleViewPrescription = async (id) => {
    try {
      const response = await fetch(`${API_URL}/prescriptions/${id}`);
      if (!response.ok) throw new Error('Failed to fetch prescription');
      const data = await response.json();
      setSelectedPrescription(data);
      setViewDialog(true);
    } catch (error) {
      toast.error('Failed to load prescription details');
    }
  };

  const handleAddMedicine = () => {
    setMedicines([...medicines, {
      medicine_name: '',
      generic_name: '',
      medicine_type: '',
      strength: '',
      dosage: '',
      frequency: '',
      route: 'Oral',
      timing: '',
      duration_days: '',
      quantity: '',
      quantity_unit: '',
      special_instructions: '',
      when_to_take: '',
      substitution_allowed: true,
      is_urgent: false,
      is_sos: false
    }]);
  };

  const handleRemoveMedicine = (index) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleMedicineChange = (index, field, value) => {
    const newMedicines = [...medicines];
    newMedicines[index][field] = value;
    setMedicines(newMedicines);
  };

  const handleSubmit = () => {
    // Validate required fields
    if (!formData.patient_id) {
      toast.error('Please select a patient');
      return;
    }

    if (!formData.diagnosis) {
      toast.error('Please enter diagnosis');
      return;
    }

    const validMedicines = medicines.filter(med =>
      med.medicine_name && med.dosage && med.frequency && med.duration_days
    );

    if (validMedicines.length === 0) {
      toast.error('Please add at least one valid medicine');
      return;
    }

    const submitData = {
      ...formData,
      patient_id: parseInt(formData.patient_id),
      doctor_id: 1, // Replace with actual logged-in doctor ID
      created_by: 1, // Replace with actual user ID
      temperature: formData.temperature ? parseFloat(formData.temperature) : null,
      pulse_rate: formData.pulse_rate ? parseInt(formData.pulse_rate) : null,
      weight_kg: formData.weight_kg ? parseFloat(formData.weight_kg) : null,
      valid_days: parseInt(formData.valid_days),
      medicines: validMedicines.map(med => ({
        ...med,
        duration_days: parseInt(med.duration_days),
        quantity: parseFloat(med.quantity),
        substitution_allowed: Boolean(med.substitution_allowed),
        is_urgent: Boolean(med.is_urgent),
        is_sos: Boolean(med.is_sos)
      }))
    };

    createMutation.mutate(submitData);
  };

  const getStatusColor = (status) => {
    const colors = {
      'Draft': 'default',
      'Issued': 'success',
      'Dispensed': 'info',
      'Cancelled': 'error'
    };
    return colors[status] || 'default';
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">
          E-Prescriptions
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenDialog}
        >
          New Prescription
        </Button>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              label="Filter by Status"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              size="small"
            >
              <MenuItem value="">All Statuses</MenuItem>
              <MenuItem value="Draft">Draft</MenuItem>
              <MenuItem value="Issued">Issued</MenuItem>
              <MenuItem value="Dispensed">Dispensed</MenuItem>
              <MenuItem value="Cancelled">Cancelled</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Paper>

      {/* Prescriptions Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
              <TableCell><strong>Rx Number</strong></TableCell>
              <TableCell><strong>Patient</strong></TableCell>
              <TableCell><strong>UHID</strong></TableCell>
              <TableCell><strong>Type</strong></TableCell>
              <TableCell><strong>Diagnosis</strong></TableCell>
              <TableCell><strong>Medicines</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Date</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={9} align="center">Loading...</TableCell>
              </TableRow>
            ) : !Array.isArray(prescriptions) || prescriptions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center">No prescriptions found</TableCell>
              </TableRow>
            ) : (
              prescriptions.map((rx) => (
                <TableRow key={rx.id} hover>
                  <TableCell>{rx.prescription_number}</TableCell>
                  <TableCell>{rx.patient_name}</TableCell>
                  <TableCell>{rx.uhid}</TableCell>
                  <TableCell>{rx.prescription_type}</TableCell>
                  <TableCell>
                    {rx.diagnosis ? rx.diagnosis.substring(0, 30) + '...' : '-'}
                  </TableCell>
                  <TableCell>{rx.medicine_count || 0}</TableCell>
                  <TableCell>
                    <Chip
                      label={rx.prescription_status}
                      color={getStatusColor(rx.prescription_status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {new Date(rx.prescription_date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => handleViewPrescription(rx.id)}
                    >
                      <ViewIcon />
                    </IconButton>
                    {rx.prescription_status === 'Draft' && (
                      <>
                        <IconButton
                          size="small"
                          color="info"
                          onClick={() => signMutation.mutate(rx.id)}
                          title="Sign & Issue"
                        >
                          <SignIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="default"
                          title="Print"
                        >
                          <PrintIcon />
                        </IconButton>
                      </>
                    )}
                    {rx.prescription_status === 'Issued' && (
                      <IconButton
                        size="small"
                        color="default"
                        title="Print"
                      >
                        <PrintIcon />
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Create Prescription Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          New E-Prescription
        </DialogTitle>
        <DialogContent>
          <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} sx={{ mb: 3, mt: 1 }}>
            <Tab label="Patient Info" />
            <Tab label="Clinical Assessment" />
            <Tab label="Medicines" />
            <Tab label="Instructions" />
            <Tab label="Follow-up" />
          </Tabs>

          {/* Tab 0: Patient Info */}
          {activeTab === 0 && (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="Patient *"
                  value={formData.patient_id}
                  onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                  required
                >
                  <MenuItem value="">Select Patient</MenuItem>
                  {Array.isArray(patients) && patients.map((patient) => (
                    <MenuItem key={patient.id} value={patient.id}>
                      {patient.first_name} {patient.last_name} ({patient.uhid})
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="Prescription Type"
                  value={formData.prescription_type}
                  onChange={(e) => setFormData({ ...formData, prescription_type: e.target.value })}
                >
                  <MenuItem value="OPD">OPD</MenuItem>
                  <MenuItem value="IPD">IPD</MenuItem>
                  <MenuItem value="Emergency">Emergency</MenuItem>
                  <MenuItem value="Follow-up">Follow-up</MenuItem>
                </TextField>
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
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Temperature (°F)"
                  type="number"
                  value={formData.temperature}
                  onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                  inputProps={{ step: 0.1 }}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Blood Pressure"
                  value={formData.blood_pressure}
                  onChange={(e) => setFormData({ ...formData, blood_pressure: e.target.value })}
                  placeholder="120/80"
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Pulse Rate"
                  type="number"
                  value={formData.pulse_rate}
                  onChange={(e) => setFormData({ ...formData, pulse_rate: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Weight (kg)"
                  type="number"
                  value={formData.weight_kg}
                  onChange={(e) => setFormData({ ...formData, weight_kg: e.target.value })}
                  inputProps={{ step: 0.1 }}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.is_follow_up}
                      onChange={(e) => setFormData({ ...formData, is_follow_up: e.target.checked })}
                    />
                  }
                  label="This is a Follow-up Prescription"
                />
              </Grid>
            </Grid>
          )}

          {/* Tab 1: Clinical Assessment */}
          {activeTab === 1 && (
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
                  label="Diagnosis *"
                  value={formData.diagnosis}
                  onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                  multiline
                  rows={3}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Clinical Notes"
                  value={formData.clinical_notes}
                  onChange={(e) => setFormData({ ...formData, clinical_notes: e.target.value })}
                  multiline
                  rows={3}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Known Allergies"
                  value={formData.known_allergies}
                  onChange={(e) => setFormData({ ...formData, known_allergies: e.target.value })}
                  multiline
                  rows={2}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Drug Allergies"
                  value={formData.drug_allergies}
                  onChange={(e) => setFormData({ ...formData, drug_allergies: e.target.value })}
                  multiline
                  rows={2}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Special Precautions"
                  value={formData.special_precautions}
                  onChange={(e) => setFormData({ ...formData, special_precautions: e.target.value })}
                  multiline
                  rows={2}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Warnings"
                  value={formData.warnings}
                  onChange={(e) => setFormData({ ...formData, warnings: e.target.value })}
                  multiline
                  rows={2}
                />
              </Grid>
            </Grid>
          )}

          {/* Tab 2: Medicines */}
          {activeTab === 2 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Medicines</Typography>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={handleAddMedicine}
                  size="small"
                >
                  Add Medicine
                </Button>
              </Box>

              {medicines.map((med, index) => (
                <Card key={index} sx={{ mb: 2, p: 2, backgroundColor: '#fafafa' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="subtitle2" fontWeight="bold">
                      Medicine {index + 1}
                    </Typography>
                    {medicines.length > 1 && (
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleRemoveMedicine(index)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    )}
                  </Box>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Medicine Name *"
                        value={med.medicine_name}
                        onChange={(e) => handleMedicineChange(index, 'medicine_name', e.target.value)}
                        size="small"
                        required
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Generic Name"
                        value={med.generic_name}
                        onChange={(e) => handleMedicineChange(index, 'generic_name', e.target.value)}
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        select
                        fullWidth
                        label="Type"
                        value={med.medicine_type}
                        onChange={(e) => handleMedicineChange(index, 'medicine_type', e.target.value)}
                        size="small"
                      >
                        <MenuItem value="">Select</MenuItem>
                        <MenuItem value="Tablet">Tablet</MenuItem>
                        <MenuItem value="Capsule">Capsule</MenuItem>
                        <MenuItem value="Syrup">Syrup</MenuItem>
                        <MenuItem value="Injection">Injection</MenuItem>
                        <MenuItem value="Ointment">Ointment</MenuItem>
                        <MenuItem value="Drops">Drops</MenuItem>
                        <MenuItem value="Inhaler">Inhaler</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Strength"
                        value={med.strength}
                        onChange={(e) => handleMedicineChange(index, 'strength', e.target.value)}
                        size="small"
                        placeholder="e.g. 500mg, 5%"
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Dosage *"
                        value={med.dosage}
                        onChange={(e) => handleMedicineChange(index, 'dosage', e.target.value)}
                        size="small"
                        placeholder="e.g. 1-0-1"
                        required
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        select
                        fullWidth
                        label="Frequency *"
                        value={med.frequency}
                        onChange={(e) => handleMedicineChange(index, 'frequency', e.target.value)}
                        size="small"
                        required
                      >
                        <MenuItem value="">Select</MenuItem>
                        <MenuItem value="Once daily">Once daily (OD)</MenuItem>
                        <MenuItem value="Twice daily">Twice daily (BD)</MenuItem>
                        <MenuItem value="Thrice daily">Thrice daily (TDS)</MenuItem>
                        <MenuItem value="Four times daily">Four times daily (QID)</MenuItem>
                        <MenuItem value="PRN">As needed (PRN)</MenuItem>
                        <MenuItem value="SOS">If necessary (SOS)</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        select
                        fullWidth
                        label="Route"
                        value={med.route}
                        onChange={(e) => handleMedicineChange(index, 'route', e.target.value)}
                        size="small"
                      >
                        <MenuItem value="Oral">Oral</MenuItem>
                        <MenuItem value="IV">IV</MenuItem>
                        <MenuItem value="IM">IM</MenuItem>
                        <MenuItem value="SC">SC</MenuItem>
                        <MenuItem value="Topical">Topical</MenuItem>
                        <MenuItem value="Inhalation">Inhalation</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        select
                        fullWidth
                        label="Timing"
                        value={med.timing}
                        onChange={(e) => handleMedicineChange(index, 'timing', e.target.value)}
                        size="small"
                      >
                        <MenuItem value="">Select</MenuItem>
                        <MenuItem value="Before food">Before food</MenuItem>
                        <MenuItem value="After food">After food</MenuItem>
                        <MenuItem value="With food">With food</MenuItem>
                        <MenuItem value="Empty stomach">Empty stomach</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Duration (Days) *"
                        type="number"
                        value={med.duration_days}
                        onChange={(e) => handleMedicineChange(index, 'duration_days', e.target.value)}
                        size="small"
                        required
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Quantity"
                        type="number"
                        value={med.quantity}
                        onChange={(e) => handleMedicineChange(index, 'quantity', e.target.value)}
                        size="small"
                        inputProps={{ step: 0.5 }}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Unit"
                        value={med.quantity_unit}
                        onChange={(e) => handleMedicineChange(index, 'quantity_unit', e.target.value)}
                        size="small"
                        placeholder="tablets, ml"
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        select
                        fullWidth
                        label="When to Take"
                        value={med.when_to_take}
                        onChange={(e) => handleMedicineChange(index, 'when_to_take', e.target.value)}
                        size="small"
                      >
                        <MenuItem value="">Select</MenuItem>
                        <MenuItem value="Morning">Morning</MenuItem>
                        <MenuItem value="Afternoon">Afternoon</MenuItem>
                        <MenuItem value="Evening">Evening</MenuItem>
                        <MenuItem value="Night">Night</MenuItem>
                        <MenuItem value="Bedtime">Bedtime</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Box sx={{ mt: 1 }}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={med.substitution_allowed}
                              onChange={(e) => handleMedicineChange(index, 'substitution_allowed', e.target.checked)}
                              size="small"
                            />
                          }
                          label="Substitution Allowed"
                        />
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={med.is_sos}
                              onChange={(e) => handleMedicineChange(index, 'is_sos', e.target.checked)}
                              size="small"
                            />
                          }
                          label="SOS"
                        />
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Special Instructions"
                        value={med.special_instructions}
                        onChange={(e) => handleMedicineChange(index, 'special_instructions', e.target.value)}
                        size="small"
                        multiline
                        rows={2}
                      />
                    </Grid>
                  </Grid>
                </Card>
              ))}
            </Box>
          )}

          {/* Tab 3: Instructions */}
          {activeTab === 3 && (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Diet Instructions"
                  value={formData.diet_instructions}
                  onChange={(e) => setFormData({ ...formData, diet_instructions: e.target.value })}
                  multiline
                  rows={3}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Lifestyle Advice"
                  value={formData.lifestyle_advice}
                  onChange={(e) => setFormData({ ...formData, lifestyle_advice: e.target.value })}
                  multiline
                  rows={3}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Activity Restrictions"
                  value={formData.activity_restrictions}
                  onChange={(e) => setFormData({ ...formData, activity_restrictions: e.target.value })}
                  multiline
                  rows={2}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="General Instructions"
                  value={formData.general_instructions}
                  onChange={(e) => setFormData({ ...formData, general_instructions: e.target.value })}
                  multiline
                  rows={3}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Do's and Don'ts"
                  value={formData.do_and_donts}
                  onChange={(e) => setFormData({ ...formData, do_and_donts: e.target.value })}
                  multiline
                  rows={3}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Emergency Instructions"
                  value={formData.emergency_instructions}
                  onChange={(e) => setFormData({ ...formData, emergency_instructions: e.target.value })}
                  multiline
                  rows={2}
                />
              </Grid>
            </Grid>
          )}

          {/* Tab 4: Follow-up */}
          {activeTab === 4 && (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.follow_up_required}
                      onChange={(e) => setFormData({ ...formData, follow_up_required: e.target.checked })}
                    />
                  }
                  label="Follow-up Required"
                />
              </Grid>
              {formData.follow_up_required && (
                <>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Follow-up Date"
                      type="date"
                      value={formData.follow_up_date}
                      onChange={(e) => setFormData({ ...formData, follow_up_date: e.target.value })}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Follow-up Instructions"
                      value={formData.follow_up_instructions}
                      onChange={(e) => setFormData({ ...formData, follow_up_instructions: e.target.value })}
                      multiline
                      rows={3}
                    />
                  </Grid>
                </>
              )}
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Prescription Valid for (Days)"
                  type="number"
                  value={formData.valid_days}
                  onChange={(e) => setFormData({ ...formData, valid_days: e.target.value })}
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            variant="contained"
            startIcon={<SendIcon />}
            onClick={handleSubmit}
            disabled={createMutation.isLoading}
          >
            {createMutation.isLoading ? 'Creating...' : 'Create Prescription'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Prescription Dialog */}
      <Dialog
        open={viewDialog}
        onClose={() => setViewDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Prescription Details</DialogTitle>
        <DialogContent>
          {selectedPrescription && (
            <Box>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    {selectedPrescription.prescription_number}
                  </Typography>
                  <Chip
                    label={selectedPrescription.prescription_status}
                    color={getStatusColor(selectedPrescription.prescription_status)}
                    sx={{ mr: 1 }}
                  />
                  {selectedPrescription.is_signed && (
                    <Chip label="Signed" color="success" variant="outlined" />
                  )}
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">Patient</Typography>
                  <Typography variant="body1">{selectedPrescription.patient_name}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">UHID</Typography>
                  <Typography variant="body1">{selectedPrescription.uhid}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">Type</Typography>
                  <Typography variant="body1">{selectedPrescription.prescription_type}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">Date</Typography>
                  <Typography variant="body1">
                    {new Date(selectedPrescription.prescription_date).toLocaleDateString()}
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              {selectedPrescription.diagnosis && (
                <>
                  <Typography variant="body2" color="text.secondary">Diagnosis</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>{selectedPrescription.diagnosis}</Typography>
                </>
              )}

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" gutterBottom>Medicines</Typography>
              {selectedPrescription.medicines && selectedPrescription.medicines.length > 0 ? (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell><strong>Medicine</strong></TableCell>
                        <TableCell><strong>Dosage</strong></TableCell>
                        <TableCell><strong>Frequency</strong></TableCell>
                        <TableCell><strong>Duration</strong></TableCell>
                        <TableCell><strong>Route</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {selectedPrescription.medicines.map((med, idx) => (
                        <TableRow key={idx}>
                          <TableCell>
                            {med.medicine_name}
                            {med.strength && ` (${med.strength})`}
                          </TableCell>
                          <TableCell>{med.dosage}</TableCell>
                          <TableCell>{med.frequency}</TableCell>
                          <TableCell>{med.duration_days} days</TableCell>
                          <TableCell>{med.route}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Alert severity="info">No medicines found</Alert>
              )}

              {selectedPrescription.general_instructions && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="body2" color="text.secondary">General Instructions</Typography>
                  <Typography variant="body1">{selectedPrescription.general_instructions}</Typography>
                </>
              )}

              {selectedPrescription.follow_up_required && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="body2" color="text.secondary">Follow-up Date</Typography>
                  <Typography variant="body1">
                    {new Date(selectedPrescription.follow_up_date).toLocaleDateString()}
                  </Typography>
                </>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialog(false)}>Close</Button>
          {selectedPrescription && selectedPrescription.prescription_status === 'Issued' && (
            <Button variant="contained" startIcon={<PrintIcon />}>
              Print
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PrescriptionsPage;
