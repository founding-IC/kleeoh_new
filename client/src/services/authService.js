import axios from 'axios';
import { errorHandler } from '../utils/errorHandler';

/**
 * Enterprise-grade authentication service with comprehensive error handling
 */

// Create axios instance with default configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4001/api',
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
    'X-Client-Version': import.meta.env.VITE_APP_VERSION || '1.0.0'
  }
});

// Request interceptor to add auth token and request ID
api.interceptors.request.use(
  (config) => {
    // Add request ID
    config.headers['X-Request-ID'] = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Add auth token if available
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add user agent
    config.headers['User-Agent'] = navigator.userAgent;
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // Handle 401 errors (token expired)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          const response = await api.post('/auth/refresh', {
            refresh_token: refreshToken
          });
          
          const { access_token } = response.data.tokens;
          localStorage.setItem('access_token', access_token);
          
          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

/**
 * Authentication service class
 */
class AuthService {
  constructor() {
    this.isAuthenticated = this.checkAuthStatus();
  }

  /**
   * Check if user is authenticated
   */
  checkAuthStatus() {
    const token = localStorage.getItem('access_token');
    if (!token) return false;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const isExpired = payload.exp * 1000 < Date.now();
      
      if (isExpired) {
        this.logout();
        return false;
      }
      
      return true;
    } catch (error) {
      this.logout();
      return false;
    }
  }

  /**
   * User registration
   */
  async register(userData) {
    try {
      const response = await api.post('/auth/register', userData);
      
      // Store tokens and user data
      if (response.data.tokens) {
        localStorage.setItem('access_token', response.data.tokens.access_token);
        localStorage.setItem('refresh_token', response.data.tokens.refresh_token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        localStorage.setItem('organization', JSON.stringify(response.data.organization));
      }
      
      this.isAuthenticated = true;
      
      return {
        success: true,
        data: response.data,
        user: response.data.user,
        organization: response.data.organization,
        tokens: response.data.tokens
      };
      
    } catch (error) {
      const frontendError = errorHandler.handleApiError(error, {
        endpoint: '/auth/register',
        action: 'registration'
      });
      
      return {
        success: false,
        error: frontendError
      };
    }
  }

  /**
   * User login
   */
  async login(credentials) {
    try {
      const response = await api.post('/auth/login', credentials);
      
      // Store tokens and user data
      if (response.data.tokens) {
        localStorage.setItem('access_token', response.data.tokens.access_token);
        localStorage.setItem('refresh_token', response.data.tokens.refresh_token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        localStorage.setItem('organization', JSON.stringify(response.data.organization));
      }
      
      this.isAuthenticated = true;
      
      return {
        success: true,
        data: response.data,
        user: response.data.user,
        organization: response.data.organization,
        tokens: response.data.tokens
      };
      
    } catch (error) {
      const frontendError = errorHandler.handleApiError(error, {
        endpoint: '/auth/login',
        action: 'login'
      });
      
      return {
        success: false,
        error: frontendError
      };
    }
  }

  /**
   * User logout
   */
  async logout() {
    try {
      const token = localStorage.getItem('access_token');
      if (token) {
        await api.post('/auth/logout', {}, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
      }
    } catch (error) {
      // Log error but don't prevent logout
      console.error('Logout error:', error);
    } finally {
      // Clear local storage regardless of API call success
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      localStorage.removeItem('organization');
      this.isAuthenticated = false;
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken() {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }
      
      const response = await api.post('/auth/refresh', {
        refresh_token: refreshToken
      });
      
      if (response.data.tokens) {
        localStorage.setItem('access_token', response.data.tokens.access_token);
        this.isAuthenticated = true;
      }
      
      return {
        success: true,
        tokens: response.data.tokens
      };
      
    } catch (error) {
      const frontendError = errorHandler.handleApiError(error, {
        endpoint: '/auth/refresh',
        action: 'token_refresh'
      });
      
      // If refresh fails, logout user
      this.logout();
      
      return {
        success: false,
        error: frontendError
      };
    }
  }

  /**
   * Get current user profile
   */
  async getCurrentUser() {
    try {
      const response = await api.get('/auth/me');
      
      return {
        success: true,
        user: response.data.user,
        organization: response.data.organization,
        analytics: response.data.analytics
      };
      
    } catch (error) {
      const frontendError = errorHandler.handleApiError(error, {
        endpoint: '/auth/me',
        action: 'get_profile'
      });
      
      return {
        success: false,
        error: frontendError
      };
    }
  }

  /**
   * Change password
   */
  async changePassword(passwordData) {
    try {
      const response = await api.put('/auth/password', passwordData);
      
      return {
        success: true,
        message: response.data.message
      };
      
    } catch (error) {
      const frontendError = errorHandler.handleApiError(error, {
        endpoint: '/auth/password',
        action: 'change_password'
      });
      
      return {
        success: false,
        error: frontendError
      };
    }
  }

  /**
   * Get session information
   */
  async getSessionInfo() {
    try {
      const response = await api.get('/auth/session');
      
      return {
        success: true,
        session: response.data.session
      };
      
    } catch (error) {
      const frontendError = errorHandler.handleApiError(error, {
        endpoint: '/auth/session',
        action: 'get_session'
      });
      
      return {
        success: false,
        error: frontendError
      };
    }
  }

  /**
   * Get stored user data
   */
  getStoredUser() {
    try {
      const userData = localStorage.getItem('user');
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error parsing stored user data:', error);
      return null;
    }
  }

  /**
   * Get stored organization data
   */
  getStoredOrganization() {
    try {
      const orgData = localStorage.getItem('organization');
      return orgData ? JSON.parse(orgData) : null;
    } catch (error) {
      console.error('Error parsing stored organization data:', error);
      return null;
    }
  }

  /**
   * Get access token
   */
  getAccessToken() {
    return localStorage.getItem('access_token');
  }

  /**
   * Get refresh token
   */
  getRefreshToken() {
    return localStorage.getItem('refresh_token');
  }

  /**
   * Check if user has specific role
   */
  hasRole(role) {
    const user = this.getStoredUser();
    return user && user.role === role;
  }

  /**
   * Check if user has any of the specified roles
   */
  hasAnyRole(roles) {
    const user = this.getStoredUser();
    return user && roles.includes(user.role);
  }

  /**
   * Check if user has permission
   */
  hasPermission(permission) {
    const user = this.getStoredUser();
    return user && user.permissions && user.permissions[permission] === true;
  }

  /**
   * Check if organization has feature enabled
   */
  hasFeature(feature) {
    const organization = this.getStoredOrganization();
    return organization && organization.feature_flags && organization.feature_flags[feature] === true;
  }

  /**
   * Check subscription tier
   */
  getSubscriptionTier() {
    const organization = this.getStoredOrganization();
    return organization ? organization.subscription_tier : null;
  }

  /**
   * Check if subscription tier allows feature
   */
  canAccessFeature(feature) {
    const tier = this.getSubscriptionTier();
    const featureAccess = {
      starter: ['basic_hms'],
      professional: ['basic_hms', 'advanced_hms', 'analytics'],
      enterprise: ['basic_hms', 'advanced_hms', 'analytics', 'ai_features', 'ocr'],
      multi_location: ['basic_hms', 'advanced_hms', 'analytics', 'ai_features', 'ocr', 'multi_location', 'api_access']
    };
    
    return featureAccess[tier] && featureAccess[tier].includes(feature);
  }

  /**
   * Validate form data
   */
  validateRegistrationData(data) {
    const errors = [];
    
    if (!data.username || data.username.length < 3) {
      errors.push({ field: 'username', message: 'Username must be at least 3 characters long' });
    }
    
    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.push({ field: 'email', message: 'Please enter a valid email address' });
    }
    
    if (!data.password || data.password.length < 8) {
      errors.push({ field: 'password', message: 'Password must be at least 8 characters long' });
    }
    
    if (!data.first_name || data.first_name.length < 2) {
      errors.push({ field: 'first_name', message: 'First name is required' });
    }
    
    if (!data.last_name || data.last_name.length < 2) {
      errors.push({ field: 'last_name', message: 'Last name is required' });
    }
    
    if (!data.mobile_primary || !/^[+]?[1-9][\d\s\-()]+$/.test(data.mobile_primary)) {
      errors.push({ field: 'mobile_primary', message: 'Please enter a valid phone number' });
    }
    
    if (!data.org_code || data.org_code.length < 3) {
      errors.push({ field: 'org_code', message: 'Organization code is required' });
    }
    
    return errors;
  }

  /**
   * Validate login data
   */
  validateLoginData(data) {
    const errors = [];
    
    if (!data.username || data.username.length < 3) {
      errors.push({ field: 'username', message: 'Username or email is required' });
    }
    
    if (!data.password || data.password.length < 1) {
      errors.push({ field: 'password', message: 'Password is required' });
    }
    
    return errors;
  }
}

// Create and export singleton instance
const authService = new AuthService();
export default authService;
