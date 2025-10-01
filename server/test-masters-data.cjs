const axios = require('axios');

const BASE_URL = 'http://localhost:4001/api';

// Test data configurations
const TEST_DATA = {
  users: [
    {
      username: 'dr.smith',
      email: 'dr.smith@kleeoh.com',
      password: 'Password123!',
      title: 'Dr.',
      first_name: 'John',
      last_name: 'Smith',
      gender: 'Male',
      mobile_primary: '+1-555-0101',
      role: 'doctor',
      specialization: 'Cardiology',
      qualification: 'MD, FACC',
      license_number: 'DOC12345',
      consultation_fee: 500.00,
      status: 'active'
    },
    {
      username: 'dr.johnson',
      email: 'dr.johnson@kleeoh.com',
      password: 'Password123!',
      title: 'Dr.',
      first_name: 'Sarah',
      last_name: 'Johnson',
      gender: 'Female',
      mobile_primary: '+1-555-0102',
      role: 'doctor',
      specialization: 'Orthopedics',
      qualification: 'MD, MS Ortho',
      license_number: 'DOC12346',
      consultation_fee: 600.00,
      status: 'active'
    },
    {
      username: 'receptionist1',
      email: 'reception@kleeoh.com',
      password: 'Password123!',
      title: 'Ms.',
      first_name: 'Emma',
      last_name: 'Wilson',
      gender: 'Female',
      mobile_primary: '+1-555-0103',
      role: 'receptionist',
      status: 'active'
    },
    {
      username: 'nurse1',
      email: 'nurse1@kleeoh.com',
      password: 'Password123!',
      title: 'Ms.',
      first_name: 'Lisa',
      last_name: 'Brown',
      gender: 'Female',
      mobile_primary: '+1-555-0104',
      role: 'nurse',
      qualification: 'BSN, RN',
      status: 'active'
    },
    {
      username: 'admin1',
      email: 'admin@kleeoh.com',
      password: 'Password123!',
      title: 'Mr.',
      first_name: 'Michael',
      last_name: 'Davis',
      gender: 'Male',
      mobile_primary: '+1-555-0105',
      role: 'admin',
      status: 'active'
    }
  ],

  opdServices: [
    {
      serviceCode: 'CONS001',
      serviceName: 'General Consultation',
      description: 'General medical consultation with physician',
      category: 'consultation',
      subCategory: 'general',
      department: 'Medicine',
      defaultDuration: 30,
      price: 500,
      taxRate: 18,
      discountAllowed: true,
      maxDiscountPercent: 10,
      requiresAppointment: true,
      allowWalkIn: true,
      isEmergencyService: false,
      equipmentRequired: ['Stethoscope', 'BP Monitor'],
      roomTypeRequired: 'consultation',
      qualificationRequired: 'MBBS',
      instructions: 'Standard consultation procedure',
      contraindications: 'None',
      preparationRequired: 'None',
      followUpRequired: false,
      followUpDays: 7,
      status: 'active'
    },
    {
      serviceCode: 'CARDIO001',
      serviceName: 'Cardiology Consultation',
      description: 'Specialized cardiology consultation',
      category: 'consultation',
      subCategory: 'specialty',
      department: 'Cardiology',
      defaultDuration: 45,
      price: 800,
      taxRate: 18,
      discountAllowed: true,
      maxDiscountPercent: 5,
      requiresAppointment: true,
      allowWalkIn: false,
      isEmergencyService: false,
      equipmentRequired: ['ECG Machine', 'Stethoscope'],
      roomTypeRequired: 'consultation',
      qualificationRequired: 'MD Cardiology',
      instructions: 'Cardiac assessment and evaluation',
      contraindications: 'None specific',
      preparationRequired: 'Previous ECG reports if available',
      followUpRequired: true,
      followUpDays: 14,
      status: 'active'
    },
    {
      serviceCode: 'ORTHO001',
      serviceName: 'Orthopedic Consultation',
      description: 'Orthopedic evaluation and treatment',
      category: 'consultation',
      subCategory: 'specialty',
      department: 'Orthopedics',
      defaultDuration: 40,
      price: 700,
      taxRate: 18,
      discountAllowed: true,
      maxDiscountPercent: 8,
      requiresAppointment: true,
      allowWalkIn: true,
      isEmergencyService: false,
      equipmentRequired: ['X-Ray Viewer'],
      roomTypeRequired: 'consultation',
      qualificationRequired: 'MS Orthopedics',
      instructions: 'Musculoskeletal examination',
      contraindications: 'Active infection at examination site',
      preparationRequired: 'X-rays if available',
      followUpRequired: true,
      followUpDays: 10,
      status: 'active'
    },
    {
      serviceCode: 'PROC001',
      serviceName: 'ECG Test',
      description: 'Electrocardiogram for heart rhythm analysis',
      category: 'diagnostic',
      subCategory: 'cardiac',
      department: 'Cardiology',
      defaultDuration: 15,
      price: 300,
      taxRate: 18,
      discountAllowed: true,
      maxDiscountPercent: 5,
      requiresAppointment: false,
      allowWalkIn: true,
      isEmergencyService: true,
      equipmentRequired: ['ECG Machine'],
      roomTypeRequired: 'procedure',
      qualificationRequired: 'Technician',
      instructions: 'Patient should be relaxed',
      contraindications: 'None for standard ECG',
      preparationRequired: 'Remove upper garments, no lotion on chest',
      followUpRequired: false,
      followUpDays: 0,
      status: 'active'
    },
    {
      serviceCode: 'XRAY001',
      serviceName: 'X-Ray Examination',
      description: 'Digital X-ray imaging service',
      category: 'diagnostic',
      subCategory: 'imaging',
      department: 'Radiology',
      defaultDuration: 20,
      price: 450,
      taxRate: 18,
      discountAllowed: true,
      maxDiscountPercent: 10,
      requiresAppointment: true,
      allowWalkIn: false,
      isEmergencyService: true,
      equipmentRequired: ['X-Ray Machine', 'Lead Aprons'],
      roomTypeRequired: 'imaging',
      qualificationRequired: 'Radiology Technician',
      instructions: 'Follow radiation safety protocols',
      contraindications: 'Pregnancy (unless emergency)',
      preparationRequired: 'Remove metal objects',
      followUpRequired: false,
      followUpDays: 0,
      status: 'active'
    },
    {
      serviceCode: 'LAB001',
      serviceName: 'Complete Blood Count',
      description: 'Comprehensive blood analysis',
      category: 'diagnostic',
      subCategory: 'laboratory',
      department: 'Laboratory',
      defaultDuration: 10,
      price: 200,
      taxRate: 18,
      discountAllowed: true,
      maxDiscountPercent: 15,
      requiresAppointment: false,
      allowWalkIn: true,
      isEmergencyService: false,
      equipmentRequired: ['Blood Collection Kit', 'Analyzer'],
      roomTypeRequired: 'laboratory',
      qualificationRequired: 'Lab Technician',
      instructions: 'Standard phlebotomy procedure',
      contraindications: 'Severe bleeding disorders',
      preparationRequired: '8-hour fasting preferred',
      followUpRequired: false,
      followUpDays: 0,
      status: 'active'
    },
    {
      serviceCode: 'EMER001',
      serviceName: 'Emergency Consultation',
      description: 'Emergency medical evaluation and treatment',
      category: 'emergency',
      subCategory: 'urgent',
      department: 'Emergency',
      defaultDuration: 60,
      price: 1000,
      taxRate: 18,
      discountAllowed: false,
      maxDiscountPercent: 0,
      requiresAppointment: false,
      allowWalkIn: true,
      isEmergencyService: true,
      equipmentRequired: ['Emergency Kit', 'Monitor', 'Defibrillator'],
      roomTypeRequired: 'emergency',
      qualificationRequired: 'Emergency Medicine',
      instructions: 'Priority triage and immediate assessment',
      contraindications: 'None in emergency',
      preparationRequired: 'None',
      followUpRequired: true,
      followUpDays: 1,
      status: 'active'
    }
  ]
};

// API helper functions
const api = {
  async createUser(userData) {
    try {
      const response = await axios.post(`${BASE_URL}/users`, userData);
      return response.data;
    } catch (error) {
      console.error(`❌ Failed to create user ${userData.username}:`, error.response?.data?.message || error.message);
      return null;
    }
  },

  async createOPDService(serviceData) {
    try {
      const response = await axios.post(`${BASE_URL}/services/opd`, serviceData);
      return response.data;
    } catch (error) {
      console.error(`❌ Failed to create OPD service ${serviceData.serviceCode}:`, error.response?.data?.message || error.message);
      return null;
    }
  },

  async getUsers() {
    try {
      const response = await axios.get(`${BASE_URL}/users`);
      return response.data;
    } catch (error) {
      console.error('❌ Failed to fetch users:', error.response?.data?.message || error.message);
      return null;
    }
  },

  async getOPDServices() {
    try {
      const response = await axios.get(`${BASE_URL}/services/opd`);
      return response.data;
    } catch (error) {
      console.error('❌ Failed to fetch OPD services:', error.response?.data?.message || error.message);
      return null;
    }
  }
};

// Main test data creation functions
async function createTestUsers() {
  console.log('\n🏥 Creating Test Users...');
  console.log('=' .repeat(50));

  let successCount = 0;
  let failCount = 0;

  for (const userData of TEST_DATA.users) {
    console.log(`\n👤 Creating user: ${userData.username} (${userData.role})`);
    const result = await api.createUser(userData);

    if (result) {
      console.log(`✅ Successfully created user: ${userData.first_name} ${userData.last_name}`);
      successCount++;
    } else {
      failCount++;
    }

    // Small delay to avoid overwhelming the server
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.log(`\n📊 User Creation Summary:`);
  console.log(`   ✅ Success: ${successCount}`);
  console.log(`   ❌ Failed: ${failCount}`);
  console.log(`   📈 Total: ${TEST_DATA.users.length}`);

  return { successCount, failCount };
}

async function createTestOPDServices() {
  console.log('\n🏥 Creating Test OPD Services...');
  console.log('=' .repeat(50));

  let successCount = 0;
  let failCount = 0;

  for (const serviceData of TEST_DATA.opdServices) {
    console.log(`\n🔧 Creating service: ${serviceData.serviceCode} - ${serviceData.serviceName}`);
    const result = await api.createOPDService(serviceData);

    if (result) {
      console.log(`✅ Successfully created service: ${serviceData.serviceName}`);
      successCount++;
    } else {
      failCount++;
    }

    // Small delay to avoid overwhelming the server
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.log(`\n📊 OPD Services Creation Summary:`);
  console.log(`   ✅ Success: ${successCount}`);
  console.log(`   ❌ Failed: ${failCount}`);
  console.log(`   📈 Total: ${TEST_DATA.opdServices.length}`);

  return { successCount, failCount };
}

async function verifyTestData() {
  console.log('\n🔍 Verifying Test Data...');
  console.log('=' .repeat(50));

  // Verify users
  console.log('\n👥 Checking Users:');
  const usersResult = await api.getUsers();
  if (usersResult) {
    console.log(`✅ Found ${usersResult.users?.length || 0} users in database`);
    if (usersResult.users?.length > 0) {
      usersResult.users.forEach(user => {
        console.log(`   👤 ${user.first_name} ${user.last_name} (${user.role}) - ${user.status}`);
      });
    }
  }

  // Verify OPD services
  console.log('\n🔧 Checking OPD Services:');
  const servicesResult = await api.getOPDServices();
  if (servicesResult) {
    console.log(`✅ Found ${servicesResult.services?.length || 0} OPD services in database`);
    if (servicesResult.services?.length > 0) {
      servicesResult.services.forEach(service => {
        console.log(`   🔧 ${service.serviceCode} - ${service.serviceName} (${service.category}) - ₹${service.price}`);
      });
    }
  }
}

// Main execution function
async function createAllTestData() {
  console.log('🚀 KLEEOH MASTERS TEST DATA CREATOR');
  console.log('=' .repeat(50));
  console.log('Creating comprehensive test data for all Masters modules...\n');

  try {
    // Check server connectivity
    console.log('🔗 Checking server connectivity...');
    await axios.get(`${BASE_URL.replace('/api', '')}/health`);
    console.log('✅ Server is running and accessible');

    // Create test data
    const userResults = await createTestUsers();
    const serviceResults = await createTestOPDServices();

    // Verify created data
    await verifyTestData();

    // Final summary
    console.log('\n🎉 TEST DATA CREATION COMPLETE!');
    console.log('=' .repeat(50));
    console.log(`📊 Overall Summary:`);
    console.log(`   👥 Users: ${userResults.successCount}/${TEST_DATA.users.length} created`);
    console.log(`   🔧 OPD Services: ${serviceResults.successCount}/${TEST_DATA.opdServices.length} created`);

    const totalSuccess = userResults.successCount + serviceResults.successCount;
    const totalItems = TEST_DATA.users.length + TEST_DATA.opdServices.length;
    const successRate = ((totalSuccess / totalItems) * 100).toFixed(1);

    console.log(`   📈 Success Rate: ${successRate}%`);

    if (successRate == 100) {
      console.log('\n🌟 All test data created successfully!');
      console.log('Ready for end-to-end testing! 🎯');
    } else {
      console.log('\n⚠️  Some items failed to create. Check the logs above for details.');
    }

  } catch (error) {
    console.error('\n❌ Fatal Error:', error.message);
    console.log('\nPlease ensure:');
    console.log('1. Server is running on port 4001');
    console.log('2. Database is connected and accessible');
    console.log('3. All required APIs are implemented');
    process.exit(1);
  }
}

// Error handling
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the test data creation
if (require.main === module) {
  createAllTestData();
}

module.exports = {
  createAllTestData,
  createTestUsers,
  createTestOPDServices,
  verifyTestData,
  TEST_DATA
};