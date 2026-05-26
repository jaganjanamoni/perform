const db = require('../config/database');
const path = require('path');
const fs = require('fs');

// Get all reports for a patient
exports.getPatientReports = (req, res) => {
  try {
    const { patientId } = req.params;
    const reports = db.prepare(`
      SELECT * FROM reports 
      WHERE patient_id = ? 
      ORDER BY uploaded_at DESC
    `).all(patientId);

    res.json({ success: true, reports });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
};

// Get report by ID
exports.getReportById = (req, res) => {
  try {
    const { id } = req.params;
    const report = db.prepare('SELECT * FROM reports WHERE id = ?').get(id);

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.json({ success: true, report });
  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({ error: 'Failed to fetch report' });
  }
};

// Upload report
exports.uploadReport = (req, res) => {
  try {
    const { patientId } = req.params;
    
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { filename, path: filePath, size, mimetype } = req.file;

    const result = db.prepare(`
      INSERT INTO reports (patient_id, file_name, file_path, file_type, file_size)
      VALUES (?, ?, ?, ?, ?)
    `).run(patientId, filename, filePath, mimetype, size);

    const newReport = db.prepare('SELECT * FROM reports WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({ success: true, report: newReport, message: 'Report uploaded successfully' });
  } catch (error) {
    console.error('Upload report error:', error);
    res.status(500).json({ error: 'Failed to upload report' });
  }
};

// Delete report
exports.deleteReport = (req, res) => {
  try {
    const { id } = req.params;

    // Get report info to delete file
    const report = db.prepare('SELECT * FROM reports WHERE id = ?').get(id);

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Delete file from filesystem
    if (fs.existsSync(report.file_path)) {
      fs.unlinkSync(report.file_path);
    }

    // Delete from database
    db.prepare('DELETE FROM reports WHERE id = ?').run(id);

    res.json({ success: true, message: 'Report deleted successfully' });
  } catch (error) {
    console.error('Delete report error:', error);
    res.status(500).json({ error: 'Failed to delete report' });
  }
};
