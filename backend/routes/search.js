const express = require('express');
const router = express.Router();
const searchController = require('../controllers/searchController');

router.get('/patients', searchController.searchPatients);
router.get('/diagnosis', searchController.searchByDiagnosis);

module.exports = router;
