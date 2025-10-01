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
    Pagination
} from '@mui/material';
import {
    Search as SearchIcon,
    Phone as PhoneIcon,
    Email as EmailIcon,
    Person as PersonIcon,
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
    Warning as WarningIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { MainLayout } from '../../components/layout';
import contactService from '../../services/contactService';

const StyledCard = styled(Card)(({ theme }) => ({
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    transition: 'all 0.3s ease-in-out',
    '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: theme.shadows[8],
    },
}));

const StyledAvatar = styled(Avatar)(({ theme, status }) => ({
    width: 56,
    height: 56,
    border: `3px solid ${contactService.getAvailabilityStatusColor(status)}`,
    position: 'relative',
    '&::after': status === 'on_call' ? {
        content: '""',
        position: 'absolute',
        top: 0,
        right: 0,
        width: 16,
        height: 16,
        backgroundColor: '#f44336',
        borderRadius: '50%',
        border: `2px solid ${theme.palette.background.paper}`,
    } : {},
}));

const StatusIndicator = styled(Box)(({ theme, status }) => ({
    width: 12,
    height: 12,
    borderRadius: '50%',
    backgroundColor: contactService.getAvailabilityStatusColor(status),
    display: 'inline-block',
    marginRight: theme.spacing(1),
}));

const PhoneDirectory = () => {
    const [staff, setStaff] = useState([]);
    const [filteredStaff, setFilteredStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Search and filter states
    const [searchTerm, setSearchTerm] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [availabilityFilter, setAvailabilityFilter] = useState('');
    const [onCallFilter, setOnCallFilter] = useState(false);
    const [verifiedOnlyFilter, setVerifiedOnlyFilter] = useState(false);

    // UI states
    const [selectedTab, setSelectedTab] = useState(0);
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
    const [selectedStaff, setSelectedStaff] = useState(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [menuAnchor, setMenuAnchor] = useState(null);
    const [actionMenuStaff, setActionMenuStaff] = useState(null);

    // Form states
    const [formData, setFormData] = useState({
        employee_id: '',
        first_name: '',
        last_name: '',
        middle_name: '',
        title: '',
        role: '',
        department_id: '',
        primary_phone: '',
        secondary_phone: '',
        mobile_phone: '',
        email: '',
        office_location: '',
        extension: ''
    });
    const [formMode, setFormMode] = useState('create'); // 'create' or 'edit'

    // Pagination
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [itemsPerPage] = useState(12);

    // Favorites
    const [favorites, setFavorites] = useState([]);

    // Load data on component mount
    useEffect(() => {
        loadStaffDirectory();
        loadFavorites();
    }, [page, departmentFilter, roleFilter, availabilityFilter, onCallFilter]);

    // Filter staff based on search term
    useEffect(() => {
        if (!searchTerm) {
            setFilteredStaff(staff);
        } else {
            const filtered = staff.filter(member =>
                member.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                member.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                member.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                member.employee_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                member.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                member.role?.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredStaff(filtered);
        }
    }, [staff, searchTerm]);

    const loadStaffDirectory = async () => {
        try {
            setLoading(true);
            const filters = {
                page,
                limit: itemsPerPage,
                ...(departmentFilter && { department: departmentFilter }),
                ...(roleFilter && { role: roleFilter }),
                ...(availabilityFilter && { availability_status: availabilityFilter }),
                ...(onCallFilter && { on_call_only: true })
            };

            const result = await contactService.getStaffDirectory(filters);

            if (result.success) {
                setStaff(result.data);
                setTotalPages(result.pagination?.totalPages || 1);
                setError('');
            } else {
                setError(result.message);
                setStaff([]);
            }
        } catch (err) {
            setError('Failed to load staff directory');
            console.error('Error loading staff:', err);
        } finally {
            setLoading(false);
        }
    };

    const loadFavorites = async () => {
        try {
            const result = await contactService.getFavoriteContacts();
            if (result.success) {
                setFavorites(result.data.filter(fav => fav.contact_type === 'staff'));
            }
        } catch (err) {
            console.error('Error loading favorites:', err);
        }
    };

    const handleSearch = useCallback(async (term) => {
        if (term.trim()) {
            try {
                setLoading(true);
                const result = await contactService.searchStaff(term, {
                    limit: itemsPerPage,
                    ...(departmentFilter && { department: departmentFilter }),
                    ...(roleFilter && { role: roleFilter }),
                    ...(availabilityFilter && { availability_status: availabilityFilter })
                });

                if (result.success) {
                    setStaff(result.data);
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
            loadStaffDirectory();
        }
    }, [departmentFilter, roleFilter, availabilityFilter, itemsPerPage]);

    const handleCreateStaff = async () => {
        try {
            const result = await contactService.createStaffMember(formData);
            if (result.success) {
                setSuccess('Staff member created successfully');
                setDialogOpen(false);
                resetForm();
                loadStaffDirectory();
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError('Failed to create staff member');
        }
    };

    const handleUpdateStaff = async () => {
        try {
            const result = await contactService.updateStaffMember(selectedStaff.id, formData);
            if (result.success) {
                setSuccess('Staff member updated successfully');
                setDialogOpen(false);
                resetForm();
                loadStaffDirectory();
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError('Failed to update staff member');
        }
    };

    const handleDeleteStaff = async (staffId) => {
        if (window.confirm('Are you sure you want to delete this staff member?')) {
            try {
                const result = await contactService.deleteStaffMember(staffId);
                if (result.success) {
                    setSuccess('Staff member deleted successfully');
                    loadStaffDirectory();
                } else {
                    setError(result.message);
                }
            } catch (err) {
                setError('Failed to delete staff member');
            }
        }
    };

    const handleToggleFavorite = async (staffMember) => {
        try {
            const existingFavorite = favorites.find(fav => fav.contact_id === staffMember.id);

            if (existingFavorite) {
                const result = await contactService.removeFromFavorites(existingFavorite.id);
                if (result.success) {
                    setSuccess('Removed from favorites');
                    loadFavorites();
                }
            } else {
                const result = await contactService.addToFavorites(
                    'staff',
                    staffMember.id,
                    `${staffMember.first_name} ${staffMember.last_name}`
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

    const handleUpdateAvailability = async (staffId, availabilityData) => {
        try {
            const result = await contactService.updateStaffAvailability(staffId, availabilityData);
            if (result.success) {
                setSuccess('Availability updated successfully');
                loadStaffDirectory();
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError('Failed to update availability');
        }
    };

    const handleExport = async () => {
        try {
            const result = await contactService.exportContactsToCSV('staff', {
                ...(departmentFilter && { department: departmentFilter }),
                ...(roleFilter && { role: roleFilter }),
                ...(availabilityFilter && { availability_status: availabilityFilter })
            });

            if (result.success) {
                setSuccess('Staff directory exported successfully');
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError('Export failed');
        }
    };

    const resetForm = () => {
        setFormData({
            employee_id: '',
            first_name: '',
            last_name: '',
            middle_name: '',
            title: '',
            role: '',
            department_id: '',
            primary_phone: '',
            secondary_phone: '',
            mobile_phone: '',
            email: '',
            office_location: '',
            extension: ''
        });
        setSelectedStaff(null);
        setFormMode('create');
    };

    const openEditDialog = (staffMember) => {
        setSelectedStaff(staffMember);
        setFormData({
            employee_id: staffMember.employee_id || '',
            first_name: staffMember.first_name || '',
            last_name: staffMember.last_name || '',
            middle_name: staffMember.middle_name || '',
            title: staffMember.title || '',
            role: staffMember.role || '',
            department_id: staffMember.department_id || '',
            primary_phone: staffMember.primary_phone || '',
            secondary_phone: staffMember.secondary_phone || '',
            mobile_phone: staffMember.mobile_phone || '',
            email: staffMember.email || '',
            office_location: staffMember.office_location || '',
            extension: staffMember.extension || ''
        });
        setFormMode('edit');
        setDialogOpen(true);
    };

    const openCreateDialog = () => {
        resetForm();
        setFormMode('create');
        setDialogOpen(true);
    };

    const isStaffFavorite = (staffId) => {
        return favorites.some(fav => fav.contact_id === staffId);
    };

    const renderStaffCard = (staffMember) => (
        <Grid item xs={12} sm={6} md={4} lg={3} key={staffMember.id}>
            <StyledCard>
                <CardContent sx={{ flexGrow: 1 }}>
                    <Box display="flex" alignItems="center" mb={2}>
                        <StyledAvatar
                            status={staffMember.availability_status}
                            src={staffMember.profile_image_url}
                        >
                            {staffMember.first_name?.[0]}{staffMember.last_name?.[0]}
                        </StyledAvatar>
                        <Box ml={2} flexGrow={1}>
                            <Typography variant="h6" component="div" noWrap>
                                {staffMember.first_name} {staffMember.last_name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" noWrap>
                                {staffMember.title}
                            </Typography>
                            <Box display="flex" alignItems="center" mt={0.5}>
                                <StatusIndicator status={staffMember.availability_status} />
                                <Typography variant="caption">
                                    {contactService.getAvailabilityStatusDisplayName(staffMember.availability_status)}
                                </Typography>
                            </Box>
                        </Box>
                        <IconButton
                            size="small"
                            onClick={() => handleToggleFavorite(staffMember)}
                        >
                            {isStaffFavorite(staffMember.id) ? (
                                <StarIcon color="primary" />
                            ) : (
                                <StarBorderIcon />
                            )}
                        </IconButton>
                    </Box>

                    <Divider sx={{ my: 1 }} />

                    <Box mb={1}>
                        <Chip
                            label={contactService.getStaffRoleDisplayName(staffMember.role)}
                            size="small"
                            color="primary"
                            variant="outlined"
                        />
                        {staffMember.is_on_call && (
                            <Chip
                                label="On Call"
                                size="small"
                                color="error"
                                sx={{ ml: 1 }}
                            />
                        )}
                    </Box>

                    <Box mb={1}>
                        <Typography variant="body2" display="flex" alignItems="center">
                            <PhoneIcon fontSize="small" sx={{ mr: 1 }} />
                            {contactService.formatPhoneNumber(staffMember.primary_phone)}
                        </Typography>
                    </Box>

                    <Box mb={1}>
                        <Typography variant="body2" display="flex" alignItems="center" noWrap>
                            <EmailIcon fontSize="small" sx={{ mr: 1 }} />
                            {staffMember.email}
                        </Typography>
                    </Box>

                    {staffMember.office_location && (
                        <Box mb={1}>
                            <Typography variant="body2" display="flex" alignItems="center">
                                <LocationIcon fontSize="small" sx={{ mr: 1 }} />
                                {staffMember.office_location}
                            </Typography>
                        </Box>
                    )}

                    {staffMember.extension && (
                        <Box mb={1}>
                            <Typography variant="body2" color="text.secondary">
                                Ext: {staffMember.extension}
                            </Typography>
                        </Box>
                    )}

                    <Typography variant="caption" color="text.secondary">
                        ID: {staffMember.employee_id}
                    </Typography>
                </CardContent>

                <CardActions>
                    <Button
                        size="small"
                        startIcon={<CallIcon />}
                        href={`tel:${staffMember.primary_phone}`}
                        onClick={() => contactService.logContactUsage('staff', staffMember.id, 'call', 'phone', null, null, null, 'Direct call initiated')}
                    >
                        Call
                    </Button>
                    <Button
                        size="small"
                        startIcon={<EmailIcon />}
                        href={`mailto:${staffMember.email}`}
                        onClick={() => contactService.logContactUsage('staff', staffMember.id, 'email', 'email', null, null, null, 'Email initiated')}
                    >
                        Email
                    </Button>
                    <IconButton
                        size="small"
                        onClick={(e) => {
                            setActionMenuStaff(staffMember);
                            setMenuAnchor(e.currentTarget);
                        }}
                    >
                        <MoreVertIcon />
                    </IconButton>
                </CardActions>
            </StyledCard>
        </Grid>
    );

    const renderStaffList = (staffMember) => (
        <ListItem key={staffMember.id} divider>
            <ListItemAvatar>
                <Badge
                    overlap="circular"
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    badgeContent={
                        staffMember.is_on_call ? (
                            <CheckCircleIcon sx={{ color: '#f44336', fontSize: 16 }} />
                        ) : null
                    }
                >
                    <StyledAvatar
                        status={staffMember.availability_status}
                        src={staffMember.profile_image_url}
                        sx={{ width: 48, height: 48 }}
                    >
                        {staffMember.first_name?.[0]}{staffMember.last_name?.[0]}
                    </StyledAvatar>
                </Badge>
            </ListItemAvatar>
            <ListItemText
                primary={
                    <Box display="flex" alignItems="center">
                        <Typography variant="subtitle1" component="span">
                            {staffMember.first_name} {staffMember.last_name}
                        </Typography>
                        <Box ml={2}>
                            <StatusIndicator status={staffMember.availability_status} />
                            <Typography variant="caption" component="span">
                                {contactService.getAvailabilityStatusDisplayName(staffMember.availability_status)}
                            </Typography>
                        </Box>
                    </Box>
                }
                secondary={
                    <Box>
                        <Typography variant="body2" component="div">
                            {staffMember.title} • {contactService.getStaffRoleDisplayName(staffMember.role)}
                        </Typography>
                        <Typography variant="body2" component="div">
                            📞 {contactService.formatPhoneNumber(staffMember.primary_phone)} • 📧 {staffMember.email}
                        </Typography>
                        {staffMember.office_location && (
                            <Typography variant="body2" component="div">
                                📍 {staffMember.office_location}
                            </Typography>
                        )}
                    </Box>
                }
            />
            <Box display="flex" alignItems="center" gap={1}>
                <IconButton
                    size="small"
                    onClick={() => handleToggleFavorite(staffMember)}
                >
                    {isStaffFavorite(staffMember.id) ? (
                        <StarIcon color="primary" />
                    ) : (
                        <StarBorderIcon />
                    )}
                </IconButton>
                <Button
                    size="small"
                    startIcon={<CallIcon />}
                    href={`tel:${staffMember.primary_phone}`}
                >
                    Call
                </Button>
                <IconButton
                    size="small"
                    onClick={(e) => {
                        setActionMenuStaff(staffMember);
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
                        Phone Directory
                    </Typography>
                <Box display="flex" gap={2}>
                    <Tooltip title="Refresh">
                        <IconButton onClick={loadStaffDirectory}>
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
                    >
                        Add Staff
                    </Button>
                </Box>
            </Box>

            {/* Search and Filters */}
            <Paper sx={{ p: 2, mb: 3 }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            placeholder="Search staff members..."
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
                            <InputLabel>Role</InputLabel>
                            <Select
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                                label="Role"
                            >
                                <MenuItem value="">All Roles</MenuItem>
                                <MenuItem value="doctor">Doctor</MenuItem>
                                <MenuItem value="nurse">Nurse</MenuItem>
                                <MenuItem value="administrator">Administrator</MenuItem>
                                <MenuItem value="technician">Technician</MenuItem>
                                <MenuItem value="pharmacist">Pharmacist</MenuItem>
                                <MenuItem value="receptionist">Receptionist</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={2}>
                        <FormControl fullWidth>
                            <InputLabel>Availability</InputLabel>
                            <Select
                                value={availabilityFilter}
                                onChange={(e) => setAvailabilityFilter(e.target.value)}
                                label="Availability"
                            >
                                <MenuItem value="">All Status</MenuItem>
                                <MenuItem value="available">Available</MenuItem>
                                <MenuItem value="busy">Busy</MenuItem>
                                <MenuItem value="away">Away</MenuItem>
                                <MenuItem value="on_call">On Call</MenuItem>
                                <MenuItem value="offline">Offline</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={2}>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={onCallFilter}
                                    onChange={(e) => setOnCallFilter(e.target.checked)}
                                />
                            }
                            label="On Call Only"
                        />
                    </Grid>
                    <Grid item xs={12} md={2}>
                        <Tabs
                            value={selectedTab}
                            onChange={(e, newValue) => setSelectedTab(newValue)}
                            variant="fullWidth"
                        >
                            <Tab label="All Staff" />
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
                        // All Staff
                        <>
                            {viewMode === 'grid' ? (
                                <Grid container spacing={3}>
                                    {filteredStaff.map(renderStaffCard)}
                                </Grid>
                            ) : (
                                <Paper>
                                    <List>
                                        {filteredStaff.map(renderStaffList)}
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
                                const staffMember = staff.find(s => s.id === favorite.contact_id);
                                return staffMember ? renderStaffCard(staffMember) : null;
                            })}
                        </Grid>
                    )}

                    {(selectedTab === 0 ? filteredStaff : favorites).length === 0 && (
                        <Box textAlign="center" py={8}>
                            <PersonIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                            <Typography variant="h6" color="text.secondary">
                                {selectedTab === 0 ? 'No staff members found' : 'No favorite contacts'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {selectedTab === 0 ? 'Try adjusting your search filters' : 'Add staff members to your favorites'}
                            </Typography>
                        </Box>
                    )}
                </>
            )}

            {/* Staff Form Dialog */}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle>
                    {formMode === 'create' ? 'Add New Staff Member' : 'Edit Staff Member'}
                </DialogTitle>
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                label="Employee ID"
                                value={formData.employee_id}
                                onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                                required
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <FormControl fullWidth required>
                                <InputLabel>Role</InputLabel>
                                <Select
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    label="Role"
                                >
                                    <MenuItem value="doctor">Doctor</MenuItem>
                                    <MenuItem value="nurse">Nurse</MenuItem>
                                    <MenuItem value="administrator">Administrator</MenuItem>
                                    <MenuItem value="technician">Technician</MenuItem>
                                    <MenuItem value="pharmacist">Pharmacist</MenuItem>
                                    <MenuItem value="receptionist">Receptionist</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                label="First Name"
                                value={formData.first_name}
                                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                                required
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                label="Middle Name"
                                value={formData.middle_name}
                                onChange={(e) => setFormData({ ...formData, middle_name: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                label="Last Name"
                                value={formData.last_name}
                                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                                required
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
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                label="Office Location"
                                value={formData.office_location}
                                onChange={(e) => setFormData({ ...formData, office_location: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                label="Primary Phone"
                                value={formData.primary_phone}
                                onChange={(e) => setFormData({ ...formData, primary_phone: e.target.value })}
                                required
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                label="Secondary Phone"
                                value={formData.secondary_phone}
                                onChange={(e) => setFormData({ ...formData, secondary_phone: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                label="Mobile Phone"
                                value={formData.mobile_phone}
                                onChange={(e) => setFormData({ ...formData, mobile_phone: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={8}>
                            <TextField
                                fullWidth
                                label="Email"
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                label="Extension"
                                value={formData.extension}
                                onChange={(e) => setFormData({ ...formData, extension: e.target.value })}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button
                        onClick={formMode === 'create' ? handleCreateStaff : handleUpdateStaff}
                        variant="contained"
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
                    openEditDialog(actionMenuStaff);
                    setMenuAnchor(null);
                }}>
                    <ListItemIcon><EditIcon /></ListItemIcon>
                    <ListItemText>Edit</ListItemText>
                </MenuItem>
                <MenuItem onClick={() => {
                    handleDeleteStaff(actionMenuStaff?.id);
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

export default PhoneDirectory;