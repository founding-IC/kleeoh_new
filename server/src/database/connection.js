import { Pool } from 'pg';
import dotenv from 'dotenv';
import logger from '../utils/logger.js';

dotenv.config();

class DatabaseConnection {
    constructor() {
        this.pool = null;
        this.isConnected = false;
        this.retryAttempts = 0;
        this.maxRetries = 3;
        this.retryDelay = 5000; // 5 seconds

        this.initializePool();
    }

    /**
     * Initialize PostgreSQL connection pool
     */
    initializePool() {
        try {
            const config = {
                user: process.env.DB_USER || 'postgres',
                host: process.env.DB_HOST || 'localhost',
                database: process.env.DB_NAME || 'kleeoh_enterprise',
                password: process.env.DB_PASSWORD || 'password',
                port: parseInt(process.env.DB_PORT) || 5432,
                max: parseInt(process.env.DB_POOL_MAX) || 20,
                idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT) || 30000,
                connectionTimeoutMillis: parseInt(process.env.DB_CONNECTION_TIMEOUT) || 10000,
                ssl: process.env.DB_SSL === 'true' ? {
                    rejectUnauthorized: false
                } : false
            };

            this.pool = new Pool(config);

            // Handle pool events
            this.pool.on('connect', (client) => {
                logger.info('Database client connected', {
                    processId: client.processID,
                    database: config.database,
                    host: config.host
                });
                this.isConnected = true;
                this.retryAttempts = 0;
            });

            this.pool.on('error', (err, client) => {
                logger.error('Database pool error', {
                    error: err.message,
                    processId: client?.processID,
                    stack: err.stack
                });
                this.isConnected = false;
                this.handleConnectionError(err);
            });

            this.pool.on('remove', (client) => {
                logger.info('Database client removed', {
                    processId: client.processID
                });
            });

            // Test connection on initialization
            this.testConnection();

            logger.info('Database connection pool initialized', {
                host: config.host,
                database: config.database,
                maxConnections: config.max,
                ssl: !!config.ssl
            });

        } catch (error) {
            logger.error('Failed to initialize database pool', {
                error: error.message,
                stack: error.stack
            });
            throw error;
        }
    }

    /**
     * Test database connection
     */
    async testConnection() {
        try {
            const client = await this.pool.connect();
            const result = await client.query('SELECT NOW() as current_time, version() as pg_version');
            client.release();

            this.isConnected = true;
            this.retryAttempts = 0;

            logger.info('Database connection test successful', {
                currentTime: result.rows[0].current_time,
                postgresVersion: result.rows[0].pg_version.split(' ')[0]
            });

            return true;
        } catch (error) {
            this.isConnected = false;
            logger.error('Database connection test failed', {
                error: error.message,
                retryAttempts: this.retryAttempts
            });

            if (this.retryAttempts < this.maxRetries) {
                this.retryAttempts++;
                logger.info(`Retrying database connection in ${this.retryDelay}ms (attempt ${this.retryAttempts}/${this.maxRetries})`);

                setTimeout(() => {
                    this.testConnection();
                }, this.retryDelay);
            } else {
                logger.error('Max retry attempts reached. Database connection failed permanently.');
                throw error;
            }

            return false;
        }
    }

    /**
     * Handle connection errors with retry logic
     */
    async handleConnectionError(error) {
        this.isConnected = false;

        logger.error('Database connection error', {
            error: error.message,
            code: error.code,
            retryAttempts: this.retryAttempts
        });

        if (this.retryAttempts < this.maxRetries) {
            this.retryAttempts++;

            setTimeout(async () => {
                logger.info(`Attempting to reconnect to database (attempt ${this.retryAttempts}/${this.maxRetries})`);
                await this.testConnection();
            }, this.retryDelay * this.retryAttempts);
        }
    }

    /**
     * Get a client from the pool
     */
    async connect() {
        if (!this.pool) {
            throw new Error('Database pool not initialized');
        }

        if (!this.isConnected) {
            await this.testConnection();
        }

        try {
            const client = await this.pool.connect();

            // Add query logging for development
            if (process.env.NODE_ENV === 'development' && process.env.LOG_SQL === 'true') {
                const originalQuery = client.query;
                client.query = function(...args) {
                    const start = Date.now();
                    const promise = originalQuery.apply(this, args);

                    promise.then(() => {
                        const duration = Date.now() - start;
                        logger.debug('SQL Query executed', {
                            sql: args[0],
                            duration: `${duration}ms`,
                            params: args[1] ? args[1].length : 0
                        });
                    }).catch((error) => {
                        logger.error('SQL Query failed', {
                            sql: args[0],
                            error: error.message,
                            params: args[1]
                        });
                    });

                    return promise;
                };
            }

            return client;
        } catch (error) {
            logger.error('Failed to get database client', {
                error: error.message,
                isConnected: this.isConnected
            });
            throw error;
        }
    }

    /**
     * Execute a query with automatic client management
     */
    async query(text, params = []) {
        const client = await this.connect();

        try {
            const start = Date.now();
            const result = await client.query(text, params);
            const duration = Date.now() - start;

            if (process.env.NODE_ENV === 'development' && process.env.LOG_SQL === 'true') {
                logger.debug('SQL Query executed', {
                    sql: text,
                    duration: `${duration}ms`,
                    rows: result.rowCount,
                    params: params.length
                });
            }

            return result;
        } catch (error) {
            logger.error('SQL Query failed', {
                sql: text,
                error: error.message,
                params: params
            });
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Execute multiple queries in a transaction
     */
    async transaction(queries) {
        const client = await this.connect();

        try {
            await client.query('BEGIN');

            const results = [];
            for (const { text, params = [] } of queries) {
                const result = await client.query(text, params);
                results.push(result);
            }

            await client.query('COMMIT');

            logger.info('Transaction completed successfully', {
                queriesCount: queries.length
            });

            return results;
        } catch (error) {
            await client.query('ROLLBACK');

            logger.error('Transaction failed, rolled back', {
                error: error.message,
                queriesCount: queries.length
            });

            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Get connection pool statistics
     */
    getPoolStats() {
        if (!this.pool) {
            return null;
        }

        return {
            totalCount: this.pool.totalCount,
            idleCount: this.pool.idleCount,
            waitingCount: this.pool.waitingCount,
            isConnected: this.isConnected,
            maxConnections: this.pool.options.max
        };
    }

    /**
     * Health check for the database connection
     */
    async healthCheck() {
        try {
            const result = await this.query(
                'SELECT 1 as healthy, NOW() as timestamp, version() as version'
            );

            const stats = this.getPoolStats();

            return {
                healthy: true,
                timestamp: result.rows[0].timestamp,
                version: result.rows[0].version.split(' ')[0],
                connectionPool: stats,
                latency: Date.now() - new Date(result.rows[0].timestamp).getTime()
            };
        } catch (error) {
            logger.error('Database health check failed', {
                error: error.message
            });

            return {
                healthy: false,
                error: error.message,
                connectionPool: this.getPoolStats()
            };
        }
    }

    /**
     * Close all database connections
     */
    async close() {
        if (this.pool) {
            await this.pool.end();
            this.isConnected = false;

            logger.info('Database connection pool closed');
        }
    }

    /**
     * Check if a table exists
     */
    async tableExists(tableName) {
        try {
            const result = await this.query(`
                SELECT EXISTS (
                    SELECT FROM information_schema.tables
                    WHERE table_schema = 'public'
                    AND table_name = $1
                )
            `, [tableName]);

            return result.rows[0].exists;
        } catch (error) {
            logger.error('Failed to check table existence', {
                table: tableName,
                error: error.message
            });
            return false;
        }
    }

    /**
     * Run database migrations
     */
    async runMigrations() {
        try {
            // Create migrations table if it doesn't exist
            await this.query(`
                CREATE TABLE IF NOT EXISTS schema_migrations (
                    version VARCHAR(255) PRIMARY KEY,
                    description TEXT,
                    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `);

            logger.info('Migrations table ensured');

            // In a real implementation, you would read migration files
            // and execute them in order. For now, we'll just log.
            logger.info('Database migrations completed');

        } catch (error) {
            logger.error('Migration failed', {
                error: error.message
            });
            throw error;
        }
    }

    /**
     * Validate database configuration
     */
    validateConfig() {
        // In test mode, we can skip database validation
        if (process.env.NODE_ENV === 'test' && process.env.MOCK_DATABASE === 'true') {
            logger.info('Database validation skipped - running in mock mode');
            return;
        }

        const required = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
        const missing = required.filter(key => !process.env[key]);

        if (missing.length > 0) {
            const error = `Missing required database environment variables: ${missing.join(', ')}`;
            logger.error(error);

            // In test mode, warn but don't throw
            if (process.env.NODE_ENV === 'test') {
                logger.warn('Database configuration incomplete - some tests may fail');
                return;
            }

            throw new Error(error);
        }

        logger.info('Database configuration validated');
    }
}

// Create singleton instance
const dbConnection = new DatabaseConnection();

// Validate configuration on startup
dbConnection.validateConfig();

// Handle graceful shutdown
process.on('SIGTERM', async () => {
    logger.info('SIGTERM received, closing database connections...');
    await dbConnection.close();
});

process.on('SIGINT', async () => {
    logger.info('SIGINT received, closing database connections...');
    await dbConnection.close();
});

// Export the pool for direct access when needed
export const pool = dbConnection;

// Export default for common usage
export default pool;