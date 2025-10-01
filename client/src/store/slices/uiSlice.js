import { createSlice } from '@reduxjs/toolkit';
import { THEME_MODES } from '../../types';

const initialState = {
  theme: THEME_MODES.LIGHT,
  drawerOpen: false,
  loading: false,
  currentPage: '',
  breadcrumbs: [],
  modals: {},
  notifications: [],
  language: 'en',
  timezone: 'Asia/Kolkata',
  currency: 'INR',
  dateFormat: 'DD/MM/YYYY',
  timeFormat: '24h'
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme: (state, action) => {
      state.theme = action.payload;
    },
    toggleDrawer: (state) => {
      state.drawerOpen = !state.drawerOpen;
    },
    setDrawerOpen: (state, action) => {
      state.drawerOpen = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
    setBreadcrumbs: (state, action) => {
      state.breadcrumbs = action.payload;
    },
    openModal: (state, action) => {
      const { modalId, props } = action.payload;
      state.modals[modalId] = { open: true, props: props || {} };
    },
    closeModal: (state, action) => {
      const modalId = action.payload;
      if (state.modals[modalId]) {
        state.modals[modalId].open = false;
      }
    },
    setLanguage: (state, action) => {
      state.language = action.payload;
    },
    setTimezone: (state, action) => {
      state.timezone = action.payload;
    },
    setCurrency: (state, action) => {
      state.currency = action.payload;
    },
    setDateFormat: (state, action) => {
      state.dateFormat = action.payload;
    },
    setTimeFormat: (state, action) => {
      state.timeFormat = action.payload;
    }
  }
});

export const {
  setTheme,
  toggleDrawer,
  setDrawerOpen,
  setLoading,
  setCurrentPage,
  setBreadcrumbs,
  openModal,
  closeModal,
  setLanguage,
  setTimezone,
  setCurrency,
  setDateFormat,
  setTimeFormat
} = uiSlice.actions;

export const selectTheme = (state) => state.ui.theme;
export const selectDrawerOpen = (state) => state.ui.drawerOpen;
export const selectLoading = (state) => state.ui.loading;
export const selectCurrentPage = (state) => state.ui.currentPage;
export const selectBreadcrumbs = (state) => state.ui.breadcrumbs;
export const selectModals = (state) => state.ui.modals;
export const selectModal = (modalId) => (state) => state.ui.modals[modalId];

export default uiSlice.reducer;