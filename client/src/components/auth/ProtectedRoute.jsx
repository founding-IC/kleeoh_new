import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectIsAuthenticated,
  selectAuthStatus,
  selectTokens,
  verifyToken,
  refreshToken
} from '../../store/slices/authSlice';
import { loadFeatureFlags } from '../../store/slices/featureFlagSlice';
import { AUTH_STATUS } from '../../types';
import LoadingScreen from '../ui/LoadingScreen';

const ProtectedRoute = ({ children, requiredFeature = null }) => {
  const dispatch = useDispatch();
  const location = useLocation();

  const isAuthenticated = useSelector(selectIsAuthenticated);
  const authStatus = useSelector(selectAuthStatus);
  const tokens = useSelector(selectTokens);

  useEffect(() => {
    const initializeAuth = async () => {
      // If we have tokens but not authenticated, verify them
      if (tokens.accessToken && !isAuthenticated) {
        try {
          // First try to verify the current token
          const verifyResult = await dispatch(verifyToken()).unwrap();

          // Load feature flags after successful verification
          await dispatch(loadFeatureFlags());
        } catch (error) {
          // If verification fails, try to refresh
          if (tokens.refreshToken) {
            try {
              await dispatch(refreshToken()).unwrap();
              await dispatch(loadFeatureFlags());
            } catch (refreshError) {
              console.error('Token refresh failed:', refreshError);
              // Tokens are invalid, user will be redirected to login
            }
          }
        }
      } else if (isAuthenticated) {
        // Load feature flags if authenticated but not loaded
        await dispatch(loadFeatureFlags());
      }
    };

    initializeAuth();
  }, [dispatch, tokens.accessToken, tokens.refreshToken, isAuthenticated]);

  // Show loading screen while checking authentication
  if (authStatus === AUTH_STATUS.LOADING) {
    return <LoadingScreen message="Verifying authentication..." />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  // TODO: Add feature flag check here when requiredFeature is provided
  // if (requiredFeature) {
  //   const hasFeature = useSelector(selectHasFeature(requiredFeature));
  //   if (!hasFeature) {
  //     return <Navigate to="/upgrade" replace />;
  //   }
  // }

  return children;
};

export default ProtectedRoute;