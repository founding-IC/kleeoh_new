import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Grid, IconButton, Stepper, Step,
  StepLabel, Tabs, Tab, Divider
} from '@mui/material';
import { Add, Visibility, Edit, CheckCircle } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import MainLayout from '../../components/layout/MainLayout';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4001/api';

const DischargeSummaryPage = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [tabValue, setTabValue] = useState(0);
  const [formData, setFormData] = useState({
    patient_id: '',
    admission_id: '',
    primary_doctor_id: '',
    admission_date: '',
    discharge_date: '',
    admission_diagnosis: '',
    final_diagnosis: '',
    treatment_given: '',
    hospital_course: '',
    condition_at_discharge: 'Improved',
    discharge_summary: '',
    discharge_medications: [],
    follow_up_instructions: ''
  });

  const queryClient = useQueryClient();

  const steps = ['Patient Info', 'Clinical Details', 'Treatment & Course', 'Discharge Info'];

  const { data: summaries, isLoading } = useQuery({
    queryKey: ['discharge-summaries', tabValue === 0 ? 'Draft' : tabValue === 1 ? 'Signed' : 'All'],
    queryFn: async () => {
      const status = tabValue === 0 ? 'Draft' : tabValue === 1 ? 'Signed' : '';
      const url = status ? `${API_URL}/discharge-summaries?status=${status}` : `${API_URL}/discharge-summaries`;
      const res = await axios.get(url);
      return res.data.data || [];
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const res = await axios.post(`${API_URL}/discharge-summaries`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Discharge summary created successfully');
      queryClient.invalidateQueries(['discharge-summaries']);
      setOpenDialog(false);
      setActiveStep(0);
      setFormData({
        patient_id: '',
        admission_id: '',
        primary_doctor_id: '',
        admission_date: '',
        discharge_date: '',
        admission_diagnosis: '',
        final_diagnosis: '',
        treatment_given: '',
        hospital_course: '',
        condition_at_discharge: 'Improved',
        discharge_summary: '',
        discharge_medications: [],
        follow_up_instructions: ''
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to create discharge summary');
    }
  });

  const signMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axios.post(`${API_URL}/discharge-summaries/${id}/sign`);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Discharge summary signed successfully');
      queryClient.invalidateQueries(['discharge-summaries']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to sign discharge summary');
    }
  });

  const handleNext = () => {
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = () => {
    if (!formData.patient_id || !formData.primary_doctor_id || !formData.final_diagnosis ||
        !formData.treatment_given || !formData.hospital_course || !formData.discharge_summary ||
        !formData.follow_up_instructions) {
      toast.error('Please fill all required fields');
      return;
    }

    // Prepare medications array
    const medications = formData.discharge_medications.length > 0
      ? formData.discharge_medications
      : [{ medicine: 'As advised', dosage: '', frequency: '', duration: '' }];

    createMutation.mutate({
      ...formData,
      discharge_medications: medications
    });
  };

  const handleSign = (id) => {
    if (window.confirm('Are you sure you want to sign this discharge summary? This action cannot be undone.')) {
      signMutation.mutate(id);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Draft': return 'warning';
      case 'Signed': return 'success';
      case 'Completed': return 'info';
      default: return 'default';
    }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-IN');
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Patient ID"
                type="number"
                value={formData.patient_id}
                onChange={(e) => setFormData({...formData, patient_id: e.target.value})}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Admission ID"
                type="number"
                value={formData.admission_id}
                onChange={(e) => setFormData({...formData, admission_id: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Primary Doctor ID"
                type="number"
                value={formData.primary_doctor_id}
                onChange={(e) => setFormData({...formData, primary_doctor_id: e.target.value})}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Condition at Discharge"
                select
                SelectProps={{ native: true }}
                value={formData.condition_at_discharge}
                onChange={(e) => setFormData({...formData, condition_at_discharge: e.target.value})}
              >
                <option value="Improved">Improved</option>
                <option value="Stable">Stable</option>
                <option value="Critical">Critical</option>
                <option value="LAMA">LAMA</option>
                <option value="Death">Death</option>
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Admission Date"
                type="datetime-local"
                value={formData.admission_date}
                onChange={(e) => setFormData({...formData, admission_date: e.target.value})}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Discharge Date"
                type="datetime-local"
                value={formData.discharge_date}
                onChange={(e) => setFormData({...formData, discharge_date: e.target.value})}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
          </Grid>
        );
      case 1:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Admission Diagnosis"
                multiline
                rows={2}
                value={formData.admission_diagnosis}
                onChange={(e) => setFormData({...formData, admission_diagnosis: e.target.value})}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Final Diagnosis *"
                multiline
                rows={2}
                value={formData.final_diagnosis}
                onChange={(e) => setFormData({...formData, final_diagnosis: e.target.value})}
                required
              />
            </Grid>
          </Grid>
        );
      case 2:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Treatment Given *"
                multiline
                rows={3}
                value={formData.treatment_given}
                onChange={(e) => setFormData({...formData, treatment_given: e.target.value})}
                required
                placeholder="Describe all treatments, medications, and procedures performed during hospital stay..."
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Hospital Course *"
                multiline
                rows={4}
                value={formData.hospital_course}
                onChange={(e) => setFormData({...formData, hospital_course: e.target.value})}
                required
                placeholder="Describe the patient's progress during hospital stay..."
              />
            </Grid>
          </Grid>
        );
      case 3:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Discharge Summary *"
                multiline
                rows={3}
                value={formData.discharge_summary}
                onChange={(e) => setFormData({...formData, discharge_summary: e.target.value})}
                required
                placeholder="Brief summary of admission, treatment, and outcome..."
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Follow-up Instructions *"
                multiline
                rows={3}
                value={formData.follow_up_instructions}
                onChange={(e) => setFormData({...formData, follow_up_instructions: e.target.value})}
                required
                placeholder="Follow-up date, dietary advice, activity restrictions, warning signs..."
              />
            </Grid>
          </Grid>
        );
      default:
        return null;
    }
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4">Discharge Summary Management</Typography>
          <Button variant="contained" startIcon={<Add />} onClick={() => setOpenDialog(true)}>
            New Discharge Summary
          </Button>
        </Box>

        <Card>
          <CardContent>
            <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 2 }}>
              <Tab label="Draft Summaries" />
              <Tab label="Signed Summaries" />
              <Tab label="All Summaries" />
            </Tabs>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Summary #</TableCell>
                    <TableCell>Patient</TableCell>
                    <TableCell>UHID</TableCell>
                    <TableCell>Doctor</TableCell>
                    <TableCell>Discharge Date</TableCell>
                    <TableCell>Final Diagnosis</TableCell>
                    <TableCell>Condition</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center">Loading...</TableCell>
                    </TableRow>
                  ) : !summaries || summaries.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center">No discharge summaries found</TableCell>
                    </TableRow>
                  ) : (
                    summaries.map((summary) => (
                      <TableRow key={summary.id}>
                        <TableCell>{summary.discharge_summary_number}</TableCell>
                        <TableCell>{summary.patient_name || 'N/A'}</TableCell>
                        <TableCell>{summary.uhid || 'N/A'}</TableCell>
                        <TableCell>{summary.doctor_name || 'N/A'}</TableCell>
                        <TableCell>{formatDate(summary.discharge_date)}</TableCell>
                        <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {summary.final_diagnosis?.substring(0, 50)}{summary.final_diagnosis?.length > 50 ? '...' : ''}
                        </TableCell>
                        <TableCell>{summary.condition_at_discharge}</TableCell>
                        <TableCell>
                          <Chip label={summary.status} color={getStatusColor(summary.status)} size="small" />
                        </TableCell>
                        <TableCell>
                          {summary.status === 'Draft' && (
                            <IconButton size="small" color="success" onClick={() => handleSign(summary.id)} title="Sign Summary">
                              <CheckCircle />
                            </IconButton>
                          )}
                          <IconButton size="small" color="primary" title="View Details">
                            <Visibility />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle>Create Discharge Summary</DialogTitle>
          <DialogContent>
            <Box sx={{ width: '100%', mt: 2 }}>
              <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
                {steps.map((label) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>

              <Box sx={{ mt: 3 }}>
                {renderStepContent(activeStep)}
              </Box>
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            {activeStep > 0 && (
              <Button onClick={handleBack}>Back</Button>
            )}
            {activeStep < steps.length - 1 ? (
              <Button variant="contained" onClick={handleNext}>Next</Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={createMutation.isLoading}
              >
                Create Summary
              </Button>
            )}
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default DischargeSummaryPage;
