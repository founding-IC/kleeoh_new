/**
 * Real Patient Management Tests - Production-Ready Integration Testing
 * Tests actual Patient model with real database transactions
 */

import { describe, test, expect, beforeAll } from '@jest/globals';
import { getTestApp, getTestTransaction, seedTestData } from './setup-real.js';
import { sequelize } from '../models/index.js';

describe('Real Patient Management Integration Tests', () => {
  let testApp;
  let testData;
  let Patient;
  let Organization;
  let User;

  beforeAll(async () => {
    testApp = getTestApp();
    testData = await seedTestData();

    // Import models
    const models = await import('../models/index.js');
    Patient = models.default.Patient || (await import('../models/Patient.js')).default;
    Organization = models.default.Organization;
    User = models.default.User;
  });

  describe('Patient Model Real Database Operations', () => {
    test('should create patient with UHID generation', async () => {
      const transaction = getTestTransaction();

      const patientData = {
        org_id: testData.organization.id,
        patient_type: 'NEW',
        title: 'Mr.',
        first_name: 'John',
        middle_name: 'William',
        last_name: 'Doe',
        date_of_birth: '1985-06-15',
        gender: 'Male',
        blood_group: 'O+',
        mobile_primary: '+91-98765-12345',
        email: 'john.doe@example.com',
        address_current: {
          line1: '123 Main Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
          country: 'India'
        },
        registration_source: 'Walk-in'
      };

      const patient = await Patient.create(patientData, { transaction });

      expect(patient).toBeDefined();
      expect(patient.id).toBeDefined();
      expect(patient.uhid).toBeDefined();
      expect(patient.uhid).toMatch(/^[A-Z0-9]+\d{9}$/); // UHID format validation
      expect(patient.display_name).toBe('John William Doe');
      expect(patient.age_years).toBe(39); // Calculated from DOB
      expect(patient.status).toBe('Active');
    });

    test('should generate unique UHID for multiple patients', async () => {
      const transaction = getTestTransaction();
      const uhids = new Set();

      // Create multiple patients
      for (let i = 0; i < 5; i++) {
        const patient = await Patient.create({
          org_id: testData.organization.id,
          title: 'Mr.',
          first_name: `Test${i}`,
          last_name: 'Patient',
          date_of_birth: '1990-01-01',
          gender: 'Male',
          mobile_primary: `+91-98765-1234${i}`,
          registration_source: 'OPD'
        }, { transaction });

        expect(patient.uhid).toBeDefined();
        expect(uhids.has(patient.uhid)).toBe(false); // Ensure uniqueness
        uhids.add(patient.uhid);
      }

      expect(uhids.size).toBe(5);
    });

    test('should calculate age correctly from date of birth', async () => {
      const transaction = getTestTransaction();

      const testCases = [
        { dob: '2000-01-01', expectedAge: 24 },
        { dob: '1990-06-15', expectedAge: 34 },
        { dob: '2020-12-31', expectedAge: 3 },
        { dob: '1975-03-20', expectedAge: 49 }
      ];

      for (const testCase of testCases) {
        const patient = await Patient.create({
          org_id: testData.organization.id,
          title: 'Mr.',
          first_name: 'Age',
          last_name: 'Test',
          date_of_birth: testCase.dob,
          gender: 'Male',
          mobile_primary: `+91-98765-${Math.random().toString().substr(2, 5)}`,
          registration_source: 'OPD'
        }, { transaction });

        expect(patient.age_years).toBe(testCase.expectedAge);
      }
    });

    test('should handle complex patient data with medical history', async () => {
      const transaction = getTestTransaction();

      const complexPatientData = {
        org_id: testData.organization.id,
        title: 'Dr.',
        first_name: 'Sarah',
        last_name: 'Johnson',
        date_of_birth: '1978-09-22',
        gender: 'Female',
        blood_group: 'AB+',
        height_cm: 165.5,
        weight_kg: 68.2,
        mobile_primary: '+91-98765-54321',
        email: 'sarah.johnson@example.com',
        marital_status: 'Married',
        occupation: 'Software Engineer',

        // Address information
        address_current: {
          line1: '456 Tech Park',
          line2: 'Building A, Floor 3',
          area: 'Whitefield',
          city: 'Bangalore',
          state: 'Karnataka',
          pincode: '560066',
          country: 'India'
        },

        // Emergency contacts
        emergency_contacts: [
          {
            name: 'Michael Johnson',
            relationship: 'Spouse',
            phone: '+91-98765-54322',
            address: '456 Tech Park, Whitefield, Bangalore'
          }
        ],

        // Medical history
        known_allergies: [
          {
            allergen: 'Penicillin',
            reaction: 'Skin rash',
            severity: 'Moderate'
          },
          {
            allergen: 'Shellfish',
            reaction: 'Anaphylaxis',
            severity: 'Severe'
          }
        ],

        chronic_conditions: [
          {
            condition: 'Hypertension',
            diagnosed_date: '2020-03-15',
            status: 'Controlled'
          }
        ],

        current_medications: [
          {
            medicine: 'Amlodipine',
            dosage: '5mg',
            frequency: 'Once daily',
            start_date: '2020-03-20'
          }
        ],

        // Insurance information
        insurance_details: [
          {
            provider: 'Star Health Insurance',
            policy_number: 'SH123456789',
            coverage: '500000',
            validity: '2025-12-31'
          }
        ],

        registration_source: 'Online Appointment'
      };

      const patient = await Patient.create(complexPatientData, { transaction });

      expect(patient).toBeDefined();
      expect(patient.bmi).toBeCloseTo(25.0, 1); // BMI calculation
      expect(patient.known_allergies).toHaveLength(2);
      expect(patient.chronic_conditions).toHaveLength(1);
      expect(patient.current_medications).toHaveLength(1);
      expect(patient.insurance_details).toHaveLength(1);
      expect(patient.address_current.city).toBe('Bangalore');
      expect(patient.emergency_contacts[0].relationship).toBe('Spouse');
    });

    test('should validate required fields', async () => {
      const transaction = getTestTransaction();

      const invalidPatientData = {
        org_id: testData.organization.id,
        // Missing required fields: title, first_name, last_name, date_of_birth, gender, mobile_primary
      };

      await expect(
        Patient.create(invalidPatientData, { transaction })
      ).rejects.toThrow();
    });

    test('should enforce unique constraints', async () => {
      const transaction = getTestTransaction();

      const patientData = {
        org_id: testData.organization.id,
        title: 'Mr.',
        first_name: 'Unique',
        last_name: 'Test',
        date_of_birth: '1985-01-01',
        gender: 'Male',
        mobile_primary: '+91-98765-99999',
        email: 'unique@test.com',
        registration_source: 'OPD'
      };

      // Create first patient
      const patient1 = await Patient.create(patientData, { transaction });
      expect(patient1).toBeDefined();

      // Try to create second patient with same mobile number in same org
      patientData.first_name = 'Another';
      await expect(
        Patient.create(patientData, { transaction })
      ).rejects.toThrow();
    });

    test('should update patient information', async () => {
      const transaction = getTestTransaction();

      // Create patient
      const patient = await Patient.create({
        org_id: testData.organization.id,
        title: 'Ms.',
        first_name: 'Update',
        last_name: 'Test',
        date_of_birth: '1990-01-01',
        gender: 'Female',
        mobile_primary: '+91-98765-11111',
        registration_source: 'OPD'
      }, { transaction });

      // Update patient
      const updatedPatient = await patient.update({
        weight_kg: 55.0,
        height_cm: 160.0,
        blood_group: 'A+',
        email: 'updated@test.com'
      }, { transaction });

      expect(updatedPatient.weight_kg).toBe(55.0);
      expect(updatedPatient.height_cm).toBe(160.0);
      expect(updatedPatient.blood_group).toBe('A+');
      expect(updatedPatient.email).toBe('updated@test.com');
      expect(updatedPatient.bmi).toBeCloseTo(21.5, 1);
    });

    test('should find patients by various criteria', async () => {
      const transaction = getTestTransaction();

      // Create test patients
      await Patient.bulkCreate([
        {
          org_id: testData.organization.id,
          title: 'Mr.',
          first_name: 'Search',
          last_name: 'Test1',
          date_of_birth: '1985-01-01',
          gender: 'Male',
          mobile_primary: '+91-98765-00001',
          blood_group: 'O+',
          registration_source: 'OPD'
        },
        {
          org_id: testData.organization.id,
          title: 'Mrs.',
          first_name: 'Search',
          last_name: 'Test2',
          date_of_birth: '1990-01-01',
          gender: 'Female',
          mobile_primary: '+91-98765-00002',
          blood_group: 'A+',
          registration_source: 'Emergency'
        }
      ], { transaction });

      // Search by first name
      const patientsByName = await Patient.findAll({
        where: { first_name: 'Search' },
        transaction
      });
      expect(patientsByName).toHaveLength(2);

      // Search by blood group
      const patientsByBloodGroup = await Patient.findAll({
        where: { blood_group: 'O+' },
        transaction
      });
      expect(patientsByBloodGroup).toHaveLength(1);
      expect(patientsByBloodGroup[0].last_name).toBe('Test1');

      // Search by gender
      const femalePatients = await Patient.findAll({
        where: { gender: 'Female' },
        transaction
      });
      expect(femalePatients.length).toBeGreaterThanOrEqual(1);
    });

    test('should handle patient deletion (soft delete)', async () => {
      const transaction = getTestTransaction();

      const patient = await Patient.create({
        org_id: testData.organization.id,
        title: 'Mr.',
        first_name: 'Delete',
        last_name: 'Test',
        date_of_birth: '1985-01-01',
        gender: 'Male',
        mobile_primary: '+91-98765-22222',
        registration_source: 'OPD'
      }, { transaction });

      // Update status instead of hard delete (following medical data retention practices)
      await patient.update({ status: 'Inactive' }, { transaction });

      const inactivePatient = await Patient.findByPk(patient.id, { transaction });
      expect(inactivePatient.status).toBe('Inactive');
    });

    test('should maintain data integrity with organization relationship', async () => {
      const transaction = getTestTransaction();

      const patient = await Patient.create({
        org_id: testData.organization.id,
        title: 'Mr.',
        first_name: 'Relationship',
        last_name: 'Test',
        date_of_birth: '1985-01-01',
        gender: 'Male',
        mobile_primary: '+91-98765-33333',
        registration_source: 'OPD'
      }, { transaction });

      // Try to update with invalid org_id
      await expect(
        patient.update({ org_id: 99999 }, { transaction })
      ).rejects.toThrow();

      // Verify patient still has correct org_id
      await patient.reload({ transaction });
      expect(patient.org_id).toBe(testData.organization.id);
    });
  });

  describe('Patient Business Logic Tests', () => {
    test('should calculate patient visit statistics', async () => {
      const transaction = getTestTransaction();

      const patient = await Patient.create({
        org_id: testData.organization.id,
        title: 'Mr.',
        first_name: 'Stats',
        last_name: 'Test',
        date_of_birth: '1985-01-01',
        gender: 'Male',
        mobile_primary: '+91-98765-44444',
        total_visits: 5,
        last_visit_date: new Date(),
        average_visit_interval: 30,
        registration_source: 'OPD'
      }, { transaction });

      expect(patient.total_visits).toBe(5);
      expect(patient.average_visit_interval).toBe(30);
      expect(patient.last_visit_date).toBeDefined();
    });

    test('should handle financial tracking', async () => {
      const transaction = getTestTransaction();

      const patient = await Patient.create({
        org_id: testData.organization.id,
        title: 'Mr.',
        first_name: 'Financial',
        last_name: 'Test',
        date_of_birth: '1985-01-01',
        gender: 'Male',
        mobile_primary: '+91-98765-55555',
        total_amount_paid: 15000.50,
        total_outstanding: 2500.00,
        credit_limit: 10000.00,
        registration_source: 'OPD'
      }, { transaction });

      expect(patient.total_amount_paid).toBe(15000.50);
      expect(patient.total_outstanding).toBe(2500.00);
      expect(patient.credit_limit).toBe(10000.00);
    });

    test('should support multi-tenant isolation', async () => {
      const transaction = getTestTransaction();

      // Create another organization
      const org2 = await Organization.create({
        org_code: 'TEST002',
        org_name: 'Test Clinic 2',
        org_type: 'clinic',
        subscription_tier: 'starter',
        subscription_status: 'active',
        phone: '+91-98765-22222',
        email: 'test2@example.com',
        city: 'Test City 2',
        state: 'Test State',
        country: 'India'
      }, { transaction });

      // Create patients in both organizations with same name
      const patient1 = await Patient.create({
        org_id: testData.organization.id,
        title: 'Mr.',
        first_name: 'Tenant',
        last_name: 'Test',
        date_of_birth: '1985-01-01',
        gender: 'Male',
        mobile_primary: '+91-98765-77777',
        registration_source: 'OPD'
      }, { transaction });

      const patient2 = await Patient.create({
        org_id: org2.id,
        title: 'Mr.',
        first_name: 'Tenant',
        last_name: 'Test',
        date_of_birth: '1985-01-01',
        gender: 'Male',
        mobile_primary: '+91-98765-77777', // Same mobile but different org
        registration_source: 'OPD'
      }, { transaction });

      expect(patient1.org_id).toBe(testData.organization.id);
      expect(patient2.org_id).toBe(org2.id);
      expect(patient1.uhid).not.toBe(patient2.uhid); // Different UHIDs
    });
  });

  describe('Patient Search and Query Performance', () => {
    test('should efficiently query patients by organization', async () => {
      const transaction = getTestTransaction();

      const startTime = Date.now();

      const patients = await Patient.findAll({
        where: { org_id: testData.organization.id },
        transaction
      });

      const endTime = Date.now();
      const queryTime = endTime - startTime;

      expect(patients).toBeDefined();
      expect(Array.isArray(patients)).toBe(true);
      expect(queryTime).toBeLessThan(1000); // Should complete within 1 second
    });

    test('should support pagination for large datasets', async () => {
      const transaction = getTestTransaction();

      // Create multiple patients for pagination test
      const patientsData = Array.from({ length: 20 }, (_, i) => ({
        org_id: testData.organization.id,
        title: 'Mr.',
        first_name: `Patient${i}`,
        last_name: 'Pagination',
        date_of_birth: '1985-01-01',
        gender: 'Male',
        mobile_primary: `+91-98765-8888${i.toString().padStart(2, '0')}`,
        registration_source: 'OPD'
      }));

      await Patient.bulkCreate(patientsData, { transaction });

      // Test pagination
      const page1 = await Patient.findAll({
        where: { last_name: 'Pagination' },
        limit: 10,
        offset: 0,
        order: [['first_name', 'ASC']],
        transaction
      });

      const page2 = await Patient.findAll({
        where: { last_name: 'Pagination' },
        limit: 10,
        offset: 10,
        order: [['first_name', 'ASC']],
        transaction
      });

      expect(page1).toHaveLength(10);
      expect(page2).toHaveLength(10);
      expect(page1[0].first_name).toBe('Patient0');
      expect(page2[0].first_name).toBe('Patient10');
    });
  });
});