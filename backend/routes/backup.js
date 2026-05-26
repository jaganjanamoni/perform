const express = require('express');
const router = express.Router();
const backupController = require('../controllers/backupController');

router.post('/create', backupController.createBackup);
router.get('/', backupController.getBackups);
router.post('/restore', backupController.restoreBackup);
router.delete('/:backupFileName', backupController.deleteBackup);
router.post('/export', backupController.exportDatabase);

module.exports = router;
