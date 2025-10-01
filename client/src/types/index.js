/**
 * Type constants for Kleeoh Enterprise Medical Platform
 */

// Auth status constants
export const AUTH_STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  FAILED: 'failed'
};

// User roles
export const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  DOCTOR: 'doctor',
  NURSE: 'nurse',
  RECEPTIONIST: 'receptionist',
  PHARMACIST: 'pharmacist',
  LAB_TECHNICIAN: 'lab_technician'
};

// Organization types
export const ORG_TYPES = {
  HOSPITAL: 'hospital',
  CLINIC: 'clinic',
  DENTAL_PRACTICE: 'dental_practice',
  PHARMACY: 'pharmacy'
};

// Subscription tiers
export const SUBSCRIPTION_TIERS = {
  STARTER: 'starter',
  PROFESSIONAL: 'professional',
  ENTERPRISE: 'enterprise',
  MULTI_LOCATION: 'multi_location'
};

// Theme modes
export const THEME_MODES = {
  LIGHT: 'light',
  DARK: 'dark'
};

// Notification types
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
};

// User titles
export const USER_TITLES = [
  'Dr.',
  'Mr.',
  'Mrs.',
  'Miss',
  'Prof.',
  'Ms.'
];

// Genders
export const GENDERS = [
  'Male',
  'Female',
  'Other'
];

// Organization types
export const ORGANIZATION_TYPES = [
  { value: 'hospital', label: 'Hospital' },
  { value: 'clinic', label: 'Clinic' },
  { value: 'dental_practice', label: 'Dental Practice' },
  { value: 'pharmacy', label: 'Pharmacy' },
  { value: 'multi_specialty', label: 'Multi-Specialty' }
];

// Subscription plans
export const SUBSCRIPTION_PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: 49,
    description: 'Basic features for small practices',
    features: ['Up to 500 patients', '2 users', 'Basic reporting'],
    limits: {
      patients: '500',
      users: '2'
    }
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 149,
    description: 'Advanced features for growing practices',
    features: ['Up to 2000 patients', '10 users', 'Advanced analytics', 'HMS & Dental modules'],
    limits: {
      patients: '2000',
      users: '10'
    }
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 299,
    description: 'Complete solution for large practices',
    features: ['Unlimited patients', 'Unlimited users', 'AI insights', 'All modules'],
    limits: {
      patients: 'Unlimited',
      users: 'Unlimited'
    }
  }
];

// Indian states
export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal'
];

// Validation rules
export const VALIDATION_RULES = {
  email: {
    required: 'Email is required',
    pattern: {
      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
      message: 'Invalid email address'
    }
  },
  password: {
    required: 'Password is required',
    minLength: {
      value: 8,
      message: 'Password must be at least 8 characters'
    }
  },
  phone: {
    required: 'Phone number is required',
    pattern: {
      value: /^[6-9]\d{9}$/,
      message: 'Invalid phone number'
    }
  },
  name: {
    required: 'Name is required',
    minLength: {
      value: 2,
      message: 'Name must be at least 2 characters'
    }
  }
};

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
    VERIFY: '/api/auth/verify',
    REGISTER: '/api/auth/register',
    FORGOT_PASSWORD: '/api/auth/forgot-password',
    RESET_PASSWORD: '/api/auth/reset-password'
  },
  ORGANIZATION: {
    BASE: '/api/organization',
    SETTINGS: '/api/organization/settings',
    USERS: '/api/organization/users',
    SUBSCRIPTION: '/api/organization/subscription'
  },
  PATIENTS: {
    BASE: '/api/patients',
    SEARCH: '/api/patients/search',
    QR_CODE: '/api/patients/qr-code'
  },
  APPOINTMENTS: {
    BASE: '/api/appointments',
    SCHEDULE: '/api/appointments/schedule',
    CANCEL: '/api/appointments/cancel'
  }
};
