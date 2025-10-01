/**
 * Patient List Page for Kleeoh Enterprise Medical Platform
 * Enterprise-grade patient listing with comprehensive search and management
 */

import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Pagination,
  Grid,
  InputAdornment,
  Avatar,
  Menu,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  Delete as DeleteIcon,
  Print as PrintIcon,
  QrCode2 as QrCodeIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  MoreVert as MoreVertIcon,
  Person as PersonIcon,
  LocalHospital as HospitalIcon,
  Assignment as AssignmentIcon
} from '@mui/icons-material';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const PatientListPage = () => {
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  const [searchTerm, setSearchTerm] = useState('');
  const [ageFilter, setAgeFilter] = useState('All');
  const [genderFilter, setGenderFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [recordsPerPage, setRecordsPerPage] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [viewPatientDialog, setViewPatientDialog] = useState(false);

  // Mock patient data
  const mockPatients = [
    {
      id: 1,
      uhid: 'KLE18556',
      name: 'Amit Rao',
      age: 45,
      gender: 'Male',
      mobile: '9876543210',
      email: 'amit.rao@email.com',
      address: '123 Main St, Ahmedabad',
      lastVisit: '2025-09-25',
      status: 'Active',
      totalVisits: 12,
      outstandingAmount: 1500,
      registrationDate: '2023-01-15',
      bloodGroup: 'O+',
      emergencyContact: 'Priya Rao - 9876543211'
    },
    {
      id: 2,
      uhid: 'KLE18547',
      name: 'Sachinkumar Godha',
      age: 38,
      gender: 'Male',
      mobile: '9876543211',
      email: 'sachin.godha@email.com',
      address: '456 Park Ave, Ahmedabad',
      lastVisit: '2025-09-22',
      status: 'Active',
      totalVisits: 8,
      outstandingAmount: 0,
      registrationDate: '2023-03-20',
      bloodGroup: 'A+',
      emergencyContact: 'Neha Godha - 9876543212'
    },
    {
      id: 3,
      uhid: 'KLE18550',
      name: 'Rashmiben Patel',
      age: 52,
      gender: 'Female',
      mobile: '9876543212',
      email: 'rashmi.patel@email.com',
      address: '789 Garden Road, Ahmedabad',
      lastVisit: '2025-09-21',
      status: 'Active',
      totalVisits: 25,
      outstandingAmount: 750,
      registrationDate: '2022-08-10',
      bloodGroup: 'B+',
      emergencyContact: 'Kiran Patel - 9876543213'
    },
    {
      id: 4,
      uhid: 'KLE18532',
      name: 'Priya Sharma',
      age: 29,
      gender: 'Female',
      mobile: '9876543213',
      email: 'priya.sharma@email.com',
      address: '321 Hill View, Ahmedabad',
      lastVisit: '2025-08-15',
      status: 'Inactive',
      totalVisits: 5,
      outstandingAmount: 0,
      registrationDate: '2024-01-05',
      bloodGroup: 'AB+',
      emergencyContact: 'Raj Sharma - 9876543214'
    }
  ];

  const ageGroups = ['All', '0-18', '19-35', '36-50', '51-65', '65+'];
  const genders = ['All', 'Male', 'Female', 'Other'];
  const statuses = ['All', 'Active', 'Inactive', 'Blocked'];

  const filteredPatients = mockPatients.filter(patient => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.uhid.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.mobile.includes(searchTerm) ||
      patient.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAge = ageFilter === 'All' || (
      (ageFilter === '0-18' && patient.age <= 18) ||
      (ageFilter === '19-35' && patient.age >= 19 && patient.age <= 35) ||
      (ageFilter === '36-50' && patient.age >= 36 && patient.age <= 50) ||
      (ageFilter === '51-65' && patient.age >= 51 && patient.age <= 65) ||
      (ageFilter === '65+' && patient.age > 65)
    );

    const matchesGender = genderFilter === 'All' || patient.gender === genderFilter;
    const matchesStatus = statusFilter === 'All' || patient.status === statusFilter;

    return matchesSearch && matchesAge && matchesGender && matchesStatus;
  });

  const totalPages = Math.ceil(filteredPatients.length / recordsPerPage);
  const startIndex = (currentPage - 1) * recordsPerPage;
  const paginatedPatients = filteredPatients.slice(startIndex, startIndex + recordsPerPage);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'success';
      case 'Inactive': return 'warning';
      case 'Blocked': return 'error';
      default: return 'default';
    }
  };

  const handleMenuOpen = (event, patient) => {
    setAnchorEl(event.currentTarget);
    setSelectedPatient(patient);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedPatient(null);
  };

  const handleAction = (action, patient) => {
    switch (action) {
      case 'view':
        navigate(`/patients/${patient.id}`);
        break;
      case 'edit':
        navigate(`/patients/${patient.id}/edit`);
        break;
      case 'qr':
        navigate(`/patients/${patient.id}?section=qr`);
        break;
      case 'print':
        window.open(`/patients/${patient.id}?print=true`, '_blank');
        break;
      case 'delete':
        // Show confirmation dialog in real app
        console.log('Delete patient:', patient);
        break;
      default:
        console.log('Unknown action:', action);
    }
    handleMenuClose();
  };

  const handleNewPatient = () => {
    navigate('/patients/new');
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <PersonIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              PATIENT LIST
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleNewPatient}
            sx={{ minWidth: 150 }}
          >
            NEW PATIENT
          </Button>
        </Box>

        {/* Filters and Search */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Search Patients"
                  placeholder="Search by name, UHID, mobile, or email"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Age Group</InputLabel>
                  <Select
                    value={ageFilter}
                    label="Age Group"
                    onChange={(e) => setAgeFilter(e.target.value)}
                  >
                    {ageGroups.map((age) => (
                      <MenuItem key={age} value={age}>{age}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Gender</InputLabel>
                  <Select
                    value={genderFilter}
                    label="Gender"
                    onChange={(e) => setGenderFilter(e.target.value)}
                  >
                    {genders.map((gender) => (
                      <MenuItem key={gender} value={gender}>{gender}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={statusFilter}
                    label="Status"
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    {statuses.map((status) => (
                      <MenuItem key={status} value={status}>{status}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Records</InputLabel>
                  <Select
                    value={recordsPerPage}
                    label="Records"
                    onChange={(e) => setRecordsPerPage(e.target.value)}
                  >
                    <MenuItem value={10}>10</MenuItem>
                    <MenuItem value={25}>25</MenuItem>
                    <MenuItem value={50}>50</MenuItem>
                    <MenuItem value={100}>100</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Patient Statistics */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Total Patients
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  {mockPatients.length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Active Patients
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                  {mockPatients.filter(p => p.status === 'Active').length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  New This Month
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'info.main' }}>
                  15
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Outstanding Amount
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                  ₹{mockPatients.reduce((sum, p) => sum + p.outstandingAmount, 0).toLocaleString()}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Patients Table */}
        <Card>
          <CardContent sx={{ p: 0 }}>
            <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
              <Typography variant="h6">
                SHOWING {startIndex + 1} TO {Math.min(startIndex + recordsPerPage, filteredPatients.length)} OF {filteredPatients.length} PATIENTS
              </Typography>
            </Box>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'grey.50' }}>
                    <TableCell sx={{ fontWeight: 'bold' }}>PATIENT</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>UHID</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>AGE/GENDER</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>CONTACT</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>LAST VISIT</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>VISITS</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>OUTSTANDING</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>STATUS</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} align="center">ACTIONS</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedPatients.map((patient) => (
                    <TableRow
                      key={patient.id}
                      hover
                      sx={{
                        '&:hover': {
                          backgroundColor: 'action.hover',
                          cursor: 'pointer'
                        }
                      }}
                    >
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            {patient.name.charAt(0)}
                          </Avatar>
                          <Box>
                            <Typography sx={{ fontWeight: 'bold' }}>
                              {patient.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {patient.bloodGroup} • Reg: {patient.registrationDate}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                          {patient.uhid}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography>{patient.age} years</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {patient.gender}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <PhoneIcon sx={{ fontSize: 16 }} />
                          <Typography variant="body2">{patient.mobile}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <EmailIcon sx={{ fontSize: 16 }} />
                          <Typography variant="caption" color="text.secondary">
                            {patient.email}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{patient.lastVisit}</TableCell>
                      <TableCell>
                        <Typography sx={{ fontWeight: 'bold' }}>
                          {patient.totalVisits}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {patient.outstandingAmount > 0 ? (
                          <Typography sx={{ fontWeight: 'bold', color: 'error.main' }}>
                            ₹{patient.outstandingAmount}
                          </Typography>
                        ) : (
                          <Typography sx={{ color: 'success.main' }}>
                            Nil
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={patient.status}
                          color={getStatusColor(patient.status)}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          onClick={(e) => handleMenuOpen(e, patient)}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {paginatedPatients.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                        <Typography color="text.secondary">
                          No patients found matching your criteria.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination */}
            {totalPages > 1 && (
              <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
                <Pagination
                  count={totalPages}
                  page={currentPage}
                  onChange={(event, page) => setCurrentPage(page)}
                  color="primary"
                  showFirstButton
                  showLastButton
                />
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Action Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={() => handleAction('view', selectedPatient)}>
            <ListItemIcon>
              <ViewIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>View Details</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => handleAction('edit', selectedPatient)}>
            <ListItemIcon>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Edit Patient</ListItemText>
          </MenuItem>
          <FeatureFlag flag="QR_HEALTH_RECORDS_GENERATION">
            <MenuItem onClick={() => handleAction('qr', selectedPatient)}>
              <ListItemIcon>
                <QrCodeIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Generate QR Code</ListItemText>
            </MenuItem>
          </FeatureFlag>
          <MenuItem onClick={() => handleAction('print', selectedPatient)}>
            <ListItemIcon>
              <PrintIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Print Details</ListItemText>
          </MenuItem>
          <MenuItem
            onClick={() => handleAction('delete', selectedPatient)}
            sx={{ color: 'error.main' }}
          >
            <ListItemIcon>
              <DeleteIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText>Delete Patient</ListItemText>
          </MenuItem>
        </Menu>

        {/* Patient Details Dialog */}
        <Dialog
          open={viewPatientDialog}
          onClose={() => setViewPatientDialog(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Patient Details</DialogTitle>
          <DialogContent>
            {selectedPatient && (
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="h6">{selectedPatient.name}</Typography>
                  <Typography color="text.secondary">UHID: {selectedPatient.uhid}</Typography>
                  <Typography>Age: {selectedPatient.age} years ({selectedPatient.gender})</Typography>
                  <Typography>Blood Group: {selectedPatient.bloodGroup}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography>Mobile: {selectedPatient.mobile}</Typography>
                  <Typography>Email: {selectedPatient.email}</Typography>
                  <Typography>Emergency: {selectedPatient.emergencyContact}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography>Address: {selectedPatient.address}</Typography>
                  <Typography>Total Visits: {selectedPatient.totalVisits}</Typography>
                  <Typography>Registration: {selectedPatient.registrationDate}</Typography>
                  <Typography>Last Visit: {selectedPatient.lastVisit}</Typography>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setViewPatientDialog(false)}>Close</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default PatientListPage;