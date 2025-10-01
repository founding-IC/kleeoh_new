/**
 * PatientRegistration Component Tests
 * Tests for feature flag integration and component functionality
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import '@testing-library/jest-dom';

import PatientRegistration from '../../components/patients/PatientRegistration';
import authSlice from '../../store/slices/authSlice';

// Mock feature flag selectors
const createMockStore = (featureFlags = {}) => {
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
        },
        token: 'mock-token',
        isAuthenticated: true,
        featureFlags: {
          'PATIENT_PHOTO_UPLOAD': true,
          'QR_HEALTH_RECORDS_GENERATION': true,
          'PATIENT_ADVANCED_STATS': true,
          'PATIENT_AI_RISK_SCORE': true,
          'INSURANCE_CARD_MANAGEMENT': true,
          'ADVANCED_MEDICAL_HISTORY': true,
          'LIFESTYLE_TRACKING': true,
          'OCR_INSURANCE_CARD_SCAN': true,
          ...featureFlags,
        },
      },
    },
  });
};

const renderWithProvider = (component, featureFlags = {}) => {
  const store = createMockStore(featureFlags);
  return render(
    <Provider store={store}>
      {component}
    </Provider>
  );
};

describe('PatientRegistration Component', () => {
  const mockOnSave = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders basic patient registration form', () => {
    renderWithProvider(
      <PatientRegistration
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByText('New Patient Registration')).toBeInTheDocument();
    expect(screen.getByLabelText(/First Name/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Last Name/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Primary Mobile/)).toBeInTheDocument();
  });

  test('shows photo upload section when feature flag is enabled', () => {
    renderWithProvider(
      <PatientRegistration
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />,
      { 'PATIENT_PHOTO_UPLOAD': true }
    );

    expect(screen.getByText('Patient Photo')).toBeInTheDocument();
    expect(screen.getByText('Upload Photo')).toBeInTheDocument();
  });

  test('hides photo upload section when feature flag is disabled', () => {
    renderWithProvider(
      <PatientRegistration
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />,
      { 'PATIENT_PHOTO_UPLOAD': false }
    );

    expect(screen.queryByText('Patient Photo')).not.toBeInTheDocument();
    expect(screen.queryByText('Upload Photo')).not.toBeInTheDocument();
  });

  test('shows QR code section when feature flag is enabled', () => {
    renderWithProvider(
      <PatientRegistration
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />,
      { 'QR_HEALTH_RECORDS_GENERATION': true }
    );

    expect(screen.getByText('QR Health Records')).toBeInTheDocument();
    expect(screen.getByText('Enable QR code for health records access')).toBeInTheDocument();
  });

  test('shows insurance management section when feature flag is enabled', () => {
    renderWithProvider(
      <PatientRegistration
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />,
      { 'INSURANCE_CARD_MANAGEMENT': true }
    );

    expect(screen.getByText('Insurance Information')).toBeInTheDocument();
    expect(screen.getByLabelText(/Identification Type/)).toBeInTheDocument();
  });

  test('shows subscription gate when insurance feature is disabled', () => {
    renderWithProvider(
      <PatientRegistration
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />,
      { 'INSURANCE_CARD_MANAGEMENT': false }
    );

    expect(screen.getByText(/Insurance Management Requires Upgrade/)).toBeInTheDocument();
    expect(screen.getByText(/Upgrade Now/)).toBeInTheDocument();
  });

  test('shows medical history section when feature flag is enabled', () => {
    renderWithProvider(
      <PatientRegistration
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />,
      { 'ADVANCED_MEDICAL_HISTORY': true }
    );

    expect(screen.getByText('Medical History')).toBeInTheDocument();
    expect(screen.getByLabelText(/Known Allergies/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Chronic Conditions/)).toBeInTheDocument();
  });

  test('shows lifestyle tracking section when feature flag is enabled', () => {
    renderWithProvider(
      <PatientRegistration
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />,
      { 'LIFESTYLE_TRACKING': true }
    );

    expect(screen.getByText('Lifestyle Information')).toBeInTheDocument();
    expect(screen.getByLabelText(/Smoking Status/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Exercise Frequency/)).toBeInTheDocument();
  });

  test('shows AI risk assessment when both AI flags are enabled', () => {
    renderWithProvider(
      <PatientRegistration
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />,
      {
        'PATIENT_AI_RISK_SCORE': true,
        'AI_ASSISTANT': true
      }
    );

    expect(screen.getByText(/AI Health Risk Assessment/)).toBeInTheDocument();
    expect(screen.getByText(/AI risk assessment will be calculated automatically/)).toBeInTheDocument();
  });

  test('shows subscription gate for AI features when flags are disabled', () => {
    renderWithProvider(
      <PatientRegistration
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />,
      {
        'PATIENT_AI_RISK_SCORE': false,
        'AI_ASSISTANT': false
      }
    );

    expect(screen.getByText(/AI Risk Assessment Requires Upgrade/)).toBeInTheDocument();
  });

  test('generates UHID when button is clicked', async () => {
    renderWithProvider(
      <PatientRegistration
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />
    );

    const generateButton = screen.getByText('Generate UHID');
    fireEvent.click(generateButton);

    await waitFor(() => {
      expect(screen.getByText(/UHID:/)).toBeInTheDocument();
    });
  });

  test('validates required fields', async () => {
    renderWithProvider(
      <PatientRegistration
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />
    );

    const saveButton = screen.getByText(/Save & Print/);

    // Try to submit without filling required fields
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(screen.getByText(/First name is required/)).toBeInTheDocument();
      expect(screen.getByText(/Last name is required/)).toBeInTheDocument();
    });
  });

  test('calls onSave with patient data when form is submitted', async () => {
    renderWithProvider(
      <PatientRegistration
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />
    );

    // Fill in required fields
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

    // Submit form
    const saveButton = screen.getByText(/Save & Print/);
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: 'John',
          lastName: 'Doe',
          mobilePrimary: '9876543210',
          city: 'Mumbai'
        })
      );
    });
  });

  test('calls onCancel when cancel button is clicked', () => {
    renderWithProvider(
      <PatientRegistration
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />
    );

    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    expect(mockOnCancel).toHaveBeenCalled();
  });

  test('calculates age automatically from date of birth', async () => {
    renderWithProvider(
      <PatientRegistration
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />
    );

    const dobInput = screen.getByLabelText(/Date of Birth/);
    fireEvent.change(dobInput, {
      target: { value: '1990-01-01' }
    });

    await waitFor(() => {
      const ageInput = screen.getByLabelText(/Age \(Years\)/);
      expect(ageInput.value).toBe('34'); // Assuming current year is 2024
    });
  });

  test('enables photo upload functionality', () => {
    renderWithProvider(
      <PatientRegistration
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />,
      { 'PATIENT_PHOTO_UPLOAD': true }
    );

    const fileInput = screen.getByLabelText(/Upload Photo/);
    expect(fileInput).toBeInTheDocument();
    expect(fileInput).toHaveAttribute('accept', 'image/*');
  });

  test('enables QR code checkbox functionality', () => {
    renderWithProvider(
      <PatientRegistration
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />,
      { 'QR_HEALTH_RECORDS_GENERATION': true }
    );

    const checkbox = screen.getByLabelText(/Enable QR code for health records access/);
    expect(checkbox).toBeInTheDocument();

    fireEvent.click(checkbox);
    expect(screen.getByText(/QR code will be generated after patient registration/)).toBeInTheDocument();
  });
});