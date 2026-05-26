# Production Build & Deployment Guide

## Prerequisites
- Node.js 18-22 (LTS recommended)
- npm v9+
- Windows 10+ for building Windows .exe

## Quick Build Commands

```bash
# Install all dependencies
npm run install:all

# Build portable executable (recommended for distribution)
npm run build:portable

# Build NSIS installer (with setup wizard)
npm run build:installer

# Build both portable and installer
npm run build
```

## Build Output
- **Portable**: `dist/Clinic Management System-[version]-Portable.exe` - Single executable, no installation needed
- **Installer**: `dist/Clinic Management System-[version]-x64.exe` - NSIS installer with setup wizard

## Important: Pre-Build Checklist

1. **Clean build**: Delete `dist/`, `frontend/dist`, and `node_modules` for fresh build
2. **Dependencies**: Run `npm run install:all` to ensure all packages are correct
3. **Environment**: Verify backend configuration in `backend/server.js`
4. **Frontend**: Frontend must be built before packaging (`npm run frontend:build`)

## Production Deployment

### Installation
1. User downloads the .exe file
2. On first run, the app creates:
   - `%APPDATA%\Clinic Management System\` directory
   - Database at `%APPDATA%\Clinic Management System\database\clinic.db`
   - Supporting folders: `uploads/`, `backups/`, `temp/`

### Directory Structure (After Installation)
```
%APPDATA%\Clinic Management System\
├── database/
│   └── clinic.db
├── uploads/          (patient files)
├── backups/          (daily auto-backups)
├── temp/             (import files, temp data)
└── logs/             (diagnostic logs)
```

### Default Credentials
- Username: `admin`
- Password: `admin123`
- **CHANGE ON FIRST LOGIN** (Settings > Change Password)

## Troubleshooting

### "Failed to fetch" errors
- Check if backend is running (it should start automatically)
- Verify port 5000 is not blocked by firewall
- Check logs at `%APPDATA%\Clinic Management System\temp\logs\`

### Blank/white screen
- Wait 20 seconds for backend startup (progress indicator should show)
- Check system logs for "Backend failed" message
- Verify all files extracted correctly

### Database errors
- Ensure `%APPDATA%\Clinic Management System\database\` has write permissions
- Try deleting `clinic.db` (app will recreate on restart)
- Check available disk space

### Import failures
- Excel/CSV file must have columns: name, phone, age (at minimum)
- File size limit: 50MB
- Check error report in Settings > Import History

## Performance Tips

1. **Large Dataset**: For 10,000+ patients, import in batches
2. **Backups**: Automatic daily backups keep your data safe
3. **Network**: App is fully offline - no internet required

## Security

- Data never leaves the user's computer
- Passwords hashed with bcrypt (industry standard)
- JWT tokens expire after session
- All communications are local (127.0.0.1)

## Updating the App

Users can:
1. Backup current database (Settings > Backups > Create Backup)
2. Uninstall old version
3. Install new version
4. Database persists automatically

## Building for Distribution

```bash
# Clean build
rm -rf dist/ frontend/dist

# Production build
npm run build:installer

# Output files in dist/:
# - Clinic Management System-1.0.0-x64.exe (Installer)
# - Clinic Management System-1.0.0-Portable.exe (Portable)

# Sign the executable (Optional, for trusted distribution)
# Use Windows Signing tool with your certificate
```

## Configuration for Custom Deployment

Edit `package.json` build section to customize:
- `productName`: Application name
- `appId`: Unique identifier
- `nsis`: Installer behavior (one-click install, custom paths, etc.)
- `win.target`: Build targets (nsis, portable)

## Monitoring Installations

Users can check system status in Settings > System Info:
- Database location and size
- Available disk space
- Backup history
- System diagnostics

## Common Port Issues

If port 5000 is taken:
```bash
# Kill process using port 5000
netstat -ano | findstr :5000
taskkill /PID [PID] /F

# Or app automatically tries ports 5000-5003
```
