/**
 * Global Search Dialog Component
 * Advanced search across multiple entities (Patients, Claims, etc.)
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  TextField,
  InputAdornment,
  Typography,
  Tab,
  Tabs,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Avatar,
  Chip,
  IconButton,
  Divider,
  alpha,
  useTheme,
  CircularProgress
} from '@mui/material';
import {
  Search as SearchIcon,
  Person as PersonIcon,
  Receipt as ClaimsIcon,
  Assignment as AppointmentIcon,
  LocalHospital as HospitalIcon,
  Close as CloseIcon,
  Phone as PhoneIcon,
  CreditCard as CardIcon,
  Cake as BirthIcon,
  Business as InsuranceIcon,
  Tag as IDIcon
} from '@mui/icons-material';

import { usePatientNavigation } from '../../hooks/usePatientNavigation';

const GlobalSearchDialog = ({ open, onClose }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { navigateToPatient } = usePatientNavigation();

  const [searchQuery, setSearchQuery] = useState('');
  const [currentTab, setCurrentTab] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState({
    patients: [],
    claims: [],
    appointments: []
  });

  // Mock data for demonstration
  const mockPatients = [
    {
      id: 'PAT001',
      uhid: 'KLE18556',
      name: 'Amit Rao',
      phone: '+91 9876543210',
      dateOfBirth: '1985-05-15',
      aadhar: '1234-5678-9012',
      insuranceNumber: 'INS001234',
      department: 'Cardiology'
    },
    {
      id: 'PAT002',
      uhid: 'KLE18547',
      name: 'Sachinkumar Godha',
      phone: '+91 9876543211',
      dateOfBirth: '1990-08-22',
      aadhar: '2345-6789-0123',
      insuranceNumber: 'INS002345',
      department: 'Internal Medicine'
    }
  ];

  const mockClaims = [
    {
      id: 'CLM001',
      claimNumber: 'CL2024001',
      patientName: 'Amit Rao',
      amount: '₹25,000',
      status: 'Approved',
      date: '2024-01-15'
    },
    {
      id: 'CLM002',
      claimNumber: 'CL2024002',
      patientName: 'Priya Sharma',
      amount: '₹15,000',
      status: 'Pending',
      date: '2024-01-20'
    }
  ];

  const searchCategories = [
    { label: 'Patients', icon: <PersonIcon />, key: 'patients' },
    { label: 'Claims', icon: <ClaimsIcon />, key: 'claims' },
    { label: 'Appointments', icon: <AppointmentIcon />, key: 'appointments' }
  ];

  // Search function
  const performSearch = (query) => {
    if (!query || query.length < 2) {
      setSearchResults({ patients: [], claims: [], appointments: [] });
      return;
    }

    setIsLoading(true);

    // Simulate API call
    setTimeout(() => {
      const lowercaseQuery = query.toLowerCase();

      // Search patients
      const patientResults = mockPatients.filter(patient =>
        patient.name.toLowerCase().includes(lowercaseQuery) ||
        patient.uhid.toLowerCase().includes(lowercaseQuery) ||
        patient.phone.includes(query) ||
        patient.aadhar.includes(query) ||
        patient.insuranceNumber.toLowerCase().includes(lowercaseQuery)
      );

      // Search claims
      const claimResults = mockClaims.filter(claim =>
        claim.claimNumber.toLowerCase().includes(lowercaseQuery) ||
        claim.patientName.toLowerCase().includes(lowercaseQuery)
      );

      setSearchResults({
        patients: patientResults,
        claims: claimResults,
        appointments: [] // Mock empty for now
      });

      setIsLoading(false);
    }, 500);
  };

  // Handle search input
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      performSearch(searchQuery);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  // Handle patient selection
  const handlePatientSelect = (patient) => {
    navigateToPatient(patient.uhid);
    onClose();
  };

  // Handle claim selection
  const handleClaimSelect = (claim) => {
    navigate(`/claims/${claim.id}`);
    onClose();
  };

  // Get search criteria icon for patients
  const getPatientSearchIcon = (query, patient) => {
    const lowercaseQuery = query.toLowerCase();

    if (patient.name.toLowerCase().includes(lowercaseQuery)) return <PersonIcon />;
    if (patient.uhid.toLowerCase().includes(lowercaseQuery)) return <IDIcon />;
    if (patient.phone.includes(query)) return <PhoneIcon />;
    if (patient.aadhar.includes(query)) return <CardIcon />;
    if (patient.insuranceNumber.toLowerCase().includes(lowercaseQuery)) return <InsuranceIcon />;

    return <PersonIcon />;
  };

  // Get matching field text for patients
  const getPatientMatchText = (query, patient) => {
    const lowercaseQuery = query.toLowerCase();

    if (patient.name.toLowerCase().includes(lowercaseQuery)) return `Name: ${patient.name}`;
    if (patient.uhid.toLowerCase().includes(lowercaseQuery)) return `UHID: ${patient.uhid}`;
    if (patient.phone.includes(query)) return `Phone: ${patient.phone}`;
    if (patient.aadhar.includes(query)) return `Aadhaar: ${patient.aadhar}`;
    if (patient.insuranceNumber.toLowerCase().includes(lowercaseQuery)) return `Insurance: ${patient.insuranceNumber}`;

    return `Name: ${patient.name}`;
  };

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && children}
    </div>
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          minHeight: 500
        }
      }}
    >
      <DialogTitle>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Typography variant="h6">Global Search</Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        {/* Search Input */}
        <Box px={3} pb={2}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search patients, claims, appointments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  {isLoading ? (
                    <CircularProgress size={20} />
                  ) : (
                    <SearchIcon color="action" />
                  )}
                </InputAdornment>
              )
            }}
            autoFocus
          />
        </Box>

        {/* Search Categories Tabs */}
        <Box borderBottom={1} borderColor="divider">
          <Tabs
            value={currentTab}
            onChange={(e, newValue) => setCurrentTab(newValue)}
            variant="fullWidth"
          >
            {searchCategories.map((category, index) => (
              <Tab
                key={category.key}
                icon={category.icon}
                label={`${category.label} (${searchResults[category.key]?.length || 0})`}
                iconPosition="start"
              />
            ))}
          </Tabs>
        </Box>

        {/* Search Results */}
        <Box minHeight={300}>
          {/* Patients Tab */}
          <TabPanel value={currentTab} index={0}>
            {searchResults.patients.length > 0 ? (
              <List>
                {searchResults.patients.map((patient, index) => (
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
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          {patient.name.charAt(0)}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box display="flex" alignItems="center" gap={1}>
                            <Typography variant="body1" fontWeight="bold">
                              {patient.name}
                            </Typography>
                            <Chip
                              label={patient.department}
                              size="small"
                              variant="outlined"
                              sx={{ height: 20, fontSize: '0.7rem' }}
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              {getPatientMatchText(searchQuery, patient)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              DOB: {patient.dateOfBirth} • Phone: {patient.phone}
                            </Typography>
                          </Box>
                        }
                      />
                      <ListItemSecondaryAction>
                        <Box display="flex" flexDirection="column" alignItems="end" gap={0.5}>
                          {getPatientSearchIcon(searchQuery, patient)}
                          <Typography variant="caption" color="text.secondary">
                            {patient.uhid}
                          </Typography>
                        </Box>
                      </ListItemSecondaryAction>
                    </ListItem>
                    {index < searchResults.patients.length - 1 && <Divider variant="inset" />}
                  </React.Fragment>
                ))}
              </List>
            ) : searchQuery.length >= 2 ? (
              <Box p={3} textAlign="center">
                <PersonIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                <Typography variant="body1" color="text.secondary">
                  No patients found
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Try searching by name, UHID, phone, Aadhaar, or insurance number
                </Typography>
              </Box>
            ) : (
              <Box p={3} textAlign="center">
                <Typography variant="body2" color="text.secondary">
                  Start typing to search for patients...
                </Typography>
              </Box>
            )}
          </TabPanel>

          {/* Claims Tab */}
          <TabPanel value={currentTab} index={1}>
            {searchResults.claims.length > 0 ? (
              <List>
                {searchResults.claims.map((claim, index) => (
                  <React.Fragment key={claim.id}>
                    <ListItem
                      button
                      onClick={() => handleClaimSelect(claim)}
                      sx={{
                        '&:hover': {
                          backgroundColor: alpha(theme.palette.primary.main, 0.1)
                        }
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'secondary.main' }}>
                          <ClaimsIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box display="flex" alignItems="center" gap={1}>
                            <Typography variant="body1" fontWeight="bold">
                              {claim.claimNumber}
                            </Typography>
                            <Chip
                              label={claim.status}
                              size="small"
                              color={claim.status === 'Approved' ? 'success' : 'warning'}
                              sx={{ height: 20, fontSize: '0.7rem' }}
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Patient: {claim.patientName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Amount: {claim.amount} • Date: {claim.date}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < searchResults.claims.length - 1 && <Divider variant="inset" />}
                  </React.Fragment>
                ))}
              </List>
            ) : searchQuery.length >= 2 ? (
              <Box p={3} textAlign="center">
                <ClaimsIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                <Typography variant="body1" color="text.secondary">
                  No claims found
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Try searching by claim number or patient name
                </Typography>
              </Box>
            ) : (
              <Box p={3} textAlign="center">
                <Typography variant="body2" color="text.secondary">
                  Start typing to search for claims...
                </Typography>
              </Box>
            )}
          </TabPanel>

          {/* Appointments Tab */}
          <TabPanel value={currentTab} index={2}>
            <Box p={3} textAlign="center">
              <AppointmentIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
              <Typography variant="body1" color="text.secondary">
                Appointment search coming soon
              </Typography>
            </Box>
          </TabPanel>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default GlobalSearchDialog;