require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const {
  findUserByEmail,
  findUserById,
  getAllUsers,
  createUser,
  deleteUserById,
  updateUserPassword,
  updateUserStatus,
  updateLastLogin,
  logAudit,
  getAuditLogs,
  getAuthDbStats
} = require('./db');
const {
  getAllPortalCollections,
  savePortalCollections,
  readCollectionFromDb,
  writeCollectionToDb,
  clearAllOperationalDatabases,
  getPortalDatabasesHealth
} = require('./portalDatabases');

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'uop_super_secure_jwt_secret_key_2026_academic_erp';
const COOKIE_NAME = process.env.COOKIE_NAME || 'uop_session_token';

// Middleware (allows both Vite dev server and deployed production domain origins)
app.use(cors({
  origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : true,
  credentials: true
}));
app.use(cookieParser());
app.use(express.json({ limit: '15mb' }));

// Sensible in-memory login rate limiter
const loginAttempts = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_ATTEMPTS = 60;

function rateLimitCheck(req, res, next) {
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  const now = Date.now();
  const record = loginAttempts.get(ip) || { count: 0, resetTime: now + RATE_LIMIT_WINDOW_MS };

  if (now > record.resetTime) {
    record.count = 0;
    record.resetTime = now + RATE_LIMIT_WINDOW_MS;
  }

  record.count += 1;
  loginAttempts.set(ip, record);

  if (record.count > MAX_ATTEMPTS) {
    return res.status(429).json({
      error: 'Too many login attempts. Please wait a minute before trying again.'
    });
  }

  next();
}

// Helper: Authenticate JWT Token from cookie or Bearer header
function authenticateToken(req, res, next) {
  const token = req.cookies[COOKIE_NAME] || (req.headers.authorization && req.headers.authorization.split(' ')[1]);

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. No session found.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = findUserById(decoded.id);

    if (!user) {
      res.clearCookie(COOKIE_NAME);
      return res.status(401).json({ error: 'User account not found.' });
    }

    if (user.status === 'disabled') {
      res.clearCookie(COOKIE_NAME);
      return res.status(403).json({ error: 'Your account has been deactivated by the system administrator.' });
    }

    req.user = user;
    next();
  } catch (err) {
    res.clearCookie(COOKIE_NAME);
    return res.status(401).json({ error: 'Invalid or expired session token.' });
  }
}

// Helper: Role-based authorization guard
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Insufficient privileges for this portal.' });
    }
    next();
  };
}

// ==================== ROUTES ==================== //

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    system: 'UOP University Management System Auth & 8-Database Server',
    databasesCount: 8,
    time: new Date().toISOString()
  });
});

// 7. 8-Portal Separate SQLite Databases Inspection & Sync Endpoints
app.get('/api/databases/status', authenticateToken, (req, res) => {
  const databases = getPortalDatabasesHealth(getAuthDbStats());
  res.json({ databases });
});

app.get('/api/portal-data', (req, res) => {
  const result = getAllPortalCollections();
  res.json(result);
});

app.post('/api/portal-data/seed', (req, res) => {
  const { collections } = req.body || {};
  if (!collections || typeof collections !== 'object') {
    return res.status(400).json({ error: 'Collections payload required.' });
  }
  const seeded = savePortalCollections(collections, true);
  res.json({ ok: true, seededCollections: seeded });
});

app.put('/api/portal-data/sync', authenticateToken, (req, res) => {
  const { collections } = req.body || {};
  if (!collections || typeof collections !== 'object') {
    return res.status(400).json({ error: 'Collections payload required.' });
  }
  const updated = savePortalCollections(collections, false);
  res.json({ ok: true, updatedCollections: updated });
});

app.post('/api/portal-data/reset', authenticateToken, requireRole('superadmin'), (req, res) => {
  clearAllOperationalDatabases();
  if (req.body && req.body.collections) {
    savePortalCollections(req.body.collections, false);
  }
  logAudit(req.user.id, req.user.email, 'RESET_8_PORTAL_DATABASES', req.ip || '127.0.0.1', req.headers['user-agent']);
  res.json({ ok: true, message: 'All 7 operational portal databases reset to initial UOP seed.' });
});

// 8. Public Admission Form Intake & WordPress Fluent Forms Webhook -> Auto-persists into admin_portal.db
function mapProgramToDept(programName) {
  const clean = String(programName || '').toLowerCase();
  if (clean.includes('software')) return { department: 'Software Engineering', category: 'Computing & Information Technology' };
  if (clean.includes('cyber') || clean.includes('information technology') || clean.includes('bs-it')) return { department: 'Information Technology', category: 'Computing & Information Technology' };
  if (clean.includes('computer') || clean.includes('data science') || clean.includes('artificial')) return { department: 'Computer Science', category: 'Computing & Information Technology' };
  if (clean.includes('llb') || clean.includes('ll.b') || clean.includes('law')) return { department: 'School of Law', category: 'Law & Legal Studies' };
  if (clean.includes('nursing') || clean.includes('mlt') || clean.includes('health') || clean.includes('optometry') || clean.includes('radiography') || clean.includes('anesthesia') || clean.includes('nutrition')) {
    return { department: 'Allied Health Sciences & Biotechnology', category: 'Allied Health & Clinical Sciences' };
  }
  if (clean.includes('bba') || clean.includes('accounting') || clean.includes('economics') || clean.includes('marketing') || clean.includes('business')) {
    return { department: 'Business Management', category: 'Business & Management Sciences' };
  }
  if (clean.includes('math')) return { department: 'Basic Sciences (Mathematics)', category: 'Basic & Mathematical Sciences' };
  return { department: 'Arts & Humanities (Islamic Studies)', category: 'Arts, Humanities & Social Sciences' };
}

app.post('/api/public/admissions', (req, res) => {
  const b = req.body || {};
  const namesObj = b.names || {};
  const firstName = b.firstName || namesObj.first_name || '';
  const middleName = b.middleName || namesObj.middle_name || '';
  const lastName = b.lastName || namesObj.last_name || '';
  const fullName = (b.name || `${firstName} ${middleName} ${lastName}`).replace(/\s+/g, ' ').trim();
  const program = b.program || b.dropdown || 'BS Computer Science & IT';
  const cnic = String(b.cnic || b.numeric_field_6 || '37405-0000000-0').trim();
  const email = String(b.email || '').trim();
  const phone = String(b.phone || b.phone_1 || '').trim();

  if (!fullName || !program) {
    return res.status(400).json({ error: 'Applicant Full Name and Applied Programme are required.' });
  }

  const sscTotal = Number(b.sscTotal || b.numeric_field || 1100) || 1100;
  const sscObtained = Number(b.sscObtained || b.numeric_field_4 || 850) || 850;
  const hsscTotal = Number(b.hsscTotal || b.numeric_field_2 || 1100) || 1100;
  const hsscObtained = Number(b.hsscObtained || b.numeric_field_1 || 825) || 825;
  const entryTestScore = Number(b.entryTestScore || 75);

  const matricPct = Math.round((sscObtained / sscTotal) * 1000) / 10;
  const interPct = Math.round((hsscObtained / hsscTotal) * 1000) / 10;
  const aggregateMerit = Math.round((matricPct * 0.1 + interPct * 0.4 + entryTestScore * 0.5) * 100) / 100;

  const resolved = mapProgramToDept(program);
  const trackingNo = `UOP-ADM-26-${Math.floor(1000 + Math.random() * 9000)}`;
  const applicant = {
    id: `app_${Date.now()}`,
    trackingId: trackingNo,
    name: fullName,
    cnic,
    program,
    programCategory: b.programCategory || resolved.category,
    department: b.department || resolved.department,
    email,
    phone,
    dob: b.dob || b.datetime || '',
    passportNo: b.passportNo || b.phone_2 || '',
    nationality: b.nationality || b['country-list'] || 'Pakistan',
    guardianName: b.guardianName || (b.names_1 && b.names_1.first_name) || '',
    guardianPhone: b.guardianPhone || b.phone_3 || '',
    qualification: b.qualification || b.dropdown_5 || 'Intermediate / HSSC',
    sscSchool: b.sscSchool || (b.names_2 && b.names_2.first_name) || '',
    sscTotal,
    sscObtained,
    sscYear: String(b.sscYear || b.numeric_field_3 || ''),
    hsscCollege: b.hsscCollege || (b.names_5 && b.names_5.first_name) || '',
    hsscTotal,
    hsscObtained,
    hsscYear: String(b.hsscYear || b.numeric_field_5 || ''),
    address: b.address || (b.address_1 && b.address_1.address_line_1) || '',
    city: b.city || (b.address_1 && b.address_1.city) || '',
    state: b.state || (b.address_1 && b.address_1.state) || '',
    country: b.country || (b.address_1 && b.address_1.country) || 'Pakistan',
    postalCode: b.postalCode || (b.address_1 && b.address_1.zip) || '',
    documents: Array.isArray(b.documents) ? b.documents : [],
    source: b.source || 'UOP Website /apply',
    matricPct,
    interPct,
    entryTestScore,
    aggregateMerit,
    quota: b.quota || 'Open Merit',
    status: 'Applied',
    appliedDate: new Date().toISOString().split('T')[0]
  };

  const existing = readCollectionFromDb('admissionsApplicants') || [];
  writeCollectionToDb('admissionsApplicants', [applicant, ...existing]);
  logAudit('public_form', email || cnic, `PUBLIC_ADMISSION_SUBMITTED:${applicant.trackingId}:${applicant.department}`, req.ip || '127.0.0.1', req.headers['user-agent']);
  res.status(201).json({ ok: true, applicant });
});

// 1. Unified Login
app.post('/api/auth/login', rateLimitCheck, (req, res) => {
  const emailInput = req.body.email || req.body.username;
  const { password, rememberMe } = req.body;
  const ip = req.ip || req.connection.remoteAddress || '127.0.0.1';
  const userAgent = req.headers['user-agent'] || 'Unknown';

  if (!emailInput || !password) {
    return res.status(400).json({ error: 'Email/Username and password are required.' });
  }

  const user = findUserByEmail(emailInput.toLowerCase().trim());
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  // Check if account is disabled (Workflow 6 requirement)
  if (user.status === 'disabled') {
    logAudit(user.id, user.email, 'LOGIN_BLOCKED_DISABLED_ACCOUNT', ip, userAgent);
    return res.status(403).json({
      error: 'This account is currently disabled. Please contact the University IT Directorate or Super Administrator.'
    });
  }

  // Check password
  const isValid = bcrypt.compareSync(password, user.password_hash);
  if (!isValid) {
    logAudit(user.id, user.email, 'LOGIN_FAILED_WRONG_PASSWORD', ip, userAgent);
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  // Successful login
  updateLastLogin(user.id);
  logAudit(user.id, user.email, 'LOGIN_SUCCESS', ip, userAgent);

  const expiresIn = rememberMe ? '7d' : '24h';
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn }
  );

  const cookieMaxAge = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;

  const isHttpsRequest = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' && isHttpsRequest,
    sameSite: 'lax',
    maxAge: cookieMaxAge
  });

  // Never return password_hash
  const { password_hash, ...safeUser } = user;
  res.json({
    message: 'Authentication successful',
    user: safeUser,
    token // also returned for clients that support headers
  });
});

// 2. Get Current Authenticated User (Session restore)
app.get('/api/auth/me', authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

// 3. Logout
app.post('/api/auth/logout', (req, res) => {
  const ip = req.ip || req.connection.remoteAddress || '127.0.0.1';
  const userAgent = req.headers['user-agent'] || 'Unknown';
  if (req.cookies[COOKIE_NAME]) {
    try {
      const decoded = jwt.decode(req.cookies[COOKIE_NAME]);
      if (decoded && decoded.id) {
        logAudit(decoded.id, decoded.email, 'LOGOUT', ip, userAgent);
      }
    } catch (e) {
      // ignore
    }
  }

  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax'
  });

  res.json({ message: 'Successfully signed out of UOP Portal' });
});

// 4. Accounts List (Super Admin & Admin)
app.get('/api/auth/accounts', authenticateToken, requireRole('superadmin', 'administration'), (req, res) => {
  const users = getAllUsers();
  res.json({ accounts: users });
});

// 4b. Provision New User Account / Dean / HOD / Faculty / Clerk / Student (Super Admin IT Management Team)
app.post('/api/auth/accounts', authenticateToken, requireRole('superadmin', 'administration'), (req, res) => {
  const { name, email, password, role, identifier, department, phone } = req.body;
  const ip = req.ip || '127.0.0.1';
  const allowedRoles = ['student', 'faculty', 'administration', 'finance', 'hod', 'clerk', 'dean', 'superadmin'];

  if (!name || !email || !password || !role || !identifier) {
    return res.status(400).json({ error: 'Name, email, password, role, and identifier are required.' });
  }
  if (!allowedRoles.includes(role)) {
    return res.status(400).json({ error: 'Invalid role specified.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  if (findUserByEmail(email) || findUserByEmail(identifier)) {
    return res.status(409).json({ error: 'An account with this email or identifier already exists.' });
  }

  try {
    const created = createUser({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      rawPassword: password,
      role,
      identifier: identifier.trim(),
      department: department || 'Computer Science',
      phone: phone || ''
    });
    logAudit(req.user.id, req.user.email, `CREATED_USER_ACCOUNT_${role.toUpperCase()}:${created.email}`, ip, req.headers['user-agent']);
    return res.status(201).json({ message: 'Account provisioned successfully.', account: created });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create account in SQLite database.' });
  }
});

// 4c. Delete Account (Super Admin IT Management Team)
app.delete('/api/auth/accounts/:id', authenticateToken, requireRole('superadmin'), (req, res) => {
  const { id } = req.params;
  const targetUser = findUserById(id);
  if (!targetUser) return res.status(404).json({ error: 'Account not found.' });
  if (targetUser.id === req.user.id) {
    return res.status(400).json({ error: 'Cannot delete your own Super Administrator account.' });
  }
  deleteUserById(id);
  logAudit(req.user.id, req.user.email, `DELETED_USER_ACCOUNT:${targetUser.email}`, req.ip || '127.0.0.1', req.headers['user-agent']);
  res.json({ message: 'Account deleted.' });
});

// 4d. Reset User Password (Super Admin only)
app.patch('/api/auth/accounts/:id/password', authenticateToken, requireRole('superadmin'), (req, res) => {
  const { id } = req.params;
  const { password } = req.body;
  if (!password || password.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }
  const targetUser = findUserById(id);
  if (!targetUser) return res.status(404).json({ error: 'Account not found.' });
  updateUserPassword(id, password);
  logAudit(req.user.id, req.user.email, `RESET_PASSWORD:${targetUser.email}`, req.ip || '127.0.0.1', req.headers['user-agent']);
  res.json({ message: 'Password reset successfully.' });
});

// 4e. Self-Service Change Own Password (Any Authenticated Portal User)
app.post('/api/auth/change-password', authenticateToken, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'Current password and a new password (min 6 chars) are required.' });
  }
  const fullUser = findUserByEmail(req.user.email);
  if (!fullUser || !bcrypt.compareSync(currentPassword, fullUser.password_hash)) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }
  updateUserPassword(fullUser.id, newPassword);
  logAudit(fullUser.id, fullUser.email, 'SELF_PASSWORD_CHANGED', req.ip || '127.0.0.1', req.headers['user-agent']);
  res.json({ message: 'Password updated successfully.' });
});

// 5. Update Account Status (Super Admin only - Workflow 6)
app.patch('/api/auth/accounts/:id/status', authenticateToken, requireRole('superadmin'), (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const ip = req.ip || '127.0.0.1';

  if (!['active', 'disabled'].includes(status)) {
    return res.status(400).json({ error: 'Status must be active or disabled.' });
  }

  const targetUser = findUserById(id);
  if (!targetUser) {
    return res.status(404).json({ error: 'Account not found.' });
  }

  // Prevent disabling own superadmin account
  if (targetUser.id === req.user.id && status === 'disabled') {
    return res.status(400).json({ error: 'Super Administrator cannot disable their own account.' });
  }

  updateUserStatus(id, status);
  logAudit(req.user.id, req.user.email, `UPDATED_USER_STATUS_${status.toUpperCase()}:${targetUser.email}`, ip, req.headers['user-agent']);

  res.json({
    message: `Account status updated to ${status}`,
    account: { ...targetUser, status }
  });
});

// 6. Security Audit Logs (Super Admin only)
app.get('/api/auth/audit-logs', authenticateToken, requireRole('superadmin'), (req, res) => {
  const logs = getAuditLogs(100);
  res.json({ logs });
});

// Serve production Vite build (dist/) cleanly when deployed on VPS, Render, Railway, or Hostinger Node.js
const distPath = path.resolve(__dirname, '../dist');
if (fs.existsSync(path.join(distPath, 'index.html'))) {
  app.use(express.static(distPath));
  app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Start Server
app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(` UOP University Management System - Auth Server `);
  console.log(` Running on port: http://localhost:${PORT}`);
  console.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`=================================================`);
});
