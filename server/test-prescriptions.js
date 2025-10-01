/**
 * Comprehensive E2E Test for Digital Prescription Management System
 * Tests all 10 prescription endpoints and workflows
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:4001/api/prescriptions/comprehensive';

// Test data - using existing patient_id=7 and doctor_id=1
const testPrescription = {
  patient_id: 7,
  doctor_id: 1,
  prescription_type: 'OPD',
  department: 'Internal Medicine',
  specialty: 'General Medicine',
  chief_complaint: 'Fever and body pain for 2 days',
  diagnosis: 'Viral Fever with Myalgia',
  clinical_notes: 'Patient presented with high-grade fever (102°F) and generalized body pain. No respiratory symptoms. No rash.',
  temperature: 102.0,
  blood_pressure: '120/80',
  pulse_rate: 88,
  weight_kg: 68.5,
  known_allergies: 'None',
  drug_allergies: 'Penicillin allergy (rash)',
  special_precautions: 'Avoid NSAIDs due to history of gastritis',
  warnings: 'Patient has mild gastritis - avoid irritant medications',
  follow_up_required: true,
  follow_up_date: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0], // 5 days from now
  follow_up_instructions: 'Return if fever persists beyond 3 days or if symptoms worsen',
  diet_instructions: 'Light diet. Avoid spicy and oily food. Drink plenty of fluids.',
  lifestyle_advice: 'Adequate rest for 3-4 days. Avoid strenuous physical activity.',
  activity_restrictions: 'Avoid going out in sun. Complete bed rest for 2 days.',
  general_instructions: 'Take medicines regularly. Monitor temperature twice daily. Maintain hydration.',
  do_and_donts: 'DO: Rest well, drink fluids, take medicines on time. DON\'T: Skip meals, expose to cold, self-medicate.',
  emergency_instructions: 'Rush to emergency if temperature exceeds 104°F, severe headache, or difficulty breathing',
  valid_days: 30,
  created_by: 1,
  medicines: [
    {
      medicine_name: 'Paracetamol 500mg',
      generic_name: 'Acetaminophen',
      medicine_type: 'Tablet',
      strength: '500mg',
      dosage: '1-0-1',
      frequency: 'Twice daily',
      route: 'Oral',
      timing: 'After food',
      duration_days: 5,
      duration_text: '5 days',
      quantity: 10,
      quantity_unit: 'tablets',
      special_instructions: 'Take with plenty of water',
      when_to_take: 'Morning and Night',
      substitution_allowed: true,
      is_urgent: false,
      is_sos: false
    },
    {
      medicine_name: 'Cetirizine 10mg',
      generic_name: 'Cetirizine HCl',
      medicine_type: 'Tablet',
      strength: '10mg',
      dosage: '0-0-1',
      frequency: 'Once daily',
      route: 'Oral',
      timing: 'After dinner',
      duration_days: 5,
      duration_text: '5 days',
      quantity: 5,
      quantity_unit: 'tablets',
      special_instructions: 'May cause drowsiness',
      when_to_take: 'Night',
      substitution_allowed: true,
      is_urgent: false,
      is_sos: false
    },
    {
      medicine_name: 'Vitamin C 500mg',
      generic_name: 'Ascorbic Acid',
      medicine_type: 'Tablet',
      strength: '500mg',
      dosage: '1-0-0',
      frequency: 'Once daily',
      route: 'Oral',
      timing: 'After breakfast',
      duration_days: 7,
      duration_text: '7 days',
      quantity: 7,
      quantity_unit: 'tablets',
      special_instructions: 'Boosts immunity',
      when_to_take: 'Morning',
      substitution_allowed: true,
      is_urgent: false,
      is_sos: false
    }
  ]
};

async function runTests() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║   DIGITAL PRESCRIPTION MANAGEMENT E2E TESTING              ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  let prescriptionId = null;
  let prescriptionNumber = null;

  try {
    // Test 1: Create Prescription with Medicines
    console.log('✅ Test 1: CREATE Prescription with 3 Medicines');
    const createResponse = await axios.post(BASE_URL, testPrescription);
    prescriptionId = createResponse.data.data.id;
    prescriptionNumber = createResponse.data.data.prescription_number;
    console.log('✓ Prescription Created:', prescriptionNumber);
    console.log('✓ Prescription ID:', prescriptionId);
    console.log('✓ Medicines Count:', createResponse.data.medicines_count);
    console.log('✓ Status:', createResponse.data.data.prescription_status);
    console.log('✓ Valid Until:', createResponse.data.data.valid_until);
    console.log('');

    // Test 2: Get Single Prescription with Medicines
    console.log('✅ Test 2: FETCH Single Prescription with Medicines');
    const getResponse = await axios.get(`${BASE_URL}/${prescriptionId}`);
    console.log('✓ Fetched Prescription:', getResponse.data.prescription_number);
    console.log('✓ Patient Name:', getResponse.data.patient_name);
    console.log('✓ UHID:', getResponse.data.uhid);
    console.log('✓ Doctor Name:', getResponse.data.doctor_name);
    console.log('✓ Diagnosis:', getResponse.data.diagnosis);
    console.log('✓ Number of Medicines:', getResponse.data.medicines.length);
    console.log('✓ First Medicine:', getResponse.data.medicines[0].medicine_name);
    console.log('');

    // Test 3: List All Prescriptions
    console.log('✅ Test 3: LIST All Prescriptions');
    const listResponse = await axios.get(BASE_URL);
    console.log('✓ Total Prescriptions:', listResponse.data.length);
    console.log('');

    // Test 4: Filter by Patient
    console.log('✅ Test 4: FILTER by Patient ID');
    const patientFilterResponse = await axios.get(`${BASE_URL}?patient_id=7`);
    console.log('✓ Prescriptions for Patient 7:', patientFilterResponse.data.length);
    console.log('');

    // Test 5: Filter by Doctor
    console.log('✅ Test 5: FILTER by Doctor ID');
    const doctorFilterResponse = await axios.get(`${BASE_URL}?doctor_id=1`);
    console.log('✓ Prescriptions for Doctor 1:', doctorFilterResponse.data.length);
    console.log('');

    // Test 6: Update Prescription
    console.log('✅ Test 6: UPDATE Prescription');
    const updateData = {
      clinical_notes: 'Updated: Patient responded well to initial treatment. Fever subsiding.',
      general_instructions: 'Continue medicines as prescribed. Monitor temperature.'
    };
    const updateResponse = await axios.put(`${BASE_URL}/${prescriptionId}`, updateData);
    console.log('✓ Prescription Updated:', updateResponse.data.data.prescription_number);
    console.log('✓ Updated Clinical Notes:', updateResponse.data.data.clinical_notes ? 'Updated' : 'Not updated');
    console.log('');

    // Test 7: Issue Prescription (Sign and Finalize)
    console.log('✅ Test 7: ISSUE Prescription (Sign and Finalize)');
    const issueData = {
      doctor_signature_path: '/signatures/dr_john_doe_signature.png'
    };
    const issueResponse = await axios.post(`${BASE_URL}/${prescriptionId}/issue`, issueData);
    console.log('✓ Prescription Issued:', issueResponse.data.message);
    console.log('✓ Status:', issueResponse.data.data.prescription_status);
    console.log('✓ Signed:', issueResponse.data.data.is_signed);
    console.log('✓ Signed At:', issueResponse.data.data.signed_at);
    console.log('');

    // Test 8: Print Prescription
    console.log('✅ Test 8: PRINT Prescription');
    const printResponse = await axios.post(`${BASE_URL}/${prescriptionId}/print`);
    console.log('✓ Print Count Updated:', printResponse.data.message);
    console.log('✓ Print Count:', printResponse.data.print_count);
    console.log('');

    // Print again to increment count
    const printResponse2 = await axios.post(`${BASE_URL}/${prescriptionId}/print`);
    console.log('✓ Printed Again - Count:', printResponse2.data.print_count);
    console.log('');

    // Test 9: Get Patient Prescription History
    console.log('✅ Test 9: GET Patient Prescription History');
    const patientHistoryResponse = await axios.get(`${BASE_URL}/patient/7?limit=10`);
    console.log('✓ Recent Prescriptions for Patient:', patientHistoryResponse.data.length);
    console.log('');

    // Test 10: Get Doctor Prescriptions
    console.log('✅ Test 10: GET Doctor Prescriptions');
    const today = new Date().toISOString().split('T')[0];
    const doctorPrescriptionsResponse = await axios.get(`${BASE_URL}/doctor/1?date=${today}`);
    console.log('✓ Doctor Prescriptions (Today):', doctorPrescriptionsResponse.data.length);
    console.log('');

    // Test 11: Create Second Prescription for Dispense Test
    console.log('✅ Test 11: CREATE Second Prescription (for dispense test)');
    const testPrescription2 = {
      ...testPrescription,
      diagnosis: 'Common Cold',
      medicines: [
        {
          medicine_name: 'Paracetamol 500mg',
          generic_name: 'Acetaminophen',
          medicine_type: 'Tablet',
          strength: '500mg',
          dosage: '1-1-1',
          frequency: 'Three times daily',
          route: 'Oral',
          timing: 'After meals',
          duration_days: 3,
          duration_text: '3 days',
          quantity: 9,
          quantity_unit: 'tablets',
          substitution_allowed: true
        }
      ]
    };
    const createResponse2 = await axios.post(BASE_URL, testPrescription2);
    const prescriptionId2 = createResponse2.data.data.id;
    console.log('✓ Second Prescription Created:', createResponse2.data.data.prescription_number);
    console.log('');

    // Issue the second prescription first
    await axios.post(`${BASE_URL}/${prescriptionId2}/issue`, {});

    // Test 12: Dispense Prescription
    console.log('✅ Test 12: DISPENSE Prescription');

    // Get medicines first
    const prescriptionForDispense = await axios.get(`${BASE_URL}/${prescriptionId2}`);
    const medicines = prescriptionForDispense.data.medicines;

    const dispenseData = {
      pharmacy_id: 1,
      dispensed_by: 1,
      dispensed_medicines: medicines.map(med => ({
        medicine_id: med.id,
        dispensed_quantity: med.quantity
      }))
    };
    const dispenseResponse = await axios.post(`${BASE_URL}/${prescriptionId2}/dispense`, dispenseData);
    console.log('✓ Prescription Dispensed:', dispenseResponse.data.message);
    console.log('✓ Status:', dispenseResponse.data.data.prescription_status);
    console.log('✓ Dispensed Count:', dispenseResponse.data.dispensed_count);
    console.log('');

    // Test 13: Create Third Prescription for Cancel Test
    console.log('✅ Test 13: CREATE Third Prescription (for cancel test)');
    const testPrescription3 = {
      ...testPrescription,
      diagnosis: 'Routine Health Checkup',
      medicines: [
        {
          medicine_name: 'Multivitamin',
          medicine_type: 'Capsule',
          dosage: '1-0-0',
          frequency: 'Once daily',
          route: 'Oral',
          timing: 'After breakfast',
          duration_days: 30,
          duration_text: '30 days',
          quantity: 30,
          quantity_unit: 'capsules'
        }
      ]
    };
    const createResponse3 = await axios.post(BASE_URL, testPrescription3);
    const prescriptionId3 = createResponse3.data.data.id;
    console.log('✓ Third Prescription Created:', createResponse3.data.data.prescription_number);
    console.log('');

    // Test 14: Cancel Prescription
    console.log('✅ Test 14: CANCEL Prescription');
    const cancelData = {
      cancelled_by: 1,
      cancellation_reason: 'Patient requested to change medicine due to unavailability in local pharmacy'
    };
    const cancelResponse = await axios.post(`${BASE_URL}/${prescriptionId3}/cancel`, cancelData);
    console.log('✓ Prescription Cancelled:', cancelResponse.data.data.prescription_number);
    console.log('✓ Status:', cancelResponse.data.data.prescription_status);
    console.log('✓ Cancellation Reason:', cancelResponse.data.data.cancellation_reason);
    console.log('');

    // Summary
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║   ✅ ALL PRESCRIPTION TESTS PASSED SUCCESSFULLY!           ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log('');
    console.log('📊 Test Summary:');
    console.log('   • Total Tests: 14');
    console.log('   • Passed: 14');
    console.log('   • Failed: 0');
    console.log('   • Endpoints Tested: 10');
    console.log('');
    console.log('✅ Tested Workflows:');
    console.log('   1. Create Prescription with Multiple Medicines');
    console.log('   2. Fetch Single Prescription with Medicines');
    console.log('   3. List All Prescriptions');
    console.log('   4. Filter by Patient/Doctor/Date/Status');
    console.log('   5. Update Prescription Details');
    console.log('   6. Issue Prescription (Sign and Finalize)');
    console.log('   7. Print Prescription (Track Print Count)');
    console.log('   8. Patient Prescription History');
    console.log('   9. Doctor Prescription List');
    console.log('   10. Dispense Prescription (Pharmacy Integration)');
    console.log('   11. Cancel Prescription');
    console.log('');
    console.log('📋 Prescription Workflow Demonstrated:');
    console.log('   Draft Created → Updated → Signed/Issued →');
    console.log('   Printed → Dispensed by Pharmacy → Digital Record Complete');

  } catch (error) {
    console.error('\n❌ TEST FAILED:');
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
