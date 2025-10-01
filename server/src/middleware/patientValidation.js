/**
 * Patient Validation Middleware
 * Comprehensive validation for patient management operations
 */

import { body, param, query } from 'express-validator';

/**
 * Validation for patient creation
 */
export const createPatientValidation = [
  // Basic Information
  body('title')
    .notEmpty()
    .withMessage('Title is required')
    .isIn(['Mr.', 'Mrs.', 'Miss', 'Dr.', 'Master', 'Baby'])
    .withMessage('Invalid title'),

  body('first_name')
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('First name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('First name can only contain letters, spaces, hyphens, and apostrophes'),

  body('middle_name')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Middle name cannot exceed 100 characters')
    .matches(/^[a-zA-Z\s'-]*$/)
    .withMessage('Middle name can only contain letters, spaces, hyphens, and apostrophes'),

  body('last_name')
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Last name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Last name can only contain letters, spaces, hyphens, and apostrophes'),

  // Demographics
  body('date_of_birth')
    .notEmpty()
    .withMessage('Date of birth is required')
    .isDate()
    .withMessage('Invalid date of birth')
    .custom((value) => {
      const dob = new Date(value);
      const today = new Date();
      const age = today.getFullYear() - dob.getFullYear();

      if (age > 150 || dob > today) {
        throw new Error('Invalid date of birth');
      }
      return true;
    }),

  body('gender')
    .notEmpty()
    .withMessage('Gender is required')
    .isIn(['Male', 'Female', 'Other'])
    .withMessage('Gender must be Male, Female, or Other'),

  body('blood_group')
    .optional()
    .isIn(['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'Unknown'])
    .withMessage('Invalid blood group'),

  // Physical Measurements
  body('height_cm')
    .optional()
    .isFloat({ min: 30, max: 300 })
    .withMessage('Height must be between 30 and 300 cm'),

  body('weight_kg')
    .optional()
    .isFloat({ min: 0.5, max: 500 })
    .withMessage('Weight must be between 0.5 and 500 kg'),

  // Contact Information
  body('mobile_primary')
    .notEmpty()
    .withMessage('Primary mobile number is required')
    .matches(/^[+]?[1-9][\d\s\-()]+$/)
    .withMessage('Please enter a valid phone number')
    .isLength({ min: 10, max: 20 })
    .withMessage('Phone number must be between 10 and 20 characters'),

  body('mobile_secondary')
    .optional()
    .matches(/^[+]?[1-9][\d\s\-()]*$/)
    .withMessage('Please enter a valid secondary phone number')
    .isLength({ max: 20 })
    .withMessage('Secondary phone number cannot exceed 20 characters'),

  body('email')
    .optional()
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),

  // Personal Information
  body('marital_status')
    .optional()
    .isIn(['Single', 'Married', 'Divorced', 'Widowed', 'Separated'])
    .withMessage('Invalid marital status'),

  body('occupation')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Occupation cannot exceed 100 characters'),

  // Address Information
  body('address_current')
    .optional()
    .isObject()
    .withMessage('Address must be an object'),

  body('address_current.line1')
    .if(body('address_current').exists())
    .notEmpty()
    .withMessage('Address line 1 is required')
    .isLength({ min: 5, max: 500 })
    .withMessage('Address line 1 must be between 5 and 500 characters'),

  body('address_current.city')
    .if(body('address_current').exists())
    .notEmpty()
    .withMessage('City is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('City must be between 2 and 100 characters'),

  body('address_current.state')
    .if(body('address_current').exists())
    .notEmpty()
    .withMessage('State is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('State must be between 2 and 100 characters'),

  body('address_current.pincode')
    .if(body('address_current').exists())
    .notEmpty()
    .withMessage('Pincode is required')
    .matches(/^[0-9]{6}$/)
    .withMessage('Pincode must be exactly 6 digits'),

  // Emergency Contacts
  body('emergency_contacts')
    .optional()
    .isArray()
    .withMessage('Emergency contacts must be an array'),

  body('emergency_contacts.*.name')
    .if(body('emergency_contacts').exists())
    .notEmpty()
    .withMessage('Emergency contact name is required')
    .isLength({ min: 2, max: 200 })
    .withMessage('Emergency contact name must be between 2 and 200 characters'),

  body('emergency_contacts.*.relationship')
    .if(body('emergency_contacts').exists())
    .notEmpty()
    .withMessage('Emergency contact relationship is required'),

  body('emergency_contacts.*.phone')
    .if(body('emergency_contacts').exists())
    .notEmpty()
    .withMessage('Emergency contact phone is required')
    .matches(/^[+]?[1-9][\d\s\-()]+$/)
    .withMessage('Emergency contact phone must be valid'),

  // Medical Information
  body('known_allergies')
    .optional()
    .isArray()
    .withMessage('Known allergies must be an array'),

  body('chronic_conditions')
    .optional()
    .isArray()
    .withMessage('Chronic conditions must be an array'),

  body('current_medications')
    .optional()
    .isArray()
    .withMessage('Current medications must be an array'),

  body('insurance_details')
    .optional()
    .isArray()
    .withMessage('Insurance details must be an array'),

  // Identification
  body('identification_type')
    .optional()
    .isIn(['Aadhaar', 'PAN', 'Passport', 'Voter ID', 'Driving License', 'Birth Certificate'])
    .withMessage('Invalid identification type'),

  body('identification_number')
    .if(body('identification_type').exists())
    .notEmpty()
    .withMessage('Identification number is required when type is provided')
    .isLength({ min: 5, max: 50 })
    .withMessage('Identification number must be between 5 and 50 characters'),

  // Patient Type
  body('patient_type')
    .optional()
    .isIn(['NEW', 'OLD', 'REFERRED', 'TRANSFERRED'])
    .withMessage('Invalid patient type'),

  body('registration_source')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Registration source cannot exceed 100 characters')
];

/**
 * Validation for patient update
 */
export const updatePatientValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Patient ID must be a positive integer'),

  // Use same validations as create but make required fields optional
  body('title')
    .optional()
    .isIn(['Mr.', 'Mrs.', 'Miss', 'Dr.', 'Master', 'Baby'])
    .withMessage('Invalid title'),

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

  body('date_of_birth')
    .optional()
    .isDate()
    .withMessage('Invalid date of birth')
    .custom((value) => {
      if (value) {
        const dob = new Date(value);
        const today = new Date();
        const age = today.getFullYear() - dob.getFullYear();

        if (age > 150 || dob > today) {
          throw new Error('Invalid date of birth');
        }
      }
      return true;
    }),

  body('gender')
    .optional()
    .isIn(['Male', 'Female', 'Other'])
    .withMessage('Gender must be Male, Female, or Other'),

  body('mobile_primary')
    .optional()
    .matches(/^[+]?[1-9][\d\s\-()]+$/)
    .withMessage('Please enter a valid phone number')
    .isLength({ min: 10, max: 20 })
    .withMessage('Phone number must be between 10 and 20 characters'),

  body('email')
    .optional()
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),

  body('status')
    .optional()
    .isIn(['Active', 'Inactive', 'Deceased', 'Transferred', 'Blocked'])
    .withMessage('Invalid status')
];

/**
 * Validation for patient ID parameter
 */
export const patientIdValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Patient ID must be a positive integer')
];

/**
 * Validation for patient search
 */
export const searchPatientsValidation = [
  query('q')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Search term must be between 2 and 100 characters'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('gender')
    .optional()
    .isIn(['Male', 'Female', 'Other'])
    .withMessage('Invalid gender filter'),

  query('blood_group')
    .optional()
    .isIn(['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'Unknown'])
    .withMessage('Invalid blood group filter'),

  query('age_min')
    .optional()
    .isInt({ min: 0, max: 150 })
    .withMessage('Minimum age must be between 0 and 150'),

  query('age_max')
    .optional()
    .isInt({ min: 0, max: 150 })
    .withMessage('Maximum age must be between 0 and 150'),

  query('status')
    .optional()
    .isIn(['Active', 'Inactive', 'Deceased', 'Transferred', 'Blocked'])
    .withMessage('Invalid status filter'),

  query('sort_by')
    .optional()
    .isIn(['created_at', 'first_name', 'last_name', 'age_years', 'last_visit_date'])
    .withMessage('Invalid sort field'),

  query('sort_order')
    .optional()
    .isIn(['ASC', 'DESC'])
    .withMessage('Sort order must be ASC or DESC')
];

/**
 * Validation for patient statistics
 */
export const patientStatsValidation = [
  query('timeframe')
    .optional()
    .isIn(['7d', '30d', '90d', '1y'])
    .withMessage('Invalid timeframe. Must be 7d, 30d, 90d, or 1y')
];

export default {
  createPatientValidation,
  updatePatientValidation,
  patientIdValidation,
  searchPatientsValidation,
  patientStatsValidation
};