/**
 * COMPREHENSIVE VALIDATION UTILITIES
 * Real-world validation rules for Indian medical context
 */

// Indian mobile number validation
export const validateMobileNumber = (mobile) => {
  const mobileRegex = /^[6-9]\d{9}$/;
  if (!mobile) return { valid: false, message: 'Mobile number is required' };
  if (!mobileRegex.test(mobile)) {
    return { valid: false, message: 'Invalid mobile number. Must be 10 digits starting with 6-9' };
  }
  return { valid: true };
};

// Aadhar number validation
export const validateAadhar = (aadhar) => {
  if (!aadhar) return { valid: true }; // Optional field

  // Remove spaces and hyphens
  const cleanAadhar = aadhar.replace(/[\s-]/g, '');

  if (cleanAadhar.length !== 12) {
    return { valid: false, message: 'Aadhar must be exactly 12 digits' };
  }

  if (!/^\d{12}$/.test(cleanAadhar)) {
    return { valid: false, message: 'Aadhar must contain only numbers' };
  }

  // Verhoeff algorithm check (optional but recommended)
  return { valid: true };
};

// PAN card validation
export const validatePAN = (pan) => {
  if (!pan) return { valid: true }; // Optional field

  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  if (!panRegex.test(pan.toUpperCase())) {
    return { valid: false, message: 'Invalid PAN format. Format: ABCDE1234F' };
  }

  return { valid: true };
};

// Email validation
export const validateEmail = (email) => {
  if (!email) return { valid: true }; // Optional field

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, message: 'Invalid email format' };
  }

  // Common typos
  const commonDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'];
  const domain = email.split('@')[1]?.toLowerCase();
  const typoSuggestion = {
    'gmial.com': 'gmail.com',
    'gmai.com': 'gmail.com',
    'yahooo.com': 'yahoo.com',
    'hotmial.com': 'hotmail.com'
  };

  if (typoSuggestion[domain]) {
    return {
      valid: false,
      message: `Did you mean ${email.split('@')[0]}@${typoSuggestion[domain]}?`,
      suggestion: `${email.split('@')[0]}@${typoSuggestion[domain]}`
    };
  }

  return { valid: true };
};

// Indian pincode validation
export const validatePincode = (pincode) => {
  if (!pincode) return { valid: true }; // Optional field

  const pincodeRegex = /^[1-9][0-9]{5}$/;
  if (!pincodeRegex.test(pincode)) {
    return { valid: false, message: 'Invalid pincode. Must be 6 digits.' };
  }

  return { valid: true };
};

// Name validation (allows Indian names with special characters)
export const validateName = (name, fieldName = 'Name') => {
  if (!name) return { valid: false, message: `${fieldName} is required` };

  // Allow letters, spaces, hyphens, apostrophes, dots
  const nameRegex = /^[a-zA-Z\s.\-']+$/;
  if (!nameRegex.test(name)) {
    return { valid: false, message: `${fieldName} can only contain letters, spaces, hyphens, apostrophes, and dots` };
  }

  if (name.length < 2) {
    return { valid: false, message: `${fieldName} must be at least 2 characters` };
  }

  if (name.length > 100) {
    return { valid: false, message: `${fieldName} must not exceed 100 characters` };
  }

  return { valid: true };
};

// Age validation
export const validateAge = (dateOfBirth) => {
  if (!dateOfBirth) return { valid: false, message: 'Date of birth is required' };

  const dob = new Date(dateOfBirth);
  const today = new Date();

  if (dob > today) {
    return { valid: false, message: 'Date of birth cannot be in the future' };
  }

  const age = calculateAge(dateOfBirth);

  if (age > 150) {
    return { valid: false, message: 'Invalid date of birth. Age cannot exceed 150 years.' };
  }

  return { valid: true, age };
};

// Calculate age from date of birth
export const calculateAge = (dateOfBirth) => {
  const dob = new Date(dateOfBirth);
  const today = new Date();

  let years = today.getFullYear() - dob.getFullYear();
  let months = today.getMonth() - dob.getMonth();
  let days = today.getDate() - dob.getDate();

  if (months < 0 || (months === 0 && days < 0)) {
    years--;
    months += 12;
  }

  if (days < 0) {
    months--;
    const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += lastMonth.getDate();
  }

  return { years, months, days };
};

// Format age for display
export const formatAge = (dateOfBirth) => {
  const age = calculateAge(dateOfBirth);

  if (age.years === 0 && age.months === 0) {
    return `${age.days} ${age.days === 1 ? 'day' : 'days'}`;
  } else if (age.years === 0) {
    return `${age.months} ${age.months === 1 ? 'month' : 'months'} ${age.days} ${age.days === 1 ? 'day' : 'days'}`;
  } else if (age.years < 5) {
    return `${age.years} ${age.years === 1 ? 'year' : 'years'} ${age.months} ${age.months === 1 ? 'month' : 'months'}`;
  } else {
    return `${age.years} ${age.years === 1 ? 'year' : 'years'}`;
  }
};

// Check if patient is minor (under 18)
export const isMinor = (dateOfBirth) => {
  const age = calculateAge(dateOfBirth);
  return age.years < 18;
};

// Check if patient is senior citizen (above 60)
export const isSeniorCitizen = (dateOfBirth) => {
  const age = calculateAge(dateOfBirth);
  return age.years >= 60;
};

// Check if infant (under 1 year)
export const isInfant = (dateOfBirth) => {
  const age = calculateAge(dateOfBirth);
  return age.years === 0;
};

// Validate emergency contact relationship
export const validateRelationship = (relationship) => {
  if (!relationship) return { valid: false, message: 'Relationship is required for emergency contact' };

  if (relationship.toLowerCase() === 'self') {
    return { valid: false, message: 'Emergency contact cannot be "Self". Please provide a different person.' };
  }

  const validRelationships = [
    'father', 'mother', 'son', 'daughter', 'spouse', 'husband', 'wife',
    'brother', 'sister', 'grandfather', 'grandmother', 'uncle', 'aunt',
    'nephew', 'niece', 'cousin', 'friend', 'guardian', 'other'
  ];

  if (!validRelationships.includes(relationship.toLowerCase())) {
    return {
      valid: false,
      message: 'Please select a valid relationship or choose "Other"',
      suggestions: validRelationships
    };
  }

  return { valid: true };
};

// Validate dosage format
export const validateDosage = (dosage) => {
  if (!dosage) return { valid: false, message: 'Dosage is required' };

  // Common dosage patterns: 1-0-1, 1-1-1, 0-0-1, etc.
  const dosageRegex = /^(\d+)-(\d+)-(\d+)$/;
  if (dosageRegex.test(dosage)) {
    return { valid: true };
  }

  // Alternative patterns: "2 tablets twice daily", "5ml thrice daily"
  const textDosageRegex = /^\d+(\.\d+)?\s*(tablet|capsule|ml|mg|drop|teaspoon|tablespoon)/i;
  if (textDosageRegex.test(dosage)) {
    return { valid: true };
  }

  return {
    valid: false,
    message: 'Invalid dosage format. Use format like "1-0-1" or "2 tablets twice daily"'
  };
};

// Validate medicine duration
export const validateDuration = (duration, unit = 'days') => {
  if (!duration) return { valid: false, message: 'Duration is required' };

  const durationNum = parseInt(duration);

  if (isNaN(durationNum) || durationNum <= 0) {
    return { valid: false, message: 'Duration must be a positive number' };
  }

  if (unit === 'days' && durationNum > 365) {
    return {
      valid: false,
      message: 'Duration cannot exceed 365 days. Consider using months or years.'
    };
  }

  if (unit === 'months' && durationNum > 12) {
    return {
      valid: false,
      message: 'Duration cannot exceed 12 months. Consider using years.'
    };
  }

  return { valid: true };
};

// Validate blood pressure
export const validateBloodPressure = (systolic, diastolic) => {
  if (!systolic || !diastolic) {
    return { valid: false, message: 'Both systolic and diastolic values are required' };
  }

  const sys = parseInt(systolic);
  const dia = parseInt(diastolic);

  if (isNaN(sys) || isNaN(dia)) {
    return { valid: false, message: 'Blood pressure must be numeric values' };
  }

  if (sys < 70 || sys > 250) {
    return { valid: false, message: 'Systolic BP should be between 70-250 mmHg' };
  }

  if (dia < 40 || dia > 150) {
    return { valid: false, message: 'Diastolic BP should be between 40-150 mmHg' };
  }

  if (sys <= dia) {
    return { valid: false, message: 'Systolic BP must be greater than diastolic BP' };
  }

  // Provide health status
  let status = 'Normal';
  if (sys >= 140 || dia >= 90) status = 'High (Hypertension)';
  else if (sys < 90 || dia < 60) status = 'Low (Hypotension)';
  else if (sys >= 120 || dia >= 80) status = 'Elevated (Pre-hypertension)';

  return { valid: true, status };
};

// Validate temperature
export const validateTemperature = (temp, unit = 'celsius') => {
  if (!temp) return { valid: false, message: 'Temperature is required' };

  const temperature = parseFloat(temp);

  if (isNaN(temperature)) {
    return { valid: false, message: 'Temperature must be a numeric value' };
  }

  if (unit === 'celsius') {
    if (temperature < 35 || temperature > 43) {
      return {
        valid: false,
        message: 'Temperature seems unusual (35-43°C). Please verify.',
        warning: true
      };
    }

    let status = 'Normal';
    if (temperature >= 38) status = 'Fever';
    else if (temperature >= 37.5) status = 'Mild Fever';
    else if (temperature < 36) status = 'Hypothermia';

    return { valid: true, status };
  }

  // Fahrenheit validation
  if (unit === 'fahrenheit') {
    if (temperature < 95 || temperature > 109) {
      return {
        valid: false,
        message: 'Temperature seems unusual (95-109°F). Please verify.',
        warning: true
      };
    }
  }

  return { valid: true };
};

// Validate weight
export const validateWeight = (weight, ageYears) => {
  if (!weight) return { valid: false, message: 'Weight is required' };

  const weightNum = parseFloat(weight);

  if (isNaN(weightNum) || weightNum <= 0) {
    return { valid: false, message: 'Weight must be a positive number' };
  }

  // Age-appropriate weight validation
  if (ageYears === 0 && (weightNum < 1 || weightNum > 10)) {
    return {
      valid: false,
      message: 'Weight seems unusual for infant (1-10 kg). Please verify.',
      warning: true
    };
  }

  if (ageYears < 18 && (weightNum < 5 || weightNum > 150)) {
    return {
      valid: false,
      message: 'Weight seems unusual for child (5-150 kg). Please verify.',
      warning: true
    };
  }

  if (ageYears >= 18 && (weightNum < 30 || weightNum > 300)) {
    return {
      valid: false,
      message: 'Weight seems unusual for adult (30-300 kg). Please verify.',
      warning: true
    };
  }

  return { valid: true };
};

// Calculate BMI
export const calculateBMI = (weight, height) => {
  if (!weight || !height) return null;

  const weightKg = parseFloat(weight);
  const heightM = parseFloat(height) / 100; // Convert cm to m

  if (heightM <= 0) return null;

  const bmi = weightKg / (heightM * heightM);

  let category = 'Normal';
  if (bmi < 18.5) category = 'Underweight';
  else if (bmi >= 18.5 && bmi < 25) category = 'Normal';
  else if (bmi >= 25 && bmi < 30) category = 'Overweight';
  else if (bmi >= 30) category = 'Obese';

  return {
    bmi: bmi.toFixed(2),
    category
  };
};

// Validate medicine schedule
export const validateMedicineSchedule = (schedule) => {
  const validSchedules = [
    '1-0-0', '0-1-0', '0-0-1',
    '1-1-0', '1-0-1', '0-1-1',
    '1-1-1', '1-1-1-1',
    '2-0-0', '0-2-0', '0-0-2',
    '2-2-0', '2-0-2', '0-2-2',
    '2-2-2'
  ];

  if (validSchedules.includes(schedule)) {
    return { valid: true };
  }

  return {
    valid: false,
    message: 'Invalid schedule format',
    suggestions: validSchedules
  };
};

// Check for duplicate patient
export const checkDuplicatePatient = async (mobile, email, aadhar) => {
  try {
    const response = await fetch(
      `http://localhost:4001/api/patients/check-duplicate`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, email, aadhar })
      }
    );

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Duplicate check failed:', error);
    return { duplicate: false };
  }
};

// Sanitize input (prevent XSS)
export const sanitizeInput = (input) => {
  if (!input) return input;

  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

// Format Indian currency
export const formatCurrency = (amount) => {
  const num = parseFloat(amount);
  if (isNaN(num)) return '₹0';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  }).format(num);
};

// Format date for Indian context
export const formatDate = (date, format = 'DD/MM/YYYY') => {
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();

  if (format === 'DD/MM/YYYY') return `${day}/${month}/${year}`;
  if (format === 'MM/DD/YYYY') return `${month}/${day}/${year}`;
  if (format === 'YYYY-MM-DD') return `${year}-${month}-${day}`;

  return d.toLocaleDateString('en-IN');
};

export default {
  validateMobileNumber,
  validateAadhar,
  validatePAN,
  validateEmail,
  validatePincode,
  validateName,
  validateAge,
  calculateAge,
  formatAge,
  isMinor,
  isSeniorCitizen,
  isInfant,
  validateRelationship,
  validateDosage,
  validateDuration,
  validateBloodPressure,
  validateTemperature,
  validateWeight,
  calculateBMI,
  validateMedicineSchedule,
  checkDuplicatePatient,
  sanitizeInput,
  formatCurrency,
  formatDate
};
