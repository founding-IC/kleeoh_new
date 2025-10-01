// Enterprise Audit Service - HIPAA compliant audit logging and security monitoring
import axios from 'axios';

class AuditService {
  constructor() {
    this.apiClient = axios.create({
      baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4001/api',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor for audit metadata
    this.apiClient.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        // Add audit headers
        config.headers['X-Audit-Session'] = this.getSessionId();
        config.headers['X-Audit-User'] = this.getCurrentUserId();
        config.headers['X-Audit-Timestamp'] = new Date().toISOString();
        config.headers['X-Audit-IP'] = this.getClientIP();
        config.headers['X-User-Agent'] = navigator.userAgent;

        return config;
      },
      (error) => Promise.reject(error)
    );

    // Buffer for offline audit logs
    this.auditBuffer = [];
    this.maxBufferSize = 100;

    // Initialize session tracking
    this.sessionId = this.generateSessionId();
    this.sessionStartTime = new Date();

    // Start periodic session ping
    this.startSessionPing();
  }

  // Generate unique session ID
  generateSessionId() {
    return `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get current session ID
  getSessionId() {
    return this.sessionId;
  }

  // Get current user ID from storage
  getCurrentUserId() {
    return localStorage.getItem('userId') || 'anonymous';
  }

  // Get client IP (approximate)
  getClientIP() {
    // In production, this would be set by the server
    return localStorage.getItem('clientIP') || 'unknown';
  }

  // Start session ping to maintain session tracking
  startSessionPing() {
    setInterval(() => {
      this.logActivity('session_ping', {
        sessionDuration: Date.now() - this.sessionStartTime.getTime(),
        lastActivity: new Date().toISOString()
      });
    }, 5 * 60 * 1000); // Every 5 minutes
  }

  // Main audit logging function
  async logAuditEvent(eventType, details = {}) {
    const auditEvent = {
      eventId: this.generateEventId(),
      eventType,
      timestamp: new Date().toISOString(),
      sessionId: this.sessionId,
      userId: this.getCurrentUserId(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      ipAddress: this.getClientIP(),
      details,

      // Security context
      securityContext: {
        authenticated: !!localStorage.getItem('accessToken'),
        role: localStorage.getItem('userRole'),
        organization: localStorage.getItem('organizationId'),
        permissions: JSON.parse(localStorage.getItem('userPermissions') || '[]')
      },

      // Performance metrics
      performance: {
        memoryUsage: this.getMemoryUsage(),
        connectionType: this.getConnectionType(),
        timestamp: performance.now()
      }
    };

    try {
      await this.sendAuditEvent(auditEvent);
    } catch (error) {
      console.error('Failed to send audit event:', error);
      this.bufferAuditEvent(auditEvent);
    }
  }

  // Generate unique event ID
  generateEventId() {
    return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Send audit event to server
  async sendAuditEvent(auditEvent) {
    try {
      await this.apiClient.post('/audit/events', auditEvent);
    } catch (error) {
      throw new Error(`Audit logging failed: ${error.message}`);
    }
  }

  // Buffer audit event for offline scenarios
  bufferAuditEvent(auditEvent) {
    this.auditBuffer.push(auditEvent);

    // Maintain buffer size
    if (this.auditBuffer.length > this.maxBufferSize) {
      this.auditBuffer.shift();
    }

    // Store in localStorage for persistence
    localStorage.setItem('auditBuffer', JSON.stringify(this.auditBuffer));
  }

  // Flush buffered audit events
  async flushAuditBuffer() {
    if (this.auditBuffer.length === 0) return;

    try {
      await this.apiClient.post('/audit/events/batch', {
        events: this.auditBuffer
      });

      this.auditBuffer = [];
      localStorage.removeItem('auditBuffer');
    } catch (error) {
      console.error('Failed to flush audit buffer:', error);
    }
  }

  // HIPAA-specific audit events
  async logPatientAccess(patientId, accessType = 'view', additionalData = {}) {
    await this.logAuditEvent('patient_access', {
      patientId,
      accessType, // 'view', 'edit', 'create', 'delete'
      dataAccessed: additionalData.sections || ['basic_info'],
      reason: additionalData.reason || 'clinical_care',
      duration: additionalData.duration,
      hipaaCompliant: true,
      ...additionalData
    });
  }

  async logDataExport(exportType, dataScope, additionalData = {}) {
    await this.logAuditEvent('data_export', {
      exportType, // 'pdf', 'csv', 'print', 'email'
      dataScope, // 'patient_summary', 'report', 'billing'
      recordCount: additionalData.recordCount || 1,
      destination: additionalData.destination,
      hipaaCompliant: true,
      ...additionalData
    });
  }

  async logSecurityEvent(eventType, severity = 'medium', additionalData = {}) {
    await this.logAuditEvent('security_event', {
      securityEventType: eventType,
      severity, // 'low', 'medium', 'high', 'critical'
      threat: additionalData.threat || false,
      blocked: additionalData.blocked || false,
      ...additionalData
    });
  }

  async logSystemAccess(accessType, additionalData = {}) {
    await this.logAuditEvent('system_access', {
      accessType, // 'login', 'logout', 'session_timeout', 'forced_logout'
      loginMethod: additionalData.loginMethod || 'password',
      deviceInfo: {
        platform: navigator.platform,
        language: navigator.language,
        cookieEnabled: navigator.cookieEnabled,
        onlineStatus: navigator.onLine
      },
      ...additionalData
    });
  }

  async logConfigurationChange(changeType, oldValue, newValue, additionalData = {}) {
    await this.logAuditEvent('configuration_change', {
      changeType,
      oldValue: this.sanitizeValue(oldValue),
      newValue: this.sanitizeValue(newValue),
      component: additionalData.component,
      ...additionalData
    });
  }

  async logMedicationEvent(eventType, patientId, medicationData = {}) {
    await this.logAuditEvent('medication_event', {
      eventType, // 'prescribed', 'dispensed', 'modified', 'discontinued'
      patientId,
      medication: {
        name: medicationData.name,
        dosage: medicationData.dosage,
        frequency: medicationData.frequency,
        prescribedBy: medicationData.prescribedBy
      },
      hipaaCompliant: true,
      ...medicationData
    });
  }

  // Activity tracking
  async logActivity(activityType, additionalData = {}) {
    await this.logAuditEvent('user_activity', {
      activityType,
      page: window.location.pathname,
      referrer: document.referrer,
      ...additionalData
    });
  }

  async logError(error, context = {}) {
    await this.logAuditEvent('application_error', {
      errorMessage: error.message,
      errorStack: error.stack,
      errorType: error.constructor.name,
      context,
      severity: context.severity || 'medium'
    });
  }

  async logPerformanceMetric(metricType, value, additionalData = {}) {
    await this.logAuditEvent('performance_metric', {
      metricType,
      value,
      unit: additionalData.unit || 'ms',
      threshold: additionalData.threshold,
      exceedsThreshold: additionalData.threshold ? value > additionalData.threshold : false,
      ...additionalData
    });
  }

  // Privacy and data protection
  sanitizeValue(value) {
    if (typeof value === 'string') {
      // Remove potential PII patterns
      return value
        .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '***-**-****') // SSN
        .replace(/\b\d{4}\s*\d{4}\s*\d{4}\s*\d{4}\b/g, '****-****-****-****') // Credit card
        .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '***@***.***'); // Email
    }
    return value;
  }

  // System metrics
  getMemoryUsage() {
    if ('memory' in performance) {
      return {
        usedJSHeapSize: performance.memory.usedJSHeapSize,
        totalJSHeapSize: performance.memory.totalJSHeapSize,
        jsHeapSizeLimit: performance.memory.jsHeapSizeLimit
      };
    }
    return null;
  }

  getConnectionType() {
    if ('connection' in navigator) {
      return {
        effectiveType: navigator.connection.effectiveType,
        downlink: navigator.connection.downlink,
        rtt: navigator.connection.rtt
      };
    }
    return null;
  }

  // Compliance reporting
  async generateComplianceReport(startDate, endDate, reportType = 'hipaa') {
    try {
      const response = await this.apiClient.get('/audit/compliance-report', {
        params: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          reportType
        }
      });

      return response.data;
    } catch (error) {
      console.error('Failed to generate compliance report:', error);
      throw new Error('Compliance report generation failed');
    }
  }

  // Security monitoring
  detectAnomalousActivity() {
    // This would implement anomaly detection algorithms
    const activities = JSON.parse(localStorage.getItem('recentActivities') || '[]');

    // Simple anomaly detection - multiple failed logins, unusual access patterns, etc.
    const anomalies = [];

    // Check for rapid-fire activities
    const now = Date.now();
    const recentActivities = activities.filter(a => now - new Date(a.timestamp).getTime() < 60000);

    if (recentActivities.length > 20) {
      anomalies.push({
        type: 'rapid_activity',
        severity: 'medium',
        description: 'Unusually high activity rate detected'
      });
    }

    return anomalies;
  }

  // Initialize audit service
  async initialize() {
    try {
      // Restore buffered events from localStorage
      const bufferedEvents = localStorage.getItem('auditBuffer');
      if (bufferedEvents) {
        this.auditBuffer = JSON.parse(bufferedEvents);
        await this.flushAuditBuffer();
      }

      // Log session start
      await this.logSystemAccess('session_start', {
        timestamp: this.sessionStartTime.toISOString()
      });

      // Set up event listeners for automatic logging
      this.setupEventListeners();

    } catch (error) {
      console.error('Failed to initialize audit service:', error);
    }
  }

  // Set up automatic event listeners
  setupEventListeners() {
    // Page visibility changes
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.logActivity('page_hidden');
      } else {
        this.logActivity('page_visible');
      }
    });

    // Before page unload
    window.addEventListener('beforeunload', () => {
      this.logActivity('page_unload');
      // Attempt to flush any pending audit events
      navigator.sendBeacon('/api/audit/events/beacon', JSON.stringify({
        sessionId: this.sessionId,
        event: 'session_end',
        timestamp: new Date().toISOString()
      }));
    });

    // Error handling
    window.addEventListener('error', (event) => {
      this.logError(event.error || new Error(event.message), {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
      });
    });

    // Unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.logError(new Error(event.reason), {
        type: 'unhandled_promise_rejection'
      });
    });
  }

  // Cleanup
  destroy() {
    // Flush any remaining audit events
    this.flushAuditBuffer();

    // Log session end
    this.logSystemAccess('session_end', {
      sessionDuration: Date.now() - this.sessionStartTime.getTime()
    });
  }
}

// Export singleton instance
export const auditService = new AuditService();

// Export convenience functions
export const {
  logAuditEvent,
  logPatientAccess,
  logDataExport,
  logSecurityEvent,
  logSystemAccess,
  logConfigurationChange,
  logMedicationEvent,
  logActivity,
  logError,
  logPerformanceMetric
} = auditService;

export default auditService;