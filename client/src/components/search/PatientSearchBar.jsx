/**
 * Enterprise-Grade Patient Search Bar Component
 * Advanced autocomplete search with multiple search criteria
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Autocomplete,
  TextField,
  InputAdornment,
  Paper,
  Box,
  Typography,
  Avatar,
  Chip,
  IconButton,
  Popper,
  ClickAwayListener,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  alpha,
  useTheme
} from '@mui/material';
import {
  Search as SearchIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  CreditCard as CardIcon,
  Cake as BirthIcon,
  Business as InsuranceIcon,
  Tag as IDIcon,
  Clear as ClearIcon,
  History as HistoryIcon
} from '@mui/icons-material';

import { selectUser, selectOrganization } from '../../store/slices/authSlice';
import { usePatientNavigation } from '../../hooks/usePatientNavigation';

const PatientSearchBar = ({
  variant = 'outlined',
  size = 'small',
  placeholder = 'Search patients...',
  showHistory = true,
  maxWidth = 400
}) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);
  const { navigateToPatient } = usePatientNavigation();

  const [searchValue, setSearchValue] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [showResults, setShowResults] = useState(false);

  // Mock patient database - In real app, this would come from API
  const mockPatients = useMemo(() => [
    {
      id: 'PAT001',
      uhid: 'KLE18556',
      name: 'Amit Rao',
      phone: '+91 9876543210',
      email: 'amit.rao@email.com',
      dateOfBirth: '1985-05-15',
      aadhar: '1234-5678-9012',
      insuranceNumber: 'INS001234',
      age: 38,
      gender: 'Male',
      lastVisit: '2024-01-15',
      department: 'Cardiology'
    },
    {
      id: 'PAT002',
      uhid: 'KLE18547',
      name: 'Sachinkumar Godha',
      phone: '+91 9876543211',
      email: 'sachin.godha@email.com',
      dateOfBirth: '1990-08-22',
      aadhar: '2345-6789-0123',
      insuranceNumber: 'INS002345',
      age: 33,
      gender: 'Male',
      lastVisit: '2024-01-20',
      department: 'Internal Medicine'
    },
    {
      id: 'PAT003',
      uhid: 'KLE18550',
      name: 'Rashmiben Patel',
      phone: '+91 9876543212',
      email: 'rashmi.patel@email.com',
      dateOfBirth: '1975-12-10',
      aadhar: '3456-7890-1234',
      insuranceNumber: 'INS003456',
      age: 48,
      gender: 'Female',
      lastVisit: '2024-01-18',
      department: 'Gynecology'
    },
    {
      id: 'PAT004',
      uhid: 'KLE18558',
      name: 'Vikram Singh',
      phone: '+91 9876543213',
      email: 'vikram.singh@email.com',
      dateOfBirth: '1995-03-08',
      aadhar: '4567-8901-2345',
      insuranceNumber: 'INS004567',
      age: 29,
      gender: 'Male',
      lastVisit: '2024-01-25',
      department: 'Orthopedics'
    },
    {
      id: 'PAT005',
      uhid: 'KLE18560',
      name: 'Priya Sharma',
      phone: '+91 9876543214',
      email: 'priya.sharma@email.com',
      dateOfBirth: '1988-11-30',
      aadhar: '5678-9012-3456',
      insuranceNumber: 'INS005678',
      age: 35,
      gender: 'Female',
      lastVisit: '2024-01-22',
      department: 'Pediatrics'
    }
  ], []);

  // Load search history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('patientSearchHistory');
    if (savedHistory) {
      setSearchHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Search function with multiple criteria
  const searchPatients = (query) => {
    if (!query || query.length < 2) {
      setSearchResults([]);
      return;
    }

    setIsLoading(true);

    // Simulate API delay
    setTimeout(() => {
      const lowercaseQuery = query.toLowerCase();
      const results = mockPatients.filter(patient => {
        return (
          patient.name.toLowerCase().includes(lowercaseQuery) ||
          patient.uhid.toLowerCase().includes(lowercaseQuery) ||
          patient.phone.includes(query) ||
          patient.email.toLowerCase().includes(lowercaseQuery) ||
          patient.aadhar.includes(query) ||
          patient.insuranceNumber.toLowerCase().includes(lowercaseQuery) ||
          patient.dateOfBirth.includes(query)
        );
      });

      setSearchResults(results);
      setIsLoading(false);
    }, 300);
  };

  // Handle input change
  const handleInputChange = (event, newValue) => {
    setSearchValue(newValue);
    searchPatients(newValue);
    setShowResults(true);
  };

  // Handle patient selection
  const handlePatientSelect = (patient) => {
    if (patient) {
      // Add to search history
      const newHistory = [patient, ...searchHistory.filter(p => p.id !== patient.id)].slice(0, 5);
      setSearchHistory(newHistory);
      localStorage.setItem('patientSearchHistory', JSON.stringify(newHistory));

      // Navigate to patient page
      navigateToPatient(patient.uhid);

      // Clear search
      setSearchValue('');
      setShowResults(false);
    }
  };

  // Clear search
  const handleClear = () => {
    setSearchValue('');
    setSearchResults([]);
    setShowResults(false);
  };

  // Get search criteria label
  const getSearchCriteriaIcon = (query, patient) => {
    const lowercaseQuery = query.toLowerCase();

    if (patient.name.toLowerCase().includes(lowercaseQuery)) return <PersonIcon />;
    if (patient.uhid.toLowerCase().includes(lowercaseQuery)) return <IDIcon />;
    if (patient.phone.includes(query)) return <PhoneIcon />;
    if (patient.aadhar.includes(query)) return <CardIcon />;
    if (patient.insuranceNumber.toLowerCase().includes(lowercaseQuery)) return <InsuranceIcon />;
    if (patient.dateOfBirth.includes(query)) return <BirthIcon />;

    return <PersonIcon />;
  };

  // Get matching field text
  const getMatchingText = (query, patient) => {
    const lowercaseQuery = query.toLowerCase();

    if (patient.name.toLowerCase().includes(lowercaseQuery)) return `Name: ${patient.name}`;
    if (patient.uhid.toLowerCase().includes(lowercaseQuery)) return `UHID: ${patient.uhid}`;
    if (patient.phone.includes(query)) return `Phone: ${patient.phone}`;
    if (patient.aadhar.includes(query)) return `Aadhaar: ${patient.aadhar}`;
    if (patient.insuranceNumber.toLowerCase().includes(lowercaseQuery)) return `Insurance: ${patient.insuranceNumber}`;
    if (patient.dateOfBirth.includes(query)) return `DOB: ${patient.dateOfBirth}`;

    return `Name: ${patient.name}`;
  };

  // Custom Popper component for search results
  const SearchResultsPopper = ({ anchorEl, open, children }) => (
    <Popper
      anchorEl={anchorEl}
      open={open}
      placement="bottom-start"
      style={{ zIndex: 1300, width: anchorEl?.offsetWidth || maxWidth }}
    >
      <Paper
        elevation={8}
        sx={{
          mt: 1,
          maxHeight: 400,
          overflow: 'auto',
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: 2
        }}
      >
        {children}
      </Paper>
    </Popper>
  );

  return (
    <ClickAwayListener onClickAway={() => setShowResults(false)}>
      <Box sx={{ position: 'relative', width: '100%', maxWidth }}>
        <TextField
          variant={variant}
          size={size}
          placeholder={placeholder}
          value={searchValue}
          onChange={(e) => handleInputChange(e, e.target.value)}
          onFocus={() => setShowResults(true)}
          InputProps={{
            endAdornment: searchValue && (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={handleClear}
                  edge="end"
                >
                  <ClearIcon />
                </IconButton>
              </InputAdornment>
            ),
            sx: {
              backgroundColor: alpha(theme.palette.background.paper, 0.9),
              backdropFilter: 'blur(10px)',
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: alpha(theme.palette.primary.main, 0.3),
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: alpha(theme.palette.primary.main, 0.5),
              },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: theme.palette.primary.main,
              }
            }
          }}
          sx={{ width: '100%' }}
        />

        {/* Search Results */}
        <SearchResultsPopper
          anchorEl={document.querySelector(`input[placeholder="${placeholder}"]`)}
          open={showResults && (searchResults.length > 0 || searchHistory.length > 0 || isLoading)}
        >
          {isLoading && (
            <Box p={2} textAlign="center">
              <Typography variant="body2" color="text.secondary">
                Searching...
              </Typography>
            </Box>
          )}

          {/* Search Results */}
          {!isLoading && searchResults.length > 0 && (
            <Box>
              <Box px={2} py={1}>
                <Typography variant="caption" color="text.secondary" fontWeight="bold">
                  SEARCH RESULTS ({searchResults.length})
                </Typography>
              </Box>
              <List dense>
                {searchResults.map((patient, index) => (
                  <React.Fragment key={patient.id}>
                    <ListItem
                      button
                      onClick={() => handlePatientSelect(patient)}
                      sx={{
                        '&:hover': {
                          backgroundColor: alpha(theme.palette.primary.main, 0.1)
                        }
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                          {patient.name.charAt(0)}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box display="flex" alignItems="center" gap={1}>
                            <Typography variant="body2" fontWeight="bold">
                              {patient.name}
                            </Typography>
                            <Chip
                              label={patient.department}
                              size="small"
                              variant="outlined"
                              sx={{ height: 18, fontSize: '0.7rem' }}
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              {getMatchingText(searchValue, patient)}
                            </Typography>
                            <br />
                            <Typography variant="caption" color="text.secondary">
                              Last visit: {new Date(patient.lastVisit).toLocaleDateString()}
                            </Typography>
                          </Box>
                        }
                      />
                      <ListItemSecondaryAction>
                        <Box display="flex" flexDirection="column" alignItems="end" gap={0.5}>
                          {getSearchCriteriaIcon(searchValue, patient)}
                          <Typography variant="caption" color="text.secondary">
                            {patient.uhid}
                          </Typography>
                        </Box>
                      </ListItemSecondaryAction>
                    </ListItem>
                    {index < searchResults.length - 1 && <Divider variant="inset" />}
                  </React.Fragment>
                ))}
              </List>
            </Box>
          )}

          {/* Search History */}
          {!isLoading && searchResults.length === 0 && searchHistory.length > 0 && showHistory && (
            <Box>
              <Box px={2} py={1}>
                <Typography variant="caption" color="text.secondary" fontWeight="bold">
                  RECENT SEARCHES
                </Typography>
              </Box>
              <List dense>
                {searchHistory.map((patient, index) => (
                  <React.Fragment key={patient.id}>
                    <ListItem
                      button
                      onClick={() => handlePatientSelect(patient)}
                      sx={{
                        '&:hover': {
                          backgroundColor: alpha(theme.palette.action.hover, 0.5)
                        }
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'action.disabled', width: 32, height: 32 }}>
                          <HistoryIcon sx={{ fontSize: '1rem' }} />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={patient.name}
                        secondary={`${patient.uhid} • ${patient.department}`}
                      />
                    </ListItem>
                    {index < searchHistory.length - 1 && <Divider variant="inset" />}
                  </React.Fragment>
                ))}
              </List>
            </Box>
          )}

          {/* No Results */}
          {!isLoading && searchResults.length === 0 && searchValue.length >= 2 && (
            <Box p={3} textAlign="center">
              <PersonIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                No patients found for "{searchValue}"
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Try searching by name, UHID, phone, Aadhaar, insurance number, or date of birth
              </Typography>
            </Box>
          )}

          {/* Search Criteria Help */}
          {!isLoading && searchResults.length === 0 && searchValue.length === 0 && searchHistory.length === 0 && (
            <Box p={2}>
              <Typography variant="caption" color="text.secondary" gutterBottom>
                Search by:
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={0.5} mt={1}>
                {[
                  { icon: <PersonIcon />, label: 'Name' },
                  { icon: <IDIcon />, label: 'UHID' },
                  { icon: <PhoneIcon />, label: 'Phone' },
                  { icon: <CardIcon />, label: 'Aadhaar' },
                  { icon: <InsuranceIcon />, label: 'Insurance' },
                  { icon: <BirthIcon />, label: 'Date of Birth' }
                ].map((item, index) => (
                  <Chip
                    key={index}
                    icon={item.icon}
                    label={item.label}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: '0.7rem', height: 20 }}
                  />
                ))}
              </Box>
            </Box>
          )}
        </SearchResultsPopper>
      </Box>
    </ClickAwayListener>
  );
};

export default PatientSearchBar;