// Comprehensive user data for different medical practice scenarios
export const DEMO_ORGANIZATIONS = [
  {
    id: 1,
    org_code: 'CMC001',
    org_name: 'City Medical Center',
    org_type: 'hospital',
    subscription_tier: 'enterprise',
    license_number: 'MH-12345-2024',
    address: 'Medical Complex, Sector 15, Mumbai',
    phone: '+91-22-2345-6789',
    email: 'admin@citymedical.com'
  },
  {
    id: 2,
    org_code: 'SMILE001',
    org_name: 'Smile Dental Clinic',
    org_type: 'dental_practice',
    subscription_tier: 'professional',
    license_number: 'DN-54321-2024',
    address: 'Dental Plaza, Bandra West, Mumbai',
    phone: '+91-22-2567-8901',
    email: 'contact@smiledentalclinic.com'
  },
  {
    id: 3,
    org_code: 'CARE001',
    org_name: 'CareFirst Pharmacy',
    org_type: 'pharmacy',
    subscription_tier: 'professional',
    license_number: 'PH-98765-2024',
    address: 'Healthcare Mall, Andheri East, Mumbai',
    phone: '+91-22-2789-0123',
    email: 'info@carefirstpharmacy.com'
  },
  {
    id: 4,
    org_code: 'FAMILY001',
    org_name: 'Family Health Clinic',
    org_type: 'clinic',
    subscription_tier: 'starter',
    license_number: 'CL-11111-2024',
    address: 'Community Center, Juhu, Mumbai',
    phone: '+91-22-2890-1234',
    email: 'contact@familyhealthclinic.com'
  },
  {
    id: 5,
    org_code: 'MULTI001',
    org_name: 'Apollo Multi-Specialty Hospital',
    org_type: 'multi_specialty',
    subscription_tier: 'multi_location',
    license_number: 'MS-77777-2024',
    address: 'Apollo Campus, Powai, Mumbai',
    phone: '+91-22-3456-7890',
    email: 'admin@apollomumbai.com'
  }
];

export const DEMO_USERS = [
  // ========================================
  // CITY MEDICAL CENTER (Hospital) - Enterprise
  // ========================================
  {
    org_id: 1,
    username: 'super_admin',
    email: 'superadmin@citymedical.com',
    password: 'SuperAdmin123!',
    title: 'Mr.',
    first_name: 'Rajesh',
    last_name: 'Sharma',
    role: 'super_admin',
    department: 'Administration',
    specialization: 'Healthcare Administration',
    mobile_primary: '+91-98765-00001',
    employee_id: 'CMC-ADMIN-001'
  },
  {
    org_id: 1,
    username: 'cmo_hospital',
    email: 'cmo@citymedical.com',
    password: 'CMO123!',
    title: 'Dr.',
    first_name: 'Priya',
    last_name: 'Patel',
    role: 'doctor',
    department: 'Chief Medical Office',
    specialization: 'Internal Medicine',
    mobile_primary: '+91-98765-00002',
    employee_id: 'CMC-CMO-001'
  },
  {
    org_id: 1,
    username: 'cardio_specialist',
    email: 'cardio@citymedical.com',
    password: 'Cardio123!',
    title: 'Dr.',
    first_name: 'Arun',
    last_name: 'Kumar',
    role: 'doctor',
    department: 'Cardiology',
    specialization: 'Interventional Cardiology',
    mobile_primary: '+91-98765-00003',
    employee_id: 'CMC-CARD-001'
  },
  {
    org_id: 1,
    username: 'surgeon_general',
    email: 'surgeon@citymedical.com',
    password: 'Surgeon123!',
    title: 'Dr.',
    first_name: 'Meera',
    last_name: 'Singh',
    role: 'doctor',
    department: 'Surgery',
    specialization: 'General Surgery',
    mobile_primary: '+91-98765-00004',
    employee_id: 'CMC-SURG-001'
  },
  {
    org_id: 1,
    username: 'head_nurse',
    email: 'headnurse@citymedical.com',
    password: 'Nurse123!',
    title: 'Mrs.',
    first_name: 'Sunita',
    last_name: 'Joshi',
    role: 'nurse',
    department: 'Nursing',
    specialization: 'Critical Care Nursing',
    mobile_primary: '+91-98765-00005',
    employee_id: 'CMC-NURSE-001'
  },
  {
    org_id: 1,
    username: 'emergency_doc',
    email: 'emergency@citymedical.com',
    password: 'Emergency123!',
    title: 'Dr.',
    first_name: 'Vikram',
    last_name: 'Gupta',
    role: 'doctor',
    department: 'Emergency',
    specialization: 'Emergency Medicine',
    mobile_primary: '+91-98765-00006',
    employee_id: 'CMC-EMER-001'
  },
  {
    org_id: 1,
    username: 'lab_tech_senior',
    email: 'labtech@citymedical.com',
    password: 'LabTech123!',
    title: 'Mr.',
    first_name: 'Suresh',
    last_name: 'Reddy',
    role: 'lab_technician',
    department: 'Laboratory',
    specialization: 'Clinical Pathology',
    mobile_primary: '+91-98765-00007',
    employee_id: 'CMC-LAB-001'
  },
  {
    org_id: 1,
    username: 'billing_manager',
    email: 'billing@citymedical.com',
    password: 'Billing123!',
    title: 'Ms.',
    first_name: 'Kavya',
    last_name: 'Agarwal',
    role: 'billing_staff',
    department: 'Finance',
    specialization: 'Medical Billing',
    mobile_primary: '+91-98765-00008',
    employee_id: 'CMC-BILL-001'
  },
  {
    org_id: 1,
    username: 'reception_head',
    email: 'reception@citymedical.com',
    password: 'Reception123!',
    title: 'Mrs.',
    first_name: 'Neha',
    last_name: 'Verma',
    role: 'receptionist',
    department: 'Front Office',
    specialization: 'Patient Relations',
    mobile_primary: '+91-98765-00009',
    employee_id: 'CMC-RCPT-001'
  },

  // ========================================
  // SMILE DENTAL CLINIC - Professional
  // ========================================
  {
    org_id: 2,
    username: 'dental_admin',
    email: 'admin@smiledentalclinic.com',
    password: 'DentalAdmin123!',
    title: 'Dr.',
    first_name: 'Rohit',
    last_name: 'Malhotra',
    role: 'admin',
    department: 'Administration',
    specialization: 'Dental Administration',
    mobile_primary: '+91-98765-10001',
    employee_id: 'SMILE-ADMIN-001'
  },
  {
    org_id: 2,
    username: 'chief_dentist',
    email: 'chief@smiledentalclinic.com',
    password: 'ChiefDentist123!',
    title: 'Dr.',
    first_name: 'Anjali',
    last_name: 'Desai',
    role: 'dentist',
    department: 'General Dentistry',
    specialization: 'General Dentistry',
    mobile_primary: '+91-98765-10002',
    employee_id: 'SMILE-DENT-001'
  },
  {
    org_id: 2,
    username: 'orthodontist',
    email: 'ortho@smiledentalclinic.com',
    password: 'Ortho123!',
    title: 'Dr.',
    first_name: 'Ravi',
    last_name: 'Krishnan',
    role: 'dentist',
    department: 'Orthodontics',
    specialization: 'Orthodontics',
    mobile_primary: '+91-98765-10003',
    employee_id: 'SMILE-ORTHO-001'
  },
  {
    org_id: 2,
    username: 'oral_surgeon',
    email: 'surgery@smiledentalclinic.com',
    password: 'OralSurg123!',
    title: 'Dr.',
    first_name: 'Deepika',
    last_name: 'Iyer',
    role: 'dentist',
    department: 'Oral Surgery',
    specialization: 'Oral and Maxillofacial Surgery',
    mobile_primary: '+91-98765-10004',
    employee_id: 'SMILE-OSURG-001'
  },
  {
    org_id: 2,
    username: 'dental_hygienist',
    email: 'hygienist@smiledentalclinic.com',
    password: 'Hygienist123!',
    title: 'Ms.',
    first_name: 'Pooja',
    last_name: 'Nair',
    role: 'nurse',
    department: 'Dental Hygiene',
    specialization: 'Dental Hygiene',
    mobile_primary: '+91-98765-10005',
    employee_id: 'SMILE-HYGN-001'
  },

  // ========================================
  // CAREFIRST PHARMACY - Professional
  // ========================================
  {
    org_id: 3,
    username: 'pharma_admin',
    email: 'admin@carefirstpharmacy.com',
    password: 'PharmaAdmin123!',
    title: 'Mr.',
    first_name: 'Amit',
    last_name: 'Shah',
    role: 'admin',
    department: 'Administration',
    specialization: 'Pharmacy Administration',
    mobile_primary: '+91-98765-20001',
    employee_id: 'CARE-ADMIN-001'
  },
  {
    org_id: 3,
    username: 'chief_pharmacist',
    email: 'chief@carefirstpharmacy.com',
    password: 'ChiefPharma123!',
    title: 'Dr.',
    first_name: 'Sneha',
    last_name: 'Kulkarni',
    role: 'pharmacist',
    department: 'Clinical Pharmacy',
    specialization: 'Clinical Pharmacy',
    mobile_primary: '+91-98765-20002',
    employee_id: 'CARE-PHARMA-001'
  },
  {
    org_id: 3,
    username: 'inventory_manager',
    email: 'inventory@carefirstpharmacy.com',
    password: 'Inventory123!',
    title: 'Mr.',
    first_name: 'Kiran',
    last_name: 'Patil',
    role: 'pharmacist',
    department: 'Inventory Management',
    specialization: 'Pharmaceutical Inventory',
    mobile_primary: '+91-98765-20003',
    employee_id: 'CARE-INV-001'
  },
  {
    org_id: 3,
    username: 'pharma_tech',
    email: 'tech@carefirstpharmacy.com',
    password: 'PharmaTech123!',
    title: 'Ms.',
    first_name: 'Priyanka',
    last_name: 'Jain',
    role: 'pharmacist',
    department: 'Dispensing',
    specialization: 'Pharmaceutical Technology',
    mobile_primary: '+91-98765-20004',
    employee_id: 'CARE-TECH-001'
  },

  // ========================================
  // FAMILY HEALTH CLINIC - Starter
  // ========================================
  {
    org_id: 4,
    username: 'clinic_doctor',
    email: 'doctor@familyhealthclinic.com',
    password: 'ClinicDoc123!',
    title: 'Dr.',
    first_name: 'Arjun',
    last_name: 'Mehta',
    role: 'doctor',
    department: 'General Medicine',
    specialization: 'Family Medicine',
    mobile_primary: '+91-98765-30001',
    employee_id: 'FAMILY-DOC-001'
  },
  {
    org_id: 4,
    username: 'clinic_nurse',
    email: 'nurse@familyhealthclinic.com',
    password: 'ClinicNurse123!',
    title: 'Mrs.',
    first_name: 'Rekha',
    last_name: 'Sharma',
    role: 'nurse',
    department: 'General Nursing',
    specialization: 'Community Health Nursing',
    mobile_primary: '+91-98765-30002',
    employee_id: 'FAMILY-NURSE-001'
  },

  // ========================================
  // APOLLO MULTI-SPECIALTY - Multi-Location
  // ========================================
  {
    org_id: 5,
    username: 'apollo_ceo',
    email: 'ceo@apollomumbai.com',
    password: 'ApolloCEO123!',
    title: 'Dr.',
    first_name: 'Rajesh',
    last_name: 'Khanna',
    role: 'super_admin',
    department: 'Executive',
    specialization: 'Healthcare Leadership',
    mobile_primary: '+91-98765-40001',
    employee_id: 'APOLLO-CEO-001'
  },
  {
    org_id: 5,
    username: 'apollo_cardio',
    email: 'cardio@apollomumbai.com',
    password: 'ApolloCardio123!',
    title: 'Dr.',
    first_name: 'Sanjay',
    last_name: 'Bansal',
    role: 'doctor',
    department: 'Cardiology',
    specialization: 'Cardiac Surgery',
    mobile_primary: '+91-98765-40002',
    employee_id: 'APOLLO-CARD-001'
  },
  {
    org_id: 5,
    username: 'apollo_neuro',
    email: 'neuro@apollomumbai.com',
    password: 'ApolloNeuro123!',
    title: 'Dr.',
    first_name: 'Shweta',
    last_name: 'Rao',
    role: 'doctor',
    department: 'Neurology',
    specialization: 'Neurosurgery',
    mobile_primary: '+91-98765-40003',
    employee_id: 'APOLLO-NEURO-001'
  },
  {
    org_id: 5,
    username: 'apollo_pediatric',
    email: 'pediatric@apollomumbai.com',
    password: 'ApolloPeds123!',
    title: 'Dr.',
    first_name: 'Madhavi',
    last_name: 'Nambiar',
    role: 'doctor',
    department: 'Pediatrics',
    specialization: 'Pediatric Surgery',
    mobile_primary: '+91-98765-40004',
    employee_id: 'APOLLO-PEDS-001'
  },
  {
    org_id: 5,
    username: 'apollo_radiology',
    email: 'radiology@apollomumbai.com',
    password: 'ApolloRadio123!',
    title: 'Dr.',
    first_name: 'Vishal',
    last_name: 'Chopra',
    role: 'radiologist',
    department: 'Radiology',
    specialization: 'Interventional Radiology',
    mobile_primary: '+91-98765-40005',
    employee_id: 'APOLLO-RADIO-001'
  }
];

// User role descriptions for UI
export const USER_ROLE_DESCRIPTIONS = {
  super_admin: 'Platform Administrator - Full system access',
  admin: 'Organization Administrator - Manage organization settings',
  doctor: 'Medical Doctor - Patient care and medical decisions',
  dentist: 'Dental Professional - Dental care and treatments',
  pharmacist: 'Pharmacy Professional - Medication management',
  nurse: 'Nursing Staff - Patient care support',
  receptionist: 'Front Office - Patient registration and scheduling',
  billing_staff: 'Billing Department - Financial operations',
  lab_technician: 'Laboratory Staff - Diagnostic testing',
  radiologist: 'Radiology Department - Medical imaging'
};

// Quick access credential groups for testing
export const QUICK_TEST_CREDENTIALS = {
  'Hospital Roles': [
    { username: 'super_admin', password: 'SuperAdmin123!', role: 'Super Admin', org: 'City Medical Center' },
    { username: 'cmo_hospital', password: 'CMO123!', role: 'Chief Medical Officer', org: 'City Medical Center' },
    { username: 'cardio_specialist', password: 'Cardio123!', role: 'Cardiologist', org: 'City Medical Center' },
    { username: 'emergency_doc', password: 'Emergency123!', role: 'Emergency Doctor', org: 'City Medical Center' },
    { username: 'head_nurse', password: 'Nurse123!', role: 'Head Nurse', org: 'City Medical Center' }
  ],
  'Dental Practice': [
    { username: 'dental_admin', password: 'DentalAdmin123!', role: 'Dental Admin', org: 'Smile Dental Clinic' },
    { username: 'chief_dentist', password: 'ChiefDentist123!', role: 'Chief Dentist', org: 'Smile Dental Clinic' },
    { username: 'orthodontist', password: 'Ortho123!', role: 'Orthodontist', org: 'Smile Dental Clinic' },
    { username: 'oral_surgeon', password: 'OralSurg123!', role: 'Oral Surgeon', org: 'Smile Dental Clinic' }
  ],
  'Pharmacy': [
    { username: 'pharma_admin', password: 'PharmaAdmin123!', role: 'Pharmacy Admin', org: 'CareFirst Pharmacy' },
    { username: 'chief_pharmacist', password: 'ChiefPharma123!', role: 'Chief Pharmacist', org: 'CareFirst Pharmacy' },
    { username: 'inventory_manager', password: 'Inventory123!', role: 'Inventory Manager', org: 'CareFirst Pharmacy' }
  ],
  'Clinic': [
    { username: 'clinic_doctor', password: 'ClinicDoc123!', role: 'Family Doctor', org: 'Family Health Clinic' },
    { username: 'clinic_nurse', password: 'ClinicNurse123!', role: 'Clinic Nurse', org: 'Family Health Clinic' }
  ],
  'Multi-Specialty': [
    { username: 'apollo_ceo', password: 'ApolloCEO123!', role: 'CEO', org: 'Apollo Hospital' },
    { username: 'apollo_cardio', password: 'ApolloCardio123!', role: 'Cardiac Surgeon', org: 'Apollo Hospital' },
    { username: 'apollo_neuro', password: 'ApolloNeuro123!', role: 'Neurosurgeon', org: 'Apollo Hospital' },
    { username: 'apollo_pediatric', password: 'ApolloPeds123!', role: 'Pediatric Surgeon', org: 'Apollo Hospital' }
  ]
};

export default {
  DEMO_ORGANIZATIONS,
  DEMO_USERS,
  USER_ROLE_DESCRIPTIONS,
  QUICK_TEST_CREDENTIALS
};
