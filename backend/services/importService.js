const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');
const db = require('../config/database');
const { getTempDir, ensureDir } = require('../config/paths');

const COLUMN_ALIASES = {
  full_name: [
    'full_name', 'fullname', 'full name', 'name', 'patient_name', 'patient name',
    'patient', 'pt_name', 'pt name',
  ],
  age: ['age', 'patient_age', 'patient age', 'years'],
  gender: ['gender', 'sex', 'patient_gender'],
  phone_number: [
    'phone_number', 'phone', 'mobile', 'contact', 'cell', 'telephone', 'tel',
    'phone no', 'phone_no', 'mob', 'contact_number', 'contact number',
  ],
  address: ['address', 'addr', 'location', 'residence'],
  blood_group: ['blood_group', 'bloodgroup', 'blood group', 'blood', 'bg'],
  weight: ['weight', 'wt', 'body_weight', 'body weight'],
  bp: ['bp', 'blood_pressure', 'bloodpressure', 'blood pressure'],
  amount: ['amount', 'due_amount', 'due amount', 'balance', 'fee', 'dues', 'payment_due'],
  medicine_note: [
    'medicine_note', 'medicine note', 'medicine', 'medication', 'prescription_note', 'rx',
  ],
  medical_history: [
    'medical_history', 'medicalhistory', 'medical history', 'history', 'conditions', 'diagnosis_history',
  ],
};

const findByPhone = db.prepare(
  `SELECT id FROM patients WHERE phone_number IS NOT NULL AND TRIM(phone_number) != '' AND phone_number = ? LIMIT 1`
);
const findByNameOnly = db.prepare(
  `SELECT id FROM patients
   WHERE LOWER(TRIM(COALESCE(full_name, ''))) = LOWER(?)
   AND age IS NULL
   LIMIT 1`
);
const findByNameAndAge = db.prepare(
  `SELECT id FROM patients
   WHERE LOWER(TRIM(COALESCE(full_name, ''))) = LOWER(?)
   AND age = ?
   LIMIT 1`
);
const insertPatient = db.prepare(`
  INSERT INTO patients (
    full_name, age, gender, phone_number, address, blood_group,
    weight, bp, amount, medicine_note, medical_history, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
`);

function normalizeHeader(key) {
  return String(key || '')
    .trim()
    .toLowerCase()
    .replace(/[\s\-]+/g, '_')
    .replace(/[^a-z0-9_]/g, '');
}

function normalizeRow(raw) {
  const normalized = {};
  for (const [key, value] of Object.entries(raw)) {
    normalized[normalizeHeader(key)] = value;
  }
  return normalized;
}

function hasRequiredColumns(row) {
  // Check if row has at least one of the core required columns
  const hasName = getField(row, COLUMN_ALIASES.full_name) !== '';
  const hasPhone = getField(row, COLUMN_ALIASES.phone_number) !== '';
  const hasAge = getField(row, COLUMN_ALIASES.age) !== '';

  return hasName || hasPhone || hasAge;
}

function getField(row, aliases) {
  for (const alias of aliases) {
    const key = normalizeHeader(alias);
    const val = row[key];
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return val;
    }
  }
  return '';
}

function rowHasData(row) {
  return Object.values(row).some(
    (v) => v !== undefined && v !== null && String(v).trim() !== ''
  );
}

function cleanString(value, maxLen = 500) {
  if (value === undefined || value === null) return null;
  const s = String(value).trim();
  if (!s) return null;
  return s.slice(0, maxLen);
}

function parseAge(value) {
  if (value === undefined || value === null || String(value).trim() === '') return null;
  const n = parseInt(String(value).replace(/[^\d]/g, ''), 10);
  if (Number.isNaN(n) || n < 0 || n > 150) return null;
  return n;
}

function parseAmount(value) {
  if (value === undefined || value === null || String(value).trim() === '') return null;
  const n = parseFloat(String(value).replace(/[^\d.-]/g, ''));
  if (Number.isNaN(n)) return null;
  return n;
}

function normalizePhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 6 ? digits : null;
}

function parseFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  try {
    if (ext === '.csv') {
      const workbook = xlsx.readFile(filePath, {
        type: 'file',
        raw: false,
        codepage: 65001,
      });
      if (!workbook.SheetNames.length) {
        throw new Error('CSV file has no data');
      }
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      return xlsx.utils.sheet_to_json(sheet, { defval: '', raw: false });
    }

    if (ext === '.xlsx' || ext === '.xls') {
      const workbook = xlsx.readFile(filePath, {
        cellDates: true,
        raw: false,
        // These options help handle edge cases
      });
      if (!workbook.SheetNames.length) {
        throw new Error('Excel file has no worksheets');
      }
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      // Use defval to ensure empty cells don't cause issues
      return xlsx.utils.sheet_to_json(sheet, { defval: '', raw: false });
    }

    throw new Error('Unsupported file type. Use .csv, .xlsx, or .xls');
  } catch (err) {
    // Re-throw with more context
    throw new Error(`File parsing error: ${err.message}`);
  }
}

function mapRowToPatient(row) {
  // Validate that row has some required data
  if (!hasRequiredColumns(row)) {
    return { error: 'Row must have at least a name, phone number, or age' };
  }

  const full_name = cleanString(getField(row, COLUMN_ALIASES.full_name), 200);
  const phone_number = cleanString(getField(row, COLUMN_ALIASES.phone_number), 30);
  const age = parseAge(getField(row, COLUMN_ALIASES.age));

  // More permissive check after validation
  if (!full_name && !phone_number) {
    return { error: 'Row must have at least a name or phone number' };
  }

  return {
    patient: {
      full_name: full_name || null,
      age,
      gender: cleanString(getField(row, COLUMN_ALIASES.gender), 30),
      phone_number: phone_number || null,
      address: cleanString(getField(row, COLUMN_ALIASES.address), 500),
      blood_group: cleanString(getField(row, COLUMN_ALIASES.blood_group), 10),
      weight: cleanString(getField(row, COLUMN_ALIASES.weight), 20),
      bp: cleanString(getField(row, COLUMN_ALIASES.bp), 20),
      amount: parseAmount(getField(row, COLUMN_ALIASES.amount)),
      medicine_note: cleanString(getField(row, COLUMN_ALIASES.medicine_note), 1000),
      medical_history: cleanString(getField(row, COLUMN_ALIASES.medical_history), 2000),
    },
    normalizedPhone: normalizePhone(phone_number),
  };
}

function isDuplicate(patient, normalizedPhone) {
  if (normalizedPhone) {
    const byPhone = findByPhone.get(normalizedPhone);
    if (byPhone) return { duplicate: true, reason: 'Phone number already exists' };
  }
  if (patient.full_name) {
    const byName =
      patient.age == null
        ? findByNameOnly.get(patient.full_name)
        : findByNameAndAge.get(patient.full_name, patient.age);
    if (byName) return { duplicate: true, reason: 'Patient with same name and age already exists' };
  }
  return { duplicate: false };
}

function saveImportLog(entry) {
  const stmt = db.prepare(`
    INSERT INTO import_logs (
      file_name, total_rows, imported_count, skipped_count, failed_count,
      status, error_report_path, summary_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
  `);
  const result = stmt.run(
    entry.fileName,
    entry.totalRows,
    entry.imported,
    entry.skipped,
    entry.failed,
    entry.status,
    entry.errorReportPath || null,
    JSON.stringify(entry.summary)
  );
  return result.lastInsertRowid;
}

function writeErrorReport(fileName, failures) {
  if (!failures.length) return null;

  const reportDir = path.join(getTempDir(), 'import-reports');
  ensureDir(reportDir);

  const base = path.basename(fileName, path.extname(fileName));
  const reportName = `${base}-errors-${Date.now()}.csv`;
  const reportPath = path.join(reportDir, reportName);

  const headers = ['row', 'status', 'message', 'full_name', 'phone_number', 'age'];
  const lines = [headers.join(',')];

  for (const f of failures) {
    const cols = [
      f.row,
      f.status,
      `"${String(f.message || '').replace(/"/g, '""')}"`,
      `"${String(f.full_name || '').replace(/"/g, '""')}"`,
      `"${String(f.phone_number || '').replace(/"/g, '""')}"`,
      f.age ?? '',
    ];
    lines.push(cols.join(','));
  }

  fs.writeFileSync(reportPath, lines.join('\n'), 'utf8');
  return reportPath;
}

/**
 * Import patients from file path. Never throws for row-level issues.
 */
function importPatientsFromFile(filePath, originalFileName) {
  const result = {
    success: true,
    imported: 0,
    skipped: 0,
    failed: 0,
    totalRows: 0,
    failures: [],
    duplicates: [],
    message: '',
    importLogId: null,
    errorReportFile: null,
  };

  let rows;
  try {
    rows = parseFile(filePath);
  } catch (err) {
    return {
      success: false,
      imported: 0,
      skipped: 0,
      failed: 0,
      totalRows: 0,
      failures: [{ row: 0, status: 'fatal', message: err.message }],
      message: err.message,
      error: err.message,
    };
  }

  if (!Array.isArray(rows) || rows.length === 0) {
    return {
      success: false,
      imported: 0,
      skipped: 0,
      failed: 0,
      totalRows: 0,
      failures: [{ row: 0, status: 'fatal', message: 'File is empty or has no data rows' }],
      message: 'File is empty or has no data rows',
      error: 'File is empty or has no data rows',
    };
  }

  const importMany = db.transaction((dataRows) => {
    for (let i = 0; i < dataRows.length; i++) {
      const rowIndex = i + 2;
      const raw = dataRows[i];
      const row = normalizeRow(raw);

      if (!rowHasData(row)) {
        result.skipped++;
        continue;
      }

      result.totalRows++;

      try {
        const mapped = mapRowToPatient(row);
        if (mapped.error) {
          result.failed++;
          result.failures.push({
            row: rowIndex,
            status: 'failed',
            message: mapped.error,
            full_name: getField(row, COLUMN_ALIASES.full_name),
            phone_number: getField(row, COLUMN_ALIASES.phone_number),
            age: getField(row, COLUMN_ALIASES.age),
          });
          continue;
        }

        const { patient, normalizedPhone } = mapped;
        const dup = isDuplicate(patient, normalizedPhone);
        if (dup.duplicate) {
          result.skipped++;
          result.duplicates.push({
            row: rowIndex,
            message: dup.reason,
            full_name: patient.full_name,
            phone_number: patient.phone_number,
          });
          continue;
        }

        insertPatient.run(
          patient.full_name,
          patient.age,
          patient.gender,
          normalizedPhone || patient.phone_number,
          patient.address,
          patient.blood_group,
          patient.weight,
          patient.bp,
          patient.amount,
          patient.medicine_note,
          patient.medical_history
        );
        result.imported++;
      } catch (rowErr) {
        result.failed++;
        result.failures.push({
          row: rowIndex,
          status: 'failed',
          message: rowErr.message || 'Unknown error',
          full_name: getField(row, COLUMN_ALIASES.full_name),
          phone_number: getField(row, COLUMN_ALIASES.phone_number),
          age: getField(row, COLUMN_ALIASES.age),
        });
      }
    }
  });

  try {
    importMany(rows);
  } catch (err) {
    return {
      success: false,
      imported: result.imported,
      skipped: result.skipped,
      failed: result.failed,
      totalRows: result.totalRows,
      failures: [{ row: 0, status: 'fatal', message: err.message }],
      message: err.message,
      error: err.message,
    };
  }

  const reportPath = writeErrorReport(originalFileName, [
    ...result.failures,
    ...result.duplicates.map((d) => ({
      row: d.row,
      status: 'skipped_duplicate',
      message: d.message,
      full_name: d.full_name,
      phone_number: d.phone_number,
      age: '',
    })),
  ]);

  result.errorReportFile = reportPath ? path.basename(reportPath) : null;
  result.message = `Import finished: ${result.imported} imported, ${result.skipped} skipped, ${result.failed} failed.`;

  const status =
    result.failed > 0 && result.imported === 0
      ? 'failed'
      : result.failed > 0
        ? 'partial'
        : 'completed';

  result.importLogId = saveImportLog({
    fileName: originalFileName,
    totalRows: result.totalRows,
    imported: result.imported,
    skipped: result.skipped,
    failed: result.failed,
    status,
    errorReportPath: reportPath,
    summary: {
      duplicates: result.duplicates.length,
      failures: result.failures.slice(0, 100),
    },
  });

  return result;
}

function getImportHistory(limit = 50) {
  return db
    .prepare(
      `SELECT id, file_name, total_rows, imported_count, skipped_count, failed_count,
              status, error_report_path, created_at
       FROM import_logs ORDER BY created_at DESC LIMIT ?`
    )
    .all(limit);
}

function getImportLogById(id) {
  return db.prepare('SELECT * FROM import_logs WHERE id = ?').get(id);
}

module.exports = {
  importPatientsFromFile,
  getImportHistory,
  getImportLogById,
  COLUMN_ALIASES,
};
