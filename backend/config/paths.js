const path = require('path');
const fs = require('fs');

/** Get the directory containing clinic.db */
function getDatabaseDir() {
  if (process.env.ELECTRON_USER_DATA) {
    // ELECTRON_USER_DATA is already the database directory
    return process.env.ELECTRON_USER_DATA;
  }
  return path.join(__dirname, '../../database');
}

function getDbPath() {
  return path.join(getDatabaseDir(), 'clinic.db');
}

function getUploadsDir() {
  if (process.env.ELECTRON_USER_DATA) {
    // Get parent directory of database dir, then uploads
    const userDataParent = path.dirname(process.env.ELECTRON_USER_DATA);
    return path.join(userDataParent, 'uploads');
  }
  return path.join(__dirname, '../../uploads');
}

function getBackupsDir() {
  if (process.env.ELECTRON_USER_DATA) {
    // Get parent directory of database dir, then backups
    const userDataParent = path.dirname(process.env.ELECTRON_USER_DATA);
    return path.join(userDataParent, 'backups');
  }
  return path.join(__dirname, '../../backups');
}

function getTempDir() {
  if (process.env.ELECTRON_USER_DATA) {
    // Get parent directory of database dir, then temp
    const userDataParent = path.dirname(process.env.ELECTRON_USER_DATA);
    return path.join(userDataParent, 'temp');
  }
  return path.join(__dirname, '../../temp');
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

module.exports = {
  getDatabaseDir,
  getDbPath,
  getUploadsDir,
  getBackupsDir,
  getTempDir,
  ensureDir,
};
