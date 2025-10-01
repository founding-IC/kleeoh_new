/**
 * Test script for OPD Registration E2E workflow
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:4001/api';

// Test data
const testOPDRegistration = {
  patient_id: 1,
  doctor_id: 1,
  visit_date: new Date().toISOString().split('T')[0],
  visit_time: '10:00',
  department: 'Cardiology',
  chief_complaint: 'Chest pain and shortness of breath',
  consultation_type: 'New Consultation',
  priority_level: 'High',
  temperature: 98.6,
  blood_pressure: '140/90',
  pulse_rate: 85,
  weight_kg: 75.5,
  height_cm: 170,
  consultation_fee: 500,
  registration_fee: 100,
  payment_mode: 'Cash',
  paid_amount: 600,
  created_by: 1
};

async function runTests() {
  console.log('╔════════════════════════════════════════════════╗');
  console.log('║   OPD REGISTRATION E2E TESTING                 ║');
  console.log('╚════════════════════════════════════════════════╝\n');

  try {
    // Test 1: Create OPD Registration
    console.log('✅ Test 1: CREATE OPD Registration');
    const createResponse = await axios.post(`${BASE_URL}/opd-registrations`, testOPDRegistration);
    console.log('✓ OPD Registration Created:', createResponse.data.data.opd_number);
    console.log('✓ Token Number:', createResponse.data.data.token_number);
    console.log('✓ Status:', createResponse.data.data.registration_status);
    console.log('✓ BMI Calculated:', createResponse.data.data.bmi);
    console.log('✓ Payment Status:', createResponse.data.data.payment_status);
    const opdId = createResponse.data.data.id;
    const opdNumber = createResponse.data.data.opd_number;
    console.log('');

    // Test 2: Get single OPD registration
    console.log('✅ Test 2: FETCH Single OPD Registration');
    const getResponse = await axios.get(`${BASE_URL}/opd-registrations/${opdId}`);
    console.log('✓ Fetched OPD:', getResponse.data.opd_number);
    console.log('✓ Patient Name:', getResponse.data.patient_name);
    console.log('✓ Doctor Name:', getResponse.data.doctor_name);
    console.log('');

    // Test 3: List all OPD registrations
    console.log('✅ Test 3: LIST All OPD Registrations');
    const listResponse = await axios.get(`${BASE_URL}/opd-registrations`);
    console.log('✓ Total OPD Registrations:', listResponse.data.length);
    console.log('');

    // Test 4: Check-in patient
    console.log('✅ Test 4: CHECK-IN Patient');
    const checkinResponse = await axios.post(`${BASE_URL}/opd-registrations/${opdId}/check-in`, {
      checked_in_by: 1
    });
    console.log('✓ Status Changed:', checkinResponse.data.data.registration_status);
    console.log('✓ Checked in at:', checkinResponse.data.data.checked_in_at);
    console.log('');

    // Test 5: Start consultation
    console.log('✅ Test 5: START Consultation');
    const startResponse = await axios.post(`${BASE_URL}/opd-registrations/${opdId}/start-consultation`, {
      started_by: 1
    });
    console.log('✓ Status Changed:', startResponse.data.data.registration_status);
    console.log('✓ Consultation started at:', startResponse.data.data.consultation_started_at);
    console.log('');

    // Test 6: Complete registration
    console.log('✅ Test 6: COMPLETE Registration');
    const completeResponse = await axios.post(`${BASE_URL}/opd-registrations/${opdId}/complete`, {
      completed_by: 1,
      total_time_spent_minutes: 30
    });
    console.log('✓ Status Changed:', completeResponse.data.data.registration_status);
    console.log('✓ Consultation completed at:', completeResponse.data.data.consultation_completed_at);
    console.log('✓ Total time spent:', completeResponse.data.data.total_time_spent_minutes, 'minutes');
    console.log('');

    // Test 7: Filter by patient
    console.log('✅ Test 7: FILTER by Patient ID');
    const filterResponse = await axios.get(`${BASE_URL}/opd-registrations?patient_id=1`);
    console.log('✓ OPD Registrations for Patient 1:', filterResponse.data.length);
    console.log('');

    // Test 8: Filter by doctor
    console.log('✅ Test 8: FILTER by Doctor ID');
    const doctorResponse = await axios.get(`${BASE_URL}/opd-registrations?doctor_id=1`);
    console.log('✓ OPD Registrations for Doctor 1:', doctorResponse.data.length);
    console.log('');

    // Test 9: Filter by date
    console.log('✅ Test 9: FILTER by Date');
    const today = new Date().toISOString().split('T')[0];
    const dateResponse = await axios.get(`${BASE_URL}/opd-registrations?from_date=${today}&to_date=${today}`);
    console.log('✓ OPD Registrations for today:', dateResponse.data.length);
    console.log('');

    // Test 10: Token number generation test
    console.log('✅ Test 10: AUTO-GENERATION Testing');
    const testOpd2 = { ...testOPDRegistration, department: 'Cardiology' };
    const opdResponse2 = await axios.post(`${BASE_URL}/opd-registrations`, testOpd2);
    console.log('✓ New OPD Number (same department):', opdResponse2.data.data.opd_number);
    console.log('✓ New Token Number (same department):', opdResponse2.data.data.token_number);
    console.log('');

    const testOpd3 = { ...testOPDRegistration, department: 'Orthopedics' };
    const opdResponse3 = await axios.post(`${BASE_URL}/opd-registrations`, testOpd3);
    console.log('✓ New OPD Number (different department):', opdResponse3.data.data.opd_number);
    console.log('✓ New Token Number (different department):', opdResponse3.data.data.token_number);
    console.log('');

    console.log('╔════════════════════════════════════════════════╗');
    console.log('║   ✅ ALL TESTS PASSED SUCCESSFULLY!            ║');
    console.log('╚════════════════════════════════════════════════╝');

  } catch (error) {
    console.error('\n❌ TEST FAILED:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('Error:', error.message);
    }
    process.exit(1);
  }
}

runTests();
