import React, { useState, useEffect, useCallback } from 'react';
import {
    Box,
    Paper,
    Typography,
    TextField,
    InputAdornment,
    Grid,
    Card,
    CardContent,
    CardActions,
    Button,
    Chip,
    Avatar,
    IconButton,
    Divider,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Tabs,
    Tab,
    Fab,
    Tooltip,
    CircularProgress,
    Alert,
    Snackbar,
    Menu,
    ListItemIcon,
    ListItemText,
    Badge,
    List,
    ListItem,
    ListItemAvatar,
    Switch,
    FormControlLabel,
    Pagination,
    Collapse,
    AccordionSummary,
    AccordionDetails,
    Accordion,
    FormHelperText
} from '@mui/material';
import {
    Search as SearchIcon,
    Phone as PhoneIcon,
    Email as EmailIcon,
    Warning as WarningIcon,
    LocationOn as LocationIcon,
    Business as BusinessIcon,
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Star as StarIcon,
    StarBorder as StarBorderIcon,
    Download as DownloadIcon,
    Refresh as RefreshIcon,
    FilterList as FilterIcon,
    MoreVert as MoreVertIcon,
    Call as CallIcon,
    Message as MessageIcon,
    Schedule as ScheduleIcon,
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon,
    Warning as EmergencyIcon,
    LocalHospital as HospitalIcon,
    FireExtinguisher as FireIcon,
    Shield as PoliceIcon,
    Security as SecurityIcon,
    Build as UtilityIcon,
    AccountBalance as GovernmentIcon,
    ExpandMore as ExpandMoreIcon,
    Verified as VerifiedIcon,
    PersonAdd as VerifiedUserIcon,
    PriorityHigh as PriorityIcon,
    AccessTime as AccessTimeIcon,
    Web as WebIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { MainLayout } from '../../components/layout';
import contactService from '../../services/contactService';

const StyledCard = styled(Card)(({ theme, priority }) => ({
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    transition: 'all 0.3s ease-in-out',
    borderLeft: `4px solid ${contactService.getPriorityLevelColor(priority)}`,
    '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: theme.shadows[8],
    },
}));

const StyledAvatar = styled(Avatar)(({ theme, contacttype }) => {
    const getContactTypeColor = (type) => {
        const colors = {
            'hospital': '#f44336',
            'fire_department': '#ff5722',
            'police': '#2196f3',
            'ambulance': '#ff9800',
            'poison_control': '#9c27b0',
            'security': '#795548',
            'utility': '#607d8b',
            'vendor': '#4caf50',
            'government': '#3f51b5',
            'other': '#9e9e9e'
        };
        return colors[type] || '#9e9e9e';
    };

    return {
        width: 56,
        height: 56,
        backgroundColor: getContactTypeColor(contacttype),
        color: 'white',
        fontWeight: 'bold',
    };
});

const PriorityChip = styled(Chip)(({ theme, priority }) => ({
    backgroundColor: contactService.getPriorityLevelColor(priority),
    color: 'white',
    fontWeight: 'bold',
    '& .MuiChip-icon': {
        color: 'white',
    },
}));

const getContactTypeIcon = (contactType) => {
    const icons = {
        'hospital': <HospitalIcon />,
        'fire_department': <FireIcon />,
        'police': <PoliceIcon />,
        'ambulance': <EmergencyIcon />,
        'poison_control': <WarningIcon />,
        'security': <SecurityIcon />,
        'utility': <UtilityIcon />,
        'vendor': <BusinessIcon />,
        'government': <GovernmentIcon />,
        'other': <BusinessIcon />
    };
    return icons[contactType] || <BusinessIcon />;
};

const EmergencyContacts = () => {
    const [contacts, setContacts] = useState([]);
    const [filteredContacts, setFilteredContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Search and filter states
    const [searchTerm, setSearchTerm] = useState('');
    const [contactTypeFilter, setContactTypeFilter] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('');
    const [verifiedOnlyFilter, setVerifiedOnlyFilter] = useState(false);

    // UI states
    const [selectedTab, setSelectedTab] = useState(0);
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
    const [selectedContact, setSelectedContact] = useState(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [menuAnchor, setMenuAnchor] = useState(null);
    const [actionMenuContact, setActionMenuContact] = useState(null);

    // Form states
    const [formData, setFormData] = useState({
        contact_type: '',
        category: '',
        priority_level: 1,
        organization_name: '',
        department: '',
        contact_person: '',
        title: '',
        primary_phone: '',
        secondary_phone: '',
        mobile_phone: '',
        emergency_line: '',
        toll_free_number: '',
        email: '',
        emergency_email: '',
        website_url: '',
        physical_address: '',
        response_time_minutes: '',
        special_instructions: '',
        notes: ''
    });
    const [formMode, setFormMode] = useState('create'); // 'create' or 'edit'

    // Pagination
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [itemsPerPage] = useState(12);

    // Favorites
    const [favorites, setFavorites] = useState([]);

    // Priority contacts
    const [priorityContacts, setPriorityContacts] = useState([]);

    // Load data on component mount
    useEffect(() => {
        loadEmergencyContacts();
        loadFavorites();
        loadPriorityContacts();
    }, [page, contactTypeFilter, categoryFilter, priorityFilter, verifiedOnlyFilter]);

    // Filter contacts based on search term
    useEffect(() => {
        if (!searchTerm) {
            setFilteredContacts(contacts);
        } else {
            const filtered = contacts.filter(contact =>
                contact.organization_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                contact.contact_person?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                contact.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                contact.contact_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                contact.category?.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredContacts(filtered);
        }
    }, [contacts, searchTerm]);

    const loadEmergencyContacts = async () => {
        try {
            setLoading(true);
            const filters = {
                page,
                limit: itemsPerPage,
                ...(contactTypeFilter && { contact_type: contactTypeFilter }),
                ...(categoryFilter && { category: categoryFilter }),
                ...(priorityFilter && { priority_level: priorityFilter }),
                ...(verifiedOnlyFilter && { verified_only: true })
            };

            const result = await contactService.getEmergencyContacts(filters);

            if (result.success) {
                setContacts(result.data);
                setTotalPages(result.pagination?.totalPages || 1);
                setError('');
            } else {
                setError(result.message);
                setContacts([]);
            }
        } catch (err) {
            setError('Failed to load emergency contacts');
            console.error('Error loading emergency contacts:', err);
        } finally {
            setLoading(false);
        }
    };

    const loadFavorites = async () => {
        try {
            const result = await contactService.getFavoriteContacts();
            if (result.success) {
                setFavorites(result.data.filter(fav => fav.contact_type === 'emergency'));
            }
        } catch (err) {
            console.error('Error loading favorites:', err);
        }
    };

    const loadPriorityContacts = async () => {
        try {
            const result = await contactService.getEmergencyContactsByPriority(2); // Priority 1 and 2
            if (result.success) {
                setPriorityContacts(result.data);
            }
        } catch (err) {
            console.error('Error loading priority contacts:', err);
        }
    };

    const handleSearch = useCallback(async (term) => {
        if (term.trim()) {
            try {
                setLoading(true);
                const result = await contactService.searchEmergencyContacts(term, {
                    limit: itemsPerPage,
                    ...(contactTypeFilter && { contact_type: contactTypeFilter }),
                    ...(categoryFilter && { category: categoryFilter }),
                    ...(priorityFilter && { priority_level: priorityFilter })
                });

                if (result.success) {
                    setContacts(result.data);
                    setTotalPages(result.pagination?.totalPages || 1);
                } else {
                    setError(result.message);
                }
            } catch (err) {
                setError('Search failed');
            } finally {
                setLoading(false);
            }
        } else {
            loadEmergencyContacts();
        }
    }, [contactTypeFilter, categoryFilter, priorityFilter, itemsPerPage]);

    const handleCreateContact = async () => {
        try {
            const result = await contactService.createEmergencyContact(formData);
            if (result.success) {
                setSuccess('Emergency contact created successfully');
                setDialogOpen(false);
                resetForm();
                loadEmergencyContacts();
                loadPriorityContacts();
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError('Failed to create emergency contact');
        }
    };

    const handleUpdateContact = async () => {
        try {
            const result = await contactService.updateEmergencyContact(selectedContact.id, formData);
            if (result.success) {
                setSuccess('Emergency contact updated successfully');
                setDialogOpen(false);
                resetForm();
                loadEmergencyContacts();
                loadPriorityContacts();
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError('Failed to update emergency contact');
        }
    };

    const handleDeleteContact = async (contactId) => {
        if (window.confirm('Are you sure you want to delete this emergency contact?')) {
            try {
                const result = await contactService.deleteEmergencyContact(contactId);
                if (result.success) {
                    setSuccess('Emergency contact deleted successfully');
                    loadEmergencyContacts();
                    loadPriorityContacts();
                } else {
                    setError(result.message);
                }
            } catch (err) {
                setError('Failed to delete emergency contact');
            }
        }
    };

    const handleToggleFavorite = async (contact) => {
        try {
            const existingFavorite = favorites.find(fav => fav.contact_id === contact.id);

            if (existingFavorite) {
                const result = await contactService.removeFromFavorites(existingFavorite.id);
                if (result.success) {
                    setSuccess('Removed from favorites');
                    loadFavorites();
                }
            } else {
                const result = await contactService.addToFavorites(
                    'emergency',
                    contact.id,
                    contact.organization_name
                );
                if (result.success) {
                    setSuccess('Added to favorites');
                    loadFavorites();
                }
            }
        } catch (err) {
            setError('Failed to update favorites');
        }
    };

    const handleVerifyContact = async (contactId, isVerified) => {
        try {
            const result = await contactService.verifyEmergencyContact(contactId, isVerified);
            if (result.success) {
                setSuccess(`Contact ${isVerified ? 'verified' : 'unverified'} successfully`);
                loadEmergencyContacts();
                loadPriorityContacts();
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError('Failed to verify contact');
        }
    };

    const handleExport = async () => {
        try {
            const result = await contactService.exportContactsToCSV('emergency', {
                ...(contactTypeFilter && { contact_type: contactTypeFilter }),
                ...(categoryFilter && { category: categoryFilter }),
                ...(priorityFilter && { priority_level: priorityFilter })
            });

            if (result.success) {
                setSuccess('Emergency contacts exported successfully');
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError('Export failed');
        }
    };

    const resetForm = () => {
        setFormData({
            contact_type: '',
            category: '',
            priority_level: 1,
            organization_name: '',
            department: '',
            contact_person: '',
            title: '',
            primary_phone: '',
            secondary_phone: '',
            mobile_phone: '',
            emergency_line: '',
            toll_free_number: '',
            email: '',
            emergency_email: '',
            website_url: '',
            physical_address: '',
            response_time_minutes: '',
            special_instructions: '',
            notes: ''
        });
        setSelectedContact(null);
        setFormMode('create');
    };

    const openEditDialog = (contact) => {
        setSelectedContact(contact);
        setFormData({
            contact_type: contact.contact_type || '',
            category: contact.category || '',
            priority_level: contact.priority_level || 1,
            organization_name: contact.organization_name || '',
            department: contact.department || '',
            contact_person: contact.contact_person || '',
            title: contact.title || '',
            primary_phone: contact.primary_phone || '',
            secondary_phone: contact.secondary_phone || '',
            mobile_phone: contact.mobile_phone || '',
            emergency_line: contact.emergency_line || '',
            toll_free_number: contact.toll_free_number || '',
            email: contact.email || '',
            emergency_email: contact.emergency_email || '',
            website_url: contact.website_url || '',
            physical_address: JSON.stringify(contact.physical_address) || '',
            response_time_minutes: contact.response_time_minutes || '',
            special_instructions: contact.special_instructions || '',
            notes: contact.notes || ''
        });
        setFormMode('edit');
        setDialogOpen(true);
    };

    const openCreateDialog = () => {
        resetForm();
        setFormMode('create');
        setDialogOpen(true);
    };

    const isContactFavorite = (contactId) => {
        return favorites.some(fav => fav.contact_id === contactId);
    };

    const renderContactCard = (contact) => (
        <Grid item xs={12} sm={6} md={4} lg={3} key={contact.id}>
            <StyledCard priority={contact.priority_level}>
                <CardContent sx={{ flexGrow: 1 }}>
                    <Box display="flex" alignItems="center" mb={2}>
                        <StyledAvatar contacttype={contact.contact_type}>
                            {getContactTypeIcon(contact.contact_type)}
                        </StyledAvatar>
                        <Box ml={2} flexGrow={1}>
                            <Typography variant="h6" component="div" noWrap>
                                {contact.organization_name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" noWrap>
                                {contact.contact_person}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {contact.department}
                            </Typography>
                        </Box>
                        <Box display="flex" flexDirection="column" alignItems="center">
                            <IconButton
                                size="small"
                                onClick={() => handleToggleFavorite(contact)}
                            >
                                {isContactFavorite(contact.id) ? (
                                    <StarIcon color="primary" />
                                ) : (
                                    <StarBorderIcon />
                                )}
                            </IconButton>
                            {contact.is_verified && (
                                <Tooltip title="Verified Contact">
                                    <VerifiedIcon color="success" fontSize="small" />
                                </Tooltip>
                            )}
                        </Box>
                    </Box>

                    <Divider sx={{ my: 1 }} />

                    <Box mb={1}>
                        <PriorityChip
                            label={`${contactService.getPriorityLevelDisplayName(contact.priority_level)} Priority`}
                            size="small"
                            priority={contact.priority_level}
                            icon={<PriorityIcon />}
                        />
                    </Box>

                    <Box mb={1}>
                        <Chip
                            label={contactService.getContactTypeDisplayName(contact.contact_type)}
                            size="small"
                            color="primary"
                            variant="outlined"
                        />
                    </Box>

                    <Box mb={1}>
                        <Typography variant="body2" display="flex" alignItems="center">
                            <PhoneIcon fontSize="small" sx={{ mr: 1 }} />
                            {contactService.formatPhoneNumber(contact.primary_phone)}
                        </Typography>
                    </Box>

                    {contact.emergency_line && (
                        <Box mb={1}>
                            <Typography variant="body2" display="flex" alignItems="center" color="error.main">
                                <EmergencyIcon fontSize="small" sx={{ mr: 1 }} />
                                Emergency: {contactService.formatPhoneNumber(contact.emergency_line)}
                            </Typography>
                        </Box>
                    )}

                    {contact.email && (
                        <Box mb={1}>
                            <Typography variant="body2" display="flex" alignItems="center" noWrap>
                                <EmailIcon fontSize="small" sx={{ mr: 1 }} />
                                {contact.email}
                            </Typography>
                        </Box>
                    )}

                    {contact.response_time_minutes && (
                        <Box mb={1}>
                            <Typography variant="body2" display="flex" alignItems="center">
                                <AccessTimeIcon fontSize="small" sx={{ mr: 1 }} />
                                Response: {contact.response_time_minutes} min
                            </Typography>
                        </Box>
                    )}

                    {contact.website_url && (
                        <Box mb={1}>
                            <Typography variant="body2" display="flex" alignItems="center" noWrap>
                                <WebIcon fontSize="small" sx={{ mr: 1 }} />
                                <a href={contact.website_url} target="_blank" rel="noopener noreferrer">
                                    Website
                                </a>
                            </Typography>
                        </Box>
                    )}

                    {contact.special_instructions && (
                        <Box mb={1}>
                            <Typography variant="caption" color="warning.main">
                                Special Instructions: {contact.special_instructions}
                            </Typography>
                        </Box>
                    )}
                </CardContent>

                <CardActions>
                    <Button
                        size="small"
                        startIcon={<CallIcon />}
                        href={`tel:${contact.primary_phone}`}
                        onClick={() => contactService.logContactUsage('emergency', contact.id, 'call', 'phone', null, null, null, 'Emergency call initiated')}
                    >
                        Call
                    </Button>
                    {contact.emergency_line && (
                        <Button
                            size="small"
                            startIcon={<EmergencyIcon />}
                            href={`tel:${contact.emergency_line}`}
                            color="error"
                            onClick={() => contactService.logContactUsage('emergency', contact.id, 'emergency_call', 'phone', null, null, null, 'Emergency line called')}
                        >
                            Emergency
                        </Button>
                    )}
                    <IconButton
                        size="small"
                        onClick={(e) => {
                            setActionMenuContact(contact);
                            setMenuAnchor(e.currentTarget);
                        }}
                    >
                        <MoreVertIcon />
                    </IconButton>
                </CardActions>
            </StyledCard>
        </Grid>
    );

    const renderContactList = (contact) => (
        <ListItem key={contact.id} divider>
            <ListItemAvatar>
                <Badge
                    overlap="circular"
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    badgeContent={
                        contact.is_verified ? (
                            <VerifiedIcon sx={{ color: '#4caf50', fontSize: 16 }} />
                        ) : null
                    }
                >
                    <StyledAvatar contacttype={contact.contact_type} sx={{ width: 48, height: 48 }}>
                        {getContactTypeIcon(contact.contact_type)}
                    </StyledAvatar>
                </Badge>
            </ListItemAvatar>
            <ListItemText
                primary={
                    <Box display="flex" alignItems="center">
                        <Typography variant="subtitle1" component="span">
                            {contact.organization_name}
                        </Typography>
                        <Box ml={2}>
                            <PriorityChip
                                label={contactService.getPriorityLevelDisplayName(contact.priority_level)}
                                size="small"
                                priority={contact.priority_level}
                            />
                        </Box>
                    </Box>
                }
                secondary={
                    <Box>
                        <Typography variant="body2" component="div">
                            {contact.contact_person} • {contactService.getContactTypeDisplayName(contact.contact_type)}
                        </Typography>
                        <Typography variant="body2" component="div">
                            📞 {contactService.formatPhoneNumber(contact.primary_phone)}
                            {contact.emergency_line && ` • 🚨 ${contactService.formatPhoneNumber(contact.emergency_line)}`}
                        </Typography>
                        {contact.email && (
                            <Typography variant="body2" component="div">
                                📧 {contact.email}
                            </Typography>
                        )}
                    </Box>
                }
            />
            <Box display="flex" alignItems="center" gap={1}>
                <IconButton
                    size="small"
                    onClick={() => handleToggleFavorite(contact)}
                >
                    {isContactFavorite(contact.id) ? (
                        <StarIcon color="primary" />
                    ) : (
                        <StarBorderIcon />
                    )}
                </IconButton>
                <Button
                    size="small"
                    startIcon={<CallIcon />}
                    href={`tel:${contact.primary_phone}`}
                >
                    Call
                </Button>
                {contact.emergency_line && (
                    <Button
                        size="small"
                        startIcon={<EmergencyIcon />}
                        href={`tel:${contact.emergency_line}`}
                        color="error"
                    >
                        Emergency
                    </Button>
                )}
                <IconButton
                    size="small"
                    onClick={(e) => {
                        setActionMenuContact(contact);
                        setMenuAnchor(e.currentTarget);
                    }}
                >
                    <MoreVertIcon />
                </IconButton>
            </Box>
        </ListItem>
    );

    return (
        <MainLayout>
            <Box sx={{ p: 3 }}>
                {/* Header */}
                <Box display="flex" justifyContent="between" alignItems="center" mb={3}>
                    <Typography variant="h4" component="h1" gutterBottom>
                        Emergency Contacts
                </Typography>
                <Box display="flex" gap={2}>
                    <Tooltip title="Refresh">
                        <IconButton onClick={loadEmergencyContacts}>
                            <RefreshIcon />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Export">
                        <IconButton onClick={handleExport}>
                            <DownloadIcon />
                        </IconButton>
                    </Tooltip>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={openCreateDialog}
                        color="error"
                    >
                        Add Emergency Contact
                    </Button>
                </Box>
            </Box>

            {/* Priority Contacts Section */}
            {priorityContacts.length > 0 && (
                <Paper sx={{ p: 2, mb: 3, backgroundColor: '#fff3e0' }}>
                    <Typography variant="h6" color="error" gutterBottom>
                        🚨 High Priority Emergency Contacts
                    </Typography>
                    <Grid container spacing={2}>
                        {priorityContacts.slice(0, 4).map(contact => (
                            <Grid item xs={12} sm={6} md={3} key={contact.id}>
                                <Card sx={{ backgroundColor: '#ffebee', border: '2px solid #f44336' }}>
                                    <CardContent sx={{ py: 1 }}>
                                        <Typography variant="subtitle2" noWrap>
                                            {contact.organization_name}
                                        </Typography>
                                        <Typography variant="body2">
                                            📞 {contactService.formatPhoneNumber(contact.primary_phone)}
                                        </Typography>
                                        {contact.emergency_line && (
                                            <Typography variant="body2" color="error">
                                                🚨 {contactService.formatPhoneNumber(contact.emergency_line)}
                                            </Typography>
                                        )}
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Paper>
            )}

            {/* Search and Filters */}
            <Paper sx={{ p: 2, mb: 3 }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            placeholder="Search emergency contacts..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSearch(searchTerm)}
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
                            <InputLabel>Contact Type</InputLabel>
                            <Select
                                value={contactTypeFilter}
                                onChange={(e) => setContactTypeFilter(e.target.value)}
                                label="Contact Type"
                            >
                                <MenuItem value="">All Types</MenuItem>
                                <MenuItem value="hospital">Hospital</MenuItem>
                                <MenuItem value="fire_department">Fire Department</MenuItem>
                                <MenuItem value="police">Police</MenuItem>
                                <MenuItem value="ambulance">Ambulance</MenuItem>
                                <MenuItem value="poison_control">Poison Control</MenuItem>
                                <MenuItem value="security">Security</MenuItem>
                                <MenuItem value="utility">Utility</MenuItem>
                                <MenuItem value="vendor">Vendor</MenuItem>
                                <MenuItem value="government">Government</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={2}>
                        <FormControl fullWidth>
                            <InputLabel>Priority</InputLabel>
                            <Select
                                value={priorityFilter}
                                onChange={(e) => setPriorityFilter(e.target.value)}
                                label="Priority"
                            >
                                <MenuItem value="">All Priorities</MenuItem>
                                <MenuItem value="1">Critical</MenuItem>
                                <MenuItem value="2">High</MenuItem>
                                <MenuItem value="3">Medium</MenuItem>
                                <MenuItem value="4">Low</MenuItem>
                                <MenuItem value="5">Information</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={2}>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={verifiedOnlyFilter}
                                    onChange={(e) => setVerifiedOnlyFilter(e.target.checked)}
                                />
                            }
                            label="Verified Only"
                        />
                    </Grid>
                    <Grid item xs={12} md={2}>
                        <Tabs
                            value={selectedTab}
                            onChange={(e, newValue) => setSelectedTab(newValue)}
                            variant="fullWidth"
                        >
                            <Tab label="All Contacts" />
                            <Tab label="Favorites" />
                        </Tabs>
                    </Grid>
                </Grid>
            </Paper>

            {/* Content */}
            {loading ? (
                <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
                    <CircularProgress />
                </Box>
            ) : (
                <>
                    {selectedTab === 0 ? (
                        // All Contacts
                        <>
                            {viewMode === 'grid' ? (
                                <Grid container spacing={3}>
                                    {filteredContacts.map(renderContactCard)}
                                </Grid>
                            ) : (
                                <Paper>
                                    <List>
                                        {filteredContacts.map(renderContactList)}
                                    </List>
                                </Paper>
                            )}

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <Box display="flex" justifyContent="center" mt={4}>
                                    <Pagination
                                        count={totalPages}
                                        page={page}
                                        onChange={(e, newPage) => setPage(newPage)}
                                        color="primary"
                                    />
                                </Box>
                            )}
                        </>
                    ) : (
                        // Favorites
                        <Grid container spacing={3}>
                            {favorites.map(favorite => {
                                const contact = contacts.find(c => c.id === favorite.contact_id);
                                return contact ? renderContactCard(contact) : null;
                            })}
                        </Grid>
                    )}

                    {(selectedTab === 0 ? filteredContacts : favorites).length === 0 && (
                        <Box textAlign="center" py={8}>
                            <EmergencyIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                            <Typography variant="h6" color="text.secondary">
                                {selectedTab === 0 ? 'No emergency contacts found' : 'No favorite emergency contacts'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {selectedTab === 0 ? 'Try adjusting your search filters' : 'Add emergency contacts to your favorites'}
                            </Typography>
                        </Box>
                    )}
                </>
            )}

            {/* Contact Form Dialog */}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="lg" fullWidth>
                <DialogTitle>
                    {formMode === 'create' ? 'Add New Emergency Contact' : 'Edit Emergency Contact'}
                </DialogTitle>
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12} md={4}>
                            <FormControl fullWidth required>
                                <InputLabel>Contact Type</InputLabel>
                                <Select
                                    value={formData.contact_type}
                                    onChange={(e) => setFormData({ ...formData, contact_type: e.target.value })}
                                    label="Contact Type"
                                >
                                    <MenuItem value="hospital">Hospital</MenuItem>
                                    <MenuItem value="fire_department">Fire Department</MenuItem>
                                    <MenuItem value="police">Police</MenuItem>
                                    <MenuItem value="ambulance">Ambulance</MenuItem>
                                    <MenuItem value="poison_control">Poison Control</MenuItem>
                                    <MenuItem value="security">Security</MenuItem>
                                    <MenuItem value="utility">Utility</MenuItem>
                                    <MenuItem value="vendor">Vendor</MenuItem>
                                    <MenuItem value="government">Government</MenuItem>
                                    <MenuItem value="other">Other</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <FormControl fullWidth required>
                                <InputLabel>Category</InputLabel>
                                <Select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    label="Category"
                                >
                                    <MenuItem value="emergency_medical">Emergency Medical</MenuItem>
                                    <MenuItem value="emergency_fire">Emergency Fire</MenuItem>
                                    <MenuItem value="emergency_police">Emergency Police</MenuItem>
                                    <MenuItem value="emergency_general">Emergency General</MenuItem>
                                    <MenuItem value="utility_emergency">Utility Emergency</MenuItem>
                                    <MenuItem value="security">Security</MenuItem>
                                    <MenuItem value="vendor_critical">Vendor Critical</MenuItem>
                                    <MenuItem value="government_health">Government Health</MenuItem>
                                    <MenuItem value="other">Other</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <FormControl fullWidth required>
                                <InputLabel>Priority Level</InputLabel>
                                <Select
                                    value={formData.priority_level}
                                    onChange={(e) => setFormData({ ...formData, priority_level: e.target.value })}
                                    label="Priority Level"
                                >
                                    <MenuItem value={1}>1 - Critical</MenuItem>
                                    <MenuItem value={2}>2 - High</MenuItem>
                                    <MenuItem value={3}>3 - Medium</MenuItem>
                                    <MenuItem value={4}>4 - Low</MenuItem>
                                    <MenuItem value={5}>5 - Information</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} md={8}>
                            <TextField
                                fullWidth
                                label="Organization Name"
                                value={formData.organization_name}
                                onChange={(e) => setFormData({ ...formData, organization_name: e.target.value })}
                                required
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                label="Department"
                                value={formData.department}
                                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                label="Contact Person"
                                value={formData.contact_person}
                                onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                label="Title"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <TextField
                                fullWidth
                                label="Primary Phone"
                                value={formData.primary_phone}
                                onChange={(e) => setFormData({ ...formData, primary_phone: e.target.value })}
                                required
                            />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <TextField
                                fullWidth
                                label="Emergency Line"
                                value={formData.emergency_line}
                                onChange={(e) => setFormData({ ...formData, emergency_line: e.target.value })}
                                helperText="Direct emergency number"
                            />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <TextField
                                fullWidth
                                label="Secondary Phone"
                                value={formData.secondary_phone}
                                onChange={(e) => setFormData({ ...formData, secondary_phone: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <TextField
                                fullWidth
                                label="Toll Free Number"
                                value={formData.toll_free_number}
                                onChange={(e) => setFormData({ ...formData, toll_free_number: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                label="Email"
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                label="Emergency Email"
                                type="email"
                                value={formData.emergency_email}
                                onChange={(e) => setFormData({ ...formData, emergency_email: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={8}>
                            <TextField
                                fullWidth
                                label="Website URL"
                                value={formData.website_url}
                                onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                label="Response Time (minutes)"
                                type="number"
                                value={formData.response_time_minutes}
                                onChange={(e) => setFormData({ ...formData, response_time_minutes: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Physical Address"
                                multiline
                                rows={2}
                                value={formData.physical_address}
                                onChange={(e) => setFormData({ ...formData, physical_address: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Special Instructions"
                                multiline
                                rows={2}
                                value={formData.special_instructions}
                                onChange={(e) => setFormData({ ...formData, special_instructions: e.target.value })}
                                helperText="Important instructions for contacting this organization"
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Notes"
                                multiline
                                rows={3}
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button
                        onClick={formMode === 'create' ? handleCreateContact : handleUpdateContact}
                        variant="contained"
                        color="error"
                    >
                        {formMode === 'create' ? 'Create' : 'Update'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Action Menu */}
            <Menu
                anchorEl={menuAnchor}
                open={Boolean(menuAnchor)}
                onClose={() => setMenuAnchor(null)}
            >
                <MenuItem onClick={() => {
                    openEditDialog(actionMenuContact);
                    setMenuAnchor(null);
                }}>
                    <ListItemIcon><EditIcon /></ListItemIcon>
                    <ListItemText>Edit</ListItemText>
                </MenuItem>
                <MenuItem onClick={() => {
                    handleVerifyContact(actionMenuContact?.id, !actionMenuContact?.is_verified);
                    setMenuAnchor(null);
                }}>
                    <ListItemIcon>
                        {actionMenuContact?.is_verified ? <CancelIcon /> : <VerifiedUserIcon />}
                    </ListItemIcon>
                    <ListItemText>
                        {actionMenuContact?.is_verified ? 'Unverify' : 'Verify'}
                    </ListItemText>
                </MenuItem>
                <MenuItem onClick={() => {
                    handleDeleteContact(actionMenuContact?.id);
                    setMenuAnchor(null);
                }}>
                    <ListItemIcon><DeleteIcon /></ListItemIcon>
                    <ListItemText>Delete</ListItemText>
                </MenuItem>
            </Menu>

            {/* Snackbars */}
            <Snackbar
                open={!!error}
                autoHideDuration={6000}
                onClose={() => setError('')}
            >
                <Alert severity="error" onClose={() => setError('')}>
                    {error}
                </Alert>
            </Snackbar>

            <Snackbar
                open={!!success}
                autoHideDuration={4000}
                onClose={() => setSuccess('')}
            >
                <Alert severity="success" onClose={() => setSuccess('')}>
                    {success}
                </Alert>
            </Snackbar>
        </Box>
        </MainLayout>
    );
};

export default EmergencyContacts;