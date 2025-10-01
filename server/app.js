/**
 * Main Kleeoh Enterprise Medical Platform API Server
 * Integrates feature flags, authentication, and all modules
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import { testConnection } from './config/database.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Setup server function
async function setupServer() {
  // Test database connection
  const dbConnected = await testConnection();
  if (!dbConnected) {
    console.error('❌ Failed to connect to database. Exiting...');
    process.exit(1);
  }

  // Security middleware
  app.use(helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https:"],
        scriptSrc: ["'self'", "'unsafe-eval'"],
        connectSrc: ["'self'", "ws:", "wss:"]
      }
    }
  }));

  // CORS configuration
  app.use(cors({
    origin: process.env.NODE_ENV === 'production'
      ? ['https://your-domain.com']
      : ['http://localhost:3000', 'http://localhost:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  }));

  // Rate limiting
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // Limit each IP to 1000 requests per windowMs
    message: {
      error: 'Too many requests',
      message: 'Please try again later'
    },
    standardHeaders: true,
    legacyHeaders: false
  });
  app.use('/api/', limiter);

  // Compression and parsing
  app.use(compression());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Request logging middleware
  app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`📝 ${timestamp} - ${req.method} ${req.originalUrl} - IP: ${req.ip}`);
    next();
  });

  // API Routes
  const authRoutes = await import('./routes/auth.js');
  const patientsRoutes = await import('./routes/patients.js');
  const dashboardRoutes = await import('./routes/dashboard.js');
  const organizationsRoutes = await import('./routes/organizations.js');
  const protectedRoutes = await import('./routes/protected.js');

  // Mount routes
  app.use('/api/auth', authRoutes.default);
  app.use('/api/patients', patientsRoutes.default);
  app.use('/api/dashboard', dashboardRoutes.default);
  app.use('/api/organizations', organizationsRoutes.default);
  app.use('/api/protected', protectedRoutes.default);

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'Kleeoh Enterprise Medical Platform API',
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      database: 'connected',
      uptime: process.uptime()
    });
  });

  // API documentation endpoint
  app.get('/api/docs', (req, res) => {
    res.json({
      service: 'Kleeoh Enterprise Medical Platform API',
      version: '1.0.0',
      description: 'Feature-flag driven medical platform with subscription-based access control',
      endpoints: {
        auth: {
          login: 'POST /api/auth/login',
          logout: 'POST /api/auth/logout',
          refresh: 'POST /api/auth/refresh-token',
          profile: 'GET /api/auth/profile'
        },
        patients: {
          list: 'GET /api/patients',
          create: 'POST /api/patients',
          get: 'GET /api/patients/:id',
          update: 'PUT /api/patients/:id',
          delete: 'DELETE /api/patients/:id'
        },
        dashboard: {
          overview: 'GET /api/dashboard/overview',
          analytics: 'GET /api/dashboard/analytics',
          kpis: 'GET /api/dashboard/kpis'
        },
        organizations: {
          current: 'GET /api/organizations/current',
          features: 'GET /api/organizations/features',
          subscription: 'GET /api/organizations/subscription'
        }
      },
      features: {
        feature_flags: 'Subscription-based feature access control',
        multi_tenant: 'Organization-level data isolation',
        analytics: 'Real-time business intelligence',
        ai_integration: 'ChatGPT-powered insights',
        ocr_processing: 'Document scanning and data extraction',
        qr_health_records: 'Mobile health record access'
      }
    });
  });

  // Error handling middleware
  app.use((err, req, res, next) => {
    console.error('❌ API Error:', err);

    // Handle specific error types
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation Error',
        message: err.message,
        details: err.errors
      });
    }

    if (err.name === 'UnauthorizedError') {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid or expired token'
      });
    }

    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        error: 'File too large',
        message: 'File size exceeds the allowed limit'
      });
    }

    // Generic error response
    res.status(err.status || 500).json({
      error: 'Internal Server Error',
      message: process.env.NODE_ENV === 'production'
        ? 'Something went wrong. Please try again later.'
        : err.message,
      timestamp: new Date().toISOString(),
      path: req.originalUrl
    });
  });

  // 404 handler
  app.use('*', (req, res) => {
    res.status(404).json({
      error: 'Not Found',
      message: `Route ${req.originalUrl} not found`,
      available_routes: [
        '/health',
        '/api/docs',
        '/api/auth/*',
        '/api/patients/*',
        '/api/dashboard/*',
        '/api/organizations/*'
      ]
    });
  });

  // Start server
  const server = app.listen(PORT, () => {
    console.log(`🚀 Kleeoh Enterprise Medical Platform API Server running on http://localhost:${PORT}`);
    console.log(`📚 API Documentation: http://localhost:${PORT}/api/docs`);
    console.log(`💡 Health Check: http://localhost:${PORT}/health`);
    console.log(`🔐 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🗄️  Database: Connected to kleeoh_dev`);
  });

  // Graceful shutdown
  const gracefulShutdown = async (signal) => {
    console.log(`🔄 Received ${signal}, shutting down gracefully...`);

    server.close(async () => {
      console.log('🔄 HTTP server closed.');

      try {
        const { shutdown } = await import('./config/database.js');
        await shutdown();
        console.log('✅ Graceful shutdown completed.');
        process.exit(0);
      } catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
      }
    });

    // Force shutdown after 30 seconds
    setTimeout(() => {
      console.error('❌ Forced shutdown after timeout');
      process.exit(1);
    }, 30000);
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  return app;
}

// Initialize server
setupServer().catch((error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});

export default app;