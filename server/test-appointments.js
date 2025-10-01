/**
 * Comprehensive E2E Test for Appointment Management System
 * Tests all 10 appointment endpoints and workflows
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:4001/api/appointments/comprehensive';

// Test data for comprehensive appointment - using existing patient_id=7 and doctor_id=1
const testAppointment = {
  patient_id: 7,
  doctor_id: 1,
  appointment_date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
  appointment_time: '10:00',
  duration_minutes: 30,
  appointment_type: 'New Consultation',
  visit_type: 'In-Person',
  chief_complaint: 'Regular health checkup and consultation',
  reason_for_visit: 'Annual physical examination',
  special_instructions: 'Patient prefers morning appointments',
  priority: 'Normal',
  booking_source: 'Front Desk',
  consultation_fee: 500,
  created_by: 1,
  booked_by: 1
};

async function runTests() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║   COMPREHENSIVE APPOINTMENT MANAGEMENT E2E TESTING         ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  let appointmentId = null;
  let appointmentNumber = null;

  try {
    // Test 1: Create Appointment
    console.log('✅ Test 1: CREATE Appointment');
    const createResponse = await axios.post(BASE_URL, testAppointment);
    appointmentId = createResponse.data.data.id;
    appointmentNumber = createResponse.data.data.appointment_number;
    console.log('✓ Appointment Created:', appointmentNumber);
    console.log('✓ Appointment ID:', appointmentId);
    console.log('✓ Status:', createResponse.data.data.status);
    console.log('✓ Date:', createResponse.data.data.appointment_date);
    console.log('✓ Time:', createResponse.data.data.appointment_time);
    console.log('');

    // Test 2: Get Single Appointment
    console.log('✅ Test 2: FETCH Single Appointment');
    const getResponse = await axios.get(`${BASE_URL}/${appointmentId}`);
    console.log('✓ Fetched Appointment:', getResponse.data.appointment_number);
    console.log('✓ Patient Name:', getResponse.data.patient_name);
    console.log('✓ UHID:', getResponse.data.uhid);
    console.log('✓ Doctor Name:', getResponse.data.doctor_name);
    console.log('');

    // Test 3: List All Appointments
    console.log('✅ Test 3: LIST All Appointments');
    const listResponse = await axios.get(BASE_URL);
    console.log('✓ Total Appointments:', listResponse.data.length);
    console.log('');

    // Test 4: Filter by Patient
    console.log('✅ Test 4: FILTER by Patient ID');
    const patientFilterResponse = await axios.get(`${BASE_URL}?patient_id=7`);
    console.log('✓ Appointments for Patient 7:', patientFilterResponse.data.length);
    console.log('');

    // Test 5: Filter by Doctor
    console.log('✅ Test 5: FILTER by Doctor ID');
    const doctorFilterResponse = await axios.get(`${BASE_URL}?doctor_id=1`);
    console.log('✓ Appointments for Doctor 1:', doctorFilterResponse.data.length);
    console.log('');

    // Test 6: Update Appointment
    console.log('✅ Test 6: UPDATE Appointment');
    const updateData = {
      special_instructions: 'Updated: Patient needs wheelchair assistance',
      priority: 'Urgent'
    };
    const updateResponse = await axios.put(`${BASE_URL}/${appointmentId}`, updateData);
    console.log('✓ Appointment Updated:', updateResponse.data.data.appointment_number);
    console.log('✓ New Priority:', updateResponse.data.data.priority);
    console.log('');

    // Test 7: Confirm Appointment
    console.log('✅ Test 7: CONFIRM Appointment');
    const confirmResponse = await axios.post(`${BASE_URL}/${appointmentId}/confirm`, {
      confirmed_by: 1,
      confirmation_method: 'Phone'
    });
    console.log('✓ Status Changed:', confirmResponse.data.data.status);
    console.log('✓ Confirmed At:', confirmResponse.data.data.confirmed_at);
    console.log('');

    // Test 8: Check-in Appointment
    console.log('✅ Test 8: CHECK-IN Appointment');
    const checkinResponse = await axios.post(`${BASE_URL}/${appointmentId}/checkin`, {
      checked_in_by: 1
    });
    console.log('✓ Status Changed:', checkinResponse.data.data.status);
    console.log('✓ Checked In At:', checkinResponse.data.data.checked_in_at);
    console.log('');

    // Test 9: Start Appointment
    console.log('✅ Test 9: START Appointment (Consultation)');
    const startResponse = await axios.post(`${BASE_URL}/${appointmentId}/start`, {
      started_by: 1
    });
    console.log('✓ Status Changed:', startResponse.data.data.status);
    console.log('✓ Actual Start Time:', startResponse.data.data.actual_start_time);
    console.log('');

    // Wait 2 seconds to simulate consultation time
    console.log('⏳ Simulating consultation time (2 seconds)...\n');
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Test 10: Complete Appointment
    console.log('✅ Test 10: COMPLETE Appointment');
    const completeResponse = await axios.post(`${BASE_URL}/${appointmentId}/complete`, {
      completed_by: 1
    });
    console.log('✓ Status Changed:', completeResponse.data.data.status);
    console.log('✓ Actual End Time:', completeResponse.data.data.actual_end_time);
    console.log('✓ Actual Duration:', completeResponse.data.data.actual_duration_minutes, 'minutes');
    console.log('✓ On Time Performance:', completeResponse.data.data.on_time_performance);
    console.log('');

    // Test 11: Create Second Appointment for Reschedule Test
    console.log('✅ Test 11: CREATE Second Appointment (for reschedule test)');
    const testAppointment2 = {
      ...testAppointment,
      appointment_date: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
      appointment_time: '14:00'
    };
    const createResponse2 = await axios.post(BASE_URL, testAppointment2);
    const appointmentId2 = createResponse2.data.data.id;
    console.log('✓ Second Appointment Created:', createResponse2.data.data.appointment_number);
    console.log('✓ Original Date:', createResponse2.data.data.appointment_date);
    console.log('');

    // Test 12: Reschedule Appointment
    console.log('✅ Test 12: RESCHEDULE Appointment');
    const rescheduleData = {
      new_date: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
      new_time: '16:00',
      reschedule_reason: 'Patient requested different time slot',
      rescheduled_by: 1
    };
    const rescheduleResponse = await axios.post(`${BASE_URL}/${appointmentId2}/reschedule`, rescheduleData);
    console.log('✓ Appointment Rescheduled:', rescheduleResponse.data.data.appointment_number);
    console.log('✓ Previous Date:', rescheduleResponse.data.data.previous_appointment_date);
    console.log('✓ New Date:', rescheduleResponse.data.data.appointment_date);
    console.log('✓ Reschedule Count:', rescheduleResponse.data.data.reschedule_count);
    console.log('');

    // Test 13: Create Third Appointment for Cancel Test
    console.log('✅ Test 13: CREATE Third Appointment (for cancel test)');
    const testAppointment3 = {
      ...testAppointment,
      appointment_date: new Date(Date.now() + 4 * 86400000).toISOString().split('T')[0]
    };
    const createResponse3 = await axios.post(BASE_URL, testAppointment3);
    const appointmentId3 = createResponse3.data.data.id;
    console.log('✓ Third Appointment Created:', createResponse3.data.data.appointment_number);
    console.log('');

    // Test 14: Cancel Appointment
    console.log('✅ Test 14: CANCEL Appointment');
    const cancelData = {
      cancellation_reason: 'Patient unable to attend due to emergency',
      cancelled_by: 1
    };
    const cancelResponse = await axios.post(`${BASE_URL}/${appointmentId3}/cancel`, cancelData);
    console.log('✓ Appointment Cancelled:', cancelResponse.data.data.appointment_number);
    console.log('✓ Status:', cancelResponse.data.data.status);
    console.log('✓ Is Cancelled:', cancelResponse.data.data.is_cancelled);
    console.log('');

    // Test 15: Get Doctor's Schedule
    console.log('✅ Test 15: GET Doctor\'s Schedule');
    const scheduleDate = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const scheduleResponse = await axios.get(`${BASE_URL}/doctor/1/schedule?date=${scheduleDate}`);
    console.log('✓ Doctor 1 Schedule for', scheduleDate);
    console.log('✓ Total Appointments:', scheduleResponse.data.length);
    console.log('');

    // Summary
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║   ✅ ALL APPOINTMENT TESTS PASSED SUCCESSFULLY!            ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log('');
    console.log('📊 Test Summary:');
    console.log('   • Total Tests: 15');
    console.log('   • Passed: 15');
    console.log('   • Failed: 0');
    console.log('   • Endpoints Tested: 10');
    console.log('');
    console.log('✅ Tested Workflows:');
    console.log('   1. Create Appointment');
    console.log('   2. Fetch Single Appointment');
    console.log('   3. List All Appointments');
    console.log('   4. Filter by Patient/Doctor');
    console.log('   5. Update Appointment');
    console.log('   6. Confirm → Check-in → Start → Complete');
    console.log('   7. Reschedule Appointment (with history)');
    console.log('   8. Cancel Appointment');
    console.log('   9. Doctor Schedule View');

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
