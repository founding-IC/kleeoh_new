import React, { useState } from 'react';
import { MainLayout } from '../../components/layout';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  TextField,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Autocomplete,
  Alert
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
  LocalHospital as DentalIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';

const DentalProceduresPage = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProcedure, setSelectedProcedure] = useState(null);
  const [procedures] = useState([
    {
      id: 1,
      patient: 'John Doe',
      uhid: 'UHID12345',
      procedure: 'Root Canal Treatment',
      tooth: '36 (Lower Left First Molar)',
      dentist: 'Dr. Smith',
      date: '2024-01-15',
      status: 'Completed',
      cost: 5000,
      category: 'Endodontics'
    },
    {
      id: 2,
      patient: 'Jane Smith',
      uhid: 'UHID12346',
      procedure: 'Dental Implant',
      tooth: '21 (Upper Left Central Incisor)',
      dentist: 'Dr. Johnson',
      date: '2024-01-16',
      status: 'In Progress',
      cost: 25000,
      category: 'Oral Surgery'
    },
    {
      id: 3,
      patient: 'Mike Wilson',
      uhid: 'UHID12347',
      procedure: 'Teeth Cleaning',
      tooth: 'Full Mouth',
      dentist: 'Dr. Brown',
      date: '2024-01-17',
      status: 'Scheduled',
      cost: 1500,
      category: 'Preventive'
    }
  ]);

  const [procedureTypes] = useState([
    'Root Canal Treatment',
    'Dental Filling',
    'Tooth Extraction',
    'Dental Implant',
    'Crown & Bridge',
    'Teeth Cleaning',
    'Teeth Whitening',
    'Orthodontic Treatment',
    'Gum Treatment',
    'Oral Surgery'
  ]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'success';
      case 'In Progress': return 'warning';
      case 'Scheduled': return 'info';
      case 'Cancelled': return 'error';
      default: return 'default';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Endodontics': return 'primary';
      case 'Oral Surgery': return 'error';
      case 'Preventive': return 'success';
      case 'Orthodontics': return 'secondary';
      default: return 'default';
    }
  };

  const filteredProcedures = procedures.filter(procedure =>
    procedure.patient.toLowerCase().includes(searchTerm.toLowerCase()) ||
    procedure.uhid.toLowerCase().includes(searchTerm.toLowerCase()) ||
    procedure.procedure.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const ProcedureDialog = () => (
    <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
      <DialogTitle>
        {selectedProcedure ? 'Edit Procedure' : 'New Dental Procedure'}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Patient Name"
              defaultValue={selectedProcedure?.patient || ''}
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="UHID"
              defaultValue={selectedProcedure?.uhid || ''}
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Autocomplete
              options={procedureTypes}
              defaultValue={selectedProcedure?.procedure || ''}
              renderInput={(params) => (
                <TextField {...params} label="Procedure Type" />
              )}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Tooth Number/Area"
              defaultValue={selectedProcedure?.tooth || ''}
              placeholder="e.g., 21, 36, Full Mouth"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Assigned Dentist</InputLabel>
              <Select defaultValue={selectedProcedure?.dentist || ''}>
                <MenuItem value="Dr. Smith">Dr. Smith</MenuItem>
                <MenuItem value="Dr. Johnson">Dr. Johnson</MenuItem>
                <MenuItem value="Dr. Brown">Dr. Brown</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              type="date"
              label="Procedure Date"
              defaultValue={selectedProcedure?.date || ''}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select defaultValue={selectedProcedure?.status || 'Scheduled'}>
                <MenuItem value="Scheduled">Scheduled</MenuItem>
                <MenuItem value="In Progress">In Progress</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Cost (₹)"
              type="number"
              defaultValue={selectedProcedure?.cost || ''}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Procedure Notes"
              placeholder="Additional notes about the procedure..."
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
        <Button variant="contained" onClick={() => setOpenDialog(false)}>
          {selectedProcedure ? 'Update' : 'Create'} Procedure
        </Button>
      </DialogActions>
    </Dialog>
  );

  return (
    <MainLayout>
    <Box sx={{ flexGrow: 1, p: 3 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Dental Procedures
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Manage dental treatments and procedures
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setSelectedProcedure(null);
            setOpenDialog(true);
          }}
        >
          New Procedure
        </Button>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Procedures
              </Typography>
              <Typography variant="h4" color="primary">
                {procedures.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                In Progress
              </Typography>
              <Typography variant="h4" color="warning.main">
                {procedures.filter(p => p.status === 'In Progress').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Completed Today
              </Typography>
              <Typography variant="h4" color="success.main">
                {procedures.filter(p => p.status === 'Completed' && p.date === '2024-01-15').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Revenue Today
              </Typography>
              <Typography variant="h4" color="secondary.main">
                ₹{procedures.filter(p => p.status === 'Completed' && p.date === '2024-01-15')
                  .reduce((sum, p) => sum + p.cost, 0).toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Search and Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search by patient, UHID, or procedure..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />
                }}
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select defaultValue="">
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="Scheduled">Scheduled</MenuItem>
                  <MenuItem value="In Progress">In Progress</MenuItem>
                  <MenuItem value="Completed">Completed</MenuItem>
                  <MenuItem value="Cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select defaultValue="">
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="Endodontics">Endodontics</MenuItem>
                  <MenuItem value="Oral Surgery">Oral Surgery</MenuItem>
                  <MenuItem value="Preventive">Preventive</MenuItem>
                  <MenuItem value="Orthodontics">Orthodontics</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                type="date"
                label="Date"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <Button variant="outlined" fullWidth>
                Clear Filters
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Procedures Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Procedure List
          </Typography>

          {filteredProcedures.length === 0 ? (
            <Alert severity="info">
              No procedures found matching your search criteria.
            </Alert>
          ) : (
            <TableContainer component={Paper} elevation={0}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'grey.50' }}>
                    <TableCell><strong>Patient</strong></TableCell>
                    <TableCell><strong>UHID</strong></TableCell>
                    <TableCell><strong>Procedure</strong></TableCell>
                    <TableCell><strong>Tooth/Area</strong></TableCell>
                    <TableCell><strong>Dentist</strong></TableCell>
                    <TableCell><strong>Date</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell><strong>Cost</strong></TableCell>
                    <TableCell><strong>Actions</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredProcedures.map((procedure) => (
                    <TableRow key={procedure.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {procedure.patient}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="primary">
                          {procedure.uhid}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {procedure.procedure}
                          </Typography>
                          <Chip
                            label={procedure.category}
                            size="small"
                            color={getCategoryColor(procedure.category)}
                            variant="outlined"
                          />
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {procedure.tooth}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {procedure.dentist}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {new Date(procedure.date).toLocaleDateString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={procedure.status}
                          size="small"
                          color={getStatusColor(procedure.status)}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium" color="primary">
                          ₹{procedure.cost.toLocaleString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <IconButton size="small" color="primary">
                            <ViewIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="secondary"
                            onClick={() => {
                              setSelectedProcedure(procedure);
                              setOpenDialog(true);
                            }}
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton size="small" color="error">
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      <ProcedureDialog />
    </Box>    </MainLayout>

  );
};

export default DentalProceduresPage;