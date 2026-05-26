const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const db = require('../config/database');
const { dbPath } = require('../config/database');
const { getBackupsDir, ensureDir } = require('../config/paths');

const DAILY_MARKER = 'last-daily-backup.txt';

function getMarkerPath() {
  return path.join(getBackupsDir(), DAILY_MARKER);
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function runDailyBackupIfNeeded() {
  try {
    const backupsDir = getBackupsDir();
    ensureDir(backupsDir);

    const markerPath = getMarkerPath();
    let lastRun = '';

    if (fs.existsSync(markerPath)) {
      lastRun = fs.readFileSync(markerPath, 'utf8').trim();
    }

    const today = todayKey();
    if (lastRun === today) {
      return;
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFileName = `clinic-daily-${timestamp}.db`;
    const backupPath = path.join(backupsDir, backupFileName);

    const dest = new Database(backupPath);
    try {
      db.backup(dest);
    } finally {
      dest.close();
    }

    fs.writeFileSync(markerPath, today, 'utf8');
    console.log(`Daily backup created: ${backupFileName}`);
  } catch (error) {
    console.error('Daily backup failed:', error);
  }
}

function startDailyBackupScheduler() {
  runDailyBackupIfNeeded();
  const dayMs = 24 * 60 * 60 * 1000;
  setInterval(runDailyBackupIfNeeded, dayMs);
}

module.exports = { startDailyBackupScheduler, runDailyBackupIfNeeded };
