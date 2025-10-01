/**
 * Feature Flag Redux Slice for Kleeoh Enterprise Medical Platform
 * Manages feature flags and subscription-based feature access
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Load feature flags from server (mock for now)
export const loadFeatureFlags = createAsyncThunk(
  'featureFlags/load',
  async (_, { getState }) => {
    const { organization } = getState().auth;

    // Mock feature flags based on subscription tier
    const tierFlags = {
      starter: [
        'CORE_DASHBOARD_PAGE',
        'CORE_PATIENTS_PAGE',
        'CORE_SETTINGS_PAGE'
      ],
      professional: [
        'CORE_DASHBOARD_PAGE',
        'CORE_PATIENTS_PAGE',
        'CORE_SETTINGS_PAGE',
        'DASHBOARD_REVENUE_WIDGET',
        'PATIENT_ADVANCED_STATS',
        'HMS_IPD_PAGE',
        'HMS_IPD_MANAGEMENT',
        'HMS_BED_MANAGEMENT',
        'DENTAL_MODULE',
        'PHARMACY_MODULE',
        'PATIENT_PHOTO_UPLOAD',
        'QR_HEALTH_RECORDS_GENERATION'
      ],
      enterprise: [
        'CORE_DASHBOARD_PAGE',
        'CORE_PATIENTS_PAGE',
        'CORE_SETTINGS_PAGE',
        'DASHBOARD_REVENUE_WIDGET',
        'PATIENT_ADVANCED_STATS',
        'HMS_IPD_PAGE',
        'HMS_IPD_MANAGEMENT',
        'HMS_BED_MANAGEMENT',
        'DOCTOR_PERFORMANCE_ANALYTICS',
        'DENTAL_MODULE',
        'PHARMACY_MODULE',
        'PHARMACY_ADVANCED_INVENTORY',
        'PATIENT_PHOTO_UPLOAD',
        'QR_HEALTH_RECORDS_GENERATION',
        'AI_INSIGHTS_PAGE',
        'VOICE_TO_TEXT_TRANSCRIPTION',
        'OCR_INSURANCE_CARD_SCAN',
        'TELEMEDICINE_VIDEO_CALLS'
      ],
      multi_location: [
        // All enterprise features plus
        'WHITE_LABEL_BRANDING',
        'MULTI_LOCATION_MANAGEMENT',
        'API_ACCESS_ENABLED',
        'CUSTOM_INTEGRATIONS'
      ]
    };

    const tier = organization?.subscription_tier || 'starter';
    const flags = {};

    // Set flags for current tier and all lower tiers
    const allFlags = [
      ...(tierFlags.starter || []),
      ...(tier !== 'starter' ? tierFlags.professional || [] : []),
      ...(tier === 'enterprise' || tier === 'multi_location' ? tierFlags.enterprise || [] : []),
      ...(tier === 'multi_location' ? tierFlags.multi_location || [] : [])
    ];

    allFlags.forEach(flag => {
      flags[flag] = true;
    });

    return flags;
  }
);

const initialState = {
  flags: {},
  loading: false,
  error: null
};

const featureFlagSlice = createSlice({
  name: 'featureFlags',
  initialState,
  reducers: {
    setFeatureFlag: (state, action) => {
      const { flag, enabled } = action.payload;
      state.flags[flag] = enabled;
    },
    setFeatureFlags: (state, action) => {
      state.flags = { ...state.flags, ...action.payload };
    },
    resetFeatureFlags: (state) => {
      state.flags = {};
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadFeatureFlags.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadFeatureFlags.fulfilled, (state, action) => {
        state.loading = false;
        state.flags = action.payload;
      })
      .addCase(loadFeatureFlags.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  }
});

export const {
  setFeatureFlag,
  setFeatureFlags,
  resetFeatureFlags
} = featureFlagSlice.actions;

// Selectors
export const selectFeatureFlags = (state) => state.featureFlags?.flags || {};
export const selectFeatureFlag = (flagName) => (state) =>
  state.featureFlags?.flags?.[flagName] || false;
export const selectHasFeature = (flagName) => (state) =>
  state.featureFlags?.flags?.[flagName] === true;

export default featureFlagSlice.reducer;
