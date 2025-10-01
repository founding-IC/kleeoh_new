// Enterprise Validation Utils - Healthcare-specific validation rules
import * as yup from 'yup';

// Custom validation methods
yup.addMethod(yup.string, 'phone', function (message = 'Invalid phone number') {
  return this.test('phone', message, function (value) {
    if (!value) return true; // Allow empty values

    // Remove all non-digits
    const digits = value.replace(/\D/g, '');

    // Check for valid US phone number patterns
    return digits.length === 10 || digits.length === 11;
  });
});

yup.addMethod(yup.string, 'uhid', function (message = 'Invalid UHID format') {
  return this.test('uhid', message, function (value) {
    if (!value) return true;

    // UHID should be alphanumeric, 6-20 characters
    return /^[A-Z0-9]{6,20}$/.test(value.toUpperCase());
  });
});

yup.addMethod(yup.string, 'ssn', function (message = 'Invalid SSN format') {
  return this.test('ssn', message, function (value) {
    if (!value) return true;

    // Remove all non-digits
    const digits = value.replace(/\D/g, '');

    // Check for valid SSN pattern (9 digits, not all same digit)
    if (digits.length !== 9) return false;
    if (/^(\d)\1{8}$/.test(digits)) return false; // Not all same digit
    if (digits === '123456789') return false; // Not test number

    return true;
  });
});

yup.addMethod(yup.string, 'medicalRecordNumber', function (message = 'Invalid medical record number') {
  return this.test('mrn', message, function (value) {
    if (!value) return true;

    // MRN should be alphanumeric, 4-15 characters
    return /^[A-Z0-9]{4,15}$/.test(value.toUpperCase());
  });
});

yup.addMethod(yup.string, 'bloodPressure', function (message = 'Invalid blood pressure format (e.g., 120/80)') {
  return this.test('bloodPressure', message, function (value) {
    if (!value) return true;

    // Format: systolic/diastolic (e.g., 120/80)
    const bpPattern = /^(\d{2,3})\/(\d{2,3})$/;
    const match = value.match(bpPattern);

    if (!match) return false;

    const systolic = parseInt(match[1]);
    const diastolic = parseInt(match[2]);

    // Reasonable ranges for blood pressure
    return systolic >= 60 && systolic <= 300 &&
           diastolic >= 30 && diastolic <= 200 &&
           systolic > diastolic;
  });
});

yup.addMethod(yup.number, 'height', function (message = 'Invalid height (20-300 cm)') {
  return this.test('height', message, function (value) {
    if (!value) return true;
    return value >= 20 && value <= 300; // cm
  });
});

yup.addMethod(yup.number, 'weight', function (message = 'Invalid weight (0.5-1000 kg)') {
  return this.test('weight', message, function (value) {
    if (!value) return true;
    return value >= 0.5 && value <= 1000; // kg
  });
});

yup.addMethod(yup.number, 'temperature', function (message = 'Invalid temperature (30-45°C)') {
  return this.test('temperature', message, function (value) {
    if (!value) return true;
    return value >= 30 && value <= 45; // Celsius
  });
});

yup.addMethod(yup.number, 'heartRate', function (message = 'Invalid heart rate (30-300 bpm)') {
  return this.test('heartRate', message, function (value) {
    if (!value) return true;
    return value >= 30 && value <= 300; // bpm
  });
});

yup.addMethod(yup.number, 'oxygenSaturation', function (message = 'Invalid oxygen saturation (70-100%)') {
  return this.test('oxygenSaturation', message, function (value) {
    if (!value) return true;
    return value >= 70 && value <= 100; // percentage
  });
});

// Patient validation schemas
export const patientValidationSchema = yup.object({
  // Basic Information
  title: yup.string().required('Title is required'),
  firstName: yup.string()
    .required('First name is required')
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name must not exceed 50 characters')
    .matches(/^[a-zA-Z\s'-]+$/, 'First name can only contain letters, spaces, hyphens, and apostrophes'),
  lastName: yup.string()
    .required('Last name is required')
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name must not exceed 50 characters')
    .matches(/^[a-zA-Z\s'-]+$/, 'Last name can only contain letters, spaces, hyphens, and apostrophes'),
  dateOfBirth: yup.date()
    .required('Date of birth is required')
    .max(new Date(), 'Date of birth cannot be in the future')
    .min(new Date('1900-01-01'), 'Date of birth cannot be before 1900'),
  gender: yup.string()
    .required('Gender is required')
    .oneOf(['Male', 'Female', 'Other'], 'Please select a valid gender'),

  // Contact Information
  phone: yup.string()
    .required('Phone number is required')
    .phone(),
  email: yup.string()
    .email('Invalid email format')
    .nullable(),

  // Medical Identifiers
  uhid: yup.string()
    .uhid()
    .nullable(),
  ssn: yup.string()
    .ssn()
    .nullable(),
  medicalRecordNumber: yup.string()
    .medicalRecordNumber()
    .nullable(),

  // Address
  address: yup.object({
    line1: yup.string().max(100, 'Address line 1 must not exceed 100 characters'),
    line2: yup.string().max(100, 'Address line 2 must not exceed 100 characters'),
    city: yup.string().max(50, 'City must not exceed 50 characters'),
    state: yup.string().max(50, 'State must not exceed 50 characters'),
    zipCode: yup.string()
      .matches(/^\d{5}(-\d{4})?$/, 'Invalid ZIP code format')
      .nullable(),
    country: yup.string().max(50, 'Country must not exceed 50 characters')
  }),

  // Insurance
  insurance: yup.object({
    provider: yup.string().max(100, 'Insurance provider must not exceed 100 characters'),
    policyNumber: yup.string().max(50, 'Policy number must not exceed 50 characters'),
    groupNumber: yup.string().max(50, 'Group number must not exceed 50 characters')
  }),

  // Emergency Contact
  emergencyContact: yup.object({
    name: yup.string().max(100, 'Emergency contact name must not exceed 100 characters'),
    relationship: yup.string().max(50, 'Relationship must not exceed 50 characters'),
    phone: yup.string().phone('Invalid emergency contact phone number')
  })
});

// Vitals validation schema
export const vitalsValidationSchema = yup.object({
  bloodPressure: yup.string().bloodPressure(),
  heartRate: yup.number().heartRate(),
  temperature: yup.number().temperature(),
  respiratoryRate: yup.number()
    .min(5, 'Respiratory rate must be at least 5')
    .max(60, 'Respiratory rate must not exceed 60'),
  oxygenSaturation: yup.number().oxygenSaturation(),
  height: yup.number().height(),
  weight: yup.number().weight(),
  bmi: yup.number()
    .min(10, 'BMI must be at least 10')
    .max(100, 'BMI must not exceed 100'),
  painScale: yup.number()
    .min(0, 'Pain scale must be between 0-10')
    .max(10, 'Pain scale must be between 0-10'),
  notes: yup.string().max(500, 'Notes must not exceed 500 characters'),
  measuredAt: yup.date().required('Measurement date is required'),
  measuredBy: yup.string().required('Measured by is required')
});

// Appointment validation schema
export const appointmentValidationSchema = yup.object({
  patientId: yup.string().required('Patient is required'),
  doctorId: yup.string().required('Doctor is required'),
  appointmentDate: yup.date()
    .required('Appointment date is required')
    .min(new Date(), 'Appointment date cannot be in the past'),
  appointmentTime: yup.string()
    .required('Appointment time is required')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format'),
  duration: yup.number()
    .min(15, 'Appointment duration must be at least 15 minutes')
    .max(480, 'Appointment duration must not exceed 8 hours'),
  appointmentType: yup.string()
    .required('Appointment type is required')
    .oneOf([
      'New Consultation',
      'Follow-up',
      'Emergency',
      'Procedure',
      'Check-up',
      'Vaccination',
      'Counseling'
    ], 'Please select a valid appointment type'),
  chiefComplaint: yup.string().max(500, 'Chief complaint must not exceed 500 characters'),
  notes: yup.string().max(1000, 'Notes must not exceed 1000 characters')
});

// Medication validation schema
export const medicationValidationSchema = yup.object({
  name: yup.string()
    .required('Medication name is required')
    .max(200, 'Medication name must not exceed 200 characters'),
  dosage: yup.string()
    .required('Dosage is required')
    .max(100, 'Dosage must not exceed 100 characters'),
  frequency: yup.string()
    .required('Frequency is required')
    .oneOf([
      'Once daily',
      'Twice daily',
      'Three times daily',
      'Four times daily',
      'Every 4 hours',
      'Every 6 hours',
      'Every 8 hours',
      'Every 12 hours',
      'As needed',
      'Other'
    ], 'Please select a valid frequency'),
  route: yup.string()
    .required('Route is required')
    .oneOf([
      'Oral',
      'IV',
      'IM',
      'SC',
      'Topical',
      'Inhalation',
      'Rectal',
      'Other'
    ], 'Please select a valid route'),
  startDate: yup.date().required('Start date is required'),
  endDate: yup.date()
    .min(yup.ref('startDate'), 'End date must be after start date')
    .nullable(),
  prescribedBy: yup.string().required('Prescribing doctor is required'),
  instructions: yup.string().max(1000, 'Instructions must not exceed 1000 characters'),
  indication: yup.string().max(200, 'Indication must not exceed 200 characters')
});

// Billing validation schema
export const billingValidationSchema = yup.object({
  patientId: yup.string().required('Patient is required'),
  serviceDate: yup.date()
    .required('Service date is required')
    .max(new Date(), 'Service date cannot be in the future'),
  services: yup.array()
    .of(
      yup.object({
        code: yup.string().required('Service code is required'),
        description: yup.string().required('Service description is required'),
        quantity: yup.number()
          .required('Quantity is required')
          .min(1, 'Quantity must be at least 1'),
        unitPrice: yup.number()
          .required('Unit price is required')
          .min(0, 'Unit price must be positive'),
        total: yup.number()
          .required('Total is required')
          .min(0, 'Total must be positive')
      })
    )
    .min(1, 'At least one service is required'),
  subtotal: yup.number()
    .required('Subtotal is required')
    .min(0, 'Subtotal must be positive'),
  tax: yup.number()
    .min(0, 'Tax must be positive')
    .nullable(),
  discount: yup.number()
    .min(0, 'Discount must be positive')
    .max(yup.ref('subtotal'), 'Discount cannot exceed subtotal')
    .nullable(),
  total: yup.number()
    .required('Total is required')
    .min(0, 'Total must be positive'),
  paymentMethod: yup.string()
    .oneOf(['Cash', 'Credit Card', 'Debit Card', 'Check', 'Insurance', 'Other'], 'Please select a valid payment method')
    .nullable(),
  notes: yup.string().max(500, 'Notes must not exceed 500 characters')
});

// User validation schema
export const userValidationSchema = yup.object({
  username: yup.string()
    .required('Username is required')
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Username must not exceed 50 characters')
    .matches(/^[a-zA-Z0-9_.-]+$/, 'Username can only contain letters, numbers, dots, hyphens, and underscores'),
  email: yup.string()
    .required('Email is required')
    .email('Invalid email format'),
  password: yup.string()
    .required('Password is required')
    .min(8, 'Password must be at least 8 characters')
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    ),
  confirmPassword: yup.string()
    .required('Please confirm your password')
    .oneOf([yup.ref('password')], 'Passwords must match'),
  firstName: yup.string()
    .required('First name is required')
    .max(50, 'First name must not exceed 50 characters'),
  lastName: yup.string()
    .required('Last name is required')
    .max(50, 'Last name must not exceed 50 characters'),
  role: yup.string()
    .required('Role is required')
    .oneOf([
      'super_admin',
      'admin',
      'doctor',
      'dentist',
      'pharmacist',
      'nurse',
      'receptionist',
      'billing_staff',
      'lab_technician',
      'radiologist'
    ], 'Please select a valid role'),
  phone: yup.string().phone(),
  licenseNumber: yup.string().max(50, 'License number must not exceed 50 characters')
});

// Validation helper functions
export const validateField = async (schema, fieldName, value) => {
  try {
    await schema.validateAt(fieldName, { [fieldName]: value });
    return { isValid: true, error: null };
  } catch (error) {
    return { isValid: false, error: error.message };
  }
};

export const validateForm = async (schema, data) => {
  try {
    await schema.validate(data, { abortEarly: false });
    return { isValid: true, errors: {} };
  } catch (error) {
    const errors = {};
    error.inner.forEach(err => {
      errors[err.path] = err.message;
    });
    return { isValid: false, errors };
  }
};

// Format validation errors for display
export const formatValidationErrors = (errors) => {
  const formattedErrors = {};

  Object.keys(errors).forEach(field => {
    const error = errors[field];
    if (typeof error === 'string') {
      formattedErrors[field] = error;
    } else if (Array.isArray(error)) {
      formattedErrors[field] = error[0]; // Take first error
    } else if (error && typeof error === 'object') {
      // Handle nested errors
      Object.keys(error).forEach(nestedField => {
        formattedErrors[`${field}.${nestedField}`] = error[nestedField];
      });
    }
  });

  return formattedErrors;
};

// Real-time validation for form fields
export const createFieldValidator = (schema) => {
  return (fieldName) => async (value) => {
    const result = await validateField(schema, fieldName, value);
    return result.error || undefined;
  };
};

export default {
  patientValidationSchema,
  vitalsValidationSchema,
  appointmentValidationSchema,
  medicationValidationSchema,
  billingValidationSchema,
  userValidationSchema,
  validateField,
  validateForm,
  formatValidationErrors,
  createFieldValidator
};