/**
 * Authentication Redux Slice for Kleeoh Enterprise Medical Platform
 * Manages user authentication state, feature flags, and organization data
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Auth status constants
export const AUTH_STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  FAILED: 'failed'
};

// Async thunk to fetch feature flags from API
export const fetchFeatureFlags = createAsyncThunk(
  'auth/fetchFeatureFlags',
  async (orgId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/organizations/${orgId}/feature-flags`);
      return response.data.featureFlags;
    } catch (error) {
      console.warn('⚠️ Failed to fetch feature flags from API, using fallback');
      // Return minimal fallback feature flags for core functionality
      return {
        'CORE_DASHBOARD_PAGE': true,
        'CORE_PATIENTS_PAGE': true,
        'CORE_SETTINGS_PAGE': true,
        'APPOINTMENT_CALENDAR': true,
        'CORE_APPOINTMENT_MANAGEMENT': true,
        'ADMIN_ACCESS': true
      };
    }
  }
);

const initialState = {
  // User information
  user: null,
  isAuthenticated: false,
  status: AUTH_STATUS.IDLE,

  // Organization information
  organization: null,

  // Feature flags for the current organization (loaded from API)
  featureFlags: {},

  // Loading and error states
  loading: false,
  error: null,

  // Session information
  tokens: {
    accessToken: null,
    refreshToken: null
  },
  sessionExpiry: null
};

// Async thunks
export const verifyToken = createAsyncThunk(
  'auth/verifyToken',
  async (_, { getState }) => {
    const { tokens } = getState().auth;
    // Mock verification for now
    if (tokens.accessToken) {
      return { valid: true };
    }
    throw new Error('No token');
  }
);

export const refreshToken = createAsyncThunk(
  'auth/refreshToken',
  async (_, { getState }) => {
    const { tokens } = getState().auth;
    // Mock refresh for now
    if (tokens.refreshToken) {
      return {
        accessToken: 'new-access-token',
        refreshToken: tokens.refreshToken
      };
    }
    throw new Error('No refresh token');
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      const { user, organization, featureFlags, token, refreshToken } = action.payload;
      state.loading = false;
      state.status = AUTH_STATUS.SUCCESS;
      state.isAuthenticated = true;
      state.user = user;
      state.organization = organization;
      state.featureFlags = { ...state.featureFlags, ...featureFlags };
      state.tokens.accessToken = token;
      state.tokens.refreshToken = refreshToken;
      state.sessionExpiry = Date.now() + (15 * 60 * 1000);
      state.error = null;
    },

    logout: (state) => {
      state.isAuthenticated = false;
      state.status = AUTH_STATUS.IDLE;
      state.user = null;
      state.organization = null;
      state.tokens.accessToken = null;
      state.tokens.refreshToken = null;
      state.sessionExpiry = null;
      state.featureFlags = initialState.featureFlags;
      state.error = null;
    },

    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Login cases
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.status = AUTH_STATUS.LOADING;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        const { user, organization, featureFlags, token, refreshToken } = action.payload;
        state.loading = false;
        state.status = AUTH_STATUS.SUCCESS;
        state.isAuthenticated = true;
        state.user = user;
        state.organization = organization;
        state.featureFlags = { ...state.featureFlags, ...featureFlags };
        state.tokens.accessToken = token;
        state.tokens.refreshToken = refreshToken;
        state.sessionExpiry = Date.now() + (15 * 60 * 1000);
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.status = AUTH_STATUS.FAILED;
        state.isAuthenticated = false;
        state.error = action.payload;
      })
      // Register cases
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.status = AUTH_STATUS.LOADING;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        const { user, organization, featureFlags, token, refreshToken } = action.payload;
        state.loading = false;
        state.status = AUTH_STATUS.SUCCESS;
        state.isAuthenticated = true;
        state.user = user;
        state.organization = organization;
        state.featureFlags = { ...state.featureFlags, ...featureFlags };
        state.tokens.accessToken = token;
        state.tokens.refreshToken = refreshToken;
        state.sessionExpiry = Date.now() + (15 * 60 * 1000);
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.status = AUTH_STATUS.FAILED;
        state.error = action.payload;
      })
      // Forgot password cases
      .addCase(forgotPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(forgotPassword.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Reset password cases
      .addCase(resetPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Feature flags cases
      .addCase(fetchFeatureFlags.fulfilled, (state, action) => {
        state.featureFlags = { ...state.featureFlags, ...action.payload };
      })
      // Token verification cases
      .addCase(verifyToken.pending, (state) => {
        state.status = AUTH_STATUS.LOADING;
      })
      .addCase(verifyToken.fulfilled, (state) => {
        state.status = AUTH_STATUS.SUCCESS;
      })
      .addCase(verifyToken.rejected, (state) => {
        state.status = AUTH_STATUS.FAILED;
        state.isAuthenticated = false;
      })
      // Token refresh cases
      .addCase(refreshToken.fulfilled, (state, action) => {
        state.tokens = action.payload;
        state.sessionExpiry = Date.now() + (15 * 60 * 1000);
      })
      .addCase(refreshToken.rejected, (state) => {
        state.isAuthenticated = false;
        state.tokens.accessToken = null;
        state.tokens.refreshToken = null;
      });
  }
});

// Export actions
export const { loginSuccess, logout, clearError } = authSlice.actions;

// Create login async thunk
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:4001/api'}/auth/login`, credentials);
      
      if (response.data.success) {
        return {
          user: response.data.user,
          organization: response.data.organization,
          featureFlags: response.data.organization?.feature_flags || {},
          token: response.data.tokens.access_token,
          refreshToken: response.data.tokens.refresh_token
        };
      } else {
        throw new Error(response.data.error || 'Login failed');
      }
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || error.message || 'Login failed');
    }
  }
);

// Create register async thunk
export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:4001/api'}/auth/register`, userData);
      
      if (response.data.success) {
        return {
          user: response.data.user,
          organization: response.data.organization,
          featureFlags: response.data.organization?.feature_flags || {},
          token: response.data.tokens.access_token,
          refreshToken: response.data.tokens.refresh_token
        };
      } else {
        throw new Error(response.data.error || 'Registration failed');
      }
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || error.message || 'Registration failed');
    }
  }
);

// Create forgot password async thunk
export const forgotPassword = createAsyncThunk(
  'auth/forgotPassword',
  async (email, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:4001/api'}/auth/forgot-password`, { email });
      
      if (response.data.success) {
        return response.data.message;
      } else {
        throw new Error(response.data.error || 'Password reset request failed');
      }
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || error.message || 'Password reset request failed');
    }
  }
);

// Create reset password async thunk
export const resetPassword = createAsyncThunk(
  'auth/resetPassword',
  async (resetData, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:4001/api'}/auth/reset-password`, resetData);
      
      if (response.data.success) {
        return response.data.message;
      } else {
        throw new Error(response.data.error || 'Password reset failed');
      }
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || error.message || 'Password reset failed');
    }
  }
);

// Selectors
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectAuthStatus = (state) => state.auth.status;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;
export const selectLoginAttempts = (state) => state.auth.loginAttempts || 0;
export const selectTokens = (state) => state.auth.tokens;
export const selectUser = (state) => state.auth.user;
export const selectOrganization = (state) => state.auth.organization;
export const selectFeatureFlags = (state) => state.auth.featureFlags;
export const selectOrgFeatureFlags = (state) => state.auth.featureFlags;

export default authSlice.reducer;
