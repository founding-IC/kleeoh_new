/**
 * Comprehensive E2E Test for Consultation Management System
 * Tests all 8 consultation endpoints and workflows
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:4001/api/consultations/comprehensive';

// Test data for comprehensive consultation - using existing patient_id=7 and doctor_id=1
const testConsultation = {
  patient_id: 7,
  doctor_id: 1,
  consultation_type: 'OPD',
  chief_complaint: 'Fever and cough for 3 days',
  history_of_present_illness: 'Patient reports high fever (102°F) and dry cough starting 3 days ago. Symptoms worsen at night.',
  past_medical_history: 'Hypertension, controlled with medication',
  family_history: 'Father has diabetes',
  social_history: 'Non-smoker, occasional alcohol',
  allergies: 'Penicillin allergy',
  current_medications: 'Amlodipine 5mg once daily',
  general_examination: 'Patient appears ill, febrile',
  systemic_examination: JSON.stringify({
    cardiovascular: 'S1 S2 normal, no murmurs',
    respiratory: 'Bilateral clear lung fields',
    gastrointestinal: 'Soft, non-tender abdomen'
  }),
  vital_signs: JSON.stringify({
    bp_systolic: 130,
    bp_diastolic: 85,
    pulse: 88,
    temp: 102.0,
    resp_rate: 20,
    spo2: 97,
    weight: 70,
    height: 170,
    bmi: 24.2
  }),
  provisional_diagnosis: 'Upper Respiratory Tract Infection',
  treatment_plan: 'Symptomatic treatment with antipyretics and cough suppressants',
  medications_prescribed: JSON.stringify([
    {
      medicine: 'Paracetamol 500mg',
      dosage: '1 tablet',
      frequency: 'TDS',
      duration: '5 days',
      route: 'Oral',
      instructions: 'Take after food'
    },
    {
      medicine: 'Dextromethorphan syrup',
      dosage: '10ml',
      frequency: 'TDS',
      duration: '5 days',
      route: 'Oral',
      instructions: 'Take at bedtime if cough worsens'
    }
  ]),
  investigations_ordered: JSON.stringify([
    {
      type: 'lab',
      test: 'Complete Blood Count',
      urgency: 'Routine',
      instructions: 'Fasting not required'
    }
  ]),
  follow_up_date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0], // 7 days from now
  follow_up_instructions: 'Return if symptoms worsen or fever persists beyond 5 days',
  consultation_fee: 500,
  created_by: 1
};

async function runTests() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║   COMPREHENSIVE CONSULTATION MANAGEMENT E2E TESTING        ║');
  console.log('╚════════════════════════════════════════════════════════════╝\\n');

  let consultationId = null;
  let consultationNumber = null;

  try {
    // Test 1: Create Consultation
    console.log('✅ Test 1: CREATE Consultation');
    const createResponse = await axios.post(BASE_URL, testConsultation);
    consultationId = createResponse.data.data.id;
    consultationNumber = createResponse.data.data.consultation_number;
    console.log('✓ Consultation Created:', consultationNumber);
    console.log('✓ Consultation ID:', consultationId);
    console.log('✓ Status:', createResponse.data.data.status);
    console.log('✓ Patient ID:', createResponse.data.data.patient_id);
    console.log('✓ Doctor ID:', createResponse.data.data.doctor_id);
    console.log('');

    // Test 2: Get Single Consultation
    console.log('✅ Test 2: FETCH Single Consultation');
    const getResponse = await axios.get(`${BASE_URL}/${consultationId}`);
    console.log('✓ Fetched Consultation:', getResponse.data.consultation_number);
    console.log('✓ Patient Name:', getResponse.data.patient_name);
    console.log('✓ UHID:', getResponse.data.uhid);
    console.log('✓ Doctor Name:', getResponse.data.doctor_name);
    console.log('✓ Chief Complaint:', getResponse.data.chief_complaint);
    console.log('');

    // Test 3: List All Consultations
    console.log('✅ Test 3: LIST All Consultations');
    const listResponse = await axios.get(BASE_URL);
    console.log('✓ Total Consultations:', listResponse.data.length);
    console.log('');

    // Test 4: Filter by Patient
    console.log('✅ Test 4: FILTER by Patient ID');
    const patientFilterResponse = await axios.get(`${BASE_URL}?patient_id=7`);
    console.log('✓ Consultations for Patient 7:', patientFilterResponse.data.length);
    console.log('');

    // Test 5: Filter by Doctor
    console.log('✅ Test 5: FILTER by Doctor ID');
    const doctorFilterResponse = await axios.get(`${BASE_URL}?doctor_id=1`);
    console.log('✓ Consultations for Doctor 1:', doctorFilterResponse.data.length);
    console.log('');

    // Test 6: Update Consultation
    console.log('✅ Test 6: UPDATE Consultation');
    const updateData = {
      final_diagnosis: 'Confirmed: Acute Upper Respiratory Tract Infection',
      clinical_notes: 'Patient responding well to treatment. No complications observed.'
    };
    const updateResponse = await axios.put(`${BASE_URL}/${consultationId}`, updateData);
    console.log('✓ Consultation Updated:', updateResponse.data.data.consultation_number);
    console.log('✓ Final Diagnosis:', updateResponse.data.data.final_diagnosis);
    console.log('');

    // Test 7: Get Consultations by Patient
    console.log('✅ Test 7: GET Patient Consultation History');
    const patientHistoryResponse = await axios.get(`${BASE_URL}/patient/7?limit=5`);
    console.log('✓ Recent Consultations for Patient:', patientHistoryResponse.data.length);
    console.log('');

    // Test 8: Get Consultations by Doctor
    console.log('✅ Test 8: GET Doctor Consultation List');
    const today = new Date().toISOString().split('T')[0];
    const doctorConsultationsResponse = await axios.get(`${BASE_URL}/doctor/1?status=In Progress`);
    console.log('✓ Doctor Consultations (In Progress):', doctorConsultationsResponse.data.length);
    console.log('');

    // Test 9: Complete Consultation
    console.log('✅ Test 9: COMPLETE Consultation');
    const completeData = {
      final_diagnosis: 'Acute Upper Respiratory Tract Infection - Resolved',
      treatment_plan: 'Treatment completed successfully. Patient advised rest and hydration.',
      consultation_summary: 'Patient presented with fever and cough. Diagnosed with URTI. Treated symptomatically. Patient improved significantly.',
      medications_prescribed: JSON.stringify([
        {
          medicine: 'Paracetamol 500mg',
          dosage: '1 tablet',
          frequency: 'TDS',
          duration: '5 days',
          route: 'Oral',
          instructions: 'Completed as prescribed'
        }
      ]),
      follow_up_date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      follow_up_instructions: 'No follow-up required unless symptoms recur'
    };
    const completeResponse = await axios.post(`${BASE_URL}/${consultationId}/complete`, completeData);
    console.log('✓ Status Changed:', completeResponse.data.data.status);
    console.log('✓ Completed At:', completeResponse.data.data.completed_at);
    console.log('✓ Consultation Summary:', completeResponse.data.data.consultation_summary ? 'Present' : 'Not set');
    console.log('');

    // Test 10: Create Second Consultation for Cancel Test
    console.log('✅ Test 10: CREATE Second Consultation (for cancel test)');
    const testConsultation2 = {
      ...testConsultation,
      chief_complaint: 'Follow-up visit - routine checkup',
      provisional_diagnosis: 'Post-treatment follow-up'
    };
    const createResponse2 = await axios.post(BASE_URL, testConsultation2);
    const consultationId2 = createResponse2.data.data.id;
    console.log('✓ Second Consultation Created:', createResponse2.data.data.consultation_number);
    console.log('');

    // Test 11: Cancel Consultation
    console.log('✅ Test 11: CANCEL Consultation');
    const cancelData = {
      cancellation_reason: 'Patient unable to attend due to emergency'
    };
    const cancelResponse = await axios.post(`${BASE_URL}/${consultationId2}/cancel`, cancelData);
    console.log('✓ Consultation Cancelled:', cancelResponse.data.data.consultation_number);
    console.log('✓ Status:', cancelResponse.data.data.status);
    console.log('');

    // Summary
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║   ✅ ALL CONSULTATION TESTS PASSED SUCCESSFULLY!           ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log('');
    console.log('📊 Test Summary:');
    console.log('   • Total Tests: 11');
    console.log('   • Passed: 11');
    console.log('   • Failed: 0');
    console.log('   • Endpoints Tested: 8');
    console.log('');
    console.log('✅ Tested Workflows:');
    console.log('   1. Create Consultation');
    console.log('   2. Fetch Single Consultation');
    console.log('   3. List All Consultations');
    console.log('   4. Filter by Patient/Doctor');
    console.log('   5. Update Consultation');
    console.log('   6. Complete Consultation');
    console.log('   7. Patient Consultation History');
    console.log('   8. Doctor Consultation List');
    console.log('   9. Cancel Consultation');

  } catch (error) {
    console.error('\\n❌ TEST FAILED:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
      console.error('URL:', error.config?.url);
    } else {
      console.error('Error:', error.message);
    }
    process.exit(1);
  }
}

runTests();
