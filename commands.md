ifxj viee uxtl jrkm gmail app password


  Port Management & Server Consistency

  - ❌ NEVER assume port numbers - Always check what ports are actually running before testing
  - ❌ NEVER test on wrong ports - Frontend: 3000, Backend: 4001 (check with lsof -ti:PORT or server output)
  - ❌ NEVER create new servers - Use existing production servers on established ports
  - 🔍 ALWAYS verify server status - Check running processes and actual port assignments before any testing
  - 🔍 ALWAYS use BashOutput to confirm server ports - Check server startup logs to see actual port numbers

  JSX & Frontend Code Quality

  - ❌ NEVER leave unclosed JSX tags - Every opening tag must have a closing tag
  - ❌ NEVER save files with syntax errors - Validate JSX structure before saving
  - 🔍 ALWAYS verify JSX tag pairs - Check for matching opening/closing tags (especially <MainLayout> → </MainLayout>)
  - 🔍 ALWAYS test compilation - Ensure Vite/React builds successfully without errors
  - 🔍 ALWAYS restart dev server after major changes - Kill and restart to clear cache issues

  Database & Backend Integration

  - ❌ NEVER USE MOCK DATA - Always connect to real PostgreSQL database on port 4001
  - ❌ NEVER create test servers - Use production backend infrastructure
  - ❌ NEVER ignore existing enterprise patterns - Follow established database schemas and API endpoints
  - 🔍 ALWAYS use existing production database - Connect to kleeoh_dev database with real data
  - 🔍 ALWAYS add sample data to actual database - Insert real records, not mock arrays

  Error Prevention & Testing

  - ✅ Always create test data in db via APIs for testing and then actually test 
  - ❌ NEVER skip end-to-end testing - Test complete user workflows from frontend to database
  - ❌ NEVER assume fixes work without verification - Always test the actual fix in browser
  - ❌ NEVER ignore compilation errors - Fix all syntax and import errors immediately
  - 🔍 ALWAYS check server logs - Use BashOutput to monitor for errors and port assignments
  - 🔍 ALWAYS verify URLs match running ports - Confirm frontend and backend are on correct ports

  File & Code Management

  - ❌ NEVER create unnecessary files - Edit existing files, don't create new ones
  - ❌ NEVER commit without explicit request - Only commit when user specifically asks
  - ❌ NEVER add comments unless requested - Keep code clean and uncommented
  - 🔍 ALWAYS preserve existing architecture - Maintain enterprise-grade patterns and structures
  - 🔍 ALWAYS check file imports and dependencies - Ensure all required imports are present

  Communication & Workflow

  - ❌ NEVER use emojis unless requested - Professional communication only
  - ❌ NEVER explain code unnecessarily - Be concise, just complete the task
  - ❌ NEVER create documentation proactively - Only create .md files if explicitly asked
  - 🔍 ALWAYS use TodoWrite for complex tasks - Track progress on multi-step tasks
  - 🔍 ALWAYS verify fixes work before reporting completion - Test functionality before marking as done

 **IMPORT CONSISTENCY CHECK**: Always ensure that imported React components match their usage in JSX. When importing with aliases (e.g., `import { ComponentName as AliasName }`), always use the alias name in JSX, never the original name. Before any
  React component usage, verify:

  1. Check the import statement for the exact name or alias
  2. Use the imported name/alias consistently throughout the file
  3. Never use the original component name if it was aliased during import
  4. When adding new components to arrays or JSX, always reference existing imports
  
  Pre-Check Validation Commands

  Before any testing, always run:
  # Check what's actually running
  lsof -ti:3000 && echo "Port 3000 in use" || echo "Port 3000 free"
  lsof -ti:4001 && echo "Port 4001 in use" || echo "Port 4001 free"

  # Check server outputs to confirm ports
  BashOutput {running_server_id}

  # Verify frontend compilation
  cd client && npm run build --dry-run

  Critical Success Criteria

  ✅ Frontend runs on port 3000 (or confirmed port from server output)
  ✅ Backend runs on port 4001 with real database connection
  ✅ All JSX tags properly opened and closed
  ✅ No compilation or syntax errors
  ✅ End-to-end functionality tested in actual browser
  ✅ Real data flows from database through API to frontend

  GOLDEN RULE: Always verify the actual running port numbers from server output before testing anything.


  http://localhost:3000/ipd/discount
  http://localhost:3000/doctor/discharge-summary
  http://localhost:3000/doctor/ot-notes
  http://localhost:3000/doctor/treatment-order
  http://localhost:3000/doctor/vital-chart
  http://localhost:3000/doctor/certificates
  http://localhost:3000/doctor/pharmacy-requisition
  http://localhost:3000/doctor/pathology-req
  http://localhost:3000/doctor/pathology-result
  http://localhost:3000/doctor/radiology-req
  http://localhost:3000/dental/treatment-plans
  http://localhost:3000/dental/orthodontics
  http://localhost:3000/dental/chart
http://localhost:3000/dental/recall
http://localhost:3000/pharmacy/add
http://localhost:3000/pharmacy/add-stock
http://localhost:3000/pharmacy/edit
http://localhost:3000/pharmacy/return-add
http://localhost:3000/pharmacy/return-edit
http://localhost:3000/pharmacy/reports/patient-ledger-summary
http://localhost:3000/pharmacy/reports/datewise-collection
http://localhost:3000/pharmacy/reports/hsn-gst
http://localhost:3000/pharmacy/reports/manufacturer
http://localhost:3000/pharmacy/reports/consumption
http://localhost:3000/pharmacy/reports/non-moving
http://localhost:3000/pharmacy/reports/patient-ledger
patient medicine consumption does not have a page?
patient medicine details does not have a page?
pharma patient ledger does not have a page?
http://localhost:3000/reports/final-bill 
http://localhost:3000/reports/doctor-income
http://localhost:3000/reports/service-income
http://localhost:3000/reports/patient-balance
http://localhost:3000/reports/custom
http://localhost:3000/masters/opd-services
http://localhost:3000/masters/ipd-services
http://localhost:3000/masters/wards
http://localhost:3000/masters/tpa
http://localhost:3000/masters/symptoms
http://localhost:3000/masters/medicines
http://localhost:3000/masters/icd
does medicine packages under master & configuration have a page?
does medicine certificates under master & configuration have a page?
does medicine options under master & configuration have a page?
does medicine health checkup plan under master & configuration have a page?
http://localhost:3000/masters/department
does clinical exam master checkup plan under master & configuration have a page?
does clinical exam detail plan under master & configuration have a page?
does my profile have a page?

does http://localhost:3000/ai/diagnostics need a page?
does http://localhost:3000/ai/voice-to-text need a page?
does http://localhost:3000/ai/ocr need a page?
does http://localhost:3000/ai/telemedicine need a page?
does http://localhost:3000/ai/qr-health need a page?
