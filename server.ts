import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

// Body parser
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// -------------------------------------------------------------
// Database Persistence Layer
// -------------------------------------------------------------
const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'ingrain_db.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

interface AdminAuthStore {
  email: string;
  salt: string;
  hash: string;
  updatedAt: string;
}

interface DBStructure {
  admin: AdminAuthStore;
  sessions: Record<string, { email: string; createdAt: number; expiresAt: number }>;
  vendors: any[];
}

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
}

function generateSalt(): string {
  return crypto.randomBytes(16).toString('hex');
}

const INITIAL_ADMIN_EMAIL = 'kiran@ingrainarchitects.com';
const INITIAL_ADMIN_PASSWORD = process.env.ADMIN_INITIAL_PASSWORD || 'Ingrain@Admin2026!';

function initDatabase(): DBStructure {
  if (fs.existsSync(DB_FILE)) {
    try {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(content);
    } catch (err) {
      console.error('Failed reading existing db, generating fresh store:', err);
    }
  }

  // Generate initial salt and hash for the designated admin
  const salt = generateSalt();
  const hash = hashPassword(INITIAL_ADMIN_PASSWORD, salt);

  const initialDB: DBStructure = {
    admin: {
      email: INITIAL_ADMIN_EMAIL,
      salt,
      hash,
      updatedAt: new Date().toISOString()
    },
    sessions: {},
    vendors: [
      {
        id: 'ING-2026-1001',
        createdAt: '2026-03-24T10:15:00.000Z',
        updatedAt: '2026-03-25T14:30:00.000Z',
        status: 'Approved',
        companyName: 'Vertex Structural Engineering Consultants LLP',
        consultantTypes: ['Structural Consultant'],
        regions: ['West India', 'Pan India'],
        address: '601 Peninsula Spire, Lower Parel West, Mumbai, Maharashtra - 400013',
        contactPerson: 'Er. Rajeshwar Kulkarni',
        designation: 'Managing Principal',
        mobileNumber: '9820144521',
        clientCredentials: [
          {
            id: 'cc_1',
            clientName: 'Oberoi Realty',
            projectName: 'The Solitaire Towers (2 x 48 Floors)',
            projectType: 'High-Rise Residential Structural Design'
          },
          {
            id: 'cc_2',
            clientName: 'K Raheja Corp',
            projectName: 'Elysium Business Park',
            projectType: 'Commercial IT Park Engineering'
          }
        ],
        profileAttachment: {
          name: 'Vertex_Corporate_Profile_2026.pdf',
          size: '4.8 MB',
          type: 'application/pdf',
          uploadedAt: '2026-03-24T10:15:00.000Z'
        },
        usedByIngrainBefore: true
      },
      {
        id: 'ING-2026-1002',
        createdAt: '2026-03-26T11:40:00.000Z',
        updatedAt: '2026-03-26T11:40:00.000Z',
        status: 'Pending',
        companyName: 'AeroTherm MEP Engineering Solutions Pvt Ltd',
        consultantTypes: ['MEP Consultant'],
        regions: ['West India', 'North India', 'South India'],
        address: '12th Floor, Godrej Coliseum, Sion East, Mumbai, Maharashtra - 400022',
        contactPerson: 'Sunil V. Menon',
        designation: 'Director – MEP Services',
        mobileNumber: '9930812389',
        clientCredentials: [
          {
            id: 'cc_3',
            clientName: 'Prestige Group',
            projectName: 'Prestige Tech Pacific',
            projectType: 'Commercial IT Park MEP & HVAC Design'
          }
        ],
        profileAttachment: {
          name: 'AeroTherm_MEP_Brochure_2026.pdf',
          size: '6.2 MB',
          type: 'application/pdf',
          uploadedAt: '2026-03-26T11:40:00.000Z'
        },
        usedByIngrainBefore: false
      },
      {
        id: 'ING-2026-1003',
        createdAt: '2026-03-27T09:20:00.000Z',
        updatedAt: '2026-03-27T09:20:00.000Z',
        status: 'Pending',
        companyName: 'Terra Verde Landscape Architects & Ecologists',
        consultantTypes: ['Landscape Consultant', 'Architect'],
        regions: ['West India', 'South India'],
        address: '402 Lotus Grandeur, Veera Desai Road, Andheri West, Mumbai, Maharashtra - 400053',
        contactPerson: 'Meera Deshpande',
        designation: 'Principal Landscape Architect',
        mobileNumber: '9820577112',
        clientCredentials: [
          {
            id: 'cc_4',
            clientName: 'Taj Hotels & Resorts',
            projectName: 'Amara Beachfront Retreat',
            projectType: 'Luxury Hospitality Master Landscape'
          }
        ],
        profileAttachment: {
          name: 'TerraVerde_Landscape_Folio_2026.pdf',
          size: '15.6 MB',
          type: 'application/pdf',
          uploadedAt: '2026-03-27T09:20:00.000Z'
        },
        usedByIngrainBefore: false
      }
    ]
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(initialDB, null, 2), 'utf-8');
  return initialDB;
}

let db = initDatabase();

function saveDatabase() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed saving database:', err);
  }
}

// Helper: Normalize vendor to the 9-field Google Forms structure
function normalizeVendor(v: any) {
  const consultantTypes: string[] = Array.isArray(v.consultantTypes) && v.consultantTypes.length > 0
    ? v.consultantTypes
    : Array.isArray(v.categories) ? v.categories : (v.primaryCategory ? [v.primaryCategory] : ['Architect']);

  const regions: string[] = Array.isArray(v.regions) && v.regions.length > 0
    ? v.regions
    : Array.isArray(v.operatingRegions) ? v.operatingRegions : ['Pan India'];

  let address = v.address || '';
  if (!address && v.headOfficeAddress) {
    address = [
      v.headOfficeAddress.street,
      v.headOfficeAddress.city,
      v.headOfficeAddress.state,
      v.headOfficeAddress.pincode
    ].filter(Boolean).join(', ');
  }

  const contactPerson = v.contactPerson || v.contacts?.[0]?.name || '';
  const designation = v.designation || v.contacts?.[0]?.designation || '';
  const mobileNumber = v.mobileNumber || v.contacts?.[0]?.phone || '';

  let clientCredentials = Array.isArray(v.clientCredentials) ? v.clientCredentials : [];
  if (clientCredentials.length === 0 && Array.isArray(v.projects)) {
    clientCredentials = v.projects.map((p: any, idx: number) => ({
      id: p.id || `cc_${idx + 1}`,
      clientName: p.clientName || '',
      projectName: p.projectName || '',
      projectType: p.sector || p.scopeOfWork || ''
    }));
  }

  let profileAttachment = v.profileAttachment || null;
  if (!profileAttachment && Array.isArray(v.documents) && v.documents.length > 0) {
    const firstDoc = v.documents[0];
    profileAttachment = {
      name: firstDoc.name,
      size: firstDoc.fileSize || '2.4 MB',
      type: firstDoc.fileType || 'application/pdf',
      dataUrl: firstDoc.url || '',
      uploadedAt: firstDoc.uploadedAt || v.createdAt
    };
  }

  let status = v.status;
  if (status === 'Pending Review' || status === 'Under Review' || !status) {
    status = 'Pending';
  }

  return {
    id: v.id,
    createdAt: v.createdAt || new Date().toISOString(),
    updatedAt: v.updatedAt || new Date().toISOString(),
    status,
    companyName: v.companyName || '',
    consultantTypes,
    regions,
    address,
    contactPerson,
    designation,
    mobileNumber,
    clientCredentials,
    profileAttachment,
    usedByIngrainBefore: Boolean(v.usedByIngrainBefore)
  };
}

// -------------------------------------------------------------
// Security & Rate Limiting for Admin Login
// -------------------------------------------------------------
interface AttemptRecord {
  count: number;
  lockedUntil: number;
}
const loginAttempts: Record<string, AttemptRecord> = {};
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

function getClientIP(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function rateLimitCheck(req: Request, res: Response, next: NextFunction) {
  const ip = getClientIP(req);
  const now = Date.now();
  const record = loginAttempts[ip];

  if (record && record.lockedUntil > now) {
    const minutesLeft = Math.ceil((record.lockedUntil - now) / 60000);
    return res.status(429).json({
      error: `Too many failed login attempts. Account temporarily locked. Please try again in ${minutesLeft} minute${minutesLeft > 1 ? 's' : ''}.`
    });
  }
  next();
}

function recordFailedAttempt(ip: string) {
  const now = Date.now();
  if (!loginAttempts[ip]) {
    loginAttempts[ip] = { count: 1, lockedUntil: 0 };
  } else {
    loginAttempts[ip].count += 1;
    if (loginAttempts[ip].count >= MAX_ATTEMPTS) {
      loginAttempts[ip].lockedUntil = now + LOCKOUT_MS;
    }
  }
}

function resetFailedAttempts(ip: string) {
  delete loginAttempts[ip];
}

// Session validation middleware
function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized. Admin session required.' });
  }

  const token = authHeader.substring(7);
  const session = db.sessions[token];

  if (!session) {
    return res.status(401).json({ error: 'Session invalid or expired. Please log in again.' });
  }

  if (session.expiresAt < Date.now()) {
    delete db.sessions[token];
    saveDatabase();
    return res.status(401).json({ error: 'Session expired. Please log in again.' });
  }

  session.expiresAt = Date.now() + 24 * 60 * 60 * 1000;
  (req as any).adminEmail = session.email;
  next();
}

// -------------------------------------------------------------
// Public Endpoints (NO Login Required - Google Forms Style)
// -------------------------------------------------------------

// Submit Public Registration
app.post('/api/public/register', (req: Request, res: Response) => {
  try {
    const data = req.body;

    // 1. Company Name (Mandatory)
    if (!data.companyName || typeof data.companyName !== 'string' || !data.companyName.trim()) {
      return res.status(400).json({ error: 'Company / Consultant Name is required.' });
    }

    // 2. Consultant Type (Mandatory, Multi-select)
    if (!data.consultantTypes || !Array.isArray(data.consultantTypes) || data.consultantTypes.length === 0) {
      return res.status(400).json({ error: 'Please select at least one Consultant Type.' });
    }

    // 3. Region (Mandatory, Multi-select)
    if (!data.regions || !Array.isArray(data.regions) || data.regions.length === 0) {
      return res.status(400).json({ error: 'Please select at least one Region.' });
    }

    // 4. Address (Mandatory)
    if (!data.address || typeof data.address !== 'string' || !data.address.trim()) {
      return res.status(400).json({ error: 'Complete Office Address is required.' });
    }

    // 5. Contact Person Name (Mandatory)
    if (!data.contactPerson || typeof data.contactPerson !== 'string' || !data.contactPerson.trim()) {
      return res.status(400).json({ error: 'Contact Person Name is required.' });
    }

    // 7. Mobile Number (Mandatory, Indian Phone Validation)
    if (!data.mobileNumber || typeof data.mobileNumber !== 'string' || !data.mobileNumber.trim()) {
      return res.status(400).json({ error: 'Mobile Number is required.' });
    }

    // Indian mobile number validation (clean non-digits, check 10 digits starting with 6, 7, 8, or 9)
    const rawDigits = data.mobileNumber.replace(/\D/g, '');
    const tenDigits = rawDigits.length === 12 && rawDigits.startsWith('91') 
      ? rawDigits.slice(2) 
      : (rawDigits.length === 11 && rawDigits.startsWith('0') ? rawDigits.slice(1) : rawDigits);

    if (tenDigits.length !== 10 || !/^[6-9]\d{9}$/.test(tenDigits)) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit Indian Mobile Number (starting with 6, 7, 8, or 9).' });
    }

    // Clean client credentials (only valid entries with at least clientName or projectName)
    const rawCredentials = Array.isArray(data.clientCredentials) ? data.clientCredentials : [];
    const clientCredentials = rawCredentials
      .filter((c: any) => c && (c.clientName?.trim() || c.projectName?.trim()))
      .map((c: any, idx: number) => ({
        id: c.id || `cc_${Date.now()}_${idx}`,
        clientName: c.clientName?.trim() || '',
        projectName: c.projectName?.trim() || '',
        projectType: c.projectType?.trim() || ''
      }));

    // Generate unique Registration ID e.g. "ING-2026-XXXX"
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const newId = `ING-2026-${randomSuffix}`;

    const newRecord = {
      id: newId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'Pending',
      companyName: data.companyName.trim(),
      consultantTypes: data.consultantTypes,
      regions: data.regions,
      address: data.address.trim(),
      contactPerson: data.contactPerson.trim(),
      designation: (data.designation || '').trim(),
      mobileNumber: tenDigits,
      clientCredentials,
      profileAttachment: data.profileAttachment || null
    };

    // Store at top of array so it's immediately visible
    db.vendors.unshift(newRecord);
    saveDatabase();

    return res.status(201).json({
      success: true,
      registrationId: newId,
      message: 'Thank you for registering with INGRAIN Architects. Your vendor/consultant registration has been successfully submitted. Our team will review your details.'
    });
  } catch (error: any) {
    console.error('Error submitting public registration:', error);
    return res.status(500).json({ error: 'Internal server error while saving registration.' });
  }
});

// -------------------------------------------------------------
// Admin Authentication Endpoints
// -------------------------------------------------------------

// Admin Login
app.post('/api/admin/login', rateLimitCheck, (req: Request, res: Response) => {
  const ip = getClientIP(req);
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const cleanEmail = email.trim().toLowerCase();

  // Strict check: Only one designated admin account
  if (cleanEmail !== db.admin.email.toLowerCase()) {
    recordFailedAttempt(ip);
    return res.status(401).json({ error: 'Invalid credentials. Access restricted to designated INGRAIN administrator.' });
  }

  // Verify salted hash
  const computedHash = hashPassword(password, db.admin.salt);
  if (computedHash !== db.admin.hash) {
    recordFailedAttempt(ip);
    return res.status(401).json({ error: 'Invalid credentials. Please verify your password.' });
  }

  // Login successful
  resetFailedAttempts(ip);

  // Generate cryptographically secure session token
  const sessionToken = crypto.randomBytes(32).toString('hex');
  db.sessions[sessionToken] = {
    email: db.admin.email,
    createdAt: Date.now(),
    expiresAt: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
  };
  saveDatabase();

  return res.json({
    success: true,
    token: sessionToken,
    admin: {
      email: db.admin.email
    }
  });
});

// Check current session
app.get('/api/admin/me', requireAdminAuth, (req: Request, res: Response) => {
  return res.json({
    authenticated: true,
    email: db.admin.email
  });
});

// Admin Logout
app.post('/api/admin/logout', requireAdminAuth, (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    delete db.sessions[token];
    saveDatabase();
  }
  return res.json({ success: true, message: 'Logged out successfully.' });
});

// Admin Change Password
app.post('/api/admin/change-password', requireAdminAuth, (req: Request, res: Response) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Both current password and new password are required.' });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters long.' });
  }

  const currentHash = hashPassword(currentPassword, db.admin.salt);
  if (currentHash !== db.admin.hash) {
    return res.status(400).json({ error: 'Incorrect current password.' });
  }

  const newSalt = generateSalt();
  const newHash = hashPassword(newPassword, newSalt);

  db.admin.salt = newSalt;
  db.admin.hash = newHash;
  db.admin.updatedAt = new Date().toISOString();
  saveDatabase();

  return res.json({ success: true, message: 'Administrator password changed successfully.' });
});

// -------------------------------------------------------------
// Admin Dashboard Data & Operations Endpoints (Protected)
// -------------------------------------------------------------

// Get all vendors with filters and search
app.get('/api/admin/vendors', requireAdminAuth, (req: Request, res: Response) => {
  const { search, status, consultantType, region, usedByIngrain } = req.query;

  const normalized = db.vendors.map(normalizeVendor);
  let filtered = [...normalized];

  if (status && status !== 'All') {
    filtered = filtered.filter(v => v.status === status);
  }

  if (consultantType && consultantType !== 'All') {
    const cType = String(consultantType).toLowerCase();
    filtered = filtered.filter(v =>
      v.consultantTypes.some(t => t.toLowerCase().includes(cType))
    );
  }

  if (region && region !== 'All') {
    const rType = String(region).toLowerCase();
    filtered = filtered.filter(v =>
      v.regions.some(r => r.toLowerCase().includes(rType))
    );
  }

  if (usedByIngrain && usedByIngrain !== 'All') {
    if (usedByIngrain === 'Yes' || usedByIngrain === 'yes') {
      filtered = filtered.filter(v => v.usedByIngrainBefore === true);
    } else if (usedByIngrain === 'No' || usedByIngrain === 'no') {
      filtered = filtered.filter(v => !v.usedByIngrainBefore);
    }
  }

  if (search && typeof search === 'string' && search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(v => {
      const company = v.companyName.toLowerCase();
      const id = v.id.toLowerCase();
      const person = v.contactPerson.toLowerCase();
      const mobile = v.mobileNumber.toLowerCase();
      const addr = v.address.toLowerCase();
      const desig = v.designation.toLowerCase();
      const types = v.consultantTypes.join(' ').toLowerCase();
      const regs = v.regions.join(' ').toLowerCase();
      
      const creds = (v.clientCredentials || []).map((c: any) => 
        `${c.clientName} ${c.projectName} ${c.projectType}`
      ).join(' ').toLowerCase();

      return company.includes(q) ||
             id.includes(q) ||
             person.includes(q) ||
             mobile.includes(q) ||
             addr.includes(q) ||
             desig.includes(q) ||
             types.includes(q) ||
             regs.includes(q) ||
             creds.includes(q);
    });
  }

  return res.json({
    totalCount: normalized.length,
    filteredCount: filtered.length,
    vendors: filtered
  });
});

// Update vendor status
app.patch('/api/admin/vendors/:id/status', requireAdminAuth, (req: Request, res: Response) => {
  const { status } = req.body;
  const validStatuses = ['Pending', 'Approved', 'Rejected'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status value. Must be Pending, Approved, or Rejected.' });
  }

  const vendorIndex = db.vendors.findIndex(v => v.id === req.params.id);
  if (vendorIndex === -1) {
    return res.status(404).json({ error: 'Vendor not found.' });
  }

  const vendor = db.vendors[vendorIndex];
  vendor.status = status;
  vendor.updatedAt = new Date().toISOString();

  saveDatabase();
  return res.json({ success: true, vendor: normalizeVendor(vendor) });
});

// Update Used by INGRAIN Before status
app.patch('/api/admin/vendors/:id/used-before', requireAdminAuth, (req: Request, res: Response) => {
  const { usedByIngrainBefore } = req.body;
  const vendorIndex = db.vendors.findIndex(v => v.id === req.params.id);
  if (vendorIndex === -1) {
    return res.status(404).json({ error: 'Vendor not found.' });
  }

  db.vendors[vendorIndex].usedByIngrainBefore = Boolean(usedByIngrainBefore);
  db.vendors[vendorIndex].updatedAt = new Date().toISOString();

  saveDatabase();
  return res.json({ success: true, vendor: normalizeVendor(db.vendors[vendorIndex]) });
});

// Delete vendor registration
app.delete('/api/admin/vendors/:id', requireAdminAuth, (req: Request, res: Response) => {
  const vendorIndex = db.vendors.findIndex(v => v.id === req.params.id);
  if (vendorIndex === -1) {
    return res.status(404).json({ error: 'Vendor registration not found.' });
  }

  const removed = db.vendors.splice(vendorIndex, 1)[0];
  saveDatabase();

  return res.json({
    success: true,
    message: `Registration ${req.params.id} (${removed.companyName}) deleted successfully.`
  });
});

// Excel / CSV Export matching the Consultant Master Database table
app.get('/api/admin/export', requireAdminAuth, (_req: Request, res: Response) => {
  const headers = [
    'Registration ID',
    'Company / Consultant Name',
    'Consultant Type',
    'Region',
    'Address',
    'Contact Person',
    'Designation',
    'Mobile Number',
    'Client Credentials',
    'Company Profile Attachment',
    'Used by INGRAIN Before',
    'Status'
  ];

  const escapeCSV = (str: any) => {
    if (str === null || str === undefined) return '""';
    const clean = String(str).replace(/"/g, '""');
    return `"${clean}"`;
  };

  const normalized = db.vendors.map(normalizeVendor);

  const rows = normalized.map(v => {
    const credsSummary = (v.clientCredentials || [])
      .map((c: any) => `Client: ${c.clientName} | Project: ${c.projectName} (${c.projectType})`)
      .join('; ');

    const profileName = v.profileAttachment?.name || 'No File Attached';

    return [
      escapeCSV(v.id),
      escapeCSV(v.companyName),
      escapeCSV(v.consultantTypes.join(', ')),
      escapeCSV(v.regions.join(', ')),
      escapeCSV(v.address),
      escapeCSV(v.contactPerson),
      escapeCSV(v.designation),
      escapeCSV(v.mobileNumber),
      escapeCSV(credsSummary),
      escapeCSV(profileName),
      escapeCSV(v.usedByIngrainBefore ? 'Yes' : 'No'),
      escapeCSV(v.status)
    ].join(',');
  });

  const csv = [headers.join(','), ...rows].join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=ingrain_consultants_${Date.now()}.csv`);
  return res.send(csv);
});

// -------------------------------------------------------------
// Vite Middleware / Static Serving Setup
// -------------------------------------------------------------
async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[INGRAIN Portal Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
