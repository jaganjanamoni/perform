const db = require('../config/database');

// Search patients
exports.searchPatients = (req, res) => {
  try {
    const { query, type } = req.query;

    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    let sql;
    let params;

    switch (type) {
      case 'name':
        sql = `
          SELECT * FROM patients 
          WHERE full_name LIKE ? 
          ORDER BY created_at DESC
        `;
        params = [`%${query}%`];
        break;

      case 'phone':
        sql = `
          SELECT * FROM patients 
          WHERE phone_number LIKE ? 
          ORDER BY created_at DESC
        `;
        params = [`%${query}%`];
        break;

      case 'disease':
        sql = `
          SELECT DISTINCT p.* 
          FROM patients p
          JOIN visits v ON p.id = v.patient_id
          WHERE v.diagnosis LIKE ? OR v.symptoms LIKE ?
          ORDER BY p.created_at DESC
        `;
        params = [`%${query}%`, `%${query}%`];
        break;

      case 'date':
        sql = `
          SELECT * FROM patients 
          WHERE DATE(created_at) = ?
          ORDER BY created_at DESC
        `;
        params = [query];
        break;

      default:
        // Search across all fields
        sql = `
          SELECT * FROM patients 
          WHERE full_name LIKE ? 
             OR phone_number LIKE ? 
             OR address LIKE ?
          ORDER BY created_at DESC
        `;
        params = [`%${query}%`, `%${query}%`, `%${query}%`];
    }

    const patients = db.prepare(sql).all(...params);

    res.json({ success: true, patients, count: patients.length });
  } catch (error) {
    console.error('Search patients error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
};

// Search visits by diagnosis
exports.searchByDiagnosis = (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const visits = db.prepare(`
      SELECT v.*, p.full_name, p.phone_number
      FROM visits v
      JOIN patients p ON v.patient_id = p.id
      WHERE v.diagnosis LIKE ? OR v.symptoms LIKE ?
      ORDER BY v.visit_date DESC
    `).all(`%${query}%`, `%${query}%`);

    res.json({ success: true, visits, count: visits.length });
  } catch (error) {
    console.error('Search by diagnosis error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
};
