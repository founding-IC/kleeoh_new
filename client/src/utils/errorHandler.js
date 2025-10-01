/**
 * Enterprise-grade frontend error handling system
 * Provides comprehensive error management for authentication and API interactions
 */

// Error severity levels
export const ERROR_SEVERITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
};

// Error categories
export const ERROR_CATEGORY = {
  AUTHENTICATION: 'authentication',
  VALIDATION: 'validation',
  NETWORK: 'network',
  PERMISSION: 'permission',
  SYSTEM: 'system',
  SECURITY: 'security'
};

// Frontend error codes mapping
export const FRONTEND_ERROR_CODES = {
  // Authentication Errors
  AUTH_1001: {
    title: 'Login Failed',
    message: 'The username or password you entered is incorrect. Please check your credentials and try again.',
    severity: ERROR_SEVERITY.MEDIUM,
    category: ERROR_CATEGORY.AUTHENTICATION,
    showRetry: true,
    showSupport: false,
    autoHide: false,
    icon: 'error'
  },

  AUTH_1002: {
    title: 'Account Locked',
    message: 'Your account has been temporarily locked due to multiple failed login attempts. Please try again in 30 minutes or contact support.',
    severity: ERROR_SEVERITY.HIGH,
    category: ERROR_CATEGORY.SECURITY,
    showRetry: true,
    showSupport: true,
    autoHide: false,
    icon: 'lock',
    countdown: 30 * 60 * 1000 // 30 minutes in milliseconds
  },

  AUTH_1003: {
    title: 'Account Suspended',
    message: 'Your account has been suspended. Please contact your administrator or support team for assistance.',
    severity: ERROR_SEVERITY.HIGH,
    category: ERROR_CATEGORY.SECURITY,
    showRetry: false,
    showSupport: true,
    autoHide: false,
    icon: 'block'
  },

  AUTH_1004: {
    title: 'Account Inactive',
    message: 'Your account is currently inactive. Please contact your administrator to activate your account.',
    severity: ERROR_SEVERITY.MEDIUM,
    category: ERROR_CATEGORY.AUTHENTICATION,
    showRetry: false,
    showSupport: true,
    autoHide: false,
    icon: 'inactive'
  },

  AUTH_1005: {
    title: 'Session Expired',
    message: 'Your session has expired. Please log in again to continue.',
    severity: ERROR_SEVERITY.LOW,
    category: ERROR_CATEGORY.AUTHENTICATION,
    showRetry: true,
    showSupport: false,
    autoHide: true,
    icon: 'time',
    redirectTo: '/login'
  },

  AUTH_1006: {
    title: 'Invalid Session',
    message: 'Your session is invalid. Please log in again.',
    severity: ERROR_SEVERITY.MEDIUM,
    category: ERROR_CATEGORY.AUTHENTICATION,
    showRetry: true,
    showSupport: false,
    autoHide: false,
    icon: 'error',
    redirectTo: '/login'
  },

  // Registration Errors
  REG_2001: {
    title: 'Username Taken',
    message: 'This username is already taken. Please choose a different username.',
    severity: ERROR_SEVERITY.LOW,
    category: ERROR_CATEGORY.VALIDATION,
    showRetry: true,
    showSupport: false,
    autoHide: false,
    icon: 'user',
    highlightField: 'username'
  },

  REG_2002: {
    title: 'Email Already Registered',
    message: 'An account with this email address already exists. Please use a different email or try logging in.',
    severity: ERROR_SEVERITY.LOW,
    category: ERROR_CATEGORY.VALIDATION,
    showRetry: true,
    showSupport: false,
    autoHide: false,
    icon: 'email',
    highlightField: 'email',
    showLoginLink: true
  },

  REG_2003: {
    title: 'Invalid Email',
    message: 'Please enter a valid email address.',
    severity: ERROR_SEVERITY.LOW,
    category: ERROR_CATEGORY.VALIDATION,
    showRetry: true,
    showSupport: false,
    autoHide: false,
    icon: 'email',
    highlightField: 'email'
  },

  REG_2004: {
    title: 'Weak Password',
    message: 'Password must be at least 8 characters long and contain uppercase, lowercase, number, and special character.',
    severity: ERROR_SEVERITY.LOW,
    category: ERROR_CATEGORY.VALIDATION,
    showRetry: true,
    showSupport: false,
    autoHide: false,
    icon: 'password',
    highlightField: 'password',
    showRequirements: true
  },

  REG_2005: {
    title: 'Invalid Username',
    message: 'Username must be 3-100 characters long and contain only letters, numbers, and underscores.',
    severity: ERROR_SEVERITY.LOW,
    category: ERROR_CATEGORY.VALIDATION,
    showRetry: true,
    showSupport: false,
    autoHide: false,
    icon: 'user',
    highlightField: 'username'
  },

  REG_2006: {
    title: 'Organization Not Found',
    message: 'The organization you are trying to register with does not exist. Please contact support.',
    severity: ERROR_SEVERITY.MEDIUM,
    category: ERROR_CATEGORY.SYSTEM,
    showRetry: false,
    showSupport: true,
    autoHide: false,
    icon: 'organization'
  },

  REG_2007: {
    title: 'Organization Inactive',
    message: 'The organization you are trying to register with is currently inactive. Please contact support.',
    severity: ERROR_SEVERITY.MEDIUM,
    category: ERROR_CATEGORY.SYSTEM,
    showRetry: false,
    showSupport: true,
    autoHide: false,
    icon: 'organization'
  },

  // Validation Errors
  VAL_3001: {
    title: 'Validation Failed',
    message: 'Please check your input and try again.',
    severity: ERROR_SEVERITY.LOW,
    category: ERROR_CATEGORY.VALIDATION,
    showRetry: true,
    showSupport: false,
    autoHide: false,
    icon: 'validation'
  },

  VAL_3002: {
    title: 'Required Fields Missing',
    message: 'Please fill in all required fields.',
    severity: ERROR_SEVERITY.LOW,
    category: ERROR_CATEGORY.VALIDATION,
    showRetry: true,
    showSupport: false,
    autoHide: false,
    icon: 'required'
  },

  VAL_3003: {
    title: 'Invalid Phone Number',
    message: 'Please enter a valid phone number.',
    severity: ERROR_SEVERITY.LOW,
    category: ERROR_CATEGORY.VALIDATION,
    showRetry: true,
    showSupport: false,
    autoHide: false,
    icon: 'phone',
    highlightField: 'mobile_primary'
  },

  // Security Errors
  SEC_4001: {
    title: 'Rate Limit Exceeded',
    message: 'Too many requests. Please wait a moment and try again.',
    severity: ERROR_SEVERITY.MEDIUM,
    category: ERROR_CATEGORY.SECURITY,
    showRetry: true,
    showSupport: false,
    autoHide: true,
    icon: 'rate-limit',
    countdown: 15 * 60 * 1000 // 15 minutes
  },

  SEC_4002: {
    title: 'Suspicious Activity',
    message: 'We detected unusual activity. For your security, please contact support.',
    severity: ERROR_SEVERITY.HIGH,
    category: ERROR_CATEGORY.SECURITY,
    showRetry: false,
    showSupport: true,
    autoHide: false,
    icon: 'security'
  },

  SEC_4003: {
    title: 'IP Blocked',
    message: 'Your IP address has been blocked due to security concerns. Please contact support.',
    severity: ERROR_SEVERITY.HIGH,
    category: ERROR_CATEGORY.SECURITY,
    showRetry: false,
    showSupport: true,
    autoHide: false,
    icon: 'block'
  },

  SEC_4004: {
    title: 'Device Not Trusted',
    message: 'This device is not recognized. Please verify your identity or contact support.',
    severity: ERROR_SEVERITY.MEDIUM,
    category: ERROR_CATEGORY.SECURITY,
    showRetry: true,
    showSupport: true,
    autoHide: false,
    icon: 'device'
  },

  // System Errors
  SYS_5001: {
    title: 'Server Error',
    message: 'An unexpected error occurred. Please try again later or contact support if the problem persists.',
    severity: ERROR_SEVERITY.HIGH,
    category: ERROR_CATEGORY.SYSTEM,
    showRetry: true,
    showSupport: true,
    autoHide: false,
    icon: 'server'
  },

  SYS_5002: {
    title: 'Database Error',
    message: 'We are experiencing technical difficulties. Please try again in a few minutes.',
    severity: ERROR_SEVERITY.HIGH,
    category: ERROR_CATEGORY.SYSTEM,
    showRetry: true,
    showSupport: true,
    autoHide: false,
    icon: 'database'
  },

  SYS_5003: {
    title: 'Service Unavailable',
    message: 'Our service is temporarily unavailable. Please try again later.',
    severity: ERROR_SEVERITY.MEDIUM,
    category: ERROR_CATEGORY.SYSTEM,
    showRetry: true,
    showSupport: false,
    autoHide: true,
    icon: 'maintenance'
  },

  // Permission Errors
  PERM_6001: {
    title: 'Access Denied',
    message: 'You do not have permission to perform this action. Please contact your administrator.',
    severity: ERROR_SEVERITY.MEDIUM,
    category: ERROR_CATEGORY.PERMISSION,
    showRetry: false,
    showSupport: true,
    autoHide: false,
    icon: 'permission'
  },

  PERM_6002: {
    title: 'Subscription Limit',
    message: 'You have reached the user limit for your subscription. Please upgrade your plan or contact support.',
    severity: ERROR_SEVERITY.MEDIUM,
    category: ERROR_CATEGORY.PERMISSION,
    showRetry: false,
    showSupport: true,
    autoHide: false,
    icon: 'subscription',
    showUpgradeLink: true
  },

  PERM_6003: {
    title: 'Feature Not Available',
    message: 'This feature is not available in your current subscription plan. Please upgrade to access this feature.',
    severity: ERROR_SEVERITY.LOW,
    category: ERROR_CATEGORY.PERMISSION,
    showRetry: false,
    showSupport: true,
    autoHide: false,
    icon: 'feature',
    showUpgradeLink: true
  },

  // Network Errors
  NET_7001: {
    title: 'Connection Failed',
    message: 'Unable to connect to the server. Please check your internet connection and try again.',
    severity: ERROR_SEVERITY.MEDIUM,
    category: ERROR_CATEGORY.NETWORK,
    showRetry: true,
    showSupport: false,
    autoHide: true,
    icon: 'network'
  },

  NET_7002: {
    title: 'Request Timeout',
    message: 'The request took too long to complete. Please try again.',
    severity: ERROR_SEVERITY.MEDIUM,
    category: ERROR_CATEGORY.NETWORK,
    showRetry: true,
    showSupport: false,
    autoHide: true,
    icon: 'timeout'
  }
};

/**
 * Error handler class for managing frontend errors
 */
export class ErrorHandler {
  constructor() {
    this.errorHistory = [];
    this.maxHistorySize = 50;
    this.retryAttempts = new Map();
    this.maxRetryAttempts = 3;
  }

  /**
   * Handle API error response
   */
  handleApiError(error, context = {}) {
    const errorData = this.parseApiError(error);
    const frontendError = this.mapToFrontendError(errorData);
    
    // Add to error history
    this.addToHistory(frontendError, context);
    
    // Log error for analytics
    this.logError(frontendError, context);
    
    return frontendError;
  }

  /**
   * Parse API error response
   */
  parseApiError(error) {
    // Handle different error formats
    if (error.response?.data?.error) {
      return {
        code: error.response.data.error.code,
        message: error.response.data.error.message,
        userMessage: error.response.data.error.userMessage,
        category: error.response.data.error.category,
        severity: error.response.data.error.severity,
        retryable: error.response.data.error.retryable,
        supportContact: error.response.data.error.supportContact,
        details: error.response.data.error.details,
        statusCode: error.response.status,
        requestId: error.response.data.request_id,
        timing: error.response.data.timing_ms
      };
    }

    // Handle network errors
    if (error.code === 'NETWORK_ERROR' || !error.response) {
      return {
        code: 'NET_7001',
        message: 'Network connection failed',
        userMessage: 'Unable to connect to the server. Please check your internet connection and try again.',
        category: ERROR_CATEGORY.NETWORK,
        severity: ERROR_SEVERITY.MEDIUM,
        retryable: true,
        supportContact: false
      };
    }

    // Handle timeout errors
    if (error.code === 'ECONNABORTED') {
      return {
        code: 'NET_7002',
        message: 'Request timeout',
        userMessage: 'The request took too long to complete. Please try again.',
        category: ERROR_CATEGORY.NETWORK,
        severity: ERROR_SEVERITY.MEDIUM,
        retryable: true,
        supportContact: false
      };
    }

    // Default error
    return {
      code: 'SYS_5001',
      message: 'Unknown error occurred',
      userMessage: 'An unexpected error occurred. Please try again later.',
      category: ERROR_CATEGORY.SYSTEM,
      severity: ERROR_SEVERITY.HIGH,
      retryable: true,
      supportContact: true
    };
  }

  /**
   * Map backend error to frontend error
   */
  mapToFrontendError(errorData) {
    const frontendError = FRONTEND_ERROR_CODES[errorData.code] || FRONTEND_ERROR_CODES.SYS_5001;
    
    return {
      ...frontendError,
      code: errorData.code,
      originalMessage: errorData.message,
      userMessage: errorData.userMessage || frontendError.message,
      category: errorData.category || frontendError.category,
      severity: errorData.severity || frontendError.severity,
      retryable: errorData.retryable !== undefined ? errorData.retryable : frontendError.showRetry,
      supportContact: errorData.supportContact !== undefined ? errorData.supportContact : frontendError.showSupport,
      details: errorData.details,
      statusCode: errorData.statusCode,
      requestId: errorData.requestId,
      timing: errorData.timing,
      timestamp: new Date().toISOString(),
      id: this.generateErrorId()
    };
  }

  /**
   * Add error to history
   */
  addToHistory(error, context) {
    const errorEntry = {
      ...error,
      context,
      timestamp: new Date().toISOString()
    };

    this.errorHistory.unshift(errorEntry);
    
    // Maintain max history size
    if (this.errorHistory.length > this.maxHistorySize) {
      this.errorHistory = this.errorHistory.slice(0, this.maxHistorySize);
    }
  }

  /**
   * Log error for analytics
   */
  logError(error, context) {
    // Send to analytics service
    if (window.gtag) {
      window.gtag('event', 'error', {
        error_code: error.code,
        error_category: error.category,
        error_severity: error.severity,
        page_location: window.location.href,
        user_agent: navigator.userAgent,
        timestamp: error.timestamp
      });
    }

    // Log to console in development
    if (import.meta.env.DEV) {
      console.error('Frontend Error:', {
        error,
        context,
        stack: new Error().stack
      });
    }
  }

  /**
   * Check if error should be retried
   */
  shouldRetry(error, context) {
    if (!error.retryable) return false;
    
    const retryKey = `${error.code}_${context.endpoint || 'unknown'}`;
    const attempts = this.retryAttempts.get(retryKey) || 0;
    
    return attempts < this.maxRetryAttempts;
  }

  /**
   * Record retry attempt
   */
  recordRetryAttempt(error, context) {
    const retryKey = `${error.code}_${context.endpoint || 'unknown'}`;
    const attempts = this.retryAttempts.get(retryKey) || 0;
    this.retryAttempts.set(retryKey, attempts + 1);
  }

  /**
   * Clear retry attempts
   */
  clearRetryAttempts(error, context) {
    const retryKey = `${error.code}_${context.endpoint || 'unknown'}`;
    this.retryAttempts.delete(retryKey);
  }

  /**
   * Get error history
   */
  getErrorHistory(limit = 10) {
    return this.errorHistory.slice(0, limit);
  }

  /**
   * Clear error history
   */
  clearErrorHistory() {
    this.errorHistory = [];
  }

  /**
   * Generate unique error ID
   */
  generateErrorId() {
    return `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get error statistics
   */
  getErrorStats() {
    const stats = {
      total: this.errorHistory.length,
      byCategory: {},
      bySeverity: {},
      byCode: {},
      recent: this.errorHistory.slice(0, 5)
    };

    this.errorHistory.forEach(error => {
      // Count by category
      stats.byCategory[error.category] = (stats.byCategory[error.category] || 0) + 1;
      
      // Count by severity
      stats.bySeverity[error.severity] = (stats.bySeverity[error.severity] || 0) + 1;
      
      // Count by code
      stats.byCode[error.code] = (stats.byCode[error.code] || 0) + 1;
    });

    return stats;
  }
}

// Create global error handler instance
export const errorHandler = new ErrorHandler();

/**
 * React hook for error handling
 */
export const useErrorHandler = () => {
  const handleError = (error, context = {}) => {
    return errorHandler.handleApiError(error, context);
  };

  const shouldRetry = (error, context = {}) => {
    return errorHandler.shouldRetry(error, context);
  };

  const recordRetry = (error, context = {}) => {
    errorHandler.recordRetryAttempt(error, context);
  };

  const clearRetries = (error, context = {}) => {
    errorHandler.clearRetryAttempts(error, context);
  };

  const getHistory = (limit = 10) => {
    return errorHandler.getErrorHistory(limit);
  };

  const getStats = () => {
    return errorHandler.getErrorStats();
  };

  return {
    handleError,
    shouldRetry,
    recordRetry,
    clearRetries,
    getHistory,
    getStats
  };
};

/**
 * Error boundary component for React
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    const frontendError = errorHandler.handleApiError(error, {
      component: this.props.componentName || 'Unknown',
      errorInfo
    });

    this.setState({
      error: frontendError,
      errorInfo
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <h2>Something went wrong</h2>
          <p>{this.state.error?.userMessage || 'An unexpected error occurred'}</p>
          {import.meta.env.DEV && (
            <details>
              <summary>Error Details</summary>
              <pre>{this.state.errorInfo?.componentStack}</pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

export default errorHandler;
