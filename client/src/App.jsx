import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';

// Store
import { store, persistor } from './store';

// Components
import LoadingScreen from './components/ui/LoadingScreen';
import ProtectedRoute from './components/auth/ProtectedRoute';
import PublicRoute from './components/auth/PublicRoute';
import NotificationProvider from './components/ui/NotificationProvider';

// Onboarding System
import { OnboardingProvider } from './components/onboarding';

// Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import MainDashboardPage from './pages/dashboard/MainDashboardPage';
import LandingPage from './pages/public/LandingPage';
import EnterpriseLandingPage from './pages/landing/EnterpriseLandingPage';
import SubscriptionPage from './pages/subscription/SubscriptionPage';
import PricingPage from './pages/subscription/PricingPage';

// UHID Management Pages
import PatientRegistrationPage from './pages/uhid/PatientRegistrationPage';
import PatientListPage from './pages/uhid/PatientListPage';
import MRDDataPage from './pages/uhid/MRDDataPage';
import PatientDetailPage from './pages/patients/PatientDetailPage';

// OPD Management Pages
import OPDRegistrationPage from './pages/opd/OPDRegistrationPage';
import OPDBillingPage from './pages/opd/OPDBillingPage';
import OPDBillsListPage from './pages/opd/OPDBillsListPage';
import AppointmentManagementPage from './pages/opd/AppointmentManagementPage';
import ConsultationPage from './pages/opd/ConsultationPage';
import OPDHealthCheckupPage from './pages/opd/OPDHealthCheckupPage';
import OPDReceiptPage from './pages/opd/OPDReceiptPage';
import OPDReturnPage from './pages/opd/OPDReturnPage';
import AppointmentCalendarPage from './pages/appointments/AppointmentCalendarPage';
import EnterpriseAppointmentManagementPage from './pages/appointments/AppointmentManagementPage';

// IPD Management Pages
import IPDDashboardPage from './pages/ipd/IPDDashboardPage';
import IPDAdmissionPage from './pages/ipd/IPDAdmissionPage';
import DischargePage from './pages/ipd/DischargePage';
import DischargeSummaryPage from './pages/doctor/DischargeSummaryPage';
import OTNotesPage from './pages/doctor/OTNotesPage';
import TreatmentOrdersPage from './pages/doctor/TreatmentOrdersPage';
import VitalChartsPage from './pages/doctor/VitalChartsPage';
import MedicalCertificatesPage from './pages/doctor/MedicalCertificatesPage';
import PharmacyRequisitionsPage from './pages/doctor/PharmacyRequisitionsPage';
import PathologyRequestsPage from './pages/doctor/PathologyRequestsPage';
import PathologyResultsPage from './pages/doctor/PathologyResultsPage';
import RadiologyRequestsPage from './pages/doctor/RadiologyRequestsPage';
import RadiologyResultsPage from './pages/doctor/RadiologyResultsPage';
import ProgressNotesPage from './pages/doctor/ProgressNotesPage';
import PrescriptionsPage from './pages/doctor/PrescriptionsPage';
import BedManagementPage from './pages/ipd/BedManagementPage';
import IPDBillingPage from './pages/ipd/IPDBillingPage';
import IPDReceiptPage from './pages/ipd/IPDReceiptPage';
import IPDReturnPage from './pages/ipd/IPDReturnPage';
import RoomTransferPage from './pages/ipd/RoomTransferPage';
import TPAPage from './pages/ipd/TPAPage';
import IPDInterimBillPage from './pages/ipd/IPDInterimBillPage';
import IPDFinalBillPage from './pages/ipd/IPDFinalBillPage';
import OTSheetPage from './pages/ipd/OTSheetPage';
import IPDDiscountPage from './pages/ipd/IPDDiscountPage';

// Dashboard Analytics
import AnalyticsPage from './pages/dashboard/AnalyticsPage';

// AI & Advanced Features
import AIInsightsPage from './pages/ai/AIInsightsPage';
import AIIntegratedSystemPage from './pages/ai/AIIntegratedSystemPage';

// Doctor Panel
import DiagnosisPage from './pages/doctor/DiagnosisPage';

// Dental Management
import DentalProceduresPage from './pages/dental/DentalProceduresPage';
import ComprehensiveDentalPage from './pages/dental/ComprehensiveDentalPage';

// Pharmacy Management
import PharmacyInventoryPage from './pages/pharmacy/PharmacyInventoryPage';
import ComprehensivePharmacyPage from './pages/pharmacy/ComprehensivePharmacyPage';

// Billing Management
import ComprehensiveBillingPage from './pages/billing/ComprehensiveBillingPage';
import AdvancedBillingPage from './pages/billing/AdvancedBillingPage';

// Analytics & Reporting
import ComprehensiveAnalyticsPage from './pages/analytics/ComprehensiveAnalyticsPage';
import AdvancedAnalyticsPage from './pages/business-intelligence/AdvancedAnalyticsPage';

// QR Health Records
import QRHealthRecordsPage from './pages/qr-health/QRHealthRecordsPage';

// OPD Enhanced
import EnhancedConsultationPage from './pages/opd/EnhancedConsultationPage';

// Settings Pages
import GeneralSettingsPage from './pages/settings/GeneralSettingsPage';
import RoleManagementPage from './pages/settings/RoleManagementPage';
import ReportSettingsPage from './pages/settings/ReportSettingsPage';
import DiagnosisSheetPage from './pages/settings/DiagnosisSheetPage';
import FeatureFlagsPage from './pages/settings/FeatureFlagsPage';
import WhiteLabelSettingsPage from './pages/settings/WhiteLabelSettingsPage';

// Placeholder Pages
import PlaceholderPage from './components/ui/PlaceholderPage';

// Contact Management Pages
import PhoneDirectory from './pages/contacts/PhoneDirectory';
import EmergencyContacts from './pages/contacts/EmergencyContacts';

// Masters Pages
import UserManagementPage from './pages/masters/UserManagementPage';
import DoctorManagementPage from './pages/masters/DoctorManagementPage';

// Utils
import { useSelector } from 'react-redux';
import { selectTheme } from './store/slices/uiSlice';

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

// Theme configuration
const getTheme = (mode) => createTheme({
  palette: {
    mode,
    primary: {
      main: '#2e7d32',
      light: '#60ad5e',
      dark: '#1b5e20',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
      contrastText: '#ffffff',
    },
    error: {
      main: '#d32f2f',
      light: '#ef5350',
      dark: '#c62828',
    },
    warning: {
      main: '#ed6c02',
      light: '#ff9800',
      dark: '#e65100',
    },
    info: {
      main: '#0288d1',
      light: '#03a9f4',
      dark: '#01579b',
    },
    success: {
      main: '#2e7d32',
      light: '#4caf50',
      dark: '#1b5e20',
    },
    background: {
      default: mode === 'light' ? '#fafafa' : '#121212',
      paper: mode === 'light' ? '#ffffff' : '#1e1e1e',
    },
    text: {
      primary: mode === 'light' ? 'rgba(0, 0, 0, 0.87)' : 'rgba(255, 255, 255, 0.87)',
      secondary: mode === 'light' ? 'rgba(0, 0, 0, 0.6)' : 'rgba(255, 255, 255, 0.6)',
    },
  },
  typography: {
    fontFamily: ['Roboto', 'Helvetica', 'Arial', 'sans-serif'].join(','),
    h1: {
      fontSize: '2.5rem',
      fontWeight: 600,
      lineHeight: 1.2,
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
      lineHeight: 1.3,
    },
    h3: {
      fontSize: '1.5rem',
      fontWeight: 600,
      lineHeight: 1.4,
    },
    h4: {
      fontSize: '1.25rem',
      fontWeight: 600,
      lineHeight: 1.4,
    },
    h5: {
      fontSize: '1.125rem',
      fontWeight: 600,
      lineHeight: 1.5,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 600,
      lineHeight: 1.5,
    },
    button: {
      textTransform: 'none',
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '8px 16px',
          fontWeight: 500,
          textTransform: 'none',
        },
        contained: {
          boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
          '&:hover': {
            boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.15)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});

// Theme wrapper component
const ThemeWrapper = ({ children }) => {
  const themeMode = useSelector(selectTheme);
  const theme = React.useMemo(() => getTheme(themeMode), [themeMode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
};

// App routes component
const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<EnterpriseLandingPage />} />
      <Route path="/landing" element={<LandingPage />} />
      <Route path="/pricing" element={<PricingPage />} />

      {/* Auth Routes (only accessible when not authenticated) */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <RegisterPage />
          </PublicRoute>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <PublicRoute>
            <ForgotPasswordPage />
          </PublicRoute>
        }
      />
      <Route
        path="/reset-password"
        element={
          <PublicRoute>
            <ResetPasswordPage />
          </PublicRoute>
        }
      />

      {/* Protected Routes (require authentication) */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <MainDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/subscription"
        element={
          <ProtectedRoute>
            <SubscriptionPage />
          </ProtectedRoute>
        }
      />

      {/* UHID Management Routes */}
      <Route
        path="/patients/new"
        element={
          <ProtectedRoute>
            <PatientRegistrationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patients"
        element={
          <ProtectedRoute>
            <PatientListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patients/mrd"
        element={
          <ProtectedRoute>
            <MRDDataPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patients/:patientId"
        element={
          <ProtectedRoute>
            <PatientDetailPage />
          </ProtectedRoute>
        }
      />

      {/* OPD Management Routes */}
      <Route
        path="/opd/registration"
        element={
          <ProtectedRoute>
            <OPDRegistrationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/opd/billing"
        element={
          <ProtectedRoute>
            <OPDBillingPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/opd/bills"
        element={
          <ProtectedRoute>
            <OPDBillsListPage />
          </ProtectedRoute>
        }
      />

      {/* IPD Management Routes */}
      <Route
        path="/ipd"
        element={
          <ProtectedRoute>
            <IPDDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ipd/dashboard"
        element={
          <ProtectedRoute>
            <IPDDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ipd/admission"
        element={
          <ProtectedRoute>
            <IPDAdmissionPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ipd/discharge"
        element={
          <ProtectedRoute>
            <DischargePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ipd/bed-management"
        element={
          <ProtectedRoute>
            <BedManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ipd/discount"
        element={
          <ProtectedRoute>
            <IPDDiscountPage />
          </ProtectedRoute>
        }
      />

      {/* Dashboard Analytics Routes */}
      <Route
        path="/analytics"
        element={
          <ProtectedRoute>
            <AnalyticsPage />
          </ProtectedRoute>
        }
      />

      {/* AI & Advanced Features Routes */}
      <Route
        path="/ai-insights"
        element={
          <ProtectedRoute>
            <AIInsightsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ai/system"
        element={
          <ProtectedRoute>
            <AIIntegratedSystemPage />
          </ProtectedRoute>
        }
      />

      {/* Doctor Panel Routes */}
      <Route
        path="/doctor/diagnosis"
        element={
          <ProtectedRoute>
            <DiagnosisPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/discharge-summary"
        element={
          <ProtectedRoute>
            <DischargeSummaryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/ot-notes"
        element={
          <ProtectedRoute>
            <OTNotesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/treatment-orders"
        element={
          <ProtectedRoute>
            <TreatmentOrdersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/vital-charts"
        element={
          <ProtectedRoute>
            <VitalChartsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/certificates"
        element={
          <ProtectedRoute>
            <MedicalCertificatesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/pharmacy-requisition"
        element={
          <ProtectedRoute>
            <PharmacyRequisitionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/pathology-request"
        element={
          <ProtectedRoute>
            <PathologyRequestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/pathology-result"
        element={
          <ProtectedRoute>
            <PathologyResultsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/radiology-request"
        element={
          <ProtectedRoute>
            <RadiologyRequestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/radiology-result"
        element={
          <ProtectedRoute>
            <RadiologyResultsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/progress-notes"
        element={
          <ProtectedRoute>
            <ProgressNotesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/prescriptions"
        element={
          <ProtectedRoute>
            <PrescriptionsPage />
          </ProtectedRoute>
        }
      />

      {/* Dental Management Routes */}
      <Route
        path="/dental/procedures"
        element={
          <ProtectedRoute>
            <DentalProceduresPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dental/comprehensive"
        element={
          <ProtectedRoute>
            <ComprehensiveDentalPage />
          </ProtectedRoute>
        }
      />

      {/* Pharmacy Management Routes */}
      <Route
        path="/pharmacy/list"
        element={
          <ProtectedRoute>
            <PharmacyInventoryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pharmacy/comprehensive"
        element={
          <ProtectedRoute>
            <ComprehensivePharmacyPage />
          </ProtectedRoute>
        }
      />

      {/* Billing Management Routes */}
      <Route
        path="/billing/comprehensive"
        element={
          <ProtectedRoute>
            <ComprehensiveBillingPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/billing/advanced"
        element={
          <ProtectedRoute>
            <AdvancedBillingPage />
          </ProtectedRoute>
        }
      />

      {/* Analytics & Reporting Routes */}
      <Route
        path="/analytics/comprehensive"
        element={
          <ProtectedRoute>
            <ComprehensiveAnalyticsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/analytics/business-intelligence"
        element={
          <ProtectedRoute>
            <AdvancedAnalyticsPage />
          </ProtectedRoute>
        }
      />

      {/* QR Health Records Routes */}
      <Route
        path="/qr-health/records"
        element={
          <ProtectedRoute>
            <QRHealthRecordsPage />
          </ProtectedRoute>
        }
      />

      {/* Enhanced OPD Routes */}
      <Route
        path="/opd/enhanced-consultation"
        element={
          <ProtectedRoute>
            <EnhancedConsultationPage />
          </ProtectedRoute>
        }
      />

      {/* OPD Health Checkup and Receipt Pages */}
      <Route
        path="/opd/health-checkup"
        element={
          <ProtectedRoute>
            <OPDHealthCheckupPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/opd/receipt"
        element={
          <ProtectedRoute>
            <OPDReceiptPage />
          </ProtectedRoute>
        }
      />

      {/* IPD Billing - Real Implementation */}
      <Route
        path="/ipd/billing"
        element={
          <ProtectedRoute>
            <IPDBillingPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/discharge-summary"
        element={
          <ProtectedRoute>
            <PlaceholderPage
              title="Discharge Summary"
              description="Generate comprehensive patient discharge summaries"
              module="Doctor Panel"
              features={[
                "Template-based summaries",
                "Medical history integration",
                "Treatment plan documentation",
                "Follow-up instructions",
                "Digital signatures"
              ]}
            />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dental/treatment-plans"
        element={
          <ProtectedRoute>
            <PlaceholderPage
              title="Dental Treatment Plans"
              description="Create and manage comprehensive dental treatment plans"
              module="Dental"
              features={[
                "Multi-visit treatment planning",
                "Cost estimation",
                "Treatment progress tracking",
                "Patient communication",
                "Insurance pre-authorization"
              ]}
            />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pharmacy/add"
        element={
          <ProtectedRoute>
            <PlaceholderPage
              title="Add Medicine"
              description="Add new medicines to pharmacy inventory"
              module="Pharmacy"
              features={[
                "Medicine master data",
                "Batch management",
                "Supplier information",
                "Pricing management",
                "Barcode generation"
              ]}
            />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ai/diagnostics"
        element={
          <ProtectedRoute>
            <PlaceholderPage
              title="AI Diagnostics"
              description="AI-powered diagnostic assistance and recommendations"
              module="AI & Advanced"
              features={[
                "Symptom analysis",
                "Diagnostic suggestions",
                "Risk assessment",
                "Treatment recommendations",
                "Drug interaction checking"
              ]}
              comingSoon={true}
            />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports/final-bill"
        element={
          <ProtectedRoute>
            <PlaceholderPage
              title="Final Bill Reports"
              description="Comprehensive final billing reports and analytics"
              module="Reports"
              features={[
                "Bill summary reports",
                "Revenue analytics",
                "Payment collection reports",
                "Outstanding analysis",
                "Tax reports"
              ]}
            />
          </ProtectedRoute>
        }
      />
      <Route
        path="/masters/users"
        element={
          <ProtectedRoute>
            <UserManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings/general"
        element={
          <ProtectedRoute>
            <GeneralSettingsPage />
          </ProtectedRoute>
        }
      />

      {/* Additional OPD Routes */}
      <Route path="/opd/return" element={<ProtectedRoute><OPDReturnPage /></ProtectedRoute>} />
      <Route path="/opd/appointments" element={<ProtectedRoute><AppointmentManagementPage /></ProtectedRoute>} />
      <Route path="/appointments/calendar" element={<ProtectedRoute><AppointmentCalendarPage /></ProtectedRoute>} />
      <Route path="/appointments/enterprise" element={<ProtectedRoute><EnterpriseAppointmentManagementPage /></ProtectedRoute>} />
      <Route path="/appointments" element={<ProtectedRoute><EnterpriseAppointmentManagementPage /></ProtectedRoute>} />
      <Route path="/opd/consultation" element={<ProtectedRoute><ConsultationPage /></ProtectedRoute>} />

      {/* Additional IPD Routes */}
      <Route path="/ipd/bed-management" element={<ProtectedRoute><BedManagementPage /></ProtectedRoute>} />
      <Route path="/ipd/receipt" element={<ProtectedRoute><IPDReceiptPage /></ProtectedRoute>} />
      <Route path="/ipd/return" element={<ProtectedRoute><IPDReturnPage /></ProtectedRoute>} />
      <Route path="/ipd/discharge" element={<ProtectedRoute><PlaceholderPage title="IPD Discharge" description="Manage patient discharge process" module="HMS" /></ProtectedRoute>} />
      <Route path="/ipd/room-transfer" element={<ProtectedRoute><RoomTransferPage /></ProtectedRoute>} />
      <Route path="/ipd/discount" element={<ProtectedRoute><PlaceholderPage title="IPD Discount" description="Apply discounts to IPD bills" module="HMS" /></ProtectedRoute>} />
      <Route path="/ipd/tpa" element={<ProtectedRoute><TPAPage /></ProtectedRoute>} />
      <Route path="/ipd/interim-bill" element={<ProtectedRoute><IPDInterimBillPage /></ProtectedRoute>} />
      <Route path="/ipd/bill-finalization" element={<ProtectedRoute><PlaceholderPage title="Bill Finalization" description="Finalize IPD bills for discharge" module="HMS" /></ProtectedRoute>} />
      <Route path="/ipd/final-bill" element={<ProtectedRoute><IPDFinalBillPage /></ProtectedRoute>} />
      <Route path="/ipd/ot-sheet" element={<ProtectedRoute><OTSheetPage /></ProtectedRoute>} />

      {/* Additional Doctor Panel Routes */}
      <Route path="/doctor/ot-notes" element={<ProtectedRoute><PlaceholderPage title="OT Notes" description="Operation theater notes and documentation" module="Doctor Panel" /></ProtectedRoute>} />
      <Route path="/doctor/treatment-order" element={<ProtectedRoute><PlaceholderPage title="Treatment Order" description="Create and manage treatment orders" module="Doctor Panel" /></ProtectedRoute>} />
      <Route path="/doctor/vital-chart" element={<ProtectedRoute><PlaceholderPage title="Vital Chart" description="Patient vital signs tracking" module="Doctor Panel" /></ProtectedRoute>} />
      <Route path="/doctor/certificates" element={<ProtectedRoute><PlaceholderPage title="Medical Certificates" description="Generate medical certificates" module="Doctor Panel" /></ProtectedRoute>} />
      <Route path="/doctor/pharmacy-requisition" element={<ProtectedRoute><PlaceholderPage title="Pharmacy Requisition" description="Request medicines from pharmacy" module="Doctor Panel" /></ProtectedRoute>} />
      <Route path="/doctor/pathology-req" element={<ProtectedRoute><PlaceholderPage title="Pathology Request" description="Order pathology tests" module="Doctor Panel" /></ProtectedRoute>} />
      <Route path="/doctor/pathology-result" element={<ProtectedRoute><PlaceholderPage title="Pathology Results" description="View and manage pathology results" module="Doctor Panel" /></ProtectedRoute>} />
      <Route path="/doctor/radiology-req" element={<ProtectedRoute><PlaceholderPage title="Radiology Request" description="Order radiology tests" module="Doctor Panel" /></ProtectedRoute>} />

      {/* Additional Dental Routes */}
      <Route path="/dental/orthodontics" element={<ProtectedRoute><PlaceholderPage title="Orthodontics" description="Orthodontic treatment management" module="Dental" /></ProtectedRoute>} />
      <Route path="/dental/chart" element={<ProtectedRoute><PlaceholderPage title="Dental Chart" description="Digital dental charting system" module="Dental" /></ProtectedRoute>} />
      <Route path="/dental/recall" element={<ProtectedRoute><PlaceholderPage title="Dental Recall" description="Patient recall and follow-up system" module="Dental" /></ProtectedRoute>} />

      {/* Additional Pharmacy Routes */}
      <Route path="/pharmacy/add-stock" element={<ProtectedRoute><PlaceholderPage title="Add Stock" description="Add new stock to pharmacy inventory" module="Pharmacy" /></ProtectedRoute>} />
      <Route path="/pharmacy/edit" element={<ProtectedRoute><PlaceholderPage title="Edit Medicine" description="Edit medicine information" module="Pharmacy" /></ProtectedRoute>} />
      <Route path="/pharmacy/return-add" element={<ProtectedRoute><PlaceholderPage title="Add Return" description="Process medicine returns" module="Pharmacy" /></ProtectedRoute>} />
      <Route path="/pharmacy/return-edit" element={<ProtectedRoute><PlaceholderPage title="Edit Return" description="Edit return transactions" module="Pharmacy" /></ProtectedRoute>} />
      <Route path="/pharmacy/return-list" element={<ProtectedRoute><PlaceholderPage title="Return List" description="List of all medicine returns" module="Pharmacy" /></ProtectedRoute>} />

      {/* Pharmacy Reports */}
      <Route path="/pharmacy/reports/patient-ledger-summary" element={<ProtectedRoute><PlaceholderPage title="Patient Ledger Summary" description="Summary of patient pharmacy transactions" module="Pharmacy Reports" /></ProtectedRoute>} />
      <Route path="/pharmacy/reports/datewise-collection" element={<ProtectedRoute><PlaceholderPage title="Datewise Collection" description="Date-wise collection reports" module="Pharmacy Reports" /></ProtectedRoute>} />
      <Route path="/pharmacy/reports/hsn-gst" element={<ProtectedRoute><PlaceholderPage title="HSN GST Report" description="HSN code and GST reporting" module="Pharmacy Reports" /></ProtectedRoute>} />
      <Route path="/pharmacy/reports/manufacturer" element={<ProtectedRoute><PlaceholderPage title="Manufacturer Report" description="Manufacturer-wise reports" module="Pharmacy Reports" /></ProtectedRoute>} />
      <Route path="/pharmacy/reports/consumption" element={<ProtectedRoute><PlaceholderPage title="Consumption Report" description="Medicine consumption analysis" module="Pharmacy Reports" /></ProtectedRoute>} />
      <Route path="/pharmacy/reports/non-moving" element={<ProtectedRoute><PlaceholderPage title="Non-Moving Stock" description="Analysis of slow-moving inventory" module="Pharmacy Reports" /></ProtectedRoute>} />
      <Route path="/pharmacy/reports/patient-ledger" element={<ProtectedRoute><PlaceholderPage title="Patient Ledger" description="Individual patient ledger reports" module="Pharmacy Reports" /></ProtectedRoute>} />
      <Route path="/pharmacy/reports/expiry" element={<ProtectedRoute><PlaceholderPage title="Expiry Report" description="Medicine expiry tracking" module="Pharmacy Reports" /></ProtectedRoute>} />

      {/* AI & Advanced Features */}
      <Route path="/ai/voice-to-text" element={<ProtectedRoute><PlaceholderPage title="Voice to Text" description="Voice transcription for medical notes" module="AI & Advanced" comingSoon={true} /></ProtectedRoute>} />
      <Route path="/ai/ocr" element={<ProtectedRoute><PlaceholderPage title="OCR Processing" description="Optical Character Recognition for documents" module="AI & Advanced" comingSoon={true} /></ProtectedRoute>} />
      <Route path="/ai/telemedicine" element={<ProtectedRoute><PlaceholderPage title="Telemedicine" description="Remote patient consultations" module="AI & Advanced" comingSoon={true} /></ProtectedRoute>} />
      <Route path="/ai/qr-health" element={<ProtectedRoute><PlaceholderPage title="QR Health Records" description="QR code based health records" module="AI & Advanced" comingSoon={true} /></ProtectedRoute>} />

      {/* Reports */}
      <Route path="/reports/doctor-income" element={<ProtectedRoute><PlaceholderPage title="Doctor Income Report" description="Doctor-wise income analysis" module="Reports" /></ProtectedRoute>} />
      <Route path="/reports/service-income" element={<ProtectedRoute><PlaceholderPage title="Service Income Report" description="Service-wise income analysis" module="Reports" /></ProtectedRoute>} />
      <Route path="/reports/patient-balance" element={<ProtectedRoute><PlaceholderPage title="Patient Balance Report" description="Outstanding patient balances" module="Reports" /></ProtectedRoute>} />
      <Route path="/reports/custom" element={<ProtectedRoute><PlaceholderPage title="Custom Reports" description="Create custom reports and analytics" module="Reports" /></ProtectedRoute>} />

      {/* Masters */}
      <Route path="/masters/doctors" element={<ProtectedRoute><DoctorManagementPage /></ProtectedRoute>} />
      <Route path="/masters/opd-services" element={<ProtectedRoute><PlaceholderPage title="OPD Services" description="Configure OPD service offerings" module="Masters" /></ProtectedRoute>} />
      <Route path="/masters/ipd-services" element={<ProtectedRoute><PlaceholderPage title="IPD Services" description="Configure IPD service offerings" module="Masters" /></ProtectedRoute>} />
      <Route path="/masters/wards" element={<ProtectedRoute><PlaceholderPage title="Ward Management" description="Manage hospital wards and rooms" module="Masters" /></ProtectedRoute>} />
      <Route path="/masters/tpa" element={<ProtectedRoute><PlaceholderPage title="TPA Configuration" description="Third Party Administrator setup" module="Masters" /></ProtectedRoute>} />
      <Route path="/masters/symptoms" element={<ProtectedRoute><PlaceholderPage title="Symptoms Master" description="Configure symptom templates" module="Masters" /></ProtectedRoute>} />
      <Route path="/masters/medicines" element={<ProtectedRoute><PlaceholderPage title="Medicine Master" description="Master list of medicines" module="Masters" /></ProtectedRoute>} />
      <Route path="/masters/icd" element={<ProtectedRoute><PlaceholderPage title="ICD Codes" description="International Classification of Diseases" module="Masters" /></ProtectedRoute>} />
      <Route path="/masters/department" element={<ProtectedRoute><PlaceholderPage title="Department Management" description="Hospital department configuration" module="Masters" /></ProtectedRoute>} />

      {/* Phonebook */}
      <Route path="/phonebook/directory" element={<ProtectedRoute><PhoneDirectory /></ProtectedRoute>} />
      <Route path="/phonebook/emergency" element={<ProtectedRoute><EmergencyContacts /></ProtectedRoute>} />

      {/* Additional Settings */}
      <Route path="/settings/roles" element={<ProtectedRoute><RoleManagementPage /></ProtectedRoute>} />
      <Route path="/settings/reports" element={<ProtectedRoute><ReportSettingsPage /></ProtectedRoute>} />
      <Route path="/settings/diagnosis-sheet" element={<ProtectedRoute><DiagnosisSheetPage /></ProtectedRoute>} />
      <Route path="/settings/feature-flags" element={<ProtectedRoute><FeatureFlagsPage /></ProtectedRoute>} />
      <Route path="/settings/white-label" element={<ProtectedRoute><WhiteLabelSettingsPage /></ProtectedRoute>} />

      {/* Catch all route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

// Main App component
const App = () => {
  useEffect(() => {
    // Set up global error handling
    const handleUnhandledRejection = (event) => {
      console.error('Unhandled promise rejection:', event.reason);
    };

    const handleError = (event) => {
      console.error('Global error:', event.error);
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleError);

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('error', handleError);
    };
  }, []);

  return (
    <HelmetProvider>
      <Provider store={store}>
        <PersistGate loading={<LoadingScreen />} persistor={persistor}>
          <QueryClientProvider client={queryClient}>
            <ThemeWrapper>
              <Router>
                <OnboardingProvider>
                  <div className="App">
                    <AppRoutes />
                    <NotificationProvider />
                    <Toaster
                      position="top-right"
                      toastOptions={{
                        duration: 4000,
                        style: {
                          borderRadius: '8px',
                          background: '#333',
                          color: '#fff',
                        },
                        success: {
                          style: {
                            background: '#2e7d32',
                          },
                        },
                        error: {
                          style: {
                            background: '#d32f2f',
                          },
                        },
                      }}
                    />
                  </div>
                </OnboardingProvider>
              </Router>
            </ThemeWrapper>
          </QueryClientProvider>
        </PersistGate>
      </Provider>
    </HelmetProvider>
  );
};

export default App;