const db = require('../config/database');

// Get all patients
exports.getAllPatients = (req, res) => {
  try {
    const patients = db.prepare(`
      SELECT id, full_name, age, gender, phone_number, address, blood_group, weight, bp, amount, medicine_note,
             medical_history, created_at, updated_at
      FROM patients 
      ORDER BY created_at DESC
    `).all();

    res.json({ success: true, patients });
  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({ error: 'Failed to fetch patients' });
  }
};

// Get patient by ID
exports.getPatientById = (req, res) => {
  try {
    const { id } = req.params;
    const patient = db.prepare(`
      SELECT id, full_name, age, gender, phone_number, address, blood_group, weight, bp, amount, medicine_note,
             medical_history, created_at, updated_at
      FROM patients 
      WHERE id = ?
    `).get(id);

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    res.json({ success: true, patient });
  } catch (error) {
    console.error('Get patient error:', error);
    res.status(500).json({ error: 'Failed to fetch patient' });
  }
};

// Create new patient
exports.createPatient = (req, res) => {
  try {
    const { full_name, age, gender, phone_number, address, blood_group, weight, bp, amount, medicine_note, medical_history } = req.body;

    // Allow partial records - no required fields validation
    const result = db.prepare(`
      INSERT INTO patients (full_name, age, gender, phone_number, address, blood_group, weight, bp, amount, medicine_note, medical_history)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      full_name || null,
      age || null,
      gender || null,
      phone_number || null,
      address || null,
      blood_group || null,
      weight || null,
      bp || null,
      amount || null,
      medicine_note || null,
      medical_history || null
    );

    const newPatient = db.prepare('SELECT * FROM patients WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({ success: true, patient: newPatient, message: 'Patient created successfully' });
  } catch (error) {
    console.error('Create patient error:', error);
    res.status(500).json({ error: 'Failed to create patient' });
  }
};

// Update patient
exports.updatePatient = (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, age, gender, phone_number, address, blood_group, weight, bp, amount, medicine_note, medical_history } = req.body;

    // Allow partial updates
    const result = db.prepare(`
      UPDATE patients 
      SET full_name = ?, age = ?, gender = ?, phone_number = ?, 
          address = ?, blood_group = ?, weight = ?, bp = ?, amount = ?, medicine_note = ?, medical_history = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      full_name || null,
      age || null,
      gender || null,
      phone_number || null,
      address || null,
      blood_group || null,
      weight || null,
      bp || null,
      amount || null,
      medicine_note || null,
      medical_history || null,
      id
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const updatedPatient = db.prepare('SELECT * FROM patients WHERE id = ?').get(id);

    res.json({ success: true, patient: updatedPatient, message: 'Patient updated successfully' });
  } catch (error) {
    console.error('Update patient error:', error);
    res.status(500).json({ error: 'Failed to update patient' });
  }
};

// Delete patient
exports.deletePatient = (req, res) => {
  try {
    const { id } = req.params;

    const result = db.prepare('DELETE FROM patients WHERE id = ?').run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    res.json({ success: true, message: 'Patient deleted successfully' });
  } catch (error) {
    console.error('Delete patient error:', error);
    res.status(500).json({ error: 'Failed to delete patient' });
  }
};

// Get patient statistics
exports.getPatientStats = (req, res) => {
  try {
    const totalPatients = db.prepare('SELECT COUNT(*) as count FROM patients').get().count;
    const todayPatients = db.prepare(`
      SELECT COUNT(*) as count FROM patients 
      WHERE DATE(created_at) = DATE('now')
    `).get().count;

    res.json({ success: true, stats: { totalPatients, todayPatients } });
  } catch (error) {
    console.error('Get patient stats error:', error);
    res.status(500).json({ error: 'Failed to fetch patient statistics' });
  }
};
