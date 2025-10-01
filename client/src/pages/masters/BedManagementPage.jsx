import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Alert,
  Snackbar,
  Tooltip,
  Fab,
  InputAdornment,
  Avatar,
  Switch,
  FormControlLabel,
  Divider,
  Tab,
  Tabs,
  Badge,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemAvatar,
  ButtonGroup,
  ToggleButton,
  ToggleButtonGroup,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Slider,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  KingBed as BedIcon,
  SingleBed as SingleBedIcon,
  Hotel as RoomIcon,
  Domain as BuildingIcon,
  ViewModule as GridIcon,
  ViewList as ListIcon,
  Visibility as VisibilityIcon,
  Person as PatientIcon,
  MedicalServices as ServiceIcon,
  Schedule as ScheduleIcon,
  AttachMoney as MoneyIcon,
  CheckCircle as AvailableIcon,
  Cancel as BlockedIcon,
  Build as MaintenanceIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  LocationOn as LocationIcon,
  SwapHoriz as TransferIcon,
  CleaningServices as CleaningIcon,
  BedtimeOff as EmptyBedIcon,
  PersonAdd as AdmitIcon,
  PersonRemove as DischargeIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  Dashboard as DashboardIcon,
  ExpandMore as ExpandMoreIcon,
  DragIndicator as DragIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  FullscreenExit as FullscreenIcon,
  ViewQuilt as ViewQuiltIcon,
} from '@mui/icons-material';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { MainLayout } from '../../components/layout';

const BedManagementPage = () => {
  const [beds, setBeds] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [wards, setWards] = useState([]);
  const [filteredBeds, setFilteredBeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [wardFilter, setWardFilter] = useState('all');
  const [roomFilter, setRoomFilter] = useState('all');
  const [viewMode, setViewMode] = useState('visual'); // 'visual', 'grid', 'list'
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBed, setEditingBed] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [tabValue, setTabValue] = useState(0);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showPatientInfo, setShowPatientInfo] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(false);

  // Drag and Drop State
  const [draggedBed, setDraggedBed] = useState(null);
  const [dropZone, setDropZone] = useState(null);

  // Form state for Bed Management
  const [formData, setFormData] = useState({
    bedNumber: '',
    bedCode: '',
    bedType: 'standard',
    bedCategory: 'general',
    wardId: '',
    roomId: '',
    floor: 1,
    position: { x: 0, y: 0 },
    status: 'available',
    isActive: true,
    dailyRate: 500,
    bedSize: 'single',
    hasOxygen: false,
    hasMonitor: false,
    hasSuction: false,
    hasVentilator: false,
    electricBed: false,
    sideRails: true,
    nurseCallButton: true,
    bedControls: true,
    mattressType: 'standard',
    pillowCount: 2,
    blanketCount: 2,
    patientId: null,
    patientName: '',
    admissionDate: null,
    expectedDischarge: null,
    attendingDoctor: '',
    nurseAssigned: '',
    dietRestrictions: '',
    specialInstructions: '',
    lastCleaned: new Date().toISOString().split('T')[0],
    lastMaintenance: '',
    nextMaintenance: '',
    maintenanceNotes: '',
    installationDate: new Date().toISOString().split('T')[0],
    warrantyExpiry: '',
    manufacturer: '',
    model: '',
    serialNumber: '',
    purchasePrice: 0,
    currentValue: 0,
    depreciationRate: 10,
    insuranceCovered: false,
    barcode: '',
    qrCode: '',
    notes: '',
    emergencyUse: false,
    isolationBed: false,
    pediatricBed: false,
    bariatricBed: false,
    height: 'standard',
    width: 'standard',
    weight: '',
    maxPatientWeight: 150,
    accessibilityFeatures: [],
    additionalEquipment: []
  });

  // Statistics
  const [statistics, setStatistics] = useState({
    totalBeds: 0,
    availableBeds: 0,
    occupiedBeds: 0,
    blockedBeds: 0,
    maintenanceBeds: 0,
    cleaningBeds: 0,
    occupancyRate: 0,
    revenueToday: 0,
    averageDailyRate: 0
  });

  // Bed Types and Categories
  const bedTypes = [
    { value: 'standard', label: 'Standard Bed', icon: <BedIcon />, color: 'primary' },
    { value: 'icu', label: 'ICU Bed', icon: <ServiceIcon />, color: 'error' },
    { value: 'electric', label: 'Electric Bed', icon: <BedIcon />, color: 'info' },
    { value: 'pediatric', label: 'Pediatric Bed', icon: <SingleBedIcon />, color: 'success' },
    { value: 'maternity', label: 'Maternity Bed', icon: <BedIcon />, color: 'secondary' },
    { value: 'isolation', label: 'Isolation Bed', icon: <BedIcon />, color: 'warning' },
    { value: 'bariatric', label: 'Bariatric Bed', icon: <BedIcon />, color: 'info' },
    { value: 'stretcher', label: 'Stretcher', icon: <SingleBedIcon />, color: 'default' }
  ];

  const bedStatuses = [
    { value: 'available', label: 'Available', color: 'success', icon: <AvailableIcon /> },
    { value: 'occupied', label: 'Occupied', color: 'info', icon: <PatientIcon /> },
    { value: 'blocked', label: 'Blocked', color: 'error', icon: <BlockedIcon /> },
    { value: 'maintenance', label: 'Maintenance', color: 'warning', icon: <MaintenanceIcon /> },
    { value: 'cleaning', label: 'Cleaning', color: 'default', icon: <CleaningIcon /> },
    { value: 'out_of_order', label: 'Out of Order', color: 'error', icon: <WarningIcon /> }
  ];

  const mattressTypes = [
    'standard', 'memory_foam', 'air_mattress', 'pressure_relief', 'waterproof', 'antimicrobial'
  ];

  const accessibilityFeatures = [
    'Low Height', 'Extra Wide', 'Trendelenburg Position', 'Reverse Trendelenburg',
    'CPR Release', 'Scale Integration', 'Exit Alarm', 'Fall Prevention'
  ];

  const additionalEquipment = [
    'IV Pole', 'Bedside Table', 'Patient Chair', 'Trash Bin', 'Hand Sanitizer',
    'Privacy Curtain', 'Reading Light', 'TV Mount', 'Telephone', 'Emergency Button'
  ];

  // Mock Data for comprehensive bed management
  const mockWards = [
    { id: 1, name: 'General Medicine Ward A', code: 'GM-A', floor: 2, totalRooms: 10 },
    { id: 2, name: 'ICU', code: 'ICU', floor: 3, totalRooms: 4 },
    { id: 3, name: 'Pediatric Ward', code: 'PED', floor: 2, totalRooms: 8 },
    { id: 4, name: 'Maternity Ward', code: 'MAT', floor: 3, totalRooms: 12 },
    { id: 5, name: 'Emergency Ward', code: 'ER', floor: 1, totalRooms: 6 }
  ];

  const mockRooms = [
    { id: 1, number: '201', name: 'General Room 1', wardId: 1, capacity: 4, occupied: 3 },
    { id: 2, number: '202', name: 'General Room 2', wardId: 1, capacity: 4, occupied: 2 },
    { id: 3, number: '301', name: 'ICU Room 1', wardId: 2, capacity: 2, occupied: 2 },
    { id: 4, number: '302', name: 'ICU Room 2', wardId: 2, capacity: 2, occupied: 1 },
    { id: 5, number: '203', name: 'Pediatric Room 1', wardId: 3, capacity: 3, occupied: 2 },
    { id: 6, number: '303', name: 'Maternity Room 1', wardId: 4, capacity: 2, occupied: 1 }
  ];

  const mockBeds = [
    {
      id: 1, bedNumber: 'B-201-A', bedCode: 'BED001', bedType: 'standard', bedCategory: 'general',
      wardId: 1, roomId: 1, floor: 2, position: { x: 50, y: 50 }, status: 'occupied',
      dailyRate: 800, patientId: 1001, patientName: 'John Doe', admissionDate: '2024-01-15',
      attendingDoctor: 'Dr. Smith', hasOxygen: true, lastCleaned: '2024-01-18'
    },
    {
      id: 2, bedNumber: 'B-201-B', bedCode: 'BED002', bedType: 'standard', bedCategory: 'general',
      wardId: 1, roomId: 1, floor: 2, position: { x: 150, y: 50 }, status: 'available',
      dailyRate: 800, hasOxygen: true, lastCleaned: '2024-01-18'
    },
    {
      id: 3, bedNumber: 'B-301-A', bedCode: 'BED003', bedType: 'icu', bedCategory: 'critical',
      wardId: 2, roomId: 3, floor: 3, position: { x: 50, y: 50 }, status: 'occupied',
      dailyRate: 3000, patientId: 1002, patientName: 'Jane Smith', admissionDate: '2024-01-16',
      attendingDoctor: 'Dr. Johnson', hasOxygen: true, hasMonitor: true, hasVentilator: true
    },
    {
      id: 4, bedNumber: 'B-301-B', bedCode: 'BED004', bedType: 'icu', bedCategory: 'critical',
      wardId: 2, roomId: 3, floor: 3, position: { x: 150, y: 50 }, status: 'occupied',
      dailyRate: 3000, patientId: 1003, patientName: 'Bob Wilson', admissionDate: '2024-01-17',
      attendingDoctor: 'Dr. Johnson', hasOxygen: true, hasMonitor: true
    },
    {
      id: 5, bedNumber: 'B-302-A', bedCode: 'BED005', bedType: 'icu', bedCategory: 'critical',
      wardId: 2, roomId: 4, floor: 3, position: { x: 50, y: 50 }, status: 'maintenance',
      dailyRate: 3000, hasOxygen: true, hasMonitor: true, maintenanceNotes: 'Bed motor repair'
    },
    {
      id: 6, bedNumber: 'B-203-A', bedCode: 'BED006', bedType: 'pediatric', bedCategory: 'pediatric',
      wardId: 3, roomId: 5, floor: 2, position: { x: 50, y: 50 }, status: 'occupied',
      dailyRate: 900, patientId: 1004, patientName: 'Little Mary', admissionDate: '2024-01-18',
      attendingDoctor: 'Dr. Davis', pediatricBed: true
    },
    {
      id: 7, bedNumber: 'B-203-B', bedCode: 'BED007', bedType: 'pediatric', bedCategory: 'pediatric',
      wardId: 3, roomId: 5, floor: 2, position: { x: 120, y: 50 }, status: 'available',
      dailyRate: 900, pediatricBed: true
    },
    {
      id: 8, bedNumber: 'B-303-A', bedCode: 'BED008', bedType: 'maternity', bedCategory: 'maternity',
      wardId: 4, roomId: 6, floor: 3, position: { x: 50, y: 50 }, status: 'occupied',
      dailyRate: 1200, patientId: 1005, patientName: 'Sarah Johnson', admissionDate: '2024-01-17',
      attendingDoctor: 'Dr. Anderson'
    },
    {
      id: 9, bedNumber: 'B-201-C', bedCode: 'BED009', bedType: 'standard', bedCategory: 'general',
      wardId: 1, roomId: 1, floor: 2, position: { x: 50, y: 120 }, status: 'cleaning',
      dailyRate: 800, lastCleaned: '2024-01-18'
    },
    {
      id: 10, bedNumber: 'B-201-D', bedCode: 'BED010', bedType: 'standard', bedCategory: 'general',
      wardId: 1, roomId: 1, floor: 2, position: { x: 150, y: 120 }, status: 'blocked',
      dailyRate: 800, notes: 'Equipment malfunction - under repair'
    }
  ];

  useEffect(() => {
    fetchData();
    calculateStatistics();
    if (autoRefresh) {
      const interval = setInterval(fetchData, 30000); // Refresh every 30 seconds
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  useEffect(() => {
    filterBeds();
  }, [beds, searchTerm, statusFilter, wardFilter, roomFilter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // In real implementation, these would be API calls
      // const [bedsRes, roomsRes, wardsRes] = await Promise.all([
      //   fetch('http://localhost:4001/api/beds'),
      //   fetch('http://localhost:4001/api/rooms'),
      //   fetch('http://localhost:4001/api/wards')
      // ]);

      setTimeout(() => {
        setBeds(mockBeds);
        setRooms(mockRooms);
        setWards(mockWards);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error fetching data:', error);
      setSnackbar({
        open: true,
        message: 'Error fetching bed data',
        severity: 'error'
      });
      setLoading(false);
    }
  };

  const calculateStatistics = () => {
    const stats = {
      totalBeds: mockBeds.length,
      availableBeds: mockBeds.filter(b => b.status === 'available').length,
      occupiedBeds: mockBeds.filter(b => b.status === 'occupied').length,
      blockedBeds: mockBeds.filter(b => b.status === 'blocked').length,
      maintenanceBeds: mockBeds.filter(b => b.status === 'maintenance').length,
      cleaningBeds: mockBeds.filter(b => b.status === 'cleaning').length,
      occupancyRate: (mockBeds.filter(b => b.status === 'occupied').length / mockBeds.length) * 100,
      revenueToday: mockBeds.filter(b => b.status === 'occupied').reduce((sum, b) => sum + b.dailyRate, 0),
      averageDailyRate: mockBeds.reduce((sum, b) => sum + b.dailyRate, 0) / mockBeds.length
    };
    setStatistics(stats);
  };

  const filterBeds = () => {
    let filtered = beds;

    if (searchTerm) {
      filtered = filtered.filter(bed =>
        bed.bedNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bed.bedCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (bed.patientName && bed.patientName.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(bed => bed.status === statusFilter);
    }

    if (wardFilter !== 'all') {
      filtered = filtered.filter(bed => bed.wardId === parseInt(wardFilter));
    }

    if (roomFilter !== 'all') {
      filtered = filtered.filter(bed => bed.roomId === parseInt(roomFilter));
    }

    setFilteredBeds(filtered);
  };

  // Drag and Drop Handlers
  const onDragEnd = useCallback((result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    const bedId = parseInt(draggableId);
    const sourceRoomId = parseInt(source.droppableId.split('-')[1]);
    const destRoomId = parseInt(destination.droppableId.split('-')[1]);

    if (sourceRoomId === destRoomId && source.index === destination.index) return;

    // Update bed position and room assignment
    setBeds(prevBeds => {
      return prevBeds.map(bed => {
        if (bed.id === bedId) {
          const destRoom = rooms.find(r => r.id === destRoomId);
          return {
            ...bed,
            roomId: destRoomId,
            wardId: destRoom?.wardId || bed.wardId,
            position: {
              x: 50 + (destination.index % 2) * 100,
              y: 50 + Math.floor(destination.index / 2) * 70
            }
          };
        }
        return bed;
      });
    });

    setSnackbar({
      open: true,
      message: `Bed moved successfully`,
      severity: 'success'
    });
  }, [rooms]);

  const handleAdd = () => {
    setEditingBed(null);
    setFormData({
      bedNumber: '',
      bedCode: '',
      bedType: 'standard',
      bedCategory: 'general',
      wardId: '',
      roomId: '',
      floor: 1,
      position: { x: 0, y: 0 },
      status: 'available',
      isActive: true,
      dailyRate: 500,
      bedSize: 'single',
      hasOxygen: false,
      hasMonitor: false,
      hasSuction: false,
      hasVentilator: false,
      electricBed: false,
      sideRails: true,
      nurseCallButton: true,
      bedControls: true,
      mattressType: 'standard',
      pillowCount: 2,
      blanketCount: 2,
      patientId: null,
      patientName: '',
      admissionDate: null,
      expectedDischarge: null,
      attendingDoctor: '',
      nurseAssigned: '',
      dietRestrictions: '',
      specialInstructions: '',
      lastCleaned: new Date().toISOString().split('T')[0],
      lastMaintenance: '',
      nextMaintenance: '',
      maintenanceNotes: '',
      installationDate: new Date().toISOString().split('T')[0],
      warrantyExpiry: '',
      manufacturer: '',
      model: '',
      serialNumber: '',
      purchasePrice: 0,
      currentValue: 0,
      depreciationRate: 10,
      insuranceCovered: false,
      barcode: '',
      qrCode: '',
      notes: '',
      emergencyUse: false,
      isolationBed: false,
      pediatricBed: false,
      bariatricBed: false,
      height: 'standard',
      width: 'standard',
      weight: '',
      maxPatientWeight: 150,
      accessibilityFeatures: [],
      additionalEquipment: []
    });
    setDialogOpen(true);
  };

  const handleEdit = (bed) => {
    setEditingBed(bed);
    setFormData(bed);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingBed) {
        setBeds(prevBeds => prevBeds.map(bed =>
          bed.id === editingBed.id ? { ...formData, id: editingBed.id } : bed
        ));
        setSnackbar({ open: true, message: 'Bed updated successfully', severity: 'success' });
      } else {
        const newBed = { ...formData, id: Date.now() };
        setBeds(prevBeds => [...prevBeds, newBed]);
        setSnackbar({ open: true, message: 'Bed added successfully', severity: 'success' });
      }
      setDialogOpen(false);
    } catch (error) {
      setSnackbar({ open: true, message: 'Error saving bed', severity: 'error' });
    }
  };

  const handleDelete = async (bedId) => {
    if (window.confirm('Are you sure you want to delete this bed?')) {
      try {
        setBeds(prevBeds => prevBeds.filter(bed => bed.id !== bedId));
        setSnackbar({ open: true, message: 'Bed deleted successfully', severity: 'success' });
      } catch (error) {
        setSnackbar({ open: true, message: 'Error deleting bed', severity: 'error' });
      }
    }
  };

  const handleStatusChange = (bedId, newStatus) => {
    setBeds(prevBeds => prevBeds.map(bed =>
      bed.id === bedId ? { ...bed, status: newStatus } : bed
    ));
    setSnackbar({
      open: true,
      message: `Bed status updated to ${newStatus}`,
      severity: 'success'
    });
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const getBedStatusIcon = (status) => {
    const statusObj = bedStatuses.find(s => s.value === status);
    return statusObj ? statusObj.icon : <BedIcon />;
  };

  const getBedStatusColor = (status) => {
    const statusObj = bedStatuses.find(s => s.value === status);
    return statusObj ? statusObj.color : 'default';
  };

  const getBedTypeIcon = (type) => {
    const typeObj = bedTypes.find(t => t.value === type);
    return typeObj ? typeObj.icon : <BedIcon />;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const StatisticsCard = ({ title, value, icon, color = 'primary', subtitle }) => (
    <Card sx={{ height: '100%', position: 'relative', overflow: 'visible' }}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="h6">
              {title}
            </Typography>
            <Typography variant="h4" component="h2" color={color}>
              {value}
            </Typography>
            {subtitle && (
              <Typography color="textSecondary" variant="body2">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Avatar sx={{ bgcolor: `${color}.main`, width: 56, height: 56 }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  const BedCard = ({ bed, isDragging = false }) => (
    <Card
      sx={{
        minHeight: 120,
        cursor: 'pointer',
        border: bed.status === 'occupied' ? '2px solid #2196f3' :
               bed.status === 'available' ? '2px solid #4caf50' :
               bed.status === 'blocked' ? '2px solid #f44336' :
               bed.status === 'maintenance' ? '2px solid #ff9800' : '1px solid #e0e0e0',
        backgroundColor: isDragging ? '#f5f5f5' : 'white',
        transform: isDragging ? 'rotate(5deg)' : 'none',
        boxShadow: isDragging ? 3 : 1,
        '&:hover': { transform: 'scale(1.02)', transition: 'transform 0.2s' }
      }}
    >
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Box display="flex" justifyContent="between" alignItems="flex-start" mb={1}>
          <Box display="flex" alignItems="center" gap={1}>
            {getBedTypeIcon(bed.bedType)}
            <Box>
              <Typography variant="subtitle2" fontWeight="bold">
                {bed.bedNumber}
              </Typography>
              <Chip
                size="small"
                label={bed.status}
                color={getBedStatusColor(bed.status)}
                icon={getBedStatusIcon(bed.status)}
              />
            </Box>
          </Box>
          <IconButton size="small" sx={{ p: 0.5 }}>
            <DragIcon fontSize="small" />
          </IconButton>
        </Box>

        {bed.patientName && (
          <Box mt={1} p={1} bgcolor="rgba(33, 150, 243, 0.1)" borderRadius={1}>
            <Typography variant="caption" color="primary" fontWeight="bold">
              {bed.patientName}
            </Typography>
            <Typography variant="caption" display="block" color="textSecondary">
              Dr. {bed.attendingDoctor}
            </Typography>
            <Typography variant="caption" display="block" color="textSecondary">
              Admitted: {bed.admissionDate}
            </Typography>
          </Box>
        )}

        <Box mt={1} display="flex" justifyContent="between" alignItems="center">
          <Typography variant="caption" color="textSecondary">
            {formatCurrency(bed.dailyRate)}/day
          </Typography>
          <Box display="flex" gap={0.5}>
            {bed.hasOxygen && <Tooltip title="Oxygen"><Avatar sx={{ width: 16, height: 16, fontSize: 10, bgcolor: 'primary.main' }}>O2</Avatar></Tooltip>}
            {bed.hasMonitor && <Tooltip title="Monitor"><Avatar sx={{ width: 16, height: 16, fontSize: 10, bgcolor: 'secondary.main' }}>M</Avatar></Tooltip>}
            {bed.hasVentilator && <Tooltip title="Ventilator"><Avatar sx={{ width: 16, height: 16, fontSize: 10, bgcolor: 'error.main' }}>V</Avatar></Tooltip>}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  const RoomLayout = ({ room, roomBeds }) => (
    <Paper
      sx={{
        p: 2,
        mb: 2,
        minHeight: 200,
        border: selectedRoom?.id === room.id ? '2px solid #2196f3' : '1px solid #e0e0e0',
        cursor: 'pointer'
      }}
      onClick={() => setSelectedRoom(room)}
    >
      <Box display="flex" justifyContent="between" alignItems="center" mb={2}>
        <Box>
          <Typography variant="h6" gutterBottom>
            Room {room.number} - {room.name}
          </Typography>
          <Typography variant="caption" color="textSecondary">
            Capacity: {room.capacity} | Occupied: {room.occupied} | Available: {room.capacity - room.occupied}
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={(room.occupied / room.capacity) * 100}
          sx={{ width: 100, height: 8, borderRadius: 4 }}
          color={room.occupied === room.capacity ? 'error' : room.occupied / room.capacity > 0.8 ? 'warning' : 'success'}
        />
      </Box>

      <Droppable droppableId={`room-${room.id}`} direction="horizontal">
        {(provided, snapshot) => (
          <Box
            ref={provided.innerRef}
            {...provided.droppableProps}
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: 1,
              minHeight: 120,
              p: 1,
              backgroundColor: snapshot.isDraggingOver ? '#e3f2fd' : 'transparent',
              borderRadius: 1,
              border: snapshot.isDraggingOver ? '2px dashed #2196f3' : '2px dashed transparent',
              transition: 'all 0.2s ease'
            }}
          >
            {roomBeds.map((bed, index) => (
              <Draggable key={bed.id} draggableId={bed.id.toString()} index={index}>
                {(provided, snapshot) => (
                  <Box
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                  >
                    <BedCard bed={bed} isDragging={snapshot.isDragging} />
                  </Box>
                )}
              </Draggable>
            ))}
            {provided.placeholder}

            {/* Add bed placeholder */}
            {roomBeds.length < room.capacity && (
              <Card
                sx={{
                  minHeight: 120,
                  border: '2px dashed #ccc',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  '&:hover': { borderColor: '#2196f3', backgroundColor: '#f5f5f5' }
                }}
                onClick={handleAdd}
              >
                <Box textAlign="center">
                  <AddIcon color="action" sx={{ fontSize: 40 }} />
                  <Typography variant="caption" color="textSecondary" display="block">
                    Add Bed
                  </Typography>
                </Box>
              </Card>
            )}
          </Box>
        )}
      </Droppable>
    </Paper>
  );

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  const speedDialActions = [
    { icon: <AddIcon />, name: 'Add Bed', onClick: handleAdd },
    { icon: <RefreshIcon />, name: 'Refresh', onClick: fetchData },
    { icon: <SettingsIcon />, name: 'Settings', onClick: () => {} },
    { icon: <DashboardIcon />, name: 'Dashboard', onClick: () => setViewMode('visual') },
  ];

  return (
    <MainLayout>
      <Box sx={{ flexGrow: 1, p: 3 }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Bed Management System
            </Typography>
            <Typography variant="subtitle1" color="textSecondary">
              Real-time bed allocation, patient assignment, and visual room management
            </Typography>
          </Box>
          <Box display="flex" gap={2} alignItems="center">
            <FormControlLabel
              control={
                <Switch
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                />
              }
              label="Auto Refresh"
            />
            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={(e, newMode) => newMode && setViewMode(newMode)}
              size="small"
            >
              <ToggleButton value="visual">
                <ViewQuiltIcon />
              </ToggleButton>
              <ToggleButton value="grid">
                <GridIcon />
              </ToggleButton>
              <ToggleButton value="list">
                <ListIcon />
              </ToggleButton>
            </ToggleButtonGroup>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAdd}
              size="large"
            >
              Add Bed
            </Button>
          </Box>
        </Box>

        {/* Statistics Cards */}
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} sm={6} md={3}>
            <StatisticsCard
              title="Total Beds"
              value={statistics.totalBeds}
              icon={<BedIcon />}
              color="primary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatisticsCard
              title="Available"
              value={statistics.availableBeds}
              icon={<AvailableIcon />}
              color="success"
              subtitle={`${((statistics.availableBeds / statistics.totalBeds) * 100).toFixed(1)}%`}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatisticsCard
              title="Occupied"
              value={statistics.occupiedBeds}
              icon={<PatientIcon />}
              color="info"
              subtitle={`${statistics.occupancyRate.toFixed(1)}% occupancy`}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatisticsCard
              title="Daily Revenue"
              value={formatCurrency(statistics.revenueToday)}
              icon={<MoneyIcon />}
              color="warning"
              subtitle="Today's earnings"
            />
          </Grid>
        </Grid>

        {/* Quick Status Overview */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Typography variant="h6" gutterBottom>Quick Status Overview</Typography>
          <Grid container spacing={2}>
            {bedStatuses.map((status) => {
              const count = beds.filter(b => b.status === status.value).length;
              return (
                <Grid item xs={6} sm={4} md={2} key={status.value}>
                  <Card
                    sx={{
                      p: 2,
                      textAlign: 'center',
                      cursor: 'pointer',
                      border: statusFilter === status.value ? '2px solid #2196f3' : '1px solid #e0e0e0',
                      '&:hover': { backgroundColor: '#f5f5f5' }
                    }}
                    onClick={() => setStatusFilter(statusFilter === status.value ? 'all' : status.value)}
                  >
                    <Box display="flex" alignItems="center" justifyContent="center" mb={1}>
                      {status.icon}
                      <Typography variant="h5" ml={1} color={status.color}>
                        {count}
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="textSecondary">
                      {status.label}
                    </Typography>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Paper>

        {/* Filters */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                placeholder="Search beds, patients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
                size="small"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Ward</InputLabel>
                <Select
                  value={wardFilter}
                  label="Ward"
                  onChange={(e) => setWardFilter(e.target.value)}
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
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Room</InputLabel>
                <Select
                  value={roomFilter}
                  label="Room"
                  onChange={(e) => setRoomFilter(e.target.value)}
                >
                  <MenuItem value="all">All Rooms</MenuItem>
                  {rooms
                    .filter(room => wardFilter === 'all' || room.wardId === parseInt(wardFilter))
                    .map((room) => (
                      <MenuItem key={room.id} value={room.id}>
                        Room {room.number}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box display="flex" gap={1}>
                <Button
                  variant="outlined"
                  startIcon={<FilterIcon />}
                  size="small"
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('all');
                    setWardFilter('all');
                    setRoomFilter('all');
                  }}
                >
                  Clear
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<RefreshIcon />}
                  size="small"
                  onClick={fetchData}
                >
                  Refresh
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Paper>

        {/* Main Content - Visual Room Layout */}
        {viewMode === 'visual' && (
          <DragDropContext onDragEnd={onDragEnd}>
            <Box>
              {loading && <LinearProgress sx={{ mb: 2 }} />}

              {wards
                .filter(ward => wardFilter === 'all' || ward.id === parseInt(wardFilter))
                .map(ward => {
                  const wardRooms = rooms.filter(room => room.wardId === ward.id);

                  return (
                    <Accordion key={ward.id} defaultExpanded>
                      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Box display="flex" alignItems="center" gap={2}>
                          <BuildingIcon />
                          <Box>
                            <Typography variant="h6">{ward.name}</Typography>
                            <Typography variant="caption" color="textSecondary">
                              Floor {ward.floor} • {wardRooms.length} rooms
                            </Typography>
                          </Box>
                        </Box>
                      </AccordionSummary>
                      <AccordionDetails>
                        {wardRooms
                          .filter(room => roomFilter === 'all' || room.id === parseInt(roomFilter))
                          .map(room => {
                            const roomBeds = filteredBeds.filter(bed => bed.roomId === room.id);
                            return (
                              <RoomLayout
                                key={room.id}
                                room={room}
                                roomBeds={roomBeds}
                              />
                            );
                          })}
                      </AccordionDetails>
                    </Accordion>
                  );
                })}
            </Box>
          </DragDropContext>
        )}

        {/* Grid View */}
        {viewMode === 'grid' && (
          <Grid container spacing={2}>
            {filteredBeds.map((bed) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={bed.id}>
                <BedCard bed={bed} />
                <Box mt={1} display="flex" gap={1} justifyContent="center">
                  <Tooltip title="Edit">
                    <IconButton size="small" onClick={() => handleEdit(bed)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="View Details">
                    <IconButton size="small">
                      <VisibilityIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton size="small" color="error" onClick={() => handleDelete(bed.id)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Grid>
            ))}
          </Grid>
        )}

        {/* List View */}
        {viewMode === 'list' && (
          <Paper>
            <List>
              {filteredBeds.map((bed, index) => (
                <React.Fragment key={bed.id}>
                  <ListItem
                    secondaryAction={
                      <Box display="flex" gap={1}>
                        <IconButton edge="end" onClick={() => handleEdit(bed)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton edge="end" color="error" onClick={() => handleDelete(bed.id)}>
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    }
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: getBedStatusColor(bed.status) === 'success' ? '#4caf50' : '#f44336' }}>
                        {getBedTypeIcon(bed.bedType)}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" gap={2}>
                          <Typography variant="subtitle1" fontWeight="bold">
                            {bed.bedNumber}
                          </Typography>
                          <Chip
                            size="small"
                            label={bed.status}
                            color={getBedStatusColor(bed.status)}
                          />
                          <Typography variant="body2" color="textSecondary">
                            {formatCurrency(bed.dailyRate)}/day
                          </Typography>
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="textSecondary">
                            {bed.patientName ? `Patient: ${bed.patientName} | Dr. ${bed.attendingDoctor}` : 'No patient assigned'}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            Room {rooms.find(r => r.id === bed.roomId)?.number} |
                            Ward: {wards.find(w => w.id === bed.wardId)?.name}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItem>
                  {index < filteredBeds.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        )}

        {/* Add/Edit Dialog */}
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          maxWidth="lg"
          fullWidth
        >
          <DialogTitle>
            {editingBed ? 'Edit Bed' : 'Add New Bed'}
          </DialogTitle>
          <DialogContent>
            <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
              <Tab label="Basic Information" />
              <Tab label="Patient Details" />
              <Tab label="Equipment & Features" />
              <Tab label="Maintenance & Assets" />
            </Tabs>

            {/* Basic Information Tab */}
            <TabPanel value={tabValue} index={0}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Bed Number"
                    value={formData.bedNumber}
                    onChange={(e) => handleInputChange('bedNumber', e.target.value)}
                    margin="normal"
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Bed Code"
                    value={formData.bedCode}
                    onChange={(e) => handleInputChange('bedCode', e.target.value)}
                    margin="normal"
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Bed Type</InputLabel>
                    <Select
                      value={formData.bedType}
                      label="Bed Type"
                      onChange={(e) => handleInputChange('bedType', e.target.value)}
                    >
                      {bedTypes.map((type) => (
                        <MenuItem key={type.value} value={type.value}>
                          {type.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Ward</InputLabel>
                    <Select
                      value={formData.wardId}
                      label="Ward"
                      onChange={(e) => handleInputChange('wardId', e.target.value)}
                    >
                      {wards.map((ward) => (
                        <MenuItem key={ward.id} value={ward.id}>
                          {ward.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Room</InputLabel>
                    <Select
                      value={formData.roomId}
                      label="Room"
                      onChange={(e) => handleInputChange('roomId', e.target.value)}
                    >
                      {rooms
                        .filter(room => !formData.wardId || room.wardId === formData.wardId)
                        .map((room) => (
                          <MenuItem key={room.id} value={room.id}>
                            Room {room.number} - {room.name}
                          </MenuItem>
                        ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={formData.status}
                      label="Status"
                      onChange={(e) => handleInputChange('status', e.target.value)}
                    >
                      {bedStatuses.map((status) => (
                        <MenuItem key={status.value} value={status.value}>
                          {status.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Daily Rate"
                    type="number"
                    value={formData.dailyRate}
                    onChange={(e) => handleInputChange('dailyRate', parseFloat(e.target.value))}
                    margin="normal"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Max Patient Weight (kg)"
                    type="number"
                    value={formData.maxPatientWeight}
                    onChange={(e) => handleInputChange('maxPatientWeight', parseInt(e.target.value))}
                    margin="normal"
                  />
                </Grid>
              </Grid>
            </TabPanel>

            {/* Patient Details Tab */}
            <TabPanel value={tabValue} index={1}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Patient Name"
                    value={formData.patientName}
                    onChange={(e) => handleInputChange('patientName', e.target.value)}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Attending Doctor"
                    value={formData.attendingDoctor}
                    onChange={(e) => handleInputChange('attendingDoctor', e.target.value)}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Admission Date"
                    type="date"
                    value={formData.admissionDate || ''}
                    onChange={(e) => handleInputChange('admissionDate', e.target.value)}
                    margin="normal"
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Expected Discharge"
                    type="date"
                    value={formData.expectedDischarge || ''}
                    onChange={(e) => handleInputChange('expectedDischarge', e.target.value)}
                    margin="normal"
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Assigned Nurse"
                    value={formData.nurseAssigned}
                    onChange={(e) => handleInputChange('nurseAssigned', e.target.value)}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Diet Restrictions"
                    value={formData.dietRestrictions}
                    onChange={(e) => handleInputChange('dietRestrictions', e.target.value)}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Special Instructions"
                    value={formData.specialInstructions}
                    onChange={(e) => handleInputChange('specialInstructions', e.target.value)}
                    margin="normal"
                    multiline
                    rows={3}
                  />
                </Grid>
              </Grid>
            </TabPanel>

            {/* Equipment & Features Tab */}
            <TabPanel value={tabValue} index={2}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Medical Equipment
                  </Typography>
                  <Box display="flex" gap={2} flexWrap="wrap" mb={3}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.hasOxygen}
                          onChange={(e) => handleInputChange('hasOxygen', e.target.checked)}
                        />
                      }
                      label="Oxygen Supply"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.hasMonitor}
                          onChange={(e) => handleInputChange('hasMonitor', e.target.checked)}
                        />
                      }
                      label="Patient Monitor"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.hasSuction}
                          onChange={(e) => handleInputChange('hasSuction', e.target.checked)}
                        />
                      }
                      label="Suction"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.hasVentilator}
                          onChange={(e) => handleInputChange('hasVentilator', e.target.checked)}
                        />
                      }
                      label="Ventilator"
                    />
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Bed Features
                  </Typography>
                  <Box display="flex" gap={2} flexWrap="wrap" mb={3}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.electricBed}
                          onChange={(e) => handleInputChange('electricBed', e.target.checked)}
                        />
                      }
                      label="Electric Bed"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.sideRails}
                          onChange={(e) => handleInputChange('sideRails', e.target.checked)}
                        />
                      }
                      label="Side Rails"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.nurseCallButton}
                          onChange={(e) => handleInputChange('nurseCallButton', e.target.checked)}
                        />
                      }
                      label="Nurse Call Button"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.bedControls}
                          onChange={(e) => handleInputChange('bedControls', e.target.checked)}
                        />
                      }
                      label="Bed Controls"
                    />
                  </Box>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Mattress Type</InputLabel>
                    <Select
                      value={formData.mattressType}
                      label="Mattress Type"
                      onChange={(e) => handleInputChange('mattressType', e.target.value)}
                    >
                      {mattressTypes.map((type) => (
                        <MenuItem key={type} value={type}>
                          {type.replace('_', ' ').toUpperCase()}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Bed Size"
                    select
                    value={formData.bedSize}
                    onChange={(e) => handleInputChange('bedSize', e.target.value)}
                    margin="normal"
                  >
                    <MenuItem value="single">Single</MenuItem>
                    <MenuItem value="double">Double</MenuItem>
                    <MenuItem value="queen">Queen</MenuItem>
                    <MenuItem value="king">King</MenuItem>
                  </TextField>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Maintenance & Assets Tab */}
            <TabPanel value={tabValue} index={3}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Last Cleaned"
                    type="date"
                    value={formData.lastCleaned}
                    onChange={(e) => handleInputChange('lastCleaned', e.target.value)}
                    margin="normal"
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Next Maintenance"
                    type="date"
                    value={formData.nextMaintenance}
                    onChange={(e) => handleInputChange('nextMaintenance', e.target.value)}
                    margin="normal"
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Manufacturer"
                    value={formData.manufacturer}
                    onChange={(e) => handleInputChange('manufacturer', e.target.value)}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Model"
                    value={formData.model}
                    onChange={(e) => handleInputChange('model', e.target.value)}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Serial Number"
                    value={formData.serialNumber}
                    onChange={(e) => handleInputChange('serialNumber', e.target.value)}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Purchase Price"
                    type="number"
                    value={formData.purchasePrice}
                    onChange={(e) => handleInputChange('purchasePrice', parseFloat(e.target.value))}
                    margin="normal"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Maintenance Notes"
                    value={formData.maintenanceNotes}
                    onChange={(e) => handleInputChange('maintenanceNotes', e.target.value)}
                    margin="normal"
                    multiline
                    rows={3}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Additional Notes"
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    margin="normal"
                    multiline
                    rows={2}
                  />
                </Grid>
              </Grid>
            </TabPanel>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} variant="contained">
              {editingBed ? 'Update' : 'Add'} Bed
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          <Alert
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            severity={snackbar.severity}
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>

        {/* Speed Dial */}
        <SpeedDial
          ariaLabel="Bed Management Actions"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          icon={<SpeedDialIcon />}
        >
          {speedDialActions.map((action) => (
            <SpeedDialAction
              key={action.name}
              icon={action.icon}
              tooltipTitle={action.name}
              onClick={action.onClick}
            />
          ))}
        </SpeedDial>
      </Box>
    </MainLayout>
  );
};

export default BedManagementPage;