/**
 * BILLING CONTROLLER
 * Enterprise-grade billing management for Kleeoh Medical Platform
 * Handles IPD billing, OPD health checkup billing, payment processing, and service management
 */

import { createLogger } from '../utils/logger.js';

const logger = createLogger('billing');

// Mock data that would normally come from database
const mockIPDPatients = [
  {
    id: 1,
    uhid: 'KLH001',
    name: 'Rajesh Kumar',
    age: 45,
    gender: 'Male',
    mobile: '9876543210',
    admissionDate: '2025-09-25',
    admissionNumber: 'ADM001',
    roomNumber: 'ICU-01',
    bedNumber: '101',
    primaryDoctor: 'Dr. Sharma',
    admittingDiagnosis: 'Myocardial Infarction',
    currentStatus: 'Admitted'
  },
  {
    id: 2,
    uhid: 'KLH002',
    name: 'Priya Patel',
    age: 32,
    gender: 'Female',
    mobile: '9876543211',
    admissionDate: '2025-09-26',
    admissionNumber: 'ADM002',
    roomNumber: 'GW-15',
    bedNumber: '205',
    primaryDoctor: 'Dr. Gupta',
    admittingDiagnosis: 'Pneumonia',
    currentStatus: 'Admitted'
  }
];

const mockOPDPatients = [
  {
    id: 1,
    uhid: 'KLH001',
    name: 'John Doe',
    age: 45,
    gender: 'Male',
    mobile: '9876543210',
    email: 'john.doe@email.com',
    address: '123 Main Street, Ahmedabad',
    lastCheckup: '2024-06-15'
  },
  {
    id: 2,
    uhid: 'KLH002',
    name: 'Sarah Johnson',
    age: 32,
    gender: 'Female',
    mobile: '9876543211',
    email: 'sarah.johnson@email.com',
    address: '456 Oak Avenue, Ahmedabad',
    lastCheckup: '2024-08-20'
  }
];

const mockIPDServices = {
  room: [
    { id: 'R001', name: 'ICU Room Charges', amount: 3500, category: 'Room', unit: 'per day' },
    { id: 'R002', name: 'General Ward', amount: 800, category: 'Room', unit: 'per day' },
    { id: 'R003', name: 'Private Room', amount: 1500, category: 'Room', unit: 'per day' }
  ],
  doctor: [
    { id: 'D001', name: 'Consultant Visit', amount: 800, category: 'Doctor', unit: 'per visit' },
    { id: 'D002', name: 'Daily Round', amount: 300, category: 'Doctor', unit: 'per day' },
    { id: 'D003', name: 'Specialist Consultation', amount: 1200, category: 'Doctor', unit: 'per visit' }
  ],
  procedure: [
    { id: 'P001', name: 'Minor Surgery', amount: 5000, category: 'Procedure', unit: 'per procedure' },
    { id: 'P002', name: 'Major Surgery', amount: 25000, category: 'Procedure', unit: 'per procedure' },
    { id: 'P003', name: 'Angioplasty', amount: 150000, category: 'Procedure', unit: 'per procedure' }
  ]
};

const mockHealthCheckupPackages = [
  {
    id: 1,
    name: 'Basic Health Checkup',
    code: 'BHC001',
    price: 1500,
    discountPrice: 1200,
    duration: 90,
    fasting: true,
    category: 'Basic',
    ageGroup: '18-60',
    description: 'Essential health screening for general wellness',
    tests: ['Complete Blood Count (CBC)', 'Blood Sugar (Fasting)', 'Lipid Profile'],
    popularity: 95
  },
  {
    id: 2,
    name: 'Executive Health Checkup',
    code: 'EHC001',
    price: 5500,
    discountPrice: 4500,
    duration: 180,
    fasting: true,
    category: 'Premium',
    ageGroup: '25-65',
    description: 'Comprehensive health assessment for executives and professionals',
    tests: ['Complete Blood Count (CBC)', 'Comprehensive Metabolic Panel', 'HbA1c (Diabetes)'],
    popularity: 88
  }
];

const mockCorporates = [
  { id: 1, name: 'ICICI Lombard General Insurance', code: 'ICICI-001', coverage: '80%' },
  { id: 2, name: 'Star Health Insurance', code: 'STAR-001', coverage: '100%' },
  { id: 3, name: 'HDFC ERGO Health Insurance', code: 'HDFC-001', coverage: '90%' }
];

// ===== IPD BILLING ENDPOINTS =====

/**
 * Get IPD patients for billing
 */
export const getIPDPatients = async (req, res) => {
  try {
    logger.info('Getting IPD patients for billing', { requestId: req.requestId });

    // In real implementation, this would query the database
    const patients = mockIPDPatients;

    res.json({
      success: true,
      data: {
        patients,
        total: patients.length
      },
      message: 'IPD patients retrieved successfully',
      requestId: req.requestId
    });
  } catch (error) {
    logger.error('Error getting IPD patients', { error: error.message, requestId: req.requestId });
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      requestId: req.requestId
    });
  }
};

/**
 * Get IPD services by category
 */
export const getIPDServices = async (req, res) => {
  try {
    const { category } = req.params;
    logger.info('Getting IPD services', { category, requestId: req.requestId });

    if (!mockIPDServices[category]) {
      return res.status(404).json({
        success: false,
        message: `Services not found for category: ${category}`,
        requestId: req.requestId
      });
    }

    const services = mockIPDServices[category];

    res.json({
      success: true,
      data: {
        services,
        category,
        total: services.length
      },
      message: 'IPD services retrieved successfully',
      requestId: req.requestId
    });
  } catch (error) {
    logger.error('Error getting IPD services', { error: error.message, requestId: req.requestId });
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      requestId: req.requestId
    });
  }
};

/**
 * Create IPD bill
 */
export const createIPDBill = async (req, res) => {
  try {
    const billData = req.body;
    logger.info('Creating IPD bill', { billData, requestId: req.requestId });

    // Validate required fields
    if (!billData.patientInfo || !billData.patientInfo.id) {
      return res.status(400).json({
        success: false,
        message: 'Patient information is required',
        requestId: req.requestId
      });
    }

    // Generate bill number
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const time = String(today.getHours()).padStart(2, '0') + String(today.getMinutes()).padStart(2, '0');
    const billNumber = `IPD/${year}${month}${day}${time}`;

    // Calculate totals
    const roomSubtotal = billData.roomCharges?.reduce((sum, service) => sum + (service.amount * (service.quantity || 1)), 0) || 0;
    const doctorSubtotal = billData.doctorCharges?.reduce((sum, service) => sum + (service.amount * (service.quantity || 1)), 0) || 0;
    const procedureSubtotal = billData.procedureCharges?.reduce((sum, service) => sum + (service.amount * (service.quantity || 1)), 0) || 0;

    const grossTotal = roomSubtotal + doctorSubtotal + procedureSubtotal;
    const discountAmount = (grossTotal * (billData.discount || 0)) / 100;
    const taxableAmount = grossTotal - discountAmount;
    const taxAmount = (taxableAmount * 18) / 100; // 18% GST
    const totalAmount = taxableAmount + taxAmount - (billData.advance || 0);

    const bill = {
      id: Date.now(), // In real implementation, this would be auto-generated by database
      billNumber,
      patientInfo: billData.patientInfo,
      admissionInfo: billData.admissionInfo,
      roomCharges: billData.roomCharges || [],
      doctorCharges: billData.doctorCharges || [],
      procedureCharges: billData.procedureCharges || [],
      grossTotal,
      discountAmount,
      taxAmount,
      totalAmount: Math.max(0, totalAmount),
      advance: billData.advance || 0,
      corporateInfo: billData.corporateInfo,
      billingType: billData.billingType || 'Final Bill',
      createdAt: new Date().toISOString(),
      status: 'Generated'
    };

    // In real implementation, save to database
    logger.info('IPD bill created successfully', { billNumber, totalAmount, requestId: req.requestId });

    res.status(201).json({
      success: true,
      data: { bill },
      message: 'IPD bill created successfully',
      requestId: req.requestId
    });
  } catch (error) {
    logger.error('Error creating IPD bill', { error: error.message, requestId: req.requestId });
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      requestId: req.requestId
    });
  }
};

// ===== OPD HEALTH CHECKUP BILLING ENDPOINTS =====

/**
 * Get OPD patients for health checkup billing
 */
export const getOPDPatients = async (req, res) => {
  try {
    logger.info('Getting OPD patients for health checkup billing', { requestId: req.requestId });

    const patients = mockOPDPatients;

    res.json({
      success: true,
      data: {
        patients,
        total: patients.length
      },
      message: 'OPD patients retrieved successfully',
      requestId: req.requestId
    });
  } catch (error) {
    logger.error('Error getting OPD patients', { error: error.message, requestId: req.requestId });
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      requestId: req.requestId
    });
  }
};

/**
 * Get health checkup packages
 */
export const getHealthCheckupPackages = async (req, res) => {
  try {
    logger.info('Getting health checkup packages', { requestId: req.requestId });

    const packages = mockHealthCheckupPackages;

    res.json({
      success: true,
      data: {
        packages,
        total: packages.length
      },
      message: 'Health checkup packages retrieved successfully',
      requestId: req.requestId
    });
  } catch (error) {
    logger.error('Error getting health checkup packages', { error: error.message, requestId: req.requestId });
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      requestId: req.requestId
    });
  }
};

/**
 * Create OPD health checkup bill
 */
export const createOPDHealthCheckupBill = async (req, res) => {
  try {
    const billData = req.body;
    logger.info('Creating OPD health checkup bill', { billData, requestId: req.requestId });

    // Validate required fields
    if (!billData.patientInfo || !billData.patientInfo.id) {
      return res.status(400).json({
        success: false,
        message: 'Patient information is required',
        requestId: req.requestId
      });
    }

    if (!billData.selectedPackages || billData.selectedPackages.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one health checkup package is required',
        requestId: req.requestId
      });
    }

    // Generate bill number
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const time = String(today.getHours()).padStart(2, '0') + String(today.getMinutes()).padStart(2, '0');
    const billNumber = `HCB/${year}${month}${day}${time}`;

    // Calculate totals
    const packageTotal = billData.selectedPackages.reduce((sum, pkg) => sum + pkg.discountPrice, 0);
    const testsTotal = billData.additionalTests?.reduce((sum, test) => sum + test.price, 0) || 0;
    const subtotal = packageTotal + testsTotal;
    const discountAmount = (subtotal * (billData.discount || 0)) / 100;
    const taxableAmount = subtotal - discountAmount;
    const taxAmount = (taxableAmount * 5) / 100; // 5% GST for healthcare
    const totalAmount = taxableAmount + taxAmount;

    const bill = {
      id: Date.now(),
      billNumber,
      patientInfo: billData.patientInfo,
      selectedPackages: billData.selectedPackages,
      additionalTests: billData.additionalTests || [],
      packageTotal,
      testsTotal,
      subtotal,
      discountAmount,
      taxAmount,
      totalAmount,
      paymentMode: billData.paymentMode || 'Cash',
      scheduledDate: billData.scheduledDate,
      scheduledTime: billData.scheduledTime,
      corporateInfo: billData.corporateInfo,
      createdAt: new Date().toISOString(),
      status: 'Generated'
    };

    // In real implementation, save to database and create appointment
    logger.info('OPD health checkup bill created successfully', { billNumber, totalAmount, requestId: req.requestId });

    res.status(201).json({
      success: true,
      data: { bill },
      message: 'Health checkup bill created successfully',
      requestId: req.requestId
    });
  } catch (error) {
    logger.error('Error creating OPD health checkup bill', { error: error.message, requestId: req.requestId });
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      requestId: req.requestId
    });
  }
};

// ===== COMMON BILLING ENDPOINTS =====

/**
 * Get all bills (IPD + OPD)
 */
export const getAllBills = async (req, res) => {
  try {
    const { page = 1, limit = 10, type, status, patientSearch } = req.query;
    logger.info('Getting all bills', { page, limit, type, status, patientSearch, requestId: req.requestId });

    // In real implementation, this would query the database with filters
    const mockBills = [
      {
        id: 1,
        billNumber: 'IPD/20250930001',
        patientName: 'Rajesh Kumar',
        uhid: 'KLH001',
        billType: 'IPD',
        totalAmount: 25000,
        status: 'Paid',
        createdAt: '2025-09-30T10:00:00Z'
      },
      {
        id: 2,
        billNumber: 'HCB/20250930002',
        patientName: 'John Doe',
        uhid: 'KLH001',
        billType: 'Health Checkup',
        totalAmount: 4500,
        status: 'Generated',
        createdAt: '2025-09-30T11:00:00Z'
      }
    ];

    // Apply filters
    let filteredBills = mockBills;
    if (type) {
      filteredBills = filteredBills.filter(bill =>
        type === 'IPD' ? bill.billType === 'IPD' : bill.billType === 'Health Checkup'
      );
    }
    if (status) {
      filteredBills = filteredBills.filter(bill => bill.status === status);
    }
    if (patientSearch) {
      filteredBills = filteredBills.filter(bill =>
        bill.patientName.toLowerCase().includes(patientSearch.toLowerCase()) ||
        bill.uhid.toLowerCase().includes(patientSearch.toLowerCase())
      );
    }

    const total = filteredBills.length;
    const startIndex = (page - 1) * limit;
    const paginatedBills = filteredBills.slice(startIndex, startIndex + parseInt(limit));

    res.json({
      success: true,
      data: {
        bills: paginatedBills,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      },
      message: 'Bills retrieved successfully',
      requestId: req.requestId
    });
  } catch (error) {
    logger.error('Error getting bills', { error: error.message, requestId: req.requestId });
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      requestId: req.requestId
    });
  }
};

/**
 * Get bill by ID
 */
export const getBillById = async (req, res) => {
  try {
    const { id } = req.params;
    logger.info('Getting bill by ID', { id, requestId: req.requestId });

    // In real implementation, query database by ID
    const mockBill = {
      id: parseInt(id),
      billNumber: 'IPD/20250930001',
      patientInfo: mockIPDPatients[0],
      billType: 'IPD',
      roomCharges: [{ id: 'R001', name: 'ICU Room Charges', amount: 3500, quantity: 3 }],
      totalAmount: 25000,
      status: 'Generated',
      createdAt: '2025-09-30T10:00:00Z'
    };

    if (!mockBill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found',
        requestId: req.requestId
      });
    }

    res.json({
      success: true,
      data: { bill: mockBill },
      message: 'Bill retrieved successfully',
      requestId: req.requestId
    });
  } catch (error) {
    logger.error('Error getting bill by ID', { error: error.message, requestId: req.requestId });
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      requestId: req.requestId
    });
  }
};

/**
 * Get corporate/insurance providers
 */
export const getCorporates = async (req, res) => {
  try {
    logger.info('Getting corporate/insurance providers', { requestId: req.requestId });

    const corporates = mockCorporates;

    res.json({
      success: true,
      data: {
        corporates,
        total: corporates.length
      },
      message: 'Corporate providers retrieved successfully',
      requestId: req.requestId
    });
  } catch (error) {
    logger.error('Error getting corporates', { error: error.message, requestId: req.requestId });
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      requestId: req.requestId
    });
  }
};

/**
 * Update bill status
 */
export const updateBillStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, paymentDetails } = req.body;

    logger.info('Updating bill status', { id, status, paymentDetails, requestId: req.requestId });

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required',
        requestId: req.requestId
      });
    }

    // In real implementation, update database
    const updatedBill = {
      id: parseInt(id),
      status,
      paymentDetails,
      updatedAt: new Date().toISOString()
    };

    res.json({
      success: true,
      data: { bill: updatedBill },
      message: 'Bill status updated successfully',
      requestId: req.requestId
    });
  } catch (error) {
    logger.error('Error updating bill status', { error: error.message, requestId: req.requestId });
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      requestId: req.requestId
    });
  }
};

/**
 * Generate bill PDF
 */
export const generateBillPDF = async (req, res) => {
  try {
    const { id } = req.params;
    logger.info('Generating bill PDF', { id, requestId: req.requestId });

    // In real implementation, generate PDF using a library like puppeteer or jsPDF
    const pdfUrl = `https://api.kleeoh.com/bills/${id}/pdf`;

    res.json({
      success: true,
      data: { pdfUrl },
      message: 'Bill PDF generated successfully',
      requestId: req.requestId
    });
  } catch (error) {
    logger.error('Error generating bill PDF', { error: error.message, requestId: req.requestId });
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      requestId: req.requestId
    });
  }
};

/**
 * Process payment
 */
export const processPayment = async (req, res) => {
  try {
    const { billId, paymentMethod, amount, paymentDetails } = req.body;

    logger.info('Processing payment', { billId, paymentMethod, amount, requestId: req.requestId });

    if (!billId || !paymentMethod || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Bill ID, payment method, and amount are required',
        requestId: req.requestId
      });
    }

    // In real implementation, integrate with payment gateway
    const payment = {
      id: Date.now(),
      billId,
      paymentMethod,
      amount,
      paymentDetails,
      status: 'Completed',
      transactionId: `TXN${Date.now()}`,
      processedAt: new Date().toISOString()
    };

    res.json({
      success: true,
      data: { payment },
      message: 'Payment processed successfully',
      requestId: req.requestId
    });
  } catch (error) {
    logger.error('Error processing payment', { error: error.message, requestId: req.requestId });
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      requestId: req.requestId
    });
  }
};