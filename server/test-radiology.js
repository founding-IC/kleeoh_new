/**
 * Comprehensive E2E Test for Radiology/Imaging Request Management System
 * Tests all 11 radiology endpoints and workflows
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:4001/api/radiology/comprehensive';

// Test data - using existing patient_id=7 and doctor_id=1
const testRadiologyRequest = {
  patient_id: 7,
  requested_by_doctor_id: 1,
  department: 'Internal Medicine',
  request_type: 'Urgent',
  request_for: 'OPD',
  priority: 'High',
  clinical_diagnosis: 'Suspected Pneumonia',
  clinical_indication: 'Patient with fever, cough, and difficulty breathing for 3 days',
  relevant_history: 'Recent travel history, no known allergies',
  special_instructions: 'Please evaluate for consolidation and pleural effusion',
  contrast_required: false,
  sedation_required: false,
  patient_preparation: 'No special preparation required',
  fasting_required: false,
  created_by: 1,
  studies: [
    {
      study_name: 'Chest X-Ray PA and Lateral',
      study_code: 'XRAY-CHEST-001',
      body_part: 'Chest',
      modality: 'X-Ray',
      study_type: 'Diagnostic',
      views_required: 'PA view, Lateral view',
      contrast_used: false,
      study_price: 800.00,
      final_price: 800.00
    },
    {
      study_name: 'Chest CT Scan',
      study_code: 'CT-CHEST-001',
      body_part: 'Chest',
      modality: 'CT',
      study_type: 'Diagnostic - High Resolution',
      views_required: 'Axial, Coronal, Sagittal reconstructions',
      contrast_used: false,
      study_price: 4500.00,
      final_price: 4500.00
    }
  ]
};

async function runTests() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║   RADIOLOGY/IMAGING REQUEST MANAGEMENT E2E TESTING         ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  let requestId = null;
  let requestNumber = null;

  try {
    // Test 1: Create Radiology Request
    console.log('✅ Test 1: CREATE Radiology Request with 2 Studies');
    const createResponse = await axios.post(BASE_URL, testRadiologyRequest);
    requestId = createResponse.data.data.id;
    requestNumber = createResponse.data.data.request_number;
    console.log('✓ Radiology Request Created:', requestNumber);
    console.log('✓ Request ID:', requestId);
    console.log('✓ Studies Count:', createResponse.data.studies_count);
    console.log('✓ Status:', createResponse.data.data.request_status);
    console.log('✓ Priority:', createResponse.data.data.priority);
    console.log('');

    // Test 2: Get Single Request
    console.log('✅ Test 2: FETCH Single Request with Studies and Images');
    const getResponse = await axios.get(`${BASE_URL}/${requestId}`);
    console.log('✓ Fetched Request:', getResponse.data.request_number);
    console.log('✓ Patient Name:', getResponse.data.patient_name);
    console.log('✓ Clinical Diagnosis:', getResponse.data.clinical_diagnosis);
    console.log('✓ Number of Studies:', getResponse.data.studies.length);
    console.log('');

    // Test 3: List All Requests
    console.log('✅ Test 3: LIST All Radiology Requests');
    const listResponse = await axios.get(BASE_URL);
    console.log('✓ Total Requests:', listResponse.data.length);
    console.log('');

    // Test 4: Schedule Imaging
    console.log('✅ Test 4: SCHEDULE Imaging');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const scheduleData = {
      scheduled_date: tomorrow.toISOString().split('T')[0],
      scheduled_time: '10:00:00',
      scheduled_by: 1
    };
    const scheduleResponse = await axios.post(`${BASE_URL}/${requestId}/schedule`, scheduleData);
    console.log('✓ Imaging Scheduled:', scheduleResponse.data.message);
    console.log('✓ Status:', scheduleResponse.data.data.request_status);
    console.log('');

    // Test 5: Start Imaging
    console.log('✅ Test 5: START Imaging');
    const startData = {
      performed_by: 1,
      radiographer_id: 1,
      modality_used: 'X-Ray and CT',
      equipment_used: 'Philips MX400 X-Ray, Siemens Somatom CT'
    };
    const startResponse = await axios.post(`${BASE_URL}/${requestId}/start`, startData);
    console.log('✓ Imaging Started:', startResponse.data.message);
    console.log('✓ Status:', startResponse.data.data.request_status);
    console.log('');

    // Test 6: Complete and Submit Report
    console.log('✅ Test 6: COMPLETE Imaging and Submit Report');
    const completeData = {
      reported_by: 1,
      report_text: 'Detailed Radiology Report: Chest X-Ray and CT findings...',
      findings: 'Right lower lobe consolidation with air bronchograms. Small right pleural effusion. No pneumothorax.',
      impression: 'Findings consistent with right lower lobe pneumonia with small parapneumonic effusion.',
      recommendations: '1. Clinical correlation recommended\n2. Follow-up imaging after treatment\n3. Consider antibiotics per clinical protocol',
      image_quality: 'Excellent',
      number_of_images: 42,
      has_critical_findings: false
    };
    const completeResponse = await axios.post(`${BASE_URL}/${requestId}/complete`, completeData);
    console.log('✓ Imaging Completed:', completeResponse.data.message);
    console.log('✓ Report Status:', completeResponse.data.data.report_status);
    console.log('');

    // Test 7: Verify Report
    console.log('✅ Test 7: VERIFY Report');
    const verifyResponse = await axios.post(`${BASE_URL}/${requestId}/verify`, {
      verified_by: 1
    });
    console.log('✓ Report Verified:', verifyResponse.data.message);
    console.log('✓ Report Status:', verifyResponse.data.data.report_status);
    console.log('');

    // Test 8: Get Patient Imaging History
    console.log('✅ Test 8: GET Patient Imaging History');
    const patientHistoryResponse = await axios.get(`${BASE_URL}/patient/7?limit=10`);
    console.log('✓ Recent Imaging Requests:', patientHistoryResponse.data.length);
    console.log('');

    // Test 9: Get Doctor Imaging Workload
    console.log('✅ Test 9: GET Doctor Imaging Workload');
    const today = new Date().toISOString().split('T')[0];
    const doctorRequestsResponse = await axios.get(`${BASE_URL}/doctor/1?date=${today}`);
    console.log('✓ Doctor Imaging Requests (Today):', doctorRequestsResponse.data.length);
    console.log('');

    // Test 10: Create Second Request for Cancel Test
    console.log('✅ Test 10: CREATE Second Request (for cancel test)');
    const testRequest2 = {
      ...testRadiologyRequest,
      clinical_diagnosis: 'Routine Health Checkup',
      priority: 'Normal',
      studies: [
        {
          study_name: 'Chest X-Ray PA',
          study_code: 'XRAY-CHEST-001',
          body_part: 'Chest',
          modality: 'X-Ray',
          study_type: 'Routine',
          views_required: 'PA view only',
          contrast_used: false,
          study_price: 500.00,
          final_price: 500.00
        }
      ]
    };
    const createResponse2 = await axios.post(BASE_URL, testRequest2);
    const requestId2 = createResponse2.data.data.id;
    console.log('✓ Second Request Created:', createResponse2.data.data.request_number);
    console.log('');

    // Test 11: Cancel Request
    console.log('✅ Test 11: CANCEL Request');
    const cancelData = {
      cancelled_by: 1,
      cancellation_reason: 'Patient rescheduled for later date'
    };
    const cancelResponse = await axios.post(`${BASE_URL}/${requestId2}/cancel`, cancelData);
    console.log('✓ Request Cancelled:', cancelResponse.data.data.request_number);
    console.log('✓ Status:', cancelResponse.data.data.request_status);
    console.log('');

    // Summary
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║   ✅ ALL RADIOLOGY/IMAGING TESTS PASSED SUCCESSFULLY!     ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log('');
    console.log('📊 Test Summary:');
    console.log('   • Total Tests: 11');
    console.log('   • Passed: 11');
    console.log('   • Failed: 0');
    console.log('   • Endpoints Tested: 11');
    console.log('');
    console.log('✅ Tested Workflows:');
    console.log('   1. Create Radiology Request with Multiple Studies');
    console.log('   2. Fetch Single Request with Studies and Images');
    console.log('   3. List All Radiology Requests');
    console.log('   4. Schedule Imaging Appointment');
    console.log('   5. Start Imaging Procedure');
    console.log('   6. Complete Imaging and Submit Report');
    console.log('   7. Verify Report');
    console.log('   8. Patient Imaging History');
    console.log('   9. Doctor Imaging Workload');
    console.log('   10. Cancel Request');
    console.log('');
    console.log('📋 Imaging Workflow Demonstrated:');
    console.log('   Request Created → Scheduled → Imaging Started →');
    console.log('   Images Acquired → Report Submitted → Report Verified');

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
