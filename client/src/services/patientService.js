// Enterprise Patient Service API
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4001/api';

// Configure axios with enterprise-grade defaults
const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for authentication
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    config.headers['X-Request-ID'] = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    config.headers['X-Timestamp'] = new Date().toISOString();
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Handle token refresh logic
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE}/auth/refresh`, {
            refreshToken
          });
          localStorage.setItem('accessToken', response.data.accessToken);
          // Retry original request
          return apiClient.request(error.config);
        }
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const patientService = {
  // Create new patient
  async createPatient(patientData) {
    try {
      const response = await apiClient.post('/patients', {
        ...patientData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

      return {
        data: response.data.data,
        success: true,
        message: response.data.message || 'Patient created successfully',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        data: null,
        success: false,
        error: error.response?.data?.message || 'Failed to create patient',
        errorCode: error.response?.status,
        validationErrors: error.response?.data?.validationErrors || [],
        timestamp: new Date().toISOString()
      };
    }
  },

  // Get patient by ID with comprehensive data
  async getPatient(patientId) {
    try {
      const response = await apiClient.get(`/patients/${patientId}?include=timeline,documents,vitals,medications,problems,allergies`);
      return {
        data: response.data,
        success: true,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        data: null,
        success: false,
        error: error.response?.data?.message || 'Failed to fetch patient data',
        errorCode: error.response?.status,
        timestamp: new Date().toISOString()
      };
    }
  },

  // Search patients with advanced filtering
  async searchPatients(query, filters = {}) {
    try {
      const params = new URLSearchParams({
        q: query,
        ...filters,
        limit: filters.limit || 50,
        offset: filters.offset || 0
      });

      const response = await apiClient.get(`/patients/search?${params}`);
      return {
        data: response.data.patients,
        total: response.data.total,
        hasMore: response.data.hasMore,
        success: true
      };
    } catch (error) {
      return {
        data: [],
        total: 0,
        hasMore: false,
        success: false,
        error: error.response?.data?.message || 'Search failed'
      };
    }
  },

  // Get patient timeline with pagination
  async getPatientTimeline(patientId, options = {}) {
    try {
      const params = new URLSearchParams({
        limit: options.limit || 20,
        offset: options.offset || 0,
        type: options.type || 'all',
        dateFrom: options.dateFrom,
        dateTo: options.dateTo
      });

      const response = await apiClient.get(`/patients/${patientId}/timeline?${params}`);
      return {
        data: response.data.events,
        total: response.data.total,
        success: true
      };
    } catch (error) {
      return {
        data: [],
        total: 0,
        success: false,
        error: error.response?.data?.message || 'Failed to fetch timeline'
      };
    }
  },

  // Get patient vitals with trend analysis
  async getPatientVitals(patientId, options = {}) {
    try {
      const params = new URLSearchParams({
        limit: options.limit || 10,
        dateFrom: options.dateFrom,
        dateTo: options.dateTo,
        includeTrends: true
      });

      const response = await apiClient.get(`/patients/${patientId}/vitals?${params}`);
      return {
        data: response.data.vitals,
        trends: response.data.trends,
        alerts: response.data.alerts,
        success: true
      };
    } catch (error) {
      return {
        data: [],
        trends: {},
        alerts: [],
        success: false,
        error: error.response?.data?.message || 'Failed to fetch vitals'
      };
    }
  },

  // Update patient information with audit trail
  async updatePatient(patientId, updates, reason = '') {
    try {
      const response = await apiClient.patch(`/patients/${patientId}`, {
        ...updates,
        updateReason: reason,
        updatedAt: new Date().toISOString()
      });

      return {
        data: response.data,
        success: true,
        auditId: response.data.auditId
      };
    } catch (error) {
      return {
        data: null,
        success: false,
        error: error.response?.data?.message || 'Failed to update patient',
        validationErrors: error.response?.data?.validationErrors || []
      };
    }
  },

  // Add patient note/encounter
  async addPatientNote(patientId, note) {
    try {
      const response = await apiClient.post(`/patients/${patientId}/notes`, {
        ...note,
        timestamp: new Date().toISOString(),
        authorId: localStorage.getItem('userId')
      });

      return {
        data: response.data,
        success: true
      };
    } catch (error) {
      return {
        data: null,
        success: false,
        error: error.response?.data?.message || 'Failed to add note'
      };
    }
  },

  // Generate patient QR code
  async generateQRCode(patientId, options = {}) {
    try {
      const response = await apiClient.post(`/patients/${patientId}/qr-code`, {
        type: options.type || 'emergency',
        expiresIn: options.expiresIn || '30d',
        permissions: options.permissions || ['basic_info', 'allergies', 'emergency_contacts']
      });

      return {
        data: response.data,
        success: true
      };
    } catch (error) {
      return {
        data: null,
        success: false,
        error: error.response?.data?.message || 'Failed to generate QR code'
      };
    }
  },

  // Get patient documents with OCR data
  async getPatientDocuments(patientId, options = {}) {
    try {
      const params = new URLSearchParams({
        type: options.type || 'all',
        limit: options.limit || 20,
        offset: options.offset || 0,
        includeOCR: true
      });

      const response = await apiClient.get(`/patients/${patientId}/documents?${params}`);
      return {
        data: response.data.documents,
        total: response.data.total,
        success: true
      };
    } catch (error) {
      return {
        data: [],
        total: 0,
        success: false,
        error: error.response?.data?.message || 'Failed to fetch documents'
      };
    }
  },

  // Upload patient document with OCR processing
  async uploadDocument(patientId, file, metadata = {}) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('metadata', JSON.stringify({
        ...metadata,
        uploadedAt: new Date().toISOString(),
        uploadedBy: localStorage.getItem('userId')
      }));

      const response = await apiClient.post(`/patients/${patientId}/documents`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 60000, // Extended timeout for file uploads
      });

      return {
        data: response.data,
        success: true
      };
    } catch (error) {
      return {
        data: null,
        success: false,
        error: error.response?.data?.message || 'Failed to upload document'
      };
    }
  }
};

export default patientService;