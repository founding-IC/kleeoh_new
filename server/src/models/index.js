import { sequelize } from '../config/database.js';
import User from './User.js';
import Organization from './Organization.js';
import Patient from './Patient.js';

/**
 * Model associations and exports
 * Enterprise-grade database models with comprehensive relationships
 */

// Define model associations
const initializeAssociations = () => {
  // User belongs to Organization
  User.belongsTo(Organization, {
    foreignKey: 'org_id',
    as: 'Organization',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  // Organization has many Users
  Organization.hasMany(User, {
    foreignKey: 'org_id',
    as: 'Users',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  // Patient belongs to Organization
  Patient.belongsTo(Organization, {
    foreignKey: 'org_id',
    as: 'Organization',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  // Organization has many Patients
  Organization.hasMany(Patient, {
    foreignKey: 'org_id',
    as: 'Patients',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  // Add indexes for performance (with proper error handling)
  const addIndexSafely = async (table, columns, options) => {
    try {
      await sequelize.getQueryInterface().addIndex(table, columns, options);
    } catch (error) {
      if (!error.message.includes('already exists')) {
        console.warn(`Warning: Could not create index ${options.name}:`, error.message);
      }
    }
  };

  // Add indexes asynchronously
  Promise.all([
    addIndexSafely('users', ['org_id', 'email'], { name: 'idx_users_org_email', unique: true }),
    addIndexSafely('users', ['org_id', 'username'], { name: 'idx_users_org_username', unique: true }),
    addIndexSafely('users', ['org_id', 'role', 'status'], { name: 'idx_users_org_role_status' }),
    addIndexSafely('organizations', ['subscription_tier', 'status'], { name: 'idx_organizations_subscription_status' }),
    addIndexSafely('patients', ['org_id'], { name: 'idx_patients_org_id' }),
    addIndexSafely('patients', ['uhid'], { name: 'idx_patients_uhid', unique: true }),
    addIndexSafely('patients', ['mobile_primary'], { name: 'idx_patients_mobile' }),
    addIndexSafely('patients', ['first_name', 'last_name'], { name: 'idx_patients_name' }),
    addIndexSafely('patients', ['date_of_birth'], { name: 'idx_patients_dob' })
  ]).catch(() => {
    // Index creation errors are handled individually
  });
};

// Initialize database and associations
const initializeDatabase = async () => {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully');

    // Verify models without altering existing tables (we've already deployed comprehensive schema)
    await sequelize.sync({ alter: false }); // Never alter existing tables
    console.log('✅ Database models verified');

    // Initialize associations
    initializeAssociations();
    console.log('✅ Model associations initialized');

    return true;
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    throw error;
  }
};

// Create default organizations and users for development
const seedDatabase = async () => {
  if (process.env.NODE_ENV === 'production') {
    console.log('⚠️  Skipping database seeding in production');
    return;
  }

  try {
    // Check if data already exists
    const existingOrg = await Organization.findOne();
    if (existingOrg) {
      console.log('📊 Database already seeded');
      return;
    }

    // Create all organizations
    const organizations = await Promise.all([
      Organization.create({
        org_code: 'CMC001',
        org_name: 'City Medical Center',
        org_type: 'hospital',
        subscription_tier: 'enterprise',
        subscription_status: 'active',
        subscription_starts_at: new Date(),
        subscription_ends_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        enabled_modules: ['hms', 'dental', 'pharmacy'],
        analytics_enabled: true,
        ai_enabled: true,
        ai_credits_remaining: 1000,
        ocr_credits_remaining: 1000,
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        phone: '+91-22-2345-6789',
        email: 'admin@citymedical.com',
        license_number: 'MH-12345-2024',
        address: 'Medical Complex, Sector 15, Mumbai'
      }),
      Organization.create({
        org_code: 'SMILE001',
        org_name: 'Smile Dental Clinic',
        org_type: 'dental_practice',
        subscription_tier: 'professional',
        subscription_status: 'active',
        subscription_starts_at: new Date(),
        subscription_ends_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        enabled_modules: ['dental'],
        analytics_enabled: true,
        ai_enabled: true,
        ai_credits_remaining: 500,
        ocr_credits_remaining: 500,
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        phone: '+91-22-2567-8901',
        email: 'contact@smiledentalclinic.com',
        license_number: 'DN-54321-2024',
        address: 'Dental Plaza, Bandra West, Mumbai'
      }),
      Organization.create({
        org_code: 'CARE001',
        org_name: 'CareFirst Pharmacy',
        org_type: 'pharmacy',
        subscription_tier: 'professional',
        subscription_status: 'active',
        subscription_starts_at: new Date(),
        subscription_ends_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        enabled_modules: ['pharmacy'],
        analytics_enabled: true,
        ai_enabled: false,
        ai_credits_remaining: 0,
        ocr_credits_remaining: 200,
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        phone: '+91-22-2789-0123',
        email: 'info@carefirstpharmacy.com',
        license_number: 'PH-98765-2024',
        address: 'Healthcare Mall, Andheri East, Mumbai'
      }),
      Organization.create({
        org_code: 'FAMILY001',
        org_name: 'Family Health Clinic',
        org_type: 'clinic',
        subscription_tier: 'starter',
        subscription_status: 'active',
        subscription_starts_at: new Date(),
        subscription_ends_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        enabled_modules: ['hms'],
        analytics_enabled: false,
        ai_enabled: false,
        ai_credits_remaining: 0,
        ocr_credits_remaining: 50,
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        phone: '+91-22-2890-1234',
        email: 'contact@familyhealthclinic.com',
        license_number: 'CL-11111-2024',
        address: 'Community Center, Juhu, Mumbai'
      }),
      Organization.create({
        org_code: 'MULTI001',
        org_name: 'Apollo Multi-Specialty Hospital',
        org_type: 'multi_specialty',
        subscription_tier: 'multi_location',
        subscription_status: 'active',
        subscription_starts_at: new Date(),
        subscription_ends_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        enabled_modules: ['hms', 'dental', 'pharmacy'],
        analytics_enabled: true,
        ai_enabled: true,
        ai_credits_remaining: 2000,
        ocr_credits_remaining: 2000,
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        phone: '+91-22-3456-7890',
        email: 'admin@apollomumbai.com',
        license_number: 'MS-77777-2024',
        address: 'Apollo Campus, Powai, Mumbai'
      })
    ]);

    // Create all users for each organization
    const users = [];

    // City Medical Center Users
    users.push(
      await User.create({
        org_id: organizations[0].id,
        employee_id: 'CMC-ADMIN-001',
        username: 'super_admin',
        email: 'superadmin@citymedical.com',
        password_hash: 'SuperAdmin123!',
        title: 'Mr.',
        first_name: 'Rajesh',
        last_name: 'Sharma',
        mobile_primary: '+91-98765-00001',
        role: 'super_admin',
        department: 'Administration',
        specialization: 'Healthcare Administration',
        can_access_modules: ['hms', 'dental', 'pharmacy'],
        permissions: {
          all_access: true,
          features: [
            'CORE_DASHBOARD_PAGE', 'CORE_PATIENTS_PAGE', 'CORE_SETTINGS_PAGE',
            'DASHBOARD_REVENUE_WIDGET', 'PATIENT_ADVANCED_STATS', 'HMS_IPD_PAGE',
            'HMS_IPD_MANAGEMENT', 'HMS_BED_MANAGEMENT', 'DOCTOR_PERFORMANCE_ANALYTICS',
            'PHARMACY_MODULE', 'PHARMACY_ADVANCED_INVENTORY', 'DENTAL_MODULE',
            'PATIENT_PHOTO_UPLOAD', 'QR_HEALTH_RECORDS_GENERATION', 'AI_INSIGHTS_PAGE',
            'VOICE_TO_TEXT_TRANSCRIPTION', 'OCR_INSURANCE_CARD_SCAN', 'TELEMEDICINE_VIDEO_CALLS',
            'WHITE_LABEL_BRANDING', 'API_ACCESS_ENABLED', 'MULTI_LOCATION_MANAGEMENT',
            'CUSTOM_INTEGRATIONS'
          ]
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[0].id,
        employee_id: 'CMC-CMO-001',
        username: 'cmo_hospital',
        email: 'cmo@citymedical.com',
        password_hash: 'CMO123!',
        title: 'Dr.',
        first_name: 'Priya',
        last_name: 'Patel',
        mobile_primary: '+91-98765-00002',
        role: 'doctor',
        department: 'Chief Medical Office',
        specialization: 'Internal Medicine',
        can_access_modules: ['hms'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'HMS_OPD_PAGE', 'HMS_IPD_PAGE', 'DOCTOR_PERFORMANCE_ANALYTICS']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[0].id,
        employee_id: 'CMC-CARD-001',
        username: 'cardio_specialist',
        email: 'cardio@citymedical.com',
        password_hash: 'Cardio123!',
        title: 'Dr.',
        first_name: 'Arun',
        last_name: 'Kumar',
        mobile_primary: '+91-98765-00003',
        role: 'doctor',
        department: 'Cardiology',
        specialization: 'Interventional Cardiology',
        can_access_modules: ['hms'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'HMS_OPD_PAGE', 'HMS_IPD_PAGE']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[0].id,
        employee_id: 'CMC-SURG-001',
        username: 'surgeon_general',
        email: 'surgeon@citymedical.com',
        password_hash: 'Surgeon123!',
        title: 'Dr.',
        first_name: 'Meera',
        last_name: 'Singh',
        mobile_primary: '+91-98765-00004',
        role: 'doctor',
        department: 'Surgery',
        specialization: 'General Surgery',
        can_access_modules: ['hms'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'HMS_OPD_PAGE', 'HMS_IPD_PAGE']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[0].id,
        employee_id: 'CMC-NURSE-001',
        username: 'head_nurse',
        email: 'headnurse@citymedical.com',
        password_hash: 'Nurse123!',
        title: 'Mrs.',
        first_name: 'Sunita',
        last_name: 'Joshi',
        mobile_primary: '+91-98765-00005',
        role: 'nurse',
        department: 'Nursing',
        specialization: 'Critical Care Nursing',
        can_access_modules: ['hms'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'HMS_OPD_PAGE', 'HMS_IPD_PAGE']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[0].id,
        employee_id: 'CMC-EMER-001',
        username: 'emergency_doc',
        email: 'emergency@citymedical.com',
        password_hash: 'Emergency123!',
        title: 'Dr.',
        first_name: 'Vikram',
        last_name: 'Gupta',
        mobile_primary: '+91-98765-00006',
        role: 'doctor',
        department: 'Emergency',
        specialization: 'Emergency Medicine',
        can_access_modules: ['hms'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'HMS_OPD_PAGE', 'HMS_IPD_PAGE']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[0].id,
        employee_id: 'CMC-LAB-001',
        username: 'lab_tech_senior',
        email: 'labtech@citymedical.com',
        password_hash: 'LabTech123!',
        title: 'Mr.',
        first_name: 'Suresh',
        last_name: 'Reddy',
        mobile_primary: '+91-98765-00007',
        role: 'lab_technician',
        department: 'Laboratory',
        specialization: 'Clinical Pathology',
        can_access_modules: ['hms'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'HMS_OPD_PAGE']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[0].id,
        employee_id: 'CMC-BILL-001',
        username: 'billing_manager',
        email: 'billing@citymedical.com',
        password_hash: 'Billing123!',
        title: 'Ms.',
        first_name: 'Kavya',
        last_name: 'Agarwal',
        mobile_primary: '+91-98765-00008',
        role: 'billing_staff',
        department: 'Finance',
        specialization: 'Medical Billing',
        can_access_modules: ['hms'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'HMS_OPD_PAGE', 'DASHBOARD_REVENUE_WIDGET']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[0].id,
        employee_id: 'CMC-RCPT-001',
        username: 'reception_head',
        email: 'reception@citymedical.com',
        password_hash: 'Reception123!',
        title: 'Mrs.',
        first_name: 'Neha',
        last_name: 'Verma',
        mobile_primary: '+91-98765-00009',
        role: 'receptionist',
        department: 'Front Office',
        specialization: 'Patient Relations',
        can_access_modules: ['hms'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'HMS_OPD_PAGE', 'PATIENT_PHOTO_UPLOAD']
        },
        status: 'active'
      })
    );

    // Smile Dental Clinic Users
    users.push(
      await User.create({
        org_id: organizations[1].id,
        employee_id: 'SMILE-ADMIN-001',
        username: 'dental_admin',
        email: 'admin@smiledentalclinic.com',
        password_hash: 'DentalAdmin123!',
        title: 'Dr.',
        first_name: 'Rohit',
        last_name: 'Malhotra',
        mobile_primary: '+91-98765-10001',
        role: 'admin',
        department: 'Administration',
        specialization: 'Dental Administration',
        can_access_modules: ['dental'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'DENTAL_MODULE', 'PATIENT_PHOTO_UPLOAD']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[1].id,
        employee_id: 'SMILE-DENT-001',
        username: 'chief_dentist',
        email: 'chief@smiledentalclinic.com',
        password_hash: 'ChiefDentist123!',
        title: 'Dr.',
        first_name: 'Anjali',
        last_name: 'Desai',
        mobile_primary: '+91-98765-10002',
        role: 'dentist',
        department: 'General Dentistry',
        specialization: 'General Dentistry',
        can_access_modules: ['dental'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'DENTAL_MODULE']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[1].id,
        employee_id: 'SMILE-ORTHO-001',
        username: 'orthodontist',
        email: 'ortho@smiledentalclinic.com',
        password_hash: 'Ortho123!',
        title: 'Dr.',
        first_name: 'Ravi',
        last_name: 'Krishnan',
        mobile_primary: '+91-98765-10003',
        role: 'dentist',
        department: 'Orthodontics',
        specialization: 'Orthodontics',
        can_access_modules: ['dental'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'DENTAL_MODULE']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[1].id,
        employee_id: 'SMILE-OSURG-001',
        username: 'oral_surgeon',
        email: 'surgery@smiledentalclinic.com',
        password_hash: 'OralSurg123!',
        title: 'Dr.',
        first_name: 'Deepika',
        last_name: 'Iyer',
        mobile_primary: '+91-98765-10004',
        role: 'dentist',
        department: 'Oral Surgery',
        specialization: 'Oral and Maxillofacial Surgery',
        can_access_modules: ['dental'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'DENTAL_MODULE']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[1].id,
        employee_id: 'SMILE-HYGN-001',
        username: 'dental_hygienist',
        email: 'hygienist@smiledentalclinic.com',
        password_hash: 'Hygienist123!',
        title: 'Ms.',
        first_name: 'Pooja',
        last_name: 'Nair',
        mobile_primary: '+91-98765-10005',
        role: 'nurse',
        department: 'Dental Hygiene',
        specialization: 'Dental Hygiene',
        can_access_modules: ['dental'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'DENTAL_MODULE']
        },
        status: 'active'
      })
    );

    // CareFirst Pharmacy Users
    users.push(
      await User.create({
        org_id: organizations[2].id,
        employee_id: 'CARE-ADMIN-001',
        username: 'pharma_admin',
        email: 'admin@carefirstpharmacy.com',
        password_hash: 'PharmaAdmin123!',
        title: 'Mr.',
        first_name: 'Amit',
        last_name: 'Shah',
        mobile_primary: '+91-98765-20001',
        role: 'admin',
        department: 'Administration',
        specialization: 'Pharmacy Administration',
        can_access_modules: ['pharmacy'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'PHARMACY_MODULE', 'PHARMACY_ADVANCED_INVENTORY']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[2].id,
        employee_id: 'CARE-PHARMA-001',
        username: 'chief_pharmacist',
        email: 'chief@carefirstpharmacy.com',
        password_hash: 'ChiefPharma123!',
        title: 'Dr.',
        first_name: 'Sneha',
        last_name: 'Kulkarni',
        mobile_primary: '+91-98765-20002',
        role: 'pharmacist',
        department: 'Clinical Pharmacy',
        specialization: 'Clinical Pharmacy',
        can_access_modules: ['pharmacy'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'PHARMACY_MODULE']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[2].id,
        employee_id: 'CARE-INV-001',
        username: 'inventory_manager',
        email: 'inventory@carefirstpharmacy.com',
        password_hash: 'Inventory123!',
        title: 'Mr.',
        first_name: 'Kiran',
        last_name: 'Patil',
        mobile_primary: '+91-98765-20003',
        role: 'pharmacist',
        department: 'Inventory Management',
        specialization: 'Pharmaceutical Inventory',
        can_access_modules: ['pharmacy'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'PHARMACY_MODULE', 'PHARMACY_ADVANCED_INVENTORY']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[2].id,
        employee_id: 'CARE-TECH-001',
        username: 'pharma_tech',
        email: 'tech@carefirstpharmacy.com',
        password_hash: 'PharmaTech123!',
        title: 'Ms.',
        first_name: 'Priyanka',
        last_name: 'Jain',
        mobile_primary: '+91-98765-20004',
        role: 'pharmacist',
        department: 'Dispensing',
        specialization: 'Pharmaceutical Technology',
        can_access_modules: ['pharmacy'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'PHARMACY_MODULE']
        },
        status: 'active'
      })
    );

    // Family Health Clinic Users
    users.push(
      await User.create({
        org_id: organizations[3].id,
        employee_id: 'FAMILY-DOC-001',
        username: 'clinic_doctor',
        email: 'doctor@familyhealthclinic.com',
        password_hash: 'ClinicDoc123!',
        title: 'Dr.',
        first_name: 'Arjun',
        last_name: 'Mehta',
        mobile_primary: '+91-98765-30001',
        role: 'doctor',
        department: 'General Medicine',
        specialization: 'Family Medicine',
        can_access_modules: ['hms'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'HMS_OPD_PAGE']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[3].id,
        employee_id: 'FAMILY-NURSE-001',
        username: 'clinic_nurse',
        email: 'nurse@familyhealthclinic.com',
        password_hash: 'ClinicNurse123!',
        title: 'Mrs.',
        first_name: 'Rekha',
        last_name: 'Sharma',
        mobile_primary: '+91-98765-30002',
        role: 'nurse',
        department: 'General Nursing',
        specialization: 'Community Health Nursing',
        can_access_modules: ['hms'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'HMS_OPD_PAGE']
        },
        status: 'active'
      })
    );

    // Apollo Multi-Specialty Hospital Users
    users.push(
      await User.create({
        org_id: organizations[4].id,
        employee_id: 'APOLLO-CEO-001',
        username: 'apollo_ceo',
        email: 'ceo@apollomumbai.com',
        password_hash: 'ApolloCEO123!',
        title: 'Dr.',
        first_name: 'Rajesh',
        last_name: 'Khanna',
        mobile_primary: '+91-98765-40001',
        role: 'super_admin',
        department: 'Executive',
        specialization: 'Healthcare Leadership',
        can_access_modules: ['hms', 'dental', 'pharmacy'],
        permissions: {
          all_access: true,
          features: [
            'CORE_DASHBOARD_PAGE', 'CORE_PATIENTS_PAGE', 'CORE_SETTINGS_PAGE',
            'DASHBOARD_REVENUE_WIDGET', 'PATIENT_ADVANCED_STATS', 'HMS_IPD_PAGE',
            'HMS_IPD_MANAGEMENT', 'HMS_BED_MANAGEMENT', 'DOCTOR_PERFORMANCE_ANALYTICS',
            'PHARMACY_MODULE', 'PHARMACY_ADVANCED_INVENTORY', 'DENTAL_MODULE',
            'PATIENT_PHOTO_UPLOAD', 'QR_HEALTH_RECORDS_GENERATION', 'AI_INSIGHTS_PAGE',
            'VOICE_TO_TEXT_TRANSCRIPTION', 'OCR_INSURANCE_CARD_SCAN', 'TELEMEDICINE_VIDEO_CALLS',
            'WHITE_LABEL_BRANDING', 'API_ACCESS_ENABLED', 'MULTI_LOCATION_MANAGEMENT',
            'CUSTOM_INTEGRATIONS'
          ]
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[4].id,
        employee_id: 'APOLLO-CARD-001',
        username: 'apollo_cardio',
        email: 'cardio@apollomumbai.com',
        password_hash: 'ApolloCardio123!',
        title: 'Dr.',
        first_name: 'Sanjay',
        last_name: 'Bansal',
        mobile_primary: '+91-98765-40002',
        role: 'doctor',
        department: 'Cardiology',
        specialization: 'Cardiac Surgery',
        can_access_modules: ['hms'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'HMS_OPD_PAGE', 'HMS_IPD_PAGE']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[4].id,
        employee_id: 'APOLLO-NEURO-001',
        username: 'apollo_neuro',
        email: 'neuro@apollomumbai.com',
        password_hash: 'ApolloNeuro123!',
        title: 'Dr.',
        first_name: 'Shweta',
        last_name: 'Rao',
        mobile_primary: '+91-98765-40003',
        role: 'doctor',
        department: 'Neurology',
        specialization: 'Neurosurgery',
        can_access_modules: ['hms'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'HMS_OPD_PAGE', 'HMS_IPD_PAGE']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[4].id,
        employee_id: 'APOLLO-PEDS-001',
        username: 'apollo_pediatric',
        email: 'pediatric@apollomumbai.com',
        password_hash: 'ApolloPeds123!',
        title: 'Dr.',
        first_name: 'Madhavi',
        last_name: 'Nambiar',
        mobile_primary: '+91-98765-40004',
        role: 'doctor',
        department: 'Pediatrics',
        specialization: 'Pediatric Surgery',
        can_access_modules: ['hms'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'HMS_OPD_PAGE', 'HMS_IPD_PAGE']
        },
        status: 'active'
      }),
      await User.create({
        org_id: organizations[4].id,
        employee_id: 'APOLLO-RADIO-001',
        username: 'apollo_radiology',
        email: 'radiology@apollomumbai.com',
        password_hash: 'ApolloRadio123!',
        title: 'Dr.',
        first_name: 'Vishal',
        last_name: 'Chopra',
        mobile_primary: '+91-98765-40005',
        role: 'radiologist',
        department: 'Radiology',
        specialization: 'Interventional Radiology',
        can_access_modules: ['hms'],
        permissions: {
          features: ['CORE_DASHBOARD_PAGE', 'HMS_OPD_PAGE', 'HMS_IPD_PAGE']
        },
        status: 'active'
      })
    );

    console.log('🌱 Database seeded successfully');
    console.log('📋 Test Accounts Created:');
    console.log('🏥 HOSPITAL ROLES (City Medical Center):');
    console.log(`   👑 Super Admin: super_admin / SuperAdmin123! (${users[0].email})`);
    console.log(`   👨‍⚕️ CMO: cmo_hospital / CMO123! (${users[1].email})`);
    console.log(`   ❤️ Cardiologist: cardio_specialist / Cardio123! (${users[2].email})`);
    console.log(`   🔪 Surgeon: surgeon_general / Surgeon123! (${users[3].email})`);
    console.log(`   🚨 Emergency: emergency_doc / Emergency123! (${users[5].email})`);
    console.log(`   👩‍⚕️ Head Nurse: head_nurse / Nurse123! (${users[4].email})`);
    console.log(`   🧪 Lab Tech: lab_tech_senior / LabTech123! (${users[6].email})`);
    console.log(`   💰 Billing: billing_manager / Billing123! (${users[7].email})`);
    console.log(`   📞 Reception: reception_head / Reception123! (${users[8].email})`);

    console.log('🦷 DENTAL PRACTICE (Smile Dental Clinic):');
    console.log(`   👑 Dental Admin: dental_admin / DentalAdmin123! (${users[9].email})`);
    console.log(`   🦷 Chief Dentist: chief_dentist / ChiefDentist123! (${users[10].email})`);
    console.log(`   🦷 Orthodontist: orthodontist / Ortho123! (${users[11].email})`);
    console.log(`   🔪 Oral Surgeon: oral_surgeon / OralSurg123! (${users[12].email})`);
    console.log(`   🧼 Hygienist: dental_hygienist / Hygienist123! (${users[13].email})`);

    console.log('💊 PHARMACY (CareFirst Pharmacy):');
    console.log(`   👑 Pharma Admin: pharma_admin / PharmaAdmin123! (${users[14].email})`);
    console.log(`   💊 Chief Pharmacist: chief_pharmacist / ChiefPharma123! (${users[15].email})`);
    console.log(`   📦 Inventory: inventory_manager / Inventory123! (${users[16].email})`);
    console.log(`   🔬 Pharma Tech: pharma_tech / PharmaTech123! (${users[17].email})`);

    console.log('🏥 CLINIC (Family Health Clinic):');
    console.log(`   👨‍⚕️ Family Doctor: clinic_doctor / ClinicDoc123! (${users[18].email})`);
    console.log(`   👩‍⚕️ Clinic Nurse: clinic_nurse / ClinicNurse123! (${users[19].email})`);

    console.log('🏥 MULTI-SPECIALTY (Apollo Hospital):');
    console.log(`   👑 Apollo CEO: apollo_ceo / ApolloCEO123! (${users[20].email})`);
    console.log(`   ❤️ Cardiac Surgeon: apollo_cardio / ApolloCardio123! (${users[21].email})`);
    console.log(`   🧠 Neurosurgeon: apollo_neuro / ApolloNeuro123! (${users[22].email})`);
    console.log(`   👶 Pediatric Surgeon: apollo_pediatric / ApolloPeds123! (${users[23].email})`);
    console.log(`   📸 Radiologist: apollo_radiology / ApolloRadio123! (${users[24].email})`);

  } catch (error) {
    console.error('❌ Database seeding failed:', error.message);
    throw error;
  }
};

// Database health check
const healthCheck = async () => {
  try {
    await sequelize.query('SELECT 1 as health_check');
    return {
      status: 'healthy',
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

// Get database statistics
const getDatabaseStats = async () => {
  try {
    const stats = await sequelize.query(`
      SELECT
        schemaname,
        tablename,
        n_tup_ins as inserts,
        n_tup_upd as updates,
        n_tup_del as deletes,
        n_live_tup as live_tuples,
        n_dead_tup as dead_tuples
      FROM pg_stat_user_tables
      WHERE schemaname = 'public'
      ORDER BY tablename;
    `, {
      type: sequelize.QueryTypes.SELECT
    });

    return {
      tables: stats,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    return {
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

// Export models and utilities
export {
  sequelize,
  User,
  Organization,
  Patient,
  initializeDatabase,
  seedDatabase,
  healthCheck,
  getDatabaseStats
};

export default {
  sequelize,
  User,
  Organization,
  Patient,
  initializeDatabase,
  seedDatabase,
  healthCheck,
  getDatabaseStats
};
