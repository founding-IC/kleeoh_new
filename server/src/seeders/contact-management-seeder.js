import { sequelize } from '../config/database.js';
import { DataTypes } from 'sequelize';

// Contact Management Models
const Contact = sequelize.define('Contact', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  org_id: { type: DataTypes.BIGINT, allowNull: false },

  // Basic Information
  contact_type: {
    type: DataTypes.ENUM('internal', 'external', 'vendor', 'supplier', 'patient_family', 'referring_doctor', 'consultant', 'emergency', 'government', 'insurance'),
    allowNull: false
  },
  category: {
    type: DataTypes.ENUM('doctor', 'nurse', 'admin', 'technician', 'vendor', 'supplier', 'patient', 'family', 'emergency', 'consultant', 'government', 'insurance', 'other'),
    allowNull: false
  },

  // Personal Details
  title: { type: DataTypes.ENUM('Dr.', 'Mr.', 'Mrs.', 'Miss', 'Prof.', 'Er.', 'CA', 'Adv.'), defaultValue: 'Mr.' },
  first_name: { type: DataTypes.STRING(100), allowNull: false },
  middle_name: { type: DataTypes.STRING(100) },
  last_name: { type: DataTypes.STRING(100), allowNull: false },
  display_name: { type: DataTypes.STRING(255) },
  nickname: { type: DataTypes.STRING(100) },

  // Professional Information
  designation: { type: DataTypes.STRING(200) },
  department: { type: DataTypes.STRING(200) },
  specialization: { type: DataTypes.STRING(500) },
  qualification: { type: DataTypes.STRING(500) },
  experience_years: { type: DataTypes.INTEGER },
  license_number: { type: DataTypes.STRING(100) },
  registration_number: { type: DataTypes.STRING(100) },

  // Organization Details
  organization_name: { type: DataTypes.STRING(300) },
  organization_type: { type: DataTypes.STRING(100) },
  organization_address: { type: DataTypes.TEXT },
  website: { type: DataTypes.STRING(255) },

  // Contact Information
  mobile_primary: { type: DataTypes.STRING(15), allowNull: false },
  mobile_secondary: { type: DataTypes.STRING(15) },
  phone_office: { type: DataTypes.STRING(15) },
  phone_home: { type: DataTypes.STRING(15) },
  extension: { type: DataTypes.STRING(10) },

  email_primary: { type: DataTypes.STRING(255) },
  email_secondary: { type: DataTypes.STRING(255) },
  email_office: { type: DataTypes.STRING(255) },

  // Address Information
  address_office: { type: DataTypes.JSON },
  address_home: { type: DataTypes.JSON },
  address_clinic: { type: DataTypes.JSON },

  // Emergency Contact Details
  emergency_relationship: { type: DataTypes.STRING(100) },
  emergency_priority: { type: DataTypes.ENUM('primary', 'secondary', 'tertiary'), defaultValue: 'primary' },
  availability_hours: { type: DataTypes.JSON }, // 24x7, office hours, custom
  response_time_expected: { type: DataTypes.STRING(50) }, // immediate, 30min, 1hour, etc.

  // Social & Communication Preferences
  preferred_communication: { type: DataTypes.ENUM('mobile', 'phone', 'email', 'whatsapp', 'sms'), defaultValue: 'mobile' },
  communication_restrictions: { type: DataTypes.JSON }, // time restrictions, method restrictions
  social_profiles: { type: DataTypes.JSON }, // linkedin, facebook, etc.

  // Professional Network
  referring_capabilities: { type: DataTypes.JSON }, // what they can refer for
  consultation_fee: { type: DataTypes.DECIMAL(10,2) },
  consultation_mode: { type: DataTypes.JSON }, // in-person, video, phone
  accepts_referrals: { type: DataTypes.BOOLEAN, defaultValue: false },

  // Business Information
  tax_id: { type: DataTypes.STRING(50) },
  payment_terms: { type: DataTypes.STRING(100) },
  credit_limit: { type: DataTypes.DECIMAL(12,2) },
  vendor_code: { type: DataTypes.STRING(50) },
  supplier_rating: { type: DataTypes.DECIMAL(3,2) }, // 1-5 rating

  // Relationship & History
  relationship_start_date: { type: DataTypes.DATE },
  last_interaction_date: { type: DataTypes.DATE },
  interaction_frequency: { type: DataTypes.ENUM('daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'as_needed') },
  relationship_strength: { type: DataTypes.ENUM('strong', 'medium', 'weak'), defaultValue: 'medium' },

  // Analytics & Tracking
  total_interactions: { type: DataTypes.INTEGER, defaultValue: 0 },
  total_referrals_sent: { type: DataTypes.INTEGER, defaultValue: 0 },
  total_referrals_received: { type: DataTypes.INTEGER, defaultValue: 0 },
  average_response_time: { type: DataTypes.INTEGER }, // in minutes
  reliability_score: { type: DataTypes.DECIMAL(4,2) }, // 0-100

  // Tags & Categories
  tags: { type: DataTypes.JSON }, // custom tags for organization
  custom_fields: { type: DataTypes.JSON }, // org-specific custom fields
  internal_notes: { type: DataTypes.TEXT },
  public_notes: { type: DataTypes.TEXT },

  // Privacy & Access
  visibility_level: { type: DataTypes.ENUM('public', 'department', 'role_restricted', 'private'), defaultValue: 'department' },
  access_permissions: { type: DataTypes.JSON },
  data_sharing_consent: { type: DataTypes.BOOLEAN, defaultValue: false },

  // Status & Management
  status: { type: DataTypes.ENUM('active', 'inactive', 'blocked', 'pending_verification'), defaultValue: 'active' },
  verified: { type: DataTypes.BOOLEAN, defaultValue: false },
  verification_date: { type: DataTypes.DATE },
  verified_by: { type: DataTypes.BIGINT },

  // Metadata
  created_by: { type: DataTypes.BIGINT, allowNull: false },
  last_updated_by: { type: DataTypes.BIGINT },
  source: { type: DataTypes.ENUM('manual', 'import', 'api', 'referral', 'auto_generated'), defaultValue: 'manual' }
});

const ContactGroup = sequelize.define('ContactGroup', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  org_id: { type: DataTypes.BIGINT, allowNull: false },

  group_name: { type: DataTypes.STRING(200), allowNull: false },
  group_type: { type: DataTypes.ENUM('department', 'specialty', 'location', 'vendor_category', 'emergency_level', 'custom'), allowNull: false },
  description: { type: DataTypes.TEXT },

  // Group Settings
  auto_assignment_rules: { type: DataTypes.JSON },
  notification_settings: { type: DataTypes.JSON },
  escalation_rules: { type: DataTypes.JSON },

  // Access Control
  visibility: { type: DataTypes.ENUM('public', 'restricted', 'private'), defaultValue: 'public' },
  access_roles: { type: DataTypes.JSON },

  created_by: { type: DataTypes.BIGINT, allowNull: false },
  status: { type: DataTypes.ENUM('active', 'inactive'), defaultValue: 'active' }
});

const ContactGroupMember = sequelize.define('ContactGroupMember', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  contact_id: { type: DataTypes.BIGINT, allowNull: false },
  group_id: { type: DataTypes.BIGINT, allowNull: false },

  role_in_group: { type: DataTypes.STRING(100) }, // leader, member, coordinator
  priority_level: { type: DataTypes.INTEGER, defaultValue: 1 }, // 1=highest priority
  notification_enabled: { type: DataTypes.BOOLEAN, defaultValue: true },

  added_by: { type: DataTypes.BIGINT, allowNull: false },
  added_date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
});

const ContactInteraction = sequelize.define('ContactInteraction', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  org_id: { type: DataTypes.BIGINT, allowNull: false },
  contact_id: { type: DataTypes.BIGINT, allowNull: false },

  interaction_type: {
    type: DataTypes.ENUM('call', 'email', 'meeting', 'referral', 'consultation', 'emergency', 'business', 'social', 'other'),
    allowNull: false
  },
  interaction_date: { type: DataTypes.DATE, allowNull: false },
  duration_minutes: { type: DataTypes.INTEGER },

  // Interaction Details
  subject: { type: DataTypes.STRING(300) },
  summary: { type: DataTypes.TEXT },
  outcome: { type: DataTypes.ENUM('successful', 'partial', 'failed', 'pending', 'follow_up_required') },
  follow_up_required: { type: DataTypes.BOOLEAN, defaultValue: false },
  follow_up_date: { type: DataTypes.DATE },

  // Participants
  initiated_by: { type: DataTypes.ENUM('us', 'them'), allowNull: false },
  participants: { type: DataTypes.JSON }, // other people involved

  // Related Records
  patient_id: { type: DataTypes.BIGINT },
  appointment_id: { type: DataTypes.BIGINT },
  referral_id: { type: DataTypes.BIGINT },

  // Communication Details
  communication_method: { type: DataTypes.STRING(50) },
  communication_quality: { type: DataTypes.ENUM('excellent', 'good', 'average', 'poor') },
  response_time_minutes: { type: DataTypes.INTEGER },

  // Documents & Attachments
  attachments: { type: DataTypes.JSON },
  documents_shared: { type: DataTypes.JSON },

  // Analytics
  satisfaction_rating: { type: DataTypes.DECIMAL(3,2) }, // 1-5 rating
  effectiveness_score: { type: DataTypes.DECIMAL(3,2) }, // 1-5 rating

  recorded_by: { type: DataTypes.BIGINT, allowNull: false },
  private_notes: { type: DataTypes.TEXT }
});

const EmergencyContact = sequelize.define('EmergencyContact', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  org_id: { type: DataTypes.BIGINT, allowNull: false },
  contact_id: { type: DataTypes.BIGINT, allowNull: false },

  emergency_type: {
    type: DataTypes.ENUM('medical', 'fire', 'police', 'technical', 'administrative', 'security', 'utilities', 'vendor', 'regulatory'),
    allowNull: false
  },
  priority_level: { type: DataTypes.INTEGER, allowNull: false }, // 1=highest

  // Availability
  available_24x7: { type: DataTypes.BOOLEAN, defaultValue: false },
  availability_schedule: { type: DataTypes.JSON },
  backup_contact_id: { type: DataTypes.BIGINT },

  // Response Details
  expected_response_time: { type: DataTypes.STRING(50) }, // "immediate", "5min", "30min"
  escalation_time: { type: DataTypes.INTEGER }, // minutes before escalating
  escalation_contact_id: { type: DataTypes.BIGINT },

  // Contact Methods (in order of preference)
  contact_methods: { type: DataTypes.JSON }, // ["mobile", "email", "pager"]
  emergency_numbers: { type: DataTypes.JSON }, // special emergency numbers

  // Protocols
  contact_protocol: { type: DataTypes.TEXT }, // how to contact them
  escalation_protocol: { type: DataTypes.TEXT }, // when to escalate
  special_instructions: { type: DataTypes.TEXT },

  // Location & Coverage
  coverage_areas: { type: DataTypes.JSON }, // which areas/departments they cover
  location_restrictions: { type: DataTypes.JSON }, // where they can/cannot respond

  // Performance Tracking
  last_contacted: { type: DataTypes.DATE },
  average_response_time: { type: DataTypes.INTEGER }, // minutes
  total_emergency_calls: { type: DataTypes.INTEGER, defaultValue: 0 },
  successful_responses: { type: DataTypes.INTEGER, defaultValue: 0 },

  status: { type: DataTypes.ENUM('active', 'inactive', 'temporarily_unavailable'), defaultValue: 'active' },
  last_verified: { type: DataTypes.DATE },
  verification_frequency: { type: DataTypes.ENUM('weekly', 'monthly', 'quarterly'), defaultValue: 'monthly' }
});

const ContactNote = sequelize.define('ContactNote', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  contact_id: { type: DataTypes.BIGINT, allowNull: false },

  note_type: { type: DataTypes.ENUM('general', 'interaction', 'warning', 'instruction', 'reminder'), allowNull: false },
  priority: { type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'), defaultValue: 'medium' },

  title: { type: DataTypes.STRING(200) },
  content: { type: DataTypes.TEXT, allowNull: false },

  // Visibility & Access
  visibility: { type: DataTypes.ENUM('public', 'department', 'role_restricted', 'private'), defaultValue: 'department' },
  visible_to_roles: { type: DataTypes.JSON },

  // Alerts & Reminders
  is_alert: { type: DataTypes.BOOLEAN, defaultValue: false },
  alert_until: { type: DataTypes.DATE },
  reminder_date: { type: DataTypes.DATE },

  created_by: { type: DataTypes.BIGINT, allowNull: false },
  status: { type: DataTypes.ENUM('active', 'archived'), defaultValue: 'active' }
});

export const seedContactData = async () => {
  console.log('🌱 Seeding Contact Management data...');

  try {
    await sequelize.sync({ alter: true });

    // Seed Contact Groups
    await ContactGroup.bulkCreate([
      {
        org_id: 1,
        group_name: 'Medical Staff',
        group_type: 'department',
        description: 'All medical professionals',
        created_by: 1
      },
      {
        org_id: 1,
        group_name: 'Emergency Contacts',
        group_type: 'emergency_level',
        description: 'Critical emergency response contacts',
        created_by: 1
      },
      {
        org_id: 1,
        group_name: 'Vendors & Suppliers',
        group_type: 'vendor_category',
        description: 'External vendors and suppliers',
        created_by: 1
      },
      {
        org_id: 1,
        group_name: 'Referring Doctors',
        group_type: 'specialty',
        description: 'External doctors for referrals',
        created_by: 1
      },
      {
        org_id: 1,
        group_name: 'Administrative',
        group_type: 'department',
        description: 'Administrative and support staff',
        created_by: 1
      }
    ], { ignoreDuplicates: true });

    // Seed Contacts
    await Contact.bulkCreate([
      // Internal Medical Staff
      {
        org_id: 1,
        contact_type: 'internal',
        category: 'doctor',
        title: 'Dr.',
        first_name: 'Rajesh',
        last_name: 'Kumar',
        designation: 'Chief of Cardiology',
        department: 'Cardiology',
        specialization: 'Interventional Cardiology',
        mobile_primary: '+91-9876543210',
        email_primary: 'rajesh.kumar@kleeoh.com',
        status: 'active',
        verified: true,
        created_by: 1
      },
      {
        org_id: 1,
        contact_type: 'internal',
        category: 'nurse',
        title: 'Mrs.',
        first_name: 'Priya',
        last_name: 'Sharma',
        designation: 'Head Nurse',
        department: 'ICU',
        mobile_primary: '+91-9876543211',
        email_primary: 'priya.sharma@kleeoh.com',
        status: 'active',
        verified: true,
        created_by: 1
      },

      // External Referring Doctors
      {
        org_id: 1,
        contact_type: 'external',
        category: 'doctor',
        title: 'Dr.',
        first_name: 'Amit',
        last_name: 'Patel',
        designation: 'Consultant Neurologist',
        organization_name: 'Neuro Care Hospital',
        specialization: 'Neurology, Epilepsy',
        mobile_primary: '+91-9876543212',
        email_primary: 'amit.patel@neurocare.com',
        accepts_referrals: true,
        consultation_fee: 1500.00,
        status: 'active',
        verified: true,
        created_by: 1
      },

      // Emergency Contacts
      {
        org_id: 1,
        contact_type: 'emergency',
        category: 'emergency',
        first_name: 'Emergency',
        last_name: 'Fire Department',
        organization_name: 'Ahmedabad Fire Department',
        mobile_primary: '101',
        phone_office: '079-26302101',
        emergency_priority: 'primary',
        availability_hours: { type: '24x7' },
        response_time_expected: 'immediate',
        status: 'active',
        verified: true,
        created_by: 1
      },
      {
        org_id: 1,
        contact_type: 'emergency',
        category: 'emergency',
        first_name: 'Emergency',
        last_name: 'Police',
        organization_name: 'Gujarat Police',
        mobile_primary: '100',
        phone_office: '079-23259909',
        emergency_priority: 'primary',
        availability_hours: { type: '24x7' },
        response_time_expected: 'immediate',
        status: 'active',
        verified: true,
        created_by: 1
      },

      // Vendors
      {
        org_id: 1,
        contact_type: 'vendor',
        category: 'vendor',
        title: 'Mr.',
        first_name: 'Suresh',
        last_name: 'Agarwal',
        designation: 'Sales Manager',
        organization_name: 'MedEquip Supplies Pvt Ltd',
        mobile_primary: '+91-9876543213',
        email_primary: 'suresh@medequip.com',
        vendor_code: 'VEN001',
        payment_terms: 'Net 30',
        supplier_rating: 4.5,
        status: 'active',
        verified: true,
        created_by: 1
      }
    ], { ignoreDuplicates: true });

    // Seed Emergency Contacts
    await EmergencyContact.bulkCreate([
      {
        org_id: 1,
        contact_id: 4, // Fire Department
        emergency_type: 'fire',
        priority_level: 1,
        available_24x7: true,
        expected_response_time: 'immediate',
        contact_methods: ['mobile', 'phone'],
        emergency_numbers: ['101', '079-26302101'],
        contact_protocol: 'Call immediately for any fire emergency',
        coverage_areas: ['entire_facility'],
        status: 'active'
      },
      {
        org_id: 1,
        contact_id: 5, // Police
        emergency_type: 'security',
        priority_level: 1,
        available_24x7: true,
        expected_response_time: 'immediate',
        contact_methods: ['mobile', 'phone'],
        emergency_numbers: ['100', '079-23259909'],
        contact_protocol: 'Call for security incidents or criminal activity',
        coverage_areas: ['entire_facility'],
        status: 'active'
      }
    ], { ignoreDuplicates: true });

    console.log('✅ Contact Management data seeded successfully!');

  } catch (error) {
    console.error('❌ Error seeding contact data:', error);
    throw error;
  }
};

// Run seeder if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedContactData().then(() => {
    process.exit(0);
  }).catch((error) => {
    console.error(error);
    process.exit(1);
  });
}