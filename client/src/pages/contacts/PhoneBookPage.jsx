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
  Snackbar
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
  Language as WebsiteIcon
} from '@mui/icons-material';

const PhoneBookPage = () => {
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
  const [statistics, setStatistics] = useState({
    total: 0,
    internal: 0,
    external: 0,
    vendors: 0,
    emergency: 0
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
          specialization: 'Interventional Cardiology',
          mobile_primary: '+91-9876543210',
          email_primary: 'rajesh.kumar@kleeoh.com',
          organization_name: 'Kleeoh Medical Center',
          status: 'active',
          verified: true,
          total_interactions: 45,
          last_interaction_date: '2024-09-25',
          availability_hours: { type: 'office_hours', start: '09:00', end: '17:00' },
          tags: ['cardiology', 'senior', 'interventional']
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
          specialization: 'Neurology, Epilepsy',
          mobile_primary: '+91-9876543212',
          email_primary: 'amit.patel@neurocare.com',
          organization_name: 'Neuro Care Hospital',
          status: 'active',
          verified: true,
          accepts_referrals: true,
          consultation_fee: 1500,
          total_interactions: 23,
          last_interaction_date: '2024-09-20',
          tags: ['neurology', 'referral', 'consultant']
        },
        {
          id: 3,
          contact_type: 'emergency',
          category: 'emergency',
          first_name: 'Emergency',
          last_name: 'Fire Department',
          display_name: 'Emergency Fire Department',
          organization_name: 'Ahmedabad Fire Department',
          mobile_primary: '101',
          phone_office: '079-26302101',
          emergency_priority: 'primary',
          availability_hours: { type: '24x7' },
          response_time_expected: 'immediate',
          status: 'active',
          verified: true,
          tags: ['fire', 'emergency', '24x7']
        },
        {
          id: 4,
          contact_type: 'vendor',
          category: 'vendor',
          title: 'Mr.',
          first_name: 'Suresh',
          last_name: 'Agarwal',
          display_name: 'Mr. Suresh Agarwal',
          designation: 'Sales Manager',
          organization_name: 'MedEquip Supplies Pvt Ltd',
          mobile_primary: '+91-9876543213',
          email_primary: 'suresh@medequip.com',
          vendor_code: 'VEN001',
          payment_terms: 'Net 30',
          supplier_rating: 4.5,
          status: 'active',
          verified: true,
          total_interactions: 12,
          last_interaction_date: '2024-09-18',
          tags: ['medical_equipment', 'vendor', 'supplies']
        },
        {
          id: 5,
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
          tags: ['nursing', 'icu', 'head_nurse']
        }
      ];

      setContacts(mockContacts);
      setFilteredContacts(mockContacts);

      // Calculate statistics
      const stats = {
        total: mockContacts.length,
        internal: mockContacts.filter(c => c.contact_type === 'internal').length,
        external: mockContacts.filter(c => c.contact_type === 'external').length,
        vendors: mockContacts.filter(c => c.contact_type === 'vendor').length,
        emergency: mockContacts.filter(c => c.contact_type === 'emergency').length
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
      filtered = filtered.filter(contact => contact.contact_type === filterType);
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
        contact.department?.toLowerCase().includes(query)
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
        case 'organization':
          return (a.organization_name || '').localeCompare(b.organization_name || '');
        default:
          return 0;
      }
    });

    setFilteredContacts(filtered);
  }, [contacts, searchQuery, filterType, sortBy]);

  const handleTabChange = (event, newValue) => {
    setSelectedTab(newValue);
    const types = ['all', 'internal', 'external', 'vendor', 'emergency'];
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

  const handleEditContact = (contact) => {
    setSelectedContact(contact);
    setDialogMode('edit');
    setDialogOpen(true);
  };

  const handleDeleteContact = (contactId) => {
    setContacts(contacts.filter(c => c.id !== contactId));
    setSnackbar({
      open: true,
      message: 'Contact deleted successfully',
      severity: 'success'
    });
  };

  const getContactIcon = (contact) => {
    switch (contact.category) {
      case 'doctor':
        return <MedicalIcon />;
      case 'nurse':
        return <PersonIcon />;
      case 'emergency':
        return <EmergencyIcon />;
      case 'vendor':
        return <WorkIcon />;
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
      case 'vendor':
        return 'warning';
      case 'emergency':
        return 'error';
      default:
        return 'default';
    }
  };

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
            </Box>

            <Typography variant="body2" color="text.secondary" noWrap>
              {contact.designation} {contact.department && `• ${contact.department}`}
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

            {contact.tags && contact.tags.length > 0 && (
              <Box sx={{ display: 'flex', gap: 0.5, mt: 1, flexWrap: 'wrap' }}>
                {contact.tags.slice(0, 3).map((tag, index) => (
                  <Chip
                    key={index}
                    label={tag}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: '0.7rem', height: 20 }}
                  />
                ))}
                {contact.tags.length > 3 && (
                  <Chip
                    label={`+${contact.tags.length - 3}`}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: '0.7rem', height: 20 }}
                  />
                )}
              </Box>
            )}
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Tooltip title="Call">
                <IconButton size="small" color="primary">
                  <CallIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Message">
                <IconButton size="small" color="primary">
                  <MessageIcon />
                </IconButton>
              </Tooltip>
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  setAnchorEl(e.currentTarget);
                  setSelectedContact(contact);
                }}
              >
                <MoreVertIcon />
              </IconButton>
            </Box>

            {contact.total_interactions > 0 && (
              <Chip
                label={`${contact.total_interactions} interactions`}
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.7rem' }}
              />
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  const ContactDetailDialog = () => (
    <Dialog
      open={dialogOpen}
      onClose={() => setDialogOpen(false)}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">
            {dialogMode === 'create' ? 'Add New Contact' :
             dialogMode === 'edit' ? 'Edit Contact' : 'Contact Details'}
          </Typography>
          <Box>
            {dialogMode === 'view' && selectedContact && (
              <IconButton onClick={() => setDialogMode('edit')}>
                <EditIcon />
              </IconButton>
            )}
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent>
        {selectedContact && dialogMode === 'view' && (
          <Box sx={{ p: 2 }}>
            {/* Contact Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 4 }}>
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  bgcolor: getContactTypeColor(selectedContact.contact_type) + '.main'
                }}
              >
                {getContactIcon(selectedContact)}
              </Avatar>
              <Box>
                <Typography variant="h4" gutterBottom>
                  {selectedContact.display_name}
                </Typography>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  {selectedContact.designation}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Chip
                    label={selectedContact.contact_type}
                    color={getContactTypeColor(selectedContact.contact_type)}
                  />
                  <Chip
                    label={selectedContact.category}
                    variant="outlined"
                  />
                  {selectedContact.verified && (
                    <Chip
                      icon={<VerifiedIcon />}
                      label="Verified"
                      color="success"
                      variant="outlined"
                    />
                  )}
                </Box>
              </Box>
            </Box>

            {/* Contact Information Sections */}
            <Grid container spacing={3}>
              {/* Contact Details */}
              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom color="primary">
                    Contact Information
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.light' }}>
                          <PhoneIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary="Primary Mobile"
                        secondary={selectedContact.mobile_primary}
                      />
                      <ListItemSecondaryAction>
                        <IconButton edge="end">
                          <CallIcon />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>

                    {selectedContact.email_primary && (
                      <ListItem>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'secondary.light' }}>
                            <EmailIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary="Email"
                          secondary={selectedContact.email_primary}
                        />
                      </ListItem>
                    )}

                    {selectedContact.phone_office && (
                      <ListItem>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'warning.light' }}>
                            <WorkIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary="Office Phone"
                          secondary={selectedContact.phone_office}
                        />
                      </ListItem>
                    )}
                  </List>
                </Paper>
              </Grid>

              {/* Professional Details */}
              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom color="primary">
                    Professional Details
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemText
                        primary="Organization"
                        secondary={selectedContact.organization_name}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText
                        primary="Department"
                        secondary={selectedContact.department}
                      />
                    </ListItem>
                    {selectedContact.specialization && (
                      <ListItem>
                        <ListItemText
                          primary="Specialization"
                          secondary={selectedContact.specialization}
                        />
                      </ListItem>
                    )}
                    {selectedContact.consultation_fee && (
                      <ListItem>
                        <ListItemText
                          primary="Consultation Fee"
                          secondary={`₹${selectedContact.consultation_fee}`}
                        />
                      </ListItem>
                    )}
                  </List>
                </Paper>
              </Grid>

              {/* Interaction History */}
              <Grid item xs={12}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom color="primary">
                    Interaction Summary
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" color="primary">
                          {selectedContact.total_interactions || 0}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Total Interactions
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" color="secondary">
                          {selectedContact.last_interaction_date ?
                            new Date(selectedContact.last_interaction_date).toLocaleDateString() : 'Never'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Last Interaction
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" color="success.main">
                          {selectedContact.reliability_score || 'N/A'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Reliability Score
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>

              {/* Tags */}
              {selectedContact.tags && selectedContact.tags.length > 0 && (
                <Grid item xs={12}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="h6" gutterBottom color="primary">
                      Tags
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      {selectedContact.tags.map((tag, index) => (
                        <Chip
                          key={index}
                          label={tag}
                          variant="outlined"
                          color="primary"
                        />
                      ))}
                    </Box>
                  </Paper>
                </Grid>
              )}
            </Grid>
          </Box>
        )}

        {(dialogMode === 'create' || dialogMode === 'edit') && (
          <Box sx={{ p: 2 }}>
            <Typography variant="body1" color="text.secondary">
              Contact form would be implemented here with all the necessary fields
              for creating or editing contact information.
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={() => setDialogOpen(false)}>
          Cancel
        </Button>
        {dialogMode === 'view' && (
          <>
            <Button onClick={() => setDialogMode('edit')}>
              Edit
            </Button>
            <Button
              variant="contained"
              onClick={() => {
                // Add to favorites logic
                setSnackbar({
                  open: true,
                  message: 'Contact added to favorites',
                  severity: 'success'
                });
              }}
            >
              Add to Favorites
            </Button>
          </>
        )}
        {(dialogMode === 'create' || dialogMode === 'edit') && (
          <Button variant="contained">
            {dialogMode === 'create' ? 'Create' : 'Update'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom fontWeight={600}>
          📞 Phone Book
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Comprehensive contact management for all your professional relationships
        </Typography>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h3" color="primary">{statistics.total}</Typography>
            <Typography variant="body2" color="text.secondary">Total Contacts</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h3" color="primary">{statistics.internal}</Typography>
            <Typography variant="body2" color="text.secondary">Internal Staff</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h3" color="secondary">{statistics.external}</Typography>
            <Typography variant="body2" color="text.secondary">External Contacts</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h3" color="warning.main">{statistics.vendors}</Typography>
            <Typography variant="body2" color="text.secondary">Vendors</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h3" color="error.main">{statistics.emergency}</Typography>
            <Typography variant="body2" color="text.secondary">Emergency</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Search and Controls */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Search contacts by name, phone, email, or organization..."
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
                <MenuItem value="name">Name</MenuItem>
                <MenuItem value="recent">Recent Interaction</MenuItem>
                <MenuItem value="interactions">Most Interactions</MenuItem>
                <MenuItem value="organization">Organization</MenuItem>
              </Select>
            </FormControl>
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
                <ImportIcon />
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
          <Tab label={`Internal (${statistics.internal})`} />
          <Tab label={`External (${statistics.external})`} />
          <Tab label={`Vendors (${statistics.vendors})`} />
          <Tab label={`Emergency (${statistics.emergency})`} />
        </Tabs>
      </Paper>

      {/* Contacts List */}
      <Box>
        {loading ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography>Loading contacts...</Typography>
          </Box>
        ) : filteredContacts.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              No contacts found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {searchQuery ? 'Try adjusting your search criteria' : 'Start by adding your first contact'}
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
        ) : (
          <Grid container spacing={2}>
            {filteredContacts.map((contact) => (
              <Grid item xs={12} key={contact.id}>
                <ContactCard contact={contact} />
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem onClick={() => {
          handleEditContact(selectedContact);
          setAnchorEl(null);
        }}>
          <EditIcon sx={{ mr: 1 }} />
          Edit Contact
        </MenuItem>
        <MenuItem onClick={() => {
          // Add to favorites
          setAnchorEl(null);
          setSnackbar({
            open: true,
            message: 'Contact added to favorites',
            severity: 'success'
          });
        }}>
          <StarIcon sx={{ mr: 1 }} />
          Add to Favorites
        </MenuItem>
        <MenuItem onClick={() => {
          handleDeleteContact(selectedContact?.id);
          setAnchorEl(null);
        }}>
          <DeleteIcon sx={{ mr: 1 }} />
          Delete Contact
        </MenuItem>
      </Menu>

      {/* Contact Detail Dialog */}
      <ContactDetailDialog />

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

export default PhoneBookPage;