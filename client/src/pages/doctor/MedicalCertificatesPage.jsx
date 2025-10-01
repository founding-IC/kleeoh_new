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
  IconButton,
  Chip,
  MenuItem,
  InputAdornment,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  Print as PrintIcon,
  Cancel as CancelIcon,
  CheckCircle as IssueIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Description as CertIcon
} from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:4001/api';

const MedicalCertificatesPage = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewDialog, setViewDialog] = useState({ open: false, data: null });

  // Search filters
  const [filters, setFilters] = useState({
    patient_id: '',
    doctor_id: '',
    certificate_type: '',
    from_date: '',
    to_date: '',
    certificate_status: ''
  });

  // Form data
  const [formData, setFormData] = useState({
    patient_id: '',
    patient_name: '',
    patient_age: '',
    patient_gender: 'Male',
    patient_address: '',
    certificate_type: 'Medical Leave',
    certificate_purpose: '',
    valid_from: '',
    valid_to: '',

    // Medical Leave
    leave_type: 'Sick Leave',
    leave_from_date: '',
    leave_to_date: '',
    total_leave_days: '',
    leave_reason: '',

    // Fitness
    fitness_for: '',
    fitness_status: 'Fit',
    fitness_restrictions: '',

    // Clinical
    diagnosis: '',
    presenting_complaints: '',
    treatment_given: '',

    // Certificate Content
    certificate_title: '',
    certificate_body: '',
    additional_remarks: '',
    doctor_observations: '',
    recommendations: ''
  });

  // Fetch certificates
  const { data: certificates = [], refetch } = useQuery({
    queryKey: ['medical-certificates', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.patient_id) params.append('patient_id', filters.patient_id);
      if (filters.doctor_id) params.append('doctor_id', filters.doctor_id);
      if (filters.certificate_type) params.append('certificate_type', filters.certificate_type);
      if (filters.from_date) params.append('from_date', filters.from_date);
      if (filters.to_date) params.append('to_date', filters.to_date);
      if (filters.certificate_status) params.append('certificate_status', filters.certificate_status);

      const res = await axios.get(`${API_URL}/medical-certificates?${params.toString()}`);
      return res.data.data || [];
    }
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data) => {
      const res = await axios.post(`${API_URL}/medical-certificates`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Medical certificate created successfully');
      queryClient.invalidateQueries(['medical-certificates']);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create certificate');
    }
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await axios.put(`${API_URL}/medical-certificates/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Certificate updated successfully');
      queryClient.invalidateQueries(['medical-certificates']);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update certificate');
    }
  });

  // Issue mutation
  const issueMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axios.post(`${API_URL}/medical-certificates/${id}/issue`);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Certificate issued successfully');
      queryClient.invalidateQueries(['medical-certificates']);
    }
  });

  // Cancel mutation
  const cancelMutation = useMutation({
    mutationFn: async ({ id, reason }) => {
      const res = await axios.post(`${API_URL}/medical-certificates/${id}/cancel`, {
        cancellation_reason: reason
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Certificate cancelled successfully');
      queryClient.invalidateQueries(['medical-certificates']);
    }
  });

  const resetForm = () => {
    setFormData({
      patient_id: '',
      patient_name: '',
      patient_age: '',
      patient_gender: 'Male',
      patient_address: '',
      certificate_type: 'Medical Leave',
      certificate_purpose: '',
      valid_from: '',
      valid_to: '',
      leave_type: 'Sick Leave',
      leave_from_date: '',
      leave_to_date: '',
      total_leave_days: '',
      leave_reason: '',
      fitness_for: '',
      fitness_status: 'Fit',
      fitness_restrictions: '',
      diagnosis: '',
      presenting_complaints: '',
      treatment_given: '',
      certificate_title: '',
      certificate_body: '',
      additional_remarks: '',
      doctor_observations: '',
      recommendations: ''
    });
    setShowForm(false);
    setEditingId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.patient_id || !formData.patient_name || !formData.certificate_type || !formData.certificate_title || !formData.certificate_body) {
      toast.error('Please fill all required fields');
      return;
    }

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (cert) => {
    setFormData({
      patient_id: cert.patient_id || '',
      patient_name: cert.patient_name || '',
      patient_age: cert.patient_age || '',
      patient_gender: cert.patient_gender || 'Male',
      patient_address: cert.patient_address || '',
      certificate_type: cert.certificate_type || 'Medical Leave',
      certificate_purpose: cert.certificate_purpose || '',
      valid_from: cert.valid_from || '',
      valid_to: cert.valid_to || '',
      leave_type: cert.leave_type || 'Sick Leave',
      leave_from_date: cert.leave_from_date || '',
      leave_to_date: cert.leave_to_date || '',
      total_leave_days: cert.total_leave_days || '',
      leave_reason: cert.leave_reason || '',
      fitness_for: cert.fitness_for || '',
      fitness_status: cert.fitness_status || 'Fit',
      fitness_restrictions: cert.fitness_restrictions || '',
      diagnosis: cert.diagnosis || '',
      presenting_complaints: cert.presenting_complaints || '',
      treatment_given: cert.treatment_given || '',
      certificate_title: cert.certificate_title || '',
      certificate_body: cert.certificate_body || '',
      additional_remarks: cert.additional_remarks || '',
      doctor_observations: cert.doctor_observations || '',
      recommendations: cert.recommendations || ''
    });
    setEditingId(cert.id);
    setShowForm(true);
  };

  const handleIssue = (id) => {
    if (window.confirm('Are you sure you want to issue this certificate?')) {
      issueMutation.mutate(id);
    }
  };

  const handleCancel = (id) => {
    const reason = window.prompt('Enter cancellation reason:');
    if (reason) {
      cancelMutation.mutate({ id, reason });
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <CertIcon sx={{ fontSize: 40, color: 'primary.main' }} />
          <Typography variant="h4" fontWeight="bold">
            Medical Certificates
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
          Create Certificate
        </Button>
      </Box>

      {showForm && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            {editingId ? 'Edit Certificate' : 'New Medical Certificate'}
          </Typography>

          <Box component="form" onSubmit={handleSubmit}>
            <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} sx={{ mb: 3 }}>
              <Tab label="Patient Info" />
              <Tab label="Certificate Type" />
              <Tab label="Clinical Details" />
              <Tab label="Certificate Content" />
            </Tabs>

            {activeTab === 0 && (
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Patient ID"
                    required
                    value={formData.patient_id}
                    onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Patient Name"
                    required
                    value={formData.patient_name}
                    onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Age"
                    value={formData.patient_age}
                    onChange={(e) => setFormData({ ...formData, patient_age: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    select
                    label="Gender"
                    value={formData.patient_gender}
                    onChange={(e) => setFormData({ ...formData, patient_gender: e.target.value })}
                  >
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Purpose"
                    value={formData.certificate_purpose}
                    onChange={(e) => setFormData({ ...formData, certificate_purpose: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    label="Address"
                    value={formData.patient_address}
                    onChange={(e) => setFormData({ ...formData, patient_address: e.target.value })}
                  />
                </Grid>
              </Grid>
            )}

            {activeTab === 1 && (
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    select
                    label="Certificate Type"
                    required
                    value={formData.certificate_type}
                    onChange={(e) => setFormData({ ...formData, certificate_type: e.target.value })}
                  >
                    <MenuItem value="Medical Leave">Medical Leave</MenuItem>
                    <MenuItem value="Fitness">Fitness</MenuItem>
                    <MenuItem value="Medical Examination">Medical Examination</MenuItem>
                    <MenuItem value="Treatment">Treatment</MenuItem>
                    <MenuItem value="Surgery">Surgery</MenuItem>
                    <MenuItem value="Chronic Illness">Chronic Illness</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Valid From"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    value={formData.valid_from}
                    onChange={(e) => setFormData({ ...formData, valid_from: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Valid To"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    value={formData.valid_to}
                    onChange={(e) => setFormData({ ...formData, valid_to: e.target.value })}
                  />
                </Grid>

                {formData.certificate_type === 'Medical Leave' && (
                  <>
                    <Grid item xs={12}><Typography variant="subtitle2" color="primary">Leave Details</Typography></Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        select
                        label="Leave Type"
                        value={formData.leave_type}
                        onChange={(e) => setFormData({ ...formData, leave_type: e.target.value })}
                      >
                        <MenuItem value="Sick Leave">Sick Leave</MenuItem>
                        <MenuItem value="Medical Leave">Medical Leave</MenuItem>
                        <MenuItem value="Rest">Rest</MenuItem>
                        <MenuItem value="Hospitalization">Hospitalization</MenuItem>
                        <MenuItem value="Recovery">Recovery</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        label="From Date"
                        type="date"
                        InputLabelProps={{ shrink: true }}
                        value={formData.leave_from_date}
                        onChange={(e) => setFormData({ ...formData, leave_from_date: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        label="To Date"
                        type="date"
                        InputLabelProps={{ shrink: true }}
                        value={formData.leave_to_date}
                        onChange={(e) => setFormData({ ...formData, leave_to_date: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} md={2}>
                      <TextField
                        fullWidth
                        label="Total Days"
                        type="number"
                        value={formData.total_leave_days}
                        onChange={(e) => setFormData({ ...formData, total_leave_days: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        multiline
                        rows={2}
                        label="Leave Reason"
                        value={formData.leave_reason}
                        onChange={(e) => setFormData({ ...formData, leave_reason: e.target.value })}
                      />
                    </Grid>
                  </>
                )}

                {formData.certificate_type === 'Fitness' && (
                  <>
                    <Grid item xs={12}><Typography variant="subtitle2" color="primary">Fitness Details</Typography></Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Fitness For"
                        placeholder="e.g., Work, Sports, Travel"
                        value={formData.fitness_for}
                        onChange={(e) => setFormData({ ...formData, fitness_for: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        select
                        label="Fitness Status"
                        value={formData.fitness_status}
                        onChange={(e) => setFormData({ ...formData, fitness_status: e.target.value })}
                      >
                        <MenuItem value="Fit">Fit</MenuItem>
                        <MenuItem value="Unfit">Unfit</MenuItem>
                        <MenuItem value="Temporarily Unfit">Temporarily Unfit</MenuItem>
                        <MenuItem value="Fit with Restrictions">Fit with Restrictions</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        multiline
                        rows={2}
                        label="Restrictions (if any)"
                        value={formData.fitness_restrictions}
                        onChange={(e) => setFormData({ ...formData, fitness_restrictions: e.target.value })}
                      />
                    </Grid>
                  </>
                )}
              </Grid>
            )}

            {activeTab === 2 && (
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    label="Diagnosis"
                    value={formData.diagnosis}
                    onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    label="Presenting Complaints"
                    value={formData.presenting_complaints}
                    onChange={(e) => setFormData({ ...formData, presenting_complaints: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    label="Treatment Given"
                    value={formData.treatment_given}
                    onChange={(e) => setFormData({ ...formData, treatment_given: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    label="Doctor Observations"
                    value={formData.doctor_observations}
                    onChange={(e) => setFormData({ ...formData, doctor_observations: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    label="Recommendations"
                    value={formData.recommendations}
                    onChange={(e) => setFormData({ ...formData, recommendations: e.target.value })}
                  />
                </Grid>
              </Grid>
            )}

            {activeTab === 3 && (
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Certificate Title"
                    required
                    placeholder="e.g., Medical Leave Certificate"
                    value={formData.certificate_title}
                    onChange={(e) => setFormData({ ...formData, certificate_title: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={6}
                    label="Certificate Body"
                    required
                    placeholder="Enter the main content of the certificate..."
                    value={formData.certificate_body}
                    onChange={(e) => setFormData({ ...formData, certificate_body: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Additional Remarks"
                    value={formData.additional_remarks}
                    onChange={(e) => setFormData({ ...formData, additional_remarks: e.target.value })}
                  />
                </Grid>
              </Grid>
            )}

            <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
              <Button type="submit" variant="contained" disabled={createMutation.isPending || updateMutation.isPending}>
                {editingId ? 'Update Certificate' : 'Create Certificate'}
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
          <Typography variant="h6">Certificates List</Typography>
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
              select
              label="Certificate Type"
              size="small"
              value={filters.certificate_type}
              onChange={(e) => setFilters({ ...filters, certificate_type: e.target.value })}
            >
              <MenuItem value="">All Types</MenuItem>
              <MenuItem value="Medical Leave">Medical Leave</MenuItem>
              <MenuItem value="Fitness">Fitness</MenuItem>
              <MenuItem value="Treatment">Treatment</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              select
              label="Status"
              size="small"
              value={filters.certificate_status}
              onChange={(e) => setFilters({ ...filters, certificate_status: e.target.value })}
            >
              <MenuItem value="">All Status</MenuItem>
              <MenuItem value="Draft">Draft</MenuItem>
              <MenuItem value="Issued">Issued</MenuItem>
              <MenuItem value="Cancelled">Cancelled</MenuItem>
            </TextField>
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
        </Grid>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Certificate #</TableCell>
                <TableCell>Patient</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Issue Date</TableCell>
                <TableCell>Valid Period</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {certificates.map((cert) => (
                <TableRow key={cert.id}>
                  <TableCell>{cert.certificate_number}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      {cert.patient_name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {cert.uhid}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={cert.certificate_type} size="small" color="primary" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    {cert.issue_date ? new Date(cert.issue_date).toLocaleDateString() : '-'}
                  </TableCell>
                  <TableCell>
                    {cert.valid_from && cert.valid_to
                      ? `${new Date(cert.valid_from).toLocaleDateString()} - ${new Date(cert.valid_to).toLocaleDateString()}`
                      : '-'}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={cert.certificate_status}
                      size="small"
                      color={
                        cert.certificate_status === 'Issued'
                          ? 'success'
                          : cert.certificate_status === 'Cancelled'
                          ? 'error'
                          : 'default'
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <IconButton size="small" onClick={() => setViewDialog({ open: true, data: cert })} color="info">
                        <ViewIcon fontSize="small" />
                      </IconButton>
                      {cert.certificate_status === 'Draft' && (
                        <>
                          <IconButton size="small" onClick={() => handleEdit(cert)} color="primary">
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton size="small" onClick={() => handleIssue(cert.id)} color="success">
                            <IssueIcon fontSize="small" />
                          </IconButton>
                        </>
                      )}
                      {cert.certificate_status === 'Issued' && (
                        <>
                          <IconButton size="small" color="secondary">
                            <PrintIcon fontSize="small" />
                          </IconButton>
                          <IconButton size="small" onClick={() => handleCancel(cert.id)} color="error">
                            <CancelIcon fontSize="small" />
                          </IconButton>
                        </>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
              {certificates.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography variant="body2" color="text.secondary">
                      No certificates found
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* View Dialog */}
      <Dialog open={viewDialog.open} onClose={() => setViewDialog({ open: false, data: null })} maxWidth="md" fullWidth>
        <DialogTitle>Certificate Details</DialogTitle>
        <DialogContent>
          {viewDialog.data && (
            <Box>
              <Typography variant="h6" gutterBottom>
                {viewDialog.data.certificate_title}
              </Typography>
              <Typography variant="body1" paragraph style={{ whiteSpace: 'pre-wrap' }}>
                {viewDialog.data.certificate_body}
              </Typography>
              {viewDialog.data.additional_remarks && (
                <Typography variant="body2" color="text.secondary" paragraph>
                  <strong>Remarks:</strong> {viewDialog.data.additional_remarks}
                </Typography>
              )}
              <Typography variant="caption" color="text.secondary">
                Verification Code: {viewDialog.data.verification_code}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialog({ open: false, data: null })}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MedicalCertificatesPage;
