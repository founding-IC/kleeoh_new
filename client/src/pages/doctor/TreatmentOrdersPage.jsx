import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Grid, IconButton, Tabs, Tab
} from '@mui/material';
import { Add, Visibility, Cancel, CheckCircle } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import MainLayout from '../../components/layout/MainLayout';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4001/api';

const TreatmentOrdersPage = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [formData, setFormData] = useState({
    patient_id: '',
    ordered_by_doctor_id: '',
    department: '',
    ward: '',
    bed_number: '',
    order_priority: 'Routine',
    order_category: 'Medication',
    order_instructions: '',
    medication_name: '',
    dosage: '',
    route: 'Oral',
    frequency: '',
    duration: '',
    duration_days: '',
    start_date: '',
    end_date: '',
    investigation_name: '',
    investigation_type: 'Lab',
    investigation_instructions: '',
    procedure_name: '',
    procedure_instructions: '',
    diet_type: '',
    diet_instructions: '',
    monitoring_parameter: '',
    monitoring_frequency: '',
    special_instructions: '',
    clinical_indication: '',
    to_be_executed_by: 'Nurse',
    billable: true,
    estimated_cost: ''
  });

  const queryClient = useQueryClient();

  const { data: orders, isLoading } = useQuery({
    queryKey: ['treatment-orders', tabValue === 0 ? 'Pending' : tabValue === 1 ? 'Completed' : 'All'],
    queryFn: async () => {
      const status = tabValue === 0 ? 'Pending' : tabValue === 1 ? 'Completed' : '';
      const url = status ? `${API_URL}/treatment-orders?order_status=${status}` : `${API_URL}/treatment-orders`;
      const res = await axios.get(url);
      return res.data.data || [];
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const res = await axios.post(`${API_URL}/treatment-orders`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Treatment order created successfully');
      queryClient.invalidateQueries(['treatment-orders']);
      setOpenDialog(false);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to create treatment order');
    }
  });

  const discontinueMutation = useMutation({
    mutationFn: async ({id, reason}) => {
      const res = await axios.post(`${API_URL}/treatment-orders/${id}/discontinue`, {
        discontinuation_reason: reason,
        discontinued_by: 1
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Treatment order discontinued');
      queryClient.invalidateQueries(['treatment-orders']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to discontinue order');
    }
  });

  const completeMutation = useMutation({
    mutationFn: async ({id, notes}) => {
      const res = await axios.post(`${API_URL}/treatment-orders/${id}/complete`, {
        completed_by: 1,
        execution_notes: notes
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Treatment order completed');
      queryClient.invalidateQueries(['treatment-orders']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to complete order');
    }
  });

  const resetForm = () => {
    setFormData({
      patient_id: '',
      ordered_by_doctor_id: '',
      department: '',
      ward: '',
      bed_number: '',
      order_priority: 'Routine',
      order_category: 'Medication',
      order_instructions: '',
      medication_name: '',
      dosage: '',
      route: 'Oral',
      frequency: '',
      duration: '',
      duration_days: '',
      start_date: '',
      end_date: '',
      investigation_name: '',
      investigation_type: 'Lab',
      investigation_instructions: '',
      procedure_name: '',
      procedure_instructions: '',
      diet_type: '',
      diet_instructions: '',
      monitoring_parameter: '',
      monitoring_frequency: '',
      special_instructions: '',
      clinical_indication: '',
      to_be_executed_by: 'Nurse',
      billable: true,
      estimated_cost: ''
    });
  };

  const handleSubmit = () => {
    if (!formData.patient_id || !formData.ordered_by_doctor_id || !formData.order_category || !formData.order_instructions) {
      toast.error('Please fill all required fields');
      return;
    }

    createMutation.mutate({
      ...formData,
      created_by: 1
    });
  };

  const handleDiscontinue = (id) => {
    const reason = window.prompt('Please enter reason for discontinuation:');
    if (reason) {
      discontinueMutation.mutate({id, reason});
    }
  };

  const handleComplete = (id) => {
    const notes = window.prompt('Execution notes (optional):');
    completeMutation.mutate({id, notes: notes || ''});
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Pending': return 'warning';
      case 'Acknowledged': return 'info';
      case 'In Progress': return 'primary';
      case 'Completed': return 'success';
      case 'Discontinued': return 'error';
      case 'Cancelled': return 'default';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'Stat': return 'error';
      case 'Urgent': return 'warning';
      case 'Routine': return 'info';
      case 'PRN': return 'default';
      default: return 'default';
    }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-IN');
  };

  const renderCategorySpecificFields = () => {
    switch (formData.order_category) {
      case 'Medication':
        return (
          <>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Medication Name"
                value={formData.medication_name}
                onChange={(e) => setFormData({...formData, medication_name: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Dosage"
                value={formData.dosage}
                onChange={(e) => setFormData({...formData, dosage: e.target.value})}
                placeholder="e.g., 500mg, 10ml"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Route"
                select
                SelectProps={{ native: true }}
                value={formData.route}
                onChange={(e) => setFormData({...formData, route: e.target.value})}
              >
                <option value="Oral">Oral</option>
                <option value="IV">IV (Intravenous)</option>
                <option value="IM">IM (Intramuscular)</option>
                <option value="SC">SC (Subcutaneous)</option>
                <option value="Topical">Topical</option>
                <option value="Inhalation">Inhalation</option>
              </TextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Frequency"
                value={formData.frequency}
                onChange={(e) => setFormData({...formData, frequency: e.target.value})}
                placeholder="OD, BD, TDS, QID"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Duration"
                value={formData.duration}
                onChange={(e) => setFormData({...formData, duration: e.target.value})}
                placeholder="5 days, 1 week"
              />
            </Grid>
          </>
        );
      case 'Investigations':
        return (
          <>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Investigation Type"
                select
                SelectProps={{ native: true }}
                value={formData.investigation_type}
                onChange={(e) => setFormData({...formData, investigation_type: e.target.value})}
              >
                <option value="Lab">Laboratory</option>
                <option value="Radiology">Radiology</option>
                <option value="ECG">ECG</option>
                <option value="Echo">Echocardiography</option>
                <option value="Endoscopy">Endoscopy</option>
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Investigation Name"
                value={formData.investigation_name}
                onChange={(e) => setFormData({...formData, investigation_name: e.target.value})}
                placeholder="CBC, X-Ray Chest, etc."
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Investigation Instructions"
                multiline
                rows={2}
                value={formData.investigation_instructions}
                onChange={(e) => setFormData({...formData, investigation_instructions: e.target.value})}
              />
            </Grid>
          </>
        );
      case 'Procedures':
        return (
          <>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Procedure Name"
                value={formData.procedure_name}
                onChange={(e) => setFormData({...formData, procedure_name: e.target.value})}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Procedure Instructions"
                multiline
                rows={3}
                value={formData.procedure_instructions}
                onChange={(e) => setFormData({...formData, procedure_instructions: e.target.value})}
              />
            </Grid>
          </>
        );
      case 'Diet':
        return (
          <>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Diet Type"
                select
                SelectProps={{ native: true }}
                value={formData.diet_type}
                onChange={(e) => setFormData({...formData, diet_type: e.target.value})}
              >
                <option value="">Select Diet Type</option>
                <option value="Normal">Normal</option>
                <option value="Soft">Soft Diet</option>
                <option value="Liquid">Liquid Diet</option>
                <option value="NPO">NPO (Nil Per Oral)</option>
                <option value="Diabetic">Diabetic Diet</option>
                <option value="Low Sodium">Low Sodium</option>
                <option value="High Protein">High Protein</option>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Diet Instructions"
                multiline
                rows={2}
                value={formData.diet_instructions}
                onChange={(e) => setFormData({...formData, diet_instructions: e.target.value})}
              />
            </Grid>
          </>
        );
      case 'Monitoring':
        return (
          <>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Monitoring Parameter"
                value={formData.monitoring_parameter}
                onChange={(e) => setFormData({...formData, monitoring_parameter: e.target.value})}
                placeholder="Vital signs, Blood sugar, I/O"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Monitoring Frequency"
                value={formData.monitoring_frequency}
                onChange={(e) => setFormData({...formData, monitoring_frequency: e.target.value})}
                placeholder="Hourly, 4 hourly, 6 hourly"
              />
            </Grid>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4">Treatment Orders</Typography>
          <Button variant="contained" startIcon={<Add />} onClick={() => setOpenDialog(true)}>
            New Order
          </Button>
        </Box>

        <Card>
          <CardContent>
            <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 2 }}>
              <Tab label="Pending Orders" />
              <Tab label="Completed Orders" />
              <Tab label="All Orders" />
            </Tabs>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Order #</TableCell>
                    <TableCell>Patient</TableCell>
                    <TableCell>Doctor</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Priority</TableCell>
                    <TableCell>Order Date</TableCell>
                    <TableCell>Instructions</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center">Loading...</TableCell>
                    </TableRow>
                  ) : !orders || orders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center">No treatment orders found</TableCell>
                    </TableRow>
                  ) : (
                    orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell>{order.order_number}</TableCell>
                        <TableCell>{order.patient_name || 'N/A'}</TableCell>
                        <TableCell>{order.doctor_name || 'N/A'}</TableCell>
                        <TableCell>{order.order_category}</TableCell>
                        <TableCell>
                          <Chip label={order.order_priority} color={getPriorityColor(order.order_priority)} size="small" />
                        </TableCell>
                        <TableCell>{formatDate(order.order_date)}</TableCell>
                        <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {order.order_instructions?.substring(0, 50)}{order.order_instructions?.length > 50 ? '...' : ''}
                        </TableCell>
                        <TableCell>
                          <Chip label={order.order_status} color={getStatusColor(order.order_status)} size="small" />
                        </TableCell>
                        <TableCell>
                          {(order.order_status === 'Pending' || order.order_status === 'Acknowledged') && (
                            <>
                              <IconButton size="small" color="success" onClick={() => handleComplete(order.id)} title="Complete Order">
                                <CheckCircle />
                              </IconButton>
                              <IconButton size="small" color="error" onClick={() => handleDiscontinue(order.id)} title="Discontinue Order">
                                <Cancel />
                              </IconButton>
                            </>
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
          <DialogTitle>Create Treatment Order</DialogTitle>
          <DialogContent>
            <Box sx={{ mt: 2 }}>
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
                    label="Doctor ID *"
                    type="number"
                    value={formData.ordered_by_doctor_id}
                    onChange={(e) => setFormData({...formData, ordered_by_doctor_id: e.target.value})}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Department"
                    value={formData.department}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Ward"
                    value={formData.ward}
                    onChange={(e) => setFormData({...formData, ward: e.target.value})}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Bed Number"
                    value={formData.bed_number}
                    onChange={(e) => setFormData({...formData, bed_number: e.target.value})}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Order Priority *"
                    select
                    SelectProps={{ native: true }}
                    value={formData.order_priority}
                    onChange={(e) => setFormData({...formData, order_priority: e.target.value})}
                    required
                  >
                    <option value="Stat">Stat (Immediate)</option>
                    <option value="Urgent">Urgent</option>
                    <option value="Routine">Routine</option>
                    <option value="PRN">PRN (As Needed)</option>
                  </TextField>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Order Category *"
                    select
                    SelectProps={{ native: true }}
                    value={formData.order_category}
                    onChange={(e) => setFormData({...formData, order_category: e.target.value})}
                    required
                  >
                    <option value="Medication">Medication</option>
                    <option value="Investigations">Investigations</option>
                    <option value="Procedures">Procedures</option>
                    <option value="Diet">Diet</option>
                    <option value="Monitoring">Monitoring</option>
                    <option value="Nursing Care">Nursing Care</option>
                    <option value="Activity">Activity</option>
                  </TextField>
                </Grid>

                {renderCategorySpecificFields()}

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Order Instructions *"
                    multiline
                    rows={3}
                    value={formData.order_instructions}
                    onChange={(e) => setFormData({...formData, order_instructions: e.target.value})}
                    required
                    placeholder="Enter detailed order instructions..."
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Clinical Indication"
                    multiline
                    rows={2}
                    value={formData.clinical_indication}
                    onChange={(e) => setFormData({...formData, clinical_indication: e.target.value})}
                    placeholder="Clinical reason for this order..."
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="To Be Executed By"
                    select
                    SelectProps={{ native: true }}
                    value={formData.to_be_executed_by}
                    onChange={(e) => setFormData({...formData, to_be_executed_by: e.target.value})}
                  >
                    <option value="Nurse">Nurse</option>
                    <option value="Pharmacist">Pharmacist</option>
                    <option value="Lab Technician">Lab Technician</option>
                    <option value="Radiologist">Radiologist</option>
                    <option value="Physiotherapist">Physiotherapist</option>
                  </TextField>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Estimated Cost"
                    type="number"
                    value={formData.estimated_cost}
                    onChange={(e) => setFormData({...formData, estimated_cost: e.target.value})}
                    placeholder="0.00"
                  />
                </Grid>
              </Grid>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={createMutation.isLoading}
            >
              Create Order
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default TreatmentOrdersPage;
