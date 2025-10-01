/**
 * ENTERPRISE PERFORMANCE MONITORING MIDDLEWARE
 *
 * Comprehensive performance monitoring, bottleneck detection,
 * and optimization recommendations for the medical platform.
 */

import { createLogger } from '../utils/logger.js';

const logger = createLogger('performance');

// Performance thresholds (in milliseconds)
const PERFORMANCE_THRESHOLDS = {
  excellent: 100,
  good: 300,
  acceptable: 1000,
  slow: 3000,
  critical: 10000
};

// Track request performance metrics
const performanceMetrics = {
  totalRequests: 0,
  averageResponseTime: 0,
  slowRequests: 0,
  errorRequests: 0,
  requestsPerMinute: [],
  lastMinuteStart: Date.now()
};

/**
 * Performance monitoring middleware
 */
export const performanceMiddleware = (req, res, next) => {
  const startTime = performance.now();
  const startCpuUsage = process.cpuUsage();
  const startMemory = process.memoryUsage();

  // Track request start
  req.performanceStart = startTime;
  req.startCpuUsage = startCpuUsage;
  req.startMemory = startMemory;

  // Increment request counter
  performanceMetrics.totalRequests++;

  // Track requests per minute
  const now = Date.now();
  if (now - performanceMetrics.lastMinuteStart > 60000) {
    performanceMetrics.requestsPerMinute.push({
      timestamp: now,
      count: performanceMetrics.totalRequests
    });

    // Keep only last 60 minutes
    if (performanceMetrics.requestsPerMinute.length > 60) {
      performanceMetrics.requestsPerMinute.shift();
    }

    performanceMetrics.lastMinuteStart = now;
  }

  // Override res.end to capture performance metrics
  const originalEnd = res.end;
  res.end = function(...args) {
    const endTime = performance.now();
    const endCpuUsage = process.cpuUsage(startCpuUsage);
    const endMemory = process.memoryUsage();

    const responseTime = endTime - startTime;
    const cpuTime = (endCpuUsage.user + endCpuUsage.system) / 1000; // Convert to milliseconds
    const memoryDelta = endMemory.heapUsed - startMemory.heapUsed;

    // Update average response time
    performanceMetrics.averageResponseTime =
      (performanceMetrics.averageResponseTime * (performanceMetrics.totalRequests - 1) + responseTime) /
      performanceMetrics.totalRequests;

    // Determine performance category
    let performanceCategory = 'excellent';
    let performanceEmoji = '🟢';

    if (responseTime > PERFORMANCE_THRESHOLDS.critical) {
      performanceCategory = 'critical';
      performanceEmoji = '🔴';
      performanceMetrics.slowRequests++;
    } else if (responseTime > PERFORMANCE_THRESHOLDS.slow) {
      performanceCategory = 'slow';
      performanceEmoji = '🟠';
      performanceMetrics.slowRequests++;
    } else if (responseTime > PERFORMANCE_THRESHOLDS.acceptable) {
      performanceCategory = 'acceptable';
      performanceEmoji = '🟡';
    } else if (responseTime > PERFORMANCE_THRESHOLDS.good) {
      performanceCategory = 'good';
      performanceEmoji = '🟢';
    }

    // Log performance metrics
    const performanceData = {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      responseTime: Math.round(responseTime * 100) / 100,
      cpuTime: Math.round(cpuTime * 100) / 100,
      memoryDelta: Math.round(memoryDelta / 1024), // KB
      performanceCategory,
      performanceEmoji,
      userId: req.user?.id,
      orgId: req.headers['x-org-id'],
      requestId: req.requestId,
      userAgent: req.get('User-Agent'),
      ip: req.ip
    };

    // Set performance headers
    res.setHeader('X-Performance-Category', performanceCategory);
    res.setHeader('X-CPU-Time', `${Math.round(cpuTime * 100) / 100}ms`);
    res.setHeader('X-Memory-Delta', `${Math.round(memoryDelta / 1024)}KB`);

    // Log based on performance category
    if (performanceCategory === 'critical' || performanceCategory === 'slow') {
      logger.warn(`${performanceEmoji} Slow request detected`, performanceData);

      // Generate performance recommendations
      const recommendations = generatePerformanceRecommendations(performanceData);
      if (recommendations.length > 0) {
        logger.info('Performance recommendations', {
          ...performanceData,
          recommendations
        });
      }
    } else if (performanceCategory === 'acceptable') {
      logger.info(`${performanceEmoji} Acceptable performance`, performanceData);
    } else {
      logger.debug(`${performanceEmoji} Good performance`, performanceData);
    }

    // Track error requests
    if (res.statusCode >= 400) {
      performanceMetrics.errorRequests++;
    }

    // Add performance metrics to request for potential use in other middleware
    req.performanceMetrics = performanceData;

    originalEnd.apply(this, args);
  };

  next();
};

/**
 * Generate performance optimization recommendations
 */
function generatePerformanceRecommendations(performanceData) {
  const recommendations = [];

  // Response time recommendations
  if (performanceData.responseTime > PERFORMANCE_THRESHOLDS.critical) {
    recommendations.push({
      type: 'response_time',
      severity: 'critical',
      message: 'Response time is critically slow. Consider database query optimization, caching, or request throttling.',
      action: 'immediate_optimization_required'
    });
  } else if (performanceData.responseTime > PERFORMANCE_THRESHOLDS.slow) {
    recommendations.push({
      type: 'response_time',
      severity: 'high',
      message: 'Response time is slow. Consider optimizing database queries or implementing caching.',
      action: 'optimization_recommended'
    });
  }

  // CPU usage recommendations
  if (performanceData.cpuTime > 1000) { // 1 second
    recommendations.push({
      type: 'cpu_usage',
      severity: 'high',
      message: 'High CPU usage detected. Consider optimizing algorithms or moving to background processing.',
      action: 'cpu_optimization_needed'
    });
  }

  // Memory usage recommendations
  if (Math.abs(performanceData.memoryDelta) > 50 * 1024) { // 50MB
    recommendations.push({
      type: 'memory_usage',
      severity: 'medium',
      message: 'High memory allocation detected. Consider optimizing data structures or implementing streaming.',
      action: 'memory_optimization_suggested'
    });
  }

  // Endpoint-specific recommendations
  if (performanceData.url.includes('/api/analytics') && performanceData.responseTime > 2000) {
    recommendations.push({
      type: 'endpoint_specific',
      severity: 'medium',
      message: 'Analytics endpoints are slow. Consider implementing result caching or pagination.',
      action: 'analytics_optimization'
    });
  }

  if (performanceData.url.includes('/api/ocr') && performanceData.responseTime > 5000) {
    recommendations.push({
      type: 'endpoint_specific',
      severity: 'medium',
      message: 'OCR processing is slow. Consider background processing or chunked uploads.',
      action: 'ocr_optimization'
    });
  }

  return recommendations;
}

/**
 * Get current performance statistics
 */
export const getPerformanceStats = () => {
  const currentMemory = process.memoryUsage();
  const currentCpu = process.cpuUsage();

  return {
    requests: {
      total: performanceMetrics.totalRequests,
      averageResponseTime: Math.round(performanceMetrics.averageResponseTime * 100) / 100,
      slowRequests: performanceMetrics.slowRequests,
      errorRequests: performanceMetrics.errorRequests,
      slowRequestPercentage: performanceMetrics.totalRequests > 0 ?
        Math.round((performanceMetrics.slowRequests / performanceMetrics.totalRequests) * 10000) / 100 : 0
    },
    system: {
      uptime: process.uptime(),
      memory: {
        used: Math.round(currentMemory.heapUsed / 1024 / 1024),
        total: Math.round(currentMemory.heapTotal / 1024 / 1024),
        rss: Math.round(currentMemory.rss / 1024 / 1024),
        external: Math.round(currentMemory.external / 1024 / 1024)
      },
      cpu: {
        user: Math.round(currentCpu.user / 1000),
        system: Math.round(currentCpu.system / 1000)
      }
    },
    thresholds: PERFORMANCE_THRESHOLDS,
    requestsPerMinute: performanceMetrics.requestsPerMinute.slice(-10), // Last 10 minutes
    timestamp: new Date().toISOString()
  };
};

/**
 * Performance monitoring endpoint middleware
 */
export const performanceStatsEndpoint = (req, res) => {
  const startTime = performance.now();

  try {
    const stats = getPerformanceStats();
    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.info('Performance stats requested', {
      requestId: req.requestId,
      responseTime,
      userId: req.user?.id,
      orgId: req.headers['x-org-id']
    });

    res.status(200).json({
      ...stats,
      responseTime
    });
  } catch (error) {
    const responseTime = Math.round((performance.now() - startTime) * 100) / 100;

    logger.error('Performance stats error', {
      error: error.message,
      responseTime,
      requestId: req.requestId
    });

    res.status(500).json({
      error: 'Failed to get performance statistics',
      responseTime
    });
  }
};

/**
 * Reset performance metrics (for testing or maintenance)
 */
export const resetPerformanceMetrics = () => {
  performanceMetrics.totalRequests = 0;
  performanceMetrics.averageResponseTime = 0;
  performanceMetrics.slowRequests = 0;
  performanceMetrics.errorRequests = 0;
  performanceMetrics.requestsPerMinute = [];
  performanceMetrics.lastMinuteStart = Date.now();

  logger.info('Performance metrics reset', {
    timestamp: new Date().toISOString()
  });
};

export default {
  performanceMiddleware,
  getPerformanceStats,
  performanceStatsEndpoint,
  resetPerformanceMetrics,
  PERFORMANCE_THRESHOLDS
};