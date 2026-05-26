const path = require('path');
const Database = require('better-sqlite3');
const { getDatabaseDir, getDbPath, ensureDir } = require('./paths');

const dbPath = process.env.DB_PATH || getDbPath();
const dbDirectory = path.dirname(dbPath);
ensureDir(dbDirectory);

const db = new Database(dbPath);
db.pragma('foreign_keys = ON');

function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT,
      age INTEGER,
      gender TEXT,
      phone_number TEXT,
      address TEXT,
      blood_group TEXT,
      weight TEXT,
      bp TEXT,
      amount REAL,
      medicine_note TEXT,
      medical_history TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const patientColumns = db.prepare('PRAGMA table_info(patients)').all().map((column) => column.name);
  if (!patientColumns.includes('weight')) {
    db.exec('ALTER TABLE patients ADD COLUMN weight TEXT');
  }
  if (!patientColumns.includes('bp')) {
    db.exec('ALTER TABLE patients ADD COLUMN bp TEXT');
  }
  if (!patientColumns.includes('amount')) {
    db.exec('ALTER TABLE patients ADD COLUMN amount REAL');
  }
  if (!patientColumns.includes('medicine_note')) {
    db.exec('ALTER TABLE patients ADD COLUMN medicine_note TEXT');
  }

  try {
    const patientInfo = db.prepare('PRAGMA table_info(patients)').all();
    const ageCol = patientInfo.find((c) => c.name === 'age');
    const hasNotNullAge = ageCol && ageCol.notnull === 1;

    if (hasNotNullAge) {
      console.log('Migrating patients table to allow NULL for age (preserving data)');

      db.exec('PRAGMA foreign_keys = OFF');
      db.exec('BEGIN TRANSACTION');
      db.exec(`
        CREATE TABLE IF NOT EXISTS patients_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          full_name TEXT,
          age INTEGER,
          gender TEXT,
          phone_number TEXT,
          address TEXT,
          blood_group TEXT,
          weight TEXT,
          bp TEXT,
          amount REAL,
          medicine_note TEXT,
          medical_history TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);
      db.exec(`
        INSERT INTO patients_new (id, full_name, age, gender, phone_number, address, blood_group, weight, bp, amount, medicine_note, medical_history, created_at, updated_at)
        SELECT id, full_name, age, gender, phone_number, address, blood_group, weight, bp, amount, medicine_note, medical_history, created_at, updated_at FROM patients
      `);
      db.exec('DROP TABLE patients');
      db.exec('ALTER TABLE patients_new RENAME TO patients');
      db.exec('COMMIT');
      db.exec('PRAGMA foreign_keys = ON');
      console.log('Patients table migration complete');
    }
  } catch (e) {
    console.error('Patients table migration failed:', e);
    try {
      db.exec('ROLLBACK');
    } catch (err) {
      /* ignore */
    }
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS visits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      symptoms TEXT,
      diagnosis TEXT,
      prescription TEXT,
      notes TEXT,
      visit_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      file_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_type TEXT NOT NULL,
      file_size INTEGER,
      uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      appointment_date TEXT NOT NULL,
      appointment_time TEXT,
      reason TEXT,
      status TEXT DEFAULT 'scheduled',
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS billing (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      visit_id INTEGER,
      description TEXT,
      amount REAL NOT NULL DEFAULT 0,
      paid_amount REAL DEFAULT 0,
      status TEXT DEFAULT 'pending',
      due_date TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
      FOREIGN KEY (visit_id) REFERENCES visits(id) ON DELETE SET NULL
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS import_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      file_name TEXT NOT NULL,
      total_rows INTEGER DEFAULT 0,
      imported_count INTEGER DEFAULT 0,
      skipped_count INTEGER DEFAULT 0,
      failed_count INTEGER DEFAULT 0,
      status TEXT DEFAULT 'completed',
      error_report_path TEXT,
      summary_json TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_patients_name ON patients(full_name);
    CREATE INDEX IF NOT EXISTS idx_patients_phone ON patients(phone_number);
    CREATE INDEX IF NOT EXISTS idx_visits_patient ON visits(patient_id);
    CREATE INDEX IF NOT EXISTS idx_visits_date ON visits(visit_date);
    CREATE INDEX IF NOT EXISTS idx_reports_patient ON reports(patient_id);
    CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id);
    CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
    CREATE INDEX IF NOT EXISTS idx_billing_patient ON billing(patient_id);
    CREATE INDEX IF NOT EXISTS idx_import_logs_date ON import_logs(created_at);
  `);

  const adminExists = db.prepare('SELECT COUNT(*) as count FROM users WHERE username = ?').get('admin');
  if (adminExists.count === 0) {
    const bcrypt = require('bcryptjs');
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    db.prepare('INSERT INTO users (username, password) VALUES (?, ?)').run('admin', hashedPassword);
    console.log('Default admin user created: username=admin, password=admin123');
  }
}

initializeDatabase();

module.exports = db;
module.exports.dbPath = dbPath;
