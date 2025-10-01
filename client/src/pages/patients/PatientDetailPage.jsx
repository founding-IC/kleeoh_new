import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Grid,
  Tabs,
  Tab,
  Typography,
  Button,
  IconButton,
  Breadcrumbs,
  Link,
  Divider,
  Fab,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  useTheme,
  Alert,
  CircularProgress,
  Skeleton,
  Card,
  CardContent,
  Snackbar,
  Backdrop
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  Add as AddIcon,
  Event as EventIcon,
  Assignment as AssignmentIcon,
  LocalPharmacy as PharmacyIcon,
  Print as PrintIcon,
  Share as ShareIcon,
  QrCode as QrCodeIcon,
  Close as CloseIcon
} from '@mui/icons-material';

// Import patient components
import PatientHeader from '../../components/patients/PatientHeader';
import PatientSidebar from '../../components/patients/PatientSidebar';

// Import enterprise hooks
import { usePatientData } from '../../hooks/usePatientData';

// Import section components (we'll create these)
import PatientOverview from '../../components/patients/sections/PatientOverview';
import PatientProblems from '../../components/patients/sections/PatientProblems';
import PatientMedications from '../../components/patients/sections/PatientMedications';
import PatientVitals from '../../components/patients/sections/PatientVitals';
import PatientResults from '../../components/patients/sections/PatientResults';
import PatientHistory from '../../components/patients/sections/PatientHistory';
import PatientTimeline from '../../components/patients/sections/PatientTimeline';
import PatientDocuments from '../../components/patients/sections/PatientDocuments';

// Main layout
import { MainLayout } from '../../components/layout';

const PatientDetailPage = () => {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();

  const [activeSection, setActiveSection] = useState('overview');
  const [activeTab, setActiveTab] = useState(0);
  const [sidebarCompact, setSidebarCompact] = useState(false);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);
  const [showError, setShowError] = useState(false);
  const [retryAttempts, setRetryAttempts] = useState(0);

  // Use enterprise patient data hook
  const {
    patient,
    timeline,
    vitals,
    documents,
    vitalsAlerts,
    vitalsTrends,
    isLoading,
    isLoadingPatient,
    isRefreshing,
    error,
    hasError,
    updatePatient,
    addNote,
    uploadDocument,
    generateQR,
    refreshAllData,
    startAutoRefresh,
    stopAutoRefresh,
    isUpdating,
    isAddingNote,
    isUploadingDocument,
    isGeneratingQR
  } = usePatientData(patientId);

  // Demo patient data as fallback
  const demoPatient = {
    id: patientId || 'KLE123456789',
    uhid: 'KLE123456789',
    title: 'Mr.',
    firstName: 'Jake',
    lastName: 'MEDLOCK',
    dateOfBirth: '1955-02-28',
    gender: 'Male',
    phone: '(909) 231-9854',
    email: 'jake.medlock@email.com',
    address: '123 Main Street, Riverside, CA 92501',
    photoUrl: null,
    status: 'Active',
    lastVisit: '2024-03-15',
    nextAppointment: '2024-06-15',
    provider: 'Irene Medina, MD',
    insuranceStatus: 'MEDICARE',
    emergencyContact: {
      name: 'Sarah Medlock',
      relationship: 'Spouse',
      phone: '(909) 231-9855'
    },
    alerts: [
      { type: 'allergy', message: 'Penicillin allergy' },
      { type: 'medical', message: 'Follow-up needed' }
    ],
    flags: ['Follow Up 15']
  };

  // Use real patient data or fallback to demo data
  const patientData = patient || demoPatient;

  // Auto-refresh for real-time updates
  useEffect(() => {
    if (patientId) {
      startAutoRefresh(30000); // Refresh every 30 seconds
      return () => stopAutoRefresh();
    }
  }, [patientId, startAutoRefresh, stopAutoRefresh]);

  // Handle errors with retry logic
  useEffect(() => {
    if (hasError) {
      setShowError(true);
      console.error('Patient data error:', error);
    }
  }, [hasError, error]);

  // Retry mechanism for failed requests
  const handleRetry = async () => {
    if (retryAttempts < 3) {
      setRetryAttempts(prev => prev + 1);
      setShowError(false);
      await refreshAllData();
    } else {
      // Max retries reached, redirect to patient list
      navigate('/patients');
    }
  };

  // Tab configuration
  const tabs = [
    { label: 'Review', value: 'review' },
    { label: 'HPI', value: 'hpi' },
    { label: 'ROS', value: 'ros' },
    { label: 'PE', value: 'pe' },
    { label: 'A/P', value: 'ap' },
    { label: 'Sign-off', value: 'signoff' }
  ];

  // Speed dial actions
  const speedDialActions = [
    {
      icon: <EventIcon />,
      name: 'Schedule Appointment',
      action: () => console.log('Schedule appointment')
    },
    {
      icon: <AssignmentIcon />,
      name: 'Add Note',
      action: () => console.log('Add note')
    },
    {
      icon: <PharmacyIcon />,
      name: 'Prescribe Medication',
      action: () => console.log('Prescribe medication')
    },
    {
      icon: <PrintIcon />,
      name: 'Print Summary',
      action: () => console.log('Print summary')
    }
  ];

  const handleSectionChange = (section) => {
    setActiveSection(section);
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleBack = () => {
    navigate('/patients');
  };

  const renderSectionContent = () => {
    switch (activeSection) {
      case 'overview':
        return (
          <PatientOverview
            patient={patientData}
            vitals={vitals}
            timeline={timeline}
            isLoading={isLoading}
            vitalsAlerts={vitalsAlerts}
            vitalsTrends={vitalsTrends}
          />
        );
      case 'problems':
      case 'active-problems':
      case 'diagnosis-gaps':
      case 'historical-problems':
        return (
          <PatientProblems
            patient={patientData}
            activeTab={activeSection}
            timeline={timeline}
            isLoading={isLoading}
          />
        );
      case 'medications':
        return (
          <PatientMedications
            patient={patientData}
            timeline={timeline}
            isLoading={isLoading}
            onAddMedication={addNote}
          />
        );
      case 'vitals':
        return (
          <PatientVitals
            patient={patientData}
            vitals={vitals}
            vitalsAlerts={vitalsAlerts}
            vitalsTrends={vitalsTrends}
            isLoading={isLoadingVitals}
          />
        );
      case 'results':
        return (
          <PatientResults
            patient={patientData}
            documents={documents}
            isLoading={isLoadingDocuments}
          />
        );
      case 'history':
        return (
          <PatientHistory
            patient={patientData}
            timeline={timeline}
            isLoading={isLoading}
          />
        );
      case 'timeline':
        return (
          <PatientTimeline
            patient={patientData}
            timeline={timeline}
            isLoading={isLoadingTimeline}
            onAddNote={addNote}
          />
        );
      case 'documents':
        return (
          <PatientDocuments
            patient={patientData}
            documents={documents}
            isLoading={isLoadingDocuments}
            onUploadDocument={uploadDocument}
            isUploading={isUploadingDocument}
          />
        );
      default:
        return (
          <PatientOverview
            patient={patientData}
            vitals={vitals}
            timeline={timeline}
            isLoading={isLoading}
            vitalsAlerts={vitalsAlerts}
            vitalsTrends={vitalsTrends}
          />
        );
    }
  };

  // Loading skeleton component
  const LoadingSkeleton = () => (
    <MainLayout>
      <Box sx={{ display: 'flex', height: 'calc(100vh - 64px)' }}>
        <Box sx={{ width: 280, flexShrink: 0, borderRight: 1, borderColor: 'divider', p: 2 }}>
          <Skeleton variant="rectangular" height={40} sx={{ mb: 2 }} />
          {[...Array(8)].map((_, index) => (
            <Skeleton key={index} variant="rectangular" height={30} sx={{ mb: 1 }} />
          ))}
        </Box>
        <Box sx={{ flexGrow: 1, p: 3 }}>
          <Skeleton variant="rectangular" height={200} sx={{ mb: 3 }} />
          <Skeleton variant="rectangular" height={400} />
        </Box>
      </Box>
    </MainLayout>
  );

  // Error display component
  const ErrorDisplay = () => (
    <MainLayout>
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <Alert severity="error" sx={{ mb: 2 }}>
              <Typography variant="h6" gutterBottom>
                Failed to Load Patient Data
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {error?.message || 'An unexpected error occurred while loading patient information.'}
              </Typography>
            </Alert>
            <Box sx={{ mt: 3 }}>
              <Button
                variant="contained"
                onClick={handleRetry}
                disabled={isLoading}
                sx={{ mr: 2 }}
              >
                {isLoading ? <CircularProgress size={20} /> : 'Retry'}
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate('/patients')}
              >
                Back to Patients
              </Button>
            </Box>
            {retryAttempts > 0 && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                Retry attempt {retryAttempts} of 3
              </Typography>
            )}
          </CardContent>
        </Card>
      </Container>
    </MainLayout>
  );

  // Show error if patient not found or critical error
  if (hasError && !patientData) {
    return <ErrorDisplay />;
  }

  // Show loading skeleton while initial data loads
  if (isLoadingPatient && !patientData) {
    return <LoadingSkeleton />;
  }

  // Ensure we have a patient ID
  if (!patientId) {
    navigate('/patients');
    return null;
  }

  return (
    <MainLayout>
      <Box sx={{ display: 'flex', height: 'calc(100vh - 64px)' }}>
        {/* Left Sidebar */}
        <PatientSidebar
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
          patient={patientData}
          compact={sidebarCompact}
          vitalsAlerts={vitalsAlerts}
          isLoading={isLoading}
        />

        {/* Main Content */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Breadcrumbs */}
          <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
              <Breadcrumbs
                separator={<NavigateNextIcon fontSize="small" />}
                aria-label="breadcrumb"
              >
                <Link
                  color="inherit"
                  href="#"
                  onClick={() => navigate('/dashboard')}
                  sx={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}
                >
                  <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
                  Dashboard
                </Link>
                <Link
                  color="inherit"
                  href="#"
                  onClick={() => navigate('/patients')}
                  sx={{ textDecoration: 'none' }}
                >
                  Patients
                </Link>
                <Typography color="text.primary">
                  {patient.firstName} {patient.lastName}
                </Typography>
              </Breadcrumbs>

              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  startIcon={<ArrowBackIcon />}
                  onClick={handleBack}
                  variant="outlined"
                  size="small"
                >
                  Back to Patients
                </Button>
                <IconButton
                  onClick={() => setSidebarCompact(!sidebarCompact)}
                  size="small"
                  title={sidebarCompact ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                  {sidebarCompact ? <NavigateNextIcon /> : <ArrowBackIcon />}
                </IconButton>
              </Box>
            </Box>
          </Box>

          {/* Patient Header */}
          <Box sx={{ p: 2 }}>
            <PatientHeader
              patient={patientData}
              onEdit={() => navigate(`/patients/${patientData.id}/edit`)}
              onPrint={() => window.print()}
              onShare={() => {
                if (navigator.share) {
                  navigator.share({
                    title: `Patient: ${patientData.firstName} ${patientData.lastName}`,
                    text: `Patient information for ${patientData.firstName} ${patientData.lastName}`,
                    url: window.location.href
                  });
                }
              }}
              onGenerateQR={() => generateQR({ type: 'emergency' })}
              isLoading={isRefreshing}
              vitalsAlerts={vitalsAlerts}
            />
          </Box>

          {/* Tab Navigation */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                '& .MuiTab-root': {
                  minWidth: 80,
                  fontWeight: 600
                }
              }}
            >
              {tabs.map((tab, index) => (
                <Tab
                  key={tab.value}
                  label={tab.label}
                  sx={{
                    color: index === 0 ? 'primary.main' : 'text.secondary',
                    fontWeight: index === 0 ? 'bold' : 'normal'
                  }}
                />
              ))}
            </Tabs>
          </Box>

          {/* Content Area */}
          <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
            {renderSectionContent()}
          </Box>

          {/* Next Button (Fixed) */}
          <Box
            sx={{
              position: 'fixed',
              bottom: 24,
              right: 24,
              zIndex: 1000
            }}
          >
            <Button
              variant="contained"
              size="large"
              sx={{
                borderRadius: 2,
                px: 4,
                py: 1.5,
                fontSize: '1rem',
                fontWeight: 'bold',
                backgroundColor: '#8BC34A',
                '&:hover': {
                  backgroundColor: '#7CB342'
                }
              }}
            >
              Next
            </Button>
          </Box>

          {/* Speed Dial for Quick Actions */}
          <SpeedDial
            ariaLabel="Patient actions"
            sx={{ position: 'fixed', bottom: 24, left: sidebarCompact ? 88 : 304 }}
            icon={<SpeedDialIcon />}
            open={speedDialOpen}
            onClose={() => setSpeedDialOpen(false)}
            onOpen={() => setSpeedDialOpen(true)}
            direction="up"
          >
            {speedDialActions.map((action) => (
              <SpeedDialAction
                key={action.name}
                icon={action.icon}
                tooltipTitle={action.name}
                onClick={() => {
                  action.action();
                  setSpeedDialOpen(false);
                }}
              />
            ))}
          </SpeedDial>
        </Box>
      </Box>
    </MainLayout>
  );
};

export default PatientDetailPage;