# Production Testing Checklist

## Pre-Build Verification (Development)

### Backend Tests
- [ ] Backend starts correctly: `npm run backend:dev`
- [ ] Health check endpoint works: `curl http://127.0.0.1:5000/api/health`
- [ ] Diagnostics endpoint available: Check system info
- [ ] Database initializes with default admin user
- [ ] All routes respond with 401 without auth token
- [ ] JWT authentication works with valid token

### Frontend Tests  
- [ ] Frontend builds without errors: `npm run frontend:build`
- [ ] Dev server starts: `npm run frontend:dev`
- [ ] All pages load: Dashboard, Patients, Settings
- [ ] API calls work in dev mode
- [ ] Error boundary catches errors gracefully
- [ ] Startup health check waits for backend

### Integration Tests
- [ ] Full dev mode works: `npm run dev`
- [ ] Backend and frontend communicate
- [ ] Login/logout flow works
- [ ] Data persists across page reloads

## Build Verification

### Pre-Build Cleanup
- [ ] Delete `dist/` directory
- [ ] Delete `frontend/dist/` directory
- [ ] Run `npm run install:all` to ensure fresh dependencies

### Build Process
- [ ] `npm run build:portable` completes without errors
- [ ] `npm run build:installer` completes without errors
- [ ] Output files exist:
  - [ ] `dist/Clinic Management System-1.0.0-Portable.exe`
  - [ ] `dist/Clinic Management System-1.0.0-x64.exe`

### Build Output Verification
- [ ] Executable files are reasonable size (50-200MB range)
- [ ] .asar file is created correctly
- [ ] No obvious missing files in build output
- [ ] File properties show correct version

## Portable Executable Test (First Run)

### Installation
- [ ] Download portable .exe to clean Windows 10/11 system
- [ ] Run executable (no installation needed)
- [ ] App window opens within 20 seconds
- [ ] Loading spinner visible during startup

### First Run
- [ ] All directories created: `%APPDATA%\Clinic Management System\`
- [ ] Database created: `clinic.db`
- [ ] Can login with default: admin / admin123
- [ ] Dashboard loads with basic stats
- [ ] All menu items accessible

### Core Features
- [ ] Create patient: Add test patient successfully
- [ ] Edit patient: Modify patient data
- [ ] View patient: Open patient details
- [ ] Add visit: Record patient visit
- [ ] Upload file: Add patient report
- [ ] Create backup: Backup database
- [ ] Import CSV: Import test data (sample file)
- [ ] View settings: Access settings page
- [ ] Change password: Change admin password

### Data Persistence
- [ ] Close and reopen app
- [ ] Created patients still exist
- [ ] Changes persist correctly
- [ ] Database file has grown

## NSIS Installer Test

### Installation
- [ ] Run installer .exe
- [ ] Setup wizard appears
- [ ] Can choose installation directory
- [ ] Desktop shortcut option works
- [ ] Installation completes successfully
- [ ] Uninstall option added to Control Panel

### Installed Application
- [ ] App launches from Start Menu
- [ ] App launches from Desktop shortcut
- [ ] Data directory created in correct location
- [ ] First run creates database correctly

### Uninstall
- [ ] Uninstall removes shortcuts
- [ ] Uninstall removes installation directory
- [ ] Uninstall from Control Panel works
- [ ] User data preserved (not deleted)

## Excel/CSV Import Tests

### Test File 1: Valid Basic CSV
```csv
full_name,age,gender,phone_number,address
John Doe,35,Male,9876543210,123 Main St
Jane Smith,28,Female,9876543211,456 Oak Ave
```
- [ ] Imports successfully
- [ ] Both patients created
- [ ] Error report empty

### Test File 2: Excel with Various Formats
- [ ] .xlsx file imports
- [ ] .xls file imports
- [ ] Dates parse correctly
- [ ] Numbers parse correctly
- [ ] Special characters handled

### Test File 3: Missing Columns
```csv
name,age
John,35
```
- [ ] App handles missing expected columns
- [ ] Detects 'name' as full_name variant
- [ ] Import succeeds with column mapping

### Test File 4: Invalid Data
```csv
full_name,age,phone_number
John Doe,999,123  # Age out of range, phone too short
Jane Smith,25,
```
- [ ] Import continues (doesn't crash)
- [ ] Error report shows validation failures
- [ ] Valid rows (Jane) still import

### Test File 5: Duplicates
```csv
full_name,phone_number
John Doe,9876543210
John Doe,9876543210
```
- [ ] Second row detected as duplicate
- [ ] Error report shows skip reason
- [ ] Only one record created

### Test File 6: Large File (1000+ rows)
- [ ] Import completes without hanging
- [ ] Progress indication working
- [ ] All valid rows imported
- [ ] Performance acceptable (< 30 seconds)

## API Error Scenarios

### Network Errors
- [ ] Unplug network (if applicable)
- [ ] API retry logic kicks in
- [ ] Exponential backoff working
- [ ] User sees loading state
- [ ] Error handled gracefully

### Backend Crash
- [ ] Kill backend process manually
- [ ] Frontend detects unavailable backend
- [ ] Shows appropriate error message
- [ ] Can't perform data operations
- [ ] Recovery on backend restart

### Port Conflicts
- [ ] Start app while port 5000 in use
- [ ] App tries ports 5001, 5002, 5003
- [ ] Successfully starts on alternate port
- [ ] Frontend connects to correct port

## Performance Tests

### Startup Time
- [ ] App launches in under 10 seconds (modern system)
- [ ] Database loads successfully
- [ ] No timeout errors

### Large Dataset
- [ ] Create 1000+ patients
- [ ] Dashboard stats calculate correctly
- [ ] Patient list loads (may take few seconds)
- [ ] Search functionality works
- [ ] No memory leaks or crashes

### File Operations
- [ ] Upload 100MB+ patient file (should be allowed up to 50MB)
- [ ] Multiple concurrent uploads
- [ ] Backup creation with large database (10MB+)
- [ ] Restore from backup

## Security Tests

### Authentication
- [ ] Invalid password rejected
- [ ] SQL injection attempts blocked
- [ ] Session tokens expire correctly
- [ ] Logout clears auth

### File Access
- [ ] Can't access other user files outside app
- [ ] Can't escape sandbox with malicious input
- [ ] File uploads validated for type

### Data Protection
- [ ] Database file not readable as text
- [ ] Passwords not stored in plain text
- [ ] No sensitive data in error messages
- [ ] Logs don't contain sensitive info

## UI/UX Tests

### Responsiveness
- [ ] All buttons work
- [ ] Form inputs accept data
- [ ] Tables display properly
- [ ] Modals/dialogs work
- [ ] Navigation functions

### Error Handling
- [ ] Error messages clear and helpful
- [ ] No "Error: undefined" messages
- [ ] Network errors handled gracefully
- [ ] Form validation provides feedback

### Accessibility (Basic)
- [ ] Tab key navigates through form
- [ ] Read-only mode for non-admin?
- [ ] Font sizes readable
- [ ] Colors have sufficient contrast

## Deployment Tests

### Multiple Installations
- [ ] Install on two Windows machines

## Additional Test Guides
- [ ] Review `SECURITY_TEST_CHECKLIST.md` for a dedicated security test plan
- [ ] Review `OFFLINE_INTEGRATION_TESTS.md` for offline application test examples

- [ ] Both work independently
- [ ] Data doesn't sync between installs (offline app)
- [ ] No cross-machine interference

### Windows Defender/Antivirus
- [ ] App doesn't trigger false positives
- [ ] Can run with Windows Defender enabled
- [ ] No quarantine issues

### Different Windows Versions
- [ ] Windows 10 (version 21H2+)
- [ ] Windows 11

### Upgrade Scenario
- [ ] Install version 1.0.0
- [ ] Create some data
- [ ] Install newer version over existing
- [ ] Old data preserved
- [ ] Backup/restore still works

## Cleanup & Validation

### Test Data Cleanup
- [ ] All test patient data deleted
- [ ] No debug data in database
- [ ] Logs cleared or archived

### Checklist Review
- [ ] All items checked ✓
- [ ] No blockers or critical issues
- [ ] Performance acceptable
- [ ] No security vulnerabilities found
- [ ] Ready for production release

## Issues Found Template

If issues found, record:
- **Issue**: Brief description
- **Severity**: Critical/High/Medium/Low
- **Steps to Reproduce**: Exact steps
- **Expected**: What should happen
- **Actual**: What actually happens
- **Workaround**: Temporary fix if any
- **Fix Applied**: What was changed

---

**Testing Date**: _____________
**Tester Name**: _____________
**Windows Version**: _____________
**Overall Status**: [ ] Pass [ ] Fail (Fix issues before release)
