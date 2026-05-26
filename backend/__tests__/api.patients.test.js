const request = require('supertest');
const bcrypt = require('bcryptjs');

process.env.NODE_ENV = 'test';

const adminUser = {
  id: 1,
  username: 'admin',
  password: bcrypt.hashSync('admin123', 10),
  created_at: new Date().toISOString(),
};

const patients = [];
let nextPatientId = 1;

const mockDb = {
  prepare: jest.fn((sql) => {
    if (sql.includes('SELECT * FROM users WHERE username = ?')) {
      return { get: (username) => (username === 'admin' ? adminUser : undefined) };
    }
    if (sql.includes('SELECT id, username, created_at FROM users WHERE id = ?')) {
      return { get: (id) => (Number(id) === adminUser.id ? { id: adminUser.id, username: adminUser.username, created_at: adminUser.created_at } : undefined) };
    }
    if (sql.includes('INSERT INTO patients')) {
      return {
        run: (full_name, age, gender, phone_number, address, blood_group, weight, bp, amount, medicine_note, medical_history) => {
          const newPatient = {
            id: nextPatientId++,
            full_name,
            age,
            gender,
            phone_number,
            address,
            blood_group,
            weight,
            bp,
            amount,
            medicine_note,
            medical_history,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          patients.push(newPatient);
          return { lastInsertRowid: newPatient.id };
        },
      };
    }
    if (sql.includes('SELECT * FROM patients WHERE id = ?')) {
      return { get: (id) => patients.find((patient) => patient.id === Number(id)) };
    }
    if (sql.includes('SELECT') && sql.includes('WHERE id = ?') && sql.includes('FROM patients')) {
      return { get: (id) => patients.find((patient) => patient.id === Number(id)) };
    }
    if (sql.includes('SELECT id, full_name, age') && sql.includes('ORDER BY created_at DESC')) {
      return { all: () => patients.slice().reverse() };
    }
    if (sql.includes('UPDATE patients')) {
      return {
        run: (full_name, age, gender, phone_number, address, blood_group, weight, bp, amount, medicine_note, medical_history, id) => {
          const index = patients.findIndex((patient) => patient.id === Number(id));
          if (index === -1) return { changes: 0 };
          patients[index] = {
            ...patients[index],
            full_name,
            age,
            gender,
            phone_number,
            address,
            blood_group,
            weight,
            bp,
            amount,
            medicine_note,
            medical_history,
            updated_at: new Date().toISOString(),
          };
          return { changes: 1 };
        },
      };
    }
    if (sql.includes('DELETE FROM patients WHERE id = ?')) {
      return {
        run: (id) => {
          const index = patients.findIndex((patient) => patient.id === Number(id));
          if (index === -1) return { changes: 0 };
          patients.splice(index, 1);
          return { changes: 1 };
        },
      };
    }
    if (sql.includes('SELECT COUNT(*) as count FROM patients')) {
      return { get: () => ({ count: patients.length }) };
    }
    if (sql.includes("WHERE DATE(created_at) = DATE('now')")) {
      return { get: () => ({ count: patients.length }) };
    }
    return { get: () => undefined, all: () => [], run: () => ({ changes: 0 }) };
  }),
};

jest.mock('../config/database', () => mockDb);

const app = require('../server');

describe('Patient API coverage', () => {
  let token;
  let patientId;

  beforeAll(async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'admin123' });

    token = loginRes.body.token;
  });

  it('creates a new patient when authenticated', async () => {
    const res = await request(app)
      .post('/api/patients')
      .set('Authorization', `Bearer ${token}`)
      .send({
        full_name: 'Test Patient',
        age: 32,
        gender: 'Male',
        phone_number: '9000000000',
        address: '123 Test Street',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.patient).toHaveProperty('id');
    expect(res.body.patient.full_name).toBe('Test Patient');
    patientId = res.body.patient.id;
  });

  it('returns a list of patients', async () => {
    const res = await request(app)
      .get('/api/patients')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.patients)).toBe(true);
    expect(res.body.patients.length).toBeGreaterThanOrEqual(1);
  });

  it('retrieves a patient by ID', async () => {
    const res = await request(app)
      .get(`/api/patients/${patientId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.patient).toHaveProperty('id', patientId);
  });

  it('updates patient information successfully', async () => {
    const res = await request(app)
      .put(`/api/patients/${patientId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        full_name: 'Updated Test Patient',
        age: 33,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.patient.full_name).toBe('Updated Test Patient');
    expect(res.body.patient.age).toBe(33);
  });

  it('returns patient statistics', async () => {
    const res = await request(app)
      .get('/api/patients/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.stats).toHaveProperty('totalPatients');
    expect(res.body.stats).toHaveProperty('todayPatients');
  });

  it('deletes the created patient', async () => {
    const res = await request(app)
      .delete(`/api/patients/${patientId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
