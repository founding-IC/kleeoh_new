/**
 * Jest Configuration for Real App Testing
 * Production-ready testing with actual database integration
 */

export default {
  // Test environment
  testEnvironment: 'node',

  // ES Modules support
  transform: {
    '^.+\\.js$': ['babel-jest', {
      presets: [
        ['@babel/preset-env', {
          targets: { node: 'current' },
          modules: false
        }]
      ]
    }]
  },
  transformIgnorePatterns: [
    'node_modules/(?!(chalk|strip-ansi|ansi-regex)/)'
  ],

  // Module resolution
  moduleFileExtensions: ['js', 'json'],

  // Test files
  testMatch: [
    '**/src/tests/*-real.test.js',
    '**/src/tests/integration/*.test.js'
  ],

  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/src/tests/setup-real.js'
  ],

  // Test timeout
  testTimeout: 30000,

  // Coverage
  collectCoverage: true,
  coverageDirectory: 'coverage-real',
  coverageReporters: [
    'text',
    'text-summary',
    'html',
    'json'
  ],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/tests/**',
    '!src/config/**',
    '!src/**/*.test.js',
    '!node_modules/**'
  ],

  // Test environment variables
  testEnvironmentOptions: {
    NODE_ENV: 'test'
  },

  // Verbose output for debugging
  verbose: true,

  // Detect open handles
  detectOpenHandles: true,
  forceExit: true,

  // Reporter configuration
  reporters: ['default'],

  // Global setup/teardown
  globalSetup: '<rootDir>/src/tests/global-setup.js',
  globalTeardown: '<rootDir>/src/tests/global-teardown.js'
};