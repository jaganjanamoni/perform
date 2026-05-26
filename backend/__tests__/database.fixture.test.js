const initSqlJs = require('sql.js');

describe('SQLite fixture tests with sql.js', () => {
  let SQL;
  let db;

  beforeAll(async () => {
    SQL = await initSqlJs();
    db = new SQL.Database();
    db.run('PRAGMA foreign_keys = ON;');

    db.run(`
      CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    db.run(`
      CREATE TABLE patients (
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
      );
    `);

    db.run(`
      CREATE TABLE visits (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id INTEGER NOT NULL,
        symptoms TEXT,
        diagnosis TEXT,
        prescription TEXT,
        notes TEXT,
        visit_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
      );
    `);
  });

  afterAll(() => {
    db.close();
  });

  it('creates a patient record and verifies retrieved data', () => {
    db.run(
      'INSERT INTO patients (full_name, age, gender, phone_number, address) VALUES (?, ?, ?, ?, ?)',
      ['Fixture Patient', 42, 'Other', '9001112222', 'Fixture Address']
    );

    const result = db.exec('SELECT id, full_name, age, phone_number FROM patients');
    const rows = result[0].values;

    expect(rows.length).toBe(1);
    expect(rows[0][1]).toBe('Fixture Patient');
    expect(rows[0][2]).toBe(42);
  });

  it('enforces foreign key cascade delete for visits', () => {
    const insertPatient = db.exec("INSERT INTO patients (full_name) VALUES ('Cascade Patient');");
    const patientIdRow = db.exec('SELECT id FROM patients WHERE full_name = "Cascade Patient"');
    const patientId = patientIdRow[0].values[0][0];

    db.run(
      'INSERT INTO visits (patient_id, symptoms, diagnosis, prescription, notes) VALUES (?, ?, ?, ?, ?)',
      [patientId, 'Cough', 'Cold', 'Rest', 'Follow up']
    );

    db.exec('DELETE FROM patients WHERE id = ' + patientId);
    const remainingVisits = db.exec('SELECT COUNT(*) FROM visits WHERE patient_id = ' + patientId);
    expect(remainingVisits[0].values[0][0]).toBe(0);
  });
});
