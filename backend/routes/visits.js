const express = require('express');
const router = express.Router();
const visitController = require('../controllers/visitController');

router.get('/patient/:patientId', visitController.getPatientVisits);
router.get('/today', visitController.getTodayVisits);
router.get('/:id', visitController.getVisitById);
router.post('/', visitController.createVisit);
router.put('/:id', visitController.updateVisit);
router.delete('/:id', visitController.deleteVisit);

module.exports = router;
