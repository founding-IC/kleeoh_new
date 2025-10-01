/**
 * Test server for feature flag middleware functionality
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

const app = express();
const PORT = 5002;

// Setup server function
async function setupServer() {
  // Middleware
  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Routes
  const protectedRoutes = await import('./routes/protected.js');
  app.use('/api/protected', protectedRoutes.default);

  // Health check
  app.get('/health', (req, res) => {
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'Feature Flag Test Server',
      version: '1.0.0'
    });
  });

  // API documentation
  app.get('/api/docs', (req, res) => {
    res.json({
      service: 'Feature Flag Test API',
      version: '1.0.0',
      endpoints: {
        health: 'GET /health',
        feature_flags: 'GET /api/protected/feature-flags',
        test_basic: 'GET /api/protected/test-basic-feature',
        test_professional: 'GET /api/protected/test-professional-feature',
        test_ai: 'GET /api/protected/test-ai-feature',
        test_any: 'GET /api/protected/test-any-feature',
        test_tier: 'GET /api/protected/test-tier-requirement',
        test_usage: 'POST /api/protected/test-usage-limit',
        test_ocr: 'POST /api/protected/test-ocr',
        test_ai_diagnostics: 'POST /api/protected/test-ai-diagnostics'
      },
      testing_instructions: {
        curl_examples: [
          'curl -X GET http://localhost:5002/health',
          'curl -X GET http://localhost:5002/api/protected/feature-flags',
          'curl -X GET http://localhost:5002/api/protected/test-basic-feature',
          'curl -X GET http://localhost:5002/api/protected/test-professional-feature',
          'curl -X GET http://localhost:5002/api/protected/test-ai-feature',
          'curl -X POST http://localhost:5002/api/protected/test-usage-limit',
          'curl -X POST http://localhost:5002/api/protected/test-ocr',
          'curl -X POST http://localhost:5002/api/protected/test-ai-diagnostics'
        ]
      }
    });
  });

  // Error handling middleware
  app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
      error: 'Internal server error',
      message: err.message
    });
  });

  // 404 handler
  app.use('*', (req, res) => {
    res.status(404).json({
      error: 'Not found',
      path: req.originalUrl
    });
  });

  // Start server
  app.listen(PORT, () => {
    console.log(`🚀 Feature Flag Test Server running on http://localhost:${PORT}`);
    console.log(`📚 API Documentation: http://localhost:${PORT}/api/docs`);
    console.log(`💡 Health Check: http://localhost:${PORT}/health`);
    console.log(`🔐 Test Feature Flags: http://localhost:${PORT}/api/protected/feature-flags`);
  });

  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('🔄 Received SIGTERM, shutting down gracefully...');
    process.exit(0);
  });

  process.on('SIGINT', () => {
    console.log('🔄 Received SIGINT, shutting down gracefully...');
    process.exit(0);
  });
}

// Initialize server
setupServer().catch(console.error);

export default app;