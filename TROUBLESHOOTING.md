# Clinic Management System - Troubleshooting Guide

## Problem: Frontend shows blank/white screen

**Symptoms**: App opens but shows nothing, or shows only loading spinner indefinitely

**Causes & Solutions**:

1. **Backend not starting**
   - Check system logs: `%APPDATA%\Clinic Management System\temp\logs\`
   - Ensure port 5000 is available
   - Try ports 5001-5003 (app tries multiple ports)
   - Check firewall settings

2. **Frontend dist missing**
   - Reinstall the application
   - If building locally: `npm run frontend:build`

3. **API connectivity issue**
   - Backend started but frontend can't connect
   - Check if backend logs show "Server running on http://127.0.0.1:5000"
   - Verify Windows firewall isn't blocking local connections
   - Try restarting the application

**Resolution**:
```bash
# Check system info from within app (Settings > System Info)
# Or check logs folder for diagnostic information
```

## Problem: "Failed to fetch" API errors

**Symptoms**: Data won't load, random errors about network failures

**Causes & Solutions**:

1. **Backend crashed or stopped**
   - Check backend logs in `temp/logs/`
   - Restart the application
   - Check Windows Task Manager for backend process

2. **Port conflict**
   - Another application using port 5000
   ```bash
   netstat -ano | findstr :5000
   # Kill the process if it's not the clinic app
   taskkill /PID [PID] /F
   ```

3. **Slow system response**
   - Large database (10,000+ patients) may have slower queries
   - Close other applications to free system resources
   - Check available disk space

**Resolution**:
- Retry the operation (app has built-in retry logic)
- Check system resources (RAM, CPU, disk)
- Try restarting the application

## Problem: Import fails or stops halfway

**Symptoms**: Excel/CSV import fails, error report shows many failures

**Causes & Solutions**:

1. **Invalid file format**
   - Ensure file is .csv, .xlsx, or .xls
   - Check that it's not corrupted
   - Ensure columns exist: full_name, age, gender, phone_number, address, etc.

2. **Column naming issues**
   - App tries to match: name, patient_name, full_name, etc.
   - Standard columns: full_name, age, gender, phone_number, address, blood_group, weight, bp, amount, medicine_note, medical_history
   - Check error report for specific field failures

3. **Duplicate patients**
   - App prevents importing same person twice
   - Check error report for duplicates (skipped rows)
   - Can be overridden by removing duplicates from source file

4. **Data validation failures**
   - Phone number must be at least 6 digits
   - Age must be between 0-150
   - File size limit is 50MB
   - Rows must have at least name OR phone_number

**Resolution**:
1. Download error report (Settings > Import History > View Report)
2. Fix issues in source file
3. Retry import

**Sample valid CSV format**:
```
full_name,age,gender,phone_number,address,blood_group
John Doe,35,Male,9876543210,123 Main St,A+
Jane Smith,28,Female,9876543211,456 Oak Ave,B-
```

## Problem: Database shows corrupted or won't open

**Symptoms**: "Database locked" errors, can't save data

**Causes & Solutions**:

1. **Database locked by another process**
   - Close all instances of the clinic app
   - Wait a few seconds
   - Restart the application

2. **Disk space exhausted**
   - Free up disk space on C: drive
   - Move other files to external drive
   - Check available space (Settings > System Info)

3. **Corrupted database file**
   - Create backup first (Settings > Backups > Create)
   - Delete `%APPDATA%\Clinic Management System\database\clinic.db`
   - Restart app (will recreate empty database)
   - Restore from backup (Settings > Backups > Restore)

**Resolution**:
```bash
# Manual cleanup if stuck:
1. Close the application
2. Delete: %APPDATA%\Clinic Management System\database\clinic.db
3. Restart app (will create fresh database)
4. Restore from backup if you have one
```

## Problem: Application won't start or crashes immediately

**Symptoms**: .exe runs but closes without opening window

**Causes & Solutions**:

1. **Missing files in installation**
   - Reinstall the application from downloaded .exe
   - Delete previous installation first
   - Use "Clinic Management System 1.0.0-Portable.exe" for simpler deployment

2. **Corrupted installation**
   - Uninstall: Control Panel > Programs and Features > Uninstall
   - Delete remaining files: `%APPDATA%\Clinic Management System\`
   - Reinstall from fresh download

3. **System incompatibility**
   - Requires Windows 10 or later
   - Ensure .NET Framework or Visual C++ Runtime installed
   - Check Windows is up-to-date

4. **Permission issues**
   - Run as Administrator (right-click > Run as Administrator)
   - Check folder permissions: `%APPDATA%\Clinic Management System\` should be writeable

**Resolution**:
- Try portable version first (.exe without installer)
- Run as Administrator
- Check Windows Event Viewer for error details

## Problem: Can't upload patient files/reports

**Symptoms**: File upload fails or files don't appear

**Causes & Solutions**:

1. **Disk full**
   - Check available space (Settings > System Info)
   - Free up disk space
   - Delete old reports if needed

2. **File type not supported**
   - Allowed: PDF, JPG, PNG, DOC, DOCX
   - Limit: 50MB per file
   - If unsure, convert to PDF first

3. **Permissions issue**
   - Check `%APPDATA%\Clinic Management System\uploads\` is writeable
   - Run app as Administrator
   - Check Windows file permissions

**Resolution**:
- Clean up disk space first
- Verify file is valid before uploading
- Try smaller files first to test
- Check upload folder exists and has permissions

## Problem: Backup/restore not working

**Symptoms**: Can't create or restore backups

**Causes & Solutions**:

1. **Not enough disk space**
   - Database backup requires 2x the database size
   - Free up space before creating backup

2. **Permissions issue**
   - Check `%APPDATA%\Clinic Management System\backups\` is writeable
   - Run as Administrator

3. **Backup file corrupted**
   - Delete corrupted backup file
   - Create new backup
   - Don't restore from corrupted backup

**Resolution**:
```bash
# Manual backup (run from Command Prompt as Administrator):
# Navigate to installation folder
copy "%APPDATA%\Clinic Management System\database\clinic.db" "clinic_backup_%date%.db"

# Manual restore:
copy "clinic_backup_*.db" "%APPDATA%\Clinic Management System\database\clinic.db"
# Then restart app
```

## Problem: Performance is slow

**Symptoms**: App lags when opening patient lists, searches take long time

**Causes & Solutions**:

1. **Large database (10,000+ patients)**
   - This is normal for the first load
   - Subsequent searches are faster (cached)
   - Check available system RAM (needs 4GB+)

2. **Other applications consuming resources**
   - Close web browsers, video apps, etc.
   - Check Task Manager for high CPU/memory usage
   - Disable startup programs

3. **Slow disk (mechanical drive)**
   - Database queries faster on SSD
   - Consider upgrading to SSD
   - Keep database file on local drive, not network share

**Resolution**:
- Close unnecessary applications
- Restart the computer
- Consider upgrading system RAM or storage
- Check for malware/antivirus slowing system

## Problem: Login failed or password reset needed

**Symptoms**: Can't login, forgot password

**Causes & Solutions**:

1. **Wrong password**
   - Default: admin / admin123
   - Caps lock: Check if enabled
   - Spaces: Passwords don't have trailing spaces

2. **Admin account locked or deleted**
   - Restore from backup (Settings > Backups)
   - Or delete database and recreate (will reset to default admin account)

3. **Database corrupted**
   - Try restoring from backup
   - If no backup, recreate database (will reset to admin/admin123)

**Resolution**:
```bash
# If all else fails (losing all data):
1. Close application
2. Delete: %APPDATA%\Clinic Management System\database\clinic.db
3. Restart - app creates new database with default admin account
4. Restore from backup if available
```

## Getting Help & Diagnostics

**Generate diagnostic information**:
1. In app: Settings > System Info (take screenshot)
2. Check logs: `%APPDATA%\Clinic Management System\temp\logs\clinic-YYYY-MM-DD.log`
3. Collect error reports from failed operations

**Common log paths**:
- Database: `%APPDATA%\Clinic Management System\database\`
- Logs: `%APPDATA%\Clinic Management System\temp\logs\`
- Imports: `%APPDATA%\Clinic Management System\temp\`
- Uploads: `%APPDATA%\Clinic Management System\uploads\`

**Report format**:
Include in any bug report:
- Operating System (Windows 10/11, version)
- Application version (App menu > About)
- Steps to reproduce
- Screenshots of error
- Relevant log excerpts (System Info > Copy)
