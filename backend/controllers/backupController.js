const Database = require('better-sqlite3');
const db = require('../config/database');
const { getBackupsDir, ensureDir } = require('../config/paths');
const path = require('path');
const fs = require('fs');

exports.createBackup = (req, res) => {
  try {
    const backupsDir = getBackupsDir();
    ensureDir(backupsDir);

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFileName = `clinic-backup-${timestamp}.db`;
    const backupPath = path.join(backupsDir, backupFileName);

    const dest = new Database(backupPath);
    try {
      db.backup(dest);
    } finally {
      dest.close();
    }

    res.json({
      success: true,
      message: 'Backup created successfully',
      backupPath,
      backupFileName,
    });
  } catch (error) {
    console.error('Create backup error:', error);
    res.status(500).json({ error: 'Failed to create backup' });
  }
};

exports.getBackups = (req, res) => {
  try {
    const backupsDir = getBackupsDir();

    if (!fs.existsSync(backupsDir)) {
      return res.json({ success: true, backups: [] });
    }

    const files = fs
      .readdirSync(backupsDir)
      .filter((file) => file.endsWith('.db'))
      .map((file) => {
        const filePath = path.join(backupsDir, file);
        const stats = fs.statSync(filePath);
        return {
          fileName: file,
          filePath,
          size: stats.size,
          createdAt: stats.birthtime,
          modifiedAt: stats.mtime,
        };
      })
      .sort((a, b) => b.createdAt - a.createdAt);

    res.json({ success: true, backups: files });
  } catch (error) {
    console.error('Get backups error:', error);
    res.status(500).json({ error: 'Failed to fetch backups' });
  }
};

exports.restoreBackup = (req, res) => {
  try {
    const { backupFileName } = req.body;

    if (!backupFileName) {
      return res.status(400).json({ error: 'Backup file name is required' });
    }

    const backupPath = path.join(getBackupsDir(), backupFileName);

    if (!fs.existsSync(backupPath)) {
      return res.status(404).json({ error: 'Backup file not found' });
    }

    const source = new Database(backupPath, { readonly: true });
    try {
      source.backup(db);
    } finally {
      source.close();
    }

    res.json({ success: true, message: 'Backup restored successfully' });
  } catch (error) {
    console.error('Restore backup error:', error);
    res.status(500).json({ error: 'Failed to restore backup' });
  }
};

exports.deleteBackup = (req, res) => {
  try {
    const { backupFileName } = req.params;
    const backupPath = path.join(getBackupsDir(), backupFileName);

    if (!fs.existsSync(backupPath)) {
      return res.status(404).json({ error: 'Backup file not found' });
    }

    fs.unlinkSync(backupPath);

    res.json({ success: true, message: 'Backup deleted successfully' });
  } catch (error) {
    console.error('Delete backup error:', error);
    res.status(500).json({ error: 'Failed to delete backup' });
  }
};

exports.exportDatabase = (req, res) => {
  try {
    const backupsDir = getBackupsDir();
    ensureDir(backupsDir);

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const exportFileName = `clinic-export-${timestamp}.db`;
    const exportPath = path.join(backupsDir, exportFileName);

    const dest = new Database(exportPath);
    try {
      db.backup(dest);
    } finally {
      dest.close();
    }

    res.json({
      success: true,
      message: 'Database exported successfully',
      exportPath,
      exportFileName,
    });
  } catch (error) {
    console.error('Export database error:', error);
    res.status(500).json({ error: 'Failed to export database' });
  }
};
