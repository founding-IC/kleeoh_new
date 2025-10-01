/**
 * BASIC APPOINTMENT SYSTEM TEST
 * Simple validation that appointment components load and function
 */

console.log('🏥 KLEEOH APPOINTMENT SYSTEM - BASIC VALIDATION');
console.log('===============================================\n');

async function testAppointmentComponents() {
  const tests = [];

  // Test 1: Check if Appointment model loads
  tests.push(async () => {
    console.log('📦 Test 1: Loading Appointment model...');
    try {
      const Appointment = await import('./src/models/Appointment.js');
      console.log('   ✅ Appointment model loaded successfully');
      console.log(`   ✅ Model type: ${typeof Appointment.default}`);
      return { success: true, component: 'Appointment Model' };
    } catch (error) {
      console.log(`   ❌ Failed to load: ${error.message}`);
      return { success: false, error: error.message };
    }
  });

  // Test 2: Check if appointment controller loads
  tests.push(async () => {
    console.log('\n🎮 Test 2: Loading appointment controller...');
    try {
      const controller = await import('./src/controllers/appointmentController.js');
      const functions = Object.keys(controller);
      console.log('   ✅ Controller loaded successfully');
      console.log(`   ✅ Functions available: ${functions.length}`);
      functions.forEach(fn => console.log(`      - ${fn}`));
      return { success: true, component: 'Appointment Controller', functions };
    } catch (error) {
      console.log(`   ❌ Failed to load: ${error.message}`);
      return { success: false, error: error.message };
    }
  });

  // Test 3: Check if appointment routes load
  tests.push(async () => {
    console.log('\n🛣️  Test 3: Loading appointment routes...');
    try {
      const routes = await import('./src/routes/appointments.js');
      console.log('   ✅ Routes loaded successfully');
      console.log(`   ✅ Route handler type: ${typeof routes.default}`);
      return { success: true, component: 'Appointment Routes' };
    } catch (error) {
      console.log(`   ❌ Failed to load: ${error.message}`);
      return { success: false, error: error.message };
    }
  });

  // Test 4: Check if conflict detection service loads
  tests.push(async () => {
    console.log('\n⚠️  Test 4: Loading conflict detection service...');
    try {
      const conflictService = await import('./src/services/appointmentConflictService.js');
      console.log('   ✅ Conflict detection service loaded successfully');
      console.log(`   ✅ Service type: ${typeof conflictService.default}`);
      return { success: true, component: 'Conflict Detection Service' };
    } catch (error) {
      console.log(`   ❌ Failed to load: ${error.message}`);
      return { success: false, error: error.message };
    }
  });

  // Test 5: Check if feature flag middleware loads
  tests.push(async () => {
    console.log('\n🚩 Test 5: Loading feature flag middleware...');
    try {
      const middleware = await import('./src/middleware/featureFlags.js');
      const functions = Object.keys(middleware);
      console.log('   ✅ Feature flag middleware loaded successfully');
      console.log(`   ✅ Available functions: ${functions.join(', ')}`);
      return { success: true, component: 'Feature Flag Middleware', functions };
    } catch (error) {
      console.log(`   ❌ Failed to load: ${error.message}`);
      return { success: false, error: error.message };
    }
  });

  // Run all tests
  console.log('🚀 Running component validation tests...\n');

  const results = [];
  for (let i = 0; i < tests.length; i++) {
    try {
      const result = await tests[i]();
      results.push(result);
    } catch (error) {
      console.log(`   💥 Test ${i + 1} crashed: ${error.message}`);
      results.push({ success: false, error: error.message, crashed: true });
    }
  }

  return results;
}

async function testBasicFunctionality() {
  console.log('\n🔧 BASIC FUNCTIONALITY TESTS');
  console.log('=============================\n');

  try {
    // Test appointment model methods
    console.log('📋 Testing Appointment model methods...');
    const Appointment = await import('./src/models/Appointment.js');

    if (Appointment.default && typeof Appointment.default === 'object') {
      console.log('   ✅ Appointment model structure looks correct');
    } else {
      console.log('   ⚠️  Appointment model structure may need review');
    }

    // Test controller function availability
    console.log('\n🎯 Testing controller function structure...');
    const controller = await import('./src/controllers/appointmentController.js');
    const expectedFunctions = [
      'getAppointments',
      'getAppointmentById',
      'createAppointment',
      'updateAppointment',
      'cancelAppointment',
      'getDoctorAvailability',
      'getAppointmentStats'
    ];

    const availableFunctions = Object.keys(controller);
    const missingFunctions = expectedFunctions.filter(fn => !availableFunctions.includes(fn));

    if (missingFunctions.length === 0) {
      console.log('   ✅ All expected controller functions are available');
    } else {
      console.log(`   ⚠️  Missing functions: ${missingFunctions.join(', ')}`);
    }

    console.log('\n✅ Basic functionality tests completed');

  } catch (error) {
    console.log(`   ❌ Functionality test failed: ${error.message}`);
  }
}

async function validateFileStructure() {
  console.log('\n📁 FILE STRUCTURE VALIDATION');
  console.log('=============================\n');

  const requiredFiles = [
    './src/models/Appointment.js',
    './src/controllers/appointmentController.js',
    './src/routes/appointments.js',
    './src/services/appointmentConflictService.js',
    './src/middleware/featureFlags.js'
  ];

  console.log('🔍 Checking required files...');

  for (const file of requiredFiles) {
    try {
      await import(file);
      console.log(`   ✅ ${file}`);
    } catch (error) {
      console.log(`   ❌ ${file} - ${error.message}`);
    }
  }
}

async function main() {
  const startTime = Date.now();

  // Validate file structure
  await validateFileStructure();

  // Test component loading
  const componentResults = await testAppointmentComponents();

  // Test basic functionality
  await testBasicFunctionality();

  // Summary
  console.log('\n📊 TEST SUMMARY');
  console.log('===============');

  const passed = componentResults.filter(r => r.success).length;
  const failed = componentResults.length - passed;
  const duration = Date.now() - startTime;

  console.log(`✅ Passed: ${passed}/${componentResults.length}`);
  console.log(`❌ Failed: ${failed}/${componentResults.length}`);
  console.log(`⏱️  Duration: ${duration}ms`);

  if (failed === 0) {
    console.log('\n🎉 All appointment system components loaded successfully!');
    console.log('✅ System ready for integration and testing');
  } else {
    console.log('\n⚠️  Some components failed to load');
    console.log('📝 Review errors above and fix before proceeding');
  }

  console.log('\n🏁 VALIDATION COMPLETE');
  console.log('======================');

  return { passed, failed, total: componentResults.length };
}

// Handle errors
process.on('uncaughtException', (error) => {
  console.log(`💥 Uncaught Exception: ${error.message}`);
  process.exit(1);
});

process.on('unhandledRejection', (error) => {
  console.log(`💥 Unhandled Rejection: ${error.message}`);
  process.exit(1);
});

// Run validation
main().catch(console.error);