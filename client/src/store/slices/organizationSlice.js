import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_ENDPOINTS } from '../../types';
import axios from 'axios';

const initialState = {
  organization: null,
  subscription: null,
  users: [],
  settings: {},
  branding: {},
  locations: [],
  loading: false,
  error: null,
  lastUpdated: null
};

// Async thunks
export const fetchOrganization = createAsyncThunk(
  'organization/fetchOrganization',
  async (orgId, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const response = await axios.get(
        API_ENDPOINTS.ORGANIZATIONS.GET.replace(':id', orgId),
        {
          headers: {
            'Authorization': `Bearer ${auth.tokens.accessToken}`
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message: error.response?.data?.error || 'Failed to fetch organization'
      });
    }
  }
);

export const updateOrganization = createAsyncThunk(
  'organization/updateOrganization',
  async ({ orgId, updates }, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const response = await axios.put(
        API_ENDPOINTS.ORGANIZATIONS.UPDATE.replace(':id', orgId),
        updates,
        {
          headers: {
            'Authorization': `Bearer ${auth.tokens.accessToken}`
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message: error.response?.data?.error || 'Failed to update organization'
      });
    }
  }
);

const organizationSlice = createSlice({
  name: 'organization',
  initialState,
  reducers: {
    setOrganization: (state, action) => {
      state.organization = action.payload;
    },
    updateSettings: (state, action) => {
      state.settings = { ...state.settings, ...action.payload };
    },
    updateBranding: (state, action) => {
      state.branding = { ...state.branding, ...action.payload };
    },
    clearOrganization: (state) => {
      return initialState;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrganization.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrganization.fulfilled, (state, action) => {
        state.loading = false;
        state.organization = action.payload.organization;
        state.subscription = action.payload.subscription;
        state.settings = action.payload.settings || {};
        state.branding = action.payload.branding || {};
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchOrganization.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message;
      })
      .addCase(updateOrganization.fulfilled, (state, action) => {
        state.organization = { ...state.organization, ...action.payload };
        state.lastUpdated = new Date().toISOString();
      });
  }
});

export const { setOrganization, updateSettings, updateBranding, clearOrganization } =
  organizationSlice.actions;

export const selectOrganization = (state) => state.organization.organization;
export const selectSubscription = (state) => state.organization.subscription;
export const selectOrgSettings = (state) => state.organization.settings;
export const selectOrgBranding = (state) => state.organization.branding;

export default organizationSlice.reducer;