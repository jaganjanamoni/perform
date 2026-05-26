const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const importController = require('../controllers/importController');
const { getTempDir, ensureDir } = require('../config/paths');

const ALLOWED_EXTENSIONS = new Set(['.csv', '.xlsx', '.xls']);
const MAX_FILE_SIZE = 50 * 1024 * 1024; // Increased from 15MB to 50MB for large datasets

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const tempDir = getTempDir();
    ensureDir(tempDir);
    cb(null, tempDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, uniqueSuffix + path.extname(file.originalname).toLowerCase());
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALLOWED_EXTENSIONS.has(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV and Excel (.xlsx, .xls) files are allowed'));
    }
  },
});

router.post('/patients', (req, res, next) => {
  // Set longer timeout for import operations (5 minutes)
  req.setTimeout(5 * 60 * 1000);
  
  upload.single('file')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          error: `File too large. Maximum size is ${MAX_FILE_SIZE / 1024 / 1024}MB`,
        });
      }
      return res.status(400).json({
        success: false,
        error: err.message || 'File upload failed',
      });
    }
    next();
  });
}, importController.importPatientsFile);

router.get('/template', importController.getCSVTemplate);
router.get('/history', importController.getImportHistory);
router.get('/report/:id', importController.downloadErrorReport);
router.get('/report-file/:fileName', importController.downloadErrorReportByFile);

module.exports = router;
