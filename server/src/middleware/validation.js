import { body, param, query, header, validationResult } from 'express-validator';
import { AUTH_ERROR_CODES } from '../utils/errorCodes.js';

/**
 * Enterprise-grade validation middleware for authentication
 */

// Registration validation
export const registrationValidation = [
  // Username validation
  body('username')
    .notEmpty()
    .withMessage('Username is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Username must be between 3 and 100 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores')
    .custom(async value => {
      // Additional async validation can be added here
      return true;
    }),

  // Email validation
  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail()
    .isLength({ max: 255 })
    .withMessage('Email address is too long'),

  // Password validation
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character')
    .isLength({ max: 128 })
    .withMessage('Password is too long'),

  // Name validation
  body('first_name')
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('First name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('First name can only contain letters, spaces, hyphens, and apostrophes'),

  body('last_name')
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Last name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Last name can only contain letters, spaces, hyphens, and apostrophes'),

  // Phone validation
  body('mobile_primary')
    .notEmpty()
    .withMessage('Primary mobile number is required')
    .matches(/^[+]?[1-9][\d\s\-()]+$/)
    .withMessage('Please enter a valid phone number')
    .isLength({ min: 10, max: 20 })
    .withMessage('Phone number must be between 10 and 20 characters'),

  // Organization validation
  body('org_code')
    .notEmpty()
    .withMessage('Organization code is required')
    .isLength({ min: 3, max: 20 })
    .withMessage('Organization code must be between 3 and 20 characters')
    .matches(/^[A-Z0-9_]+$/)
    .withMessage('Organization code can only contain uppercase letters, numbers, and underscores'),

  // Role validation
  body('role')
    .optional()
    .isIn(['user', 'admin', 'doctor', 'nurse', 'receptionist', 'billing_staff', 'lab_technician'])
    .withMessage('Invalid role specified'),

  // Security headers validation
  header('user-agent')
    .notEmpty()
    .withMessage('User-Agent header is required')
    .isLength({ min: 10 })
    .withMessage('Invalid User-Agent header'),

  header('x-request-id')
    .optional()
    .isUUID()
    .withMessage('Invalid request ID format')
];

// Login validation
export const loginValidation = [
  body('username')
    .notEmpty()
    .withMessage('Username or email is required')
    .isLength({ min: 3, max: 255 })
    .withMessage('Username or email must be between 3 and 255 characters'),

  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 1, max: 128 })
    .withMessage('Password is required'),

  body('remember_me')
    .optional()
    .isBoolean()
    .withMessage('Remember me must be a boolean value'),

  // Security headers validation
  header('user-agent')
    .notEmpty()
    .withMessage('User-Agent header is required')
    .isLength({ min: 10 })
    .withMessage('Invalid User-Agent header'),

  header('x-request-id')
    .optional()
    .isUUID()
    .withMessage('Invalid request ID format')
];

// Password change validation
export const changePasswordValidation = [
  body('current_password')
    .notEmpty()
    .withMessage('Current password is required'),

  body('new_password')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('New password must contain at least one lowercase letter, one uppercase letter, one number, and one special character')
    .isLength({ max: 128 })
    .withMessage('New password is too long'),

  body('confirm_password')
    .notEmpty()
    .withMessage('Password confirmation is required')
    .custom((value, { req }) => {
      if (value !== req.body.new_password) {
        throw new Error('Password confirmation does not match');
      }
      return true;
    }),

  body('current_password')
    .custom((value, { req }) => {
      if (value === req.body.new_password) {
        throw new Error('New password must be different from current password');
      }
      return true;
    })
];

// Token refresh validation
export const refreshTokenValidation = [
  body('refresh_token')
    .notEmpty()
    .withMessage('Refresh token is required')
    .isJWT()
    .withMessage('Invalid refresh token format')
];

// Profile update validation
export const profileUpdateValidation = [
  body('first_name')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('First name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('First name can only contain letters, spaces, hyphens, and apostrophes'),

  body('last_name')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Last name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Last name can only contain letters, spaces, hyphens, and apostrophes'),

  body('mobile_primary')
    .optional()
    .matches(/^[+]?[1-9][\d\s\-()]+$/)
    .withMessage('Please enter a valid phone number')
    .isLength({ min: 10, max: 20 })
    .withMessage('Phone number must be between 10 and 20 characters'),

  body('mobile_secondary')
    .optional()
    .matches(/^[+]?[1-9][\d\s\-()]+$/)
    .withMessage('Please enter a valid secondary phone number')
    .isLength({ min: 10, max: 20 })
    .withMessage('Secondary phone number must be between 10 and 20 characters'),

  body('emergency_contact_name')
    .optional()
    .isLength({ min: 2, max: 200 })
    .withMessage('Emergency contact name must be between 2 and 200 characters'),

  body('emergency_contact_phone')
    .optional()
    .matches(/^[+]?[1-9][\d\s\-()]+$/)
    .withMessage('Please enter a valid emergency contact phone number')
    .isLength({ min: 10, max: 20 })
    .withMessage('Emergency contact phone number must be between 10 and 20 characters')
];

// Organization validation
export const organizationValidation = [
  body('org_name')
    .notEmpty()
    .withMessage('Organization name is required')
    .isLength({ min: 2, max: 200 })
    .withMessage('Organization name must be between 2 and 200 characters'),

  body('org_type')
    .notEmpty()
    .withMessage('Organization type is required')
    .isIn(['hospital', 'clinic', 'pharmacy', 'dental', 'multi_specialty'])
    .withMessage('Invalid organization type'),

  body('subscription_tier')
    .notEmpty()
    .withMessage('Subscription tier is required')
    .isIn(['starter', 'professional', 'enterprise', 'multi_location'])
    .withMessage('Invalid subscription tier'),

  body('phone')
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[+]?[1-9][\d\s\-()]+$/)
    .withMessage('Please enter a valid phone number')
    .isLength({ min: 10, max: 20 })
    .withMessage('Phone number must be between 10 and 20 characters'),

  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),

  body('address_line1')
    .notEmpty()
    .withMessage('Address is required')
    .isLength({ min: 5, max: 500 })
    .withMessage('Address must be between 5 and 500 characters'),

  body('city')
    .notEmpty()
    .withMessage('City is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('City must be between 2 and 100 characters'),

  body('state')
    .notEmpty()
    .withMessage('State is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('State must be between 2 and 100 characters'),

  body('country')
    .notEmpty()
    .withMessage('Country is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Country must be between 2 and 100 characters'),

  body('pincode')
    .notEmpty()
    .withMessage('Pincode is required')
    .matches(/^[0-9]{6}$/)
    .withMessage('Pincode must be exactly 6 digits')
];

// Query parameter validation
export const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('sort')
    .optional()
    .isIn(['created_at', 'updated_at', 'name', 'email'])
    .withMessage('Invalid sort field'),

  query('order')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Order must be asc or desc')
];

// ID parameter validation
export const idValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID must be a positive integer')
];

// UUID parameter validation
export const uuidValidation = [
  param('id')
    .isUUID()
    .withMessage('ID must be a valid UUID')
];

/**
 * Custom validation error formatter
 */
export const formatValidationErrors = errors => {
  return errors.array().map(error => ({
    field: error.path || error.param,
    message: error.msg,
    value: error.value,
    location: error.location,
    type: error.type
  }));
};

/**
 * Validation error handler middleware
 */
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = formatValidationErrors(errors);

    return res.status(400).json({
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
        details: formattedErrors
      },
      timing_ms: Date.now() - (req.startTime || Date.now()),
      request_id: req.headers['x-request-id']
    });
  }
  next();
};

export default {
  registrationValidation,
  loginValidation,
  changePasswordValidation,
  refreshTokenValidation,
  profileUpdateValidation,
  organizationValidation,
  paginationValidation,
  idValidation,
  uuidValidation,
  formatValidationErrors,
  handleValidationErrors
};
