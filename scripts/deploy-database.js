#!/usr/bin/env node

/**
 * Database Deployment Script for Kleeoh Enterprise Medical Platform
 * Deploys comprehensive PostgreSQL + Redis schema with proper sequencing
 */

const fs = require('fs').promises;
const path = require('path');
const { Pool } = require('pg');
const redis = require('redis');

class DatabaseDeployment {
  constructor() {
    this.pgConfig = {
      user: process.env.DB_USER || 'postgres',
      host: process.env.DB_HOST || 'localhost',
      database: process.env.DB_NAME || 'kleeoh_enterprise',
      password: process.env.DB_PASSWORD || 'password',
      port: process.env.DB_PORT || 5432,
    };

    this.redisConfig = {
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD || null,
    };

    this.pool = null;
    this.redisClient = null;
  }

  async init() {
    console.log('🚀 Initializing Kleeoh Enterprise Database Deployment...');

    // Connect to PostgreSQL
    this.pool = new Pool(this.pgConfig);
    console.log('✅ PostgreSQL connection pool created');

    // Connect to Redis
    this.redisClient = redis.createClient(this.redisConfig);
    await this.redisClient.connect();
    console.log('✅ Redis connection established');
  }

  async deployPostgreSQLSchema() {
    console.log('\n📊 Deploying PostgreSQL Schema...');

    const schemaFiles = [
      '01_core_foundation.sql',
      '02_patient_management.sql',
      '03_clinical_management.sql',
      '04_billing_system.sql',
      '05_ocr_documents.sql',
      '06_qr_mobile_health.sql',
      '07_ai_analytics.sql',
      '08_feature_usage_tracking.sql'
    ];

    for (const file of schemaFiles) {
      try {
        console.log(`\n📄 Deploying ${file}...`);
        const filePath = path.join(__dirname, '../database/schema', file);
        const sql = await fs.readFile(filePath, 'utf8');

        // Split SQL file by semicolons and execute each statement
        const statements = sql.split(';').filter(stmt => stmt.trim().length > 0);

        for (const statement of statements) {
          if (statement.trim().length > 0) {
            await this.pool.query(statement.trim());
          }
        }

        console.log(`   ✅ ${file} deployed successfully`);
      } catch (error) {
        console.error(`   ❌ Error deploying ${file}:`, error.message);
        throw error;
      }
    }

    console.log('\n✅ All PostgreSQL schemas deployed successfully!');
  }

  async seedDatabase() {
    console.log('\n🌱 Seeding database with initial data...');

    const seedFiles = [
      '01_initial_data.sql',
      '02_simple_data.sql',
      '03_working_data.sql',
      '04_feature_flag_test_data.sql'
    ];

    for (const file of seedFiles) {
      try {
        console.log(`\n📄 Seeding ${file}...`);
        const filePath = path.join(__dirname, '../database/seeds', file);
        const sql = await fs.readFile(filePath, 'utf8');

        // Split SQL file by semicolons and execute each statement
        const statements = sql.split(';').filter(stmt => stmt.trim().length > 0);

        for (const statement of statements) {
          if (statement.trim().length > 0) {
            await this.pool.query(statement.trim());
          }
        }

        console.log(`   ✅ ${file} seeded successfully`);
      } catch (error) {
        console.error(`   ❌ Error seeding ${file}:`, error.message);
        // Continue with other seed files even if one fails
      }
    }

    console.log('\n✅ Database seeding completed!');
  }

  async setupRedisStructure() {
    console.log('\n🔄 Setting up Redis data structures...');

    try {
      // Set up feature flag cache structure
      await this.redisClient.hSet('feature_flags:cache_info', {
        'last_updated': new Date().toISOString(),
        'version': '1.0.0',
        'total_flags': '0'
      });

      // Set up session management
      await this.redisClient.hSet('sessions:config', {
        'default_ttl': '900', // 15 minutes
        'refresh_ttl': '604800', // 7 days
        'max_sessions_per_user': '5'
      });

      // Set up rate limiting buckets
      await this.redisClient.hSet('rate_limits:config', {
        'login_attempts': '5:300', // 5 attempts per 5 minutes
        'api_requests': '100:60', // 100 requests per minute
        'password_reset': '3:3600' // 3 attempts per hour
      });

      // Set up analytics cache
      await this.redisClient.hSet('analytics:config', {
        'dashboard_cache_ttl': '300', // 5 minutes
        'reports_cache_ttl': '1800', // 30 minutes
        'realtime_metrics_ttl': '60' // 1 minute
      });

      console.log('✅ Redis data structures initialized successfully!');
    } catch (error) {
      console.error('❌ Error setting up Redis structure:', error.message);
      throw error;
    }
  }

  async verifyDeployment() {
    console.log('\n🔍 Verifying deployment...');

    try {
      // Check PostgreSQL tables
      const result = await this.pool.query(`
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
        ORDER BY table_name;
      `);

      console.log(`✅ PostgreSQL: ${result.rows.length} tables created successfully`);
      result.rows.forEach(row => {
        console.log(`   📋 ${row.table_name}`);
      });

      // Check Redis connectivity
      await this.redisClient.ping();
      console.log('✅ Redis: Connection verified successfully');

      // Check feature flags table specifically
      const featureFlagsCheck = await this.pool.query(`
        SELECT COUNT(*) as count FROM feature_flags;
      `);
      console.log(`✅ Feature flags: ${featureFlagsCheck.rows[0].count} flags available`);

      // Check organizations table
      const orgsCheck = await this.pool.query(`
        SELECT COUNT(*) as count FROM organizations;
      `);
      console.log(`✅ Organizations: ${orgsCheck.rows[0].count} organizations configured`);

    } catch (error) {
      console.error('❌ Verification failed:', error.message);
      throw error;
    }
  }

  async cleanup() {
    console.log('\n🧹 Cleaning up connections...');

    if (this.pool) {
      await this.pool.end();
      console.log('✅ PostgreSQL pool closed');
    }

    if (this.redisClient) {
      await this.redisClient.quit();
      console.log('✅ Redis connection closed');
    }
  }

  async deploy() {
    try {
      await this.init();
      await this.deployPostgreSQLSchema();
      await this.seedDatabase();
      await this.setupRedisStructure();
      await this.verifyDeployment();

      console.log('\n🎉 Database deployment completed successfully!');
      console.log('\n📊 Deployment Summary:');
      console.log('   • PostgreSQL schema deployed with all tables');
      console.log('   • Redis data structures initialized');
      console.log('   • Sample data seeded for testing');
      console.log('   • Feature flags system configured');
      console.log('   • Enterprise multi-tenant architecture ready');
      console.log('\n🚀 Your Kleeoh Enterprise Medical Platform is ready!');

    } catch (error) {
      console.error('\n💥 Deployment failed:', error.message);
      process.exit(1);
    } finally {
      await this.cleanup();
    }
  }
}

// Run deployment if this script is executed directly
if (require.main === module) {
  const deployment = new DatabaseDeployment();
  deployment.deploy();
}

module.exports = DatabaseDeployment;