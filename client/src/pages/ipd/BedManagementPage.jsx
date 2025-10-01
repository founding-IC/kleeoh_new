/**
 * Hospital Bed Management Page for Kleeoh Enterprise Medical Platform
 * Enterprise-grade bed management with drag-drop capability and real-time updates
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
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
  Grid,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Paper,
  Tab,
  Tabs,
  Badge,
  Avatar,
  Tooltip,
  Switch,
  FormControlLabel,
  Divider,
  LinearProgress,
  Menu,
  MenuList,
  ClickAwayListener,
  Popper,
  Grow
} from '@mui/material';
import {
  Hotel as BedIcon,
  PersonAdd as PersonAddIcon,
  Person as PersonIcon,
  LocalHospital as HospitalIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  FilterList as FilterIcon,
  ViewModule as ViewModuleIcon,
  ViewList as ViewListIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  DragHandle as DragIcon,
  SwapHoriz as TransferIcon,
  Assessment as ReportsIcon,
  Room as RoomIcon,
  Build as CleaningIcon,
  Engineering as MaintenanceIcon,
  EventAvailable as AvailableIcon,
  EventBusy as OccupiedIcon,
  Schedule as ScheduledIcon
} from '@mui/icons-material';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';

import { MainLayout } from '../../components/layout';
import { FeatureFlag, SubscriptionGate } from '../../components/feature-controlled';
import { selectUser, selectOrganization, selectFeatureFlags } from '../../store/slices/authSlice';

const BedManagementPage = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const featureFlags = useSelector(selectFeatureFlags);

  // State Management
  const [currentTab, setCurrentTab] = useState(0);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [selectedWard, setSelectedWard] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [bedDialogOpen, setBedDialogOpen] = useState(false);
  const [patientDialogOpen, setPatientDialogOpen] = useState(false);
  const [selectedBed, setSelectedBed] = useState(null);

  // Bed Data Structure
  const [wards, setWards] = useState([
    {
      id: 'ward-1',
      name: 'General Ward',
      floor: 'Ground Floor',
      type: 'General',
      capacity: 20,
      occupied: 15,
      available: 5,
      beds: [
        'bed-1', 'bed-2', 'bed-3', 'bed-4', 'bed-5',
        'bed-6', 'bed-7', 'bed-8', 'bed-9', 'bed-10',
        'bed-11', 'bed-12', 'bed-13', 'bed-14', 'bed-15',
        'bed-16', 'bed-17', 'bed-18', 'bed-19', 'bed-20'
      ]
    },
    {
      id: 'ward-2',
      name: 'ICU',
      floor: 'First Floor',
      type: 'ICU',
      capacity: 10,
      occupied: 8,
      available: 2,
      beds: [
        'bed-21', 'bed-22', 'bed-23', 'bed-24', 'bed-25',
        'bed-26', 'bed-27', 'bed-28', 'bed-29', 'bed-30'
      ]
    },
    {
      id: 'ward-3',
      name: 'Private Rooms',
      floor: 'Second Floor',
      type: 'Private',
      capacity: 15,
      occupied: 10,
      available: 5,
      beds: [
        'bed-31', 'bed-32', 'bed-33', 'bed-34', 'bed-35',
        'bed-36', 'bed-37', 'bed-38', 'bed-39', 'bed-40',
        'bed-41', 'bed-42', 'bed-43', 'bed-44', 'bed-45'
      ]
    }
  ]);

  const [beds, setBeds] = useState({
    'bed-1': {
      id: 'bed-1',
      bedNumber: 'G-001',
      wardId: 'ward-1',
      status: 'Occupied',
      patient: {
        id: 'pat-1',
        name: 'Amit Rao',
        uhid: 'KLE18556',
        age: 45,
        gender: 'Male',
        admissionDate: '2025-09-25',
        diagnosis: 'Pneumonia',
        doctor: 'Dr. Arun Kumar'
      },
      type: 'General',
      equipment: ['Oxygen', 'Monitor'],
      lastCleaned: '2025-09-28 06:00:00',
      maintenance: null
    },
    'bed-2': {
      id: 'bed-2',
      bedNumber: 'G-002',
      wardId: 'ward-1',
      status: 'Available',
      patient: null,
      type: 'General',
      equipment: ['Monitor'],
      lastCleaned: '2025-09-28 07:00:00',
      maintenance: null
    },
    'bed-3': {
      id: 'bed-3',
      bedNumber: 'G-003',
      wardId: 'ward-1',
      status: 'Maintenance',
      patient: null,
      type: 'General',
      equipment: ['Oxygen', 'Monitor'],
      lastCleaned: '2025-09-27 14:00:00',
      maintenance: {
        type: 'Bed Frame Repair',
        startDate: '2025-09-28',
        expectedCompletion: '2025-09-29',
        technician: 'John Smith'
      }
    },
    'bed-4': {
      id: 'bed-4',
      bedNumber: 'G-004',
      wardId: 'ward-1',
      status: 'Cleaning',
      patient: null,
      type: 'General',
      equipment: ['Monitor'],
      lastCleaned: null,
      maintenance: null
    },
    'bed-5': {
      id: 'bed-5',
      bedNumber: 'G-005',
      wardId: 'ward-1',
      status: 'Reserved',
      patient: {
        id: 'pat-5',
        name: 'Priya Patel',
        uhid: 'KLE18560',
        age: 32,
        gender: 'Female',
        admissionDate: '2025-09-28',
        diagnosis: 'Scheduled Surgery',
        doctor: 'Dr. Meera Singh'
      },
      type: 'General',
      equipment: ['Oxygen', 'Monitor'],
      lastCleaned: '2025-09-28 05:00:00',
      maintenance: null
    },
    // ICU Beds
    'bed-21': {
      id: 'bed-21',
      bedNumber: 'ICU-001',
      wardId: 'ward-2',
      status: 'Occupied',
      patient: {
        id: 'pat-21',
        name: 'Rajesh Kumar',
        uhid: 'KLE18575',
        age: 58,
        gender: 'Male',
        admissionDate: '2025-09-26',
        diagnosis: 'Post-operative Care',
        doctor: 'Dr. Arun Kumar'
      },
      type: 'ICU',
      equipment: ['Ventilator', 'Oxygen', 'Monitor', 'IV Pump'],
      lastCleaned: '2025-09-28 06:30:00',
      maintenance: null
    },
    'bed-22': {
      id: 'bed-22',
      bedNumber: 'ICU-002',
      wardId: 'ward-2',
      status: 'Available',
      patient: null,
      type: 'ICU',
      equipment: ['Ventilator', 'Oxygen', 'Monitor', 'IV Pump'],
      lastCleaned: '2025-09-28 07:30:00',
      maintenance: null
    },
    // Private Room Beds
    'bed-31': {
      id: 'bed-31',
      bedNumber: 'PVT-001',
      wardId: 'ward-3',
      status: 'Occupied',
      patient: {
        id: 'pat-31',
        name: 'Sunita Shah',
        uhid: 'KLE18580',
        age: 42,
        gender: 'Female',
        admissionDate: '2025-09-27',
        diagnosis: 'Maternity Care',
        doctor: 'Dr. Kavya Patel'
      },
      type: 'Private',
      equipment: ['TV', 'AC', 'Monitor', 'Oxygen'],
      lastCleaned: '2025-09-28 08:00:00',
      maintenance: null
    }
  });

  const [newBed, setNewBed] = useState({
    bedNumber: '',
    wardId: '',
    type: 'General',
    equipment: []
  });

  const tabs = ['Bed Overview', 'Ward Management', 'Reports', 'Settings'];
  const bedStatuses = ['all', 'Available', 'Occupied', 'Maintenance', 'Cleaning', 'Reserved'];
  const bedTypes = ['General', 'ICU', 'Private', 'Semi-Private'];
  const equipmentOptions = ['Oxygen', 'Monitor', 'Ventilator', 'IV Pump', 'TV', 'AC', 'WiFi'];

  const handleTabChange = (event, newValue) => {
    setCurrentTab(newValue);
  };

  const getBedStatusColor = (status) => {
    switch (status) {
      case 'Available': return 'success';
      case 'Occupied': return 'error';
      case 'Maintenance': return 'warning';
      case 'Cleaning': return 'info';
      case 'Reserved': return 'secondary';
      default: return 'default';
    }
  };

  const getBedStatusIcon = (status) => {
    switch (status) {
      case 'Available': return <AvailableIcon />;
      case 'Occupied': return <OccupiedIcon />;
      case 'Maintenance': return <MaintenanceIcon />;
      case 'Cleaning': return <CleaningIcon />;
      case 'Reserved': return <ScheduledIcon />;
      default: return <BedIcon />;
    }
  };

  const filteredBeds = Object.values(beds).filter(bed => {
    const matchesWard = selectedWard === 'all' || bed.wardId === selectedWard;
    const matchesStatus = selectedStatus === 'all' || bed.status === selectedStatus;
    const matchesSearch = !searchTerm ||
      bed.bedNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bed.patient?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bed.patient?.uhid.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesWard && matchesStatus && matchesSearch;
  });

  const handleDragEnd = useCallback((result) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;

    // If dropped in the same position, do nothing
    if (source.droppableId === destination.droppableId && source.index === destination.index) {
      return;
    }

    // Get the bed being moved
    const movedBed = beds[draggableId];
    if (!movedBed) return;

    // Update bed's ward assignment
    const newWardId = destination.droppableId;
    const updatedBed = { ...movedBed, wardId: newWardId };

    // Update beds state
    setBeds(prev => ({
      ...prev,
      [draggableId]: updatedBed
    }));

    // Update wards state
    setWards(prev => prev.map(ward => {
      if (ward.id === source.droppableId) {
        // Remove bed from source ward
        return {
          ...ward,
          beds: ward.beds.filter(bedId => bedId !== draggableId)
        };
      }
      if (ward.id === destination.droppableId) {
        // Add bed to destination ward
        const newBeds = [...ward.beds];
        newBeds.splice(destination.index, 0, draggableId);
        return {
          ...ward,
          beds: newBeds
        };
      }
      return ward;
    }));

    console.log(`Moved bed ${movedBed.bedNumber} from ${source.droppableId} to ${newWardId}`);
  }, [beds]);

  const handleBedStatusChange = (bedId, newStatus) => {
    setBeds(prev => ({
      ...prev,
      [bedId]: {
        ...prev[bedId],
        status: newStatus,
        ...(newStatus === 'Available' && { patient: null }),
        ...(newStatus === 'Cleaning' && { lastCleaned: null })
      }
    }));
  };

  const handleAdmitPatient = (bedId) => {
    // In real app: Open patient admission dialog
    console.log('Admit patient to bed:', bedId);
    setPatientDialogOpen(true);
    setSelectedBed(bedId);
  };

  const handleDischargePatient = (bedId) => {
    setBeds(prev => ({
      ...prev,
      [bedId]: {
        ...prev[bedId],
        status: 'Cleaning',
        patient: null,
        lastCleaned: null
      }
    }));
  };

  const renderBedCard = (bed, index) => (
    <Draggable key={bed.id} draggableId={bed.id} index={index}>
      {(provided, snapshot) => (
        <Card
          ref={provided.innerRef}
          {...provided.draggableProps}
          sx={{
            mb: 2,
            cursor: 'pointer',
            transform: snapshot.isDragging ? 'rotate(5deg)' : 'none',
            boxShadow: snapshot.isDragging ? 4 : 1,
            bgcolor: snapshot.isDragging ? 'action.hover' : 'background.paper',
            border: 2,
            borderColor: bed.status === 'Available' ? 'success.light' :
                        bed.status === 'Occupied' ? 'error.light' :
                        bed.status === 'Maintenance' ? 'warning.light' :
                        bed.status === 'Cleaning' ? 'info.light' : 'grey.300'
          }}
        >
          <CardContent sx={{ pb: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <div {...provided.dragHandleProps}>
                  <DragIcon sx={{ color: 'text.secondary', cursor: 'grab' }} />
                </div>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  {bed.bedNumber}
                </Typography>
                <Chip
                  label={bed.status}
                  size="small"
                  color={getBedStatusColor(bed.status)}
                  icon={getBedStatusIcon(bed.status)}
                />
              </Box>
              <Box>
                <IconButton size="small" onClick={() => console.log('Edit bed:', bed.id)}>
                  <EditIcon />
                </IconButton>
              </Box>
            </Box>

            {bed.patient ? (
              <Box sx={{ bgcolor: 'grey.50', p: 1, borderRadius: 1, mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Avatar sx={{ width: 24, height: 24, fontSize: '0.8rem' }}>
                    {bed.patient.name.charAt(0)}
                  </Avatar>
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    {bed.patient.name}
                  </Typography>
                </Box>
                <Typography variant="caption" color="text.secondary">
                  UHID: {bed.patient.uhid} | Age: {bed.patient.age} | {bed.patient.gender}
                </Typography>
                <br />
                <Typography variant="caption" color="text.secondary">
                  Admitted: {bed.patient.admissionDate} | Dr: {bed.patient.doctor}
                </Typography>
                <br />
                <Typography variant="caption">
                  <strong>Diagnosis:</strong> {bed.patient.diagnosis}
                </Typography>
              </Box>
            ) : (
              bed.status === 'Available' && (
                <Box sx={{ textAlign: 'center', py: 1 }}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<PersonAddIcon />}
                    onClick={() => handleAdmitPatient(bed.id)}
                  >
                    Admit Patient
                  </Button>
                </Box>
              )
            )}

            {bed.maintenance && (
              <Alert severity="warning" sx={{ mt: 1 }}>
                <Typography variant="caption">
                  <strong>Maintenance:</strong> {bed.maintenance.type}<br />
                  Expected completion: {bed.maintenance.expectedCompletion}
                </Typography>
              </Alert>
            )}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {bed.equipment.slice(0, 3).map((equip, idx) => (
                  <Chip key={idx} label={equip} size="small" variant="outlined" />
                ))}
                {bed.equipment.length > 3 && (
                  <Chip label={`+${bed.equipment.length - 3}`} size="small" />
                )}
              </Box>
              <Typography variant="caption" color="text.secondary">
                Type: {bed.type}
              </Typography>
            </Box>

            {bed.status === 'Occupied' && bed.patient && (
              <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
                <Button
                  variant="outlined"
                  size="small"
                  color="error"
                  onClick={() => handleDischargePatient(bed.id)}
                >
                  Discharge
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<TransferIcon />}
                >
                  Transfer
                </Button>
              </Box>
            )}

            {bed.lastCleaned && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                Last cleaned: {new Date(bed.lastCleaned).toLocaleString()}
              </Typography>
            )}
          </CardContent>
        </Card>
      )}
    </Draggable>
  );

  const renderWardColumn = (ward) => (
    <Grid item xs={12} md={4} key={ward.id}>
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              {ward.name}
            </Typography>
            <Chip
              label={`${ward.occupied}/${ward.capacity}`}
              color={ward.available > 0 ? 'success' : 'error'}
              size="small"
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              {ward.floor} • {ward.type}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={(ward.occupied / ward.capacity) * 100}
              sx={{ mt: 1 }}
              color={ward.available > 2 ? 'success' : ward.available > 0 ? 'warning' : 'error'}
            />
            <Typography variant="caption" color="text.secondary">
              {ward.available} beds available
            </Typography>
          </Box>

          <Droppable droppableId={ward.id}>
            {(provided, snapshot) => (
              <Box
                ref={provided.innerRef}
                {...provided.droppableProps}
                sx={{
                  minHeight: 400,
                  maxHeight: 600,
                  overflow: 'auto',
                  bgcolor: snapshot.isDraggingOver ? 'action.hover' : 'transparent',
                  borderRadius: 1,
                  p: 1,
                  border: snapshot.isDraggingOver ? 2 : 0,
                  borderColor: 'primary.main',
                  borderStyle: 'dashed'
                }}
              >
                {ward.beds
                  .map(bedId => beds[bedId])
                  .filter(bed => bed)
                  .map((bed, index) => renderBedCard(bed, index))}
                {provided.placeholder}
              </Box>
            )}
          </Droppable>
        </CardContent>
      </Card>
    </Grid>
  );

  const renderBedOverview = () => (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Box>
        {/* Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  label="Search beds, patients..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>Ward</InputLabel>
                  <Select
                    value={selectedWard}
                    label="Ward"
                    onChange={(e) => setSelectedWard(e.target.value)}
                  >
                    <MenuItem value="all">All Wards</MenuItem>
                    {wards.map((ward) => (
                      <MenuItem key={ward.id} value={ward.id}>
                        {ward.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={selectedStatus}
                    label="Status"
                    onChange={(e) => setSelectedStatus(e.target.value)}
                  >
                    {bedStatuses.map((status) => (
                      <MenuItem key={status} value={status}>
                        {status === 'all' ? 'All Status' : status}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={viewMode === 'grid'}
                      onChange={(e) => setViewMode(e.target.checked ? 'grid' : 'list')}
                    />
                  }
                  label="Drag Mode"
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => setBedDialogOpen(true)}
                  >
                    Add Bed
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<RefreshIcon />}
                    onClick={() => console.log('Refresh beds')}
                  >
                    Refresh
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Summary Cards */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <AvailableIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                  {Object.values(beds).filter(bed => bed.status === 'Available').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Available Beds
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <OccupiedIcon sx={{ fontSize: 40, color: 'error.main', mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'error.main' }}>
                  {Object.values(beds).filter(bed => bed.status === 'Occupied').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Occupied Beds
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <MaintenanceIcon sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                  {Object.values(beds).filter(bed => bed.status === 'Maintenance').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Under Maintenance
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <CleaningIcon sx={{ fontSize: 40, color: 'info.main', mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'info.main' }}>
                  {Object.values(beds).filter(bed => bed.status === 'Cleaning').length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Being Cleaned
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Bed Layout */}
        <Grid container spacing={3}>
          {wards.map(renderWardColumn)}
        </Grid>

        {/* Bed Information */}
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <InfoIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Drag & Drop Instructions
            </Typography>
            <Typography variant="body2" color="text.secondary">
              • <strong>Drag beds</strong> between wards to transfer patients or reorganize beds<br />
              • <strong>Click on bed cards</strong> to view detailed information and perform actions<br />
              • <strong>Use filters</strong> to quickly find specific beds or patients<br />
              • <strong>Real-time updates</strong> ensure all staff see the current bed status
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </DragDropContext>
  );

  const renderWardManagement = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        Ward Management (Coming Soon)
      </Typography>
      <Alert severity="info">
        Ward configuration and management features will be available here.
      </Alert>
    </Box>
  );

  const renderReports = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        Bed Management Reports (Coming Soon)
      </Typography>
      <Alert severity="info">
        Comprehensive bed utilization and occupancy reports will be available here.
      </Alert>
    </Box>
  );

  const renderSettings = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        Bed Management Settings (Coming Soon)
      </Typography>
      <Alert severity="info">
        Bed management configuration and automation settings will be available here.
      </Alert>
    </Box>
  );

  const getTabContent = (tab) => {
    switch (tab) {
      case 0:
        return renderBedOverview();
      case 1:
        return renderWardManagement();
      case 2:
        return renderReports();
      case 3:
        return renderSettings();
      default:
        return null;
    }
  };

  return (
    <MainLayout>
      <Box sx={{ p: 3 }}>
        {/* Page Header */}
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <BedIcon sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              BED MANAGEMENT
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button variant="outlined" startIcon={<ReportsIcon />}>
              Reports
            </Button>
            <Button variant="contained" startIcon={<AddIcon />}>
              Add Bed
            </Button>
          </Box>
        </Box>

        {/* Tabs */}
        <Box sx={{ mb: 3 }}>
          <Tabs value={currentTab} onChange={handleTabChange}>
            {tabs.map((tab, index) => (
              <Tab key={index} label={tab} />
            ))}
          </Tabs>
        </Box>

        {/* Tab Content */}
        {getTabContent(currentTab)}

        {/* Add Bed Dialog */}
        <Dialog
          open={bedDialogOpen}
          onClose={() => setBedDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Add New Bed</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Bed Number"
                  value={newBed.bedNumber}
                  onChange={(e) => setNewBed(prev => ({ ...prev, bedNumber: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Ward</InputLabel>
                  <Select
                    value={newBed.wardId}
                    label="Ward"
                    onChange={(e) => setNewBed(prev => ({ ...prev, wardId: e.target.value }))}
                  >
                    {wards.map((ward) => (
                      <MenuItem key={ward.id} value={ward.id}>
                        {ward.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Bed Type</InputLabel>
                  <Select
                    value={newBed.type}
                    label="Bed Type"
                    onChange={(e) => setNewBed(prev => ({ ...prev, type: e.target.value }))}
                  >
                    {bedTypes.map((type) => (
                      <MenuItem key={type} value={type}>
                        {type}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setBedDialogOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={() => console.log('Add bed:', newBed)}>
              Add Bed
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </MainLayout>
  );
};

export default BedManagementPage;