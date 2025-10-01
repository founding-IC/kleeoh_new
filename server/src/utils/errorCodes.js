/**
 * Enterprise-grade error codes and messages for authentication system
 * Provides standardized, production-ready error responses with comprehensive details
 */

export const AUTH_ERROR_CODES = {
  // Authentication Errors (1000-1999)
  INVALID_CREDENTIALS: {
    code: 'AUTH_1001',
    message: 'Invalid username or password',
    userMessage: 'The username or password you entered is incorrect. Please check your credentials and try again.',
    statusCode: 401,
    category: 'authentication',
    severity: 'medium',
    retryable: true,
    supportContact: false
  },

  ACCOUNT_LOCKED: {
    code: 'AUTH_1002',
    message: 'Account temporarily locked',
    userMessage: 'Your account has been temporarily locked due to multiple failed login attempts. Please try again in 30 minutes or contact support.',
    statusCode: 423,
    category: 'security',
    severity: 'high',
    retryable: true,
    supportContact: true,
    lockoutDuration: 30 // minutes
  },

  ACCOUNT_SUSPENDED: {
    code: 'AUTH_1003',
    message: 'Account suspended',
    userMessage: 'Your account has been suspended. Please contact your administrator or support team for assistance.',
    statusCode: 403,
    category: 'security',
    severity: 'high',
    retryable: false,
    supportContact: true
  },

  ACCOUNT_INACTIVE: {
    code: 'AUTH_1004',
    message: 'Account inactive',
    userMessage: 'Your account is currently inactive. Please contact your administrator to activate your account.',
    statusCode: 403,
    category: 'account',
    severity: 'medium',
    retryable: false,
    supportContact: true
  },

  TOKEN_EXPIRED: {
    code: 'AUTH_1005',
    message: 'Access token expired',
    userMessage: 'Your session has expired. Please log in again to continue.',
    statusCode: 401,
    category: 'session',
    severity: 'low',
    retryable: true,
    supportContact: false
  },

  TOKEN_INVALID: {
    code: 'AUTH_1006',
    message: 'Invalid or malformed token',
    userMessage: 'Your session is invalid. Please log in again.',
    statusCode: 401,
    category: 'session',
    severity: 'medium',
    retryable: true,
    supportContact: false
  },

  REFRESH_TOKEN_EXPIRED: {
    code: 'AUTH_1007',
    message: 'Refresh token expired',
    userMessage: 'Your session has expired. Please log in again.',
    statusCode: 401,
    category: 'session',
    severity: 'low',
    retryable: true,
    supportContact: false
  },

  REFRESH_TOKEN_INVALID: {
    code: 'AUTH_1008',
    message: 'Invalid refresh token',
    userMessage: 'Your session is invalid. Please log in again.',
    statusCode: 401,
    category: 'session',
    severity: 'medium',
    retryable: true,
    supportContact: false
  },

  // Registration Errors (2000-2999)
  USERNAME_TAKEN: {
    code: 'REG_2001',
    message: 'Username already exists',
    userMessage: 'This username is already taken. Please choose a different username.',
    statusCode: 409,
    category: 'validation',
    severity: 'low',
    retryable: true,
    supportContact: false
  },

  EMAIL_TAKEN: {
    code: 'REG_2002',
    message: 'Email already registered',
    userMessage: 'An account with this email address already exists. Please use a different email or try logging in.',
    statusCode: 409,
    category: 'validation',
    severity: 'low',
    retryable: true,
    supportContact: false
  },

  INVALID_EMAIL_FORMAT: {
    code: 'REG_2003',
    message: 'Invalid email format',
    userMessage: 'Please enter a valid email address.',
    statusCode: 400,
    category: 'validation',
    severity: 'low',
    retryable: true,
    supportContact: false
  },

  WEAK_PASSWORD: {
    code: 'REG_2004',
    message: 'Password does not meet security requirements',
    userMessage: 'Password must be at least 8 characters long and contain uppercase, lowercase, number, and special character.',
    statusCode: 400,
    category: 'validation',
    severity: 'low',
    retryable: true,
    supportContact: false,
    requirements: {
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumber: true,
      requireSpecialChar: true
    }
  },

  INVALID_USERNAME_FORMAT: {
    code: 'REG_2005',
    message: 'Invalid username format',
    userMessage: 'Username must be 3-100 characters long and contain only letters, numbers, and underscores.',
    statusCode: 400,
    category: 'validation',
    severity: 'low',
    retryable: true,
    supportContact: false
  },

  ORGANIZATION_NOT_FOUND: {
    code: 'REG_2006',
    message: 'Organization not found',
    userMessage: 'The organization you are trying to register with does not exist. Please contact support.',
    statusCode: 404,
    category: 'organization',
    severity: 'medium',
    retryable: false,
    supportContact: true
  },

  ORGANIZATION_INACTIVE: {
    code: 'REG_2007',
    message: 'Organization is inactive',
    userMessage: 'The organization you are trying to register with is currently inactive. Please contact support.',
    statusCode: 403,
    category: 'organization',
    severity: 'medium',
    retryable: false,
    supportContact: true
  },

  // Validation Errors (3000-3999)
  VALIDATION_FAILED: {
    code: 'VAL_3001',
    message: 'Input validation failed',
    userMessage: 'Please check your input and try again.',
    statusCode: 400,
    category: 'validation',
    severity: 'low',
    retryable: true,
    supportContact: false
  },

  REQUIRED_FIELD_MISSING: {
    code: 'VAL_3002',
    message: 'Required field missing',
    userMessage: 'Please fill in all required fields.',
    statusCode: 400,
    category: 'validation',
    severity: 'low',
    retryable: true,
    supportContact: false
  },

  INVALID_PHONE_FORMAT: {
    code: 'VAL_3003',
    message: 'Invalid phone number format',
    userMessage: 'Please enter a valid phone number.',
    statusCode: 400,
    category: 'validation',
    severity: 'low',
    retryable: true,
    supportContact: false
  },

  // Security Errors (4000-4999)
  RATE_LIMIT_EXCEEDED: {
    code: 'SEC_4001',
    message: 'Rate limit exceeded',
    userMessage: 'Too many requests. Please wait a moment and try again.',
    statusCode: 429,
    category: 'security',
    severity: 'medium',
    retryable: true,
    supportContact: false,
    retryAfter: 15 // minutes
  },

  SUSPICIOUS_ACTIVITY: {
    code: 'SEC_4002',
    message: 'Suspicious activity detected',
    userMessage: 'We detected unusual activity. For your security, please contact support.',
    statusCode: 403,
    category: 'security',
    severity: 'high',
    retryable: false,
    supportContact: true
  },

  IP_BLOCKED: {
    code: 'SEC_4003',
    message: 'IP address blocked',
    userMessage: 'Your IP address has been blocked due to security concerns. Please contact support.',
    statusCode: 403,
    category: 'security',
    severity: 'high',
    retryable: false,
    supportContact: true
  },

  DEVICE_NOT_TRUSTED: {
    code: 'SEC_4004',
    message: 'Device not trusted',
    userMessage: 'This device is not recognized. Please verify your identity or contact support.',
    statusCode: 403,
    category: 'security',
    severity: 'medium',
    retryable: true,
    supportContact: true
  },

  // System Errors (5000-5999)
  INTERNAL_SERVER_ERROR: {
    code: 'SYS_5001',
    message: 'Internal server error',
    userMessage: 'An unexpected error occurred. Please try again later or contact support if the problem persists.',
    statusCode: 500,
    category: 'system',
    severity: 'high',
    retryable: true,
    supportContact: true
  },

  DATABASE_ERROR: {
    code: 'SYS_5002',
    message: 'Database connection error',
    userMessage: 'We are experiencing technical difficulties. Please try again in a few minutes.',
    statusCode: 503,
    category: 'system',
    severity: 'high',
    retryable: true,
    supportContact: true
  },

  SERVICE_UNAVAILABLE: {
    code: 'SYS_5003',
    message: 'Service temporarily unavailable',
    userMessage: 'Our service is temporarily unavailable. Please try again later.',
    statusCode: 503,
    category: 'system',
    severity: 'medium',
    retryable: true,
    supportContact: false
  },

  // Permission Errors (6000-6999)
  INSUFFICIENT_PERMISSIONS: {
    code: 'PERM_6001',
    message: 'Insufficient permissions',
    userMessage: 'You do not have permission to perform this action. Please contact your administrator.',
    statusCode: 403,
    category: 'permission',
    severity: 'medium',
    retryable: false,
    supportContact: true
  },

  SUBSCRIPTION_LIMIT_EXCEEDED: {
    code: 'PERM_6002',
    message: 'Subscription limit exceeded',
    userMessage: 'You have reached the user limit for your subscription. Please upgrade your plan or contact support.',
    statusCode: 403,
    category: 'subscription',
    severity: 'medium',
    retryable: false,
    supportContact: true
  },

  FEATURE_NOT_AVAILABLE: {
    code: 'PERM_6003',
    message: 'Feature not available',
    userMessage: 'This feature is not available in your current subscription plan. Please upgrade to access this feature.',
    statusCode: 403,
    category: 'subscription',
    severity: 'low',
    retryable: false,
    supportContact: true
  }
};

/**
 * Create standardized error response
 */
export const createErrorResponse = (errorCode, additionalData = {}) => {
  const error = AUTH_ERROR_CODES[errorCode];
  if (!error) {
    return createErrorResponse('INTERNAL_SERVER_ERROR', { originalError: errorCode });
  }

  const response = {
    success: false,
    error: {
      code: error.code,
      message: error.message,
      userMessage: error.userMessage,
      category: error.category,
      severity: error.severity,
      retryable: error.retryable,
      supportContact: error.supportContact,
      timestamp: new Date().toISOString()
    },
    ...additionalData
  };

  // Add specific error details
  if (error.requirements) {
    response.error.requirements = error.requirements;
  }

  if (error.lockoutDuration) {
    response.error.lockoutDuration = error.lockoutDuration;
  }

  if (error.retryAfter) {
    response.error.retryAfter = error.retryAfter;
  }

  return {
    statusCode: error.statusCode,
    response
  };
};

/**
 * Create validation error response
 */
export const createValidationErrorResponse = (validationErrors, additionalData = {}) => {
  const response = {
    success: false,
    error: {
      code: AUTH_ERROR_CODES.VALIDATION_FAILED.code,
      message: AUTH_ERROR_CODES.VALIDATION_FAILED.message,
      userMessage: AUTH_ERROR_CODES.VALIDATION_FAILED.userMessage,
      category: AUTH_ERROR_CODES.VALIDATION_FAILED.category,
      severity: AUTH_ERROR_CODES.VALIDATION_FAILED.severity,
      retryable: AUTH_ERROR_CODES.VALIDATION_FAILED.retryable,
      supportContact: AUTH_ERROR_CODES.VALIDATION_FAILED.supportContact,
      timestamp: new Date().toISOString(),
      details: validationErrors
    },
    ...additionalData
  };

  return {
    statusCode: AUTH_ERROR_CODES.VALIDATION_FAILED.statusCode,
    response
  };
};

/**
 * Create security error response
 */
export const createSecurityErrorResponse = (errorCode, securityContext = {}) => {
  const errorResponse = createErrorResponse(errorCode, {
    security: {
      riskLevel: securityContext.riskLevel || 'medium',
      deviceFingerprint: securityContext.deviceFingerprint,
      ipAddress: securityContext.ipAddress,
      userAgent: securityContext.userAgent,
      location: securityContext.location,
      timestamp: new Date().toISOString()
    }
  });

  return errorResponse;
};

/**
 * Get error code by message
 */
export const getErrorCodeByMessage = message => {
  for (const [code, error] of Object.entries(AUTH_ERROR_CODES)) {
    if (error.message === message) {
      return code;
    }
  }
  return null;
};

/**
 * Check if error is retryable
 */
export const isRetryableError = errorCode => {
  const error = AUTH_ERROR_CODES[errorCode];
  return error ? error.retryable : false;
};

/**
 * Get error severity
 */
export const getErrorSeverity = errorCode => {
  const error = AUTH_ERROR_CODES[errorCode];
  return error ? error.severity : 'unknown';
};

export default AUTH_ERROR_CODES;
