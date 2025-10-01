/**
 * ENTERPRISE DEBUG MIDDLEWARE
 *
 * Comprehensive debugging and development utilities for the medical platform.
 * Provides detailed request/response debugging, performance profiling,
 * and development-time diagnostics.
 */

import { createLogger } from '../utils/logger.js';
import util from 'util';

const logger = createLogger('debug');

// Debug configuration
const DEBUG_CONFIG = {
  // Enable/disable debug features based on environment
  enabled: process.env.NODE_ENV === 'development' || process.env.DEBUG_MODE === 'true',

  // Debug levels
  levels: {
    MINIMAL: 'minimal',     // Basic request/response info
    STANDARD: 'standard',   // Standard debugging
    VERBOSE: 'verbose',     // Detailed debugging
    FULL: 'full'           // Complete debugging with data dumps
  },

  // Current debug level
  level: process.env.DEBUG_LEVEL || 'standard',

  // Feature toggles
  features: {
    requestDump: process.env.DEBUG_REQUEST_DUMP === 'true',
    responseDump: process.env.DEBUG_RESPONSE_DUMP === 'true',
    performanceProfiling: process.env.DEBUG_PERFORMANCE === 'true',
    memoryTracking: process.env.DEBUG_MEMORY === 'true',
    sqlQueryLogging: process.env.DEBUG_SQL === 'true',
    featureFlagDebugging: process.env.DEBUG_FEATURE_FLAGS === 'true',
    securityDebugging: process.env.DEBUG_SECURITY === 'true'
  },

  // Data sanitization (remove sensitive data from logs)
  sanitizeData: true,

  // Max data size to log (in characters)
  maxDataSize: parseInt(process.env.DEBUG_MAX_DATA_SIZE) || 10000
};

// Debug state tracking
const debugState = {
  requests: new Map(), // requestId -> debug data
  performance: new Map(), // requestId -> performance markers
  memory: new Map(), // requestId -> memory snapshots
  errors: new Map() // requestId -> error details
};

/**
 * Main debug middleware
 */
export const debugMiddleware = (req, res, next) => {
  // Skip if debugging is disabled
  if (!DEBUG_CONFIG.enabled) {
    return next();
  }

  const startTime = performance.now();
  const startMemory = process.memoryUsage();

  // Initialize debug context
  req.debugContext = {
    requestId: req.requestId || `debug_${Date.now()}`,
    startTime,
    startMemory,
    checkpoints: [],
    logs: [],
    level: DEBUG_CONFIG.level
  };

  // Store request debug data
  debugState.requests.set(req.debugContext.requestId, {
    method: req.method,
    url: req.url,
    headers: sanitizeHeaders(req.headers),
    query: sanitizeData(req.query),
    body: sanitizeData(req.body),
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  });

  // Add debug helpers to request object
  req.debug = createDebugHelpers(req);

  // Log request start
  if (shouldLog('standard')) {
    logger.debug('🚀 Request started', {
      requestId: req.debugContext.requestId,
      method: req.method,
      url: req.url,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      level: 'request_start'
    });
  }

  // Detailed request dump
  if (DEBUG_CONFIG.features.requestDump && shouldLog('verbose')) {
    logger.debug('📋 Request dump', {
      requestId: req.debugContext.requestId,
      requestData: debugState.requests.get(req.debugContext.requestId),
      level: 'request_dump'
    });
  }

  // Override res.end to capture response data
  const originalEnd = res.end;
  res.end = function(chunk, encoding) {
    const endTime = performance.now();
    const endMemory = process.memoryUsage();
    const responseTime = endTime - startTime;

    // Calculate memory delta
    const memoryDelta = {
      rss: endMemory.rss - startMemory.rss,
      heapTotal: endMemory.heapTotal - startMemory.heapTotal,
      heapUsed: endMemory.heapUsed - startMemory.heapUsed,
      external: endMemory.external - startMemory.external
    };

    // Store response debug data
    const responseData = {
      statusCode: res.statusCode,
      headers: sanitizeHeaders(res.getHeaders()),
      responseTime: Math.round(responseTime * 100) / 100,
      memoryDelta,
      body: chunk ? sanitizeData(chunk.toString()) : null
    };

    // Log response completion
    if (shouldLog('standard')) {
      logger.debug('✅ Request completed', {
        requestId: req.debugContext.requestId,
        statusCode: res.statusCode,
        responseTime: responseData.responseTime,
        memoryDelta: formatMemoryDelta(memoryDelta),
        level: 'request_complete'
      });
    }

    // Detailed response dump
    if (DEBUG_CONFIG.features.responseDump && shouldLog('verbose')) {
      logger.debug('📤 Response dump', {
        requestId: req.debugContext.requestId,
        responseData,
        level: 'response_dump'
      });
    }

    // Performance profiling
    if (DEBUG_CONFIG.features.performanceProfiling) {
      logPerformanceProfiling(req, responseData);
    }

    // Log debug checkpoints
    if (req.debugContext.checkpoints.length > 0 && shouldLog('verbose')) {
      logger.debug('🎯 Debug checkpoints', {
        requestId: req.debugContext.requestId,
        checkpoints: req.debugContext.checkpoints,
        level: 'checkpoints'
      });
    }

    // Log accumulated debug messages
    if (req.debugContext.logs.length > 0 && shouldLog('verbose')) {
      logger.debug('📝 Debug logs', {
        requestId: req.debugContext.requestId,
        logs: req.debugContext.logs,
        level: 'debug_logs'
      });
    }

    // Memory tracking
    if (DEBUG_CONFIG.features.memoryTracking) {
      logMemoryTracking(req, memoryDelta);
    }

    // Feature flag debugging
    if (DEBUG_CONFIG.features.featureFlagDebugging && req.featureFlags) {
      logFeatureFlagDebugging(req);
    }

    // Security debugging
    if (DEBUG_CONFIG.features.securityDebugging && req.securityContext) {
      logSecurityDebugging(req);
    }

    // Clean up debug state
    debugState.requests.delete(req.debugContext.requestId);
    debugState.performance.delete(req.debugContext.requestId);
    debugState.memory.delete(req.debugContext.requestId);

    originalEnd.call(this, chunk, encoding);
  };

  next();
};

/**
 * Create debug helper functions for request object
 */
function createDebugHelpers(req) {
  return {
    // Add a debug checkpoint
    checkpoint: (name, data = {}) => {
      const checkpoint = {
        name,
        timestamp: performance.now() - req.debugContext.startTime,
        data: sanitizeData(data)
      };
      req.debugContext.checkpoints.push(checkpoint);

      if (shouldLog('verbose')) {
        logger.debug(`🎯 Checkpoint: ${name}`, {
          requestId: req.debugContext.requestId,
          checkpoint,
          level: 'checkpoint'
        });
      }
    },

    // Log a debug message
    log: (message, data = {}) => {
      const logEntry = {
        message,
        timestamp: performance.now() - req.debugContext.startTime,
        data: sanitizeData(data)
      };
      req.debugContext.logs.push(logEntry);

      if (shouldLog('verbose')) {
        logger.debug(`📝 ${message}`, {
          requestId: req.debugContext.requestId,
          logEntry,
          level: 'debug_log'
        });
      }
    },

    // Profile a function execution
    profile: async (name, fn) => {
      const startTime = performance.now();
      const startMemory = process.memoryUsage();

      try {
        const result = await fn();
        const endTime = performance.now();
        const endMemory = process.memoryUsage();

        const profileData = {
          name,
          duration: Math.round((endTime - startTime) * 100) / 100,
          memoryDelta: {
            heapUsed: endMemory.heapUsed - startMemory.heapUsed,
            external: endMemory.external - startMemory.external
          }
        };

        req.debug.checkpoint(`profile_${name}`, profileData);
        return result;
      } catch (error) {
        req.debug.log(`Profile error in ${name}`, { error: error.message });
        throw error;
      }
    },

    // Dump current state
    dump: (label = 'state') => {
      if (shouldLog('full')) {
        logger.debug(`💾 State dump: ${label}`, {
          requestId: req.debugContext.requestId,
          state: {
            url: req.url,
            method: req.method,
            headers: sanitizeHeaders(req.headers),
            query: sanitizeData(req.query),
            body: sanitizeData(req.body),
            user: sanitizeData(req.user),
            featureFlags: req.featureFlags,
            securityContext: req.securityContext
          },
          level: 'state_dump'
        });
      }
    },

    // Time a specific operation
    time: (label) => {
      const startTime = performance.now();
      return {
        end: () => {
          const duration = Math.round((performance.now() - startTime) * 100) / 100;
          req.debug.log(`⏱️ ${label}`, { duration });
          return duration;
        }
      };
    }
  };
}

/**
 * Log performance profiling data
 */
function logPerformanceProfiling(req, responseData) {
  const profiling = {
    requestId: req.debugContext.requestId,
    url: req.url,
    method: req.method,
    responseTime: responseData.responseTime,
    statusCode: responseData.statusCode,
    memoryUsage: formatMemoryDelta(responseData.memoryDelta),
    checkpoints: req.debugContext.checkpoints,
    performanceCategory: categorizePerformance(responseData.responseTime)
  };

  logger.debug('⚡ Performance profile', {
    ...profiling,
    level: 'performance'
  });
}

/**
 * Log memory tracking data
 */
function logMemoryTracking(req, memoryDelta) {
  const memoryMB = {
    rss: Math.round(memoryDelta.rss / 1024 / 1024 * 100) / 100,
    heapTotal: Math.round(memoryDelta.heapTotal / 1024 / 1024 * 100) / 100,
    heapUsed: Math.round(memoryDelta.heapUsed / 1024 / 1024 * 100) / 100,
    external: Math.round(memoryDelta.external / 1024 / 1024 * 100) / 100
  };

  // Alert on high memory usage
  if (Math.abs(memoryMB.heapUsed) > 50) { // 50MB threshold
    logger.warn('🧠 High memory usage detected', {
      requestId: req.debugContext.requestId,
      memoryDelta: memoryMB,
      level: 'memory_warning'
    });
  } else if (shouldLog('verbose')) {
    logger.debug('🧠 Memory tracking', {
      requestId: req.debugContext.requestId,
      memoryDelta: memoryMB,
      level: 'memory_tracking'
    });
  }
}

/**
 * Log feature flag debugging data
 */
function logFeatureFlagDebugging(req) {
  logger.debug('🚩 Feature flags debug', {
    requestId: req.debugContext.requestId,
    featureFlags: {
      enabled: req.featureFlags.enabled,
      disabled: req.featureFlags.disabled,
      subscription: req.featureFlags.subscription,
      count: req.featureFlags.enabled.length
    },
    level: 'feature_flags'
  });
}

/**
 * Log security debugging data
 */
function logSecurityDebugging(req) {
  logger.debug('🔒 Security debug', {
    requestId: req.debugContext.requestId,
    security: {
      riskScore: req.securityContext.riskScore,
      threats: req.securityContext.threats,
      location: req.securityContext.location,
      userAgent: req.securityContext.userAgent
    },
    level: 'security'
  });
}

/**
 * Helper functions
 */

function shouldLog(level) {
  const levels = ['minimal', 'standard', 'verbose', 'full'];
  const currentLevelIndex = levels.indexOf(DEBUG_CONFIG.level);
  const targetLevelIndex = levels.indexOf(level);
  return currentLevelIndex >= targetLevelIndex;
}

function sanitizeData(data) {
  if (!DEBUG_CONFIG.sanitizeData || !data) {
    return data;
  }

  // Convert to string for processing
  let dataStr = typeof data === 'string' ? data : JSON.stringify(data);

  // Limit size
  if (dataStr.length > DEBUG_CONFIG.maxDataSize) {
    dataStr = dataStr.substring(0, DEBUG_CONFIG.maxDataSize) + '... [truncated]';
  }

  // Remove sensitive patterns
  const sensitivePatterns = [
    /password["']?\s*[:=]\s*["'][^"']*["']/gi,
    /token["']?\s*[:=]\s*["'][^"']*["']/gi,
    /key["']?\s*[:=]\s*["'][^"']*["']/gi,
    /secret["']?\s*[:=]\s*["'][^"']*["']/gi,
    /authorization["']?\s*[:=]\s*["'][^"']*["']/gi,
    /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g, // Credit card numbers
    /\b\d{3}-\d{2}-\d{4}\b/g // SSN
  ];

  sensitivePatterns.forEach(pattern => {
    dataStr = dataStr.replace(pattern, '[SANITIZED]');
  });

  try {
    return JSON.parse(dataStr);
  } catch {
    return dataStr;
  }
}

function sanitizeHeaders(headers) {
  if (!headers) return headers;

  const sanitized = { ...headers };
  const sensitiveHeaders = ['authorization', 'cookie', 'x-api-key', 'x-auth-token'];

  sensitiveHeaders.forEach(header => {
    if (sanitized[header]) {
      sanitized[header] = '[SANITIZED]';
    }
  });

  return sanitized;
}

function formatMemoryDelta(delta) {
  return {
    rss: `${Math.round(delta.rss / 1024 / 1024 * 100) / 100}MB`,
    heapTotal: `${Math.round(delta.heapTotal / 1024 / 1024 * 100) / 100}MB`,
    heapUsed: `${Math.round(delta.heapUsed / 1024 / 1024 * 100) / 100}MB`,
    external: `${Math.round(delta.external / 1024 / 1024 * 100) / 100}MB`
  };
}

function categorizePerformance(responseTime) {
  if (responseTime < 100) return 'excellent';
  if (responseTime < 300) return 'good';
  if (responseTime < 1000) return 'acceptable';
  if (responseTime < 3000) return 'slow';
  return 'critical';
}

/**
 * Debug route middleware for development endpoints
 */
export const debugRouteMiddleware = (req, res, next) => {
  if (!DEBUG_CONFIG.enabled) {
    return res.status(404).json({ error: 'Debug endpoints not available in production' });
  }

  // Add debug route helpers
  req.debugRoute = {
    getRequests: () => Array.from(debugState.requests.entries()),
    getPerformance: () => Array.from(debugState.performance.entries()),
    getMemory: () => Array.from(debugState.memory.entries()),
    getErrors: () => Array.from(debugState.errors.entries()),
    getConfig: () => DEBUG_CONFIG
  };

  next();
};

/**
 * Get debug statistics
 */
export const getDebugStats = () => {
  return {
    enabled: DEBUG_CONFIG.enabled,
    level: DEBUG_CONFIG.level,
    features: DEBUG_CONFIG.features,
    activeRequests: debugState.requests.size,
    performanceEntries: debugState.performance.size,
    memoryEntries: debugState.memory.size,
    errorEntries: debugState.errors.size,
    timestamp: new Date().toISOString()
  };
};

/**
 * Clear debug state (for testing)
 */
export const clearDebugState = () => {
  debugState.requests.clear();
  debugState.performance.clear();
  debugState.memory.clear();
  debugState.errors.clear();

  logger.debug('Debug state cleared', {
    timestamp: new Date().toISOString(),
    level: 'system'
  });
};

export default {
  debugMiddleware,
  debugRouteMiddleware,
  getDebugStats,
  clearDebugState,
  DEBUG_CONFIG
};