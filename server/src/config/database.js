import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import winston from 'winston';

dotenv.config();

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/database.log' })
  ]
});

// Database configuration with connection pooling and monitoring
const sequelize = new Sequelize(
  process.env.DB_NAME || 'kleeoh_dev',
  process.env.DB_USER || 'drdshah',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',

    // Connection pool configuration for enterprise load
    pool: {
      max: 20,           // Maximum connections in pool
      min: 5,            // Minimum connections in pool
      acquire: 30000,    // Maximum time to acquire connection (ms)
      idle: 10000,       // Maximum time connection can be idle (ms)
      evict: 1000       // Interval to check for idle connections (ms)
    },

    // Query performance monitoring
    logging: (sql, timing) => {
      logger.info({
        type: 'database_query',
        sql: sql.substring(0, 200) + (sql.length > 200 ? '...' : ''),
        timing: timing,
        timestamp: new Date().toISOString()
      });
    },

    // Performance benchmarking
    benchmark: true,

    // Query timeout (30 seconds)
    dialectOptions: {
      statement_timeout: 30000,
      idle_in_transaction_session_timeout: 30000
    },

    // Retry configuration
    retry: {
      max: 3,
      match: [
        /SQLITE_BUSY/,
        /ETIMEDOUT/,
        /ECONNRESET/,
        /ECONNREFUSED/,
        /EHOSTUNREACH/,
        /ENOTFOUND/,
        /EAI_AGAIN/
      ]
    },

    // Additional performance settings
    define: {
      underscored: true,
      freezeTableName: true,
      charset: 'utf8mb4',
      dialectOptions: {
        collate: 'utf8mb4_unicode_ci'
      },
      timestamps: true,
      paranoid: true // Soft deletes
    }
  }
);

// Database connection testing and monitoring
const testConnection = async () => {
  try {
    const startTime = Date.now();
    await sequelize.authenticate();
    const connectionTime = Date.now() - startTime;

    logger.info({
      type: 'database_connection',
      status: 'success',
      connection_time_ms: connectionTime,
      timestamp: new Date().toISOString()
    });

    console.log('✅ Database connection established successfully');
    return true;
  } catch (error) {
    logger.error({
      type: 'database_connection',
      status: 'failed',
      error: error.message,
      timestamp: new Date().toISOString()
    });

    console.error('❌ Unable to connect to database:', error.message);
    return false;
  }
};

// Database health check function
const healthCheck = async () => {
  try {
    const startTime = Date.now();
    await sequelize.query('SELECT 1 as health_check');
    const responseTime = Date.now() - startTime;

    return {
      status: 'healthy',
      response_time_ms: responseTime,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

// Database performance monitoring
const getConnectionStats = () => {
  const pool = sequelize.connectionManager.pool;
  return {
    total_connections: pool.size,
    active_connections: pool.used,
    idle_connections: pool.available,
    pending_requests: pool.pending,
    max_connections: pool.max,
    min_connections: pool.min,
    timestamp: new Date().toISOString()
  };
};

export {
  sequelize,
  testConnection,
  healthCheck,
  getConnectionStats,
  logger as dbLogger
};
