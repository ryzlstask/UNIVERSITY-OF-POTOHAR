const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_DIR = process.env.DB_DIR
  ? path.resolve(process.env.DB_DIR)
  : path.resolve(__dirname, 'databases');

if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// 7 Operational Portal Databases (+ superadmin_iam.db in db.js = 8 Dedicated Portal Databases)
const PORTAL_DB_SPECS = [
  {
    key: 'student',
    portalName: 'Student Portal & SIS Database',
    filename: 'student_portal.db',
    collections: ['students', 'attendanceRecords']
  },
  {
    key: 'faculty',
    portalName: 'Faculty & HR Database',
    filename: 'faculty_portal.db',
    collections: ['faculty', 'courses', 'timetable', 'assignments']
  },
  {
    key: 'hod',
    portalName: 'HOD Academic Approvals Database',
    filename: 'hod_portal.db',
    collections: ['assessmentMarks']
  },
  {
    key: 'clerk',
    portalName: 'Department Clerk & Examination Database',
    filename: 'clerk_portal.db',
    collections: ['courseEnrollmentRequests', 'examSchedule', 'onlineExams', 'onlineExamSubmissions']
  },
  {
    key: 'dean',
    portalName: 'Dean & Faculties Governance Database',
    filename: 'dean_portal.db',
    collections: ['faculties', 'departments', 'programs', 'announcements']
  },
  {
    key: 'finance',
    portalName: 'Finance & Accounting ERP Database',
    filename: 'finance_portal.db',
    collections: ['feeVouchers']
  },
  {
    key: 'admin',
    portalName: 'Administration & Registrar Database',
    filename: 'admin_portal.db',
    collections: ['applications', 'admissionsApplicants']
  }
];

const dbConnections = {};
const collectionToPortalKey = {};

for (const spec of PORTAL_DB_SPECS) {
  const fullPath = path.join(DB_DIR, spec.filename);
  const conn = new Database(fullPath);
  conn.pragma('journal_mode = WAL');
  conn.exec(`
    CREATE TABLE IF NOT EXISTS portal_records (
      collection_name TEXT NOT NULL,
      record_id TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      payload_json TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (collection_name, record_id)
    );
    CREATE INDEX IF NOT EXISTS idx_portal_collection ON portal_records (collection_name, sort_order);

    CREATE TABLE IF NOT EXISTS collection_meta (
      collection_name TEXT PRIMARY KEY,
      initialized INTEGER NOT NULL DEFAULT 1,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  dbConnections[spec.key] = { spec, fullPath, conn };
  for (const col of spec.collections) {
    collectionToPortalKey[col] = spec.key;
  }
}

function writeCollectionToDb(collectionName, items) {
  const portalKey = collectionToPortalKey[collectionName];
  if (!portalKey || !Array.isArray(items)) return false;

  const { conn } = dbConnections[portalKey];
  const delStmt = conn.prepare('DELETE FROM portal_records WHERE collection_name = ?');
  const insStmt = conn.prepare(`
    INSERT INTO portal_records (collection_name, record_id, sort_order, payload_json, updated_at)
    VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
  `);
  const metaStmt = conn.prepare(`
    INSERT INTO collection_meta (collection_name, initialized, updated_at)
    VALUES (?, 1, CURRENT_TIMESTAMP)
    ON CONFLICT(collection_name) DO UPDATE SET initialized = 1, updated_at = CURRENT_TIMESTAMP
  `);

  const tx = conn.transaction((rows) => {
    delStmt.run(collectionName);
    rows.forEach((row, idx) => {
      const recId = String((row && (row.id || row.code || row.rollNo || row.voucherNo)) || `row_${idx}`);
      insStmt.run(collectionName, recId, idx, JSON.stringify(row));
    });
    metaStmt.run(collectionName);
  });

  tx(items);
  return true;
}

function readCollectionFromDb(collectionName) {
  const portalKey = collectionToPortalKey[collectionName];
  if (!portalKey) return null;
  const { conn } = dbConnections[portalKey];
  const meta = conn.prepare('SELECT initialized FROM collection_meta WHERE collection_name = ?').get(collectionName);
  if (!meta) return null;
  const rows = conn
    .prepare('SELECT payload_json FROM portal_records WHERE collection_name = ? ORDER BY sort_order ASC')
    .all(collectionName);
  return rows.map((r) => JSON.parse(r.payload_json));
}

function getAllPortalCollections() {
  const data = {};
  let anySeeded = false;

  for (const spec of PORTAL_DB_SPECS) {
    for (const col of spec.collections) {
      const list = readCollectionFromDb(col);
      if (list !== null) {
        data[col] = list;
        anySeeded = true;
      }
    }
  }

  return { seeded: anySeeded, collections: data };
}

function savePortalCollections(collectionsMap, onlyIfEmpty = false) {
  let savedCount = 0;
  for (const [colName, items] of Object.entries(collectionsMap || {})) {
    if (!collectionToPortalKey[colName] || !Array.isArray(items)) continue;
    if (onlyIfEmpty) {
      const existing = readCollectionFromDb(colName);
      if (existing !== null) continue;
    }
    writeCollectionToDb(colName, items);
    savedCount += 1;
  }
  return savedCount;
}

function clearAllOperationalDatabases() {
  for (const spec of PORTAL_DB_SPECS) {
    const { conn } = dbConnections[spec.key];
    conn.exec('DELETE FROM portal_records; DELETE FROM collection_meta;');
  }
}

function getPortalDatabasesHealth(authDbStats) {
  const list = PORTAL_DB_SPECS.map((spec) => {
    const { fullPath, conn } = dbConnections[spec.key];
    let sizeBytes = 0;
    try {
      sizeBytes = fs.statSync(fullPath).size;
    } catch {
      sizeBytes = 0;
    }
    const counts = {};
    let totalRecords = 0;
    for (const col of spec.collections) {
      const row = conn.prepare('SELECT COUNT(*) AS cnt FROM portal_records WHERE collection_name = ?').get(col);
      counts[col] = row ? row.cnt : 0;
      totalRecords += counts[col];
    }
    return {
      portal: spec.portalName,
      key: spec.key,
      filename: spec.filename,
      sizeKB: Math.round((sizeBytes / 1024) * 10) / 10,
      collections: counts,
      totalRecords,
      status: 'connected'
    };
  });

  if (authDbStats) {
    list.push({
      portal: 'Super Admin & IAM Security Database',
      key: 'superadmin',
      filename: authDbStats.filename,
      sizeKB: Math.round(((authDbStats.sizeBytes || 0) / 1024) * 10) / 10,
      collections: {
        users: authDbStats.usersCount,
        audit_logs: authDbStats.auditLogsCount
      },
      totalRecords: (authDbStats.usersCount || 0) + (authDbStats.auditLogsCount || 0),
      status: 'connected'
    });
  }

  return list;
}

module.exports = {
  DB_DIR,
  PORTAL_DB_SPECS,
  getAllPortalCollections,
  savePortalCollections,
  readCollectionFromDb,
  writeCollectionToDb,
  clearAllOperationalDatabases,
  getPortalDatabasesHealth
};
