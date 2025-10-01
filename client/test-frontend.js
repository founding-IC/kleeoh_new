/**
 * Frontend Testing Suite Runner
 * Comprehensive test runner for React components with feature flag integration
 */

const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🚀 Kleeoh Frontend Test Suite Starting...\n');

// Test configuration
const testConfig = {
  testTimeout: 30000,
  testPathPattern: 'src/tests',
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'html', 'lcov'],
  setupFilesAfterEnv: ['<rootDir>/src/tests/setupTests.js']
};

// Create setupTests.js if it doesn't exist
const setupTestsPath = path.join(__dirname, 'src/tests/setupTests.js');
if (!fs.existsSync(setupTestsPath)) {
  const setupTestsContent = `/**
 * Jest DOM Setup for Testing
 */
import '@testing-library/jest-dom';

// Mock fetch API
global.fetch = jest.fn();

// Mock console methods to reduce noise in tests
const originalError = console.error;
const originalWarn = console.warn;

beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: ReactDOM.render is deprecated')
    ) {
      return;
    }
    originalError.call(console, ...args);
  };

  console.warn = (...args) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('componentWillReceiveProps') ||
       args[0].includes('componentWillUpdate'))
    ) {
      return;
    }
    originalWarn.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
  console.warn = originalWarn;
});

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});
`;

  fs.writeFileSync(setupTestsPath, setupTestsContent);
  console.log('✅ Created setupTests.js');
}

// Test suites to run
const testSuites = [
  {
    name: 'Unit Tests - Feature Flag Components',
    pattern: 'src/tests/components/FeatureFlag.test.jsx',
    description: 'Tests feature flag wrapper components and subscription gates'
  },
  {
    name: 'Unit Tests - Patient Registration',
    pattern: 'src/tests/components/PatientRegistration.test.jsx',
    description: 'Tests patient registration component with feature flag integration'
  },
  {
    name: 'End-to-End Tests - Patient Management',
    pattern: 'src/tests/e2e/PatientManagement.e2e.test.jsx',
    description: 'Complete workflow tests for patient management functionality'
  }
];

// Function to run individual test suite
function runTestSuite(suite) {
  return new Promise((resolve, reject) => {
    console.log(`\n📋 Running: ${suite.name}`);
    console.log(`📝 Description: ${suite.description}`);
    console.log(`🎯 Pattern: ${suite.pattern}\n`);

    const testCommand = `npm test -- --testPathPattern="${suite.pattern}" --verbose --no-watch --watchAll=false`;

    const child = exec(testCommand, {
      cwd: __dirname,
      timeout: testConfig.testTimeout
    });

    let output = '';
    let errorOutput = '';

    child.stdout.on('data', (data) => {
      output += data;
      process.stdout.write(data);
    });

    child.stderr.on('data', (data) => {
      errorOutput += data;
      process.stderr.write(data);
    });

    child.on('close', (code) => {
      if (code === 0) {
        console.log(`\n✅ ${suite.name} - PASSED\n`);
        resolve({ suite: suite.name, status: 'PASSED', output });
      } else {
        console.log(`\n❌ ${suite.name} - FAILED (Exit code: ${code})\n`);
        resolve({ suite: suite.name, status: 'FAILED', output, errorOutput, exitCode: code });
      }
    });

    child.on('error', (error) => {
      console.log(`\n💥 ${suite.name} - ERROR: ${error.message}\n`);
      reject({ suite: suite.name, status: 'ERROR', error: error.message });
    });
  });
}

// Function to check if dependencies are available
function checkDependencies() {
  console.log('🔍 Checking dependencies...\n');

  const requiredDeps = [
    '@testing-library/react',
    '@testing-library/jest-dom',
    '@testing-library/user-event',
    'jest'
  ];

  const packageJsonPath = path.join(__dirname, 'package.json');
  if (!fs.existsSync(packageJsonPath)) {
    console.log('❌ package.json not found. Please ensure you are in the correct directory.');
    return false;
  }

  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  const allDeps = { ...packageJson.dependencies, ...packageJson.devDependencies };

  const missingDeps = requiredDeps.filter(dep => !allDeps[dep]);

  if (missingDeps.length > 0) {
    console.log(`❌ Missing dependencies: ${missingDeps.join(', ')}`);
    console.log('📦 Please install missing dependencies first.');
    return false;
  }

  console.log('✅ All required dependencies are available.\n');
  return true;
}

// Function to run all tests
async function runAllTests() {
  console.log('🏁 Starting Frontend Test Execution...\n');

  if (!checkDependencies()) {
    process.exit(1);
  }

  const results = [];
  let totalPassed = 0;
  let totalFailed = 0;
  let totalErrors = 0;

  // Run each test suite
  for (const suite of testSuites) {
    try {
      const result = await runTestSuite(suite);
      results.push(result);

      if (result.status === 'PASSED') {
        totalPassed++;
      } else if (result.status === 'FAILED') {
        totalFailed++;
      }
    } catch (error) {
      results.push(error);
      totalErrors++;
    }
  }

  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 FRONTEND TEST SUMMARY');
  console.log('='.repeat(60));

  results.forEach(result => {
    const status = result.status === 'PASSED' ? '✅' :
                   result.status === 'FAILED' ? '❌' : '💥';
    console.log(`${status} ${result.suite}: ${result.status}`);
  });

  console.log('\n' + '-'.repeat(40));
  console.log(`Total Suites: ${testSuites.length}`);
  console.log(`✅ Passed: ${totalPassed}`);
  console.log(`❌ Failed: ${totalFailed}`);
  console.log(`💥 Errors: ${totalErrors}`);
  console.log('-'.repeat(40));

  // Overall result
  if (totalFailed === 0 && totalErrors === 0) {
    console.log('\n🎉 ALL FRONTEND TESTS PASSED! 🎉');
    console.log('✨ Frontend components and feature flags are working correctly.');

    // Next steps
    console.log('\n📋 NEXT STEPS:');
    console.log('1. ✅ Frontend feature flag integration - COMPLETE');
    console.log('2. ✅ Patient management components - COMPLETE');
    console.log('3. ✅ Comprehensive testing suite - COMPLETE');
    console.log('4. 🔄 Full-stack integration validation - READY');
    console.log('\n🚀 Ready for full-stack integration testing!');

    process.exit(0);
  } else {
    console.log('\n❌ SOME TESTS FAILED');
    console.log('🔧 Please fix failing tests before proceeding.');

    // Show failed tests details
    results.filter(r => r.status === 'FAILED').forEach(result => {
      console.log(`\n❌ ${result.suite}:`);
      if (result.exitCode) {
        console.log(`   Exit Code: ${result.exitCode}`);
      }
      if (result.errorOutput) {
        console.log(`   Error: ${result.errorOutput.slice(0, 200)}...`);
      }
    });

    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n⏹️  Test execution interrupted by user.');
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('\n\n⏹️  Test execution terminated.');
  process.exit(1);
});

// Run the tests
runAllTests().catch(error => {
  console.error('\n💥 Unexpected error during test execution:', error);
  process.exit(1);
});