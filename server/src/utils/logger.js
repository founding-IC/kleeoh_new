import winston from 'winston';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Define log levels with numeric priorities
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4
};

// Define colors for each log level
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'white'
};

winston.addColors(colors);

// Custom format for structured logging with performance metrics
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.colorize({ all: true }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf(info => {
    const { timestamp, level, message, ...meta } = info;

    // Calculate performance metrics if timing data is available
    let performanceInfo = '';
    if (meta.timing_ms) {
      const performance = meta.timing_ms < 100 ? '🟢' : meta.timing_ms < 500 ? '🟡' : '🔴';
      performanceInfo = ` ${performance} ${meta.timing_ms}ms`;
    }

    // Format the log entry
    let logEntry = `${timestamp} [${level}]${performanceInfo}: ${message}`;

    // Add structured metadata
    if (Object.keys(meta).length > 0) {
      logEntry += '\n' + JSON.stringify(meta, null, 2);
    }

    return logEntry;
  })
);

// Create the base logger configuration
const createBaseLogger = () => {
  return winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    levels,
    format: logFormat,
    transports: [
      // Console transport for development
      new winston.transports.Console({
        format: winston.format.combine(
          winston.format.colorize(),
          winston.format.simple()
        )
      }),

      // File transport for all logs
      new winston.transports.File({
        filename: path.join(__dirname, '../../logs/all.log'),
        maxsize: 5242880, // 5MB
        maxFiles: 10
      }),

      // Error-only file transport
      new winston.transports.File({
        filename: path.join(__dirname, '../../logs/error.log'),
        level: 'error',
        maxsize: 5242880, // 5MB
        maxFiles: 5
      }),

      // Authentication-specific logs
      new winston.transports.File({
        filename: path.join(__dirname, '../../logs/auth.log'),
        level: 'info',
        maxsize: 10485760, // 10MB
        maxFiles: 20,
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.json(),
          winston.format.printf(info => {
            // Only log authentication-related events
            if (info.user_id || info.org_id || info.event_type?.includes('auth')) {
              return JSON.stringify(info);
            }
            return '';
          })
        )
      }),

      // Performance monitoring logs
      new winston.transports.File({
        filename: path.join(__dirname, '../../logs/performance.log'),
        level: 'info',
        maxsize: 10485760, // 10MB
        maxFiles: 15,
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.json(),
          winston.format.printf(info => {
            // Only log entries with timing information
            if (info.timing_ms || info.timing || info.response_time_ms) {
              return JSON.stringify({
                timestamp: info.timestamp,
                event: info.message,
                timing_ms: info.timing_ms || info.response_time_ms,
                endpoint: info.endpoint,
                method: info.method,
                user_id: info.user_id,
                org_id: info.org_id,
                timing_details: info.timing
              });
            }
            return '';
          })
        )
      }),

      // Security events log
      new winston.transports.File({
        filename: path.join(__dirname, '../../logs/security.log'),
        level: 'warn',
        maxsize: 10485760, // 10MB
        maxFiles: 30,
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.json(),
          winston.format.printf(info => {
            // Log security-related events
            if (info.error_type || info.security_events || info.level === 'warn' || info.level === 'error') {
              return JSON.stringify({
                timestamp: info.timestamp,
                level: info.level,
                message: info.message,
                user_id: info.user_id,
                org_id: info.org_id,
                ip_address: info.ip_address,
                user_agent: info.user_agent,
                error_type: info.error_type,
                security_events: info.security_events,
                endpoint: info.endpoint,
                request_id: info.request_id
              });
            }
            return '';
          })
        )
      })
    ],

    // Handle uncaught exceptions
    exceptionHandlers: [
      new winston.transports.File({
        filename: path.join(__dirname, '../../logs/exceptions.log'),
        maxsize: 5242880, // 5MB
        maxFiles: 5
      })
    ],

    // Handle unhandled promise rejections
    rejectionHandlers: [
      new winston.transports.File({
        filename: path.join(__dirname, '../../logs/rejections.log'),
        maxsize: 5242880, // 5MB
        maxFiles: 5
      })
    ]
  });
};

// Create specialized loggers for different components
export const createLogger = component => {
  const baseLogger = createBaseLogger();

  return {
    error: (message, meta = {}) => {
      baseLogger.error(message, {
        component,
        timestamp: new Date().toISOString(),
        ...meta
      });
    },

    warn: (message, meta = {}) => {
      baseLogger.warn(message, {
        component,
        timestamp: new Date().toISOString(),
        ...meta
      });
    },

    info: (message, meta = {}) => {
      baseLogger.info(message, {
        component,
        timestamp: new Date().toISOString(),
        ...meta
      });
    },

    http: (message, meta = {}) => {
      baseLogger.http(message, {
        component,
        timestamp: new Date().toISOString(),
        ...meta
      });
    },

    debug: (message, meta = {}) => {
      baseLogger.debug(message, {
        component,
        timestamp: new Date().toISOString(),
        ...meta
      });
    },

    // Performance-specific logging
    performance: (operation, timing_ms, meta = {}) => {
      const performanceLevel = timing_ms < 100 ? 'info' : timing_ms < 500 ? 'warn' : 'error';

      baseLogger[performanceLevel](`Performance: ${operation}`, {
        component,
        timing_ms,
        performance_category: timing_ms < 100 ? 'fast' : timing_ms < 500 ? 'moderate' : 'slow',
        timestamp: new Date().toISOString(),
        ...meta
      });
    },

    // Authentication-specific logging
    auth: (event_type, success, meta = {}) => {
      const level = success ? 'info' : 'warn';

      baseLogger[level](`Auth: ${event_type}`, {
        component,
        event_type,
        success,
        timestamp: new Date().toISOString(),
        ...meta
      });
    },

    // Security-specific logging
    security: (event, severity = 'medium', meta = {}) => {
      const level = severity === 'high' ? 'error' : severity === 'medium' ? 'warn' : 'info';

      baseLogger[level](`Security: ${event}`, {
        component,
        security_event: event,
        severity,
        timestamp: new Date().toISOString(),
        ...meta
      });
    },

    // API request/response logging
    api: (method, endpoint, status_code, response_time_ms, meta = {}) => {
      const level = status_code >= 500 ? 'error' : status_code >= 400 ? 'warn' : 'info';

      baseLogger[level](`API: ${method} ${endpoint}`, {
        component,
        method,
        endpoint,
        status_code,
        response_time_ms,
        timestamp: new Date().toISOString(),
        ...meta
      });
    },

    // Database operation logging
    database: (operation, timing_ms, meta = {}) => {
      const level = timing_ms > 1000 ? 'warn' : 'info';

      baseLogger[level](`Database: ${operation}`, {
        component,
        operation,
        timing_ms,
        timestamp: new Date().toISOString(),
        ...meta
      });
    },

    // Feature usage logging
    feature: (feature_flag, user_id, org_id, success = true, meta = {}) => {
      baseLogger.info(`Feature: ${feature_flag}`, {
        component,
        feature_flag,
        user_id,
        org_id,
        success,
        timestamp: new Date().toISOString(),
        ...meta
      });
    }
  };
};

// Analytics logger for business intelligence
export const createAnalyticsLogger = () => {
  return winston.createLogger({
    level: 'info',
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json()
    ),
    transports: [
      new winston.transports.File({
        filename: path.join(__dirname, '../../logs/analytics.log'),
        maxsize: 50485760, // 50MB
        maxFiles: 50
      }),

      // Separate file for user behavior analytics
      new winston.transports.File({
        filename: path.join(__dirname, '../../logs/user-behavior.log'),
        maxsize: 20485760, // 20MB
        maxFiles: 30,
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.json(),
          winston.format.printf(info => {
            if (info.analytics_type === 'user_behavior') {
              return JSON.stringify(info);
            }
            return '';
          })
        )
      }),

      // Separate file for business metrics
      new winston.transports.File({
        filename: path.join(__dirname, '../../logs/business-metrics.log'),
        maxsize: 20485760, // 20MB
        maxFiles: 30,
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.json(),
          winston.format.printf(info => {
            if (info.analytics_type === 'business_metrics') {
              return JSON.stringify(info);
            }
            return '';
          })
        )
      })
    ]
  });
};

// Request logger middleware
export const requestLogger = (req, res, next) => {
  const startTime = Date.now();
  const logger = createLogger('request');

  // Log request start
  logger.http('Request started', {
    method: req.method,
    url: req.url,
    ip: req.ip,
    user_agent: req.get('User-Agent'),
    request_id: req.headers['x-request-id']
  });

  // Override res.end to log response
  const originalEnd = res.end;
  res.end = function(...args) {
    const response_time_ms = Date.now() - startTime;

    logger.api(
      req.method,
      req.url,
      res.statusCode,
      response_time_ms,
      {
        ip: req.ip,
        user_agent: req.get('User-Agent'),
        request_id: req.headers['x-request-id'],
        user_id: req.user?.id,
        org_id: req.organization?.id
      }
    );

    originalEnd.apply(this, args);
  };

  next();
};

// Error logger middleware
export const errorLogger = (err, req, res, next) => {
  const logger = createLogger('error');

  logger.error('Unhandled error', {
    error: err.message,
    stack: err.stack,
    method: req.method,
    url: req.url,
    ip: req.ip,
    user_agent: req.get('User-Agent'),
    request_id: req.headers['x-request-id'],
    user_id: req.user?.id,
    org_id: req.organization?.id
  });

  next(err);
};

// Default logger instance
const defaultLogger = createLogger('default');

// Export individual functions and logger
export const logger = defaultLogger;

// Default export is the logger instance directly
export default defaultLogger;
