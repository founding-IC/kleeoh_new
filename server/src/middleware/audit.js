/**
 * ENTERPRISE AUDIT MIDDLEWARE
 *
 * HIPAA-compliant audit logging for all system activities,
 * user actions, and data access in the medical platform.
 */

import { createLogger, createAnalyticsLogger } from '../utils/logger.js';

const logger = createLogger('audit');
const analyticsLogger = createAnalyticsLogger();

// Audit event types following HIPAA requirements
const AUDIT_EVENT_TYPES = {
  // Authentication events
  USER_LOGIN: 'user_login',
  USER_LOGOUT: 'user_logout',
  LOGIN_FAILED: 'login_failed',
  PASSWORD_CHANGE: 'password_change',
  SESSION_TIMEOUT: 'session_timeout',

  // Patient data access (HIPAA critical)
  PATIENT_CREATED: 'patient_created',
  PATIENT_VIEWED: 'patient_viewed',
  PATIENT_UPDATED: 'patient_updated',
  PATIENT_DELETED: 'patient_deleted',
  PATIENT_SEARCH: 'patient_search',
  PATIENT_EXPORT: 'patient_export',

  // Medical record access
  RECORD_CREATED: 'record_created',
  RECORD_VIEWED: 'record_viewed',
  RECORD_UPDATED: 'record_updated',
  RECORD_DELETED: 'record_deleted',
  RECORD_PRINTED: 'record_printed',

  // Billing and financial
  BILLING_CREATED: 'billing_created',
  BILLING_VIEWED: 'billing_viewed',
  BILLING_UPDATED: 'billing_updated',
  PAYMENT_PROCESSED: 'payment_processed',

  // System administration
  USER_CREATED: 'user_created',
  USER_UPDATED: 'user_updated',
  USER_DELETED: 'user_deleted',
  ROLE_CHANGED: 'role_changed',
  PERMISSION_CHANGED: 'permission_changed',
  SYSTEM_CONFIG_CHANGED: 'system_config_changed',

  // Data export and sharing
  DATA_EXPORT: 'data_export',
  DATA_IMPORT: 'data_import',
  REPORT_GENERATED: 'report_generated',
  DOCUMENT_UPLOADED: 'document_uploaded',

  // Security events
  UNAUTHORIZED_ACCESS: 'unauthorized_access',
  SUSPICIOUS_ACTIVITY: 'suspicious_activity',
  SYSTEM_BREACH_ATTEMPT: 'system_breach_attempt',
  DATA_BREACH_DETECTED: 'data_breach_detected',

  // Feature usage
  FEATURE_ACCESSED: 'feature_accessed',
  API_CALL: 'api_call',
  OCR_PROCESSED: 'ocr_processed',
  AI_QUERY: 'ai_query'
};

// Sensitivity levels for audit events
const SENSITIVITY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
};

// HIPAA compliance categories
const HIPAA_CATEGORIES = {
  PHI_ACCESS: 'phi_access',        // Protected Health Information access
  PHI_MODIFICATION: 'phi_modification',
  PHI_DISCLOSURE: 'phi_disclosure',
  ADMINISTRATIVE: 'administrative',
  SECURITY: 'security',
  TECHNICAL: 'technical'
};

/**
 * Main audit logging middleware
 */
export const auditMiddleware = (req, res, next) => {
  const startTime = performance.now();

  // Initialize audit context
  req.auditContext = {
    sessionId: req.headers['x-session-id'] || req.requestId,
    userId: null, // Will be set after authentication
    orgId: req.headers['x-org-id'] || null,
    ipAddress: getClientIP(req),
    userAgent: req.get('User-Agent'),
    deviceFingerprint: generateDeviceFingerprint(req),
    requestStart: startTime,
    events: []
  };

  // Override res.end to log audit events
  const originalEnd = res.end;
  res.end = function(...args) {
    const endTime = performance.now();
    const responseTime = Math.round((endTime - startTime) * 100) / 100;

    // Log general API access audit event
    logAuditEvent(req, {
      eventType: AUDIT_EVENT_TYPES.API_CALL,
      sensitivityLevel: determineSensitivityLevel(req),
      hipaaCategory: determineHIPAACategory(req),
      details: {
        method: req.method,
        endpoint: req.url,
        statusCode: res.statusCode,
        responseTime,
        dataAccessed: determineDataAccessed(req),
        queryParameters: req.query,
        bodySize: req.bodySize || 0
      }
    });

    // Flush any pending audit events
    flushAuditEvents(req);

    originalEnd.apply(this, args);
  };

  next();
};

/**
 * Log a specific audit event
 */
export const logAuditEvent = (req, auditData) => {
  const timestamp = new Date().toISOString();
  const auditEvent = {
    // Event identification
    eventId: `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    eventType: auditData.eventType,
    eventCategory: auditData.category || 'general',
    timestamp,

    // User and session context
    userId: req.user?.id || req.auditContext?.userId || null,
    userName: req.user?.username || 'anonymous',
    userRole: req.user?.role || 'unknown',
    orgId: req.auditContext?.orgId || req.headers['x-org-id'],
    sessionId: req.auditContext?.sessionId || req.requestId,

    // Request context
    requestId: req.requestId,
    ipAddress: req.auditContext?.ipAddress || getClientIP(req),
    userAgent: req.auditContext?.userAgent || req.get('User-Agent'),
    deviceFingerprint: req.auditContext?.deviceFingerprint,

    // Location and security
    geoLocation: req.geoLocation || null,
    securityRiskScore: req.securityContext?.riskScore || 0,

    // HIPAA compliance fields
    hipaaCategory: auditData.hipaaCategory || HIPAA_CATEGORIES.ADMINISTRATIVE,
    sensitivityLevel: auditData.sensitivityLevel || SENSITIVITY_LEVELS.LOW,
    phiInvolved: auditData.phiInvolved || false,

    // Technical details
    httpMethod: req.method,
    endpoint: req.url,
    statusCode: auditData.statusCode || null,
    responseTime: auditData.responseTime || null,

    // Event-specific details
    details: auditData.details || {},
    affectedResources: auditData.affectedResources || [],
    dataChanges: auditData.dataChanges || null,

    // Feature flag context
    featureFlags: req.featureFlags?.enabled || [],
    subscriptionTier: req.featureFlags?.subscription?.tier || 'unknown',

    // Compliance and retention
    retentionPeriod: determineRetentionPeriod(auditData),
    requiresReview: auditData.requiresReview || false,
    alertGenerated: false
  };

  // Log to audit logger
  logger.info('Audit Event', {
    auditEvent,
    component: 'audit'
  });

  // Log to analytics for business intelligence
  analyticsLogger.info('Audit Event', {
    analytics_type: 'audit_event',
    ...auditEvent
  });

  // Store in request context for batching
  if (req.auditContext) {
    req.auditContext.events.push(auditEvent);
  }

  // Check if event requires immediate alerts
  if (shouldGenerateAlert(auditEvent)) {
    generateSecurityAlert(auditEvent);
  }

  return auditEvent;
};

/**
 * Specific audit logging functions for common events
 */

// Patient-related audit events (HIPAA critical)
export const auditPatientAccess = (req, patientId, accessType = 'view', additionalData = {}) => {
  return logAuditEvent(req, {
    eventType: AUDIT_EVENT_TYPES.PATIENT_VIEWED,
    hipaaCategory: HIPAA_CATEGORIES.PHI_ACCESS,
    sensitivityLevel: SENSITIVITY_LEVELS.HIGH,
    phiInvolved: true,
    details: {
      patientId,
      accessType,
      dataAccessed: additionalData.sections || ['basic_info'],
      purpose: additionalData.purpose || 'clinical_care',
      duration: additionalData.duration
    },
    affectedResources: [`patient:${patientId}`],
    requiresReview: accessType === 'export' || accessType === 'print'
  });
};

export const auditPatientModification = (req, patientId, changes, reason = '') => {
  return logAuditEvent(req, {
    eventType: AUDIT_EVENT_TYPES.PATIENT_UPDATED,
    hipaaCategory: HIPAA_CATEGORIES.PHI_MODIFICATION,
    sensitivityLevel: SENSITIVITY_LEVELS.CRITICAL,
    phiInvolved: true,
    details: {
      patientId,
      reason,
      fieldsModified: Object.keys(changes)
    },
    affectedResources: [`patient:${patientId}`],
    dataChanges: {
      before: changes.before || null,
      after: changes.after || null,
      modifiedFields: Object.keys(changes)
    },
    requiresReview: true
  });
};

// Authentication audit events
export const auditUserLogin = (req, userId, success, reason = '') => {
  return logAuditEvent(req, {
    eventType: success ? AUDIT_EVENT_TYPES.USER_LOGIN : AUDIT_EVENT_TYPES.LOGIN_FAILED,
    hipaaCategory: HIPAA_CATEGORIES.SECURITY,
    sensitivityLevel: success ? SENSITIVITY_LEVELS.MEDIUM : SENSITIVITY_LEVELS.HIGH,
    details: {
      userId,
      success,
      reason,
      loginMethod: 'password',
      mfaUsed: false // Will be updated when MFA is implemented
    },
    affectedResources: [`user:${userId}`],
    requiresReview: !success
  });
};

// Data export audit events
export const auditDataExport = (req, exportType, dataScope, recordCount = 0) => {
  return logAuditEvent(req, {
    eventType: AUDIT_EVENT_TYPES.DATA_EXPORT,
    hipaaCategory: HIPAA_CATEGORIES.PHI_DISCLOSURE,
    sensitivityLevel: SENSITIVITY_LEVELS.CRITICAL,
    phiInvolved: true,
    details: {
      exportType,
      dataScope,
      recordCount,
      format: exportType,
      destination: 'download'
    },
    requiresReview: true
  });
};

// Feature usage audit events
export const auditFeatureUsage = (req, featureName, success = true, details = {}) => {
  return logAuditEvent(req, {
    eventType: AUDIT_EVENT_TYPES.FEATURE_ACCESSED,
    hipaaCategory: HIPAA_CATEGORIES.TECHNICAL,
    sensitivityLevel: SENSITIVITY_LEVELS.LOW,
    details: {
      featureName,
      success,
      subscriptionTier: req.featureFlags?.subscription?.tier,
      ...details
    }
  });
};

// System administration audit events
export const auditSystemConfigChange = (req, configType, oldValue, newValue) => {
  return logAuditEvent(req, {
    eventType: AUDIT_EVENT_TYPES.SYSTEM_CONFIG_CHANGED,
    hipaaCategory: HIPAA_CATEGORIES.ADMINISTRATIVE,
    sensitivityLevel: SENSITIVITY_LEVELS.HIGH,
    details: {
      configType,
      changedBy: req.user?.id
    },
    dataChanges: {
      before: oldValue,
      after: newValue
    },
    requiresReview: true
  });
};

/**
 * Helper functions
 */

function getClientIP(req) {
  return req.headers['x-forwarded-for']?.split(',')[0] ||
         req.headers['x-real-ip'] ||
         req.connection?.remoteAddress ||
         req.socket?.remoteAddress ||
         req.ip ||
         'unknown';
}

function generateDeviceFingerprint(req) {
  const components = [
    req.get('User-Agent') || '',
    req.get('Accept-Language') || '',
    req.get('Accept-Encoding') || '',
    req.get('Accept') || ''
  ];

  // Simple hash of components (in production, use more sophisticated fingerprinting)
  return Buffer.from(components.join('|')).toString('base64').substr(0, 16);
}

function determineSensitivityLevel(req) {
  // Patient-related endpoints are high sensitivity
  if (req.url.includes('/patients/') || req.url.includes('/medical/')) {
    return SENSITIVITY_LEVELS.HIGH;
  }

  // Billing and financial endpoints
  if (req.url.includes('/billing/') || req.url.includes('/payments/')) {
    return SENSITIVITY_LEVELS.HIGH;
  }

  // Administrative endpoints
  if (req.url.includes('/admin/') || req.url.includes('/users/')) {
    return SENSITIVITY_LEVELS.MEDIUM;
  }

  // Authentication endpoints
  if (req.url.includes('/auth/')) {
    return SENSITIVITY_LEVELS.MEDIUM;
  }

  return SENSITIVITY_LEVELS.LOW;
}

function determineHIPAACategory(req) {
  // Patient data access
  if (req.url.includes('/patients/') && req.method === 'GET') {
    return HIPAA_CATEGORIES.PHI_ACCESS;
  }

  // Patient data modification
  if (req.url.includes('/patients/') && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    return HIPAA_CATEGORIES.PHI_MODIFICATION;
  }

  // Data export
  if (req.url.includes('/export/') || req.url.includes('/reports/')) {
    return HIPAA_CATEGORIES.PHI_DISCLOSURE;
  }

  // Security events
  if (req.url.includes('/auth/') || req.securityContext?.riskScore > 50) {
    return HIPAA_CATEGORIES.SECURITY;
  }

  // Administrative
  if (req.url.includes('/admin/') || req.url.includes('/settings/')) {
    return HIPAA_CATEGORIES.ADMINISTRATIVE;
  }

  return HIPAA_CATEGORIES.TECHNICAL;
}

function determineDataAccessed(req) {
  const dataTypes = [];

  if (req.url.includes('/patients/')) dataTypes.push('patient_data');
  if (req.url.includes('/billing/')) dataTypes.push('billing_data');
  if (req.url.includes('/medical/')) dataTypes.push('medical_records');
  if (req.url.includes('/users/')) dataTypes.push('user_data');
  if (req.url.includes('/analytics/')) dataTypes.push('analytics_data');

  return dataTypes;
}

function determineRetentionPeriod(auditData) {
  // HIPAA requires different retention periods
  switch (auditData.hipaaCategory) {
    case HIPAA_CATEGORIES.PHI_ACCESS:
    case HIPAA_CATEGORIES.PHI_MODIFICATION:
    case HIPAA_CATEGORIES.PHI_DISCLOSURE:
      return '6_years'; // HIPAA requirement

    case HIPAA_CATEGORIES.SECURITY:
      return '7_years'; // Extended retention for security events

    case HIPAA_CATEGORIES.ADMINISTRATIVE:
      return '3_years';

    default:
      return '1_year';
  }
}

function shouldGenerateAlert(auditEvent) {
  // Generate alerts for critical events
  const alertConditions = [
    auditEvent.sensitivityLevel === SENSITIVITY_LEVELS.CRITICAL,
    auditEvent.eventType === AUDIT_EVENT_TYPES.LOGIN_FAILED,
    auditEvent.eventType === AUDIT_EVENT_TYPES.UNAUTHORIZED_ACCESS,
    auditEvent.eventType === AUDIT_EVENT_TYPES.DATA_BREACH_DETECTED,
    auditEvent.securityRiskScore > 80,
    auditEvent.phiInvolved && auditEvent.eventType.includes('EXPORT')
  ];

  return alertConditions.some(condition => condition);
}

function generateSecurityAlert(auditEvent) {
  const alert = {
    alertId: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    severity: auditEvent.sensitivityLevel,
    type: 'security_audit_alert',
    message: `Security audit alert triggered for event: ${auditEvent.eventType}`,
    auditEventId: auditEvent.eventId,
    timestamp: new Date().toISOString(),
    requiresImmedateAction: auditEvent.sensitivityLevel === SENSITIVITY_LEVELS.CRITICAL
  };

  logger.warn('Security Alert Generated', {
    alert,
    auditEvent: auditEvent.eventId,
    component: 'audit'
  });

  // In production, this would send alerts via email, SMS, or webhook
}

function flushAuditEvents(req) {
  if (req.auditContext && req.auditContext.events.length > 0) {
    logger.debug('Flushing audit events', {
      eventCount: req.auditContext.events.length,
      sessionId: req.auditContext.sessionId,
      requestId: req.requestId
    });

    // In production, batch send to secure audit storage
    req.auditContext.events = [];
  }
}

/**
 * Get audit statistics
 */
export const getAuditStats = (timeframe = '24h') => {
  // In production, this would query the audit database
  const stats = {
    timeframe,
    totalEvents: 0, // Would be calculated from database
    eventsByType: {},
    eventsBySensitivity: {},
    hipaaCompliantEvents: 0,
    alertsGenerated: 0,
    timestamp: new Date().toISOString()
  };

  return stats;
};

export default {
  auditMiddleware,
  logAuditEvent,
  auditPatientAccess,
  auditPatientModification,
  auditUserLogin,
  auditDataExport,
  auditFeatureUsage,
  auditSystemConfigChange,
  getAuditStats,
  AUDIT_EVENT_TYPES,
  SENSITIVITY_LEVELS,
  HIPAA_CATEGORIES
};