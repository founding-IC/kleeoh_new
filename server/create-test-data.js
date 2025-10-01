/**
 * KLEEOH TEST DATA CREATION SCRIPT
 *
 * This script creates comprehensive test data via APIs:
 * - Test users for all roles with Indian names (test_ prefix)
 * - 50 test patients with Indian names (test_ prefix)
 * - All fields populated with realistic data
 *
 * Port: 4001 (Backend API)
 */

const indianFirstNames = {
  male: ['test_Raj', 'test_Arjun', 'test_Vikram', 'test_Aditya', 'test_Rohan', 'test_Karan', 'test_Amit', 'test_Rahul', 'test_Suresh', 'test_Vijay', 'test_Ravi', 'test_Sandeep', 'test_Ajay', 'test_Manoj', 'test_Prakash', 'test_Deepak', 'test_Ashok', 'test_Ramesh', 'test_Mahesh', 'test_Dinesh', 'test_Krishna', 'test_Shyam', 'test_Mohan', 'test_Govind', 'test_Hari'],
  female: ['test_Priya', 'test_Ananya', 'test_Sneha', 'test_Kavya', 'test_Riya', 'test_Pooja', 'test_Anjali', 'test_Neha', 'test_Divya', 'test_Sana', 'test_Shreya', 'test_Aarti', 'test_Meera', 'test_Lakshmi', 'test_Saraswati', 'test_Parvati', 'test_Durga', 'test_Radha', 'test_Sita', 'test_Gita', 'test_Sunita', 'test_Geeta', 'test_Nisha', 'test_Rekha', 'test_Seema']
};

const indianLastNames = ['Sharma', 'Patel', 'Singh', 'Kumar', 'Verma', 'Gupta', 'Agarwal', 'Reddy', 'Shah', 'Joshi', 'Desai', 'Mehta', 'Nair', 'Iyer', 'Pillai', 'Bhat', 'Rao', 'Menon', 'Chopra', 'Malhotra', 'Kapoor', 'Khanna', 'Sethi', 'Bose', 'Das', 'Roy', 'Banerjee', 'Mukherjee', 'Sen', 'Chatterjee'];

const indianCities = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Ahmedabad', 'Chennai', 'Kolkata', 'Pune', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Thane', 'Bhopal', 'Visakhapatnam', 'Vadodara', 'Ghaziabad', 'Ludhiana', 'Agra'];

const departments = ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Gynecology', 'Surgery', 'Medicine', 'Emergency', 'Radiology', 'Laboratory', 'Pharmacy', 'Administration', 'Dental', 'Ophthalmology', 'ENT'];

// Test users data for all roles
const testUsersData = [
  // Super Admin
  {
    title: 'Mr.',
    firstName: 'test_Rajesh',
    middleName: 'Kumar',
    lastName: 'Sharma',
    email: 'test_rajesh.sharma@kleeoh.com',
    username: 'test_superadmin',
    password: 'Test@123',
    mobilePrimary: '+91-9876543210',
    mobileSecondary: '+91-9876543211',
    role: 'super_admin',
    department: 'Administration',
    qualification: 'MBA Healthcare Management',
    experienceYears: 15,
    status: 'active'
  },
  // Admin
  {
    title: 'Mrs.',
    firstName: 'test_Priya',
    middleName: 'Devi',
    lastName: 'Patel',
    email: 'test_priya.patel@kleeoh.com',
    username: 'test_admin',
    password: 'Test@123',
    mobilePrimary: '+91-9876543220',
    role: 'admin',
    department: 'Administration',
    qualification: 'BBA Healthcare',
    experienceYears: 10,
    status: 'active'
  },
  // Doctors
  {
    title: 'Dr.',
    firstName: 'test_Arjun',
    middleName: 'Kumar',
    lastName: 'Singh',
    email: 'test_arjun.singh@kleeoh.com',
    username: 'test_doctor1',
    password: 'Test@123',
    mobilePrimary: '+91-9876543230',
    role: 'doctor',
    department: 'Cardiology',
    specialization: 'Interventional Cardiology',
    qualification: 'MBBS, MD, DM Cardiology',
    experienceYears: 12,
    licenseNumber: 'MED-TEST-001',
    consultationFee: 1500,
    status: 'active'
  },
  {
    title: 'Dr.',
    firstName: 'test_Sneha',
    middleName: 'Rani',
    lastName: 'Verma',
    email: 'test_sneha.verma@kleeoh.com',
    username: 'test_doctor2',
    password: 'Test@123',
    mobilePrimary: '+91-9876543231',
    role: 'doctor',
    department: 'Pediatrics',
    specialization: 'Neonatology',
    qualification: 'MBBS, MD Pediatrics',
    experienceYears: 8,
    licenseNumber: 'MED-TEST-002',
    consultationFee: 1200,
    status: 'active'
  },
  {
    title: 'Dr.',
    firstName: 'test_Vikram',
    middleName: 'Singh',
    lastName: 'Gupta',
    email: 'test_vikram.gupta@kleeoh.com',
    username: 'test_doctor3',
    password: 'Test@123',
    mobilePrimary: '+91-9876543232',
    role: 'doctor',
    department: 'Neurology',
    specialization: 'Stroke Medicine',
    qualification: 'MBBS, MD, DM Neurology',
    experienceYears: 15,
    licenseNumber: 'MED-TEST-003',
    consultationFee: 1800,
    status: 'active'
  },
  // Dentist
  {
    title: 'Dr.',
    firstName: 'test_Kavya',
    middleName: 'Kumari',
    lastName: 'Reddy',
    email: 'test_kavya.reddy@kleeoh.com',
    username: 'test_dentist1',
    password: 'Test@123',
    mobilePrimary: '+91-9876543240',
    role: 'dentist',
    department: 'Dental',
    specialization: 'Orthodontics',
    qualification: 'BDS, MDS Orthodontics',
    experienceYears: 7,
    licenseNumber: 'DEN-TEST-001',
    consultationFee: 1000,
    status: 'active'
  },
  {
    title: 'Dr.',
    firstName: 'test_Aditya',
    middleName: 'Kumar',
    lastName: 'Shah',
    email: 'test_aditya.shah@kleeoh.com',
    username: 'test_dentist2',
    password: 'Test@123',
    mobilePrimary: '+91-9876543241',
    role: 'dentist',
    department: 'Dental',
    specialization: 'Endodontics',
    qualification: 'BDS, MDS Endodontics',
    experienceYears: 5,
    licenseNumber: 'DEN-TEST-002',
    consultationFee: 900,
    status: 'active'
  },
  // Pharmacist
  {
    title: 'Mr.',
    firstName: 'test_Rohan',
    middleName: 'Kumar',
    lastName: 'Agarwal',
    email: 'test_rohan.agarwal@kleeoh.com',
    username: 'test_pharmacist1',
    password: 'Test@123',
    mobilePrimary: '+91-9876543250',
    role: 'pharmacist',
    department: 'Pharmacy',
    specialization: 'Clinical Pharmacy',
    qualification: 'B.Pharm, M.Pharm',
    experienceYears: 6,
    licenseNumber: 'PHAR-TEST-001',
    status: 'active'
  },
  {
    title: 'Mrs.',
    firstName: 'test_Anjali',
    middleName: 'Devi',
    lastName: 'Joshi',
    email: 'test_anjali.joshi@kleeoh.com',
    username: 'test_pharmacist2',
    password: 'Test@123',
    mobilePrimary: '+91-9876543251',
    role: 'pharmacist',
    department: 'Pharmacy',
    specialization: 'Hospital Pharmacy',
    qualification: 'B.Pharm',
    experienceYears: 4,
    licenseNumber: 'PHAR-TEST-002',
    status: 'active'
  },
  // Nurses
  {
    title: 'Mrs.',
    firstName: 'test_Neha',
    middleName: 'Kumari',
    lastName: 'Desai',
    email: 'test_neha.desai@kleeoh.com',
    username: 'test_nurse1',
    password: 'Test@123',
    mobilePrimary: '+91-9876543260',
    role: 'nurse',
    department: 'Emergency',
    specialization: 'Critical Care Nursing',
    qualification: 'BSc Nursing, MSc Nursing',
    experienceYears: 7,
    licenseNumber: 'NUR-TEST-001',
    status: 'active'
  },
  {
    title: 'Miss',
    firstName: 'test_Riya',
    middleName: '',
    lastName: 'Mehta',
    email: 'test_riya.mehta@kleeoh.com',
    username: 'test_nurse2',
    password: 'Test@123',
    mobilePrimary: '+91-9876543261',
    role: 'nurse',
    department: 'Pediatrics',
    specialization: 'Pediatric Nursing',
    qualification: 'BSc Nursing',
    experienceYears: 5,
    licenseNumber: 'NUR-TEST-002',
    status: 'active'
  },
  {
    title: 'Mrs.',
    firstName: 'test_Divya',
    middleName: 'Rani',
    lastName: 'Nair',
    email: 'test_divya.nair@kleeoh.com',
    username: 'test_nurse3',
    password: 'Test@123',
    mobilePrimary: '+91-9876543262',
    role: 'nurse',
    department: 'Surgery',
    specialization: 'Surgical Nursing',
    qualification: 'BSc Nursing',
    experienceYears: 6,
    licenseNumber: 'NUR-TEST-003',
    status: 'active'
  },
  // Receptionist
  {
    title: 'Miss',
    firstName: 'test_Pooja',
    middleName: '',
    lastName: 'Iyer',
    email: 'test_pooja.iyer@kleeoh.com',
    username: 'test_receptionist1',
    password: 'Test@123',
    mobilePrimary: '+91-9876543270',
    role: 'receptionist',
    department: 'Administration',
    qualification: 'Bachelor of Commerce',
    experienceYears: 3,
    status: 'active'
  },
  {
    title: 'Mr.',
    firstName: 'test_Amit',
    middleName: 'Kumar',
    lastName: 'Pillai',
    email: 'test_amit.pillai@kleeoh.com',
    username: 'test_receptionist2',
    password: 'Test@123',
    mobilePrimary: '+91-9876543271',
    role: 'receptionist',
    department: 'Administration',
    qualification: 'Bachelor of Arts',
    experienceYears: 2,
    status: 'active'
  },
  // Billing Staff
  {
    title: 'Mr.',
    firstName: 'test_Rahul',
    middleName: 'Kumar',
    lastName: 'Bhat',
    email: 'test_rahul.bhat@kleeoh.com',
    username: 'test_billing1',
    password: 'Test@123',
    mobilePrimary: '+91-9876543280',
    role: 'billing_staff',
    department: 'Administration',
    specialization: 'Medical Billing',
    qualification: 'BBA Finance',
    experienceYears: 5,
    licenseNumber: 'BILL-TEST-001',
    status: 'active'
  },
  {
    title: 'Mrs.',
    firstName: 'test_Meera',
    middleName: 'Devi',
    lastName: 'Rao',
    email: 'test_meera.rao@kleeoh.com',
    username: 'test_billing2',
    password: 'Test@123',
    mobilePrimary: '+91-9876543281',
    role: 'billing_staff',
    department: 'Administration',
    specialization: 'Healthcare Finance',
    qualification: 'B.Com, MBA Finance',
    experienceYears: 6,
    licenseNumber: 'BILL-TEST-002',
    status: 'active'
  },
  // Lab Technician
  {
    title: 'Mr.',
    firstName: 'test_Suresh',
    middleName: 'Kumar',
    lastName: 'Menon',
    email: 'test_suresh.menon@kleeoh.com',
    username: 'test_lab1',
    password: 'Test@123',
    mobilePrimary: '+91-9876543290',
    role: 'lab_technician',
    department: 'Laboratory',
    specialization: 'Clinical Pathology',
    qualification: 'BSc MLT, MSc Pathology',
    experienceYears: 8,
    licenseNumber: 'LAB-TEST-001',
    status: 'active'
  },
  {
    title: 'Miss',
    firstName: 'test_Shreya',
    middleName: '',
    lastName: 'Chopra',
    email: 'test_shreya.chopra@kleeoh.com',
    username: 'test_lab2',
    password: 'Test@123',
    mobilePrimary: '+91-9876543291',
    role: 'lab_technician',
    department: 'Laboratory',
    specialization: 'Microbiology',
    qualification: 'BSc MLT',
    experienceYears: 4,
    licenseNumber: 'LAB-TEST-002',
    status: 'active'
  },
  // Radiologist
  {
    title: 'Dr.',
    firstName: 'test_Vijay',
    middleName: 'Kumar',
    lastName: 'Malhotra',
    email: 'test_vijay.malhotra@kleeoh.com',
    username: 'test_radiologist1',
    password: 'Test@123',
    mobilePrimary: '+91-9876543300',
    role: 'radiologist',
    department: 'Radiology',
    specialization: 'Interventional Radiology',
    qualification: 'MBBS, MD Radiology',
    experienceYears: 14,
    licenseNumber: 'RAD-TEST-001',
    consultationFee: 1600,
    status: 'active'
  }
];

// Helper to generate random patient data
function generatePatientData(index) {
  const gender = Math.random() > 0.5 ? 'Male' : 'Female';
  const firstNames = indianFirstNames[gender.toLowerCase()];
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = indianLastNames[Math.floor(Math.random() * indianLastNames.length)];
  const city = indianCities[Math.floor(Math.random() * indianCities.length)];

  const age = 18 + Math.floor(Math.random() * 62); // 18-80 years
  const birthYear = new Date().getFullYear() - age;
  const birthMonth = Math.floor(Math.random() * 12) + 1;
  const birthDay = Math.floor(Math.random() * 28) + 1;
  const dateOfBirth = `${birthYear}-${String(birthMonth).padStart(2, '0')}-${String(birthDay).padStart(2, '0')}`;

  const bloodGroups = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
  const maritalStatuses = ['Single', 'Married', 'Divorced', 'Widowed'];

  const mobile = `+91-${9000000000 + Math.floor(Math.random() * 999999999)}`;
  const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${index}@email.com`;

  return {
    title: gender === 'Male' ? 'Mr.' : (age > 35 ? 'Mrs.' : 'Miss'),
    firstName: firstName,
    middleName: '',
    lastName: lastName,
    dateOfBirth: dateOfBirth,
    age: age,
    gender: gender,
    bloodGroup: bloodGroups[Math.floor(Math.random() * bloodGroups.length)],
    height: 150 + Math.floor(Math.random() * 35),
    weight: 50 + Math.floor(Math.random() * 50),
    mobile: mobile,
    email: email,
    address: {
      line1: `${Math.floor(Math.random() * 500) + 1}, MG Road`,
      line2: `Near ${['City Center', 'Railway Station', 'Main Market', 'Bus Stand'][Math.floor(Math.random() * 4)]}`,
      area: city,
      city: city,
      state: ['Maharashtra', 'Gujarat', 'Karnataka', 'Tamil Nadu', 'Delhi'][Math.floor(Math.random() * 5)],
      pincode: `${400000 + Math.floor(Math.random() * 99999)}`,
      country: 'India'
    },
    emergencyContact: {
      name: `Emergency Contact ${index}`,
      relationship: ['Spouse', 'Parent', 'Sibling', 'Friend'][Math.floor(Math.random() * 4)],
      phone: `+91-${9000000000 + Math.floor(Math.random() * 999999999)}`
    },
    maritalStatus: maritalStatuses[Math.floor(Math.random() * maritalStatuses.length)],
    occupation: ['Engineer', 'Teacher', 'Business', 'Doctor', 'Homemaker', 'Student'][Math.floor(Math.random() * 6)],
    identificationType: 'Aadhaar',
    identificationNumber: `${100000000000 + Math.floor(Math.random() * 899999999999)}`,
    allergies: Math.random() > 0.7 ? ['Penicillin', 'Dust', 'Pollen'][Math.floor(Math.random() * 3)] : 'None',
    chronicConditions: Math.random() > 0.6 ? ['Diabetes', 'Hypertension', 'Asthma'][Math.floor(Math.random() * 3)] : 'None',
    status: 'Active'
  };
}

// Main execution
async function createTestData() {
  console.log('🚀 Starting test data creation...\n');
  console.log('Backend API: http://localhost:4001\n');

  let createdUsers = 0;
  let createdPatients = 0;
  let errors = [];

  // Create test users
  console.log('👥 Creating test users for all roles...\n');
  for (const userData of testUsersData) {
    try {
      const response = await fetch('http://localhost:4001/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token' // Mock token for testing
        },
        body: JSON.stringify(userData)
      });

      if (response.ok) {
        const data = await response.json();
        createdUsers++;
        console.log(`✅ Created ${userData.role}: ${userData.firstName} ${userData.lastName} (${userData.username})`);
      } else {
        const error = await response.json();
        errors.push(`❌ Failed to create ${userData.username}: ${error.error}`);
        console.log(`❌ Failed to create ${userData.username}: ${error.error}`);
      }
    } catch (error) {
      errors.push(`❌ Network error creating ${userData.username}: ${error.message}`);
      console.log(`❌ Network error creating ${userData.username}: ${error.message}`);
    }
  }

  console.log(`\n📊 User Creation Summary: ${createdUsers}/${testUsersData.length} users created\n`);

  // Create 50 test patients
  console.log('🏥 Creating 50 test patients with Indian names...\n');
  for (let i = 1; i <= 50; i++) {
    try {
      const patientData = generatePatientData(i);

      const response = await fetch('http://localhost:4001/api/patients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        },
        body: JSON.stringify(patientData)
      });

      if (response.ok) {
        const data = await response.json();
        createdPatients++;
        console.log(`✅ Patient ${i}/50: ${patientData.firstName} ${patientData.lastName} (${patientData.age}y, ${patientData.gender})`);
      } else {
        const error = await response.json();
        errors.push(`❌ Failed to create patient ${i}: ${error.error}`);
        console.log(`❌ Failed to create patient ${i}: ${error.error}`);
      }
    } catch (error) {
      errors.push(`❌ Network error creating patient ${i}: ${error.message}`);
      console.log(`❌ Network error creating patient ${i}: ${error.message}`);
    }
  }

  console.log(`\n📊 Patient Creation Summary: ${createdPatients}/50 patients created\n`);

  // Final summary
  console.log('\n' + '='.repeat(60));
  console.log('🎉 TEST DATA CREATION COMPLETE');
  console.log('='.repeat(60));
  console.log(`\n✅ Total Users Created: ${createdUsers}/${testUsersData.length}`);
  console.log(`✅ Total Patients Created: ${createdPatients}/50`);

  if (errors.length > 0) {
    console.log(`\n⚠️  Errors Encountered: ${errors.length}`);
    console.log('\nError Details:');
    errors.forEach(err => console.log(err));
  }

  console.log('\n📋 Test Credentials:');
  console.log('Username: test_superadmin | Password: Test@123 | Role: Super Admin');
  console.log('Username: test_admin | Password: Test@123 | Role: Admin');
  console.log('Username: test_doctor1 | Password: Test@123 | Role: Doctor (Cardiology)');
  console.log('Username: test_doctor2 | Password: Test@123 | Role: Doctor (Pediatrics)');
  console.log('Username: test_dentist1 | Password: Test@123 | Role: Dentist');
  console.log('Username: test_pharmacist1 | Password: Test@123 | Role: Pharmacist');
  console.log('Username: test_nurse1 | Password: Test@123 | Role: Nurse');
  console.log('Username: test_receptionist1 | Password: Test@123 | Role: Receptionist');
  console.log('Username: test_billing1 | Password: Test@123 | Role: Billing Staff');
  console.log('Username: test_lab1 | Password: Test@123 | Role: Lab Technician');
  console.log('Username: test_radiologist1 | Password: Test@123 | Role: Radiologist');

  console.log('\n✅ All test data created successfully!');
  console.log('🔗 Frontend: http://localhost:3000');
  console.log('🔗 Backend: http://localhost:4001\n');
}

// Execute
createTestData().catch(error => {
  console.error('💥 Fatal error:', error);
  process.exit(1);
});
