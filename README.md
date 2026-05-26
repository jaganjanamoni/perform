# Clinic Management System

A complete production-ready **OFFLINE-FIRST** Clinic Management System desktop application built with Electron, React, Node.js, Express.js, SQLite, and Tailwind CSS.

## Features

- **Patient Management**: Add, edit, delete, and search patients with complete medical history
- **Visit Tracking**: Record patient visits with symptoms, diagnosis, and prescriptions
- **Report Management**: Upload and manage patient reports (PDF, JPG, PNG, etc.)
- **Dashboard**: View statistics, recent activity, and system health
- **Bulk Import**: Import patient data from CSV/Excel files with validation and error reporting
- **Backup & Restore**: Automatic daily backups with manual restore capability
- **Offline-First**: Works completely offline with no cloud storage or internet required
- **Secure**: Password hashing with bcrypt, JWT authentication, SQL injection prevention
- **Lightweight**: Fast startup, minimal resource usage, works on modest hardware

## Technology Stack

- **Frontend**: React 18+, React Router v6, Tailwind CSS, React Hook Form, Lucide Icons
- **Backend**: Express.js, better-sqlite3, bcrypt, multer, xlsx
- **Desktop**: Electron 41+
- **Database**: SQLite3 with proper transactions and migration support
- **Build Tool**: electron-builder for Windows .exe packaging

## Documentation

- **[PRODUCTION_BUILD.md](./PRODUCTION_BUILD.md)** - How to build production-ready .exe files
- **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** - Common issues and solutions
- **[TESTING_CHECKLIST.md](./TESTING_CHECKLIST.md)** - Pre-release quality assurance
- **[BUILD_GUIDE.md](./BUILD_GUIDE.md)** - Development setup guide

## Prerequisites

- Node.js 18-22 (LTS recommended)
- npm v9 or higher
- Windows 10+ (for building and running)
- 4GB RAM minimum (8GB+ recommended)
- 500MB free disk space

## Installation

### 1. Clone or Download the Project

```bash
cd clinic-management-system
```

### 2. Install Root Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
cd ..
```

### 4. Install Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

## Development

### Option 1: Run All Services Separately

**Terminal 1 - Start Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Start Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 3 - Start Electron:**
```bash
npm start
```

### Option 2: Run with Concurrent (Recommended)

```bash
npm run dev
```

This will start the backend, frontend, and Electron simultaneously.

### Web App Mode

To run the project as a browser-based web app without Electron:

```bash
npm run web
```

Then open `http://localhost:3000` in your browser.

### Production Web App

Build the frontend and serve it from the backend:

```bash
npm run frontend:build
npm run serve
```

The backend will serve the frontend from `frontend/dist`, and API requests will be handled from the same origin.

## Default Credentials

- **Username**: `admin`
- **Password**: `admin123`

⚠️ **Important**: Change the default password after first login!

## Project Structure

```
clinic-management-system/
├── electron/              # Electron main process
│   ├── main.js           # Main entry point
│   └── preload.js        # Preload script for IPC
├── backend/              # Express.js backend
│   ├── config/          # Database configuration
│   ├── controllers/     # Route controllers
│   ├── routes/          # API routes
│   ├── middleware/      # Custom middleware
│   ├── services/        # Business logic
│   └── server.js        # Server entry point
├── frontend/            # React frontend
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── context/     # React context
│   │   ├── hooks/       # Custom hooks
│   │   └── utils/       # Utility functions
│   ├── public/          # Static assets
│   └── index.html       # HTML template
├── database/            # SQLite database (auto-created)
├── uploads/             # Uploaded files (auto-created)
├── backups/             # Database backups (auto-created)
└── package.json         # Root package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/change-password` - Change password

### Patients
- `GET /api/patients` - Get all patients
- `GET /api/patients/:id` - Get patient by ID
- `POST /api/patients` - Create new patient
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient
- `GET /api/patients/stats` - Get patient statistics

### Visits
- `GET /api/visits/patient/:patientId` - Get patient visits
- `GET /api/visits/today` - Get today's visits
- `GET /api/visits/:id` - Get visit by ID
- `POST /api/visits` - Create new visit
- `PUT /api/visits/:id` - Update visit
- `DELETE /api/visits/:id` - Delete visit

### Reports
- `GET /api/reports/patient/:patientId` - Get patient reports
- `GET /api/reports/:id` - Get report by ID
- `POST /api/reports/patient/:patientId` - Upload report
- `DELETE /api/reports/:id` - Delete report

### Search
- `GET /api/search/patients?query=&type=` - Search patients
- `GET /api/search/diagnosis?query=` - Search by diagnosis

### Backup
- `POST /api/backup/create` - Create backup
- `GET /api/backup` - Get all backups
- `POST /api/backup/restore` - Restore backup
- `DELETE /api/backup/:backupFileName` - Delete backup
- `POST /api/backup/export` - Export database

### Import
- `POST /api/import/patients` - Import patients from CSV
- `GET /api/import/template` - Get CSV template

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## Building for Production

### Build Frontend

```bash
cd frontend
npm run build
cd ..
```

### Build Desktop Application

```bash
npm run build
```

This will create an executable in the `dist/` directory.

### Platform-Specific Builds

**Windows:**
```bash
npm run build -- --win
```

**Linux:**
```bash
npm run build -- --linux
```

**macOS:**
```bash
npm run build -- --mac
```

## Data Storage

All data is stored locally on the user's computer:

- **Database**: `App Data/database/clinic.db`
- **Uploads**: `App Data/uploads/`
- **Backups**: `App Data/backups/`

### Windows Data Location
```
C:\Users\<username>\AppData\Roaming\clinic-management-system\
```

### macOS Data Location
```
~/Library/Application Support/clinic-management-system/
```

### Linux Data Location
```
~/.config/clinic-management-system/
```

## Security Features

- **Password Hashing**: All passwords are hashed using bcrypt
- **Secure IPC**: Electron contextIsolation enabled, nodeIntegration disabled
- **SQL Injection Prevention**: Parameterized queries with better-sqlite3
- **Input Validation**: Form validation on both frontend and backend
- **File Upload Security**: File type validation and size limits

## Backup & Restore

### Creating a Backup
1. Navigate to Settings
2. Click "Create Backup"
3. Backup will be saved with timestamp

### Restoring a Backup
1. Navigate to Settings
2. Find the backup in the list
3. Click "Restore"
4. Confirm the restore action
5. Application will reload with restored data

## CSV Import

### Importing Patients
1. Download the CSV template from Settings
2. Fill in patient data
3. Upload the CSV file
4. Review import results

### CSV Format
```csv
full_name,age,gender,phone_number,address,blood_group,medical_history
John Doe,35,Male,1234567890,123 Main St,A+,Diabetes
```

## Troubleshooting

### Backend Won't Start
- Check if port 5000 is already in use
- Verify all dependencies are installed
- Check backend logs for errors

### Frontend Won't Start
- Check if port 3000 is already in use
- Verify all dependencies are installed
- Check browser console for errors

### Electron Won't Start
- Verify Electron is installed
- Check that backend and frontend are running
- Check Electron logs for errors

### Database Issues
- Delete the database file and restart (data will be lost)
- Check file permissions
- Verify database directory exists

## License

MIT License

## Support

For issues and questions, please create an issue in the repository.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Future Enhancements

- [ ] Multi-user support with role-based access
- [ ] Appointment scheduling
- [ ] Invoice/billing module
- [ ] Prescription printing
- [ ] Advanced reporting and analytics
- [ ] Integration with medical devices
- [ ] Mobile app companion
