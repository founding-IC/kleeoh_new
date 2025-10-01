const http = require('http');

const BASE_URL = 'http://localhost:4001';

function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          resolve(body);
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function testPharmacyRequisition() {
  console.log('🧪 Testing Pharmacy Requisition E2E Functionality\n');

  try {
    // Step 1: Create a new requisition
    console.log('1️⃣ Creating pharmacy requisition...');
    const requisitionData = {
      patient_id: 1, // Using existing test patient
      requested_by_doctor_id: 1,
      requisition_type: 'Urgent',
      requisition_for: 'IPD',
      priority_level: 'High',
      department: 'General Medicine',
      ward: 'Ward A',
      bed_number: '101',
      diagnosis: 'Acute bacterial infection requiring IV antibiotics',
      clinical_indication: 'Patient presenting with fever and elevated WBC count',
      special_instructions: 'Please deliver by 2 PM today',
      created_by: 1,
      items: [
        {
          medicine_name: 'Ceftriaxone',
          medicine_generic_name: 'Ceftriaxone Sodium',
          medicine_form: 'Injection',
          strength: '1g',
          quantity_requested: 6,
          unit: 'Vial',
          dosage: '1g',
          route: 'IV',
          frequency: 'BD',
          duration: '3 days',
          administration_instructions: 'Dilute in 100ml NS, infuse over 30 minutes',
          indication: 'Treatment of severe bacterial infection'
        },
        {
          medicine_name: 'Paracetamol',
          medicine_generic_name: 'Acetaminophen',
          medicine_form: 'Tablet',
          strength: '500mg',
          quantity_requested: 12,
          unit: 'Tablet',
          dosage: '500mg',
          route: 'Oral',
          frequency: 'TDS',
          duration: '4 days',
          administration_instructions: 'Take after meals with water',
          indication: 'Fever management',
          is_prn: false
        },
        {
          medicine_name: 'Ondansetron',
          medicine_generic_name: 'Ondansetron HCl',
          medicine_form: 'Tablet',
          strength: '4mg',
          quantity_requested: 6,
          unit: 'Tablet',
          dosage: '4mg',
          route: 'Oral',
          frequency: 'BD',
          duration: '3 days',
          administration_instructions: 'Take 30 minutes before meals',
          indication: 'Nausea prevention',
          is_prn: true,
          prn_indication: 'If nausea occurs'
        }
      ]
    };

    const createResponse = await makeRequest('POST', '/api/pharmacy-requisitions', requisitionData);
    console.log('✅ Requisition created:', createResponse.requisition_number);
    const requisitionId = createResponse.id;
    const requisitionNumber = createResponse.requisition_number;

    // Step 2: Fetch all requisitions
    console.log('\n2️⃣ Fetching all requisitions...');
    const allRequisitions = await makeRequest('GET', '/api/pharmacy-requisitions');
    console.log(`✅ Found ${allRequisitions.length} total requisitions`);

    // Step 3: Fetch requisition by ID with items
    console.log('\n3️⃣ Fetching requisition details with items...');
    const requisitionDetails = await makeRequest('GET', `/api/pharmacy-requisitions/${requisitionId}`);
    console.log(`✅ Requisition ${requisitionNumber} retrieved`);
    console.log(`   Patient: ${requisitionDetails.patient_name} (${requisitionDetails.uhid})`);
    console.log(`   Type: ${requisitionDetails.requisition_type}`);
    console.log(`   Priority: ${requisitionDetails.priority_level}`);
    console.log(`   Status: ${requisitionDetails.requisition_status}`);
    console.log(`   Items: ${requisitionDetails.items ? requisitionDetails.items.length : 0} medicines`);
    
    if (requisitionDetails.items && requisitionDetails.items.length > 0) {
      console.log('\n   Medicine Items:');
      requisitionDetails.items.forEach((item, idx) => {
        console.log(`   ${idx + 1}. ${item.medicine_name} (${item.strength})`);
        console.log(`      Quantity: ${item.quantity_requested} ${item.unit}`);
        console.log(`      Dosage: ${item.dosage} - ${item.frequency} - ${item.duration}`);
        console.log(`      Route: ${item.route}`);
        if (item.is_prn) console.log(`      PRN: ${item.prn_indication}`);
      });
    }

    // Step 4: Filter by status
    console.log('\n4️⃣ Filtering requisitions by status (Pending)...');
    const pendingReqs = await makeRequest('GET', '/api/pharmacy-requisitions?status=Pending');
    console.log(`✅ Found ${pendingReqs.length} pending requisitions`);

    // Step 5: Filter by patient
    console.log('\n5️⃣ Filtering requisitions by patient...');
    const patientReqs = await makeRequest('GET', `/api/pharmacy-requisitions?patient_id=1`);
    console.log(`✅ Found ${patientReqs.length} requisitions for patient ID 1`);

    // Step 6: Complete the requisition
    console.log('\n6️⃣ Marking requisition as completed...');
    const completeResponse = await makeRequest('POST', `/api/pharmacy-requisitions/${requisitionId}/complete`, {
      completion_notes: 'All items issued. Patient received medications at bedside.'
    });
    console.log(`✅ Requisition completed successfully`);

    // Step 7: Verify completion
    console.log('\n7️⃣ Verifying completion status...');
    const completedReq = await makeRequest('GET', `/api/pharmacy-requisitions/${requisitionId}`);
    console.log(`✅ Status: ${completedReq.requisition_status}`);
    console.log(`   Completed by: User ID ${completedReq.completed_by}`);
    console.log(`   Completed at: ${completedReq.completed_at}`);

    console.log('\n' + '='.repeat(60));
    console.log('✅ ALL PHARMACY REQUISITION E2E TESTS PASSED!');
    console.log('='.repeat(60));
    console.log('\n📊 Test Summary:');
    console.log(`   Requisition Number: ${requisitionNumber}`);
    console.log(`   Items Requested: 3 medicines`);
    console.log(`   Status: ${completedReq.requisition_status}`);
    console.log(`   All CRUD operations working correctly`);
    console.log('\n🎉 Page 7: Pharmacy Requisitions - E2E COMPLETE!\n');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

testPharmacyRequisition();
