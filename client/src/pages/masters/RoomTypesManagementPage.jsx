import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Grid,
  Alert,
  Snackbar,
  Tooltip,
  Fab,
  InputAdornment,
  Card,
  CardContent,
  Avatar,
  Switch,
  FormControlLabel,
  Divider,
  Tab,
  Tabs,
  Badge,
  LinearProgress,
  Box as MuiBox,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Checkbox,
  FormGroup,
  Slider,
  Rating,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Hotel as RoomIcon,
  KingBed as BedIcon,
  LocalHospital as MedicalIcon,
  AttachMoney as PriceIcon,
  Star as StarIcon,
  Wifi as WifiIcon,
  Tv as TvIcon,
  AcUnit as AcIcon,
  LocalParking as ParkingIcon,
  Restaurant as FoodIcon,
  LocalLaundryService as LaundryIcon,
  Security as SecurityIcon,
  Elevator as ElevatorIcon,
  Accessible as AccessibleIcon,
  Phone as PhoneIcon,
  Business as BusinessIcon,
  Group as GroupIcon,
  SingleBed as SingleBedIcon,
  Weekend as WeekendIcon,
  Favorite as HeartIcon,
  Psychology as PsychologyIcon,
  ChildCare as ChildIcon,
  Elderly as ElderlyIcon,
  GetApp as DownloadIcon,
  Print as PrintIcon,
  Share as ShareIcon,
  Refresh as RefreshIcon,
  MoreVert as MoreIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
} from '@mui/icons-material';

const RoomTypesManagementPage = () => {
  const [roomTypes, setRoomTypes] = useState([]);
  const [filteredRoomTypes, setFilteredRoomTypes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRoomType, setEditingRoomType] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [roomTypeToDelete, setRoomTypeToDelete] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [viewMode, setViewMode] = useState('table');

  const categories = [
    'All', 'General Ward', 'Private Room', 'Semi-Private', 'ICU', 'NICU', 'CCU',
    'Operation Theater', 'Emergency', 'Maternity', 'Pediatric', 'Isolation',
    'VIP Suite', 'Deluxe', 'Executive', 'Recovery', 'Day Care', 'Dialysis'
  ];

  const amenitiesList = [
    { id: 'wifi', label: 'WiFi', icon: <WifiIcon /> },
    { id: 'tv', label: 'Television', icon: <TvIcon /> },
    { id: 'ac', label: 'Air Conditioning', icon: <AcIcon /> },
    { id: 'parking', label: 'Parking', icon: <ParkingIcon /> },
    { id: 'food', label: 'Food Service', icon: <FoodIcon /> },
    { id: 'laundry', label: 'Laundry', icon: <LaundryIcon /> },
    { id: 'security', label: '24/7 Security', icon: <SecurityIcon /> },
    { id: 'elevator', label: 'Elevator Access', icon: <ElevatorIcon /> },
    { id: 'accessible', label: 'Wheelchair Accessible', icon: <AccessibleIcon /> },
    { id: 'phone', label: 'Telephone', icon: <PhoneIcon /> },
  ];

  const specialtyFeatures = [
    { id: 'cardiac_monitor', label: 'Cardiac Monitoring' },
    { id: 'ventilator_ready', label: 'Ventilator Ready' },
    { id: 'isolation_capable', label: 'Isolation Capable' },
    { id: 'surgical_lights', label: 'Surgical Lighting' },
    { id: 'oxygen_supply', label: 'Central Oxygen' },
    { id: 'suction_system', label: 'Suction System' },
    { id: 'nurse_call', label: 'Nurse Call System' },
    { id: 'emergency_power', label: 'Emergency Power' },
  ];

  const sampleRoomTypes = [
    {
      id: 1,
      name: 'Deluxe Private Room',
      code: 'DPR-001',
      category: 'Private Room',
      capacity: 1,
      basePrice: 5000,
      description: 'Luxury private room with premium amenities and personalized care',
      status: 'Active',
      totalRooms: 25,
      availableRooms: 18,
      occupiedRooms: 6,
      blockedRooms: 1,
      avgOccupancyRate: 72,
      avgDailyRevenue: 3600,
      patientSatisfaction: 4.8,
      amenities: ['wifi', 'tv', 'ac', 'food', 'laundry', 'security', 'phone'],
      specialtyFeatures: ['oxygen_supply', 'nurse_call', 'emergency_power'],
      pricing: {
        baseRate: 5000,
        nursingCharges: 800,
        equipmentCharges: 500,
        amenityCharges: 300,
        weekendSurcharge: 10,
        festivalSurcharge: 15,
      },
      roomFeatures: {
        bedType: 'King Size',
        bathrooms: 2,
        attendantSpace: true,
        refrigerator: true,
        microwave: true,
        sofa: true,
        workDesk: true,
        balcony: true,
      },
      operationalDetails: {
        cleaningTime: 45,
        setupTime: 30,
        dischargeTime: 60,
        maintenanceFrequency: 'Weekly',
        lastMaintenance: '2024-09-25',
        nextMaintenance: '2024-10-02',
      },
      createdAt: '2024-01-15',
      updatedAt: '2024-09-25',
    },
    {
      id: 2,
      name: 'ICU - Intensive Care',
      code: 'ICU-001',
      category: 'ICU',
      capacity: 1,
      basePrice: 12000,
      description: 'Critical care unit with advanced life support systems',
      status: 'Active',
      totalRooms: 15,
      availableRooms: 3,
      occupiedRooms: 11,
      blockedRooms: 1,
      avgOccupancyRate: 80,
      avgDailyRevenue: 9600,
      patientSatisfaction: 4.6,
      amenities: ['wifi', 'ac', 'security', 'phone', 'elevator', 'accessible'],
      specialtyFeatures: ['cardiac_monitor', 'ventilator_ready', 'oxygen_supply', 'suction_system', 'nurse_call', 'emergency_power'],
      pricing: {
        baseRate: 12000,
        nursingCharges: 2000,
        equipmentCharges: 3000,
        monitoringCharges: 1500,
        weekendSurcharge: 15,
        festivalSurcharge: 20,
      },
      roomFeatures: {
        bedType: 'Electric ICU Bed',
        bathrooms: 1,
        attendantSpace: false,
        centralMonitoring: true,
        emergencyEquipment: true,
        isolationCapable: true,
      },
      operationalDetails: {
        cleaningTime: 60,
        setupTime: 45,
        dischargeTime: 90,
        maintenanceFrequency: 'Daily',
        lastMaintenance: '2024-09-30',
        nextMaintenance: '2024-10-01',
      },
      createdAt: '2024-01-10',
      updatedAt: '2024-09-30',
    },
    {
      id: 3,
      name: 'General Ward - 4 Bed',
      code: 'GW4-001',
      category: 'General Ward',
      capacity: 4,
      basePrice: 1200,
      description: 'Standard general ward with shared facilities',
      status: 'Active',
      totalRooms: 40,
      availableRooms: 32,
      occupiedRooms: 6,
      blockedRooms: 2,
      avgOccupancyRate: 20,
      avgDailyRevenue: 960,
      patientSatisfaction: 4.2,
      amenities: ['wifi', 'tv', 'food', 'security', 'elevator'],
      specialtyFeatures: ['oxygen_supply', 'nurse_call'],
      pricing: {
        baseRate: 1200,
        nursingCharges: 200,
        equipmentCharges: 100,
        amenityCharges: 50,
        weekendSurcharge: 5,
        festivalSurcharge: 10,
      },
      roomFeatures: {
        bedType: 'Standard Hospital Bed',
        bathrooms: 2,
        attendantSpace: true,
        sharedFacilities: true,
        lockers: 4,
      },
      operationalDetails: {
        cleaningTime: 30,
        setupTime: 15,
        dischargeTime: 30,
        maintenanceFrequency: 'Weekly',
        lastMaintenance: '2024-09-28',
        nextMaintenance: '2024-10-05',
      },
      createdAt: '2024-01-05',
      updatedAt: '2024-09-28',
    },
    {
      id: 4,
      name: 'Semi-Private Twin',
      code: 'SPT-001',
      category: 'Semi-Private',
      capacity: 2,
      basePrice: 3000,
      description: 'Semi-private room with twin beds and shared amenities',
      status: 'Active',
      totalRooms: 30,
      availableRooms: 22,
      occupiedRooms: 7,
      blockedRooms: 1,
      avgOccupancyRate: 27,
      avgDailyRevenue: 1620,
      patientSatisfaction: 4.4,
      amenities: ['wifi', 'tv', 'ac', 'food', 'security', 'phone'],
      specialtyFeatures: ['oxygen_supply', 'nurse_call', 'emergency_power'],
      pricing: {
        baseRate: 3000,
        nursingCharges: 400,
        equipmentCharges: 200,
        amenityCharges: 150,
        weekendSurcharge: 8,
        festivalSurcharge: 12,
      },
      roomFeatures: {
        bedType: 'Semi-Fowler Bed',
        bathrooms: 1,
        attendantSpace: true,
        refrigerator: false,
        sharedTV: true,
        curtainSeparation: true,
      },
      operationalDetails: {
        cleaningTime: 35,
        setupTime: 20,
        dischargeTime: 40,
        maintenanceFrequency: 'Bi-weekly',
        lastMaintenance: '2024-09-20',
        nextMaintenance: '2024-10-04',
      },
      createdAt: '2024-01-12',
      updatedAt: '2024-09-20',
    },
    {
      id: 5,
      name: 'VIP Executive Suite',
      code: 'VIP-001',
      category: 'VIP Suite',
      capacity: 1,
      basePrice: 15000,
      description: 'Premium VIP suite with butler service and luxury amenities',
      status: 'Active',
      totalRooms: 8,
      availableRooms: 6,
      occupiedRooms: 2,
      blockedRooms: 0,
      avgOccupancyRate: 25,
      avgDailyRevenue: 3750,
      patientSatisfaction: 4.9,
      amenities: ['wifi', 'tv', 'ac', 'parking', 'food', 'laundry', 'security', 'phone', 'elevator'],
      specialtyFeatures: ['oxygen_supply', 'nurse_call', 'emergency_power'],
      pricing: {
        baseRate: 15000,
        nursingCharges: 1500,
        equipmentCharges: 800,
        amenityCharges: 2000,
        butlerService: 1000,
        weekendSurcharge: 20,
        festivalSurcharge: 25,
      },
      roomFeatures: {
        bedType: 'Luxury King Bed',
        bathrooms: 2,
        attendantSpace: true,
        livingRoom: true,
        kitchenette: true,
        workDesk: true,
        balcony: true,
        jacuzzi: true,
      },
      operationalDetails: {
        cleaningTime: 90,
        setupTime: 60,
        dischargeTime: 120,
        maintenanceFrequency: 'Daily',
        lastMaintenance: '2024-09-30',
        nextMaintenance: '2024-10-01',
      },
      createdAt: '2024-02-01',
      updatedAt: '2024-09-30',
    },
    {
      id: 6,
      name: 'Maternity Suite',
      code: 'MAT-001',
      category: 'Maternity',
      capacity: 1,
      basePrice: 8000,
      description: 'Specialized maternity room with delivery and recovery facilities',
      status: 'Active',
      totalRooms: 12,
      availableRooms: 9,
      occupiedRooms: 3,
      blockedRooms: 0,
      avgOccupancyRate: 25,
      avgDailyRevenue: 2000,
      patientSatisfaction: 4.7,
      amenities: ['wifi', 'tv', 'ac', 'food', 'security', 'phone', 'accessible'],
      specialtyFeatures: ['oxygen_supply', 'nurse_call', 'emergency_power'],
      pricing: {
        baseRate: 8000,
        nursingCharges: 1200,
        equipmentCharges: 1000,
        specialCareCharges: 800,
        weekendSurcharge: 12,
        festivalSurcharge: 18,
      },
      roomFeatures: {
        bedType: 'Delivery Bed',
        bathrooms: 1,
        attendantSpace: true,
        babyWarmer: true,
        deliveryEquipment: true,
        familySpace: true,
      },
      operationalDetails: {
        cleaningTime: 60,
        setupTime: 40,
        dischargeTime: 90,
        maintenanceFrequency: 'Weekly',
        lastMaintenance: '2024-09-27',
        nextMaintenance: '2024-10-04',
      },
      createdAt: '2024-01-20',
      updatedAt: '2024-09-27',
    },
    {
      id: 7,
      name: 'Pediatric Ward',
      code: 'PED-001',
      category: 'Pediatric',
      capacity: 2,
      basePrice: 4000,
      description: 'Child-friendly pediatric room with family accommodation',
      status: 'Active',
      totalRooms: 18,
      availableRooms: 14,
      occupiedRooms: 3,
      blockedRooms: 1,
      avgOccupancyRate: 22,
      avgDailyRevenue: 1760,
      patientSatisfaction: 4.6,
      amenities: ['wifi', 'tv', 'ac', 'food', 'security', 'phone'],
      specialtyFeatures: ['oxygen_supply', 'nurse_call', 'emergency_power'],
      pricing: {
        baseRate: 4000,
        nursingCharges: 600,
        equipmentCharges: 400,
        specialCareCharges: 300,
        familyAccommodation: 500,
        weekendSurcharge: 10,
        festivalSurcharge: 15,
      },
      roomFeatures: {
        bedType: 'Pediatric Bed',
        bathrooms: 1,
        attendantSpace: true,
        playArea: true,
        familyBed: true,
        childSafeFeatures: true,
      },
      operationalDetails: {
        cleaningTime: 40,
        setupTime: 25,
        dischargeTime: 50,
        maintenanceFrequency: 'Weekly',
        lastMaintenance: '2024-09-26',
        nextMaintenance: '2024-10-03',
      },
      createdAt: '2024-01-18',
      updatedAt: '2024-09-26',
    },
    {
      id: 8,
      name: 'Operation Theater - Major',
      code: 'OT-001',
      category: 'Operation Theater',
      capacity: 1,
      basePrice: 25000,
      description: 'Advanced operation theater for major surgical procedures',
      status: 'Active',
      totalRooms: 6,
      availableRooms: 4,
      occupiedRooms: 1,
      blockedRooms: 1,
      avgOccupancyRate: 33,
      avgDailyRevenue: 8250,
      patientSatisfaction: 4.8,
      amenities: ['ac', 'security', 'emergency_access'],
      specialtyFeatures: ['surgical_lights', 'ventilator_ready', 'oxygen_supply', 'suction_system', 'emergency_power'],
      pricing: {
        baseRate: 25000,
        equipmentCharges: 5000,
        surgicalLights: 2000,
        anesthesiaEquipment: 3000,
        weekendSurcharge: 25,
        festivalSurcharge: 30,
      },
      roomFeatures: {
        surgicalTable: true,
        anesthesiaMachine: true,
        surgicalLights: true,
        monitors: true,
        sterileEnvironment: true,
        climateControl: true,
      },
      operationalDetails: {
        cleaningTime: 120,
        setupTime: 90,
        dischargeTime: 150,
        maintenanceFrequency: 'Daily',
        lastMaintenance: '2024-09-30',
        nextMaintenance: '2024-10-01',
      },
      createdAt: '2024-01-08',
      updatedAt: '2024-09-30',
    },
  ];

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    category: '',
    capacity: 1,
    basePrice: 0,
    description: '',
    status: 'Active',
    amenities: [],
    specialtyFeatures: [],
    pricing: {
      baseRate: 0,
      nursingCharges: 0,
      equipmentCharges: 0,
      amenityCharges: 0,
      weekendSurcharge: 0,
      festivalSurcharge: 0,
    },
    roomFeatures: {
      bedType: '',
      bathrooms: 1,
      attendantSpace: false,
    },
    operationalDetails: {
      cleaningTime: 30,
      setupTime: 15,
      dischargeTime: 30,
      maintenanceFrequency: 'Weekly',
    },
  });

  useEffect(() => {
    loadRoomTypes();
  }, []);

  useEffect(() => {
    filterRoomTypes();
  }, [roomTypes, searchQuery, categoryFilter, statusFilter]);

  const loadRoomTypes = () => {
    setLoading(true);
    setTimeout(() => {
      setRoomTypes(sampleRoomTypes);
      setLoading(false);
    }, 1000);
  };

  const filterRoomTypes = () => {
    let filtered = roomTypes;

    if (searchQuery) {
      filtered = filtered.filter(roomType =>
        roomType.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        roomType.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        roomType.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (categoryFilter !== 'All') {
      filtered = filtered.filter(roomType => roomType.category === categoryFilter);
    }

    if (statusFilter !== 'All') {
      filtered = filtered.filter(roomType => roomType.status === statusFilter);
    }

    setFilteredRoomTypes(filtered);
  };

  const handleAddNew = () => {
    setEditingRoomType(null);
    setFormData({
      name: '',
      code: '',
      category: '',
      capacity: 1,
      basePrice: 0,
      description: '',
      status: 'Active',
      amenities: [],
      specialtyFeatures: [],
      pricing: {
        baseRate: 0,
        nursingCharges: 0,
        equipmentCharges: 0,
        amenityCharges: 0,
        weekendSurcharge: 0,
        festivalSurcharge: 0,
      },
      roomFeatures: {
        bedType: '',
        bathrooms: 1,
        attendantSpace: false,
      },
      operationalDetails: {
        cleaningTime: 30,
        setupTime: 15,
        dischargeTime: 30,
        maintenanceFrequency: 'Weekly',
      },
    });
    setTabValue(0);
    setDialogOpen(true);
  };

  const handleEdit = (roomType) => {
    setEditingRoomType(roomType);
    setFormData({
      name: roomType.name,
      code: roomType.code,
      category: roomType.category,
      capacity: roomType.capacity,
      basePrice: roomType.basePrice,
      description: roomType.description,
      status: roomType.status,
      amenities: roomType.amenities || [],
      specialtyFeatures: roomType.specialtyFeatures || [],
      pricing: roomType.pricing || {
        baseRate: roomType.basePrice,
        nursingCharges: 0,
        equipmentCharges: 0,
        amenityCharges: 0,
        weekendSurcharge: 0,
        festivalSurcharge: 0,
      },
      roomFeatures: roomType.roomFeatures || {
        bedType: '',
        bathrooms: 1,
        attendantSpace: false,
      },
      operationalDetails: roomType.operationalDetails || {
        cleaningTime: 30,
        setupTime: 15,
        dischargeTime: 30,
        maintenanceFrequency: 'Weekly',
      },
    });
    setTabValue(0);
    setDialogOpen(true);
  };

  const handleSave = () => {
    const roomTypeData = {
      ...formData,
      id: editingRoomType ? editingRoomType.id : Date.now(),
      totalRooms: 0,
      availableRooms: 0,
      occupiedRooms: 0,
      blockedRooms: 0,
      avgOccupancyRate: 0,
      avgDailyRevenue: 0,
      patientSatisfaction: 0,
      createdAt: editingRoomType ? editingRoomType.createdAt : new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    };

    if (editingRoomType) {
      setRoomTypes(roomTypes.map(rt => rt.id === editingRoomType.id ? roomTypeData : rt));
      setSnackbar({ open: true, message: 'Room type updated successfully!', severity: 'success' });
    } else {
      setRoomTypes([...roomTypes, roomTypeData]);
      setSnackbar({ open: true, message: 'Room type created successfully!', severity: 'success' });
    }

    setDialogOpen(false);
  };

  const handleDelete = (roomType) => {
    setRoomTypeToDelete(roomType);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    setRoomTypes(roomTypes.filter(rt => rt.id !== roomTypeToDelete.id));
    setSnackbar({ open: true, message: 'Room type deleted successfully!', severity: 'success' });
    setDeleteDialogOpen(false);
    setRoomTypeToDelete(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'success';
      case 'Inactive': return 'default';
      case 'Maintenance': return 'warning';
      default: return 'default';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'ICU': return <MedicalIcon />;
      case 'Operation Theater': return <BusinessIcon />;
      case 'Maternity': return <ChildIcon />;
      case 'Pediatric': return <ChildIcon />;
      case 'VIP Suite': return <StarIcon />;
      case 'Private Room': return <SingleBedIcon />;
      default: return <RoomIcon />;
    }
  };

  const calculateTotalPrice = (pricing) => {
    return Object.values(pricing).reduce((sum, value) => {
      const numValue = typeof value === 'number' ? value : 0;
      return sum + numValue;
    }, 0);
  };

  const renderTabContent = () => {
    switch (tabValue) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Room Type Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Room Code"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                >
                  {categories.slice(1).map((category) => (
                    <MenuItem key={category} value={category}>{category}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Capacity (Number of Beds)"
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 1 })}
                InputProps={{ inputProps: { min: 1, max: 10 } }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Base Price per Day"
                type="number"
                value={formData.basePrice}
                onChange={(e) => setFormData({ ...formData, basePrice: parseFloat(e.target.value) || 0 })}
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Inactive">Inactive</MenuItem>
                  <MenuItem value="Maintenance">Under Maintenance</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                multiline
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Base Rate"
                type="number"
                value={formData.pricing.baseRate}
                onChange={(e) => setFormData({
                  ...formData,
                  pricing: { ...formData.pricing, baseRate: parseFloat(e.target.value) || 0 }
                })}
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Nursing Charges"
                type="number"
                value={formData.pricing.nursingCharges}
                onChange={(e) => setFormData({
                  ...formData,
                  pricing: { ...formData.pricing, nursingCharges: parseFloat(e.target.value) || 0 }
                })}
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Equipment Charges"
                type="number"
                value={formData.pricing.equipmentCharges}
                onChange={(e) => setFormData({
                  ...formData,
                  pricing: { ...formData.pricing, equipmentCharges: parseFloat(e.target.value) || 0 }
                })}
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Amenity Charges"
                type="number"
                value={formData.pricing.amenityCharges}
                onChange={(e) => setFormData({
                  ...formData,
                  pricing: { ...formData.pricing, amenityCharges: parseFloat(e.target.value) || 0 }
                })}
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Weekend Surcharge (%)"
                type="number"
                value={formData.pricing.weekendSurcharge}
                onChange={(e) => setFormData({
                  ...formData,
                  pricing: { ...formData.pricing, weekendSurcharge: parseFloat(e.target.value) || 0 }
                })}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                  inputProps: { min: 0, max: 100 }
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Festival Surcharge (%)"
                type="number"
                value={formData.pricing.festivalSurcharge}
                onChange={(e) => setFormData({
                  ...formData,
                  pricing: { ...formData.pricing, festivalSurcharge: parseFloat(e.target.value) || 0 }
                })}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                  inputProps: { min: 0, max: 100 }
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Total Price Calculation
                  </Typography>
                  <Typography variant="h4" color="primary">
                    ₹{calculateTotalPrice(formData.pricing).toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Per day (excluding surcharges)
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Amenities & Facilities
              </Typography>
              <FormGroup>
                <Grid container spacing={2}>
                  {amenitiesList.map((amenity) => (
                    <Grid item xs={12} sm={6} md={4} key={amenity.id}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={formData.amenities.includes(amenity.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormData({
                                  ...formData,
                                  amenities: [...formData.amenities, amenity.id]
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  amenities: formData.amenities.filter(a => a !== amenity.id)
                                });
                              }
                            }}
                          />
                        }
                        label={
                          <Box display="flex" alignItems="center" gap={1}>
                            {amenity.icon}
                            {amenity.label}
                          </Box>
                        }
                      />
                    </Grid>
                  ))}
                </Grid>
              </FormGroup>
            </Grid>
            <Grid item xs={12}>
              <Divider />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Specialty Features
              </Typography>
              <FormGroup>
                <Grid container spacing={2}>
                  {specialtyFeatures.map((feature) => (
                    <Grid item xs={12} sm={6} md={4} key={feature.id}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={formData.specialtyFeatures.includes(feature.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormData({
                                  ...formData,
                                  specialtyFeatures: [...formData.specialtyFeatures, feature.id]
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  specialtyFeatures: formData.specialtyFeatures.filter(f => f !== feature.id)
                                });
                              }
                            }}
                          />
                        }
                        label={feature.label}
                      />
                    </Grid>
                  ))}
                </Grid>
              </FormGroup>
            </Grid>
            <Grid item xs={12}>
              <Divider />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Bed Type"
                value={formData.roomFeatures.bedType}
                onChange={(e) => setFormData({
                  ...formData,
                  roomFeatures: { ...formData.roomFeatures, bedType: e.target.value }
                })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Number of Bathrooms"
                type="number"
                value={formData.roomFeatures.bathrooms}
                onChange={(e) => setFormData({
                  ...formData,
                  roomFeatures: { ...formData.roomFeatures, bathrooms: parseInt(e.target.value) || 1 }
                })}
                InputProps={{ inputProps: { min: 1, max: 5 } }}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.roomFeatures.attendantSpace}
                    onChange={(e) => setFormData({
                      ...formData,
                      roomFeatures: { ...formData.roomFeatures, attendantSpace: e.target.checked }
                    })}
                  />
                }
                label="Attendant Space Available"
              />
            </Grid>
          </Grid>
        );

      case 3:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Cleaning Time (minutes)"
                type="number"
                value={formData.operationalDetails.cleaningTime}
                onChange={(e) => setFormData({
                  ...formData,
                  operationalDetails: { ...formData.operationalDetails, cleaningTime: parseInt(e.target.value) || 30 }
                })}
                InputProps={{ inputProps: { min: 15, max: 180 } }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Setup Time (minutes)"
                type="number"
                value={formData.operationalDetails.setupTime}
                onChange={(e) => setFormData({
                  ...formData,
                  operationalDetails: { ...formData.operationalDetails, setupTime: parseInt(e.target.value) || 15 }
                })}
                InputProps={{ inputProps: { min: 10, max: 120 } }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Discharge Time (minutes)"
                type="number"
                value={formData.operationalDetails.dischargeTime}
                onChange={(e) => setFormData({
                  ...formData,
                  operationalDetails: { ...formData.operationalDetails, dischargeTime: parseInt(e.target.value) || 30 }
                })}
                InputProps={{ inputProps: { min: 15, max: 180 } }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Maintenance Frequency</InputLabel>
                <Select
                  value={formData.operationalDetails.maintenanceFrequency}
                  onChange={(e) => setFormData({
                    ...formData,
                    operationalDetails: { ...formData.operationalDetails, maintenanceFrequency: e.target.value }
                  })}
                >
                  <MenuItem value="Daily">Daily</MenuItem>
                  <MenuItem value="Weekly">Weekly</MenuItem>
                  <MenuItem value="Bi-weekly">Bi-weekly</MenuItem>
                  <MenuItem value="Monthly">Monthly</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Operational Summary
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6} md={3}>
                      <Typography variant="body2" color="text.secondary">
                        Total Turnaround Time
                      </Typography>
                      <Typography variant="h6">
                        {formData.operationalDetails.cleaningTime + formData.operationalDetails.setupTime + formData.operationalDetails.dischargeTime} min
                      </Typography>
                    </Grid>
                    <Grid item xs={6} md={3}>
                      <Typography variant="body2" color="text.secondary">
                        Daily Maintenance
                      </Typography>
                      <Typography variant="h6">
                        {formData.operationalDetails.cleaningTime} min
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          Room Types Management
        </Typography>
        <Box display="flex" gap={2}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadRoomTypes}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddNew}
          >
            Add Room Type
          </Button>
        </Box>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" color="primary">
                    {roomTypes.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Room Types
                  </Typography>
                </Box>
                <RoomIcon color="primary" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" color="success.main">
                    {roomTypes.reduce((sum, rt) => sum + rt.totalRooms, 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Rooms
                  </Typography>
                </Box>
                <BedIcon color="success" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" color="info.main">
                    {Math.round(roomTypes.reduce((sum, rt) => sum + rt.avgOccupancyRate, 0) / roomTypes.length || 0)}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Avg Occupancy
                  </Typography>
                </Box>
                <GroupIcon color="info" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" color="warning.main">
                    ₹{(roomTypes.reduce((sum, rt) => sum + rt.avgDailyRevenue, 0) / 1000).toFixed(0)}K
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Daily Revenue
                  </Typography>
                </Box>
                <PriceIcon color="warning" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Search room types..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                {categories.map((category) => (
                  <MenuItem key={category} value={category}>{category}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="All">All</MenuItem>
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
                <MenuItem value="Maintenance">Maintenance</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<FilterIcon />}
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('All');
                setStatusFilter('All');
              }}
            >
              Clear
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Table */}
      <Paper>
        {loading && <LinearProgress />}
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Room Type</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Capacity</TableCell>
                <TableCell>Base Price</TableCell>
                <TableCell>Total Rooms</TableCell>
                <TableCell>Occupancy</TableCell>
                <TableCell>Revenue</TableCell>
                <TableCell>Rating</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredRoomTypes
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((roomType) => (
                  <TableRow key={roomType.id} hover>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={2}>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          {getCategoryIcon(roomType.category)}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" fontWeight="bold">
                            {roomType.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {roomType.code}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={roomType.category}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <BedIcon fontSize="small" />
                        {roomType.capacity}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight="bold">
                        ₹{roomType.basePrice.toLocaleString()}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        per day
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="subtitle2" fontWeight="bold">
                          {roomType.totalRooms}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          A:{roomType.availableRooms} O:{roomType.occupiedRooms} B:{roomType.blockedRooms}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="subtitle2" fontWeight="bold">
                          {roomType.avgOccupancyRate}%
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={roomType.avgOccupancyRate}
                          sx={{ width: 60, mt: 0.5 }}
                        />
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight="bold" color="success.main">
                        ₹{(roomType.avgDailyRevenue / 1000).toFixed(1)}K
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        daily avg
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Rating value={roomType.patientSatisfaction} readOnly size="small" />
                        <Typography variant="body2">
                          {roomType.patientSatisfaction}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={roomType.status}
                        color={getStatusColor(roomType.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Box display="flex" gap={1}>
                        <Tooltip title="Edit">
                          <IconButton
                            size="small"
                            onClick={() => handleEdit(roomType)}
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDelete(roomType)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={filteredRoomTypes.length}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </Paper>

      {/* Add/Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          {editingRoomType ? 'Edit Room Type' : 'Add New Room Type'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Tabs
              value={tabValue}
              onChange={(e, newValue) => setTabValue(newValue)}
              sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}
            >
              <Tab label="Basic Information" />
              <Tab label="Pricing & Charges" />
              <Tab label="Amenities & Features" />
              <Tab label="Operations" />
            </Tabs>
            {renderTabContent()}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>
            {editingRoomType ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the room type "{roomTypeToDelete?.name}"?
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={confirmDelete}>
            Delete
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
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default RoomTypesManagementPage;