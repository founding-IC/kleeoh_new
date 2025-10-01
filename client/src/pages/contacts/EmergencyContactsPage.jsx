import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Avatar,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  Divider,
  Tooltip,
  Badge,
  Paper,
  InputAdornment,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
  Snackbar,
  Switch,
  FormControlLabel,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Fab,
  SpeedDial,
  SpeedDialIcon,
  SpeedDialAction
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Warning as EmergencyIcon,
  Person as PersonIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Call as CallIcon,
  Message as MessageIcon,
  LocationOn as LocationIcon,
  Schedule as ScheduleIcon,
  Warning as WarningIcon,
  Flag as PriorityIcon,
  Speed as SpeedIcon,
  AccessTime as TimeIcon,
  Verified as VerifiedIcon,
  NotificationImportant as NotificationIcon,
  Security as SecurityIcon,
  FireExtinguisher as FireIcon,
  Shield as PoliceIcon,
  LocalHospital as MedicalIcon,
  Build as TechnicalIcon,
  Business as AdminIcon,
  ElectricalServices as UtilitiesIcon,
  Gavel as RegulatoryIcon,
  ExpandMore as ExpandMoreIcon,
  Print as PrintIcon,
  Share as ShareIcon,
  Refresh as RefreshIcon,
  CheckCircle as VerifyIcon,
  QuestionMark as TestIcon,
  History as HistoryIcon
} from '@mui/icons-material';

const EmergencyContactsPage = () => {
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedContact, setSelectedContact] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState('view'); // 'view', 'edit', 'create', 'test'
  const [anchorEl, setAnchorEl] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('priority');
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [emergencyProtocolDialog, setEmergencyProtocolDialog] = useState(false);
  const [testCallDialog, setTestCallDialog] = useState(false);
  const [statistics, setStatistics] = useState({
    total: 0,
    medical: 0,
    fire: 0,
    police: 0,
    technical: 0,
    available_24x7: 0,
    verified_today: 0,
    avg_response_time: 0
  });

  // Mock data for development
  useEffect(() => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      const mockEmergencyContacts = [
        {
          id: 1,
          contact: {
            id: 4,
            display_name: 'Emergency Fire Department',
            organization_name: 'Ahmedabad Fire Department',
            mobile_primary: '101',
            phone_office: '079-26302101',
            email_primary: 'control@amdfire.gov.in',
            verified: true,
            status: 'active'
          },
          emergency_type: 'fire',
          priority_level: 1,
          available_24x7: true,
          availability_schedule: { type: '24x7' },
          expected_response_time: 'immediate',
          escalation_time: 5,
          contact_methods: ['mobile', 'phone', 'radio'],
          emergency_numbers: ['101', '079-26302101'],
          contact_protocol: 'Call immediately for any fire emergency. Provide exact location, nature of fire, and casualties if any.',
          escalation_protocol: 'If no response in 5 minutes, call backup number and inform hospital administration.',
          special_instructions: 'Always have building evacuation plan ready. Inform about any chemical storage or special hazards.',
          coverage_areas: ['entire_facility', 'surrounding_area'],
          location_restrictions: [],
          last_contacted: '2024-09-20',
          average_response_time: 8,
          total_emergency_calls: 15,
          successful_responses: 14,
          status: 'active',
          last_verified: '2024-09-27',
          verification_frequency: 'monthly'
        },
        {
          id: 2,
          contact: {
            id: 5,
            display_name: 'Emergency Police',
            organization_name: 'Gujarat Police',
            mobile_primary: '100',
            phone_office: '079-23259909',
            email_primary: 'control@gujaratpolice.gov.in',
            verified: true,
            status: 'active'
          },
          emergency_type: 'police',
          priority_level: 1,
          available_24x7: true,
          availability_schedule: { type: '24x7' },
          expected_response_time: 'immediate',
          escalation_time: 10,
          contact_methods: ['mobile', 'phone'],
          emergency_numbers: ['100', '079-23259909'],
          contact_protocol: 'Call for security incidents, criminal activity, or law enforcement needs.',
          escalation_protocol: 'If no response in 10 minutes, call district police station directly.',
          special_instructions: 'Provide exact location, nature of incident, and number of people involved.',
          coverage_areas: ['entire_facility', 'surrounding_area'],
          location_restrictions: [],
          last_contacted: '2024-09-15',
          average_response_time: 15,
          total_emergency_calls: 8,
          successful_responses: 8,
          status: 'active',
          last_verified: '2024-09-26',
          verification_frequency: 'monthly'
        },
        {
          id: 3,
          contact: {
            id: 6,
            display_name: 'Dr. Emergency Coordinator',
            display_name: 'Dr. Rajesh Kumar',
            organization_name: 'Kleeoh Medical Center',
            mobile_primary: '+91-9876543210',
            email_primary: 'emergency@kleeoh.com',
            verified: true,
            status: 'active'
          },
          emergency_type: 'medical',
          priority_level: 1,
          available_24x7: true,
          availability_schedule: {
            type: 'scheduled',
            monday: { start: '00:00', end: '23:59' },
            tuesday: { start: '00:00', end: '23:59' },
            wednesday: { start: '00:00', end: '23:59' },
            thursday: { start: '00:00', end: '23:59' },
            friday: { start: '00:00', end: '23:59' },
            saturday: { start: '00:00', end: '23:59' },
            sunday: { start: '00:00', end: '23:59' }
          },
          backup_contact_id: 7,
          expected_response_time: '5 minutes',
          escalation_time: 15,
          contact_methods: ['mobile', 'whatsapp', 'hospital_pager'],
          emergency_numbers: ['+91-9876543210', 'ext-911'],
          contact_protocol: 'Primary contact for all medical emergencies within the facility.',
          escalation_protocol: 'If unavailable, contact backup emergency coordinator or duty doctor.',
          special_instructions: 'Coordinate with nursing staff and arrange for additional medical personnel if needed.',
          coverage_areas: ['ICU', 'emergency_ward', 'OPD', 'general_wards'],
          location_restrictions: [],
          last_contacted: '2024-09-26',
          average_response_time: 5,
          total_emergency_calls: 32,
          successful_responses: 31,
          status: 'active',
          last_verified: '2024-09-27',
          verification_frequency: 'weekly'
        },
        {
          id: 4,
          contact: {
            id: 8,
            display_name: 'IT Support Emergency',
            organization_name: 'TechCare Solutions',
            mobile_primary: '+91-9876543220',
            phone_office: '079-26701234',
            email_primary: 'emergency@techcare.com',
            verified: true,
            status: 'active'
          },
          emergency_type: 'technical',
          priority_level: 2,
          available_24x7: false,
          availability_schedule: {
            type: 'business_hours',
            monday: { start: '09:00', end: '18:00' },
            tuesday: { start: '09:00', end: '18:00' },
            wednesday: { start: '09:00', end: '18:00' },
            thursday: { start: '09:00', end: '18:00' },
            friday: { start: '09:00', end: '18:00' },
            saturday: { start: '09:00', end: '14:00' },
            sunday: { start: 'closed', end: 'closed' }
          },
          expected_response_time: '30 minutes',
          escalation_time: 60,
          contact_methods: ['mobile', 'email', 'remote_access'],
          emergency_numbers: ['+91-9876543220'],
          contact_protocol: 'For critical IT system failures affecting patient care or hospital operations.',
          escalation_protocol: 'If no response in 1 hour, contact backup IT vendor or internal IT staff.',
          special_instructions: 'Provide system details, error messages, and impact on patient care.',
          coverage_areas: ['server_room', 'networking', 'medical_devices', 'computers'],
          location_restrictions: [],
          last_contacted: '2024-09-18',
          average_response_time: 25,
          total_emergency_calls: 12,
          successful_responses: 11,
          status: 'active',
          last_verified: '2024-09-25',
          verification_frequency: 'monthly'
        },
        {
          id: 5,
          contact: {
            id: 9,
            display_name: 'Utilities Emergency',
            organization_name: 'Gujarat Electricity Board',
            mobile_primary: '1912',
            phone_office: '079-26300100',
            email_primary: 'emergency@geb.com',
            verified: true,
            status: 'active'
          },
          emergency_type: 'utilities',
          priority_level: 2,
          available_24x7: true,
          availability_schedule: { type: '24x7' },
          expected_response_time: '2 hours',
          escalation_time: 120,
          contact_methods: ['mobile', 'phone'],
          emergency_numbers: ['1912', '079-26300100'],
          contact_protocol: 'For power outages, electrical faults, or utility emergencies.',
          escalation_protocol: 'If no response in 2 hours, contact local utilities office directly.',
          special_instructions: 'Mention that it is a hospital facility requiring priority restoration.',
          coverage_areas: ['electrical_systems', 'backup_power', 'utilities'],
          location_restrictions: [],
          last_contacted: '2024-09-10',
          average_response_time: 90,
          total_emergency_calls: 6,
          successful_responses: 6,
          status: 'active',
          last_verified: '2024-09-24',
          verification_frequency: 'quarterly'
        }
      ];

      setEmergencyContacts(mockEmergencyContacts);
      setFilteredContacts(mockEmergencyContacts);

      // Calculate statistics
      const stats = {
        total: mockEmergencyContacts.length,
        medical: mockEmergencyContacts.filter(c => c.emergency_type === 'medical').length,
        fire: mockEmergencyContacts.filter(c => c.emergency_type === 'fire').length,
        police: mockEmergencyContacts.filter(c => c.emergency_type === 'police').length,
        technical: mockEmergencyContacts.filter(c => c.emergency_type === 'technical').length,
        available_24x7: mockEmergencyContacts.filter(c => c.available_24x7).length,
        verified_today: mockEmergencyContacts.filter(c =>
          c.last_verified && new Date(c.last_verified) > new Date(Date.now() - 24 * 60 * 60 * 1000)
        ).length,
        avg_response_time: Math.round(
          mockEmergencyContacts.reduce((sum, c) => sum + (c.average_response_time || 0), 0) / mockEmergencyContacts.length
        )
      };
      setStatistics(stats);
      setLoading(false);
    }, 1000);
  }, []);

  // Filter and search functionality
  useEffect(() => {
    let filtered = emergencyContacts;

    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(contact => contact.emergency_type === filterType);
    }

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(contact =>
        contact.contact.display_name.toLowerCase().includes(query) ||
        contact.emergency_type.toLowerCase().includes(query) ||
        contact.contact.organization_name?.toLowerCase().includes(query) ||
        contact.emergency_numbers.some(num => num.includes(query))
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'priority':
          return a.priority_level - b.priority_level;
        case 'response_time':
          return (a.average_response_time || 999) - (b.average_response_time || 999);
        case 'last_contacted':
          return new Date(b.last_contacted || 0) - new Date(a.last_contacted || 0);
        case 'name':
          return a.contact.display_name.localeCompare(b.contact.display_name);
        case 'type':
          return a.emergency_type.localeCompare(b.emergency_type);
        default:
          return 0;
      }
    });

    setFilteredContacts(filtered);
  }, [emergencyContacts, searchQuery, filterType, sortBy]);

  const handleTabChange = (event, newValue) => {
    setSelectedTab(newValue);
    const types = ['all', 'medical', 'fire', 'police', 'technical', 'utilities'];
    setFilterType(types[newValue]);
  };

  const handleContactClick = (contact) => {
    setSelectedContact(contact);
    setDialogMode('view');
    setDialogOpen(true);
  };

  const handleEmergencyCall = (contact) => {
    // In a real application, this might integrate with a phone system
    setSnackbar({
      open: true,
      message: `Calling ${contact.contact.display_name} at ${contact.emergency_numbers[0]}`,
      severity: 'info'
    });

    // Log the emergency call
    const updatedContacts = emergencyContacts.map(c =>
      c.id === contact.id
        ? {
            ...c,
            last_contacted: new Date().toISOString().split('T')[0],
            total_emergency_calls: (c.total_emergency_calls || 0) + 1
          }
        : c
    );
    setEmergencyContacts(updatedContacts);
  };

  const handleTestContact = (contact) => {
    setSelectedContact(contact);
    setTestCallDialog(true);
  };

  const getEmergencyIcon = (type) => {
    switch (type) {
      case 'medical':
        return <MedicalIcon />;
      case 'fire':
        return <FireIcon />;
      case 'police':
        return <PoliceIcon />;
      case 'technical':
        return <TechnicalIcon />;
      case 'administrative':
        return <AdminIcon />;
      case 'utilities':
        return <UtilitiesIcon />;
      case 'regulatory':
        return <RegulatoryIcon />;
      case 'security':
        return <SecurityIcon />;
      default:
        return <EmergencyIcon />;
    }
  };

  const getEmergencyTypeColor = (type) => {
    switch (type) {
      case 'medical':
        return 'error';
      case 'fire':
        return 'warning';
      case 'police':
        return 'primary';
      case 'technical':
        return 'info';
      case 'utilities':
        return 'secondary';
      default:
        return 'default';
    }
  };

  const getPriorityColor = (level) => {
    switch (level) {
      case 1:
        return 'error';
      case 2:
        return 'warning';
      case 3:
        return 'info';
      default:
        return 'default';
    }
  };

  const formatResponseTime = (minutes) => {
    if (minutes < 60) {
      return `${minutes} min`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
    }
  };

  const EmergencyContactCard = ({ contact }) => (
    <Card
      sx={{
        mb: 2,
        border: contact.priority_level === 1 ? '2px solid' : '1px solid',
        borderColor: contact.priority_level === 1 ? 'error.main' : 'divider',
        position: 'relative',
        '&:hover': {
          boxShadow: 6,
          transform: 'translateY(-2px)',
          transition: 'all 0.3s ease-in-out'
        }
      }}
    >
      {/* Priority Indicator */}
      {contact.priority_level === 1 && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: 4,
            bgcolor: 'error.main',
            borderRadius: '4px 4px 0 0'
          }}
        />
      )}

      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3 }}>
          {/* Emergency Type Icon */}
          <Badge
            badgeContent={contact.available_24x7 ? '24/7' : null}
            color="success"
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          >
            <Avatar
              sx={{
                width: 60,
                height: 60,
                bgcolor: getEmergencyTypeColor(contact.emergency_type) + '.main'
              }}
            >
              {getEmergencyIcon(contact.emergency_type)}
            </Avatar>
          </Badge>

          {/* Contact Information */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Typography variant="h6" fontWeight={600}>
                {contact.contact.display_name}
              </Typography>
              <Chip
                label={`Priority ${contact.priority_level}`}
                size="small"
                color={getPriorityColor(contact.priority_level)}
                variant="filled"
              />
              {contact.contact.verified && (
                <Chip
                  icon={<VerifiedIcon />}
                  label="Verified"
                  size="small"
                  color="success"
                  variant="outlined"
                />
              )}
            </Box>

            <Typography variant="body1" color="text.secondary" gutterBottom>
              {contact.contact.organization_name}
            </Typography>

            <Box sx={{ display: 'flex', gap: 3, mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <PhoneIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="body2">
                  {contact.emergency_numbers.join(', ')}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <TimeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="body2">
                  {contact.expected_response_time}
                </Typography>
              </Box>
            </Box>

            {/* Coverage Areas */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                Coverage Areas:
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                {contact.coverage_areas.slice(0, 3).map((area, index) => (
                  <Chip
                    key={index}
                    label={area.replace(/_/g, ' ')}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: '0.7rem', textTransform: 'capitalize' }}
                  />
                ))}
                {contact.coverage_areas.length > 3 && (
                  <Chip
                    label={`+${contact.coverage_areas.length - 3}`}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: '0.7rem' }}
                  />
                )}
              </Box>
            </Box>

            {/* Performance Metrics */}
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" color="primary">
                    {formatResponseTime(contact.average_response_time)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Avg Response
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" color="success.main">
                    {contact.successful_responses}/{contact.total_emergency_calls}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Success Rate
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" color="info.main">
                    {contact.last_contacted ?
                      new Date(contact.last_contacted).toLocaleDateString() : 'Never'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Last Contact
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>

          {/* Action Buttons */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Button
              variant="contained"
              color="error"
              startIcon={<CallIcon />}
              onClick={() => handleEmergencyCall(contact)}
              sx={{ minWidth: 120 }}
            >
              Emergency Call
            </Button>
            <Button
              variant="outlined"
              startIcon={<TestIcon />}
              onClick={() => handleTestContact(contact)}
              size="small"
            >
              Test
            </Button>
            <Button
              variant="text"
              onClick={() => handleContactClick(contact)}
              size="small"
            >
              Details
            </Button>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  const EmergencyProtocolDialog = () => (
    <Dialog
      open={emergencyProtocolDialog}
      onClose={() => setEmergencyProtocolDialog(false)}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
        🚨 Emergency Response Protocol
      </DialogTitle>
      <DialogContent>
        <Stepper orientation="vertical">
          <Step active>
            <StepLabel>
              <Typography variant="h6">Assess the Emergency</Typography>
            </StepLabel>
            <StepContent>
              <Typography>
                • Determine the type and severity of the emergency
                <br />
                • Ensure personal and patient safety first
                <br />
                • Gather essential information (location, nature, casualties)
              </Typography>
            </StepContent>
          </Step>
          <Step active>
            <StepLabel>
              <Typography variant="h6">Contact Primary Emergency Service</Typography>
            </StepLabel>
            <StepContent>
              <Typography>
                • Use the emergency contact list below
                <br />
                • Call the appropriate service based on emergency type
                <br />
                • Provide clear, concise information
              </Typography>
            </StepContent>
          </Step>
          <Step active>
            <StepLabel>
              <Typography variant="h6">Follow Escalation Protocol</Typography>
            </StepLabel>
            <StepContent>
              <Typography>
                • If no response within specified time, escalate
                <br />
                • Contact backup services or supervisors
                <br />
                • Document all contacts and response times
              </Typography>
            </StepContent>
          </Step>
          <Step active>
            <StepLabel>
              <Typography variant="h6">Coordinate Response</Typography>
            </StepLabel>
            <StepContent>
              <Typography>
                • Coordinate with arriving emergency services
                <br />
                • Provide necessary facility access and information
                <br />
                • Follow up on emergency resolution
              </Typography>
            </StepContent>
          </Step>
        </Stepper>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setEmergencyProtocolDialog(false)}>
          Close
        </Button>
        <Button variant="contained" startIcon={<PrintIcon />}>
          Print Protocol
        </Button>
      </DialogActions>
    </Dialog>
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" gutterBottom fontWeight={600} color="error.main">
              🚨 Emergency Contacts
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Critical emergency response contacts with 24/7 availability and escalation protocols
            </Typography>
          </Box>
          <Button
            variant="contained"
            color="error"
            startIcon={<EmergencyIcon />}
            onClick={() => setEmergencyProtocolDialog(true)}
            size="large"
          >
            Emergency Protocol
          </Button>
        </Box>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={12/7}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'error.light', color: 'white' }}>
            <Typography variant="h3" fontWeight="bold">{statistics.total}</Typography>
            <Typography variant="caption">Total Contacts</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={12/7}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h3" color="error.main">{statistics.medical}</Typography>
            <Typography variant="caption" color="text.secondary">Medical</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={12/7}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h3" color="warning.main">{statistics.fire}</Typography>
            <Typography variant="caption" color="text.secondary">Fire</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={12/7}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h3" color="primary.main">{statistics.police}</Typography>
            <Typography variant="caption" color="text.secondary">Police</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={12/7}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h3" color="info.main">{statistics.technical}</Typography>
            <Typography variant="caption" color="text.secondary">Technical</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={12/7}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h3" color="success.main">{statistics.available_24x7}</Typography>
            <Typography variant="caption" color="text.secondary">24/7 Available</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={12/7}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h3" color="secondary.main">{statistics.avg_response_time}m</Typography>
            <Typography variant="caption" color="text.secondary">Avg Response</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Search and Controls */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Search emergency contacts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Sort By</InputLabel>
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                label="Sort By"
              >
                <MenuItem value="priority">Priority Level</MenuItem>
                <MenuItem value="response_time">Response Time</MenuItem>
                <MenuItem value="last_contacted">Last Contacted</MenuItem>
                <MenuItem value="name">Name</MenuItem>
                <MenuItem value="type">Emergency Type</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  setSelectedContact(null);
                  setDialogMode('create');
                  setDialogOpen(true);
                }}
                fullWidth
              >
                Add Emergency Contact
              </Button>
              <IconButton>
                <RefreshIcon />
              </IconButton>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Tabs for filtering */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={selectedTab}
          onChange={handleTabChange}
          variant="fullWidth"
          textColor="primary"
          indicatorColor="primary"
        >
          <Tab label={`All (${statistics.total})`} />
          <Tab label={`Medical (${statistics.medical})`} />
          <Tab label={`Fire (${statistics.fire})`} />
          <Tab label={`Police (${statistics.police})`} />
          <Tab label={`Technical (${statistics.technical})`} />
          <Tab label="Utilities" />
        </Tabs>
      </Paper>

      {/* Emergency Contacts List */}
      <Box>
        {loading ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography>Loading emergency contacts...</Typography>
          </Box>
        ) : filteredContacts.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <EmergencyIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No emergency contacts found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {searchQuery ? 'Try adjusting your search criteria' : 'Start by adding emergency contacts for your facility'}
            </Typography>
            <Button
              variant="contained"
              color="error"
              startIcon={<AddIcon />}
              onClick={() => {
                setSelectedContact(null);
                setDialogMode('create');
                setDialogOpen(true);
              }}
              sx={{ mt: 2 }}
            >
              Add First Emergency Contact
            </Button>
          </Paper>
        ) : (
          <Box>
            {filteredContacts.map((contact) => (
              <EmergencyContactCard key={contact.id} contact={contact} />
            ))}
          </Box>
        )}
      </Box>

      {/* Emergency Protocol Dialog */}
      <EmergencyProtocolDialog />

      {/* Test Call Dialog */}
      <Dialog
        open={testCallDialog}
        onClose={() => setTestCallDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Test Emergency Contact
        </DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            This will perform a test call to verify the emergency contact is reachable and responsive.
          </Typography>
          {selectedContact && (
            <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Contact: {selectedContact.contact.display_name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Numbers: {selectedContact.emergency_numbers.join(', ')}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTestCallDialog(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="warning"
            onClick={() => {
              setTestCallDialog(false);
              setSnackbar({
                open: true,
                message: 'Test call initiated',
                severity: 'info'
              });
            }}
          >
            Start Test Call
          </Button>
        </DialogActions>
      </Dialog>

      {/* Contact Detail Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          Emergency Contact Details
        </DialogTitle>
        <DialogContent>
          {selectedContact && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Contact Information
                </Typography>
                <List>
                  <ListItem>
                    <ListItemText
                      primary="Name"
                      secondary={selectedContact.contact.display_name}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Organization"
                      secondary={selectedContact.contact.organization_name}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Emergency Numbers"
                      secondary={selectedContact.emergency_numbers.join(', ')}
                    />
                  </ListItem>
                </List>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Emergency Details
                </Typography>
                <List>
                  <ListItem>
                    <ListItemText
                      primary="Emergency Type"
                      secondary={selectedContact.emergency_type}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Priority Level"
                      secondary={`Priority ${selectedContact.priority_level}`}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Response Time"
                      secondary={selectedContact.expected_response_time}
                    />
                  </ListItem>
                </List>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Contact Protocol
                </Typography>
                <Typography variant="body2" paragraph>
                  {selectedContact.contact_protocol}
                </Typography>
                <Typography variant="h6" gutterBottom>
                  Escalation Protocol
                </Typography>
                <Typography variant="body2">
                  {selectedContact.escalation_protocol}
                </Typography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>
            Close
          </Button>
          {selectedContact && (
            <Button
              variant="contained"
              color="error"
              startIcon={<CallIcon />}
              onClick={() => {
                handleEmergencyCall(selectedContact);
                setDialogOpen(false);
              }}
            >
              Emergency Call
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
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
    </Box>
  );
};

export default EmergencyContactsPage;