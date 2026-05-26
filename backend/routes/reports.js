const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const reportController = require('../controllers/reportController');
const { getUploadsDir, ensureDir } = require('../config/paths');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadsDir = getUploadsDir();
    const patientId = req.params.patientId;
    const patientUploadDir = path.join(uploadsDir, patientId, 'reports');

    ensureDir(patientUploadDir);
    cb(null, patientUploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only images (JPEG, JPG, PNG) and PDF files are allowed'));
  },
});

router.get('/patient/:patientId', reportController.getPatientReports);
router.get('/:id', reportController.getReportById);
router.post('/patient/:patientId', upload.single('file'), reportController.uploadReport);
router.delete('/:id', reportController.deleteReport);

module.exports = router;
