import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Chip,
  Avatar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  Alert,
  Tooltip,
  InputAdornment
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  MedicalServices as MedicalIcon,
  Compare as CompareIcon,
  QrCode as QrCodeIcon,
  CameraAlt as PhotoIcon,
  FileDownload as ExportIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { selectFeatureFlags } from '../../store/slices/authSlice';

// Sample patient data - in real app, this would come from API
const samplePatients = [
  {
    id: 1,
    uhid: '00001',
    patientName: 'TEJAL CHAUDHARI',
    title: 'Mrs.',
    firstName: 'TEJAL',
    lastName: 'CHAUDHARI',
    dor: '2023-05-05',
    dob: '1990-03-15',
    mobile: '7874342161',
    gender: 'Female',
    age: 34,
    city: 'VADODARA',
    bloodGroup: 'O+',
    photoUrl: null,
    hasQrCode: true,
    lastVisit: '2024-09-20',
    totalVisits: 5,
    status: 'Active'
  },
  {
    id: 2,
    uhid: '00002',
    patientName: 'MEBAL PARMAR',
    title: 'Mr.',
    firstName: 'MEBAL',
    lastName: 'PARMAR',
    dor: '2023-05-05',
    dob: '1985-08-22',
    mobile: '8460373506',
    gender: 'Male',
    age: 39,
    city: 'AHMEDABAD',
    bloodGroup: 'A+',
    photoUrl: null,
    hasQrCode: false,
    lastVisit: '2024-09-15',
    totalVisits: 3,
    status: 'Active'
  },
  {
    id: 3,
    uhid: '00003',
    patientName: 'SHYAM GOR',
    title: 'Mr.',
    firstName: 'SHYAM',
    lastName: 'GOR',
    dor: '2023-05-05',
    dob: '1975-12-10',
    mobile: '7874342461',
    gender: 'Male',
    age: 48,
    city: 'SURAT',
    bloodGroup: 'B+',
    photoUrl: null,
    hasQrCode: true,
    lastVisit: '2024-08-30',
    totalVisits: 8,
    status: 'Active'
  },
  {
    id: 4,
    uhid: '00007',
    patientName: 'KRISH HEMANTBHAI SHAH',
    title: 'Mr.',
    firstName: 'KRISH',
    lastName: 'SHAH',
    dor: '2023-05-07',
    dob: '2004-04-25',
    mobile: '9023126548',
    gender: 'Male',
    age: 20,
    city: 'VADODARA',
    bloodGroup: 'AB+',
    photoUrl: null,
    hasQrCode: false,
    lastVisit: '2024-09-25',
    totalVisits: 2,
    status: 'Active'
  }
];

const PatientList = ({
  onPatientSelect,
  onNewPatient,
  onEditPatient,
  onViewRecords,
  onAddToComparison,
  comparePatients = []
}) => {
  const featureFlags = useSelector(selectFeatureFlags);
  const [patients, setPatients] = useState(samplePatients);
  const [filteredPatients, setFilteredPatients] = useState(samplePatients);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState('uhid');
  const [filterBy, setFilterBy] = useState('all');
  const [selectedPatients, setSelectedPatients] = useState(new Set());
  const [loading, setLoading] = useState(false);

  // Feature flag checks
  const hasPhotoUpload = featureFlags['PATIENT_PHOTO_UPLOAD'];
  const hasQRGeneration = featureFlags['QR_HEALTH_RECORDS_GENERATION'];
  const hasAdvancedStats = featureFlags['PATIENT_ADVANCED_STATS'];
  const hasDataExport = featureFlags['DATA_EXPORT_FEATURES'];

  useEffect(() => {
    filterAndSortPatients();
  }, [searchTerm, sortBy, filterBy, patients]);

  const filterAndSortPatients = () => {
    let filtered = [...patients];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(patient =>
        patient.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.uhid.includes(searchTerm) ||
        patient.mobile.includes(searchTerm) ||
        patient.city.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply category filter
    switch (filterBy) {
      case 'recent':
        filtered = filtered.filter(patient => {
          const lastVisit = new Date(patient.lastVisit);
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
          return lastVisit > thirtyDaysAgo;
        });
        break;
      case 'hasQR':
        filtered = filtered.filter(patient => patient.hasQrCode);
        break;
      case 'noQR':
        filtered = filtered.filter(patient => !patient.hasQrCode);
        break;
      case 'withPhoto':
        filtered = filtered.filter(patient => patient.photoUrl);
        break;
      case 'noPhoto':
        filtered = filtered.filter(patient => !patient.photoUrl);
        break;
      default:
        break;
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.patientName.localeCompare(b.patientName);
        case 'dor':
          return new Date(b.dor) - new Date(a.dor);
        case 'lastVisit':
          return new Date(b.lastVisit) - new Date(a.lastVisit);
        case 'age':
          return b.age - a.age;
        case 'uhid':
        default:
          return a.uhid.localeCompare(b.uhid);
      }
    });

    setFilteredPatients(filtered);
    setPage(0);
  };

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
  };

  const handlePatientSelect = (patient) => {
    const newSelected = new Set(selectedPatients);
    if (newSelected.has(patient.id)) {
      newSelected.delete(patient.id);
    } else {
      newSelected.add(patient.id);
    }
    setSelectedPatients(newSelected);
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      const currentPagePatients = filteredPatients
        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
        .map(p => p.id);
      setSelectedPatients(new Set(currentPagePatients));
    } else {
      setSelectedPatients(new Set());
    }
  };

  const handleExportData = () => {
    const selectedPatientsData = patients.filter(p => selectedPatients.has(p.id));
    const dataToExport = selectedPatientsData.length > 0 ? selectedPatientsData : filteredPatients;

    // Convert to CSV format
    const headers = ['UHID', 'Name', 'Gender', 'Age', 'Mobile', 'City', 'Last Visit', 'Total Visits'];
    const csvContent = [
      headers.join(','),
      ...dataToExport.map(patient => [
        patient.uhid,
        patient.patientName,
        patient.gender,
        patient.age,
        patient.mobile,
        patient.city,
        patient.lastVisit,
        patient.totalVisits
      ].join(','))
    ].join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `patients_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const refreshData = async () => {
    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setLoading(false);
  };

  const paginatedPatients = filteredPatients.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const isSelected = (patientId) => selectedPatients.has(patientId);
  const isInComparison = (patientId) => comparePatients.some(p => p.id === patientId);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Patient Management
      </Typography>

      {/* Header Actions */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={onNewPatient}
        >
          New Patient
        </Button>

        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={refreshData}
          disabled={loading}
        >
          Refresh
        </Button>

        {hasDataExport && (
          <Button
            variant="outlined"
            startIcon={<ExportIcon />}
            onClick={handleExportData}
            disabled={filteredPatients.length === 0}
          >
            Export ({selectedPatients.size > 0 ? selectedPatients.size : filteredPatients.length})
          </Button>
        )}

        {comparePatients.length > 0 && (
          <Chip
            label={`Comparison: ${comparePatients.length} patients`}
            color="primary"
            variant="outlined"
          />
        )}
      </Box>

      {/* Search and Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <TextField
              placeholder="Search by name, UHID, mobile, or city..."
              value={searchTerm}
              onChange={handleSearch}
              sx={{ minWidth: 300, flexGrow: 1 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                )
              }}
            />

            <FormControl sx={{ minWidth: 150 }}>
              <InputLabel>Sort By</InputLabel>
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                label="Sort By"
              >
                <MenuItem value="uhid">UHID</MenuItem>
                <MenuItem value="name">Name</MenuItem>
                <MenuItem value="dor">Registration Date</MenuItem>
                <MenuItem value="lastVisit">Last Visit</MenuItem>
                <MenuItem value="age">Age</MenuItem>
              </Select>
            </FormControl>

            <FormControl sx={{ minWidth: 150 }}>
              <InputLabel>Filter</InputLabel>
              <Select
                value={filterBy}
                onChange={(e) => setFilterBy(e.target.value)}
                label="Filter"
              >
                <MenuItem value="all">All Patients</MenuItem>
                <MenuItem value="recent">Recent Visits</MenuItem>
                {hasQRGeneration && (
                  <>
                    <MenuItem value="hasQR">With QR Code</MenuItem>
                    <MenuItem value="noQR">No QR Code</MenuItem>
                  </>
                )}
                {hasPhotoUpload && (
                  <>
                    <MenuItem value="withPhoto">With Photo</MenuItem>
                    <MenuItem value="noPhoto">No Photo</MenuItem>
                  </>
                )}
              </Select>
            </FormControl>
          </Box>

          {selectedPatients.size > 0 && (
            <Alert severity="info" sx={{ mt: 2 }}>
              {selectedPatients.size} patient(s) selected
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Patients Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    indeterminate={selectedPatients.size > 0 && selectedPatients.size < paginatedPatients.length}
                    checked={paginatedPatients.length > 0 && selectedPatients.size === paginatedPatients.length}
                    onChange={handleSelectAll}
                  />
                </TableCell>
                {hasPhotoUpload && <TableCell>Photo</TableCell>}
                <TableCell>UHID</TableCell>
                <TableCell>Patient Name</TableCell>
                <TableCell>Gender</TableCell>
                <TableCell>Age</TableCell>
                <TableCell>Mobile</TableCell>
                <TableCell>City</TableCell>
                <TableCell>Last Visit</TableCell>
                <TableCell>Total Visits</TableCell>
                {hasQRGeneration && <TableCell>QR Code</TableCell>}
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedPatients.map((patient) => (
                <TableRow
                  key={patient.id}
                  hover
                  selected={isSelected(patient.id)}
                  sx={{
                    backgroundColor: isInComparison(patient.id) ? 'action.selected' : 'inherit'
                  }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={isSelected(patient.id)}
                      onChange={() => handlePatientSelect(patient)}
                    />
                  </TableCell>

                  {hasPhotoUpload && (
                    <TableCell>
                      <Avatar
                        src={patient.photoUrl}
                        alt={patient.patientName}
                        sx={{ width: 40, height: 40 }}
                      >
                        {patient.patientName.charAt(0)}
                      </Avatar>
                    </TableCell>
                  )}

                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      {patient.uhid}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Box>
                      <Typography variant="body2" fontWeight="medium">
                        {patient.patientName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        DOB: {new Date(patient.dob).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </TableCell>

                  <TableCell>{patient.gender}</TableCell>
                  <TableCell>{patient.age} Y</TableCell>
                  <TableCell>{patient.mobile}</TableCell>
                  <TableCell>{patient.city}</TableCell>

                  <TableCell>
                    <Typography variant="body2">
                      {new Date(patient.lastVisit).toLocaleDateString()}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={patient.totalVisits}
                      size="small"
                      color={patient.totalVisits > 5 ? 'primary' : 'default'}
                    />
                  </TableCell>

                  {hasQRGeneration && (
                    <TableCell>
                      {patient.hasQrCode ? (
                        <Chip label="✓" color="success" size="small" />
                      ) : (
                        <Chip label="✗" color="default" size="small" />
                      )}
                    </TableCell>
                  )}

                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Tooltip title="View Profile">
                        <IconButton
                          size="small"
                          onClick={() => onPatientSelect(patient)}
                        >
                          <ViewIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Edit Patient">
                        <IconButton
                          size="small"
                          onClick={() => onEditPatient(patient)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Medical Records">
                        <IconButton
                          size="small"
                          onClick={() => onViewRecords(patient)}
                        >
                          <MedicalIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      {hasAdvancedStats && (
                        <Tooltip title="Add to Comparison">
                          <IconButton
                            size="small"
                            onClick={() => onAddToComparison(patient)}
                            disabled={isInComparison(patient.id)}
                            color={isInComparison(patient.id) ? 'primary' : 'default'}
                          >
                            <CompareIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50, 100]}
          component="div"
          count={filteredPatients.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(event, newPage) => setPage(newPage)}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(parseInt(event.target.value, 10));
            setPage(0);
          }}
          labelDisplayedRows={({ from, to, count }) =>
            `Showing ${from}-${to} of ${count} patients`
          }
        />
      </Card>
    </Box>
  );
};

export default PatientList;