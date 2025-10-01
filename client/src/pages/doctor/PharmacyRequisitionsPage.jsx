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
  CardContent,
  Alert
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Send as SendIcon,
  Visibility as ViewIcon,
  CheckCircle as CompleteIcon
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';

const API_URL = 'http://localhost:4001/api';

const PharmacyRequisitionsPage = () => {
  const queryClient = useQueryClient();
  const [openDialog, setOpenDialog] = useState(false);
  const [viewDialog, setViewDialog] = useState(false);
  const [selectedRequisition, setSelectedRequisition] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [filterStatus, setFilterStatus] = useState('');

  const [formData, setFormData] = useState({
    patient_id: '',
    requisition_type: 'Regular',
    requisition_for: 'IPD',
    priority_level: 'Normal',
    department: '',
    ward: '',
    bed_number: '',
    diagnosis: '',
    clinical_indication: '',
    special_instructions: ''
  });

  const [items, setItems] = useState([
    {
      medicine_name: '',
      medicine_generic_name: '',
      medicine_form: '',
      strength: '',
      quantity_requested: '',
      unit: '',
      dosage: '',
      route: '',
      frequency: '',
      duration: '',
      administration_instructions: '',
      indication: '',
      is_prn: false
    }
  ]);

  // Fetch requisitions
  const { data: requisitionsData = [], isLoading } = useQuery({
    queryKey: ['pharmacy-requisitions', filterStatus],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filterStatus) params.append('status', filterStatus);
      const response = await fetch(`${API_URL}/pharmacy-requisitions?${params}`);
      if (!response.ok) throw new Error('Failed to fetch requisitions');
      const data = await response.json();
      // Ensure we always return an array
      return Array.isArray(data) ? data : (data.data && Array.isArray(data.data) ? data.data : []);
    }
  });

  // Ensure requisitions is always an array
  const requisitions = Array.isArray(requisitionsData) ? requisitionsData : [];

  // Fetch patients for dropdown
  const { data: patientsData = [] } = useQuery({
    queryKey: ['patients'],
    queryFn: async () => {
      const response = await fetch(`${API_URL}/patients`);
      if (!response.ok) throw new Error('Failed to fetch patients');
      const data = await response.json();
      // Ensure we always return an array
      return Array.isArray(data) ? data : (data.data && Array.isArray(data.data) ? data.data : []);
    }
  });

  // Ensure patients is always an array
  const patients = Array.isArray(patientsData) ? patientsData : [];

  // Create requisition mutation
  const createMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetch(`${API_URL}/pharmacy-requisitions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create requisition');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['pharmacy-requisitions']);
      toast.success('Pharmacy requisition created successfully');
      handleCloseDialog();
    },
    onError: (error) => {
      toast.error('Failed to create requisition: ' + error.message);
    }
  });

  // Complete requisition mutation
  const completeMutation = useMutation({
    mutationFn: async ({ id, notes }) => {
      const response = await fetch(`${API_URL}/pharmacy-requisitions/${id}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completion_notes: notes })
      });
      if (!response.ok) throw new Error('Failed to complete requisition');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['pharmacy-requisitions']);
      toast.success('Requisition marked as completed');
    }
  });

  const handleOpenDialog = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData({
      patient_id: '',
      requisition_type: 'Regular',
      requisition_for: 'IPD',
      priority_level: 'Normal',
      department: '',
      ward: '',
      bed_number: '',
      diagnosis: '',
      clinical_indication: '',
      special_instructions: ''
    });
    setItems([
      {
        medicine_name: '',
        medicine_generic_name: '',
        medicine_form: '',
        strength: '',
        quantity_requested: '',
        unit: '',
        dosage: '',
        route: '',
        frequency: '',
        duration: '',
        administration_instructions: '',
        indication: '',
        is_prn: false
      }
    ]);
    setActiveTab(0);
  };

  const handleViewRequisition = async (id) => {
    try {
      const response = await fetch(`${API_URL}/pharmacy-requisitions/${id}`);
      if (!response.ok) throw new Error('Failed to fetch requisition');
      const data = await response.json();
      setSelectedRequisition(data);
      setViewDialog(true);
    } catch (error) {
      toast.error('Failed to load requisition details');
    }
  };

  const handleAddItem = () => {
    setItems([...items, {
      medicine_name: '',
      medicine_generic_name: '',
      medicine_form: '',
      strength: '',
      quantity_requested: '',
      unit: '',
      dosage: '',
      route: '',
      frequency: '',
      duration: '',
      administration_instructions: '',
      indication: '',
      is_prn: false
    }]);
  };

  const handleRemoveItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const handleSubmit = () => {
    // Validate required fields
    if (!formData.patient_id) {
      toast.error('Please select a patient');
      return;
    }

    const validItems = items.filter(item =>
      item.medicine_name && item.quantity_requested && item.unit
    );

    if (validItems.length === 0) {
      toast.error('Please add at least one valid medicine item');
      return;
    }

    const submitData = {
      ...formData,
      patient_id: parseInt(formData.patient_id),
      requested_by_doctor_id: 1, // Replace with actual logged-in doctor ID
      created_by: 1, // Replace with actual user ID
      items: validItems.map(item => ({
        ...item,
        quantity_requested: parseFloat(item.quantity_requested),
        is_prn: Boolean(item.is_prn)
      }))
    };

    createMutation.mutate(submitData);
  };

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'warning',
      'Acknowledged': 'info',
      'Partial': 'secondary',
      'Completed': 'success',
      'Cancelled': 'error',
      'Rejected': 'error'
    };
    return colors[status] || 'default';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'Low': 'default',
      'Normal': 'info',
      'High': 'warning',
      'Critical': 'error'
    };
    return colors[priority] || 'default';
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">
          Pharmacy Requisitions
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenDialog}
        >
          New Requisition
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
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="Acknowledged">Acknowledged</MenuItem>
              <MenuItem value="Partial">Partial</MenuItem>
              <MenuItem value="Completed">Completed</MenuItem>
              <MenuItem value="Cancelled">Cancelled</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Paper>

      {/* Requisitions Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
              <TableCell><strong>Requisition #</strong></TableCell>
              <TableCell><strong>Patient</strong></TableCell>
              <TableCell><strong>UHID</strong></TableCell>
              <TableCell><strong>Type</strong></TableCell>
              <TableCell><strong>Priority</strong></TableCell>
              <TableCell><strong>For</strong></TableCell>
              <TableCell><strong>Items</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Date</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={10} align="center">Loading...</TableCell>
              </TableRow>
            ) : !Array.isArray(requisitions) || requisitions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} align="center">No requisitions found</TableCell>
              </TableRow>
            ) : (
              requisitions.map((req) => (
                <TableRow key={req.id} hover>
                  <TableCell>{req.requisition_number}</TableCell>
                  <TableCell>{req.patient_name}</TableCell>
                  <TableCell>{req.uhid}</TableCell>
                  <TableCell>{req.requisition_type}</TableCell>
                  <TableCell>
                    <Chip
                      label={req.priority_level}
                      color={getPriorityColor(req.priority_level)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{req.requisition_for}</TableCell>
                  <TableCell>{req.item_count || 0}</TableCell>
                  <TableCell>
                    <Chip
                      label={req.requisition_status}
                      color={getStatusColor(req.requisition_status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {new Date(req.requisition_date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => handleViewRequisition(req.id)}
                    >
                      <ViewIcon />
                    </IconButton>
                    {req.requisition_status === 'Pending' && (
                      <IconButton
                        size="small"
                        color="success"
                        onClick={() => completeMutation.mutate({ id: req.id, notes: 'Completed' })}
                      >
                        <CompleteIcon />
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Create Requisition Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          New Pharmacy Requisition
        </DialogTitle>
        <DialogContent>
          <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} sx={{ mb: 3, mt: 1 }}>
            <Tab label="Basic Information" />
            <Tab label="Medicine Items" />
            <Tab label="Clinical Details" />
          </Tabs>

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
                  label="Requisition Type"
                  value={formData.requisition_type}
                  onChange={(e) => setFormData({ ...formData, requisition_type: e.target.value })}
                >
                  <MenuItem value="Stat">Stat (Immediate)</MenuItem>
                  <MenuItem value="Urgent">Urgent</MenuItem>
                  <MenuItem value="Regular">Regular</MenuItem>
                  <MenuItem value="PRN">PRN (As Needed)</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="Requisition For"
                  value={formData.requisition_for}
                  onChange={(e) => setFormData({ ...formData, requisition_for: e.target.value })}
                >
                  <MenuItem value="IPD">IPD</MenuItem>
                  <MenuItem value="OPD">OPD</MenuItem>
                  <MenuItem value="Emergency">Emergency</MenuItem>
                  <MenuItem value="ICU">ICU</MenuItem>
                  <MenuItem value="OT">OT</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="Priority Level"
                  value={formData.priority_level}
                  onChange={(e) => setFormData({ ...formData, priority_level: e.target.value })}
                >
                  <MenuItem value="Low">Low</MenuItem>
                  <MenuItem value="Normal">Normal</MenuItem>
                  <MenuItem value="High">High</MenuItem>
                  <MenuItem value="Critical">Critical</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Department"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Ward"
                  value={formData.ward}
                  onChange={(e) => setFormData({ ...formData, ward: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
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
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Medicine Items</Typography>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={handleAddItem}
                  size="small"
                >
                  Add Item
                </Button>
              </Box>

              {items.map((item, index) => (
                <Card key={index} sx={{ mb: 2, p: 2, backgroundColor: '#fafafa' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="subtitle2" fontWeight="bold">
                      Item {index + 1}
                    </Typography>
                    {items.length > 1 && (
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleRemoveItem(index)}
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
                        value={item.medicine_name}
                        onChange={(e) => handleItemChange(index, 'medicine_name', e.target.value)}
                        size="small"
                        required
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Generic Name"
                        value={item.medicine_generic_name}
                        onChange={(e) => handleItemChange(index, 'medicine_generic_name', e.target.value)}
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        select
                        fullWidth
                        label="Form"
                        value={item.medicine_form}
                        onChange={(e) => handleItemChange(index, 'medicine_form', e.target.value)}
                        size="small"
                      >
                        <MenuItem value="">Select</MenuItem>
                        <MenuItem value="Tablet">Tablet</MenuItem>
                        <MenuItem value="Capsule">Capsule</MenuItem>
                        <MenuItem value="Injection">Injection</MenuItem>
                        <MenuItem value="Syrup">Syrup</MenuItem>
                        <MenuItem value="Suspension">Suspension</MenuItem>
                        <MenuItem value="Cream">Cream</MenuItem>
                        <MenuItem value="Ointment">Ointment</MenuItem>
                        <MenuItem value="Drops">Drops</MenuItem>
                        <MenuItem value="Inhaler">Inhaler</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Strength"
                        value={item.strength}
                        onChange={(e) => handleItemChange(index, 'strength', e.target.value)}
                        size="small"
                        placeholder="e.g. 500mg"
                      />
                    </Grid>
                    <Grid item xs={12} md={2}>
                      <TextField
                        fullWidth
                        label="Quantity *"
                        type="number"
                        value={item.quantity_requested}
                        onChange={(e) => handleItemChange(index, 'quantity_requested', e.target.value)}
                        size="small"
                        required
                      />
                    </Grid>
                    <Grid item xs={12} md={2}>
                      <TextField
                        fullWidth
                        label="Unit *"
                        value={item.unit}
                        onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                        size="small"
                        placeholder="Tab, ml"
                        required
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        label="Dosage"
                        value={item.dosage}
                        onChange={(e) => handleItemChange(index, 'dosage', e.target.value)}
                        size="small"
                        placeholder="e.g. 1-0-1"
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <TextField
                        select
                        fullWidth
                        label="Route"
                        value={item.route}
                        onChange={(e) => handleItemChange(index, 'route', e.target.value)}
                        size="small"
                      >
                        <MenuItem value="">Select</MenuItem>
                        <MenuItem value="Oral">Oral</MenuItem>
                        <MenuItem value="IV">IV</MenuItem>
                        <MenuItem value="IM">IM</MenuItem>
                        <MenuItem value="SC">SC</MenuItem>
                        <MenuItem value="Topical">Topical</MenuItem>
                        <MenuItem value="Inhalation">Inhalation</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        label="Frequency"
                        value={item.frequency}
                        onChange={(e) => handleItemChange(index, 'frequency', e.target.value)}
                        size="small"
                        placeholder="OD, BD, TDS"
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        label="Duration"
                        value={item.duration}
                        onChange={(e) => handleItemChange(index, 'duration', e.target.value)}
                        size="small"
                        placeholder="5 days"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Administration Instructions"
                        value={item.administration_instructions}
                        onChange={(e) => handleItemChange(index, 'administration_instructions', e.target.value)}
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

          {activeTab === 2 && (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Diagnosis"
                  value={formData.diagnosis}
                  onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                  multiline
                  rows={3}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Clinical Indication"
                  value={formData.clinical_indication}
                  onChange={(e) => setFormData({ ...formData, clinical_indication: e.target.value })}
                  multiline
                  rows={3}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Special Instructions"
                  value={formData.special_instructions}
                  onChange={(e) => setFormData({ ...formData, special_instructions: e.target.value })}
                  multiline
                  rows={3}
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
            {createMutation.isLoading ? 'Submitting...' : 'Submit Requisition'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Requisition Dialog */}
      <Dialog
        open={viewDialog}
        onClose={() => setViewDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Requisition Details</DialogTitle>
        <DialogContent>
          {selectedRequisition && (
            <Box>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    {selectedRequisition.requisition_number}
                  </Typography>
                  <Chip
                    label={selectedRequisition.requisition_status}
                    color={getStatusColor(selectedRequisition.requisition_status)}
                    sx={{ mr: 1 }}
                  />
                  <Chip
                    label={selectedRequisition.priority_level}
                    color={getPriorityColor(selectedRequisition.priority_level)}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">Patient</Typography>
                  <Typography variant="body1">{selectedRequisition.patient_name}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">UHID</Typography>
                  <Typography variant="body1">{selectedRequisition.uhid}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">Type</Typography>
                  <Typography variant="body1">{selectedRequisition.requisition_type}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">For</Typography>
                  <Typography variant="body1">{selectedRequisition.requisition_for}</Typography>
                </Grid>
                {selectedRequisition.department && (
                  <Grid item xs={12} md={4}>
                    <Typography variant="body2" color="text.secondary">Department</Typography>
                    <Typography variant="body1">{selectedRequisition.department}</Typography>
                  </Grid>
                )}
                {selectedRequisition.ward && (
                  <Grid item xs={12} md={4}>
                    <Typography variant="body2" color="text.secondary">Ward</Typography>
                    <Typography variant="body1">{selectedRequisition.ward}</Typography>
                  </Grid>
                )}
                {selectedRequisition.bed_number && (
                  <Grid item xs={12} md={4}>
                    <Typography variant="body2" color="text.secondary">Bed</Typography>
                    <Typography variant="body1">{selectedRequisition.bed_number}</Typography>
                  </Grid>
                )}
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" gutterBottom>Medicine Items</Typography>
              {selectedRequisition.items && selectedRequisition.items.length > 0 ? (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell><strong>Medicine</strong></TableCell>
                        <TableCell><strong>Form</strong></TableCell>
                        <TableCell><strong>Strength</strong></TableCell>
                        <TableCell><strong>Quantity</strong></TableCell>
                        <TableCell><strong>Dosage</strong></TableCell>
                        <TableCell><strong>Route</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {selectedRequisition.items.map((item, idx) => (
                        <TableRow key={idx}>
                          <TableCell>{item.medicine_name}</TableCell>
                          <TableCell>{item.medicine_form}</TableCell>
                          <TableCell>{item.strength}</TableCell>
                          <TableCell>{item.quantity_requested} {item.unit}</TableCell>
                          <TableCell>{item.dosage}</TableCell>
                          <TableCell>{item.route}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Alert severity="info">No items found</Alert>
              )}

              {selectedRequisition.diagnosis && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="body2" color="text.secondary">Diagnosis</Typography>
                  <Typography variant="body1">{selectedRequisition.diagnosis}</Typography>
                </>
              )}

              {selectedRequisition.clinical_indication && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="body2" color="text.secondary">Clinical Indication</Typography>
                  <Typography variant="body1">{selectedRequisition.clinical_indication}</Typography>
                </>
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

export default PharmacyRequisitionsPage;
