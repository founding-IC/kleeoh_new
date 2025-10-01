/**
 * End-to-End Patient Management Tests
 * Tests for complete patient management workflow with feature flags
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { BrowserRouter } from 'react-router-dom';
import '@testing-library/jest-dom';

import PatientRegistration from '../../components/patients/PatientRegistration';
import PatientSearch from '../../components/patients/PatientSearch';
import FeatureFlagDemo from '../../components/demo/FeatureFlagDemo';
import authSlice from '../../store/slices/authSlice';

// Mock API calls
global.fetch = jest.fn();

const createMockStore = (subscriptionTier = 'enterprise', featureFlags = {}) => {
  const defaultFeatureFlags = {
    // Core features
    'CORE_DASHBOARD_PAGE': true,
    'CORE_PATIENTS_PAGE': true,
    'CORE_PATIENT_REGISTRATION': true,

    // Professional tier features
    'PATIENT_PHOTO_UPLOAD': true,
    'QR_HEALTH_RECORDS_GENERATION': true,
    'INSURANCE_CARD_MANAGEMENT': true,
    'ADVANCED_MEDICAL_HISTORY': true,
    'ADVANCED_PATIENT_SEARCH': true,
    'PATIENT_DATA_EXPORT': true,
    'PATIENT_ANALYTICS': true,

    // Enterprise tier features
    'PATIENT_AI_RISK_SCORE': true,
    'AI_ASSISTANT': true,
    'LIFESTYLE_TRACKING': true,
    'OCR_INSURANCE_CARD_SCAN': true,
    'BULK_PATIENT_OPERATIONS': true,

    // Module features
    'HMS_MODULE': true,
    'DENTAL_MODULE': true,
    'PHARMACY_MODULE': true,
    'AI_ASSISTANT_MODULE': true,
    'TELEMEDICINE_MODULE': true,
    'OCR_PRO_MODULE': true,

    ...featureFlags,
  };

  return configureStore({
    reducer: {
      auth: authSlice.reducer,
    },
    preloadedState: {
      auth: {
        user: {
          id: 1,
          username: 'testuser',
          org_id: 1,
          subscription_tier: subscriptionTier,
        },
        token: 'mock-token',
        isAuthenticated: true,
        featureFlags: defaultFeatureFlags,
      },
    },
  });
};

const renderWithProviders = (component, subscriptionTier = 'enterprise', featureFlags = {}) => {
  const store = createMockStore(subscriptionTier, featureFlags);
  return render(
    <Provider store={store}>
      <BrowserRouter>
        {component}
      </BrowserRouter>
    </Provider>
  );
};

describe('Patient Management E2E Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    fetch.mockClear();
  });

  describe('Complete Patient Registration Workflow', () => {
    test('should complete full patient registration with all features enabled', async () => {
      const mockOnSave = jest.fn();
      const mockOnCancel = jest.fn();

      renderWithProviders(
        <PatientRegistration
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      // Step 1: Generate UHID
      const generateUhidButton = screen.getByText('Generate UHID');
      fireEvent.click(generateUhidButton);

      await waitFor(() => {
        expect(screen.getByText(/UHID:/)).toBeInTheDocument();
      });

      // Step 2: Fill basic information
      fireEvent.change(screen.getByLabelText(/First Name/), {
        target: { value: 'John' }
      });
      fireEvent.change(screen.getByLabelText(/Last Name/), {
        target: { value: 'Doe' }
      });
      fireEvent.change(screen.getByLabelText(/Primary Mobile/), {
        target: { value: '9876543210' }
      });
      fireEvent.change(screen.getByLabelText(/Date of Birth/), {
        target: { value: '1990-01-01' }
      });
      fireEvent.change(screen.getByLabelText(/City/), {
        target: { value: 'Mumbai' }
      });

      // Step 3: Fill insurance information (Professional feature)
      expect(screen.getByText('Insurance Information')).toBeInTheDocument();
      const identificationSelect = screen.getByLabelText(/Identification Type/);
      fireEvent.mouseDown(identificationSelect);
      fireEvent.click(screen.getByText('Aadhaar Card'));

      fireEvent.change(screen.getByLabelText(/Identification Number/), {
        target: { value: '1234567890123456' }
      });

      // Step 4: Fill medical history (Professional feature)
      expect(screen.getByText('Medical History')).toBeInTheDocument();
      fireEvent.change(screen.getByLabelText(/Known Allergies/), {
        target: { value: 'Penicillin, Peanuts' }
      });
      fireEvent.change(screen.getByLabelText(/Chronic Conditions/), {
        target: { value: 'Hypertension' }
      });

      // Step 5: Fill lifestyle information (Enterprise feature)
      expect(screen.getByText('Lifestyle Information')).toBeInTheDocument();
      const smokingSelect = screen.getByLabelText(/Smoking Status/);
      fireEvent.mouseDown(smokingSelect);
      fireEvent.click(screen.getByText('Never'));

      // Step 6: Verify AI risk assessment (Enterprise feature)
      expect(screen.getByText(/AI Health Risk Assessment/)).toBeInTheDocument();
      expect(screen.getByText(/Cardiovascular Risk: Low/)).toBeInTheDocument();

      // Step 7: Enable QR code
      expect(screen.getByText('QR Health Records')).toBeInTheDocument();
      const qrCheckbox = screen.getByLabelText(/Enable QR code for health records access/);
      fireEvent.click(qrCheckbox);

      expect(screen.getByText(/QR code will be generated after patient registration/)).toBeInTheDocument();

      // Step 8: Submit form
      const saveButton = screen.getByText(/Save & Print/);
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(mockOnSave).toHaveBeenCalledWith(
          expect.objectContaining({
            firstName: 'John',
            lastName: 'Doe',
            mobilePrimary: '9876543210',
            allergies: 'Penicillin, Peanuts',
            chronicConditions: 'Hypertension',
            qrCodeEnabled: true
          })
        );
      });
    });

    test('should show limited features for starter subscription', async () => {
      const mockOnSave = jest.fn();
      const mockOnCancel = jest.fn();

      renderWithProviders(
        <PatientRegistration
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />,
        'starter',
        {
          'INSURANCE_CARD_MANAGEMENT': false,
          'ADVANCED_MEDICAL_HISTORY': false,
          'LIFESTYLE_TRACKING': false,
          'PATIENT_AI_RISK_SCORE': false,
          'AI_ASSISTANT': false
        }
      );

      // Should see basic registration form
      expect(screen.getByText('New Patient Registration')).toBeInTheDocument();
      expect(screen.getByLabelText(/First Name/)).toBeInTheDocument();

      // Should show subscription gates for premium features
      expect(screen.getByText(/Insurance Management Requires Upgrade/)).toBeInTheDocument();
      expect(screen.getByText(/Advanced Medical History/)).toBeInTheDocument();
      expect(screen.getByText(/Lifestyle Tracking/)).toBeInTheDocument();
      expect(screen.getByText(/AI Risk Assessment Requires Upgrade/)).toBeInTheDocument();

      // Should see upgrade buttons
      const upgradeButtons = screen.getAllByText('Upgrade Now');
      expect(upgradeButtons.length).toBeGreaterThan(0);
    });
  });

  describe('Patient Search and Management Workflow', () => {
    test('should perform complete patient search workflow with all features', async () => {
      const mockOnNewPatient = jest.fn();
      const mockOnEditPatient = jest.fn();
      const mockOnViewPatient = jest.fn();

      renderWithProviders(
        <PatientSearch
          onNewPatient={mockOnNewPatient}
          onEditPatient={mockOnEditPatient}
          onViewPatient={mockOnViewPatient}
        />
      );

      // Step 1: Verify patient analytics dashboard (Professional feature)
      expect(screen.getByText('Total Patients')).toBeInTheDocument();
      expect(screen.getByText('Active Patients')).toBeInTheDocument();
      expect(screen.getByText('High Risk Patients')).toBeInTheDocument();
      expect(screen.getByText('QR Enabled')).toBeInTheDocument();

      // Step 2: Test advanced search filters (Professional feature)
      const statusFilter = screen.getByLabelText('Status');
      fireEvent.mouseDown(statusFilter);
      fireEvent.click(screen.getByText('Active'));

      const genderFilter = screen.getByLabelText('Gender');
      fireEvent.mouseDown(genderFilter);
      fireEvent.click(screen.getByText('Male'));

      // Step 3: Perform search
      const searchInput = screen.getByPlaceholderText(/Search by name, UHID, or mobile/);
      fireEvent.change(searchInput, { target: { value: 'John' } });

      const searchButton = screen.getByText('Search');
      fireEvent.click(searchButton);

      // Step 4: Verify table features
      await waitFor(() => {
        // Should see patient data in table
        expect(screen.getByText('John Doe')).toBeInTheDocument();
        expect(screen.getByText('KLH001')).toBeInTheDocument();

        // Should see AI risk scores (Enterprise feature)
        expect(screen.getByText('Risk Score')).toBeInTheDocument();

        // Should see action buttons
        const viewButtons = screen.getAllByLabelText('View Patient');
        const editButtons = screen.getAllByLabelText('Edit Patient');
        const qrButtons = screen.getAllByLabelText('Generate QR Code');

        expect(viewButtons.length).toBeGreaterThan(0);
        expect(editButtons.length).toBeGreaterThan(0);
        expect(qrButtons.length).toBeGreaterThan(0);
      });

      // Step 5: Test QR generation
      const qrButton = screen.getAllByLabelText('Generate QR Code')[0];
      fireEvent.click(qrButton);

      await waitFor(() => {
        expect(screen.getByText(/Generate QR Code for John Doe/)).toBeInTheDocument();
        expect(screen.getByText(/Generate & Print/)).toBeInTheDocument();
      });

      // Step 6: Test new patient creation
      const newPatientButton = screen.getByText('New Patient');
      fireEvent.click(newPatientButton);

      expect(mockOnNewPatient).toHaveBeenCalled();
    });

    test('should show limited search features for starter subscription', async () => {
      const mockOnNewPatient = jest.fn();
      const mockOnEditPatient = jest.fn();
      const mockOnViewPatient = jest.fn();

      renderWithProviders(
        <PatientSearch
          onNewPatient={mockOnNewPatient}
          onEditPatient={mockOnEditPatient}
          onViewPatient={mockOnViewPatient}
        />,
        'starter',
        {
          'PATIENT_ANALYTICS': false,
          'ADVANCED_PATIENT_SEARCH': false,
          'PATIENT_AI_RISK_SCORE': false,
          'QR_HEALTH_RECORDS_GENERATION': false
        }
      );

      // Should see basic search functionality
      expect(screen.getByText('Patient Management')).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/Search by name, UHID, or mobile/)).toBeInTheDocument();

      // Should show subscription gate for analytics
      expect(screen.getByText(/Patient Analytics/)).toBeInTheDocument();
      expect(screen.getByText(/View comprehensive patient statistics/)).toBeInTheDocument();

      // Should not see advanced filter options
      expect(screen.queryByLabelText('Status')).not.toBeInTheDocument();
      expect(screen.queryByLabelText('Gender')).not.toBeInTheDocument();

      // Should not see Risk Score column
      expect(screen.queryByText('Risk Score')).not.toBeInTheDocument();
    });
  });

  describe('Feature Flag Demo Integration', () => {
    test('should demonstrate all feature flag combinations', async () => {
      renderWithProviders(<FeatureFlagDemo />);

      // Step 1: Verify demo page loads
      expect(screen.getByText('Feature Flag Demo')).toBeInTheDocument();
      expect(screen.getByText(/This demo showcases the feature flag system/)).toBeInTheDocument();

      // Step 2: Verify current subscription status
      expect(screen.getByText('Current Subscription Status')).toBeInTheDocument();
      expect(screen.getByText(/Tier: enterprise/)).toBeInTheDocument();

      // Step 3: Verify all feature switches are enabled for enterprise
      const switches = screen.getAllByRole('checkbox');
      switches.forEach(switchElement => {
        expect(switchElement).toBeChecked();
      });

      // Step 4: Verify feature access examples
      const featureCards = [
        'Patient Photo Upload',
        'QR Health Records',
        'AI Insights',
        'Telemedicine'
      ];

      featureCards.forEach(feature => {
        expect(screen.getByText(feature)).toBeInTheDocument();
        expect(screen.getByText(`✅ ${feature} is available! You can use this feature.`)).toBeInTheDocument();
      });

      // Step 5: Verify module access examples
      const moduleCards = [
        'AI Assistant Module',
        'Telemedicine Module',
        'OCR Pro Module'
      ];

      moduleCards.forEach(module => {
        expect(screen.getByText(module)).toBeInTheDocument();
      });

      // Step 6: Verify advanced feature combinations
      expect(screen.getByText('AI-Enhanced Patient Registration')).toBeInTheDocument();
      expect(screen.getByText(/AI-Enhanced Registration requires Professional tier/)).not.toBeInTheDocument();
      expect(screen.getByText(/✅ AI-Enhanced Patient Registration is available!/)).toBeInTheDocument();
    });

    test('should show appropriate restrictions for starter subscription', async () => {
      renderWithProviders(
        <FeatureFlagDemo />,
        'starter',
        {
          'PATIENT_PHOTO_UPLOAD': false,
          'QR_HEALTH_RECORDS_GENERATION': false,
          'AI_INSIGHTS_PAGE': false,
          'TELEMEDICINE_VIDEO_CALLS': false,
          'AI_ASSISTANT_MODULE': false
        }
      );

      // Should show starter tier
      expect(screen.getByText(/Tier: starter/)).toBeInTheDocument();

      // Should show disabled switches
      const switches = screen.getAllByRole('checkbox');
      switches.forEach(switchElement => {
        expect(switchElement).not.toBeChecked();
        expect(switchElement).toBeDisabled();
      });

      // Should show subscription gates instead of features
      expect(screen.getAllByText(/Requires Upgrade/).length).toBeGreaterThan(0);
      expect(screen.getAllByText('Upgrade Now').length).toBeGreaterThan(0);
    });
  });

  describe('Cross-Component Integration', () => {
    test('should maintain feature flag consistency across components', async () => {
      const PatientManagementApp = () => {
        const [currentView, setCurrentView] = React.useState('search');
        const [selectedPatient, setSelectedPatient] = React.useState(null);

        const handleNewPatient = () => setCurrentView('registration');
        const handleEditPatient = (patient) => {
          setSelectedPatient(patient);
          setCurrentView('registration');
        };
        const handleViewPatient = (patient) => {
          setSelectedPatient(patient);
          setCurrentView('view');
        };
        const handleSave = () => setCurrentView('search');
        const handleCancel = () => setCurrentView('search');

        return (
          <div>
            {currentView === 'search' && (
              <PatientSearch
                onNewPatient={handleNewPatient}
                onEditPatient={handleEditPatient}
                onViewPatient={handleViewPatient}
              />
            )}
            {currentView === 'registration' && (
              <PatientRegistration
                patient={selectedPatient}
                onSave={handleSave}
                onCancel={handleCancel}
              />
            )}
          </div>
        );
      };

      renderWithProviders(<PatientManagementApp />);

      // Step 1: Start with search view
      expect(screen.getByText('Patient Management')).toBeInTheDocument();

      // Step 2: Navigate to registration
      const newPatientButton = screen.getByText('New Patient');
      fireEvent.click(newPatientButton);

      await waitFor(() => {
        expect(screen.getByText('New Patient Registration')).toBeInTheDocument();
      });

      // Step 3: Verify same features are available in registration
      expect(screen.getByText('Insurance Information')).toBeInTheDocument();
      expect(screen.getByText('Medical History')).toBeInTheDocument();
      expect(screen.getByText('Lifestyle Information')).toBeInTheDocument();
      expect(screen.getByText(/AI Health Risk Assessment/)).toBeInTheDocument();

      // Step 4: Return to search
      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);

      await waitFor(() => {
        expect(screen.getByText('Patient Management')).toBeInTheDocument();
      });
    });
  });

  describe('Performance and Accessibility', () => {
    test('should render components efficiently with feature flags', () => {
      const startTime = performance.now();

      renderWithProviders(<FeatureFlagDemo />);

      const endTime = performance.now();
      const renderTime = endTime - startTime;

      // Should render in reasonable time (less than 100ms)
      expect(renderTime).toBeLessThan(100);

      // Should have proper accessibility attributes
      expect(screen.getByRole('main') || screen.getByRole('article')).toBeInTheDocument();
    });

    test('should handle feature flag changes gracefully', async () => {
      const { rerender } = renderWithProviders(<FeatureFlagDemo />);

      // Initial render with all features
      expect(screen.getByText(/✅ Patient Photo Upload is available/)).toBeInTheDocument();

      // Rerender with some features disabled
      const newStore = createMockStore('starter', {
        'PATIENT_PHOTO_UPLOAD': false,
        'QR_HEALTH_RECORDS_GENERATION': false
      });

      rerender(
        <Provider store={newStore}>
          <BrowserRouter>
            <FeatureFlagDemo />
          </BrowserRouter>
        </Provider>
      );

      // Should show subscription gates
      await waitFor(() => {
        expect(screen.getAllByText(/Requires Upgrade/).length).toBeGreaterThan(0);
      });
    });
  });
});