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

const RadiologyResultsPage = () => {
  const queryClient = useQueryClient();
  const [viewDialog, setViewDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [selectedResult, setSelectedResult] = useState(null);
  const [selectedStudy, setSelectedStudy] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');

  const [resultData, setResultData] = useState({
    findings: '',
    measurements: '',
    impression: '',
    recommendations: '',
    image_quality: 'Good',
    reported_by: 1
  });

  // Fetch results (completed requests)
  const { data: resultsData = [], isLoading } = useQuery({
    queryKey: ['radiology-results', filterStatus],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filterStatus) params.append('status', filterStatus);
      const response = await fetch(`${API_URL}/radiology-results?${params}`);
      if (!response.ok) throw new Error('Failed to fetch results');
      const data = await response.json();
      // Ensure we always return an array
      return Array.isArray(data) ? data : (data.data && Array.isArray(data.data) ? data.data : []);
    }
  });

  // Ensure results is always an array
  const results = Array.isArray(resultsData) ? resultsData : [];

  // Update study result mutation
  const updateStudyMutation = useMutation({
    mutationFn: async ({ studyId, data }) => {
      const response = await fetch(`${API_URL}/radiology-results/study/${studyId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update study result');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['radiology-results']);
      toast.success('Study result updated successfully');
      handleCloseEditDialog();
    },
    onError: (error) => {
      toast.error('Failed to update result: ' + error.message);
    }
  });

  // Verify result mutation
  const verifyMutation = useMutation({
    mutationFn: async (id) => {
      const response = await fetch(`${API_URL}/radiology-results/${id}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verified_by: 1 })
      });
      if (!response.ok) throw new Error('Failed to verify result');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['radiology-results']);
      toast.success('Result verified successfully');
    }
  });

  const handleViewResult = async (id) => {
    try {
      const response = await fetch(`${API_URL}/radiology-results/${id}`);
      if (!response.ok) throw new Error('Failed to fetch result');
      const data = await response.json();
      setSelectedResult(data);
      setViewDialog(true);
    } catch (error) {
      toast.error('Failed to load result details');
    }
  };

  const handleEditStudy = (study) => {
    setSelectedStudy(study);
    setResultData({
      findings: study.findings || '',
      measurements: study.measurements || '',
      impression: study.impression || '',
      recommendations: study.recommendations || '',
      image_quality: study.image_quality || 'Good',
      reported_by: 1
    });
    setEditDialog(true);
  };

  const handleCloseEditDialog = () => {
    setEditDialog(false);
    setSelectedStudy(null);
    setResultData({
      findings: '',
      measurements: '',
      impression: '',
      recommendations: '',
      image_quality: 'Good',
      reported_by: 1
    });
  };

  const handleUpdateResult = () => {
    if (!selectedStudy) return;

    if (!resultData.findings || !resultData.impression) {
      toast.error('Findings and impression are required');
      return;
    }

    updateStudyMutation.mutate({
      studyId: selectedStudy.id,
      data: resultData
    });
  };

  const getReportStatusColor = (status) => {
    const colors = {
      'Pending': 'warning',
      'Draft': 'info',
      'Partial': 'secondary',
      'Completed': 'success',
      'Verified': 'success',
      'Cancelled': 'error'
    };
    return colors[status] || 'default';
  };

  const getStudyStatusColor = (status) => {
    const colors = {
      'Pending': 'warning',
      'In Progress': 'info',
      'Completed': 'success',
      'Verified': 'success',
      'Cancelled': 'error'
    };
    return colors[status] || 'default';
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">
          Radiology/Imaging Results
        </Typography>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              label="Filter by Report Status"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              size="small"
            >
              <MenuItem value="">All Statuses</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="Draft">Draft</MenuItem>
              <MenuItem value="Partial">Partial</MenuItem>
              <MenuItem value="Completed">Completed</MenuItem>
              <MenuItem value="Verified">Verified</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Paper>

      {/* Results Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
              <TableCell><strong>Request #</strong></TableCell>
              <TableCell><strong>Patient</strong></TableCell>
              <TableCell><strong>UHID</strong></TableCell>
              <TableCell><strong>Doctor</strong></TableCell>
              <TableCell><strong>Studies</strong></TableCell>
              <TableCell><strong>Completed</strong></TableCell>
              <TableCell><strong>Report Status</strong></TableCell>
              <TableCell><strong>Date</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={9} align="center">Loading...</TableCell>
              </TableRow>
            ) : !Array.isArray(results) || results.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center">No results found</TableCell>
              </TableRow>
            ) : (
              results.map((result) => (
                <TableRow key={result.id} hover>
                  <TableCell>{result.request_number}</TableCell>
                  <TableCell>{result.patient_name}</TableCell>
                  <TableCell>{result.uhid}</TableCell>
                  <TableCell>{result.doctor_name}</TableCell>
                  <TableCell>{result.study_count || 0}</TableCell>
                  <TableCell>
                    {result.completed_studies || 0} / {result.study_count || 0}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={result.report_status || 'Pending'}
                      color={getReportStatusColor(result.report_status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {new Date(result.request_date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => handleViewResult(result.id)}
                      title="View Details"
                    >
                      <ViewIcon />
                    </IconButton>
                    {result.report_status === 'Completed' && (
                      <IconButton
                        size="small"
                        color="success"
                        onClick={() => verifyMutation.mutate(result.id)}
                        title="Verify Result"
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

      {/* Edit Study Result Dialog */}
      <Dialog
        open={editDialog}
        onClose={handleCloseEditDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Edit Study Result
        </DialogTitle>
        <DialogContent>
          {selectedStudy && (
            <Box sx={{ mt: 2 }}>
              <Alert severity="info" sx={{ mb: 3 }}>
                <strong>Study:</strong> {selectedStudy.study_name} ({selectedStudy.modality})
              </Alert>

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Findings *"
                    value={resultData.findings}
                    onChange={(e) => setResultData({ ...resultData, findings: e.target.value })}
                    multiline
                    rows={4}
                    placeholder="Detailed findings from the imaging study"
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Measurements"
                    value={resultData.measurements}
                    onChange={(e) => setResultData({ ...resultData, measurements: e.target.value })}
                    multiline
                    rows={2}
                    placeholder="Any relevant measurements"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Impression *"
                    value={resultData.impression}
                    onChange={(e) => setResultData({ ...resultData, impression: e.target.value })}
                    multiline
                    rows={3}
                    placeholder="Clinical impression based on findings"
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Recommendations"
                    value={resultData.recommendations}
                    onChange={(e) => setResultData({ ...resultData, recommendations: e.target.value })}
                    multiline
                    rows={2}
                    placeholder="Further recommendations or follow-up required"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    select
                    fullWidth
                    label="Image Quality"
                    value={resultData.image_quality}
                    onChange={(e) => setResultData({ ...resultData, image_quality: e.target.value })}
                  >
                    <MenuItem value="Excellent">Excellent</MenuItem>
                    <MenuItem value="Good">Good</MenuItem>
                    <MenuItem value="Adequate">Adequate</MenuItem>
                    <MenuItem value="Limited">Limited</MenuItem>
                    <MenuItem value="Poor">Poor</MenuItem>
                  </TextField>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleCloseEditDialog}>Cancel</Button>
          <Button
            variant="contained"
            startIcon={<SendIcon />}
            onClick={handleUpdateResult}
            disabled={updateStudyMutation.isLoading}
          >
            {updateStudyMutation.isLoading ? 'Updating...' : 'Update Result'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Result Dialog */}
      <Dialog
        open={viewDialog}
        onClose={() => setViewDialog(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>Radiology Result Details</DialogTitle>
        <DialogContent>
          {selectedResult && (
            <Box>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    {selectedResult.request_number}
                  </Typography>
                  <Chip
                    label={selectedResult.report_status || 'Pending'}
                    color={getReportStatusColor(selectedResult.report_status)}
                    sx={{ mr: 1 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">Patient</Typography>
                  <Typography variant="body1">{selectedResult.patient_name}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">UHID</Typography>
                  <Typography variant="body1">{selectedResult.uhid}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">Requesting Doctor</Typography>
                  <Typography variant="body1">{selectedResult.doctor_name}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">Request Date</Typography>
                  <Typography variant="body1">
                    {new Date(selectedResult.request_date).toLocaleDateString()}
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" gutterBottom>Study Results</Typography>
              {selectedResult.studies && selectedResult.studies.length > 0 ? (
                selectedResult.studies.map((study, idx) => (
                  <Card key={idx} sx={{ mb: 2, p: 2, backgroundColor: '#fafafa' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Box>
                        <Typography variant="subtitle1" fontWeight="bold">
                          {study.study_name} ({study.modality})
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Body Part: {study.body_part} | Views: {study.views_required || 'N/A'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip
                          label={study.study_status || 'Pending'}
                          color={getStudyStatusColor(study.study_status)}
                          size="small"
                        />
                        {study.study_status !== 'Verified' && (
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleEditStudy(study)}
                            title="Edit Result"
                          >
                            <SendIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Box>
                    </Box>

                    {study.findings && (
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary" fontWeight="bold">Findings:</Typography>
                        <Typography variant="body2">{study.findings}</Typography>
                      </Box>
                    )}

                    {study.measurements && (
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary" fontWeight="bold">Measurements:</Typography>
                        <Typography variant="body2">{study.measurements}</Typography>
                      </Box>
                    )}

                    {study.impression && (
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary" fontWeight="bold">Impression:</Typography>
                        <Typography variant="body2">{study.impression}</Typography>
                      </Box>
                    )}

                    {study.recommendations && (
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary" fontWeight="bold">Recommendations:</Typography>
                        <Typography variant="body2">{study.recommendations}</Typography>
                      </Box>
                    )}

                    {study.image_quality && (
                      <Box>
                        <Typography variant="body2" color="text.secondary" display="inline">Image Quality: </Typography>
                        <Chip label={study.image_quality} size="small" />
                      </Box>
                    )}

                    {!study.findings && !study.impression && (
                      <Alert severity="warning">No results entered yet</Alert>
                    )}
                  </Card>
                ))
              ) : (
                <Alert severity="info">No studies found</Alert>
              )}

              {selectedResult.clinical_diagnosis && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="body2" color="text.secondary" fontWeight="bold">Clinical Diagnosis</Typography>
                  <Typography variant="body1">{selectedResult.clinical_diagnosis}</Typography>
                </>
              )}

              {selectedResult.clinical_indication && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="body2" color="text.secondary" fontWeight="bold">Clinical Indication</Typography>
                  <Typography variant="body1">{selectedResult.clinical_indication}</Typography>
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

export default RadiologyResultsPage;
