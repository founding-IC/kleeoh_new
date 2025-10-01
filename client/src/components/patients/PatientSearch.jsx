/**
 * Patient Search Component for Kleeoh Enterprise Medical Platform
 * Comprehensive patient search with feature flag integration
 */

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Card,
  CardContent,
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
  TablePagination,
  Paper,
  IconButton,
  Chip,
  Avatar,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tooltip,
  Badge,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  QrCode2 as QrCodeIcon,
  PhotoCamera as PhotoIcon,
  Psychology as AIIcon,
  FilterList as FilterIcon,
  GetApp as ExportIcon,
  Print as PrintIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';

import { FeatureFlag, SubscriptionGate } from '../feature-controlled';
import { selectFeatureFlags } from '../../store/slices/authSlice';

const PatientSearch = ({ onNewPatient, onEditPatient, onViewPatient }) => {
  const featureFlags = useSelector(selectFeatureFlags);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterGender, setFilterGender] = useState('all');
  const [filterAge, setFilterAge] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);

  // Feature flag checks
  const hasAdvancedSearch = featureFlags['ADVANCED_PATIENT_SEARCH'];
  const hasPatientExport = featureFlags['PATIENT_DATA_EXPORT'];
  const hasPatientAnalytics = featureFlags['PATIENT_ANALYTICS'];
  const hasQRGeneration = featureFlags['QR_HEALTH_RECORDS_GENERATION'];
  const hasPhotoUpload = featureFlags['PATIENT_PHOTO_UPLOAD'];
  const hasAIInsights = featureFlags['PATIENT_AI_RISK_SCORE'];
  const hasBulkOperations = featureFlags['BULK_PATIENT_OPERATIONS'];

  // Mock patient data - in real app, this would come from API
  const mockPatients = [
    {
      id: 1,
      uhid: 'KLH001',
      name: 'John Doe',
      age: 35,
      gender: 'Male',
      mobile: '9876543210',
      lastVisit: '2024-01-15',
      status: 'Active',
      riskScore: 'Low',
      hasPhoto: true,
      hasQR: true,
      totalVisits: 5
    },
    {
      id: 2,
      uhid: 'KLH002',
      name: 'Jane Smith',
      age: 28,
      gender: 'Female',
      mobile: '9876543211',
      lastVisit: '2024-01-20',
      status: 'Active',
      riskScore: 'Medium',
      hasPhoto: false,
      hasQR: true,
      totalVisits: 3
    },
    {
      id: 3,
      uhid: 'KLH003',
      name: 'Robert Johnson',
      age: 52,
      gender: 'Male',
      mobile: '9876543212',
      lastVisit: '2024-01-10',
      status: 'Inactive',
      riskScore: 'High',
      hasPhoto: true,
      hasQR: false,
      totalVisits: 12
    }
  ];

  useEffect(() => {
    setPatients(mockPatients);
  }, []);

  const handleSearch = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      const filtered = mockPatients.filter(patient =>
        patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.uhid.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.mobile.includes(searchTerm)
      );
      setPatients(filtered);
      setLoading(false);
    }, 500);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleQRGeneration = (patient) => {
    setSelectedPatient(patient);
    setQrDialogOpen(true);
  };

  const getRiskScoreColor = (riskScore) => {
    switch (riskScore) {
      case 'Low': return 'success';
      case 'Medium': return 'warning';
      case 'High': return 'error';
      default: return 'default';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'success';
      case 'Inactive': return 'default';
      case 'Deceased': return 'error';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Patient Management
        </Typography>

        <FeatureFlag flag="CORE_PATIENT_REGISTRATION">
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onNewPatient}
            size="large"
          >
            New Patient
          </Button>
        </FeatureFlag>
      </Box>

      {/* Search and Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            {/* Basic Search */}
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Search by name, UHID, or mobile..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleSearch();
                  }
                }}
              />
            </Grid>

            {/* Advanced Filters - Feature Flag Controlled */}
            <FeatureFlag
              flag="ADVANCED_PATIENT_SEARCH"
              fallback={
                <Grid item xs={12} md={4}>
                  <Button
                    variant="outlined"
                    onClick={handleSearch}
                    startIcon={<SearchIcon />}
                  >
                    Search
                  </Button>
                </Grid>
              }
            >
              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <MenuItem value="all">All Status</MenuItem>
                    <MenuItem value="Active">Active</MenuItem>
                    <MenuItem value="Inactive">Inactive</MenuItem>
                    <MenuItem value="Deceased">Deceased</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Gender</InputLabel>
                  <Select
                    value={filterGender}
                    onChange={(e) => setFilterGender(e.target.value)}
                  >
                    <MenuItem value="all">All Gender</MenuItem>
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Age Group</InputLabel>
                  <Select
                    value={filterAge}
                    onChange={(e) => setFilterAge(e.target.value)}
                  >
                    <MenuItem value="all">All Ages</MenuItem>
                    <MenuItem value="0-18">0-18 years</MenuItem>
                    <MenuItem value="19-35">19-35 years</MenuItem>
                    <MenuItem value="36-60">36-60 years</MenuItem>
                    <MenuItem value="60+">60+ years</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </FeatureFlag>

            {/* Action Buttons */}
            <Grid item xs={12} md={2}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="contained"
                  onClick={handleSearch}
                  startIcon={<SearchIcon />}
                >
                  Search
                </Button>

                <FeatureFlag flag="PATIENT_DATA_EXPORT">
                  <Tooltip title="Export Results">
                    <IconButton color="primary">
                      <ExportIcon />
                    </IconButton>
                  </Tooltip>
                </FeatureFlag>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Patient Analytics Summary - Feature Flag Controlled */}
      <FeatureFlag
        flag="PATIENT_ANALYTICS"
        fallback={
          <SubscriptionGate
            requiredTier="professional"
            featureName="Patient Analytics"
            featureDescription="View comprehensive patient statistics and insights"
          />
        }
      >
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="primary">
                  {patients.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Patients
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="success.main">
                  {patients.filter(p => p.status === 'Active').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Active Patients
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="warning.main">
                  {patients.filter(p => p.riskScore === 'High').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  High Risk Patients
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="info.main">
                  {patients.filter(p => p.hasQR).length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  QR Enabled
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </FeatureFlag>

      {/* Patient Table */}
      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Patient</TableCell>
                  <TableCell>UHID</TableCell>
                  <TableCell>Contact</TableCell>
                  <TableCell>Age/Gender</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Last Visit</TableCell>

                  <FeatureFlag flag="PATIENT_AI_RISK_SCORE">
                    <TableCell>Risk Score</TableCell>
                  </FeatureFlag>

                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {patients
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((patient) => (
                    <TableRow key={patient.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <FeatureFlag
                            flag="PATIENT_PHOTO_UPLOAD"
                            fallback={
                              <Avatar sx={{ width: 40, height: 40 }}>
                                {patient.name.charAt(0)}
                              </Avatar>
                            }
                          >
                            <Badge
                              overlap="circular"
                              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                              badgeContent={
                                patient.hasPhoto ? (
                                  <PhotoIcon sx={{ fontSize: 16, color: 'success.main' }} />
                                ) : null
                              }
                            >
                              <Avatar sx={{ width: 40, height: 40 }}>
                                {patient.name.charAt(0)}
                              </Avatar>
                            </Badge>
                          </FeatureFlag>

                          <Box>
                            <Typography variant="subtitle2">
                              {patient.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Visits: {patient.totalVisits}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {patient.uhid}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">
                          {patient.mobile}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">
                          {patient.age} / {patient.gender}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={patient.status}
                          color={getStatusColor(patient.status)}
                          size="small"
                        />
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">
                          {patient.lastVisit}
                        </Typography>
                      </TableCell>

                      <FeatureFlag flag="PATIENT_AI_RISK_SCORE">
                        <TableCell>
                          <Chip
                            label={patient.riskScore}
                            color={getRiskScoreColor(patient.riskScore)}
                            size="small"
                            icon={<AIIcon />}
                          />
                        </TableCell>
                      </FeatureFlag>

                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Tooltip title="View Patient">
                            <IconButton
                              size="small"
                              onClick={() => onViewPatient(patient)}
                            >
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Edit Patient">
                            <IconButton
                              size="small"
                              onClick={() => onEditPatient(patient)}
                            >
                              <EditIcon />
                            </IconButton>
                          </Tooltip>

                          <FeatureFlag flag="QR_HEALTH_RECORDS_GENERATION">
                            <Tooltip title="Generate QR Code">
                              <IconButton
                                size="small"
                                onClick={() => handleQRGeneration(patient)}
                                color={patient.hasQR ? "success" : "default"}
                              >
                                <QrCodeIcon />
                              </IconButton>
                            </Tooltip>
                          </FeatureFlag>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={patients.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </CardContent>
      </Card>

      {/* QR Code Generation Dialog */}
      <Dialog open={qrDialogOpen} onClose={() => setQrDialogOpen(false)}>
        <DialogTitle>
          Generate QR Code for {selectedPatient?.name}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Generate a QR code for mobile health record access. This will allow the patient
            to access their health records using their mobile device.
          </Typography>

          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            {/* Placeholder for QR code */}
            <Box
              sx={{
                width: 200,
                height: 200,
                border: '2px dashed #ccc',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column'
              }}
            >
              <QrCodeIcon sx={{ fontSize: 48, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                QR Code will appear here
              </Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setQrDialogOpen(false)}>
            Cancel
          </Button>
          <Button variant="contained">
            Generate & Print
          </Button>
        </DialogActions>
      </Dialog>

      {/* Floating Action Button for Quick Add - Feature Flag Controlled */}
      <FeatureFlag flag="QUICK_PATIENT_ADD">
        <Fab
          color="primary"
          aria-label="add patient"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          onClick={onNewPatient}
        >
          <AddIcon />
        </Fab>
      </FeatureFlag>
    </Box>
  );
};

export default PatientSearch;