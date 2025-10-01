import geoip from 'geoip-lite';
import useragent from 'express-useragent';

/**
 * Extract comprehensive client information from request
 */
export const getClientInfo = req => {
  const ua = useragent.parse(req.headers['user-agent'] || '');

  // Get IP address (considering proxies and load balancers)
  const ip_address = req.headers['x-forwarded-for']?.split(',')[0] ||
                    req.headers['x-real-ip'] ||
                    req.connection.remoteAddress ||
                    req.socket.remoteAddress ||
                    req.ip ||
                    'unknown';

  return {
    // IP and Network Info
    ip_address: ip_address.replace('::ffff:', ''), // Clean IPv4-mapped IPv6 addresses
    forwarded_for: req.headers['x-forwarded-for'],
    real_ip: req.headers['x-real-ip'],

    // Browser and Device Info
    user_agent: req.headers['user-agent'] || 'unknown',
    browser: ua.browser || 'unknown',
    browser_version: ua.version || 'unknown',
    os: ua.os || 'unknown',
    platform: ua.platform || 'unknown',
    device_type: getDeviceType(ua),
    is_mobile: ua.isMobile || false,
    is_tablet: ua.isTablet || false,
    is_desktop: ua.isDesktop || false,
    is_bot: ua.isBot || false,

    // Security Headers
    accept_language: req.headers['accept-language'],
    accept_encoding: req.headers['accept-encoding'],
    dnt: req.headers['dnt'], // Do Not Track
    sec_fetch_site: req.headers['sec-fetch-site'],
    sec_fetch_mode: req.headers['sec-fetch-mode'],

    // Connection Info
    connection: req.headers['connection'],
    upgrade_insecure_requests: req.headers['upgrade-insecure-requests'],

    // Custom Headers
    request_id: req.headers['x-request-id'],
    client_version: req.headers['x-client-version'],
    api_version: req.headers['x-api-version'],

    // Timestamp
    timestamp: new Date().toISOString()
  };
};

/**
 * Get location information from IP address
 */
export const getLocationFromIP = async ip_address => {
  try {
    // Skip private/local IP addresses
    if (isPrivateIP(ip_address) || ip_address === 'unknown') {
      return {
        country: 'unknown',
        region: 'unknown',
        city: 'unknown',
        timezone: 'unknown',
        coordinates: null,
        is_private_ip: true
      };
    }

    const geo = geoip.lookup(ip_address);

    if (!geo) {
      return {
        country: 'unknown',
        region: 'unknown',
        city: 'unknown',
        timezone: 'unknown',
        coordinates: null,
        lookup_failed: true
      };
    }

    return {
      country: geo.country || 'unknown',
      region: geo.region || 'unknown',
      city: geo.city || 'unknown',
      timezone: geo.timezone || 'unknown',
      coordinates: geo.ll ? {
        latitude: geo.ll[0],
        longitude: geo.ll[1]
      } : null,
      postal_code: geo.zip || null,
      metro_code: geo.metro || null,
      area_code: geo.area || null,
      is_private_ip: false,
      lookup_successful: true
    };

  } catch (error) {
    return {
      country: 'unknown',
      region: 'unknown',
      city: 'unknown',
      timezone: 'unknown',
      coordinates: null,
      error: error.message,
      lookup_failed: true
    };
  }
};

/**
 * Determine device type from user agent
 */
const getDeviceType = ua => {
  if (ua.isBot) {
    return 'bot';
  }
  if (ua.isMobile) {
    return 'mobile';
  }
  if (ua.isTablet) {
    return 'tablet';
  }
  if (ua.isDesktop) {
    return 'desktop';
  }
  return 'unknown';
};

/**
 * Check if IP address is private/local
 */
const isPrivateIP = ip => {
  if (!ip || ip === 'unknown') {
    return true;
  }

  // IPv4 private ranges
  const privateIPv4Ranges = [
    /^10\./,
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
    /^192\.168\./,
    /^127\./,
    /^169\.254\./,
    /^0\./
  ];

  // IPv6 private ranges
  const privateIPv6Ranges = [
    /^::1$/,
    /^fc00:/,
    /^fd00:/,
    /^fe80:/
  ];

  return privateIPv4Ranges.some(range => range.test(ip)) ||
         privateIPv6Ranges.some(range => range.test(ip));
};

/**
 * Generate device fingerprint for security analysis
 */
export const generateDeviceFingerprint = clientInfo => {
  const fingerprint_data = [
    clientInfo.user_agent,
    clientInfo.accept_language,
    clientInfo.accept_encoding,
    clientInfo.browser,
    clientInfo.os,
    clientInfo.platform
  ].filter(Boolean).join('|');

  // Simple hash function (in production, use crypto.createHash)
  let hash = 0;
  for (let i = 0; i < fingerprint_data.length; i++) {
    const char = fingerprint_data.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }

  return `fp_${Math.abs(hash).toString(36)}`;
};

/**
 * Analyze client for potential security risks
 */
export const analyzeSecurityRisk = (clientInfo, location) => {
  const risks = [];
  let risk_score = 0;

  // Bot detection
  if (clientInfo.is_bot) {
    risks.push('automated_client');
    risk_score += 30;
  }

  // Suspicious user agent
  if (!clientInfo.user_agent ||
      clientInfo.user_agent === 'unknown' ||
      clientInfo.user_agent.length < 10) {
    risks.push('suspicious_user_agent');
    risk_score += 20;
  }

  // Missing security headers
  if (!clientInfo.sec_fetch_site) {
    risks.push('missing_security_headers');
    risk_score += 10;
  }

  // Tor or VPN detection (basic)
  if (location.country === 'T1' || // Tor exit nodes often have this country code
      location.city === 'unknown' && location.country !== 'unknown') {
    risks.push('potential_proxy_vpn');
    risk_score += 15;
  }

  // Old browser versions (basic check)
  if (clientInfo.browser_version &&
      parseFloat(clientInfo.browser_version) < 60) { // Very old browser
    risks.push('outdated_browser');
    risk_score += 5;
  }

  // Geographic risk (if accessing from unexpected locations)
  // This would be enhanced with organization's typical access patterns
  if (location.country === 'unknown') {
    risks.push('unknown_location');
    risk_score += 10;
  }

  return {
    risk_score,
    risk_level: getRiskLevel(risk_score),
    risks,
    timestamp: new Date().toISOString()
  };
};

/**
 * Convert numeric risk score to risk level
 */
const getRiskLevel = score => {
  if (score >= 50) {
    return 'high';
  }
  if (score >= 30) {
    return 'medium';
  }
  if (score >= 15) {
    return 'low';
  }
  return 'minimal';
};

/**
 * Track session analytics
 */
export const trackSessionAnalytics = (req, sessionData = {}) => {
  const clientInfo = getClientInfo(req);
  const timestamp = new Date().toISOString();

  return {
    session_id: sessionData.session_id,
    user_id: req.user?.id,
    org_id: req.organization?.id,

    // Client Information
    client_info: clientInfo,

    // Session Metrics
    session_start: sessionData.session_start || timestamp,
    last_activity: timestamp,
    page_views: sessionData.page_views || 1,
    api_calls: sessionData.api_calls || 1,

    // Engagement Metrics
    time_on_site: sessionData.time_on_site || 0,
    features_used: sessionData.features_used || [],
    errors_encountered: sessionData.errors_encountered || 0,

    // Performance Metrics
    avg_response_time: sessionData.avg_response_time || 0,
    slow_requests: sessionData.slow_requests || 0,

    // Security Metrics
    security_events: sessionData.security_events || [],
    login_attempts: sessionData.login_attempts || 0,

    timestamp
  };
};

/**
 * Performance monitoring for client requests
 */
export const trackPerformanceMetrics = (req, timing_data) => {
  const client_info = getClientInfo(req);

  return {
    request_id: req.requestId || req.headers['x-request-id'],
    user_id: req.user?.id,
    org_id: req.organization?.id,

    // Request Information
    method: req.method,
    endpoint: req.path,
    query_params: Object.keys(req.query).length,
    body_size: req.headers['content-length'] || 0,

    // Client Information
    browser: client_info.browser,
    device_type: client_info.device_type,
    connection_type: client_info.connection,

    // Performance Timing
    total_time: timing_data.total_time,
    database_time: timing_data.database_time || 0,
    auth_time: timing_data.auth_time || 0,
    processing_time: timing_data.processing_time || 0,

    // Performance Categories
    is_slow: timing_data.total_time > 1000,
    is_very_slow: timing_data.total_time > 3000,

    timestamp: new Date().toISOString()
  };
};

/**
 * Generate comprehensive analytics report
 */
export const generateAnalyticsReport = (req, response_data = {}) => {
  const client_info = getClientInfo(req);
  const performance_category = response_data.timing_ms < 100 ? 'fast' :
    response_data.timing_ms < 500 ? 'moderate' : 'slow';

  return {
    // Request Identification
    request_id: req.requestId,
    timestamp: new Date().toISOString(),

    // User Context
    user_id: req.user?.id,
    org_id: req.organization?.id,
    subscription_tier: req.organization?.subscription_tier,

    // Request Details
    method: req.method,
    endpoint: req.path,
    status_code: response_data.status_code,
    response_size: response_data.response_size,

    // Client Analytics
    client_info,

    // Performance Metrics
    timing_ms: response_data.timing_ms,
    performance_category,

    // Feature Usage
    feature_flag: req.authorizedFeature,
    features_accessed: response_data.features_accessed || [],

    // Business Metrics
    revenue_impact: response_data.revenue_impact || 0,
    conversion_event: response_data.conversion_event,

    // Error Information
    error_type: response_data.error_type,
    error_message: response_data.error_message
  };
};

export default {
  getClientInfo,
  getLocationFromIP,
  generateDeviceFingerprint,
  analyzeSecurityRisk,
  trackSessionAnalytics,
  trackPerformanceMetrics,
  generateAnalyticsReport
};
