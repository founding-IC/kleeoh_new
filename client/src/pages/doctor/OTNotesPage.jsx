import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Grid, IconButton, Stepper, Step,
  StepLabel, Tabs, Tab
} from '@mui/material';
import { Add, Visibility, CheckCircle } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import MainLayout from '../../components/layout/MainLayout';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4001/api';

const OTNotesPage = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [tabValue, setTabValue] = useState(0);
  const [formData, setFormData] = useState({
    patient_id: '',
    admission_id: '',
    surgery_id: '',
    surgery_date: '',
    surgery_start_time: '',
    surgery_end_time: '',
    ot_room_number: '',
    ot_table_number: '',
    emergency_surgery: false,
    primary_surgeon_id: '',
    anesthetist_id: '',
    anesthesia_type: 'General',
    pre_op_diagnosis: '',
    indication_for_surgery: '',
    consent_obtained: false,
    pre_op_vitals: {},
    pre_op_weight_kg: '',
    asa_grade: 'ASA I',
    planned_procedure: '',
    actual_procedure_performed: '',
    surgical_approach: 'Open',
    intra_op_findings: '',
    surgical_steps: '',
    post_op_diagnosis: '',
    post_op_orders: '',
    patient_condition_at_end: 'Stable',
    transferred_to: 'Recovery Room',
    operative_notes: ''
  });

  const queryClient = useQueryClient();

  const steps = ['Patient & Surgery Info', 'Pre-operative Details', 'Surgical Procedure', 'Post-operative Details'];

  const { data: otNotes, isLoading } = useQuery({
    queryKey: ['ot-notes', tabValue === 0 ? 'Draft' : tabValue === 1 ? 'Signed' : 'All'],
    queryFn: async () => {
      const status = tabValue === 0 ? 'Draft' : tabValue === 1 ? 'Signed' : '';
      const url = status ? `${API_URL}/ot-notes?status=${status}` : `${API_URL}/ot-notes`;
      const res = await axios.get(url);
      return res.data.data || [];
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const res = await axios.post(`${API_URL}/ot-notes`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('OT note created successfully');
      queryClient.invalidateQueries(['ot-notes']);
      setOpenDialog(false);
      setActiveStep(0);
      setFormData({
        patient_id: '',
        admission_id: '',
        surgery_id: '',
        surgery_date: '',
        surgery_start_time: '',
        surgery_end_time: '',
        ot_room_number: '',
        ot_table_number: '',
        emergency_surgery: false,
        primary_surgeon_id: '',
        anesthetist_id: '',
        anesthesia_type: 'General',
        pre_op_diagnosis: '',
        indication_for_surgery: '',
        consent_obtained: false,
        pre_op_vitals: {},
        pre_op_weight_kg: '',
        asa_grade: 'ASA I',
        planned_procedure: '',
        actual_procedure_performed: '',
        surgical_approach: 'Open',
        intra_op_findings: '',
        surgical_steps: '',
        post_op_diagnosis: '',
        post_op_orders: '',
        patient_condition_at_end: 'Stable',
        transferred_to: 'Recovery Room',
        operative_notes: ''
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to create OT note');
    }
  });

  const signMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axios.post(`${API_URL}/ot-notes/${id}/sign`);
      return res.data;
    },
    onSuccess: () => {
      toast.success('OT note signed successfully');
      queryClient.invalidateQueries(['ot-notes']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to sign OT note');
    }
  });

  const handleNext = () => {
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = () => {
    if (!formData.patient_id || !formData.primary_surgeon_id || !formData.surgery_date ||
        !formData.surgery_start_time || !formData.pre_op_diagnosis || !formData.indication_for_surgery ||
        !formData.actual_procedure_performed || !formData.intra_op_findings || !formData.surgical_steps ||
        !formData.post_op_diagnosis || !formData.post_op_orders || !formData.operative_notes) {
      toast.error('Please fill all required fields');
      return;
    }

    createMutation.mutate({
      ...formData,
      created_by: 1 // Should come from logged-in user
    });
  };

  const handleSign = (id) => {
    if (window.confirm('Are you sure you want to sign this OT note? This action cannot be undone.')) {
      signMutation.mutate(id);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Draft': return 'warning';
      case 'Completed': return 'info';
      case 'Signed': return 'success';
      case 'Verified': return 'primary';
      default: return 'default';
    }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-IN');
  };

  const formatTime = (time) => {
    if (!time) return 'N/A';
    return time.substring(0, 5); // HH:MM format
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Patient ID *"
                type="number"
                value={formData.patient_id}
                onChange={(e) => setFormData({...formData, patient_id: e.target.value})}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Primary Surgeon ID *"
                type="number"
                value={formData.primary_surgeon_id}
                onChange={(e) => setFormData({...formData, primary_surgeon_id: e.target.value})}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Anesthetist ID"
                type="number"
                value={formData.anesthetist_id}
                onChange={(e) => setFormData({...formData, anesthetist_id: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Surgery Date *"
                type="date"
                value={formData.surgery_date}
                onChange={(e) => setFormData({...formData, surgery_date: e.target.value})}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Surgery Start Time *"
                type="time"
                value={formData.surgery_start_time}
                onChange={(e) => setFormData({...formData, surgery_start_time: e.target.value})}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Surgery End Time"
                type="time"
                value={formData.surgery_end_time}
                onChange={(e) => setFormData({...formData, surgery_end_time: e.target.value})}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="OT Room Number"
                value={formData.ot_room_number}
                onChange={(e) => setFormData({...formData, ot_room_number: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="OT Table Number"
                value={formData.ot_table_number}
                onChange={(e) => setFormData({...formData, ot_table_number: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Emergency Surgery"
                select
                SelectProps={{ native: true }}
                value={formData.emergency_surgery}
                onChange={(e) => setFormData({...formData, emergency_surgery: e.target.value === 'true'})}
              >
                <option value={false}>No</option>
                <option value={true}>Yes</option>
              </TextField>
            </Grid>
          </Grid>
        );
      case 1:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Pre-operative Diagnosis *"
                multiline
                rows={2}
                value={formData.pre_op_diagnosis}
                onChange={(e) => setFormData({...formData, pre_op_diagnosis: e.target.value})}
                required
                placeholder="Enter pre-operative diagnosis..."
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Indication for Surgery *"
                multiline
                rows={2}
                value={formData.indication_for_surgery}
                onChange={(e) => setFormData({...formData, indication_for_surgery: e.target.value})}
                required
                placeholder="Enter indication for surgery..."
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="ASA Grade"
                select
                SelectProps={{ native: true }}
                value={formData.asa_grade}
                onChange={(e) => setFormData({...formData, asa_grade: e.target.value})}
              >
                <option value="ASA I">ASA I - Normal healthy patient</option>
                <option value="ASA II">ASA II - Mild systemic disease</option>
                <option value="ASA III">ASA III - Severe systemic disease</option>
                <option value="ASA IV">ASA IV - Life threatening disease</option>
                <option value="ASA V">ASA V - Moribund patient</option>
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Pre-op Weight (kg)"
                type="number"
                value={formData.pre_op_weight_kg}
                onChange={(e) => setFormData({...formData, pre_op_weight_kg: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Anesthesia Type"
                select
                SelectProps={{ native: true }}
                value={formData.anesthesia_type}
                onChange={(e) => setFormData({...formData, anesthesia_type: e.target.value})}
              >
                <option value="General">General</option>
                <option value="Spinal">Spinal</option>
                <option value="Epidural">Epidural</option>
                <option value="Local">Local</option>
                <option value="Regional">Regional</option>
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Consent Obtained"
                select
                SelectProps={{ native: true }}
                value={formData.consent_obtained}
                onChange={(e) => setFormData({...formData, consent_obtained: e.target.value === 'true'})}
              >
                <option value={false}>No</option>
                <option value={true}>Yes</option>
              </TextField>
            </Grid>
          </Grid>
        );
      case 2:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Planned Procedure"
                multiline
                rows={2}
                value={formData.planned_procedure}
                onChange={(e) => setFormData({...formData, planned_procedure: e.target.value})}
                placeholder="Describe the planned surgical procedure..."
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Actual Procedure Performed *"
                multiline
                rows={2}
                value={formData.actual_procedure_performed}
                onChange={(e) => setFormData({...formData, actual_procedure_performed: e.target.value})}
                required
                placeholder="Describe the actual procedure performed..."
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Surgical Approach"
                select
                SelectProps={{ native: true }}
                value={formData.surgical_approach}
                onChange={(e) => setFormData({...formData, surgical_approach: e.target.value})}
              >
                <option value="Open">Open</option>
                <option value="Laparoscopic">Laparoscopic</option>
                <option value="Robotic">Robotic</option>
                <option value="Endoscopic">Endoscopic</option>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Intra-operative Findings *"
                multiline
                rows={3}
                value={formData.intra_op_findings}
                onChange={(e) => setFormData({...formData, intra_op_findings: e.target.value})}
                required
                placeholder="Document all findings during surgery..."
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Surgical Steps *"
                multiline
                rows={4}
                value={formData.surgical_steps}
                onChange={(e) => setFormData({...formData, surgical_steps: e.target.value})}
                required
                placeholder="Document step-by-step surgical procedure..."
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
                label="Post-operative Diagnosis *"
                multiline
                rows={2}
                value={formData.post_op_diagnosis}
                onChange={(e) => setFormData({...formData, post_op_diagnosis: e.target.value})}
                required
                placeholder="Enter post-operative diagnosis..."
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Post-operative Orders *"
                multiline
                rows={3}
                value={formData.post_op_orders}
                onChange={(e) => setFormData({...formData, post_op_orders: e.target.value})}
                required
                placeholder="Enter post-operative orders and care instructions..."
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Patient Condition at End"
                select
                SelectProps={{ native: true }}
                value={formData.patient_condition_at_end}
                onChange={(e) => setFormData({...formData, patient_condition_at_end: e.target.value})}
              >
                <option value="Stable">Stable</option>
                <option value="Critical">Critical</option>
                <option value="Fair">Fair</option>
                <option value="Good">Good</option>
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Transferred To"
                select
                SelectProps={{ native: true }}
                value={formData.transferred_to}
                onChange={(e) => setFormData({...formData, transferred_to: e.target.value})}
              >
                <option value="Recovery Room">Recovery Room</option>
                <option value="ICU">ICU</option>
                <option value="Ward">Ward</option>
                <option value="HDU">HDU</option>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Operative Notes *"
                multiline
                rows={4}
                value={formData.operative_notes}
                onChange={(e) => setFormData({...formData, operative_notes: e.target.value})}
                required
                placeholder="Complete operative notes and summary..."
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
          <Typography variant="h4">Operation Theatre Notes</Typography>
          <Button variant="contained" startIcon={<Add />} onClick={() => setOpenDialog(true)}>
            New OT Note
          </Button>
        </Box>

        <Card>
          <CardContent>
            <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 2 }}>
              <Tab label="Draft Notes" />
              <Tab label="Signed Notes" />
              <Tab label="All Notes" />
            </Tabs>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>OT Note #</TableCell>
                    <TableCell>Patient</TableCell>
                    <TableCell>UHID</TableCell>
                    <TableCell>Surgeon</TableCell>
                    <TableCell>Surgery Date</TableCell>
                    <TableCell>Start Time</TableCell>
                    <TableCell>Procedure</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center">Loading...</TableCell>
                    </TableRow>
                  ) : !otNotes || otNotes.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center">No OT notes found</TableCell>
                    </TableRow>
                  ) : (
                    otNotes.map((note) => (
                      <TableRow key={note.id}>
                        <TableCell>{note.ot_note_number}</TableCell>
                        <TableCell>{note.patient_name || 'N/A'}</TableCell>
                        <TableCell>{note.uhid || 'N/A'}</TableCell>
                        <TableCell>{note.surgeon_name || 'N/A'}</TableCell>
                        <TableCell>{formatDate(note.surgery_date)}</TableCell>
                        <TableCell>{formatTime(note.surgery_start_time)}</TableCell>
                        <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {note.actual_procedure_performed?.substring(0, 50)}{note.actual_procedure_performed?.length > 50 ? '...' : ''}
                        </TableCell>
                        <TableCell>
                          <Chip label={note.status} color={getStatusColor(note.status)} size="small" />
                        </TableCell>
                        <TableCell>
                          {note.status === 'Draft' && (
                            <IconButton size="small" color="success" onClick={() => handleSign(note.id)} title="Sign OT Note">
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
          <DialogTitle>Create OT Note</DialogTitle>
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
                Create OT Note
              </Button>
            )}
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default OTNotesPage;
