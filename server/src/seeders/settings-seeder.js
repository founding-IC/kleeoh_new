import { sequelize } from '../config/database.js';
import { DataTypes } from 'sequelize';

// Define models here as well for seeding
const OrganizationSettings = sequelize.define('OrganizationSettings', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  org_id: { type: DataTypes.BIGINT, allowNull: false },
  primary_color: { type: DataTypes.STRING(7), defaultValue: '#1976d2' },
  secondary_color: { type: DataTypes.STRING(7), defaultValue: '#dc004e' },
  working_hours: { type: DataTypes.JSON, defaultValue: { monday: { start: '09:00', end: '18:00' } } },
  notifications_enabled: { type: DataTypes.BOOLEAN, defaultValue: true }
});

const UserRole = sequelize.define('UserRole', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  org_id: { type: DataTypes.BIGINT, allowNull: false },
  name: { type: DataTypes.STRING(100), allowNull: false },
  permissions: { type: DataTypes.JSON, defaultValue: [] },
  description: { type: DataTypes.TEXT }
});

const ReportTemplate = sequelize.define('ReportTemplate', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  org_id: { type: DataTypes.BIGINT, allowNull: false },
  name: { type: DataTypes.STRING(200), allowNull: false },
  type: { type: DataTypes.ENUM('PDF', 'Excel', 'CSV', 'Chart'), defaultValue: 'PDF' },
  layout: { type: DataTypes.STRING(50), defaultValue: 'standard' },
  fields: { type: DataTypes.JSON, defaultValue: [] }
});

const DiagnosisCode = sequelize.define('DiagnosisCode', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  org_id: { type: DataTypes.BIGINT, allowNull: false },
  code: { type: DataTypes.STRING(20), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  category: { type: DataTypes.STRING(100) }
});

const FeatureFlag = sequelize.define('FeatureFlag', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  org_id: { type: DataTypes.BIGINT, allowNull: false },
  name: { type: DataTypes.STRING(100), allowNull: false },
  enabled: { type: DataTypes.BOOLEAN, defaultValue: false },
  environment: { type: DataTypes.ENUM('development', 'staging', 'production'), defaultValue: 'development' },
  rollout_percentage: { type: DataTypes.INTEGER, defaultValue: 0 }
});

const WhiteLabelSettings = sequelize.define('WhiteLabelSettings', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  org_id: { type: DataTypes.BIGINT, allowNull: false },
  logo_url: { type: DataTypes.STRING(500), defaultValue: '/assets/logo.png' },
  primary_color: { type: DataTypes.STRING(7), defaultValue: '#1976d2' },
  favicon_url: { type: DataTypes.STRING(500), defaultValue: '/assets/favicon.ico' },
  company_name: { type: DataTypes.STRING(200), defaultValue: 'Medical Center' }
});

const ReportSettings = sequelize.define('ReportSettings', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  org_id: { type: DataTypes.BIGINT, allowNull: false },
  default_format: { type: DataTypes.ENUM('PDF', 'Excel', 'CSV'), defaultValue: 'PDF' },
  auto_email: { type: DataTypes.BOOLEAN, defaultValue: false },
  retention_days: { type: DataTypes.INTEGER, defaultValue: 365 },
  watermark_enabled: { type: DataTypes.BOOLEAN, defaultValue: true }
});

const DiagnosisSettings = sequelize.define('DiagnosisSettings', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  org_id: { type: DataTypes.BIGINT, allowNull: false },
  icd_version: { type: DataTypes.ENUM('ICD-10', 'ICD-11'), defaultValue: 'ICD-10' },
  auto_suggest: { type: DataTypes.BOOLEAN, defaultValue: true },
  favorites_enabled: { type: DataTypes.BOOLEAN, defaultValue: true },
  custom_codes_allowed: { type: DataTypes.BOOLEAN, defaultValue: false }
});

export const seedSettingsData = async () => {
  console.log('🌱 Seeding Settings data...');
  
  try {
    // Sync models first
    await sequelize.sync({ alter: true });
    
    // Seed UserRoles
    await UserRole.bulkCreate([
      { org_id: 1, name: 'Doctor', permissions: ['view_patients', 'create_consultation', 'prescribe_medication'], description: 'Medical doctor role' },
      { org_id: 1, name: 'Nurse', permissions: ['view_patients', 'update_vitals', 'schedule_appointments'], description: 'Nursing staff role' },
      { org_id: 1, name: 'Receptionist', permissions: ['view_patients', 'schedule_appointments', 'handle_billing'], description: 'Reception desk role' },
      { org_id: 1, name: 'Admin', permissions: ['full_access'], description: 'System administrator role' }
    ], { ignoreDuplicates: true });
    
    // Seed ReportTemplates
    await ReportTemplate.bulkCreate([
      { org_id: 1, name: 'Patient Report', type: 'PDF', layout: 'standard', fields: ['name', 'diagnosis', 'treatment', 'medications'] },
      { org_id: 1, name: 'Lab Report', type: 'PDF', layout: 'lab', fields: ['test_results', 'reference_values', 'doctor_notes'] },
      { org_id: 1, name: 'Prescription', type: 'PDF', layout: 'prescription', fields: ['patient_info', 'medications', 'dosage', 'instructions'] },
      { org_id: 1, name: 'Invoice', type: 'PDF', layout: 'billing', fields: ['patient_details', 'services', 'charges', 'payment_info'] }
    ], { ignoreDuplicates: true });
    
    // Seed DiagnosisCodes
    await DiagnosisCode.bulkCreate([
      { org_id: 1, code: 'I10', description: 'Essential hypertension', category: 'Cardiovascular' },
      { org_id: 1, code: 'E11', description: 'Type 2 diabetes mellitus', category: 'Endocrine' },
      { org_id: 1, code: 'J44', description: 'Chronic obstructive pulmonary disease', category: 'Respiratory' },
      { org_id: 1, code: 'M79.9', description: 'Soft tissue disorder, unspecified', category: 'Musculoskeletal' },
      { org_id: 1, code: 'K59.0', description: 'Constipation', category: 'Digestive' },
      { org_id: 1, code: 'R50.9', description: 'Fever, unspecified', category: 'Symptoms' }
    ], { ignoreDuplicates: true });
    
    // Seed FeatureFlags
    await FeatureFlag.bulkCreate([
      { org_id: 1, name: 'VOICE_TO_TEXT', enabled: true, environment: 'production', rollout_percentage: 100 },
      { org_id: 1, name: 'AI_DIAGNOSTICS', enabled: false, environment: 'development', rollout_percentage: 0 },
      { org_id: 1, name: 'TELEMEDICINE', enabled: true, environment: 'production', rollout_percentage: 50 },
      { org_id: 1, name: 'OCR_PROCESSING', enabled: true, environment: 'production', rollout_percentage: 75 },
      { org_id: 1, name: 'ADVANCED_ANALYTICS', enabled: false, environment: 'staging', rollout_percentage: 25 }
    ], { ignoreDuplicates: true });
    
    // Seed default settings
    await OrganizationSettings.findOrCreate({
      where: { org_id: 1 },
      defaults: {
        org_id: 1,
        primary_color: '#1976d2',
        secondary_color: '#dc004e',
        working_hours: {
          monday: { start: '09:00', end: '18:00' },
          tuesday: { start: '09:00', end: '18:00' },
          wednesday: { start: '09:00', end: '18:00' },
          thursday: { start: '09:00', end: '18:00' },
          friday: { start: '09:00', end: '18:00' },
          saturday: { start: '09:00', end: '13:00' },
          sunday: { start: 'closed', end: 'closed' }
        },
        notifications_enabled: true
      }
    });
    
    await WhiteLabelSettings.findOrCreate({
      where: { org_id: 1 },
      defaults: {
        org_id: 1,
        logo_url: '/assets/logo.png',
        primary_color: '#1976d2',
        favicon_url: '/assets/favicon.ico',
        company_name: 'Kleeoh Medical Center'
      }
    });
    
    await ReportSettings.findOrCreate({
      where: { org_id: 1 },
      defaults: {
        org_id: 1,
        default_format: 'PDF',
        auto_email: true,
        retention_days: 365,
        watermark_enabled: true
      }
    });
    
    await DiagnosisSettings.findOrCreate({
      where: { org_id: 1 },
      defaults: {
        org_id: 1,
        icd_version: 'ICD-10',
        auto_suggest: true,
        favorites_enabled: true,
        custom_codes_allowed: false
      }
    });
    
    console.log('✅ Settings data seeded successfully!');
    
  } catch (error) {
    console.error('❌ Error seeding settings data:', error);
    throw error;
  }
};

// Run seeder if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedSettingsData().then(() => {
    process.exit(0);
  }).catch((error) => {
    console.error(error);
    process.exit(1);
  });
}