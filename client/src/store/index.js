import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { combineReducers } from '@reduxjs/toolkit';

// Import reducers
import authReducer from './slices/authSlice';
import organizationReducer from './slices/organizationSlice';
import featureFlagReducer from './slices/featureFlagSlice';
import uiReducer from './slices/uiSlice';
import notificationReducer from './slices/notificationSlice';

// Persist config
const persistConfig = {
  key: 'kleeoh-root',
  storage,
  whitelist: ['auth', 'organization', 'featureFlags', 'ui'], // Only persist these reducers
  blacklist: ['notifications'] // Don't persist notifications
};

// Root reducer
const rootReducer = combineReducers({
  auth: authReducer,
  organization: organizationReducer,
  featureFlags: featureFlagReducer,
  ui: uiReducer,
  notifications: notificationReducer
});

// Persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configure store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE']
      }
    }),
  devTools: import.meta.env.DEV
});

// Persistor
export const persistor = persistStore(store);

// Export types for TypeScript (if using TypeScript later)
export const RootState = store.getState;
export const AppDispatch = store.dispatch;

export default store;