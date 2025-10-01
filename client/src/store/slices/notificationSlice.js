import { createSlice } from '@reduxjs/toolkit';
import { NOTIFICATION_TYPES } from '../../types';

const initialState = {
  notifications: [],
  maxNotifications: 5
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addNotification: (state, action) => {
      const notification = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        autoHide: true,
        duration: 5000,
        ...action.payload
      };

      state.notifications.unshift(notification);

      // Remove excess notifications
      if (state.notifications.length > state.maxNotifications) {
        state.notifications = state.notifications.slice(0, state.maxNotifications);
      }
    },

    removeNotification: (state, action) => {
      const notificationId = action.payload;
      state.notifications = state.notifications.filter(n => n.id !== notificationId);
    },

    clearNotifications: (state) => {
      state.notifications = [];
    },

    markAsRead: (state, action) => {
      const notificationId = action.payload;
      const notification = state.notifications.find(n => n.id === notificationId);
      if (notification) {
        notification.read = true;
      }
    },

    markAllAsRead: (state) => {
      state.notifications.forEach(notification => {
        notification.read = true;
      });
    }
  }
});

export const {
  addNotification,
  removeNotification,
  clearNotifications,
  markAsRead,
  markAllAsRead
} = notificationSlice.actions;

// Helper action creators
export const showSuccess = (message, options = {}) => addNotification({
  type: NOTIFICATION_TYPES.SUCCESS,
  message,
  ...options
});

export const showError = (message, options = {}) => addNotification({
  type: NOTIFICATION_TYPES.ERROR,
  message,
  autoHide: false,
  ...options
});

export const showWarning = (message, options = {}) => addNotification({
  type: NOTIFICATION_TYPES.WARNING,
  message,
  ...options
});

export const showInfo = (message, options = {}) => addNotification({
  type: NOTIFICATION_TYPES.INFO,
  message,
  ...options
});

export const selectNotifications = (state) => state.notifications.notifications;
export const selectUnreadNotifications = (state) =>
  state.notifications.notifications.filter(n => !n.read);

export default notificationSlice.reducer;