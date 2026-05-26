const db = require('../config/database');

// Get all visits for a patient
exports.getPatientVisits = (req, res) => {
  try {
    const { patientId } = req.params;
    const visits = db.prepare(`
      SELECT * FROM visits 
      WHERE patient_id = ? 
      ORDER BY visit_date DESC
    `).all(patientId);

    res.json({ success: true, visits });
  } catch (error) {
    console.error('Get visits error:', error);
    res.status(500).json({ error: 'Failed to fetch visits' });
  }
};

// Get visit by ID
exports.getVisitById = (req, res) => {
  try {
    const { id } = req.params;
    const visit = db.prepare('SELECT * FROM visits WHERE id = ?').get(id);

    if (!visit) {
      return res.status(404).json({ error: 'Visit not found' });
    }

    res.json({ success: true, visit });
  } catch (error) {
    console.error('Get visit error:', error);
    res.status(500).json({ error: 'Failed to fetch visit' });
  }
};

// Create new visit
exports.createVisit = (req, res) => {
  try {
    const { patient_id, symptoms, diagnosis, prescription, notes, visit_date } = req.body;

    if (!patient_id) {
      return res.status(400).json({ error: 'Patient ID is required' });
    }

    const result = db.prepare(`
      INSERT INTO visits (patient_id, symptoms, diagnosis, prescription, notes, visit_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(patient_id, symptoms, diagnosis, prescription, notes, visit_date || new Date().toISOString());

    const newVisit = db.prepare('SELECT * FROM visits WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({ success: true, visit: newVisit, message: 'Visit created successfully' });
  } catch (error) {
    console.error('Create visit error:', error);
    res.status(500).json({ error: 'Failed to create visit' });
  }
};

// Update visit
exports.updateVisit = (req, res) => {
  try {
    const { id } = req.params;
    const { symptoms, diagnosis, prescription, notes, visit_date } = req.body;

    const result = db.prepare(`
      UPDATE visits 
      SET symptoms = ?, diagnosis = ?, prescription = ?, notes = ?, visit_date = ?
      WHERE id = ?
    `).run(symptoms, diagnosis, prescription, notes, visit_date, id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Visit not found' });
    }

    const updatedVisit = db.prepare('SELECT * FROM visits WHERE id = ?').get(id);

    res.json({ success: true, visit: updatedVisit, message: 'Visit updated successfully' });
  } catch (error) {
    console.error('Update visit error:', error);
    res.status(500).json({ error: 'Failed to update visit' });
  }
};

// Delete visit
exports.deleteVisit = (req, res) => {
  try {
    const { id } = req.params;

    const result = db.prepare('DELETE FROM visits WHERE id = ?').run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Visit not found' });
    }

    res.json({ success: true, message: 'Visit deleted successfully' });
  } catch (error) {
    console.error('Delete visit error:', error);
    res.status(500).json({ error: 'Failed to delete visit' });
  }
};

// Get today's visits
exports.getTodayVisits = (req, res) => {
  try {
    const visits = db.prepare(`
      SELECT v.*, p.full_name, p.phone_number
      FROM visits v
      JOIN patients p ON v.patient_id = p.id
      WHERE DATE(v.visit_date) = DATE('now')
      ORDER BY v.visit_date DESC
    `).all();

    res.json({ success: true, visits });
  } catch (error) {
    console.error('Get today visits error:', error);
    res.status(500).json({ error: 'Failed to fetch today visits' });
  }
};
