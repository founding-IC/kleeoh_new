import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Select, MenuItem, FormControl,
  InputLabel, Grid, IconButton, Tabs, Tab
} from '@mui/material';
import { Add, Check, Close, Visibility } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import MainLayout from '../../components/layout/MainLayout';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4001/api';

const IPDDiscountPage = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedDiscount, setSelectedDiscount] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [formData, setFormData] = useState({
    patient_id: '',
    discount_type: 'Hospital Discount',
    original_amount: '',
    discount_amount: '',
    request_reason: ''
  });

  const queryClient = useQueryClient();

  const { data: discounts, isLoading } = useQuery({
    queryKey: ['ipd-discounts', tabValue === 0 ? 'Pending' : tabValue === 1 ? 'Approved' : 'Rejected'],
    queryFn: async () => {
      const status = tabValue === 0 ? 'Pending' : tabValue === 1 ? 'Approved' : 'Rejected';
      const res = await axios.get(`${API_URL}/ipd/discounts?status=${status}`);
      return res.data.data || [];
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const res = await axios.post(`${API_URL}/ipd/discounts`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Discount request created successfully');
      queryClient.invalidateQueries(['ipd-discounts']);
      setOpenDialog(false);
      setFormData({ patient_id: '', discount_type: 'Hospital Discount', original_amount: '', discount_amount: '', request_reason: '' });
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to create discount request');
    }
  });

  const approveMutation = useMutation({
    mutationFn: async ({ id, approval_notes }) => {
      const res = await axios.post(`${API_URL}/ipd/discounts/${id}/approve`, { approval_notes });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Discount approved successfully');
      queryClient.invalidateQueries(['ipd-discounts']);
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ id, rejection_reason }) => {
      const res = await axios.post(`${API_URL}/ipd/discounts/${id}/reject`, { rejection_reason });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Discount rejected');
      queryClient.invalidateQueries(['ipd-discounts']);
    }
  });

  const handleSubmit = () => {
    if (!formData.patient_id || !formData.original_amount || !formData.discount_amount || !formData.request_reason) {
      toast.error('Please fill all required fields');
      return;
    }
    createMutation.mutate(formData);
  };

  const handleApprove = (id) => {
    const notes = prompt('Enter approval notes:');
    if (notes) {
      approveMutation.mutate({ id, approval_notes: notes });
    }
  };

  const handleReject = (id) => {
    const reason = prompt('Enter rejection reason:');
    if (reason) {
      rejectMutation.mutate({ id, rejection_reason: reason });
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Pending': return 'warning';
      case 'Approved': return 'success';
      case 'Rejected': return 'error';
      default: return 'default';
    }
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4">IPD Discount Management</Typography>
          <Button variant="contained" startIcon={<Add />} onClick={() => setOpenDialog(true)}>
            New Discount Request
          </Button>
        </Box>

        <Card>
          <CardContent>
            <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 2 }}>
              <Tab label="Pending Requests" />
              <Tab label="Approved" />
              <Tab label="Rejected" />
            </Tabs>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Discount #</TableCell>
                    <TableCell>Patient</TableCell>
                    <TableCell>UHID</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Original Amount</TableCell>
                    <TableCell>Discount Amount</TableCell>
                    <TableCell>Final Amount</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center">Loading...</TableCell>
                    </TableRow>
                  ) : !discounts || discounts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center">No discounts found</TableCell>
                    </TableRow>
                  ) : (
                    discounts.map((discount) => (
                      <TableRow key={discount.id}>
                        <TableCell>{discount.discount_number}</TableCell>
                        <TableCell>{discount.patient_name || 'N/A'}</TableCell>
                        <TableCell>{discount.uhid || 'N/A'}</TableCell>
                        <TableCell>{discount.discount_type}</TableCell>
                        <TableCell>₹{parseFloat(discount.original_amount || 0).toLocaleString()}</TableCell>
                        <TableCell>₹{parseFloat(discount.discount_amount || 0).toLocaleString()}</TableCell>
                        <TableCell>₹{parseFloat(discount.final_amount || 0).toLocaleString()}</TableCell>
                        <TableCell>
                          <Chip label={discount.status} color={getStatusColor(discount.status)} size="small" />
                        </TableCell>
                        <TableCell>
                          {discount.status === 'Pending' && (
                            <>
                              <IconButton size="small" color="success" onClick={() => handleApprove(discount.id)}>
                                <Check />
                              </IconButton>
                              <IconButton size="small" color="error" onClick={() => handleReject(discount.id)}>
                                <Close />
                              </IconButton>
                            </>
                          )}
                          <IconButton size="small" color="primary" onClick={() => setSelectedDiscount(discount)}>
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

        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>New Discount Request</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Patient ID"
                  type="number"
                  value={formData.patient_id}
                  onChange={(e) => setFormData({...formData, patient_id: e.target.value})}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Discount Type</InputLabel>
                  <Select
                    value={formData.discount_type}
                    onChange={(e) => setFormData({...formData, discount_type: e.target.value})}
                  >
                    <MenuItem value="Hospital Discount">Hospital Discount</MenuItem>
                    <MenuItem value="Doctor Discount">Doctor Discount</MenuItem>
                    <MenuItem value="Senior Citizen">Senior Citizen</MenuItem>
                    <MenuItem value="Employee Discount">Employee Discount</MenuItem>
                    <MenuItem value="Emergency Discount">Emergency Discount</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Original Amount"
                  type="number"
                  value={formData.original_amount}
                  onChange={(e) => setFormData({...formData, original_amount: e.target.value})}
                  required
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Discount Amount"
                  type="number"
                  value={formData.discount_amount}
                  onChange={(e) => setFormData({...formData, discount_amount: e.target.value})}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Request Reason"
                  multiline
                  rows={3}
                  value={formData.request_reason}
                  onChange={(e) => setFormData({...formData, request_reason: e.target.value})}
                  required
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSubmit} disabled={createMutation.isLoading}>
              Submit Request
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default IPDDiscountPage;
