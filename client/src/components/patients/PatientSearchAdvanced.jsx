// Enterprise Advanced Patient Search Component - athenaOne-inspired
import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  TextField,
  Card,
  CardContent,
  Typography,
  Avatar,
  Chip,
  Button,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  IconButton,
  Tooltip,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  CircularProgress,
  Paper,
  Autocomplete,
  ToggleButton,
  ToggleButtonGroup,
  Badge,
  Skeleton
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Clear as ClearIcon,
  ExpandMore as ExpandMoreIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  CalendarToday as CalendarIcon,
  LocationOn as LocationIcon,
  LocalHospital as MedicalIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  ViewList as ListViewIcon,
  ViewModule as GridViewIcon,
  Sort as SortIcon,
  ArrowUpward as ArrowUpIcon,
  ArrowDownward as ArrowDownIcon
} from '@mui/icons-material';
// import { format, parseISO, isValid } from 'date-fns';
import { usePatientSearch } from '../../hooks/usePatientData';
import { useNavigate } from 'react-router-dom';

const PatientSearchAdvanced = ({
  onPatientSelect,
  showResults = true,
  maxResults = 50,
  enableFilters = true,
  compactMode = false
}) => {
  const navigate = useNavigate();
  const {
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    searchResults,
    totalResults,
    hasMore,
    isSearching,
    searchError
  } = usePatientSearch();

  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'
  const [sortBy, setSortBy] = useState('lastVisit');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedPatients, setSelectedPatients] = useState([]);

  // Search field options for advanced search
  const searchFields = [
    { value: 'all', label: 'All Fields' },
    { value: 'name', label: 'Name' },
    { value: 'uhid', label: 'UHID' },
    { value: 'phone', label: 'Phone' },
    { value: 'email', label: 'Email' },
    { value: 'ssn', label: 'SSN' },
    { value: 'dob', label: 'Date of Birth' }
  ];

  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'deceased', label: 'Deceased' },
    { value: 'transferred', label: 'Transferred' }
  ];

  const ageRanges = [
    { value: 'all', label: 'All Ages' },
    { value: '0-17', label: 'Pediatric (0-17)' },
    { value: '18-64', label: 'Adult (18-64)' },
    { value: '65+', label: 'Senior (65+)' }
  ];

  const insuranceTypes = [
    { value: 'all', label: 'All Insurance' },
    { value: 'medicare', label: 'Medicare' },
    { value: 'medicaid', label: 'Medicaid' },
    { value: 'private', label: 'Private' },
    { value: 'self_pay', label: 'Self Pay' },
    { value: 'uninsured', label: 'Uninsured' }
  ];

  // Handle search input with debouncing
  const handleSearchChange = useCallback((event) => {
    setSearchQuery(event.target.value);
  }, [setSearchQuery]);

  // Handle filter changes
  const handleFilterChange = (filterKey, value) => {
    setFilters(prev => ({
      ...prev,
      [filterKey]: value
    }));
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({});
    setSearchQuery('');
  };

  // Handle patient selection
  const handlePatientSelect = (patient) => {
    if (onPatientSelect) {
      onPatientSelect(patient);
    } else {
      navigate(`/patients/${patient.id}`);
    }
  };

  // Toggle patient selection for bulk operations
  const togglePatientSelection = (patientId) => {
    setSelectedPatients(prev =>
      prev.includes(patientId)
        ? prev.filter(id => id !== patientId)
        : [...prev, patientId]
    );
  };

  // Format patient display data
  const formatPatientAge = (dateOfBirth) => {
    if (!dateOfBirth) return 'Unknown';
    try {
      const birthDate = typeof dateOfBirth === 'string' ? parseISO(dateOfBirth) : dateOfBirth;
      if (!isValid(birthDate)) return 'Unknown';

      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();

      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        return age - 1;
      }
      return age;
    } catch (error) {
      return 'Unknown';
    }
  };

  const formatLastVisit = (lastVisit) => {
    if (!lastVisit) return 'No visits';
    try {
      const visitDate = typeof lastVisit === 'string' ? parseISO(lastVisit) : lastVisit;
      if (!isValid(visitDate)) return 'Invalid date';
      return format(visitDate, 'MMM dd, yyyy');
    } catch (error) {
      return 'Invalid date';
    }
  };

  // Patient status color and icon
  const getPatientStatusInfo = (patient) => {
    const status = patient.status?.toLowerCase() || 'active';
    const lastVisit = patient.lastVisit;
    const hasAlerts = patient.alerts && patient.alerts.length > 0;

    if (status === 'deceased') {
      return { color: 'error', icon: <WarningIcon />, label: 'Deceased' };
    }
    if (status === 'inactive') {
      return { color: 'warning', icon: <ScheduleIcon />, label: 'Inactive' };
    }
    if (hasAlerts) {
      return { color: 'warning', icon: <WarningIcon />, label: 'Has Alerts' };
    }
    return { color: 'success', icon: <CheckCircleIcon />, label: 'Active' };
  };

  // Render loading skeleton
  const renderLoadingSkeleton = () => (
    <Box>
      {[...Array(5)].map((_, index) => (
        <Card key={index} sx={{ mb: 1 }}>
          <CardContent sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Skeleton variant="circular" width={40} height={40} sx={{ mr: 2 }} />
              <Box sx={{ flexGrow: 1 }}>
                <Skeleton variant="text" width="60%" />
                <Skeleton variant="text" width="40%" />
              </Box>
              <Skeleton variant="rectangular" width={60} height={20} />
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );

  // Render patient list item
  const renderPatientListItem = (patient) => {
    const statusInfo = getPatientStatusInfo(patient);
    const age = formatPatientAge(patient.dateOfBirth);
    const lastVisit = formatLastVisit(patient.lastVisit);
    const isSelected = selectedPatients.includes(patient.id);

    return (
      <Card
        key={patient.id}
        sx={{
          mb: 1,
          cursor: 'pointer',
          '&:hover': { boxShadow: 2 },
          border: isSelected ? 2 : 1,
          borderColor: isSelected ? 'primary.main' : 'divider'
        }}
        onClick={() => handlePatientSelect(patient)}
      >
        <CardContent sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* Patient Avatar */}
            <Avatar
              src={patient.photoUrl}
              sx={{
                width: 48,
                height: 48,
                mr: 2,
                bgcolor: patient.gender === 'Female' ? 'pink.100' : 'blue.100'
              }}
            >
              {patient.photoUrl ? null : (
                <PersonIcon color={patient.gender === 'Female' ? 'secondary' : 'primary'} />
              )}
            </Avatar>

            {/* Patient Info */}
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                {patient.title} {patient.firstName} {patient.lastName}
                {patient.alerts && patient.alerts.length > 0 && (
                  <Badge
                    badgeContent={patient.alerts.length}
                    color="warning"
                    sx={{ ml: 1 }}
                  >
                    <WarningIcon fontSize="small" color="warning" />
                  </Badge>
                )}
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Typography variant="body2" color="text.secondary">
                  UHID: {patient.uhid}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {patient.gender}, {age} years
                </Typography>
                {patient.phone && (
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <PhoneIcon fontSize="small" sx={{ mr: 0.5 }} />
                    <Typography variant="body2" color="text.secondary">
                      {patient.phone}
                    </Typography>
                  </Box>
                )}
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                <Chip
                  icon={statusInfo.icon}
                  label={statusInfo.label}
                  size="small"
                  color={statusInfo.color}
                  variant="outlined"
                />
                {patient.insuranceStatus && (
                  <Chip
                    label={patient.insuranceStatus}
                    size="small"
                    variant="outlined"
                  />
                )}
                {patient.provider && (
                  <Typography variant="caption" color="text.secondary">
                    Provider: {patient.provider}
                  </Typography>
                )}
              </Box>
            </Box>

            {/* Quick Actions */}
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
              <Typography variant="caption" color="text.secondary">
                Last Visit: {lastVisit}
              </Typography>
              {patient.nextAppointment && (
                <Typography variant="caption" color="primary.main">
                  Next: {format(parseISO(patient.nextAppointment), 'MMM dd')}
                </Typography>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>
    );
  };

  return (
    <Box>
      {/* Search Header */}
      <Paper elevation={1} sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          {/* Main Search Input */}
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Search patients by name, UHID, phone, or email..."
              value={searchQuery}
              onChange={handleSearchChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
                endAdornment: searchQuery && (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setSearchQuery('')} edge="end">
                      <ClearIcon />
                    </IconButton>
                  </InputAdornment>
                )
              }}
              variant="outlined"
              size="small"
            />
          </Grid>

          {/* View Controls */}
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1 }}>
              {/* Results Count */}
              {totalResults > 0 && (
                <Typography variant="body2" color="text.secondary">
                  {totalResults} patient{totalResults !== 1 ? 's' : ''} found
                  {hasMore && ' (showing first 50)'}
                </Typography>
              )}

              {/* View Mode Toggle */}
              <ToggleButtonGroup
                value={viewMode}
                exclusive
                onChange={(_, newMode) => newMode && setViewMode(newMode)}
                size="small"
              >
                <ToggleButton value="list">
                  <ListViewIcon fontSize="small" />
                </ToggleButton>
                <ToggleButton value="grid">
                  <GridViewIcon fontSize="small" />
                </ToggleButton>
              </ToggleButtonGroup>

              {/* Advanced Filters Toggle */}
              {enableFilters && (
                <Button
                  startIcon={<FilterIcon />}
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  variant={showAdvancedFilters ? 'contained' : 'outlined'}
                  size="small"
                >
                  Filters
                </Button>
              )}
            </Box>
          </Grid>
        </Grid>

        {/* Advanced Filters */}
        {enableFilters && showAdvancedFilters && (
          <Accordion expanded={showAdvancedFilters} sx={{ mt: 2 }}>
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={filters.status || 'all'}
                      label="Status"
                      onChange={(e) => handleFilterChange('status', e.target.value)}
                    >
                      {statusOptions.map(option => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Age Range</InputLabel>
                    <Select
                      value={filters.ageRange || 'all'}
                      label="Age Range"
                      onChange={(e) => handleFilterChange('ageRange', e.target.value)}
                    >
                      {ageRanges.map(option => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Insurance</InputLabel>
                    <Select
                      value={filters.insurance || 'all'}
                      label="Insurance"
                      onChange={(e) => handleFilterChange('insurance', e.target.value)}
                    >
                      {insuranceTypes.map(option => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="outlined"
                      onClick={clearFilters}
                      size="small"
                      fullWidth
                    >
                      Clear Filters
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        )}
      </Paper>

      {/* Search Results */}
      {showResults && (
        <Box>
          {/* Loading State */}
          {isSearching && renderLoadingSkeleton()}

          {/* Error State */}
          {searchError && (
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 4 }}>
                <Typography color="error" gutterBottom>
                  Search failed: {searchError}
                </Typography>
                <Button onClick={() => window.location.reload()}>
                  Try Again
                </Button>
              </CardContent>
            </Card>
          )}

          {/* No Results */}
          {!isSearching && searchQuery && searchResults.length === 0 && !searchError && (
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 4 }}>
                <PersonIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  No patients found
                </Typography>
                <Typography color="text.secondary">
                  Try adjusting your search criteria or filters
                </Typography>
              </CardContent>
            </Card>
          )}

          {/* Results List */}
          {!isSearching && searchResults.length > 0 && (
            <Box>
              {searchResults.map(patient => renderPatientListItem(patient))}

              {hasMore && (
                <Box sx={{ textAlign: 'center', mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Showing {searchResults.length} of {totalResults} results
                  </Typography>
                  <Button size="small" sx={{ mt: 1 }}>
                    Load More
                  </Button>
                </Box>
              )}
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
};

export default PatientSearchAdvanced;