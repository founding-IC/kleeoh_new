/**
 * KLEEOH ENTERPRISE MEDICAL PLATFORM - MAIN APPLICATION
 *
 * Enterprise-grade Express.js application with comprehensive logging,
 * debugging, feature flags, and multi-tenant architecture.
 *
 * @version 1.0.0
 * @author Kleeoh Development Team
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';

// Import enterprise utilities and middleware
import { createLogger, requestLogger, errorLogger, createAnalyticsLogger } from './utils/logger.js';
import { initializeDatabase, seedDatabase, healthCheck, getDatabaseStats } from './models/index.js';
import { performanceMiddleware } from './middleware/performance.js';
import { securityMiddleware } from './middleware/security.js';
import { featureFlagMiddleware } from './middleware/featureFlags.js';
import { auditMiddleware } from './middleware/audit.js';
import { debugMiddleware } from './middleware/debug.js';

// Import route handlers
import authRoutes from './routes/auth.js';
import seedRoutes from './routes/seedUsers.js';
import patientRoutes from './routes/patients.js';
import appointmentRoutes from './routes/appointments.js';
import billingRoutes from './routes/billing.js';
import analyticsRoutes from './routes/analytics.js';
import aiRoutes from './routes/ai.js';
import ocrRoutes from './routes/ocr.js';
import qrRoutes from './routes/qr.js';
import telemedicineRoutes from './routes/telemedicine.js';
import reportsRoutes from './routes/reports.js';
import adminRoutes from './routes/admin.js';
import contactRoutes from './routes/contacts.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Initialize enterprise loggers
const logger = createLogger('app');
const analyticsLogger = createAnalyticsLogger();

// Initialize application startup timing
const startupStart = performance.now();
logger.info('🚀 KLEEOH Enterprise Medical Platform - Starting Application', {
  timestamp: new Date().toISOString(),
  environment: NODE_ENV,
  port: PORT,
  nodeVersion: process.version,
  processId: process.pid,
  memoryUsage: {
    rss: Math.round(process.memoryUsage().rss / 1024 / 1024),
    heapTotal: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
    heapUsed: Math.round(process.memoryUsage().heapUsed / 1024 / 1024)
  }
});

/**
 * ENTERPRISE SECURITY & PERFORMANCE MIDDLEWARE STACK
 * Following OWASP security best practices and enterprise performance standards
 */
logger.info('🔒 Configuring enterprise security middleware stack');

// Enhanced Helmet security with enterprise configuration
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ['\'self\''],
      scriptSrc: ['\'self\'', '\'unsafe-inline\'', 'https://cdn.jsdelivr.net', 'https://apis.google.com'],
      styleSrc: ['\'self\'', '\'unsafe-inline\'', 'https://fonts.googleapis.com', 'https://cdn.jsdelivr.net'],
      fontSrc: ['\'self\'', 'https://fonts.gstatic.com', 'https://cdn.jsdelivr.net'],
      imgSrc: ['\'self\'', 'data:', 'https:', 'blob:'],
      connectSrc: ['\'self\'', 'wss:', 'ws:', 'https://api.openai.com', 'https://api.stripe.com'],
      mediaSrc: ['\'self\'', 'blob:', 'data:'],
      frameSrc: ['\'self\'', 'https://js.stripe.com', 'https://checkout.stripe.com'],
      objectSrc: ['\'none\''],
      baseUri: ['\'self\''],
      formAction: ['\'self\'']
    }
  },
  crossOriginEmbedderPolicy: false, // Allow iframe embedding for telemedicine
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

// Enhanced CORS configuration for multi-domain enterprise setup
const corsOptions = {
  origin: (origin, callback) => {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:5173',
      'https://app.kleeoh.com',
      'https://demo.kleeoh.com',
      'https://enterprise.kleeoh.com',
      'https://*.kleeoh.com'
    ];

    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);

    // Check if origin matches allowed patterns
    const isAllowed = allowedOrigins.some(allowedOrigin => {
      if (allowedOrigin.includes('*')) {
        const pattern = allowedOrigin.replace('*', '.*');
        return new RegExp(pattern).test(origin);
      }
      return allowedOrigin === origin;
    });

    if (isAllowed) {
      callback(null, true);
    } else {
      logger.security('CORS request blocked', 'medium', {
        origin,
        allowedOrigins,
        ip: undefined, // Will be set by request context
        timestamp: new Date().toISOString()
      });
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'X-Request-ID',
    'X-Client-Version',
    'X-API-Version',
    'X-Org-ID',
    'X-Feature-Flags',
    'X-User-Role',
    'X-Session-Token'
  ],
  exposedHeaders: ['X-Request-ID', 'X-Response-Time', 'X-Rate-Limit-Remaining'],
  maxAge: 86400 // 24 hours
};

app.use(cors(corsOptions));

// Enterprise-grade rate limiting with dynamic limits
const createRateLimit = (windowMs = 15 * 60 * 1000, maxRequests = 100) => {
  return rateLimit({
    windowMs,
    max: (req) => {
      // Dynamic rate limits based on user role and endpoint
      if (req.path.startsWith('/api/auth/login')) return 5; // Strict login attempts
      if (req.path.startsWith('/api/ai/')) return req.user?.role === 'enterprise' ? 100 : 20;
      if (req.path.startsWith('/api/ocr/')) return req.user?.role === 'enterprise' ? 50 : 10;
      if (req.path.startsWith('/api/analytics/')) return req.user?.role === 'enterprise' ? 200 : 50;
      if (req.user?.role === 'super_admin') return 1000;
      if (req.user?.role === 'admin') return 500;
      return req.user ? maxRequests * 3 : maxRequests;
    },
    message: {
      error: 'Too many requests',
      message: 'Rate limit exceeded. Please try again later.',
      retryAfter: windowMs / 1000,
      upgradeInfo: {
        message: 'Upgrade your subscription for higher rate limits',
        url: '/api/subscriptions/upgrade'
      }
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      logger.security('Rate limit exceeded', 'medium', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        path: req.path,
        method: req.method,
        userId: req.user?.id,
        orgId: req.headers['x-org-id'],
        userRole: req.user?.role,
        timestamp: new Date().toISOString()
      });

      // Track rate limit violations for analytics
      analyticsLogger.info('Rate limit violation', {
        analytics_type: 'security_event',
        event: 'rate_limit_exceeded',
        user_id: req.user?.id,
        org_id: req.headers['x-org-id'],
        ip: req.ip,
        endpoint: req.path,
        user_agent: req.get('User-Agent'),
        timestamp: new Date().toISOString()
      });

      res.status(429).json({
        success: false,
        error: 'Too many requests',
        message: 'Rate limit exceeded. Please try again later.',
        retryAfter: windowMs / 1000,
        upgradeInfo: {
          message: 'Upgrade your subscription for higher rate limits',
          url: '/api/subscriptions/upgrade'
        },
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id']
      });
    },
    skip: (req) => {
      // Skip rate limiting for health checks and internal requests
      return req.path === '/health' || req.path === '/status' || req.headers['x-internal-request'] === 'true';
    }
  });
};

app.use(createRateLimit());

// Enhanced compression with dynamic configuration
app.use(compression({
  filter: (req, res) => {
    // Don't compress if client doesn't support it
    if (req.headers['x-no-compression']) return false;

    // Don't compress already compressed content
    if (res.getHeader('Content-Encoding')) return false;

    // Compress text-based responses
    return compression.filter(req, res);
  },
  threshold: 1024, // Only compress responses larger than 1KB
  level: 6, // Compression level (1-9, 6 is good balance)
  chunkSize: 16 * 1024, // 16KB chunks
  windowBits: 15,
  memLevel: 8
}));

logger.info('📦 Compression middleware configured with enterprise settings');

// Enhanced body parsing with security and debugging
app.use(express.json({
  limit: '50mb', // Increased for medical imaging and documents
  strict: true,
  type: ['application/json', 'application/vnd.api+json'],
  verify: (req, res, buf, encoding) => {
    // Store raw body for webhook verification and debugging
    if (buf && buf.length) {
      req.rawBody = buf;
      req.bodySize = buf.length;

      // Log large payloads for monitoring
      if (buf.length > 10 * 1024 * 1024) { // 10MB
        logger.performance('Large JSON payload received', buf.length / 1024 / 1024, {
          endpoint: req.path,
          method: req.method,
          size_mb: Math.round(buf.length / 1024 / 1024 * 100) / 100,
          ip: req.ip,
          user_agent: req.get('User-Agent')
        });
      }
    }
  }
}));

app.use(express.urlencoded({
  extended: true,
  limit: '50mb',
  parameterLimit: 50000, // Increased for complex forms
  type: 'application/x-www-form-urlencoded'
}));

logger.info('📋 Body parsing middleware configured with enhanced limits');

// Enterprise middleware stack
logger.info('🛠️ Configuring enterprise middleware stack');

// Request context and debugging middleware
app.use(debugMiddleware);

// Performance monitoring middleware
app.use(performanceMiddleware);

// Security middleware
app.use(securityMiddleware);

// Feature flag middleware
app.use(featureFlagMiddleware);

// Audit logging middleware
app.use(auditMiddleware);

// Request logging middleware (enhanced)
app.use(requestLogger);

// Morgan HTTP request logger for development
if (NODE_ENV === 'development') {
  app.use(morgan('combined', {
    stream: {
      write: (message) => {
        logger.http('HTTP Request', { message: message.trim() });
      }
    }
  }));
}

// Enhanced request context middleware
app.use((req, res, next) => {
  // Generate unique request ID if not provided
  if (!req.headers['x-request-id']) {
    req.headers['x-request-id'] = `req_${Date.now()}_${uuidv4().slice(0, 8)}`;
  }

  // Set up request context
  req.requestId = req.headers['x-request-id'];
  req.startTime = performance.now();
  req.requestTimestamp = new Date().toISOString();

  // Set response headers
  res.setHeader('X-Request-ID', req.requestId);
  res.setHeader('X-Server-ID', process.env.SERVER_ID || 'kleeoh-1');
  res.setHeader('X-API-Version', process.env.API_VERSION || '1.0.0');

  // Track response timing and metrics
  res.on('finish', () => {
    const responseTime = Math.round((performance.now() - req.startTime) * 100) / 100;
    // Only set header if response hasn't been sent yet
    if (!res.headersSent) {
      res.setHeader('X-Response-Time', `${responseTime}ms`);
    }

    // Log performance metrics
    if (responseTime > 1000) { // Log slow requests
      logger.performance('Slow request detected', responseTime, {
        method: req.method,
        url: req.url,
        statusCode: res.statusCode,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        userId: req.user?.id,
        orgId: req.headers['x-org-id'],
        requestId: req.requestId
      });
    }

    // Track analytics
    analyticsLogger.info('Request completed', {
      analytics_type: 'api_usage',
      method: req.method,
      endpoint: req.url,
      status_code: res.statusCode,
      response_time_ms: responseTime,
      user_id: req.user?.id,
      org_id: req.headers['x-org-id'],
      ip: req.ip,
      user_agent: req.get('User-Agent'),
      request_id: req.requestId,
      timestamp: new Date().toISOString()
    });
  });

  next();
});

// Health check endpoint
app.get('/health', async (req, res) => {
  const startTime = Date.now();

  try {
    const dbHealth = await healthCheck();
    const responseTime = Date.now() - startTime;

    const healthData = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: process.env.APP_VERSION || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      uptime: process.uptime(),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        external: Math.round(process.memoryUsage().external / 1024 / 1024)
      },
      database: dbHealth,
      response_time_ms: responseTime
    };

    const statusCode = dbHealth.status === 'healthy' ? 200 : 503;

    logger.api('GET', '/health', statusCode, responseTime, {
      database_status: dbHealth.status
    });

    res.status(statusCode).json(healthData);

  } catch (error) {
    const responseTime = Date.now() - startTime;

    logger.error('Health check failed', {
      error: error.message,
      response_time_ms: responseTime
    });

    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString(),
      response_time_ms: responseTime
    });
  }
});

// Database statistics endpoint (for monitoring)
app.get('/admin/db-stats', async (req, res) => {
  const startTime = Date.now();

  try {
    // Simple authentication check (in production, use proper auth middleware)
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Authentication required',
        timing_ms: Date.now() - startTime
      });
    }

    const stats = await getDatabaseStats();
    const responseTime = Date.now() - startTime;

    logger.api('GET', '/admin/db-stats', 200, responseTime, {
      tables_count: stats.tables?.length || 0
    });

    res.json({
      ...stats,
      response_time_ms: responseTime
    });

  } catch (error) {
    const responseTime = Date.now() - startTime;

    logger.error('Database stats error', {
      error: error.message,
      response_time_ms: responseTime
    });

    res.status(500).json({
      error: 'Failed to get database statistics',
      response_time_ms: responseTime
    });
  }
});

/**
 * ENTERPRISE API ROUTES WITH FEATURE FLAG PROTECTION
 */
logger.info('🛣️ Registering enterprise API routes with feature flag protection');

// Core authentication routes (always available)
app.use('/api/auth', authRoutes);
app.use('/api/seed', seedRoutes);

// Core medical platform routes (feature flag protected)
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/contacts', contactRoutes);

// Advanced feature routes (behind subscription tiers)
app.use('/api/ai', aiRoutes);
app.use('/api/ocr', ocrRoutes);
app.use('/api/qr', qrRoutes);
app.use('/api/telemedicine', telemedicineRoutes);

// Administrative routes (admin only)
app.use('/api/admin', adminRoutes);

logger.info('✅ All API routes registered successfully');

// Root endpoint
app.get('/', (req, res) => {
  const responseTime = Date.now() - Date.now();

  res.json({
    message: 'Kleeoh Enterprise Medical Platform API',
    version: process.env.APP_VERSION || '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    documentation: '/api/docs',
    health_check: '/health',
    timestamp: new Date().toISOString(),
    response_time_ms: responseTime
  });
});

// Enhanced API documentation endpoint
app.get('/api/docs', (req, res) => {
  const startTime = performance.now();

  const apiDocs = {
    title: 'KLEEOH Enterprise Medical Platform API',
    version: process.env.API_VERSION || '1.0.0',
    description: 'Comprehensive healthcare management system with multi-tenant architecture, feature flags, and enterprise-grade security',

    baseUrl: `${req.protocol}://${req.get('host')}/api`,
    environment: NODE_ENV,

    endpoints: {
      authentication: {
        'POST /api/auth/login': 'User authentication with comprehensive analytics and security monitoring',
        'POST /api/auth/refresh': 'Refresh access token with rotation',
        'POST /api/auth/logout': 'User logout with session cleanup and audit logging',
        'GET /api/auth/me': 'Get current user profile with feature flags and permissions',
        'PUT /api/auth/password': 'Change user password with security validation',
        'GET /api/auth/session': 'Get current session information and analytics',
        'GET /api/auth/analytics': 'Get authentication analytics (Admin only)'
      },

      patients: {
        'GET /api/patients': 'List patients with advanced filtering and pagination',
        'POST /api/patients': 'Create new patient with comprehensive data validation',
        'GET /api/patients/:id': 'Get patient details with complete medical history',
        'PUT /api/patients/:id': 'Update patient information with audit trail',
        'GET /api/patients/:id/timeline': 'Get patient health timeline with analytics',
        'POST /api/patients/:id/qr': 'Generate QR code for mobile health access'
      },

      appointments: {
        'GET /api/appointments': 'List appointments with advanced filtering and calendar view',
        'POST /api/appointments': 'Create new appointment with conflict detection',
        'GET /api/appointments/:id': 'Get detailed appointment information',
        'PUT /api/appointments/:id': 'Update appointment with validation and conflict checking',
        'DELETE /api/appointments/:id': 'Cancel appointment with reason tracking',
        'GET /api/appointments/availability/:doctorId': 'Check doctor availability for specific date',
        'GET /api/appointments/statistics/overview': 'Get comprehensive appointment analytics'
      },

      billing: {
        'GET /api/billing': 'List billing records with financial analytics',
        'POST /api/billing': 'Create new billing entry with tax calculations',
        'GET /api/billing/:id': 'Get detailed billing information',
        'PUT /api/billing/:id': 'Update billing with approval workflow',
        'POST /api/billing/:id/payment': 'Process payment with multiple gateways'
      },

      analytics: {
        'GET /api/analytics/dashboard': 'Get dashboard analytics data',
        'GET /api/analytics/reports': 'Generate custom reports',
        'GET /api/analytics/kpis': 'Get key performance indicators',
        'POST /api/analytics/custom': 'Create custom analytics query'
      },

      ai: {
        'POST /api/ai/insights': 'Get AI-powered clinical insights (Enterprise)',
        'POST /api/ai/diagnosis': 'AI-assisted diagnosis suggestions (Enterprise)',
        'POST /api/ai/voice-to-text': 'Convert voice recordings to text (Professional+)',
        'GET /api/ai/recommendations': 'Get treatment recommendations (Enterprise)'
      },

      ocr: {
        'POST /api/ocr/upload': 'Upload document for OCR processing (Professional+)',
        'POST /api/ocr/process': 'Process document with OCR extraction (Professional+)',
        'GET /api/ocr/results/:id': 'Get OCR processing results',
        'POST /api/ocr/insurance-card': 'Extract insurance card data (Professional+)'
      },

      qr: {
        'POST /api/qr/generate': 'Generate QR code for patient (Professional+)',
        'GET /api/qr/scan/:hash': 'Access patient data via QR code',
        'GET /api/qr/analytics': 'QR code usage analytics (Enterprise)',
        'PUT /api/qr/:id/permissions': 'Update QR code access permissions'
      },

      telemedicine: {
        'POST /api/telemedicine/session': 'Create video consultation session (Enterprise)',
        'GET /api/telemedicine/sessions': 'List telemedicine sessions',
        'PUT /api/telemedicine/session/:id': 'Update session status',
        'POST /api/telemedicine/recording': 'Manage session recordings (Enterprise)'
      },

      system: {
        'GET /health': 'Comprehensive system health check',
        'GET /status': 'Detailed system status and metrics',
        'GET /admin/db-stats': 'Database statistics and performance metrics (Admin only)',
        'GET /api/docs': 'Complete API documentation'
      }
    },

    features: {
      security: [
        'JWT-based authentication with refresh token rotation',
        'Multi-factor authentication support',
        'Role-based access control (RBAC)',
        'Feature flag-based authorization',
        'Rate limiting with dynamic thresholds',
        'Comprehensive audit logging',
        'Multi-tenant data isolation',
        'HIPAA-compliant security measures',
        'Real-time security monitoring'
      ],

      analytics: [
        'Real-time performance monitoring',
        'User behavior analytics',
        'Business intelligence dashboards',
        'Custom report generation',
        'Predictive analytics (Enterprise)',
        'Revenue optimization insights',
        'Patient flow analytics',
        'Clinical outcome tracking'
      ],

      performance: [
        'Sub-100ms API response times',
        'Database connection pooling',
        'Redis caching strategies',
        'Query optimization',
        'Horizontal scaling support',
        'Load balancing ready',
        'CDN integration',
        'Background job processing'
      ],

      medical: [
        'Comprehensive patient management',
        'Electronic health records (EHR)',
        'Clinical decision support',
        'Medication management',
        'Laboratory integration',
        'Imaging system integration',
        'Appointment scheduling',
        'Billing and insurance processing'
      ],

      ai_powered: [
        'Clinical decision support (Enterprise)',
        'Diagnostic assistance (Enterprise)',
        'Treatment recommendations (Enterprise)',
        'Drug interaction checking',
        'Voice-to-text transcription (Professional+)',
        'Predictive analytics (Enterprise)',
        'Risk assessment algorithms',
        'Natural language processing'
      ]
    },

    subscription_tiers: {
      starter: {
        price: '$49/month',
        features: [
          'Basic patient management (500 patients)',
          'Core billing features',
          'Basic reporting',
          '2 user accounts',
          'Email support'
        ],
        limits: {
          patients: 500,
          users: 2,
          api_calls: 1000,
          storage: '1GB'
        }
      },

      professional: {
        price: '$149/month',
        features: [
          'Advanced patient management (2000 patients)',
          'Multi-module access (HMS, Dental, Pharmacy)',
          'Advanced analytics',
          'OCR processing (100 credits)',
          'QR health records',
          '10 user accounts',
          'Priority support'
        ],
        limits: {
          patients: 2000,
          users: 10,
          api_calls: 10000,
          ocr_credits: 100,
          storage: '10GB'
        }
      },

      enterprise: {
        price: '$299/month',
        features: [
          'Unlimited patients and users',
          'AI-powered insights and recommendations',
          'Advanced OCR processing (500 credits)',
          'Telemedicine capabilities',
          'Custom report builder',
          'API access',
          'Dedicated support'
        ],
        limits: {
          patients: 'unlimited',
          users: 'unlimited',
          api_calls: 100000,
          ocr_credits: 500,
          ai_queries: 200,
          storage: '100GB'
        }
      },

      multi_location: {
        price: '$499/month',
        features: [
          'All Enterprise features',
          'Multi-location management',
          'White-label branding',
          'Custom integrations',
          'Advanced API access',
          'Enterprise SLA',
          '24/7 dedicated support'
        ],
        limits: {
          patients: 'unlimited',
          users: 'unlimited',
          locations: 'unlimited',
          api_calls: 'unlimited',
          storage: 'unlimited'
        }
      }
    },

    contact: {
      support: 'support@kleeoh.com',
      sales: 'sales@kleeoh.com',
      documentation: 'https://docs.kleeoh.com',
      status: 'https://status.kleeoh.com',
      github: 'https://github.com/kleeoh/kleeoh-platform'
    },

    metadata: {
      requestId: req.requestId,
      responseTime: Math.round((performance.now() - startTime) * 100) / 100,
      timestamp: new Date().toISOString(),
      serverVersion: process.version,
      environment: NODE_ENV
    }
  };

  // Log API docs access
  analyticsLogger.info('API documentation accessed', {
    analytics_type: 'api_usage',
    endpoint: '/api/docs',
    user_id: req.user?.id,
    org_id: req.headers['x-org-id'],
    ip: req.ip,
    user_agent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  });

  res.status(200).json(apiDocs);
});

// 404 handler
app.use('*', (req, res) => {
  const responseTime = Date.now() - Date.now();

  logger.api(req.method, req.originalUrl, 404, responseTime, {
    ip: req.ip,
    user_agent: req.get('User-Agent')
  });

  res.status(404).json({
    error: 'Endpoint not found',
    path: req.originalUrl,
    method: req.method,
    available_endpoints: [
      'GET /',
      'GET /health',
      'GET /api/docs',
      'POST /api/auth/login',
      'POST /api/auth/refresh',
      'GET /api/auth/me'
    ],
    timestamp: new Date().toISOString(),
    response_time_ms: responseTime
  });
});

// Error handling middleware
app.use(errorLogger);

app.use((err, req, res, next) => {
  const responseTime = req.startTime ? Date.now() - req.startTime : 0;

  logger.error('Unhandled application error', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    user_id: req.user?.id,
    org_id: req.organization?.id,
    response_time_ms: responseTime
  });

  // Don't expose sensitive error details in production
  const errorMessage = process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : err.message;

  res.status(err.statusCode || 500).json({
    success: false,
    error: errorMessage,
    timestamp: new Date().toISOString(),
    response_time_ms: responseTime,
    request_id: req.headers['x-request-id']
  });
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully...');
  process.exit(0);
});

// Initialize database on startup
if (process.env.NODE_ENV !== 'test') {
  initializeDatabase()
    .then(() => {
      logger.info('✅ Database initialized successfully');
      return seedDatabase();
    })
    .then(() => {
      logger.info('✅ Database seeded successfully');
    })
    .catch(error => {
      logger.error('❌ Database initialization failed', { error: error.message });
      process.exit(1);
    });
}

// Start the server
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`🚀 Server running on port ${PORT}`, {
      environment: NODE_ENV,
      timestamp: new Date().toISOString(),
      processId: process.pid
    });
  });
}

export default app;
