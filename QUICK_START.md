# Quick Start Guide - Clinic Management System

## For End Users

### Installation
1. Download `Clinic Management System-1.0.0-Portable.exe` (recommended) or installer
2. Run the executable
3. App opens and creates database automatically
4. Login with: **admin** / **admin123**
5. **IMPORTANT**: Change password on first login (Settings > Change Password)

### Common Tasks

#### Add a Patient
1. Click **Patients** menu
2. Click **Add New Patient** button
3. Fill in patient details
4. Click **Save**

#### Record a Visit
1. Click **Patients**
2. Click on patient name
3. Click **Add Visit**
4. Enter symptoms, diagnosis, prescription
5. Click **Save**

#### Import Patient Data from Excel/CSV
1. Click **Settings**
2. Click **Import Patients**
3. Click **Choose File**
4. Select CSV or Excel file
5. Click **Import**
6. Check results - see error report if needed

#### Create Backup
1. Click **Settings**
2. Click **Backups**
3. Click **Create Backup**
4. Backup saved automatically

#### Restore from Backup
1. Click **Settings**
2. Click **Backups**
3. Select backup date
4. Click **Restore**

### Troubleshooting

**App won't start?**
- Ensure Windows 10/11 is updated
- Check disk space (need 500MB minimum)
- Run as Administrator (right-click app)

**"Failed to fetch" error?**
- Wait a moment and retry
- Check firewall settings
- Restart the application

**Forgot password?**
- Create backup first
- Delete database file: `%APPDATA%\Clinic Management System\database\clinic.db`
- Restart app (will recreate with default admin/admin123)
- Restore from backup

**See full troubleshooting guide**: Read `TROUBLESHOOTING.md`

---

## For Developers/System Administrators

### Development Setup
```bash
# Install dependencies
npm run install:all

# Start development mode
npm run dev

# This runs:
# - Backend on http://127.0.0.1:5000
# - Frontend on http://localhost:3000
# - Electron app
```

### Building Portable Executable
```bash
# Clean build
rm -rf dist/ frontend/dist

# Build portable .exe
npm run build:portable

# Output: dist/Clinic Management System-1.0.0-Portable.exe
```

### Building NSIS Installer
```bash
# Build installer with setup wizard
npm run build:installer

# Output: dist/Clinic Management System-1.0.0-x64.exe
```

### Build Both
```bash
npm run build
```

### Directory Structure After Installation
```
%APPDATA%\Clinic Management System\
├── database/
│   └── clinic.db              # Main SQLite database
├── uploads/                    # Patient files and reports
├── backups/                    # Database backups
├── temp/
│   ├── logs/                   # Application logs
│   ├── import-reports/         # Import error reports
│   └── import-temp/            # Temporary import files
```

### Environment Variables

**Backend only** (set by Electron in production):
- `NODE_ENV`: "production" in packaged app, "development" in dev
- `PORT`: Backend port (default: 5000, tries 5001-5003 if busy)
- `ELECTRON_USER_DATA`: Path to user data directory
- `FRONTEND_DIST`: Path to built frontend files
- `JWT_SECRET`: Secret for JWT tokens

### API Endpoints

#### Public
- `GET /api/health` - Health check

#### Authenticated (require JWT token)
- `POST /api/auth/login` - User login
- `GET /api/patients` - List patients
- `POST /api/patients` - Create patient
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient
- `GET /api/visits/patient/:patientId` - Get patient visits
- `POST /api/import/patients` - Import from CSV/Excel
- `GET /api/import/history` - Import history
- `POST /api/backup/create` - Create backup
- `GET /api/diagnostics/database-status` - Check database
- `GET /api/diagnostics/system-info` - System diagnostics

### Testing

See `TESTING_CHECKLIST.md` for comprehensive QA procedures.

### Logging

Logs are saved to: `%APPDATA%\Clinic Management System\temp\logs\clinic-YYYY-MM-DD.log`

View latest logs:
```bash
# Windows
type "%APPDATA%\Clinic Management System\temp\logs\clinic-*.log"
```

### Diagnostics

Check system health from within app:
- **Settings > System Info** - View system diagnostics
- Backend health check: `http://127.0.0.1:5000/api/health`
- Database status: Check logs after startup

### Common Development Tasks

**Debug import issues:**
1. Check `backend/services/importService.js` for column mapping
2. Add logging statements in `importController.js`
3. Check error reports in `%APPDATA%\.../temp/import-reports/`

**Debug startup issues:**
1. Check `electron/main.js` for backend startup logging
2. Look for backend logs in `temp/logs/`
3. Verify paths in `backend/config/paths.js`

**Debug API issues:**
1. Check `frontend/src/utils/api.ts` for URL resolution
2. Verify backend is running on correct port
3. Check browser DevTools Network tab

### Performance Optimization

- Database with 10,000+ patients: Consider creating indexes
- Large imports: Process in batches of 5,000
- Backups: Keep only recent backups, clean old ones
- Logs: Logs auto-clean after 7 days

### Security Checklist

- ✅ Default password changed on first login
- ✅ Database stored locally (no cloud sync)
- ✅ All communication on localhost (127.0.0.1)
- ✅ Passwords hashed with bcrypt
- ✅ JWT tokens expire after session
- ✅ No credentials logged

### Deployment Checklist

Before distributing to users:

- [ ] Test on fresh Windows 10/11 install
- [ ] Verify all features work offline
- [ ] Test large file import (1000+ records)
- [ ] Test backup/restore
- [ ] Check available disk space detection
- [ ] Verify security headers on API responses
- [ ] Check error messages are user-friendly
- [ ] Confirm password change works

### Version Management

Current version: **1.0.0-production**

To update version:
1. Update version in `package.json`
2. Rebuild: `npm run build`
3. New .exe will have updated version

### Contact & Support

For issues or questions, refer to:
- **TROUBLESHOOTING.md** - Problem resolution
- **PRODUCTION_BUILD.md** - Building instructions
- **TESTING_CHECKLIST.md** - QA procedures
- **FIXES_APPLIED.md** - Technical details of all fixes

---

## System Requirements

### Minimum
- Windows 10 (build 19041+) or Windows 11
- 4GB RAM
- 500MB free disk space
- Processor: Intel i3/AMD Ryzen 3 or equivalent

### Recommended
- Windows 11 (latest update)
- 8GB RAM
- 2GB free disk space
- SSD storage
- Processor: Intel i5/AMD Ryzen 5 or better

### Not Required
- Internet connection (fully offline)
- Cloud storage account
- External dependencies

---

## Getting Help

1. **Check logs**: `%APPDATA%\Clinic Management System\temp\logs\`
2. **Read troubleshooting**: See `TROUBLESHOOTING.md`
3. **System diagnostics**: Settings > System Info
4. **Review error reports**: Settings > Import History > View Report

---

**Version**: 1.0.0-production
**Status**: ✅ Production Ready
**Last Updated**: 2026-05-25
