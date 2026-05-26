const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Diagnostic endpoints (protected by auth)

router.get('/database-status', (req, res) => {
  try {
    // Test database connection
    const result = db.prepare('SELECT COUNT(*) as count FROM patients').get();
    res.json({
      success: true,
      database: {
        patients: result.count,
      },
      status: 'Connected',
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'Database connection failed',
      message: err.message,
    });
  }
});

router.get('/system-info', (req, res) => {
  try {
    const fs = require('fs');
    const os = require('os');
    const path = require('path');
    const { getDatabaseDir, getUploadsDir, getBackupsDir, getTempDir } = require('../config/paths');

    const dirs = {
      database: getDatabaseDir(),
      uploads: getUploadsDir(),
      backups: getBackupsDir(),
      temp: getTempDir(),
    };

    const dirStatus = {};
    for (const [name, dir] of Object.entries(dirs)) {
      dirStatus[name] = {
        path: dir,
        exists: fs.existsSync(dir),
      };
    }

    res.json({
      success: true,
      system: {
        platform: os.platform(),
        arch: os.arch(),
        nodeVersion: process.version,
        env: process.env.NODE_ENV || 'development',
      },
      directories: dirStatus,
      paths: {
        ELECTRON_USER_DATA: process.env.ELECTRON_USER_DATA || 'not set',
      },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'Failed to get system info',
      message: err.message,
    });
  }
});

module.exports = router;
