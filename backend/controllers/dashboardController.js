const db = require('../config/database');

// Get dashboard statistics
exports.getDashboardStats = (req, res) => {
  try {
    // Total patients
    const totalPatients = db.prepare('SELECT COUNT(*) as count FROM patients').get().count;

    // Today's visits
    const todayVisits = db.prepare(`
      SELECT COUNT(*) as count FROM visits 
      WHERE DATE(visit_date) = DATE('now')
    `).get().count;

    // Total visits
    const totalVisits = db.prepare('SELECT COUNT(*) as count FROM visits').get().count;

    // Total reports
    const totalReports = db.prepare('SELECT COUNT(*) as count FROM reports').get().count;

    // Recent patients (last 5)
    const recentPatients = db.prepare(`
      SELECT id, full_name, phone_number, created_at
      FROM patients
      ORDER BY created_at DESC
      LIMIT 5
    `).all();

    // Today's visits with patient details
    const todayVisitsList = db.prepare(`
      SELECT v.*, p.full_name, p.phone_number
      FROM visits v
      JOIN patients p ON v.patient_id = p.id
      WHERE DATE(v.visit_date) = DATE('now')
      ORDER BY v.visit_date DESC
      LIMIT 5
    `).all();

    // Patients by blood group
    const patientsByBloodGroup = db.prepare(`
      SELECT blood_group, COUNT(*) as count
      FROM patients
      WHERE blood_group IS NOT NULL
      GROUP BY blood_group
    `).all();

    // Visits this month
    const visitsThisMonth = db.prepare(`
      SELECT COUNT(*) as count FROM visits 
      WHERE strftime('%Y-%m', visit_date) = strftime('%Y-%m', 'now')
    `).get().count;

    // New patients this month
    const newPatientsThisMonth = db.prepare(`
      SELECT COUNT(*) as count FROM patients 
      WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')
    `).get().count;

    res.json({
      success: true,
      stats: {
        totalPatients,
        todayVisits,
        totalVisits,
        totalReports,
        visitsThisMonth,
        newPatientsThisMonth,
        recentPatients,
        todayVisitsList,
        patientsByBloodGroup
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
};
