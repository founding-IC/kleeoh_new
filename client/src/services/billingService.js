/**
 * Billing Service for Kleeoh Enterprise Medical Platform
 * Handles all billing-related API calls including IPD billing, OPD health checkup billing, and payment processing
 */

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4001/api';
const BILLING_ENDPOINTS = {
  // IPD Billing
  IPD_PATIENTS: '/billing/ipd/patients',
  IPD_SERVICES: '/billing/ipd/services',
  IPD_BILLS: '/billing/ipd/bills',

  // OPD Health Checkup Billing
  OPD_PATIENTS: '/billing/opd/patients',
  OPD_PACKAGES: '/billing/opd/packages',
  OPD_HEALTH_CHECKUP: '/billing/opd/health-checkup',

  // Common Billing
  BILLS: '/billing/bills',
  CORPORATES: '/billing/corporates',
  PAYMENTS: '/billing/payments'
};

/**
 * Base API call function with error handling
 */
const apiCall = async (endpoint, options = {}) => {
  try {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };

    // Add authentication token if available
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    console.log(`🔌 API Call: ${config.method || 'GET'} ${url}`);

    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }

    console.log(`✅ API Success: ${url}`, data);
    return data;
  } catch (error) {
    console.error(`❌ API Error: ${endpoint}`, error);
    throw error;
  }
};

// ===== IPD BILLING SERVICES =====

/**
 * Get IPD patients for billing
 */
export const getIPDPatients = async () => {
  try {
    const response = await apiCall(BILLING_ENDPOINTS.IPD_PATIENTS);
    return response.data;
  } catch (error) {
    console.error('Error fetching IPD patients:', error);
    throw error;
  }
};

/**
 * Get IPD services by category
 * @param {string} category - Service category (room, doctor, procedure, medicine, lab, misc)
 */
export const getIPDServices = async (category) => {
  try {
    if (!category) {
      throw new Error('Service category is required');
    }

    const response = await apiCall(`${BILLING_ENDPOINTS.IPD_SERVICES}/${category}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching IPD services for category ${category}:`, error);
    throw error;
  }
};

/**
 * Create IPD bill
 * @param {Object} billData - Complete bill data including patient info, services, and charges
 */
export const createIPDBill = async (billData) => {
  try {
    if (!billData.patientInfo) {
      throw new Error('Patient information is required');
    }

    const response = await apiCall(BILLING_ENDPOINTS.IPD_BILLS, {
      method: 'POST',
      body: JSON.stringify(billData)
    });

    return response.data;
  } catch (error) {
    console.error('Error creating IPD bill:', error);
    throw error;
  }
};

// ===== OPD HEALTH CHECKUP BILLING SERVICES =====

/**
 * Get OPD patients for health checkup billing
 */
export const getOPDPatients = async () => {
  try {
    const response = await apiCall(BILLING_ENDPOINTS.OPD_PATIENTS);
    return response.data;
  } catch (error) {
    console.error('Error fetching OPD patients:', error);
    throw error;
  }
};

/**
 * Get health checkup packages
 */
export const getHealthCheckupPackages = async () => {
  try {
    const response = await apiCall(BILLING_ENDPOINTS.OPD_PACKAGES);
    return response.data;
  } catch (error) {
    console.error('Error fetching health checkup packages:', error);
    throw error;
  }
};

/**
 * Create OPD health checkup bill
 * @param {Object} billData - Complete health checkup bill data
 */
export const createOPDHealthCheckupBill = async (billData) => {
  try {
    if (!billData.patientInfo) {
      throw new Error('Patient information is required');
    }

    if (!billData.selectedPackages || billData.selectedPackages.length === 0) {
      throw new Error('At least one health checkup package is required');
    }

    const response = await apiCall(BILLING_ENDPOINTS.OPD_HEALTH_CHECKUP, {
      method: 'POST',
      body: JSON.stringify(billData)
    });

    return response.data;
  } catch (error) {
    console.error('Error creating OPD health checkup bill:', error);
    throw error;
  }
};

// ===== COMMON BILLING SERVICES =====

/**
 * Get all bills with pagination and filters
 * @param {Object} params - Query parameters for filtering and pagination
 */
export const getAllBills = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams();

    // Add query parameters
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });

    const queryString = queryParams.toString();
    const endpoint = queryString ? `${BILLING_ENDPOINTS.BILLS}?${queryString}` : BILLING_ENDPOINTS.BILLS;

    const response = await apiCall(endpoint);
    return response.data;
  } catch (error) {
    console.error('Error fetching bills:', error);
    throw error;
  }
};

/**
 * Get bill by ID
 * @param {string|number} billId - Bill ID
 */
export const getBillById = async (billId) => {
  try {
    if (!billId) {
      throw new Error('Bill ID is required');
    }

    const response = await apiCall(`${BILLING_ENDPOINTS.BILLS}/${billId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching bill ${billId}:`, error);
    throw error;
  }
};

/**
 * Update bill status
 * @param {string|number} billId - Bill ID
 * @param {string} status - New status
 * @param {Object} paymentDetails - Payment details (optional)
 */
export const updateBillStatus = async (billId, status, paymentDetails = null) => {
  try {
    if (!billId || !status) {
      throw new Error('Bill ID and status are required');
    }

    const response = await apiCall(`${BILLING_ENDPOINTS.BILLS}/${billId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, paymentDetails })
    });

    return response.data;
  } catch (error) {
    console.error(`Error updating bill status for bill ${billId}:`, error);
    throw error;
  }
};

/**
 * Generate bill PDF
 * @param {string|number} billId - Bill ID
 */
export const generateBillPDF = async (billId) => {
  try {
    if (!billId) {
      throw new Error('Bill ID is required');
    }

    const response = await apiCall(`${BILLING_ENDPOINTS.BILLS}/${billId}/pdf`);
    return response.data;
  } catch (error) {
    console.error(`Error generating PDF for bill ${billId}:`, error);
    throw error;
  }
};

/**
 * Get corporate/insurance providers
 */
export const getCorporates = async () => {
  try {
    const response = await apiCall(BILLING_ENDPOINTS.CORPORATES);
    return response.data;
  } catch (error) {
    console.error('Error fetching corporate providers:', error);
    throw error;
  }
};

/**
 * Process payment
 * @param {Object} paymentData - Payment details
 */
export const processPayment = async (paymentData) => {
  try {
    if (!paymentData.billId || !paymentData.paymentMethod || !paymentData.amount) {
      throw new Error('Bill ID, payment method, and amount are required');
    }

    const response = await apiCall(BILLING_ENDPOINTS.PAYMENTS, {
      method: 'POST',
      body: JSON.stringify(paymentData)
    });

    return response.data;
  } catch (error) {
    console.error('Error processing payment:', error);
    throw error;
  }
};

// ===== UTILITY FUNCTIONS =====

/**
 * Format currency amount
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency code (default: INR)
 */
export const formatCurrency = (amount, currency = 'INR') => {
  if (typeof amount !== 'number') {
    return '₹0.00';
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency === 'INR' ? 'INR' : currency,
    minimumFractionDigits: 2
  }).format(amount);
};

/**
 * Calculate bill totals
 * @param {Array} services - Array of services with amount and quantity
 * @param {number} discount - Discount percentage (0-100)
 * @param {number} taxRate - Tax rate percentage (default: 18 for IPD, 5 for OPD)
 */
export const calculateBillTotals = (services = [], discount = 0, taxRate = 18) => {
  const subtotal = services.reduce((sum, service) => {
    const amount = service.amount || 0;
    const quantity = service.quantity || 1;
    return sum + (amount * quantity);
  }, 0);

  const discountAmount = (subtotal * discount) / 100;
  const taxableAmount = subtotal - discountAmount;
  const taxAmount = (taxableAmount * taxRate) / 100;
  const totalAmount = taxableAmount + taxAmount;

  return {
    subtotal,
    discountAmount,
    taxableAmount,
    taxAmount,
    totalAmount
  };
};

/**
 * Validate bill data before submission
 * @param {Object} billData - Bill data to validate
 * @param {string} billType - Type of bill ('IPD' or 'OPD')
 */
export const validateBillData = (billData, billType = 'IPD') => {
  const errors = [];

  // Common validations
  if (!billData.patientInfo) {
    errors.push('Patient information is required');
  }

  if (billType === 'IPD') {
    // IPD specific validations
    const hasServices =
      (billData.roomCharges && billData.roomCharges.length > 0) ||
      (billData.doctorCharges && billData.doctorCharges.length > 0) ||
      (billData.procedureCharges && billData.procedureCharges.length > 0) ||
      (billData.medicineCharges && billData.medicineCharges.length > 0) ||
      (billData.labCharges && billData.labCharges.length > 0) ||
      (billData.miscCharges && billData.miscCharges.length > 0);

    if (!hasServices) {
      errors.push('At least one service/charge must be added');
    }
  } else if (billType === 'OPD') {
    // OPD specific validations
    if (!billData.selectedPackages || billData.selectedPackages.length === 0) {
      errors.push('At least one health checkup package is required');
    }

    if (!billData.scheduledDate) {
      errors.push('Scheduled date is required');
    }

    if (!billData.scheduledTime) {
      errors.push('Scheduled time is required');
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Generate bill number (client-side preview)
 * @param {string} prefix - Bill prefix (IPD, HCB, etc.)
 */
export const generateBillNumber = (prefix = 'BILL') => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  const time = String(today.getHours()).padStart(2, '0') + String(today.getMinutes()).padStart(2, '0');

  return `${prefix}/${year}${month}${day}${time}`;
};

/**
 * Get bill status color for UI
 * @param {string} status - Bill status
 */
export const getBillStatusColor = (status) => {
  const statusColors = {
    'Generated': 'info',
    'Sent': 'warning',
    'Paid': 'success',
    'Overdue': 'error',
    'Cancelled': 'default',
    'Refunded': 'secondary'
  };

  return statusColors[status] || 'default';
};

/**
 * Format bill data for display
 * @param {Object} bill - Raw bill data
 */
export const formatBillForDisplay = (bill) => {
  if (!bill) return null;

  return {
    ...bill,
    formattedTotalAmount: formatCurrency(bill.totalAmount),
    formattedCreatedAt: new Date(bill.createdAt).toLocaleDateString('en-IN'),
    statusColor: getBillStatusColor(bill.status)
  };
};

// Export all services as default object for easier importing
export default {
  // IPD Billing
  getIPDPatients,
  getIPDServices,
  createIPDBill,

  // OPD Health Checkup Billing
  getOPDPatients,
  getHealthCheckupPackages,
  createOPDHealthCheckupBill,

  // Common Billing
  getAllBills,
  getBillById,
  updateBillStatus,
  generateBillPDF,
  getCorporates,
  processPayment,

  // Utilities
  formatCurrency,
  calculateBillTotals,
  validateBillData,
  generateBillNumber,
  getBillStatusColor,
  formatBillForDisplay
};