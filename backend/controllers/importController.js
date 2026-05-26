const fs = require('fs');
const path = require('path');
const importService = require('../services/importService');
const { getTempDir } = require('../config/paths');

exports.importPatientsFile = (req, res) => {
  let tempPath = null;

  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    tempPath = req.file.path;
    const originalName = req.file.originalname || path.basename(tempPath);

    console.log(`[Import] Starting import of file: ${originalName}`);

    const result = importService.importPatientsFromFile(tempPath, originalName);

    if (tempPath && fs.existsSync(tempPath)) {
      try {
        fs.unlinkSync(tempPath);
      } catch (e) {
        console.error('[Import] Failed to delete temp file:', e.message);
      }
    }

    // Always return 200 with detailed status - let frontend handle failures
    return res.json({
      success: result.success,
      message: result.message,
      imported: result.imported,
      skipped: result.skipped,
      failed: result.failed,
      totalRows: result.totalRows,
      duplicates: result.duplicates?.length || 0,
      importLogId: result.importLogId,
      errorReportFile: result.errorReportFile,
      failures: result.failures,
      duplicateDetails: result.duplicates,
      error: result.error || null,
    });
  } catch (error) {
    console.error('[Import] Unexpected import error:', error);
    if (tempPath && fs.existsSync(tempPath)) {
      try {
        fs.unlinkSync(tempPath);
      } catch (e) {
        /* ignore */
      }
    }
    return res.status(500).json({
      success: false,
      error: 'Failed to import patients',
      message: error.message,
    });
  }
};

exports.getCSVTemplate = (req, res) => {
  try {
    const template = [
      {
        full_name: 'John Doe',
        age: 35,
        gender: 'Male',
        phone_number: '9876543210',
        address: '123 Main St',
        blood_group: 'A+',
        weight: '72',
        bp: '120/80',
        amount: 250,
        medicine_note: 'Metformin 500mg once daily',
        medical_history: 'Diabetes',
      },
    ];
    res.json({ success: true, template });
  } catch (error) {
    console.error('Get CSV template error:', error);
    res.status(500).json({ error: 'Failed to get CSV template' });
  }
};

exports.getImportHistory = (req, res) => {
  try {
    const logs = importService.getImportHistory(50);
    res.json({ success: true, logs });
  } catch (error) {
    console.error('Import history error:', error);
    res.status(500).json({ error: 'Failed to fetch import history' });
  }
};

exports.downloadErrorReport = (req, res) => {
  try {
    const { id } = req.params;
    const log = importService.getImportLogById(id);

    if (!log || !log.error_report_path || !fs.existsSync(log.error_report_path)) {
      return res.status(404).json({ error: 'Error report not found' });
    }

    const fileName = path.basename(log.error_report_path);
    res.download(log.error_report_path, fileName);
  } catch (error) {
    console.error('Download error report:', error);
    res.status(500).json({ error: 'Failed to download error report' });
  }
};

exports.downloadErrorReportByFile = (req, res) => {
  try {
    const { fileName } = req.params;
    const safeName = path.basename(fileName);
    const reportPath = path.join(getTempDir(), 'import-reports', safeName);

    if (!fs.existsSync(reportPath)) {
      return res.status(404).json({ error: 'Error report not found' });
    }

    res.download(reportPath, safeName);
  } catch (error) {
    console.error('Download error report file:', error);
    res.status(500).json({ error: 'Failed to download error report' });
  }
};
