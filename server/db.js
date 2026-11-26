const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const DB_DIR = process.env.DB_DIR
  ? path.resolve(process.env.DB_DIR)
  : path.resolve(__dirname, 'databases');

if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const dbPath = path.join(DB_DIR, 'superadmin_iam.db');
const legacyDbPath = path.resolve(__dirname, 'uop_auth.db');
const isFreshIamDb = !fs.existsSync(dbPath);
const db = new Database(dbPath);

// Enable WAL mode for better concurrency
db.pragma('journal_mode = WAL');

// Create Users table
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL,
    identifier TEXT NOT NULL,
    department TEXT,
    avatar TEXT,
    status TEXT DEFAULT 'active' CHECK(status IN ('active', 'disabled')),
    phone TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    user_email TEXT,
    action TEXT NOT NULL,
    ip_address TEXT,
    user_agent TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed default demonstration accounts
const seedAccounts = [
  {
    id: 'usr_student_01',
    name: 'Talha Khan',
    email: 'student@uop.edu.pk',
    rawPassword: 'Student123',
    role: 'student',
    identifier: 'S24-0151',
    department: 'Computer Science',
    status: 'active',
    phone: '+92 300 1234567'
  },
  {
    id: 'usr_faculty_01',
    name: 'Dr. Ayesha Tariq',
    email: 'faculty@uop.edu.pk',
    rawPassword: 'Faculty123',
    role: 'faculty',
    identifier: 'UOP-FAC-001',
    department: 'Computer Science',
    status: 'active',
    phone: '+92 301 2345678'
  },
  {
    id: 'usr_hod_01',
    name: 'Prof. Dr. Mansoor Ahmed',
    email: 'hod@uop.edu.pk',
    rawPassword: 'Hod123',
    role: 'hod',
    identifier: 'UOP-HOD-001',
    department: 'Computer Science',
    status: 'active',
    phone: '+92 302 3456789'
  },
  {
    id: 'usr_finance_01',
    name: 'Khurram Shehzad',
    email: 'finance@uop.edu.pk',
    rawPassword: 'Finance123',
    role: 'finance',
    identifier: 'UOP-FIN-001',
    department: 'Finance & Accounts',
    status: 'active',
    phone: '+92 303 4567890'
  },
  {
    id: 'usr_admin_01',
    name: 'Malik Zahid Hussain',
    email: 'admin@uop.edu.pk',
    rawPassword: 'Admin123',
    role: 'administration',
    identifier: 'UOP-ADM-001',
    department: 'Registrar Office',
    status: 'active',
    phone: '+92 304 5678901'
  },
  {
    id: 'usr_superadmin_01',
    name: 'Executive Chancellor & IT Directorate',
    email: 'superadmin@uop.edu.pk',
    rawPassword: 'Admin123',
    role: 'superadmin',
    identifier: 'UOP-DIR-001',
    department: 'Information Technology Directorate',
    status: 'active',
    phone: '+92 305 6789012'
  },
  {
    id: 'usr_clerk_cs_01',
    name: 'Bilal Ahmed (CS Dept Clerk)',
    email: 'clerk@uop.edu.pk',
    rawPassword: 'Clerk123',
    role: 'clerk',
    identifier: 'UOP-CLK-CS-01',
    department: 'Computer Science',
    status: 'active',
    phone: '+92 306 7890123'
  },
  {
    id: 'usr_clerk_se_01',
    name: 'Sanaullah Khan (SE Dept Clerk)',
    email: 'clerk.se@uop.edu.pk',
    rawPassword: 'Clerk123',
    role: 'clerk',
    identifier: 'UOP-CLK-SE-01',
    department: 'Software Engineering',
    status: 'active',
    phone: '+92 307 8901234'
  },
  {
    id: 'usr_dean_csit_01',
    name: 'Prof. Dr. Ahmed Hassan (Dean FCS&IT)',
    email: 'dean@uop.edu.pk',
    rawPassword: 'Dean123',
    role: 'dean',
    identifier: 'UOP-DEAN-CSIT-01',
    department: 'Faculty of Computer Sciences and Information Technology',
    status: 'active',
    phone: '+92 308 9012345'
  }
];

function initDb() {
  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, password_hash, role, identifier, department, status, phone)
    VALUES (@id, @name, @email, @password_hash, @role, @identifier, @department, @status, @phone)
    ON CONFLICT(email) DO UPDATE SET
      name = excluded.name,
      role = excluded.role,
      identifier = excluded.identifier,
      department = excluded.department,
      phone = excluded.phone
  `);

  const seedTransaction = db.transaction((accounts) => {
    for (const acc of accounts) {
      const password_hash = bcrypt.hashSync(acc.rawPassword, 10);
      insertUser.run({
        id: acc.id,
        name: acc.name,
        email: acc.email,
        password_hash: password_hash,
        role: acc.role,
        identifier: acc.identifier,
        department: acc.department,
        status: acc.status,
        phone: acc.phone
      });
    }
  });

  seedTransaction(seedAccounts);
  console.log('✓ SQLite database initialized and demo accounts seeded.');
}

// Call on startup
initDb();

// Auto-migrate any previously provisioned accounts from legacy uop_auth.db into superadmin_iam.db on first split
if (isFreshIamDb && fs.existsSync(legacyDbPath)) {
  try {
    const legacy = new Database(legacyDbPath, { readonly: true });
    const legacyUsers = legacy.prepare('SELECT * FROM users').all();
    const upsertLegacy = db.prepare(`
      INSERT OR IGNORE INTO users (id, name, email, password_hash, role, identifier, department, avatar, status, phone, created_at, last_login)
      VALUES (@id, @name, @email, @password_hash, @role, @identifier, @department, @avatar, @status, @phone, @created_at, @last_login)
    `);
    const migrateTx = db.transaction((rows) => {
      for (const u of rows) upsertLegacy.run(u);
    });
    migrateTx(legacyUsers);
    legacy.close();
    console.log(`✓ Migrated ${legacyUsers.length} account(s) from legacy uop_auth.db to databases/superadmin_iam.db`);
  } catch (err) {
    console.warn('Legacy DB migration skipped:', err.message);
  }
}

module.exports = {
  db,
  findUserByEmail: (emailOrIdentifier) => {
    const val = (emailOrIdentifier || '').toLowerCase().trim();
    return db.prepare(`
      SELECT * FROM users
      WHERE LOWER(email) = ?
         OR LOWER(identifier) = ?
         OR (role = 'student' AND ? IN ('s24-0151', 's240151', 's24-151', 'talha', 'uop-stu-2026-001', 'student'))
    `).get(val, val, val);
  },
  findUserById: (id) => {
    return db.prepare('SELECT id, name, email, role, identifier, department, avatar, status, phone, created_at, last_login FROM users WHERE id = ?').get(id);
  },
  getAllUsers: () => {
    return db.prepare('SELECT id, name, email, role, identifier, department, status, phone, created_at, last_login FROM users ORDER BY created_at DESC').all();
  },
  createUser: ({ name, email, rawPassword, role, identifier, department, phone }) => {
    const id = `usr_${role}_${Date.now()}`;
    const password_hash = bcrypt.hashSync(rawPassword, 10);
    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, identifier, department, status, phone)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?)
    `).run(id, name, email.toLowerCase().trim(), password_hash, role, identifier, department || 'General Administration', phone || '');
    return db.prepare('SELECT id, name, email, role, identifier, department, status, phone, created_at, last_login FROM users WHERE id = ?').get(id);
  },
  deleteUserById: (id) => {
    return db.prepare('DELETE FROM users WHERE id = ?').run(id);
  },
  updateUserPassword: (id, rawPassword) => {
    const password_hash = bcrypt.hashSync(rawPassword, 10);
    return db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(password_hash, id);
  },
  updateUserStatus: (id, status) => {
    return db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, id);
  },
  updateLastLogin: (id) => {
    return db.prepare('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?').run(id);
  },
  logAudit: (userId, userEmail, action, ip, userAgent) => {
    return db.prepare(`
      INSERT INTO audit_logs (user_id, user_email, action, ip_address, user_agent)
      VALUES (?, ?, ?, ?, ?)
    `).run(userId, userEmail, action, ip, userAgent);
  },
  getAuditLogs: (limit = 50) => {
    return db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ?').all(limit);
  },
  getAuthDbStats: () => {
    let sizeBytes = 0;
    try {
      sizeBytes = fs.statSync(dbPath).size;
    } catch {
      sizeBytes = 0;
    }
    const usersCount = db.prepare('SELECT COUNT(*) AS cnt FROM users').get()?.cnt || 0;
    const auditLogsCount = db.prepare('SELECT COUNT(*) AS cnt FROM audit_logs').get()?.cnt || 0;
    return {
      filename: 'superadmin_iam.db',
      dbPath,
      sizeBytes,
      usersCount,
      auditLogsCount
    };
  }
};
