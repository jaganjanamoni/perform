const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { getUploadsDir, ensureDir } = require('./config/paths');
const { authenticateToken } = require('./middleware/auth');

const authRoutes = require('./routes/auth');
const patientRoutes = require('./routes/patients');
const visitRoutes = require('./routes/visits');
const reportRoutes = require('./routes/reports');
const searchRoutes = require('./routes/search');
const backupRoutes = require('./routes/backup');
const importRoutes = require('./routes/import');
const dashboardRoutes = require('./routes/dashboard');
const diagnosticsRoutes = require('./routes/diagnostics');

let startDailyBackupScheduler = () => {};
if (process.env.NODE_ENV !== 'test') {
  ({ startDailyBackupScheduler } = require('./services/backupScheduler'));
}

const app = express();
const PORT = process.env.PORT || 5100;

// Middleware setup
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:5100', 'http://localhost:5100'],
  credentials: true,
}));

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});

const uploadsDir = getUploadsDir();
ensureDir(uploadsDir);
app.use('/uploads', express.static(uploadsDir, {
  maxAge: '1d',
  etag: false
}));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Clinic Management System API is running' });
});

app.use('/api/auth', authRoutes);

app.use('/api/patients', authenticateToken, patientRoutes);
app.use('/api/visits', authenticateToken, visitRoutes);
app.use('/api/reports', authenticateToken, reportRoutes);
app.use('/api/search', authenticateToken, searchRoutes);
app.use('/api/backup', authenticateToken, backupRoutes);
app.use('/api/import', authenticateToken, importRoutes);
app.use('/api/dashboard', authenticateToken, dashboardRoutes);
app.use('/api/diagnostics', authenticateToken, diagnosticsRoutes);

function getFrontendDist() {
  if (process.env.FRONTEND_DIST && fs.existsSync(process.env.FRONTEND_DIST)) {
    console.log('[Server] Using FRONTEND_DIST:', process.env.FRONTEND_DIST);
    return process.env.FRONTEND_DIST;
  }
  const localDist = path.join(__dirname, '../frontend/dist');
  if (fs.existsSync(localDist)) {
    console.log('[Server] Using local frontend dist:', localDist);
    return localDist;
  }
  console.log('[Server] No frontend dist found');
  return null;
}

const frontendDist = getFrontendDist();
if (frontendDist) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res) => {
    if (req.originalUrl.startsWith('/api/')) {
      return res.status(404).json({ error: 'API route not found' });
    }
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!', 
    message: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message 
  });
});

module.exports = app;

if (process.env.NODE_ENV !== 'test') {
  const server = app.listen(PORT, '127.0.0.1', () => {
    console.log(`[Server] Starting Clinic Management System`);
    console.log(`[Server] Running on http://127.0.0.1:${PORT}`);
    console.log(`[Server] API Health: http://127.0.0.1:${PORT}/api/health`);
    console.log(`[Server] Environment: ${process.env.NODE_ENV || 'development'}`);
    startDailyBackupScheduler();
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`[Server Error] Port ${PORT} is already in use. Try a different port with PORT=xxxx.`);
    } else {
      console.error('[Server Error]', error);
    }
    process.exit(1);
  });

  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('[Server] SIGTERM received, shutting down gracefully');
    server.close(() => {
      console.log('[Server] Server closed');
      process.exit(0);
    });
  });

  process.on('SIGINT', () => {
    console.log('[Server] SIGINT received, shutting down gracefully');
    server.close(() => {
      console.log('[Server] Server closed');
      process.exit(0);
    });
  });
}
