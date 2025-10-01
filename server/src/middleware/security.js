/**
 * ENTERPRISE SECURITY MIDDLEWARE
 *
 * Comprehensive security monitoring, threat detection,
 * and protection for the medical platform following HIPAA compliance.
 */

import { createLogger } from '../utils/logger.js';
import geoip from 'geoip-lite';
import useragent from 'express-useragent';

const logger = createLogger('security');

// Security configuration
const SECURITY_CONFIG = {
  // Suspicious activity thresholds
  maxFailedLoginAttempts: 5,
  suspiciousRequestThreshold: 100,
  newLocationThreshold: 24 * 60 * 60 * 1000, // 24 hours

  // Blocked countries (if required for compliance)
  blockedCountries: process.env.BLOCKED_COUNTRIES?.split(',') || [],

  // Suspicious patterns
  suspiciousPatterns: [
    /\b(union|select|insert|delete|drop|create|alter|exec|script)\b/i,
    /[<>\"'%;()&+]/,
    /<script[^>]*>.*?<\/script>/gi,
    /javascript:/gi,
    /vbscript:/gi,
    /onload|onerror|onclick/gi
  ],

  // Rate limiting for security events
  securityEventLimits: {
    window: 15 * 60 * 1000, // 15 minutes
    maxEvents: 10
  }
};

// In-memory tracking for security events (in production, use Redis)
const securityTracker = {
  failedLogins: new Map(), // IP -> { count, lastAttempt, blocked }
  suspiciousActivity: new Map(), // IP -> { events: [], score }
  userSessions: new Map(), // userId -> { locations: [], devices: [] }
  securityEvents: new Map() // requestId -> events
};

/**
 * Main security middleware
 */
export const securityMiddleware = (req, res, next) => {
  const startTime = performance.now();
  const clientIP = getClientIP(req);
  const userAgent = req.get('User-Agent') || 'unknown';

  // Parse user agent
  const parsedUserAgent = useragent.parse(userAgent);
  req.userAgent = parsedUserAgent;

  // Get geolocation
  const location = geoip.lookup(clientIP);
  req.geoLocation = location;

  // Initialize security context
  req.securityContext = {
    ip: clientIP,
    userAgent: parsedUserAgent,
    location: location,
    riskScore: 0,
    threats: [],
    securityEvents: []
  };

  // Perform security checks
  const securityChecks = [
    checkGeolocation,
    checkUserAgent,
    checkSuspiciousPatterns,
    checkRateLimit,
    checkKnownThreats,
    checkDeviceFingerprint
  ];

  // Run all security checks
  securityChecks.forEach(check => {
    try {
      check(req, res);
    } catch (error) {
      logger.error('Security check failed', {
        check: check.name,
        error: error.message,
        ip: clientIP,
        requestId: req.requestId
      });
    }
  });

  // Calculate final risk score
  calculateRiskScore(req);

  // Log security assessment
  const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

  if (req.securityContext.riskScore > 70) {
    logger.warn('High-risk request detected', {
      ...req.securityContext,
      method: req.method,
      url: req.url,
      responseTime,
      requestId: req.requestId
    });
  } else if (req.securityContext.riskScore > 40) {
    logger.info('Medium-risk request detected', {
      ...req.securityContext,
      method: req.method,
      url: req.url,
      responseTime,
      requestId: req.requestId
    });
  } else {
    logger.debug('Low-risk request', {
      riskScore: req.securityContext.riskScore,
      method: req.method,
      url: req.url,
      responseTime,
      requestId: req.requestId
    });
  }

  // Block high-risk requests
  if (req.securityContext.riskScore > 90) {
    logger.error('Request blocked due to high security risk', {
      ...req.securityContext,
      method: req.method,
      url: req.url,
      requestId: req.requestId
    });

    return res.status(403).json({
      success: false,
      error: 'Request blocked for security reasons',
      message: 'Your request has been flagged as potentially malicious. Please contact support if you believe this is an error.',
      requestId: req.requestId,
      timestamp: new Date().toISOString()
    });
  }

  // Set security headers
  res.setHeader('X-Security-Score', req.securityContext.riskScore);
  res.setHeader('X-Security-Threats', req.securityContext.threats.length);

  next();
};

/**
 * Get client IP address
 */
function getClientIP(req) {
  return req.headers['x-forwarded-for']?.split(',')[0] ||
         req.headers['x-real-ip'] ||
         req.connection?.remoteAddress ||
         req.socket?.remoteAddress ||
         req.ip ||
         'unknown';
}

/**
 * Check geolocation for suspicious activity
 */
function checkGeolocation(req, res) {
  const { location } = req.securityContext;

  if (!location) {
    req.securityContext.threats.push({
      type: 'geolocation',
      severity: 'low',
      message: 'Unable to determine geolocation'
    });
    req.securityContext.riskScore += 5;
    return;
  }

  // Check blocked countries
  if (SECURITY_CONFIG.blockedCountries.includes(location.country)) {
    req.securityContext.threats.push({
      type: 'geolocation',
      severity: 'high',
      message: `Request from blocked country: ${location.country}`,
      data: { country: location.country, city: location.city }
    });
    req.securityContext.riskScore += 50;
  }

  // Check for VPN/Proxy indicators
  if (location.region === 'unknown' || location.city === 'unknown') {
    req.securityContext.threats.push({
      type: 'geolocation',
      severity: 'medium',
      message: 'Possible VPN/Proxy usage detected'
    });
    req.securityContext.riskScore += 20;
  }

  // Check for unusual locations for authenticated users
  if (req.user && req.user.id) {
    checkUserLocationHistory(req);
  }
}

/**
 * Check user agent for suspicious patterns
 */
function checkUserAgent(req, res) {
  const { userAgent } = req.securityContext;
  const userAgentString = req.get('User-Agent') || '';

  // Check for missing user agent
  if (!userAgentString || userAgentString.length < 10) {
    req.securityContext.threats.push({
      type: 'user_agent',
      severity: 'medium',
      message: 'Missing or suspicious user agent'
    });
    req.securityContext.riskScore += 25;
    return;
  }

  // Check for bot patterns
  const botPatterns = [
    /bot|crawler|spider|scraper/i,
    /curl|wget|python|java|node/i,
    /automated|script|tool/i
  ];

  if (botPatterns.some(pattern => pattern.test(userAgentString))) {
    req.securityContext.threats.push({
      type: 'user_agent',
      severity: 'medium',
      message: 'Bot-like user agent detected',
      data: { userAgent: userAgentString }
    });
    req.securityContext.riskScore += 30;
  }

  // Check for outdated browsers (security risk)
  if (userAgent.browser && userAgent.version) {
    const browserVersion = parseInt(userAgent.version.split('.')[0]);
    const outdatedThresholds = {
      'Chrome': 90,
      'Firefox': 85,
      'Safari': 14,
      'Edge': 90
    };

    const threshold = outdatedThresholds[userAgent.browser];
    if (threshold && browserVersion < threshold) {
      req.securityContext.threats.push({
        type: 'user_agent',
        severity: 'low',
        message: 'Outdated browser detected',
        data: { browser: userAgent.browser, version: userAgent.version }
      });
      req.securityContext.riskScore += 10;
    }
  }
}

/**
 * Check for suspicious patterns in request data
 */
function checkSuspiciousPatterns(req, res) {
  const requestData = [
    req.url,
    JSON.stringify(req.query),
    JSON.stringify(req.body),
    ...Object.values(req.headers)
  ].join(' ');

  SECURITY_CONFIG.suspiciousPatterns.forEach((pattern, index) => {
    if (pattern.test(requestData)) {
      req.securityContext.threats.push({
        type: 'suspicious_pattern',
        severity: 'high',
        message: `Suspicious pattern detected: ${pattern}`,
        data: { patternIndex: index }
      });
      req.securityContext.riskScore += 40;
    }
  });

  // Check for SQL injection patterns
  const sqlPatterns = [
    /(\s|^)(union|select|insert|update|delete|drop|create|alter|exec|execute)\s/i,
    /(\s|^)(or|and)\s+\d+\s*=\s*\d+/i,
    /'\s*(or|and)\s*'.*?'\s*=\s*'/i
  ];

  sqlPatterns.forEach(pattern => {
    if (pattern.test(requestData)) {
      req.securityContext.threats.push({
        type: 'sql_injection',
        severity: 'critical',
        message: 'Potential SQL injection attempt detected'
      });
      req.securityContext.riskScore += 80;
    }
  });

  // Check for XSS patterns
  const xssPatterns = [
    /<script[^>]*>.*?<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=\s*["\'].*?["\']>/gi
  ];

  xssPatterns.forEach(pattern => {
    if (pattern.test(requestData)) {
      req.securityContext.threats.push({
        type: 'xss_attempt',
        severity: 'critical',
        message: 'Potential XSS attempt detected'
      });
      req.securityContext.riskScore += 80;
    }
  });
}

/**
 * Check rate limiting and suspicious activity
 */
function checkRateLimit(req, res) {
  const { ip } = req.securityContext;
  const now = Date.now();

  // Track requests per IP
  if (!securityTracker.suspiciousActivity.has(ip)) {
    securityTracker.suspiciousActivity.set(ip, { events: [], score: 0 });
  }

  const activity = securityTracker.suspiciousActivity.get(ip);

  // Add current request
  activity.events.push({
    timestamp: now,
    method: req.method,
    url: req.url,
    userAgent: req.get('User-Agent')
  });

  // Remove old events (outside window)
  activity.events = activity.events.filter(
    event => now - event.timestamp < SECURITY_CONFIG.securityEventLimits.window
  );

  // Check for suspicious activity
  if (activity.events.length > SECURITY_CONFIG.suspiciousRequestThreshold) {
    req.securityContext.threats.push({
      type: 'rate_limit',
      severity: 'high',
      message: 'Suspicious request frequency detected',
      data: { requestCount: activity.events.length }
    });
    req.securityContext.riskScore += 60;
  }
}

/**
 * Check against known threat databases
 */
function checkKnownThreats(req, res) {
  const { ip } = req.securityContext;

  // In production, this would check against threat intelligence feeds
  // For now, we'll check against a simple blacklist
  const knownMaliciousIPs = [
    '127.0.0.1', // Example - never block localhost in production
  ];

  if (knownMaliciousIPs.includes(ip) && ip !== '127.0.0.1') {
    req.securityContext.threats.push({
      type: 'known_threat',
      severity: 'critical',
      message: 'Request from known malicious IP address'
    });
    req.securityContext.riskScore += 100;
  }
}

/**
 * Check device fingerprint for anomalies
 */
function checkDeviceFingerprint(req, res) {
  const fingerprint = {
    userAgent: req.get('User-Agent'),
    acceptLanguage: req.get('Accept-Language'),
    acceptEncoding: req.get('Accept-Encoding'),
    connection: req.get('Connection')
  };

  // Store fingerprint for authenticated users
  if (req.user && req.user.id) {
    const userId = req.user.id;
    if (!securityTracker.userSessions.has(userId)) {
      securityTracker.userSessions.set(userId, { devices: [], locations: [] });
    }

    const userSession = securityTracker.userSessions.get(userId);

    // Check for new device
    const isNewDevice = !userSession.devices.some(device =>
      device.userAgent === fingerprint.userAgent
    );

    if (isNewDevice) {
      userSession.devices.push({
        ...fingerprint,
        firstSeen: new Date().toISOString(),
        ip: req.securityContext.ip
      });

      req.securityContext.threats.push({
        type: 'new_device',
        severity: 'medium',
        message: 'New device detected for user',
        data: { deviceCount: userSession.devices.length }
      });
      req.securityContext.riskScore += 15;
    }
  }
}

/**
 * Check user location history
 */
function checkUserLocationHistory(req) {
  const userId = req.user.id;
  const currentLocation = req.securityContext.location;

  if (!securityTracker.userSessions.has(userId)) {
    securityTracker.userSessions.set(userId, { devices: [], locations: [] });
  }

  const userSession = securityTracker.userSessions.get(userId);

  // Check for new location
  const isNewLocation = !userSession.locations.some(loc =>
    loc.country === currentLocation.country && loc.city === currentLocation.city
  );

  if (isNewLocation) {
    userSession.locations.push({
      ...currentLocation,
      firstSeen: new Date().toISOString(),
      ip: req.securityContext.ip
    });

    req.securityContext.threats.push({
      type: 'new_location',
      severity: 'medium',
      message: 'New location detected for user',
      data: {
        country: currentLocation.country,
        city: currentLocation.city,
        locationCount: userSession.locations.length
      }
    });
    req.securityContext.riskScore += 20;
  }

  // Check for impossible travel (multiple locations in short time)
  const recentLocations = userSession.locations.filter(
    loc => Date.now() - new Date(loc.firstSeen).getTime() < SECURITY_CONFIG.newLocationThreshold
  );

  if (recentLocations.length > 2) {
    req.securityContext.threats.push({
      type: 'impossible_travel',
      severity: 'high',
      message: 'Impossible travel detected - multiple locations in short time',
      data: { locations: recentLocations.length }
    });
    req.securityContext.riskScore += 40;
  }
}

/**
 * Calculate overall risk score
 */
function calculateRiskScore(req) {
  let baseScore = req.securityContext.riskScore;

  // Adjust score based on endpoint sensitivity
  const sensitiveEndpoints = [
    '/api/auth/',
    '/api/admin/',
    '/api/billing/',
    '/api/patients/',
    '/api/analytics/'
  ];

  const isSensitiveEndpoint = sensitiveEndpoints.some(endpoint =>
    req.url.startsWith(endpoint)
  );

  if (isSensitiveEndpoint) {
    baseScore *= 1.5; // Increase risk for sensitive endpoints
  }

  // Adjust score based on HTTP method
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
    baseScore *= 1.2; // Increase risk for write operations
  }

  // Cap the score at 100
  req.securityContext.riskScore = Math.min(Math.round(baseScore), 100);
}

/**
 * Get security statistics
 */
export const getSecurityStats = () => {
  const stats = {
    failedLogins: securityTracker.failedLogins.size,
    suspiciousIPs: securityTracker.suspiciousActivity.size,
    activeUserSessions: securityTracker.userSessions.size,
    securityEvents: securityTracker.securityEvents.size,
    timestamp: new Date().toISOString()
  };

  return stats;
};

/**
 * Track failed login attempt
 */
export const trackFailedLogin = (ip, userAgent, userId = null) => {
  if (!securityTracker.failedLogins.has(ip)) {
    securityTracker.failedLogins.set(ip, { count: 0, lastAttempt: null, blocked: false });
  }

  const loginTracker = securityTracker.failedLogins.get(ip);
  loginTracker.count++;
  loginTracker.lastAttempt = new Date().toISOString();

  if (loginTracker.count >= SECURITY_CONFIG.maxFailedLoginAttempts) {
    loginTracker.blocked = true;
  }

  logger.security('Failed login attempt', 'medium', {
    ip,
    userAgent,
    userId,
    attemptCount: loginTracker.count,
    blocked: loginTracker.blocked,
    timestamp: new Date().toISOString()
  });
};

/**
 * Clear failed login attempts (on successful login)
 */
export const clearFailedLogins = (ip) => {
  if (securityTracker.failedLogins.has(ip)) {
    securityTracker.failedLogins.delete(ip);
    logger.security('Failed login attempts cleared', 'low', { ip });
  }
};

/**
 * Check if IP is blocked due to failed logins
 */
export const isIPBlocked = (ip) => {
  const loginTracker = securityTracker.failedLogins.get(ip);
  return loginTracker ? loginTracker.blocked : false;
};

export default {
  securityMiddleware,
  getSecurityStats,
  trackFailedLogin,
  clearFailedLogins,
  isIPBlocked,
  SECURITY_CONFIG
};