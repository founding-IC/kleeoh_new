# REAL-WORLD USER STORIES & EDGE CASES ANALYSIS
## KLEEOH Enterprise HMS - Complete User Journey Analysis

---

## 1. PATIENT USER STORIES

### 1.1 First Visit (New Patient Registration)
**Story**: As a new patient, I arrive at the clinic and need to register.

**Real-World Flow:**
1. Patient arrives → Receptionist asks for ID
2. Patient provides Aadhar/DL/Passport
3. Receptionist scans document (OCR) or manually enters
4. System auto-fills: Name, DOB, Address, Mobile
5. System generates UHID automatically
6. Patient signs consent form (digital signature)
7. System prints registration card with QR code
8. Patient receives SMS with appointment details

**Edge Cases & Validations:**
- ❌ Duplicate mobile number → Show existing patient, ask to verify
- ❌ Invalid Aadhar (not 12 digits) → Show error "Aadhar must be 12 digits"
- ❌ Age <1 year → Require parent/guardian details
- ❌ Emergency patient → Skip non-critical fields, allow partial registration
- ❌ No mobile number → Require alternate contact mandatory
- ❌ Address incomplete → Use pincode to suggest city/state
- ❌ Special characters in name → Allow only letters, spaces, hyphens, dots
- ✅ Auto-calculate age from DOB → Update whenever DOB changes
- ✅ Mobile OTP verification → Send OTP for validation
- ✅ Photo capture → Use webcam/mobile camera for patient photo
- ✅ Emergency contact → Validate relationship (not "Self")

**Current Code Status:**
✅ File exists: `PatientRegistrationPage.jsx`
⚠️ Missing: OCR integration, OTP verification, duplicate detection
⚠️ Missing: Age auto-calculation, pincode-based city/state lookup

---

### 1.2 Return Visit (Existing Patient)
**Story**: As a returning patient, I want to quickly check-in for appointment.

**Real-World Flow:**
1. Patient provides mobile/UHID/QR code
2. System retrieves patient record
3. Shows recent visits, pending bills, active prescriptions
4. Receptionist confirms appointment or creates walk-in
5. Updates vitals if needed
6. Generates token number for queue
7. Patient waits in waiting area with token display

**Edge Cases:**
- ❌ Multiple patients with same name → Show list with DOB, mobile
- ❌ Patient has outstanding bill → Show alert, ask if want to pay now
- ❌ Patient has active prescription → Show alert "Active medication: XYZ"
- ❌ No appointment → Offer walk-in or book appointment
- ❌ Doctor not available → Suggest alternative doctor or reschedule
- ✅ QR code scan → Instant patient lookup
- ✅ Voice search → "Search patient by name using voice"
- ✅ Recent patient list → Show today's registered patients at top

---

### 1.3 Emergency Patient
**Story**: Patient arrives unconscious/critical condition.

**Real-World Flow:**
1. Mark patient as "Emergency" → Skip optional fields
2. Register with minimal data: Gender, Age (estimated), Description
3. Assign emergency UHID → E-YYYY-NNNN format
4. Notify emergency doctor immediately
5. Allow post-registration data update
6. Link with actual identity later

**Edge Cases:**
- ❌ Unknown identity → Create anonymous patient "Emergency Male 001"
- ❌ No guardian present → Allow registration without guardian initially
- ❌ Critical vitals → Display RED alert banner throughout system
- ✅ Fast-track billing → Direct emergency billing without full registration

---

## 2. DOCTOR USER STORIES

### 2.1 Morning Login & Dashboard
**Story**: Doctor arrives and logs in to see day's schedule.

**Real-World Flow:**
1. Login with username/password
2. Dashboard shows:
   - Today's appointments (10 scheduled)
   - Pending consultations (3 in-progress)
   - Pending reports to sign (5 awaiting signature)
   - Critical patient alerts (2 high-risk)
3. View appointment calendar
4. Check patient queue and token numbers
5. Start consultation with next patient

**Edge Cases:**
- ❌ Forgot password → "Reset via registered email/mobile"
- ❌ Account locked (3 failed attempts) → "Contact admin to unlock"
- ❌ Multiple sessions → "Already logged in on another device. Continue here?"
- ❌ Expired session → Auto-logout with message "Session expired. Please login again."
- ✅ Remember device → Option to skip login on trusted device
- ✅ Quick patient search → Global search bar always accessible
- ✅ Voice commands → "Call next patient" voice command

---

### 2.2 Patient Consultation
**Story**: Doctor examines patient and creates consultation record.

**Real-World Flow:**
1. Click patient from queue/search
2. View patient history:
   - Previous diagnoses
   - Active medications
   - Allergies (highlighted in RED)
   - Recent vitals
   - Lab reports
3. Record current visit:
   - Chief complaint (voice-to-text)
   - History of present illness
   - Examination findings
   - Vitals (auto-fetch from devices)
4. **AI Assistant suggests:**
   - Possible diagnoses based on symptoms
   - Recommended tests
   - Drug interactions with current medications
5. Enter diagnosis with ICD-10 codes
6. Prescribe medicines with autocomplete
7. Order lab tests/imaging
8. Schedule follow-up
9. Generate digital prescription with e-signature
10. Print prescription + patient copy

**Edge Cases:**
- ❌ Patient has drug allergy → BLOCK medicine selection if contains allergen
- ❌ Medicine interacts with current medication → Show WARNING dialog
- ❌ High-risk diagnosis → Require second opinion/senior approval
- ❌ Prescription without examination → Block with "Cannot prescribe without examination"
- ❌ Lab test not available → Show "Test not available. Refer to external lab?"
- ❌ Lost internet connection → Save as DRAFT locally, sync when online
- ❌ Printer not working → Email prescription + SMS link to download
- ✅ Voice dictation → Record entire consultation via voice
- ✅ Template prescriptions → Save frequent prescriptions as templates
- ✅ Quick prescriptions → Favorites list of commonly prescribed medicines
- ✅ AI drug interaction check → Real-time as medicines are added
- ✅ Auto-calculate dosage → Based on age, weight, condition severity

**Medicine Autocomplete Requirements:**
```
User types: "para"
Results shown (ranked):
1. ⭐ Paracetamol 500mg Tab [Exact Match] [Frequently prescribed: 450 times]
2. ⭐ Paracetamol 650mg Tab [Recent: Prescribed to this patient before]
3. ⚠️ Paracetamol + Caffeine 500mg [Similar] [May interact with current medicines]
4. Paracetamol Syrup 120mg/5ml [Alternative form]
5. Generic alternatives (show if requested)

For each medicine show:
- Generic name
- Brand names (popular ones)
- Available strengths
- Forms (Tab/Cap/Syrup/Injection)
- Common dosages (1-0-1, 1-1-1, etc.)
- Price range
- Stock availability
```

---

### 2.3 Follow-up Appointment Review
**Story**: Patient returns for follow-up after treatment.

**Real-World Flow:**
1. Open previous consultation
2. Review treatment compliance:
   - Did patient take medicines as prescribed?
   - Any side effects?
   - Symptom improvement?
3. Check investigation reports
4. Modify treatment if needed
5. Continue/stop medicines
6. Schedule next follow-up or discharge

**Edge Cases:**
- ❌ Patient didn't take medicines → Document non-compliance, counsel patient
- ❌ Condition worsened → Escalate, refer to specialist
- ❌ Lab reports missing → Contact lab, chase reports
- ❌ Patient wants second opinion → Facilitate referral, share records
- ✅ Improvement tracking → Visual graph of symptom improvement over time
- ✅ Medication adherence → Show percentage of doses taken (if using smart pillbox)

---

## 3. RECEPTIONIST/FRONT DESK USER STORIES

### 3.1 Morning Setup
**Story**: Receptionist arrives and prepares for the day.

**Real-World Flow:**
1. Login to system
2. Check today's appointments → Print appointment list
3. Verify doctor availability
4. Prepare patient files for scheduled patients
5. Check inventory (prescription pads, forms)
6. Set up token display system
7. Turn on billing printer

**Edge Cases:**
- ❌ Doctor called in sick → Reschedule all appointments, notify patients
- ❌ System down → Use manual register, update system later
- ❌ Printer not working → Use backup printer or email receipts
- ✅ Bulk SMS → Send reminder SMS to all today's appointments

---

### 3.2 Patient Walk-in
**Story**: Patient arrives without appointment.

**Real-World Flow:**
1. Search patient by mobile/name/UHID
2. If exists → Check-in for consultation
3. If new → Start registration
4. Check doctor availability and queue
5. Estimate wait time → "Current wait: ~45 minutes"
6. Generate token number
7. Collect consultation fee (if advance payment)
8. Update waiting area display

**Edge Cases:**
- ❌ Doctor fully booked → Offer: "Wait for cancellation?" or "Book tomorrow?"
- ❌ Patient can't wait → Collect mobile, call when doctor free
- ❌ No cash, card not working → Allow credit, record in system
- ❌ Multiple doctors available → Show specialization, let patient choose
- ✅ Express check-in → QR code scan for instant check-in
- ✅ Queue management → Real-time queue status on TV display

---

### 3.3 Handling Difficult Situations
**Story**: Managing various front desk challenges.

**Scenarios:**
1. **Angry patient (long wait)**
   - Show empathy: "I understand your frustration..."
   - Explain situation
   - Offer: Free follow-up consultation / priority next time
   - Escalate to manager if needed

2. **Payment dispute**
   - Show itemized bill breakdown
   - Explain each charge
   - Check for insurance coverage
   - Offer payment plan if large amount
   - Get manager approval for discount

3. **Medical emergency at desk**
   - Hit EMERGENCY button → Alert doctor immediately
   - Call emergency contacts
   - Arrange emergency trolley/wheelchair
   - Document incident

**System Requirements:**
- ❌ Emergency button → Must be prominently visible
- ❌ Manager approval → Digital approval for discounts >10%
- ❌ Payment plan → System should allow installment setup
- ✅ Customer feedback → Quick feedback form after visit

---

## 4. PHARMACIST USER STORIES

### 4.1 Prescription Dispensing
**Story**: Patient brings prescription to pharmacy.

**Real-World Flow:**
1. Receive prescription (paper/digital/QR code)
2. Scan prescription → OCR extracts medicines
3. Check medicine availability in stock
4. Verify:
   - Dosage correct?
   - Any substitutions needed?
   - Patient allergies?
5. Dispense medicines
6. Counseling:
   - How to take (before/after food)
   - Side effects to watch for
   - Storage instructions
7. Generate pharmacy bill
8. Update inventory automatically
9. Print medicine schedule card for patient

**Edge Cases:**
- ❌ Medicine out of stock → Suggest alternative, call doctor for approval
- ❌ Prescription illegible → Call doctor for clarification
- ❌ Dosage seems wrong → Verify with doctor before dispensing
- ❌ Controlled drug (Schedule H) → Require valid prescription, verify doctor license
- ❌ Expired medicine in stock → System blocks dispensing
- ❌ Quantity mismatch → "Prescription says 30 tablets, stock has 20. Dispense partial?"
- ✅ Auto-substitute → Suggest generic alternatives if branded out of stock
- ✅ Medicine reminders → SMS reminders for medicine intake times
- ✅ Refill reminders → "Your medicine ends on DD/MM. Refill needed?"

**Medicine Verification:**
```
For each medicine, check:
1. Expiry date → Block if <3 months to expiry
2. Batch number → Track for recalls
3. Storage conditions → "Store below 25°C"
4. Schedule (H, H1, X) → Require appropriate prescription
5. Pregnancy category → Warn if patient is pregnant
6. Age restrictions → Block if patient age doesn't match
```

---

### 4.2 Inventory Management
**Story**: Managing pharmacy stock levels.

**Real-World Flow:**
1. Daily opening stock check
2. Record new stock received
3. Monitor low stock items
4. Generate reorder list
5. Check near-expiry items
6. Process returns and damages
7. Generate daily sales report

**Edge Cases:**
- ❌ Stock level critical (<10 units) → Auto-generate purchase order
- ❌ Near expiry (<3 months) → Move to separate section, offer discount
- ❌ Dead stock (no sale in 6 months) → Return to supplier or dispose
- ❌ Batch recall notification → Identify and quarantine affected batch
- ✅ Predictive ordering → AI predicts stock needs based on season, trends
- ✅ Supplier comparison → Compare prices across suppliers
- ✅ Barcode scanning → Quick stock in/out with barcode scanner

---

## 5. DENTIST USER STORIES

### 5.1 Dental Examination
**Story**: Patient comes for dental check-up.

**Real-World Flow:**
1. View dental history
2. Perform oral examination
3. Chart dental findings:
   - Tooth number (FDI notation)
   - Condition (Cavity, Missing, Filled, Crown, Bridge)
   - Severity
4. Take dental X-rays
5. Diagnose issues
6. Create treatment plan:
   - Procedures needed
   - Cost estimate
   - Number of sittings
   - Timeline
7. Schedule procedures
8. Prescribe pre/post-operative medicines

**Edge Cases:**
- ❌ Complex case → Refer to specialist (orthodontist, oral surgeon)
- ❌ Patient anxious → Schedule longer appointment, offer sedation
- ❌ High treatment cost → Offer payment plan
- ❌ Multiple procedures → Prioritize urgent ones
- ✅ Dental charting → Visual tooth diagram with clickable teeth
- ✅ Before/after photos → Compare treatment progress
- ✅ Insurance pre-authorization → Submit to insurance before treatment

**Dental Chart Requirements:**
```
For each tooth (32 teeth):
- Number: 11-18, 21-28, 31-38, 41-48 (FDI)
- Status: Healthy, Cavity, Filled, Root Canal, Crown, Bridge, Missing, Impacted
- Surface: Occlusal, Mesial, Distal, Buccal, Lingual
- Color coding:
  - 🟢 Green = Healthy
  - 🟡 Yellow = Watch (early cavity)
  - 🟠 Orange = Needs treatment
  - 🔴 Red = Urgent (pain, infection)
  - ⚫ Black = Missing/Extracted
```

---

### 5.2 Orthodontic Treatment Tracking
**Story**: Patient undergoing braces treatment.

**Real-World Flow:**
1. Initial consultation and records:
   - Photos (front, side, smile, intraoral)
   - X-rays (OPG, Cephalometric)
   - Impressions/scans
2. Treatment planning:
   - Treatment duration estimate
   - Cost breakdown
   - Payment schedule
3. Monthly adjustments:
   - Document wire changes
   - Note progress
   - Address issues
4. Track progress with photos
5. Completion and retention phase

**Edge Cases:**
- ❌ Patient missed appointments → Treatment delayed, notify and reschedule
- ❌ Broken bracket → Emergency appointment needed
- ❌ Poor oral hygiene → Counsel, may pause treatment
- ❌ Payment overdue → Hold next appointment until payment
- ✅ Progress tracking → Side-by-side comparison of monthly photos
- ✅ Virtual try-on → Show expected result using AI

---

## 6. SYSTEM/ADMIN USER STORIES

### 6.1 User Management
**Story**: Admin needs to add new doctor to system.

**Real-World Flow:**
1. Create user account
2. Assign role and permissions
3. Set up schedule (working days, times)
4. Configure consultation fees
5. Add qualifications and specializations
6. Upload digital signature
7. Send welcome email with login credentials
8. Train on system usage

**Edge Cases:**
- ❌ Duplicate email → "Email already registered"
- ❌ Invalid medical license → Verify before activation
- ❌ User leaves organization → Deactivate (don't delete - preserve records)
- ❌ Temporary user (locum doctor) → Set expiry date
- ✅ Bulk user import → Import from Excel
- ✅ Auto-expire temporary accounts → After specified date

---

### 6.2 System Monitoring
**Story**: Admin monitors system health and usage.

**Real-World Flow:**
1. Check system dashboard:
   - Active users
   - Server load
   - Database size
   - Error logs
2. Monitor key metrics:
   - Daily patients registered
   - Consultations completed
   - Bills generated
   - Revenue
3. Review alerts:
   - Failed backups
   - Low disk space
   - Security incidents
4. Generate reports:
   - Monthly usage
   - Doctor performance
   - Revenue analysis

**Edge Cases:**
- ❌ Database backup failed → CRITICAL alert, manual backup immediately
- ❌ Disk 90% full → Archive old data, increase storage
- ❌ Multiple failed logins → Potential security breach, investigate
- ❌ System slow → Check server resources, optimize queries
- ✅ Auto-backup → Daily automatic backups
- ✅ Auto-archival → Archive records >5 years old
- ✅ Performance alerts → Email/SMS for critical issues

---

## 7. EDGE CASES ACROSS ALL MODULES

### 7.1 Network/Connectivity Issues
- ❌ Internet disconnected during patient registration
  → Save locally, sync when online, show "Offline Mode" banner
- ❌ Slow network
  → Show loading indicators, implement timeouts, cache frequent data
- ❌ API timeout
  → Retry 3 times, then show error "Service unavailable. Try again."

### 7.2 Data Validation Edge Cases
- ❌ Special characters in input
  → Allow only alphanumeric + common punctuation
- ❌ SQL injection attempt
  → Sanitize all inputs, use parameterized queries
- ❌ XSS attack attempt
  → Escape HTML in all outputs
- ❌ File upload attacks
  → Validate file type, scan for viruses, limit size

### 7.3 Concurrent Access Issues
- ❌ Two users editing same record
  → Show "Record being edited by Dr. X. View read-only or wait?"
- ❌ Appointment double-booked
  → Lock slot once selected, release after 5 min if not confirmed
- ❌ Stock dispensed but update failed
  → Queue inventory update, retry, alert if failed

### 7.4 Backup & Recovery
- ❌ Accidental deletion
  → Soft delete (mark as deleted), keep for 30 days, admin can restore
- ❌ Data corruption
  → Daily backups, point-in-time recovery
- ❌ System crash
  → Auto-save drafts every 30 seconds
- ❌ Ransomware attack
  → Offline backups, immutable storage

### 7.5 Compliance & Audit
- ❌ Patient data access
  → Log every access, show in audit trail
- ❌ Data modification
  → Log who changed what when, keep version history
- ❌ Data export
  → Log exports, watermark exported data, encrypt
- ❌ HIPAA/Data protection violation
  → Automated compliance checks, alerts for violations

---

## 8. LOGGING REQUIREMENTS

### 8.1 User Actions
```javascript
// Every action should log:
{
  timestamp: "2025-10-01T14:30:00Z",
  user_id: 123,
  user_role: "doctor",
  action: "patient_consultation_created",
  entity_type: "consultation",
  entity_id: 456,
  changes: {
    before: {},
    after: {}
  },
  ip_address: "192.168.1.100",
  device: "Chrome/Windows",
  status: "success",
  error_message: null
}
```

### 8.2 System Events
```javascript
{
  timestamp: "2025-10-01T14:30:00Z",
  event_type: "database_backup",
  status: "success",
  duration_ms: 45000,
  details: {
    backup_size: "2.5 GB",
    location: "/backups/2025-10-01.sql.gz"
  }
}
```

### 8.3 Security Events
```javascript
{
  timestamp: "2025-10-01T14:30:00Z",
  event_type: "failed_login",
  username: "doctor123",
  ip_address: "192.168.1.100",
  attempt_count: 3,
  lockout: true
}
```

---

## 9. MESSAGE/NOTIFICATION REQUIREMENTS

### 9.1 Success Messages
- ✅ "Patient registered successfully. UHID: P2025-001234"
- ✅ "Appointment booked for Dr. Smith on 15 Oct at 10:30 AM"
- ✅ "Prescription saved and sent to patient via SMS"
- ✅ "Payment received ₹500. Receipt sent to email."

### 9.2 Warning Messages
- ⚠️ "Patient has active allergy to Penicillin. Please check before prescribing."
- ⚠️ "This medicine may interact with patient's current medication (Aspirin)"
- ⚠️ "Patient has pending bill of ₹2,500"
- ⚠️ "Doctor running 30 minutes behind schedule"

### 9.3 Error Messages
- ❌ "Cannot delete patient. Active consultations exist."
- ❌ "Appointment slot already booked. Please choose another time."
- ❌ "Invalid Aadhar number. Must be 12 digits."
- ❌ "Medicine out of stock. Only 5 tablets available."

### 9.4 Info Messages
- ℹ️ "Patient last visited on 15 Sep 2025"
- ℹ️ "Lab reports will be available by 6 PM today"
- ℹ️ "System maintenance scheduled for tonight 11 PM - 2 AM"
- ℹ️ "New feature available: Voice prescription dictation"

---

## 10. AUTOCOMPLETE REQUIREMENTS (Detailed)

### 10.1 Medicine Autocomplete
**Trigger**: User types 2+ characters
**Response Time**: <300ms
**Results**: Max 10 items
**Ranking**:
1. Exact name match
2. Recently prescribed to this patient
3. Frequently prescribed by this doctor
4. Generic name match
5. Composition match
6. Similar medicines

**Display for each**:
- Medicine name (bold)
- Generic name
- Strength + Form
- Price
- Stock status
- Tags: [Frequent] [Recent] [Generic] [Similar]

**Actions**:
- Click to select
- Show details on hover
- Quick add to prescription
- View alternatives
- Check interactions

### 10.2 Diagnosis Autocomplete (ICD-10)
**Trigger**: User types 2+ characters
**Response Time**: <200ms
**Results**: Max 15 items
**Ranking**:
1. Exact code match (e.g., "J00")
2. Description match
3. Commonly used by this doctor
4. Related to symptoms entered

**Display**:
- ICD-10 code
- Full description
- Common name
- Related conditions

### 10.3 Patient Search Autocomplete
**Trigger**: User types 2+ characters
**Response Time**: <200ms
**Search Fields**:
- UHID
- Name (first, middle, last)
- Mobile number
- Email
- Aadhar (masked)

**Results**: Max 20 items
**Ranking**:
1. Exact UHID match
2. Exact mobile match
3. Exact name match
4. Partial name match
5. Recently registered
6. Visited today

**Display**:
- Photo
- Name + Age + Gender
- UHID
- Mobile (partially masked)
- Last visit date
- Tags: [Today] [Pending Bill] [Emergency]

### 10.4 Lab Test Autocomplete
**Trigger**: User types 2+ characters
**Results**: Max 10 items
**Ranking**:
1. Common tests (CBC, Blood Sugar, etc.)
2. Frequently ordered by this doctor
3. Related to diagnosis

**Display**:
- Test name
- Sample type (Blood/Urine/etc.)
- Fasting required?
- Report time
- Price

### 10.5 Procedure Autocomplete (Dental)
**Trigger**: User types 2+ characters
**Results**: Max 10 items
**Categories**:
- Preventive
- Restorative
- Endodontic
- Surgical
- Orthodontic

**Display**:
- Procedure name
- Tooth number (if applicable)
- Duration
- Cost
- Sittings required

---

## IMPLEMENTATION CHECKLIST

### Priority 1 (Critical - Implement Now)
- [ ] Patient registration with duplicate detection
- [ ] Medicine autocomplete with drug interaction checking
- [ ] Doctor consultation with AI suggestions
- [ ] Bill generation and payment
- [ ] Appointment booking and queue management
- [ ] Prescription generation with e-signature

### Priority 2 (Important - This Week)
- [ ] OCR for insurance cards and prescriptions
- [ ] Patient allergy checking
- [ ] Medicine inventory management
- [ ] Lab test ordering and report viewing
- [ ] Dental charting
- [ ] SMS notifications for appointments

### Priority 3 (Nice to Have - This Month)
- [ ] Voice dictation for consultations
- [ ] QR code patient check-in
- [ ] Predictive inventory management
- [ ] Treatment plan cost calculator
- [ ] Patient feedback system
- [ ] Analytics dashboard

---

**This document should be referred to during development to ensure all real-world scenarios are handled correctly.**
