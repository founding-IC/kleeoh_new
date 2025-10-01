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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Switch,
  FormControlLabel,
  Rating
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Business as BusinessIcon,
  Person as PersonIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Call as CallIcon,
  Message as MessageIcon,
  VideoCall as VideoCallIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  FilterList as FilterIcon,
  Sort as SortIcon,
  Download as ExportIcon,
  Upload as ImportIcon,
  Group as GroupIcon,
  LocalHospital as MedicalIcon,
  Warning as EmergencyIcon,
  Work as WorkIcon,
  Home as HomeIcon,
  ExpandMore as ExpandMoreIcon,
  WhatsApp as WhatsAppIcon,
  LinkedIn as LinkedInIcon,
  Verified as VerifiedIcon,
  Schedule as ScheduleIcon,
  LocationOn as LocationIcon,
  Language as WebsiteIcon,
  ViewList as ListViewIcon,
  ViewModule as GridViewIcon,
  TrendingUp as TrendingUpIcon,
  History as HistoryIcon,
  Assessment as ReportsIcon,
  ContactPhone as ContactIcon,
  Sync as SyncIcon,
  ImportExport as ImportExportIcon
} from '@mui/icons-material';

const ContactDirectoryPage = () => {
  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedContact, setSelectedContact] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState('view'); // 'view', 'edit', 'create'
  const [anchorEl, setAnchorEl] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [statistics, setStatistics] = useState({
    total: 0,
    internal: 0,
    external: 0,
    referring_doctors: 0,
    consultants: 0,
    verified: 0,
    recent_interactions: 0
  });

  // Advanced filter states
  const [advancedFilters, setAdvancedFilters] = useState({
    verified_only: false,
    accepts_referrals: false,
    has_interactions: false,
    rating_min: 0,
    experience_min: 0,
    location: '',
    specialization: ''
  });

  // Mock data for development
  useEffect(() => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      const mockContacts = [
        {
          id: 1,
          contact_type: 'internal',
          category: 'doctor',
          title: 'Dr.',
          first_name: 'Rajesh',
          last_name: 'Kumar',
          display_name: 'Dr. Rajesh Kumar',
          designation: 'Chief of Cardiology',
          department: 'Cardiology',
          specialization: 'Interventional Cardiology, Electrophysiology',
          mobile_primary: '+91-9876543210',
          email_primary: 'rajesh.kumar@kleeoh.com',
          organization_name: 'Kleeoh Medical Center',
          status: 'active',
          verified: true,
          total_interactions: 45,
          last_interaction_date: '2024-09-25',
          experience_years: 15,
          consultation_fee: 2000,
          accepts_referrals: true,
          supplier_rating: 4.8,
          address_office: {
            line1: 'Cardiology Wing, 3rd Floor',
            city: 'Ahmedabad',
            state: 'Gujarat'
          },
          availability_hours: {
            monday: { start: '09:00', end: '17:00' },
            tuesday: { start: '09:00', end: '17:00' },
            wednesday: { start: '09:00', end: '17:00' }
          },
          tags: ['cardiology', 'senior', 'interventional', 'electrophysiology']
        },
        {
          id: 2,
          contact_type: 'external',
          category: 'doctor',
          title: 'Dr.',
          first_name: 'Amit',
          last_name: 'Patel',
          display_name: 'Dr. Amit Patel',
          designation: 'Consultant Neurologist',
          department: 'Neurology',
          specialization: 'Neurology, Epilepsy, Movement Disorders',
          mobile_primary: '+91-9876543212',
          email_primary: 'amit.patel@neurocare.com',
          organization_name: 'Neuro Care Hospital',
          status: 'active',
          verified: true,
          accepts_referrals: true,
          consultation_fee: 1500,
          total_interactions: 23,
          last_interaction_date: '2024-09-20',
          experience_years: 12,
          supplier_rating: 4.5,
          address_office: {
            line1: 'Neuro Care Hospital',
            city: 'Ahmedabad',
            state: 'Gujarat'
          },
          tags: ['neurology', 'referral', 'consultant', 'epilepsy']
        },
        {
          id: 3,
          contact_type: 'internal',
          category: 'nurse',
          title: 'Mrs.',
          first_name: 'Priya',
          last_name: 'Sharma',
          display_name: 'Mrs. Priya Sharma',
          designation: 'Head Nurse',
          department: 'ICU',
          mobile_primary: '+91-9876543211',
          email_primary: 'priya.sharma@kleeoh.com',
          organization_name: 'Kleeoh Medical Center',
          status: 'active',
          verified: true,
          total_interactions: 67,
          last_interaction_date: '2024-09-26',
          experience_years: 8,
          supplier_rating: 4.7,
          tags: ['nursing', 'icu', 'head_nurse', 'critical_care']
        },
        {
          id: 4,
          contact_type: 'external',
          category: 'consultant',
          title: 'Dr.',
          first_name: 'Sarah',
          last_name: 'Johnson',
          display_name: 'Dr. Sarah Johnson',
          designation: 'Pediatric Surgeon',
          department: 'Pediatric Surgery',
          specialization: 'Pediatric Surgery, Minimally Invasive Surgery',
          mobile_primary: '+91-9876543214',
          email_primary: 'sarah.johnson@childcare.com',
          organization_name: 'Child Care Hospital',
          status: 'active',
          verified: true,
          accepts_referrals: true,
          consultation_fee: 2500,
          total_interactions: 18,
          last_interaction_date: '2024-09-22',
          experience_years: 10,
          supplier_rating: 4.9,
          tags: ['pediatric', 'surgery', 'consultant', 'minimally_invasive']
        },
        {
          id: 5,
          contact_type: 'internal',
          category: 'admin',
          title: 'Mr.',
          first_name: 'Rohit',
          last_name: 'Shah',
          display_name: 'Mr. Rohit Shah',
          designation: 'Hospital Administrator',
          department: 'Administration',
          mobile_primary: '+91-9876543215',
          email_primary: 'rohit.shah@kleeoh.com',
          organization_name: 'Kleeoh Medical Center',
          status: 'active',
          verified: true,
          total_interactions: 89,
          last_interaction_date: '2024-09-27',
          experience_years: 12,
          supplier_rating: 4.6,
          tags: ['administration', 'management', 'operations']
        }
      ];

      setContacts(mockContacts);
      setFilteredContacts(mockContacts);

      // Extract unique departments
      const uniqueDepartments = [...new Set(mockContacts.map(c => c.department).filter(Boolean))];
      setDepartments(uniqueDepartments);

      // Calculate statistics
      const stats = {
        total: mockContacts.length,
        internal: mockContacts.filter(c => c.contact_type === 'internal').length,
        external: mockContacts.filter(c => c.contact_type === 'external').length,
        referring_doctors: mockContacts.filter(c => c.accepts_referrals).length,
        consultants: mockContacts.filter(c => c.category === 'consultant').length,
        verified: mockContacts.filter(c => c.verified).length,
        recent_interactions: mockContacts.filter(c =>
          c.last_interaction_date &&
          new Date(c.last_interaction_date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        ).length
      };
      setStatistics(stats);
      setLoading(false);
    }, 1000);
  }, []);

  // Filter and search functionality
  useEffect(() => {
    let filtered = contacts;

    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(contact => {
        switch (filterType) {
          case 'internal':
            return contact.contact_type === 'internal';
          case 'external':
            return contact.contact_type === 'external';
          case 'referring':
            return contact.accepts_referrals;
          case 'consultants':
            return contact.category === 'consultant';
          default:
            return true;
        }
      });
    }

    // Apply department filter
    if (selectedDepartments.length > 0) {
      filtered = filtered.filter(contact =>
        selectedDepartments.includes(contact.department)
      );
    }

    // Apply advanced filters
    if (advancedFilters.verified_only) {
      filtered = filtered.filter(contact => contact.verified);
    }
    if (advancedFilters.accepts_referrals) {
      filtered = filtered.filter(contact => contact.accepts_referrals);
    }
    if (advancedFilters.has_interactions) {
      filtered = filtered.filter(contact => contact.total_interactions > 0);
    }
    if (advancedFilters.rating_min > 0) {
      filtered = filtered.filter(contact =>
        (contact.supplier_rating || 0) >= advancedFilters.rating_min
      );
    }
    if (advancedFilters.experience_min > 0) {
      filtered = filtered.filter(contact =>
        (contact.experience_years || 0) >= advancedFilters.experience_min
      );
    }

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(contact =>
        contact.display_name.toLowerCase().includes(query) ||
        contact.mobile_primary.includes(query) ||
        contact.email_primary?.toLowerCase().includes(query) ||
        contact.organization_name?.toLowerCase().includes(query) ||
        contact.designation?.toLowerCase().includes(query) ||
        contact.department?.toLowerCase().includes(query) ||
        contact.specialization?.toLowerCase().includes(query)
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.display_name.localeCompare(b.display_name);
        case 'recent':
          return new Date(b.last_interaction_date || 0) - new Date(a.last_interaction_date || 0);
        case 'interactions':
          return (b.total_interactions || 0) - (a.total_interactions || 0);
        case 'rating':
          return (b.supplier_rating || 0) - (a.supplier_rating || 0);
        case 'experience':
          return (b.experience_years || 0) - (a.experience_years || 0);
        case 'organization':
          return (a.organization_name || '').localeCompare(b.organization_name || '');
        case 'department':
          return (a.department || '').localeCompare(b.department || '');
        default:
          return 0;
      }
    });

    setFilteredContacts(filtered);
    setPage(0); // Reset pagination
  }, [contacts, searchQuery, filterType, selectedDepartments, advancedFilters, sortBy]);

  const handleTabChange = (event, newValue) => {
    setSelectedTab(newValue);
    const types = ['all', 'internal', 'external', 'referring', 'consultants'];
    setFilterType(types[newValue]);
  };

  const handleContactClick = (contact) => {
    setSelectedContact(contact);
    setDialogMode('view');
    setDialogOpen(true);
  };

  const handleCreateContact = () => {
    setSelectedContact(null);
    setDialogMode('create');
    setDialogOpen(true);
  };

  const getContactIcon = (contact) => {
    switch (contact.category) {
      case 'doctor':
        return <MedicalIcon />;
      case 'nurse':
        return <PersonIcon />;
      case 'admin':
        return <WorkIcon />;
      case 'consultant':
        return <ContactIcon />;
      default:
        return <PersonIcon />;
    }
  };

  const getContactTypeColor = (type) => {
    switch (type) {
      case 'internal':
        return 'primary';
      case 'external':
        return 'secondary';
      case 'consultant':
        return 'success';
      default:
        return 'default';
    }
  };

  // Table view component
  const ContactTable = () => (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Contact</TableCell>
            <TableCell>Organization</TableCell>
            <TableCell>Department</TableCell>
            <TableCell>Contact Info</TableCell>
            <TableCell>Experience</TableCell>
            <TableCell>Rating</TableCell>
            <TableCell>Interactions</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredContacts
            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
            .map((contact) => (
              <TableRow key={contact.id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Badge
                      badgeContent={contact.verified ? <VerifiedIcon sx={{ fontSize: 12 }} /> : null}
                      color="success"
                    >
                      <Avatar sx={{ bgcolor: getContactTypeColor(contact.contact_type) + '.main' }}>
                        {getContactIcon(contact)}
                      </Avatar>
                    </Badge>
                    <Box>
                      <Typography variant="subtitle2" fontWeight={600}>
                        {contact.display_name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {contact.designation}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{contact.organization_name}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{contact.department}</Typography>
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2">{contact.mobile_primary}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {contact.email_primary}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {contact.experience_years ? `${contact.experience_years} years` : 'N/A'}
                  </Typography>
                </TableCell>
                <TableCell>
                  {contact.supplier_rating && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Rating value={contact.supplier_rating} readOnly size="small" />
                      <Typography variant="caption">
                        ({contact.supplier_rating})
                      </Typography>
                    </Box>
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {contact.total_interactions || 0}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Chip
                      label={contact.contact_type}
                      size="small"
                      color={getContactTypeColor(contact.contact_type)}
                      variant="outlined"
                    />
                    {contact.accepts_referrals && (
                      <Chip
                        label="Referrals"
                        size="small"
                        color="success"
                        variant="outlined"
                      />
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Tooltip title="Call">
                      <IconButton size="small">
                        <CallIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Email">
                      <IconButton size="small">
                        <EmailIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="View Details">
                      <IconButton size="small" onClick={() => handleContactClick(contact)}>
                        <PersonIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
      <TablePagination
        component="div"
        count={filteredContacts.length}
        page={page}
        onPageChange={(event, newPage) => setPage(newPage)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(event) => {
          setRowsPerPage(parseInt(event.target.value, 10));
          setPage(0);
        }}
      />
    </TableContainer>
  );

  // Grid view component (reusing from PhoneBookPage)
  const ContactCard = ({ contact }) => (
    <Card
      sx={{
        mb: 1,
        cursor: 'pointer',
        '&:hover': {
          boxShadow: 3,
          transform: 'translateY(-1px)',
          transition: 'all 0.2s ease-in-out'
        }
      }}
      onClick={() => handleContactClick(contact)}
    >
      <CardContent sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Badge
            badgeContent={contact.verified ? <VerifiedIcon sx={{ fontSize: 12 }} /> : null}
            color="success"
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          >
            <Avatar sx={{ bgcolor: getContactTypeColor(contact.contact_type) + '.main' }}>
              {getContactIcon(contact)}
            </Avatar>
          </Badge>

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <Typography variant="subtitle1" noWrap fontWeight={600}>
                {contact.display_name}
              </Typography>
              <Chip
                label={contact.contact_type}
                size="small"
                color={getContactTypeColor(contact.contact_type)}
                variant="outlined"
              />
              {contact.accepts_referrals && (
                <Chip
                  label="Referrals"
                  size="small"
                  color="success"
                  variant="outlined"
                />
              )}
            </Box>

            <Typography variant="body2" color="text.secondary" noWrap>
              {contact.designation} • {contact.department}
            </Typography>

            <Typography variant="body2" color="text.secondary" noWrap>
              {contact.organization_name}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <PhoneIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                <Typography variant="caption">{contact.mobile_primary}</Typography>
              </Box>
              {contact.email_primary && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <EmailIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                  <Typography variant="caption" noWrap>{contact.email_primary}</Typography>
                </Box>
              )}
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
              {contact.experience_years && (
                <Typography variant="caption" color="text.secondary">
                  {contact.experience_years} years exp.
                </Typography>
              )}
              {contact.supplier_rating && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Rating value={contact.supplier_rating} readOnly size="small" />
                  <Typography variant="caption">({contact.supplier_rating})</Typography>
                </Box>
              )}
            </Box>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Tooltip title="Call">
                <IconButton size="small" color="primary">
                  <CallIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Email">
                <IconButton size="small" color="primary">
                  <EmailIcon />
                </IconButton>
              </Tooltip>
            </Box>

            <Chip
              label={`${contact.total_interactions || 0} interactions`}
              size="small"
              variant="outlined"
              sx={{ fontSize: '0.7rem' }}
            />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom fontWeight={600}>
          📋 Contact Directory
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Professional network directory with advanced filtering and analytics
        </Typography>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={12/7}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="primary">{statistics.total}</Typography>
            <Typography variant="caption" color="text.secondary">Total</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={12/7}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="primary">{statistics.internal}</Typography>
            <Typography variant="caption" color="text.secondary">Internal</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={12/7}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="secondary">{statistics.external}</Typography>
            <Typography variant="caption" color="text.secondary">External</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={12/7}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="success.main">{statistics.referring_doctors}</Typography>
            <Typography variant="caption" color="text.secondary">Referring</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={12/7}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="warning.main">{statistics.consultants}</Typography>
            <Typography variant="caption" color="text.secondary">Consultants</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={12/7}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="info.main">{statistics.verified}</Typography>
            <Typography variant="caption" color="text.secondary">Verified</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={12/7}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="error.main">{statistics.recent_interactions}</Typography>
            <Typography variant="caption" color="text.secondary">Recent</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Search and Controls */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Search directory..."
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
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>Sort By</InputLabel>
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                label="Sort By"
              >
                <MenuItem value="name">Name</MenuItem>
                <MenuItem value="recent">Recent Activity</MenuItem>
                <MenuItem value="interactions">Interactions</MenuItem>
                <MenuItem value="rating">Rating</MenuItem>
                <MenuItem value="experience">Experience</MenuItem>
                <MenuItem value="organization">Organization</MenuItem>
                <MenuItem value="department">Department</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="outlined"
                startIcon={<FilterIcon />}
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              >
                Filters
              </Button>
              <IconButton
                color={viewMode === 'grid' ? 'primary' : 'default'}
                onClick={() => setViewMode('grid')}
              >
                <GridViewIcon />
              </IconButton>
              <IconButton
                color={viewMode === 'table' ? 'primary' : 'default'}
                onClick={() => setViewMode('table')}
              >
                <ListViewIcon />
              </IconButton>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleCreateContact}
                fullWidth
              >
                Add Contact
              </Button>
              <IconButton>
                <ExportIcon />
              </IconButton>
              <IconButton>
                <SyncIcon />
              </IconButton>
            </Box>
          </Grid>
        </Grid>

        {/* Advanced Filters */}
        {showAdvancedFilters && (
          <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
            <Typography variant="subtitle2" gutterBottom>
              Advanced Filters
            </Typography>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Departments</InputLabel>
                  <Select
                    multiple
                    value={selectedDepartments}
                    onChange={(e) => setSelectedDepartments(e.target.value)}
                    label="Departments"
                  >
                    {departments.map((dept) => (
                      <MenuItem key={dept} value={dept}>
                        {dept}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <TextField
                  fullWidth
                  size="small"
                  label="Min Experience"
                  type="number"
                  value={advancedFilters.experience_min}
                  onChange={(e) => setAdvancedFilters({
                    ...advancedFilters,
                    experience_min: parseInt(e.target.value) || 0
                  })}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <TextField
                  fullWidth
                  size="small"
                  label="Min Rating"
                  type="number"
                  inputProps={{ min: 0, max: 5, step: 0.1 }}
                  value={advancedFilters.rating_min}
                  onChange={(e) => setAdvancedFilters({
                    ...advancedFilters,
                    rating_min: parseFloat(e.target.value) || 0
                  })}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={5}>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={advancedFilters.verified_only}
                        onChange={(e) => setAdvancedFilters({
                          ...advancedFilters,
                          verified_only: e.target.checked
                        })}
                      />
                    }
                    label="Verified Only"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={advancedFilters.accepts_referrals}
                        onChange={(e) => setAdvancedFilters({
                          ...advancedFilters,
                          accepts_referrals: e.target.checked
                        })}
                      />
                    }
                    label="Accepts Referrals"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={advancedFilters.has_interactions}
                        onChange={(e) => setAdvancedFilters({
                          ...advancedFilters,
                          has_interactions: e.target.checked
                        })}
                      />
                    }
                    label="Has Interactions"
                  />
                </Box>
              </Grid>
            </Grid>
          </Box>
        )}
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
          <Tab label={`Internal (${statistics.internal})`} />
          <Tab label={`External (${statistics.external})`} />
          <Tab label={`Referring (${statistics.referring_doctors})`} />
          <Tab label={`Consultants (${statistics.consultants})`} />
        </Tabs>
      </Paper>

      {/* Content Area */}
      <Box>
        {loading ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography>Loading directory...</Typography>
          </Box>
        ) : filteredContacts.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              No contacts found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {searchQuery ? 'Try adjusting your search or filter criteria' : 'Start by adding contacts to your directory'}
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreateContact}
              sx={{ mt: 2 }}
            >
              Add First Contact
            </Button>
          </Paper>
        ) : viewMode === 'table' ? (
          <ContactTable />
        ) : (
          <Grid container spacing={2}>
            {filteredContacts
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((contact) => (
                <Grid item xs={12} key={contact.id}>
                  <ContactCard contact={contact} />
                </Grid>
              ))}
          </Grid>
        )}
      </Box>

      {/* Pagination for grid view */}
      {viewMode === 'grid' && filteredContacts.length > 0 && (
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
          <TablePagination
            component="div"
            count={filteredContacts.length}
            page={page}
            onPageChange={(event, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(parseInt(event.target.value, 10));
              setPage(0);
            }}
          />
        </Box>
      )}

      {/* Contact Detail Dialog - Similar to PhoneBookPage */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Contact Directory Details
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" color="text.secondary">
            Detailed contact view would be implemented here with
            professional network information, interaction history,
            referral tracking, and collaboration tools.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Close</Button>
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

export default ContactDirectoryPage;