import app from './app.js';
import { createLogger } from './utils/logger.js';
import { seedDatabase } from './models/index.js';
import { testConnection } from './config/database.js';

const logger = createLogger('server');

/**
 * Enterprise-grade server startup with comprehensive monitoring
 */

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';
const NODE_ENV = process.env.NODE_ENV || 'development';

// Server startup function
const startServer = async () => {
  try {
    // Test database connection first
    logger.info('🔗 Testing database connection...');
    const dbConnected = await testConnection();

    if (!dbConnected) {
      logger.error('❌ Database connection failed - server cannot start');
      process.exit(1);
    }

    // Seed database in development mode
    if (NODE_ENV === 'development') {
      logger.info('🌱 Seeding development database...');
      try {
        await seedDatabase();
      } catch (error) {
        logger.warn('⚠️  Database seeding failed, but continuing server startup', { error: error.message });
      }
    }

    // Start the HTTP server
    const server = app.listen(PORT, HOST, () => {
      logger.info('🚀 Server startup successful', {
        port: PORT,
        host: HOST,
        environment: NODE_ENV,
        node_version: process.version,
        memory_usage: {
          heap_used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
          heap_total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024)
        },
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
      });

      console.log('\n🎉 Kleeoh Enterprise Medical Platform API');
      console.log('════════════════════════════════════════');
      console.log(`🌐 Server running on: http://${HOST}:${PORT}`);
      console.log(`📚 API Documentation: http://${HOST}:${PORT}/api/docs`);
      console.log(`💚 Health Check: http://${HOST}:${PORT}/health`);
      console.log(`🔐 Authentication: http://${HOST}:${PORT}/api/auth/login`);
      console.log('════════════════════════════════════════');

      if (NODE_ENV === 'development') {
        console.log('\n🧪 Development Test Accounts:');
        console.log('👑 Admin: admin / Admin123!');
        console.log('👨‍⚕️ Doctor: doctor / Doctor123!');
        console.log('🏥 Organization: DEMO001\n');
      }
    });

    // Server error handling
    server.on('error', error => {
      if (error.code === 'EADDRINUSE') {
        logger.error(`❌ Port ${PORT} is already in use`);
        process.exit(1);
      } else {
        logger.error('❌ Server error', {
          error: error.message,
          code: error.code,
          stack: error.stack
        });
        process.exit(1);
      }
    });

    // Graceful shutdown
    const gracefulShutdown = signal => {
      logger.info(`📴 Received ${signal}, shutting down gracefully...`);

      server.close(async err => {
        if (err) {
          logger.error('❌ Error during server shutdown', { error: err.message });
          process.exit(1);
        }

        logger.info('✅ Server closed successfully');

        // Close database connections
        try {
          const { sequelize } = await import('./models/index.js');
          await sequelize.close();
          logger.info('✅ Database connections closed');
        } catch (dbError) {
          logger.error('❌ Error closing database connections', { error: dbError.message });
        }

        logger.info('👋 Shutdown complete');
        process.exit(0);
      });

      // Force shutdown after 30 seconds
      setTimeout(() => {
        logger.warn('⚠️  Forced shutdown after 30 seconds');
        process.exit(1);
      }, 30000);
    };

    // Handle shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', error => {
      logger.error('💥 Uncaught Exception', {
        error: error.message,
        stack: error.stack
      });
      process.exit(1);
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('💥 Unhandled Rejection', {
        reason: reason,
        promise: promise
      });
      process.exit(1);
    });

    // Performance monitoring
    if (NODE_ENV === 'development') {
      setInterval(() => {
        const memUsage = process.memoryUsage();
        const cpuUsage = process.cpuUsage();

        logger.performance('server_performance', 0, {
          memory: {
            heap_used_mb: Math.round(memUsage.heapUsed / 1024 / 1024),
            heap_total_mb: Math.round(memUsage.heapTotal / 1024 / 1024),
            external_mb: Math.round(memUsage.external / 1024 / 1024),
            rss_mb: Math.round(memUsage.rss / 1024 / 1024)
          },
          cpu: {
            user_microseconds: cpuUsage.user,
            system_microseconds: cpuUsage.system
          },
          uptime_seconds: process.uptime(),
          timestamp: new Date().toISOString()
        });
      }, 60000); // Log every minute in development
    }

    return server;

  } catch (error) {
    logger.error('💥 Server startup failed', {
      error: error.message,
      stack: error.stack
    });
    process.exit(1);
  }
};

// Start the server
startServer().catch(error => {
  console.error('💥 Fatal startup error:', error.message);
  process.exit(1);
});
