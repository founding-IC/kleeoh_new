/**
 * IPD Room Transfer Management Page
 * Enterprise-grade room, department, and ward transfer system for IPD patients
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Stepper,
  Step,
  StepLabel,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  FormControl,
  InputLabel,
  Select,
  Alert,
  Badge,
  Tooltip,
  Tab,
  Tabs,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemSecondaryAction
} from '@mui/material';
import {
  SwapHoriz as TransferIcon,
  Search as SearchIcon,
  Print as PrintIcon,
  Download as DownloadIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  ExpandMore as ExpandMoreIcon,
  Hotel as RoomIcon,
  LocalHospital as DepartmentIcon,
  Person as PatientIcon,
  AccessTime as TimeIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Assignment as RequestIcon,
  Done as CompleteIcon,
  Schedule as PendingIcon
} from '@mui/icons-material';
// import { DatePicker } from '@mui/x-date-pickers/DatePicker';
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
// import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { MainLayout } from '../../components/layout';

const RoomTransferPage = () => {
  // State Management
  const [activeTab, setActiveTab] = useState(0);
  const [transfers, setTransfers] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [currentPatients, setCurrentPatients] = useState([]);
  const [openTransferDialog, setOpenTransferDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState(null);
  const [transferStep, setTransferStep] = useState(0);
  const [filters, setFilters] = useState({
    uhid: '',
    patientName: '',
    dateFrom: null,
    dateTo: null,
    transferType: '',
    status: '',
    fromDepartment: '',
    toDepartment: ''
  });

  // Transfer Form State
  const [transferForm, setTransferForm] = useState({
    patientInfo: null,
    transferType: 'room', // room, department, ward
    fromLocation: {
      department: '',
      ward: '',
      room: '',
      bed: ''
    },
    toLocation: {
      department: '',
      ward: '',
      room: '',
      bed: ''
    },
    transferReason: '',
    medicalReason: '',
    requestedBy: '',
    approvedBy: '',
    scheduledDateTime: null,
    priority: 'routine',
    patientCondition: 'stable',
    equipmentRequired: [],
    specialInstructions: '',
    estimatedDuration: 30
  });

  const transferSteps = ['Select Patient', 'Choose Destination', 'Transfer Details', 'Confirmation'];

  // Mock Data
  useEffect(() => {
    loadMockData();
  }, []);

  const loadMockData = () => {
    // Mock transfers data
    const mockTransfers = [
      {
        id: 'TRF001',
        transferNumber: 'IPD/TRF/2024/001',
        patientInfo: {
          uhid: 'PAT001',
          name: 'Rajesh Kumar',
          age: 45,
          gender: 'Male',
          admissionDate: '2024-01-15',
          currentDiagnosis: 'Post-operative monitoring'
        },
        fromLocation: {
          department: 'Surgery',
          ward: 'Post-Op Ward',
          room: 'PO-101',
          bed: 'A'
        },
        toLocation: {
          department: 'General Medicine',
          ward: 'General Ward',
          room: 'GW-205',
          bed: 'B'
        },
        transferType: 'department',
        transferReason: 'Post-operative recovery complete',
        medicalReason: 'Patient stable, ready for general care',
        requestedBy: 'Dr. Smith',
        approvedBy: 'Dr. Patel',
        priority: 'routine',
        status: 'completed',
        requestedAt: '2024-01-18 09:00:00',
        approvedAt: '2024-01-18 09:30:00',
        transferredAt: '2024-01-18 11:00:00',
        estimatedDuration: 45,
        actualDuration: 40
      },
      {
        id: 'TRF002',
        transferNumber: 'IPD/TRF/2024/002',
        patientInfo: {
          uhid: 'PAT002',
          name: 'Priya Sharma',
          age: 32,
          gender: 'Female',
          admissionDate: '2024-01-14',
          currentDiagnosis: 'Cardiac monitoring'
        },
        fromLocation: {
          department: 'Cardiology',
          ward: 'CCU',
          room: 'CCU-102',
          bed: 'A'
        },
        toLocation: {
          department: 'Cardiology',
          ward: 'Cardiac Ward',
          room: 'CW-301',
          bed: 'B'
        },
        transferType: 'room',
        transferReason: 'Step-down from ICU',
        medicalReason: 'Vitals stable, no longer requires intensive monitoring',
        requestedBy: 'Dr. Verma',
        approvedBy: 'Dr. Khan',
        priority: 'high',
        status: 'pending',
        requestedAt: '2024-01-18 14:00:00',
        scheduledDateTime: '2024-01-18 16:00:00',
        estimatedDuration: 30
      }
    ];

    // Mock available rooms
    const mockRooms = [
      {
        department: 'General Medicine',
        ward: 'General Ward',
        rooms: [
          { roomNumber: 'GW-201', beds: ['A', 'B'], occupancy: 1, capacity: 2, roomType: 'Semi-Private' },
          { roomNumber: 'GW-202', beds: ['A'], occupancy: 0, capacity: 1, roomType: 'Private' },
          { roomNumber: 'GW-203', beds: ['A', 'B', 'C', 'D'], occupancy: 2, capacity: 4, roomType: 'General' }
        ]
      },
      {
        department: 'Cardiology',
        ward: 'Cardiac Ward',
        rooms: [
          { roomNumber: 'CW-301', beds: ['A', 'B'], occupancy: 1, capacity: 2, roomType: 'Semi-Private' },
          { roomNumber: 'CW-302', beds: ['A'], occupancy: 0, capacity: 1, roomType: 'Private' }
        ]
      },
      {
        department: 'Pediatrics',
        ward: 'Pediatric Ward',
        rooms: [
          { roomNumber: 'PW-401', beds: ['A', 'B'], occupancy: 0, capacity: 2, roomType: 'Pediatric' }
        ]
      }
    ];

    // Mock departments
    const mockDepartments = [
      { id: 'GEN', name: 'General Medicine', head: 'Dr. Sharma', totalBeds: 50, availableBeds: 15 },
      { id: 'CAR', name: 'Cardiology', head: 'Dr. Khan', totalBeds: 30, availableBeds: 8 },
      { id: 'SUR', name: 'Surgery', head: 'Dr. Smith', totalBeds: 40, availableBeds: 12 },
      { id: 'PED', name: 'Pediatrics', head: 'Dr. Patel', totalBeds: 25, availableBeds: 10 },
      { id: 'ICU', name: 'ICU', head: 'Dr. Verma', totalBeds: 20, availableBeds: 3 }
    ];

    // Mock current patients (for transfer requests)
    const mockPatients = [
      {
        uhid: 'PAT003',
        name: 'Amit Patel',
        age: 58,
        gender: 'Male',
        currentLocation: {
          department: 'Surgery',
          ward: 'Post-Op Ward',
          room: 'PO-103',
          bed: 'A'
        },
        admissionDate: '2024-01-17',
        diagnosis: 'Appendectomy recovery',
        attendingDoctor: 'Dr. Smith',
        condition: 'stable'
      }
    ];

    setTransfers(mockTransfers);
    setAvailableRooms(mockRooms);
    setDepartments(mockDepartments);
    setCurrentPatients(mockPatients);
  };

  // Tab Content Components
  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  // Create Transfer Tab
  const CreateTransferTab = () => (
    <Box>
      <Paper sx={{ mb: 3 }}>
        <Stepper activeStep={transferStep} sx={{ p: 3 }}>
          {transferSteps.map((label, index) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      {/* Step Content */}
      {transferStep === 0 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <SearchIcon sx={{ mr: 1, color: 'primary.main' }} />
            Select Patient for Transfer
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Search by UHID or Name"
                variant="outlined"
                InputProps={{
                  endAdornment: (
                    <IconButton>
                      <SearchIcon />
                    </IconButton>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Department</InputLabel>
                <Select label="Department">
                  <MenuItem value="">All Departments</MenuItem>
                  {departments.map(dept => (
                    <MenuItem key={dept.id} value={dept.id}>{dept.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Room Number"
                variant="outlined"
              />
            </Grid>
          </Grid>

          {/* Current Patients List */}
          <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>Current IPD Patients</Typography>
          {currentPatients.map((patient) => (
            <Card key={patient.uhid} sx={{ mb: 2, border: '1px solid #e0e0e0', cursor: 'pointer' }}>
              <CardContent>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} md={1}>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      <PatientIcon />
                    </Avatar>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Typography variant="h6" color="primary">{patient.name}</Typography>
                    <Typography variant="body2"><strong>UHID:</strong> {patient.uhid}</Typography>
                    <Typography variant="body2"><strong>Age/Gender:</strong> {patient.age}Y {patient.gender}</Typography>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Typography variant="body2"><strong>Current Location:</strong></Typography>
                    <Typography variant="body2">{patient.currentLocation.department}</Typography>
                    <Typography variant="body2">{patient.currentLocation.room} - Bed {patient.currentLocation.bed}</Typography>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Typography variant="body2"><strong>Admission:</strong> {patient.admissionDate}</Typography>
                    <Typography variant="body2"><strong>Doctor:</strong> {patient.attendingDoctor}</Typography>
                    <Typography variant="body2"><strong>Diagnosis:</strong> {patient.diagnosis}</Typography>
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <Chip
                      label={patient.condition}
                      color={patient.condition === 'stable' ? 'success' : patient.condition === 'critical' ? 'error' : 'warning'}
                      size="small"
                    />
                    <Box sx={{ mt: 1 }}>
                      <Button variant="outlined" size="small" onClick={() => setTransferStep(1)}>
                        Select
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))}
        </Paper>
      )}

      {transferStep === 1 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <RoomIcon sx={{ mr: 1, color: 'primary.main' }} />
            Choose Transfer Destination
          </Typography>

          {/* Current Location */}
          <Alert severity="info" sx={{ mb: 3 }}>
            <Typography variant="body2">
              <strong>Current Location:</strong> Surgery - Post-Op Ward - Room PO-103 - Bed A
            </Typography>
          </Alert>

          <FormControl sx={{ mb: 3, minWidth: 200 }}>
            <InputLabel>Transfer Type</InputLabel>
            <Select
              value={transferForm.transferType}
              onChange={(e) => setTransferForm({ ...transferForm, transferType: e.target.value })}
              label="Transfer Type"
            >
              <MenuItem value="room">Room Transfer</MenuItem>
              <MenuItem value="department">Department Transfer</MenuItem>
              <MenuItem value="ward">Ward Transfer</MenuItem>
            </Select>
          </FormControl>

          {/* Department Selection */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>To Department</InputLabel>
                <Select
                  value={transferForm.toLocation.department}
                  onChange={(e) => setTransferForm({
                    ...transferForm,
                    toLocation: { ...transferForm.toLocation, department: e.target.value }
                  })}
                  label="To Department"
                >
                  {departments.map(dept => (
                    <MenuItem key={dept.id} value={dept.name}>{dept.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="To Ward"
                value={transferForm.toLocation.ward}
                onChange={(e) => setTransferForm({
                  ...transferForm,
                  toLocation: { ...transferForm.toLocation, ward: e.target.value }
                })}
              />
            </Grid>
          </Grid>

          {/* Available Rooms */}
          <Typography variant="h6" sx={{ mb: 2 }}>Available Rooms</Typography>
          {availableRooms
            .filter(dept => !transferForm.toLocation.department || dept.department === transferForm.toLocation.department)
            .map((dept) => (
              <Accordion key={dept.department}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="subtitle1">
                    {dept.department} - {dept.ward}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid container spacing={2}>
                    {dept.rooms.map((room) => (
                      <Grid item xs={12} md={4} key={room.roomNumber}>
                        <Card
                          variant="outlined"
                          sx={{
                            cursor: 'pointer',
                            border: transferForm.toLocation.room === room.roomNumber ? '2px solid' : '1px solid #e0e0e0',
                            borderColor: transferForm.toLocation.room === room.roomNumber ? 'primary.main' : '#e0e0e0'
                          }}
                          onClick={() => setTransferForm({
                            ...transferForm,
                            toLocation: {
                              ...transferForm.toLocation,
                              room: room.roomNumber,
                              department: dept.department,
                              ward: dept.ward
                            }
                          })}
                        >
                          <CardContent>
                            <Typography variant="h6" color="primary">
                              {room.roomNumber}
                            </Typography>
                            <Typography variant="body2">
                              <strong>Type:</strong> {room.roomType}
                            </Typography>
                            <Typography variant="body2">
                              <strong>Occupancy:</strong> {room.occupancy}/{room.capacity}
                            </Typography>
                            <Box sx={{ mt: 1 }}>
                              {room.beds.map((bed) => (
                                <Chip
                                  key={bed}
                                  label={`Bed ${bed}`}
                                  size="small"
                                  color={room.occupancy < room.capacity ? 'success' : 'default'}
                                  sx={{ mr: 0.5, mb: 0.5 }}
                                />
                              ))}
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                </AccordionDetails>
              </Accordion>
            ))}

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button variant="outlined" onClick={() => setTransferStep(0)}>
              Back
            </Button>
            <Button variant="contained" onClick={() => setTransferStep(2)}>
              Next: Transfer Details
            </Button>
          </Box>
        </Paper>
      )}

      {transferStep === 2 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <EditIcon sx={{ mr: 1, color: 'primary.main' }} />
            Transfer Details
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Transfer Reason"
                multiline
                rows={3}
                value={transferForm.transferReason}
                onChange={(e) => setTransferForm({ ...transferForm, transferReason: e.target.value })}
                placeholder="Administrative or medical reason for transfer..."
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Medical Reason"
                multiline
                rows={3}
                value={transferForm.medicalReason}
                onChange={(e) => setTransferForm({ ...transferForm, medicalReason: e.target.value })}
                placeholder="Clinical justification for transfer..."
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Requested By"
                value={transferForm.requestedBy}
                onChange={(e) => setTransferForm({ ...transferForm, requestedBy: e.target.value })}
                placeholder="Doctor/Staff name"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Priority</InputLabel>
                <Select
                  value={transferForm.priority}
                  onChange={(e) => setTransferForm({ ...transferForm, priority: e.target.value })}
                  label="Priority"
                >
                  <MenuItem value="routine">Routine</MenuItem>
                  <MenuItem value="urgent">Urgent</MenuItem>
                  <MenuItem value="emergency">Emergency</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Patient Condition</InputLabel>
                <Select
                  value={transferForm.patientCondition}
                  onChange={(e) => setTransferForm({ ...transferForm, patientCondition: e.target.value })}
                  label="Patient Condition"
                >
                  <MenuItem value="stable">Stable</MenuItem>
                  <MenuItem value="critical">Critical</MenuItem>
                  <MenuItem value="unstable">Unstable</MenuItem>
                  <MenuItem value="improving">Improving</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Scheduled Date & Time"
                  value={transferForm.scheduledDateTime}
                  onChange={(date) => setTransferForm({ ...transferForm, scheduledDateTime: date })}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Estimated Duration (minutes)"
                type="number"
                value={transferForm.estimatedDuration}
                onChange={(e) => setTransferForm({ ...transferForm, estimatedDuration: parseInt(e.target.value) })}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Special Instructions"
                multiline
                rows={2}
                value={transferForm.specialInstructions}
                onChange={(e) => setTransferForm({ ...transferForm, specialInstructions: e.target.value })}
                placeholder="Any special care instructions or equipment requirements..."
              />
            </Grid>

            {/* Transfer Summary */}
            <Grid item xs={12}>
              <Card variant="outlined" sx={{ backgroundColor: 'primary.50' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Transfer Summary
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2">
                        <strong>From:</strong> Surgery - Post-Op Ward - Room PO-103 - Bed A
                      </Typography>
                      <Typography variant="body2">
                        <strong>To:</strong> {transferForm.toLocation.department} - {transferForm.toLocation.ward} - Room {transferForm.toLocation.room}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2">
                        <strong>Type:</strong> {transferForm.transferType}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Priority:</strong> {transferForm.priority}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Patient Condition:</strong> {transferForm.patientCondition}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button variant="outlined" onClick={() => setTransferStep(1)}>
              Back
            </Button>
            <Button variant="contained" onClick={() => setTransferStep(3)}>
              Next: Confirmation
            </Button>
          </Box>
        </Paper>
      )}

      {transferStep === 3 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <CheckCircle sx={{ mr: 1, color: 'success.main' }} />
            Confirm Transfer Request
          </Typography>

          <Alert severity="info" sx={{ mb: 3 }}>
            Please review all details before submitting the transfer request.
            {transferForm.priority === 'emergency' && ' Emergency transfers will be processed immediately.'}
          </Alert>

          {/* Final Summary */}
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Patient Details
                  </Typography>
                  <Typography variant="body2"><strong>Name:</strong> Amit Patel</Typography>
                  <Typography variant="body2"><strong>UHID:</strong> PAT003</Typography>
                  <Typography variant="body2"><strong>Age/Gender:</strong> 58Y Male</Typography>
                  <Typography variant="body2"><strong>Diagnosis:</strong> Appendectomy recovery</Typography>
                  <Typography variant="body2"><strong>Condition:</strong>
                    <Chip label={transferForm.patientCondition} color="success" size="small" sx={{ ml: 1 }} />
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Transfer Details
                  </Typography>
                  <Typography variant="body2"><strong>From:</strong> Surgery - PO-103 - Bed A</Typography>
                  <Typography variant="body2"><strong>To:</strong> {transferForm.toLocation.department} - {transferForm.toLocation.room}</Typography>
                  <Typography variant="body2"><strong>Type:</strong> {transferForm.transferType}</Typography>
                  <Typography variant="body2"><strong>Priority:</strong>
                    <Chip
                      label={transferForm.priority}
                      color={transferForm.priority === 'emergency' ? 'error' : transferForm.priority === 'urgent' ? 'warning' : 'default'}
                      size="small"
                      sx={{ ml: 1 }}
                    />
                  </Typography>
                  <Typography variant="body2"><strong>Requested By:</strong> {transferForm.requestedBy}</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button variant="outlined" onClick={() => setTransferStep(2)}>
              Back
            </Button>
            <Button variant="contained" color="success" onClick={handleCreateTransfer}>
              Submit Transfer Request
            </Button>
          </Box>
        </Paper>
      )}
    </Box>
  );

  // Transfer History Tab
  const TransferHistoryTab = () => (
    <Box>
      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              label="UHID"
              size="small"
              value={filters.uhid}
              onChange={(e) => setFilters({ ...filters, uhid: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              label="Patient Name"
              size="small"
              value={filters.patientName}
              onChange={(e) => setFilters({ ...filters, patientName: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Transfer Type</InputLabel>
              <Select
                value={filters.transferType}
                onChange={(e) => setFilters({ ...filters, transferType: e.target.value })}
                label="Transfer Type"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="room">Room</MenuItem>
                <MenuItem value="department">Department</MenuItem>
                <MenuItem value="ward">Ward</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                label="Status"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="approved">Approved</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>From Department</InputLabel>
              <Select
                value={filters.fromDepartment}
                onChange={(e) => setFilters({ ...filters, fromDepartment: e.target.value })}
                label="From Department"
              >
                <MenuItem value="">All</MenuItem>
                {departments.map(dept => (
                  <MenuItem key={dept.id} value={dept.name}>{dept.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <IconButton color="primary">
                <SearchIcon />
              </IconButton>
              <IconButton>
                <RefreshIcon />
              </IconButton>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Transfers Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: 'primary.50' }}>
              <TableCell><strong>Transfer No.</strong></TableCell>
              <TableCell><strong>Patient Details</strong></TableCell>
              <TableCell><strong>Transfer Details</strong></TableCell>
              <TableCell><strong>Priority</strong></TableCell>
              <TableCell><strong>Requested By</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Date/Time</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {transfers.map((transfer) => (
              <TableRow key={transfer.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight="bold" color="primary">
                    {transfer.transferNumber}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {transfer.id}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      {transfer.patientInfo.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      UHID: {transfer.patientInfo.uhid} | {transfer.patientInfo.age}Y {transfer.patientInfo.gender}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    <strong>From:</strong> {transfer.fromLocation.department} - {transfer.fromLocation.room}
                  </Typography>
                  <Typography variant="body2">
                    <strong>To:</strong> {transfer.toLocation.department} - {transfer.toLocation.room}
                  </Typography>
                  <Chip
                    label={transfer.transferType}
                    size="small"
                    variant="outlined"
                    sx={{ mt: 0.5 }}
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={transfer.priority}
                    color={transfer.priority === 'emergency' ? 'error' : transfer.priority === 'urgent' ? 'warning' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{transfer.requestedBy}</Typography>
                  {transfer.approvedBy && (
                    <Typography variant="caption" color="text.secondary">
                      Approved by: {transfer.approvedBy}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Chip
                    label={transfer.status}
                    color={getStatusColor(transfer.status)}
                    size="small"
                    icon={getStatusIcon(transfer.status)}
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {new Date(transfer.requestedAt).toLocaleDateString()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(transfer.requestedAt).toLocaleTimeString()}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Tooltip title="View Details">
                      <IconButton size="small" onClick={() => handleViewTransfer(transfer)}>
                        <ViewIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {transfer.status === 'pending' && (
                      <>
                        <Tooltip title="Approve">
                          <IconButton size="small" color="success">
                            <ApproveIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Cancel">
                          <IconButton size="small" color="error">
                            <RejectIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                    <Tooltip title="Print">
                      <IconButton size="small" color="primary">
                        <PrintIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  // View Transfer Dialog
  const ViewTransferDialog = () => (
    <Dialog open={openViewDialog} onClose={() => setOpenViewDialog(false)} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <ViewIcon sx={{ mr: 1, color: 'primary.main' }} />
            Transfer Details - {selectedTransfer?.transferNumber}
          </Box>
          <Box>
            <IconButton color="primary">
              <PrintIcon />
            </IconButton>
            <IconButton color="primary">
              <DownloadIcon />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        {selectedTransfer && (
          <Grid container spacing={3}>
            {/* Patient Information */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Patient Information
                  </Typography>
                  <Typography variant="body2"><strong>Name:</strong> {selectedTransfer.patientInfo.name}</Typography>
                  <Typography variant="body2"><strong>UHID:</strong> {selectedTransfer.patientInfo.uhid}</Typography>
                  <Typography variant="body2"><strong>Age/Gender:</strong> {selectedTransfer.patientInfo.age}Y {selectedTransfer.patientInfo.gender}</Typography>
                  <Typography variant="body2"><strong>Admission Date:</strong> {selectedTransfer.patientInfo.admissionDate}</Typography>
                  <Typography variant="body2"><strong>Diagnosis:</strong> {selectedTransfer.patientInfo.currentDiagnosis}</Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Transfer Information */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Transfer Information
                  </Typography>
                  <Typography variant="body2"><strong>Type:</strong> {selectedTransfer.transferType}</Typography>
                  <Typography variant="body2"><strong>Priority:</strong>
                    <Chip label={selectedTransfer.priority} color={selectedTransfer.priority === 'emergency' ? 'error' : 'default'} size="small" sx={{ ml: 1 }} />
                  </Typography>
                  <Typography variant="body2"><strong>Status:</strong>
                    <Chip label={selectedTransfer.status} color={getStatusColor(selectedTransfer.status)} size="small" sx={{ ml: 1 }} />
                  </Typography>
                  <Typography variant="body2"><strong>Requested By:</strong> {selectedTransfer.requestedBy}</Typography>
                  {selectedTransfer.approvedBy && (
                    <Typography variant="body2"><strong>Approved By:</strong> {selectedTransfer.approvedBy}</Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Location Details */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom color="primary">
                Transfer Locations
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ backgroundColor: 'error.50' }}>
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight="bold" color="error.main">
                        From Location
                      </Typography>
                      <Typography variant="body2"><strong>Department:</strong> {selectedTransfer.fromLocation.department}</Typography>
                      <Typography variant="body2"><strong>Ward:</strong> {selectedTransfer.fromLocation.ward}</Typography>
                      <Typography variant="body2"><strong>Room:</strong> {selectedTransfer.fromLocation.room}</Typography>
                      <Typography variant="body2"><strong>Bed:</strong> {selectedTransfer.fromLocation.bed}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ backgroundColor: 'success.50' }}>
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight="bold" color="success.main">
                        To Location
                      </Typography>
                      <Typography variant="body2"><strong>Department:</strong> {selectedTransfer.toLocation.department}</Typography>
                      <Typography variant="body2"><strong>Ward:</strong> {selectedTransfer.toLocation.ward}</Typography>
                      <Typography variant="body2"><strong>Room:</strong> {selectedTransfer.toLocation.room}</Typography>
                      <Typography variant="body2"><strong>Bed:</strong> {selectedTransfer.toLocation.bed}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Grid>

            {/* Transfer Reasons */}
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Transfer Reasons
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    <strong>Transfer Reason:</strong> {selectedTransfer.transferReason}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Medical Reason:</strong> {selectedTransfer.medicalReason}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Timeline */}
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary">
                    Transfer Timeline
                  </Typography>
                  <List>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'info.main' }}>
                          <RequestIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary="Transfer Requested"
                        secondary={`${new Date(selectedTransfer.requestedAt).toLocaleString()} by ${selectedTransfer.requestedBy}`}
                      />
                    </ListItem>
                    {selectedTransfer.approvedAt && (
                      <ListItem>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'success.main' }}>
                            <ApproveIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary="Transfer Approved"
                          secondary={`${new Date(selectedTransfer.approvedAt).toLocaleString()} by ${selectedTransfer.approvedBy}`}
                        />
                      </ListItem>
                    )}
                    {selectedTransfer.transferredAt && (
                      <ListItem>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            <CompleteIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary="Transfer Completed"
                          secondary={`${new Date(selectedTransfer.transferredAt).toLocaleString()}`}
                        />
                      </ListItem>
                    )}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpenViewDialog(false)}>Close</Button>
      </DialogActions>
    </Dialog>
  );

  // Helper Functions
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'pending': return 'warning';
      case 'approved': return 'info';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CompleteIcon fontSize="small" />;
      case 'pending': return <PendingIcon fontSize="small" />;
      case 'approved': return <ApproveIcon fontSize="small" />;
      case 'cancelled': return <RejectIcon fontSize="small" />;
      default: return null;
    }
  };

  const handleCreateTransfer = () => {
    // Create transfer logic
    setTransferStep(0);
  };

  const handleViewTransfer = (transfer) => {
    setSelectedTransfer(transfer);
    setOpenViewDialog(true);
  };

  return (
    <MainLayout>
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <TransferIcon sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
          Room Transfer Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage IPD patient transfers between rooms, departments, and wards with complete tracking
        </Typography>
      </Box>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(e, newValue) => setActiveTab(newValue)}
          variant="fullWidth"
          indicatorColor="primary"
        >
          <Tab label="Create Transfer" icon={<TransferIcon />} />
          <Tab label="Transfer History" icon={<TimeIcon />} />
        </Tabs>
      </Paper>

      {/* Tab Panels */}
      <TabPanel value={activeTab} index={0}>
        <CreateTransferTab />
      </TabPanel>
      <TabPanel value={activeTab} index={1}>
        <TransferHistoryTab />
      </TabPanel>

      {/* Dialogs */}
      <ViewTransferDialog />
    </Box>    </MainLayout>

  );
};

export default RoomTransferPage;