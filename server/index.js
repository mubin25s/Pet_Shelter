import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import mongoose from 'mongoose';

import { connectDB, stopDB, getDbInfo } from './db.js';
import {
  User,
  Pet,
  Adoption,
  Rescue,
  Donation,
  Expense,
  PaymentMethod,
  Setting,
  Message,
  Notification,
  Visit,
  ActivityLog,
  ShopProduct,
  ShopOrder,
} from './models.js';
import { seedDatabaseIfEmpty } from './seed.js';
import { ensureShopAndWorkerSeed, getDefaultProductImage } from './shopSeed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'paws_shelter_jwt_secret_2026';
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const COOKIE_NAME = 'paws_token';

const IS_VERCEL = Boolean(process.env.VERCEL);
const uploadsDir = path.join(__dirname, 'uploads');
if (!IS_VERCEL) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = IS_VERCEL
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, uploadsDir),
      filename: (_req, file, cb) => {
        const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
        cb(null, `${Date.now()}_${safeName}`);
      },
    });
const upload = multer({ storage, limits: { fileSize: 4 * 1024 * 1024 } });

const uploadFields = upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'gallery', maxCount: 4 },
]);
function getUploadedImageUrl(file) {
  if (!file) return null;
  if (file.buffer) {
    return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
  }
  return `/uploads/${file.filename}`;
}

async function createNotification(userId, title, message, type = 'system', link = '') {
  try {
    if (!userId || !mongoose.isValidObjectId(userId)) return;
    await Notification.create({ user_id: userId, title, message, type, link, is_read: false });
  } catch {
    // non-fatal
  }
}

async function notifyStaff(title, message, type = 'system', link = '') {
  try {
    const staff = await User.find({ role: { $in: ['admin', 'volunteer'] } }).select('_id').lean();
    if (!staff.length) return;
    await Notification.insertMany(
      staff.map((s) => ({ user_id: s._id, title, message, type, link, is_read: false }))
    );
  } catch {
    // non-fatal
  }
}

const app = express();

app.use(
  cors({
    origin: (origin, cb) => cb(null, origin || true),
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
if (!IS_VERCEL) {
  app.use('/uploads', express.static(uploadsDir));
}

// Attach current user from JWT cookie if present
app.use(async (req, _res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    req.user = null;
    return next();
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(payload.id).select('-password').lean();
    if (user) {
      req.user = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone || '',
        address: user.address || '',
      };
    } else {
      req.user = null;
    }
  } catch {
    req.user = null;
  }
  next();
});

function setAuthCookie(res, user) {
  const token = jwt.sign(
    { id: user._id.toString(), role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: IS_VERCEL,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

async function logActivity(userId, action, details = '') {
  try {
    await ActivityLog.create({
      user_id: userId && mongoose.isValidObjectId(userId) ? userId : null,
      action,
      details,
    });
  } catch {
    // non-fatal
  }
}

function serializeDoc(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  obj.id = obj._id?.toString?.() ?? obj.id;
  delete obj._id;
  delete obj.__v;
  return obj;
}

// ==========================================
// HEALTH CHECK & LIVE MONGODB TABLE VIEWER (/db)
// ==========================================
const COLLECTIONS = [
  { name: 'users', model: User, select: '-password' },
  { name: 'pets', model: Pet },
  { name: 'adoptions', model: Adoption },
  { name: 'visits', model: Visit },
  { name: 'rescues', model: Rescue },
  { name: 'donations', model: Donation },
  { name: 'expenses', model: Expense },
  { name: 'paymentmethods', model: PaymentMethod },
  { name: 'settings', model: Setting },
  { name: 'messages', model: Message },
  { name: 'notifications', model: Notification },
  { name: 'activitylogs', model: ActivityLog },
  { name: 'shopproducts', model: ShopProduct },
  { name: 'shoporders', model: ShopOrder },
];

app.get('/api/db', async (_req, res) => {
  try {
    const collections = {};
    for (const col of COLLECTIONS) {
      const query = col.model.find({}).sort({ _id: -1 }).limit(200);
      if (col.select) query.select(col.select);
      const docs = await query.lean();
      collections[col.name] = docs;
    }
    const info = getDbInfo();
    res.json({
      uri: `${info.mode === 'atlas' ? '☁️ Atlas' : '💻 Local'} — ${info.uri}`,
      database: mongoose.connection.name || 'pet_shelter',
      collections,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/db', (_req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MongoDB Explorer — pet_shelter</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; background: #fffbf0; color: #3a2e28; }
    header { background: linear-gradient(135deg, #e67e22, #f39c12); color: #fff; padding: 18px 28px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
    header h1 { font-size: 1.35rem; }
    .uri-pill { background: rgba(255,255,255,0.2); padding: 6px 12px; border-radius: 999px; font-family: Consolas, monospace; font-size: 0.85rem; }
    .layout { display: grid; grid-template-columns: 230px 1fr; min-height: calc(100vh - 68px); }
    aside { background: #fff; border-right: 1px solid #f0e4d4; padding: 16px; }
    aside h2 { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 1px; color: #8c7a6b; margin-bottom: 10px; }
    .col-btn { width: 100%; text-align: left; background: none; border: none; padding: 10px 12px; border-radius: 10px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; font-weight: 600; color: #4a3b32; margin-bottom: 4px; }
    .col-btn:hover { background: #fff5e8; }
    .col-btn.active { background: #e67e22; color: #fff; }
    .count { font-size: 0.78rem; background: rgba(0,0,0,0.08); padding: 2px 8px; border-radius: 999px; }
    .col-btn.active .count { background: rgba(255,255,255,0.25); }
    main { padding: 24px; overflow-x: auto; }
    .toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; gap: 12px; flex-wrap: wrap; }
    .refresh-btn { background: #e67e22; color: #fff; border: none; padding: 8px 18px; border-radius: 999px; font-weight: 700; cursor: pointer; }
    .refresh-btn:hover { background: #cf6d17; }
    .table-box { background: #fff; border-radius: 14px; box-shadow: 0 8px 25px rgba(0,0,0,0.06); overflow-x: auto; border: 1px solid #f0e4d4; }
    table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
    th { background: #faf4ea; text-align: left; padding: 11px 14px; font-size: 0.76rem; text-transform: uppercase; letter-spacing: 0.5px; color: #7a6a60; border-bottom: 1px solid #eee; white-space: nowrap; }
    td { padding: 10px 14px; border-bottom: 1px solid #f4efe8; max-width: 320px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    tr:hover td { background: #fffaf3; }
    .empty { padding: 40px; text-align: center; color: #8c7a6b; }
    @media (max-width: 768px) { .layout { grid-template-columns: 1fr; } aside { border-right: none; border-bottom: 1px solid #f0e4d4; } }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>🍃 MongoDB Live Explorer — <span id="db-name">pet_shelter</span></h1>
    </div>
    <div class="uri-pill" id="db-uri">mongodb://127.0.0.1:27017/pet_shelter</div>
  </header>
  <div class="layout">
    <aside>
      <h2>Collections</h2>
      <div id="col-list">Loading...</div>
    </aside>
    <main>
      <div class="toolbar">
        <h2 id="active-title">Collection</h2>
        <button class="refresh-btn" onclick="loadDB()">↻ Refresh Live Data</button>
      </div>
      <div class="table-box" id="table-container">
        <div class="empty">Loading MongoDB collections...</div>
      </div>
    </main>
  </div>
  <script>
    let dbData = null;
    let activeCol = 'users';

    function esc(val) {
      if (val === null || val === undefined) return '';
      const str = typeof val === 'object' ? JSON.stringify(val) : String(val);
      return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    }

    function render() {
      if (!dbData) return;
      document.getElementById('db-name').textContent = dbData.database;
      document.getElementById('db-uri').textContent = dbData.uri;

      const names = Object.keys(dbData.collections);
      if (!names.includes(activeCol)) activeCol = names[0];

      document.getElementById('col-list').innerHTML = names.map(name =>
        '<button class="col-btn ' + (name === activeCol ? 'active' : '') + '" onclick="selectCol(\\'' + name + '\\')">' +
        '<span>' + name + '</span><span class="count">' + dbData.collections[name].length + '</span></button>'
      ).join('');

      const rows = dbData.collections[activeCol] || [];
      document.getElementById('active-title').textContent = activeCol + ' (' + rows.length + ' documents)';

      if (!rows.length) {
        document.getElementById('table-container').innerHTML = '<div class="empty">No documents in ' + activeCol + ' yet.</div>';
        return;
      }

      const keys = [...new Set(rows.flatMap(r => Object.keys(r)).filter(k => k !== '__v'))];
      let html = '<table><thead><tr>' + keys.map(k => '<th>' + esc(k) + '</th>').join('') + '</tr></thead><tbody>';
      for (const row of rows) {
        html += '<tr>' + keys.map(k => '<td title="' + esc(row[k]) + '">' + esc(row[k]) + '</td>').join('') + '</tr>';
      }
      html += '</tbody></table>';
      document.getElementById('table-container').innerHTML = html;
    }

    window.selectCol = function(name) { activeCol = name; render(); };

    window.loadDB = async function() {
      const res = await fetch('/api/db');
      dbData = await res.json();
      render();
    };

    loadDB();
  </script>
</body>
</html>`);
});

app.get('/api/health', async (_req, res) => {
  const ready = mongoose.connection.readyState === 1;
      const counts = ready
    ? {
        users: await User.countDocuments(),
        pets: await Pet.countDocuments(),
        adoptions: await Adoption.countDocuments(),
        rescues: await Rescue.countDocuments(),
        donations: await Donation.countDocuments(),
        expenses: await Expense.countDocuments(),
        messages: await Message.countDocuments(),
        activity_logs: await ActivityLog.countDocuments(),
        shop_products: await ShopProduct.countDocuments(),
        shop_orders: await ShopOrder.countDocuments(),
      }
    : null;
  res.json({ status: ready ? 'ok' : 'disconnected', database: 'mongodb', connection: getDbInfo(), counts });
});

// ==========================================
// AUTH ROUTES (/api/auth.php)
// ==========================================
app.all('/api/auth.php', async (req, res) => {
  const action = req.query.action || '';

  try {
    if (action === 'check_session') {
      if (req.user) {
        return res.json({ loggedIn: true, user: req.user });
      }
      return res.json({ loggedIn: false });
    }

    if (action === 'register' && req.method === 'POST') {
      const name = (req.body.name || '').trim();
      const email = (req.body.email || '').trim().toLowerCase();
      const password = req.body.password || '';

      if (!name || !email || !password) {
        return res.json({ success: false, error: 'All fields are required.' });
      }
      if (password.length < 6) {
        return res.json({ success: false, error: 'Password must be at least 6 characters.' });
      }

      const exists = await User.findOne({ email });
      if (exists) {
        return res.json({ success: false, error: 'An account with this email already exists.' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const created = await User.create({
        name,
        email,
        password: hashedPassword,
        role: 'user',
      });

      await logActivity(created._id, 'register', `New user registered: ${name}`);
      return res.json({
        success: true,
        user: { id: created._id.toString(), name: created.name, email: created.email, role: created.role },
      });
    }

    if (action === 'login' && req.method === 'POST') {
      const email = (req.body.email || '').trim().toLowerCase();
      const password = req.body.password || '';

      const user = await User.findOne({ email });
      if (!user) {
        return res.json({ success: false, error: 'User not registered', code: 'USER_NOT_FOUND' });
      }

      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        return res.json({ success: false, error: 'Incorrect password', code: 'INVALID_PASSWORD' });
      }

      setAuthCookie(res, user);
      await logActivity(user._id, 'login', `${user.name} (${user.role}) logged in`);

      return res.json({
        success: true,
        role: user.role,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone || '',
          address: user.address || '',
        },
      });
    }

    if (action === 'verify_staff_key' && req.method === 'POST') {
      const code = String(req.body.code || '').trim();
      const expected = String(process.env.STAFF_ACCESS_CODE || '10017');
      if (code === expected) {
        return res.json({ success: true });
      }
      return res.json({ success: false, error: 'Incorrect 5-digit Security Code.' });
    }

    if (action === 'update_profile' && req.method === 'POST') {
      if (!req.user) return res.json({ success: false, error: 'Unauthorized' });
      const name = (req.body.name || '').trim();
      if (!name) return res.json({ success: false, error: 'Name cannot be empty.' });
      const updated = await User.findByIdAndUpdate(
        req.user.id,
        {
          name,
          phone: (req.body.phone || '').trim(),
          address: (req.body.address || '').trim(),
        },
        { new: true }
      ).select('-password');
      await logActivity(req.user.id, 'profile_update', `Updated profile for ${name}`);
      return res.json({
        success: true,
        user: {
          id: updated._id.toString(),
          name: updated.name,
          email: updated.email,
          role: updated.role,
          phone: updated.phone || '',
          address: updated.address || '',
        },
      });
    }

    if (action === 'change_password' && req.method === 'POST') {
      if (!req.user) return res.json({ success: false, error: 'Unauthorized' });
      const { currentPassword, newPassword } = req.body;
      if (!currentPassword || !newPassword || newPassword.length < 6) {
        return res.json({ success: false, error: 'New password must be at least 6 characters.' });
      }
      const user = await User.findById(req.user.id);
      const ok = await bcrypt.compare(currentPassword, user.password);
      if (!ok) return res.json({ success: false, error: 'Current password is incorrect.' });
      user.password = await bcrypt.hash(newPassword, 10);
      await user.save();
      await logActivity(req.user.id, 'password_change', 'Changed account password');
      return res.json({ success: true });
    }

    if (action === 'forgot_password' && req.method === 'POST') {
      const email = (req.body.email || '').trim().toLowerCase();
      const user = await User.findOne({ email });
      if (!user) return res.json({ success: false, error: 'No account found with that email.' });
      const code = String(Math.floor(100000 + Math.random() * 900000));
      user.reset_code = code;
      user.reset_expires = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();
      return res.json({ success: true, demo_code: code });
    }

    if (action === 'reset_password' && req.method === 'POST') {
      const email = (req.body.email || '').trim().toLowerCase();
      const code = String(req.body.code || '').trim();
      const newPassword = req.body.newPassword || '';
      if (newPassword.length < 6) {
        return res.json({ success: false, error: 'Password must be at least 6 characters.' });
      }
      const user = await User.findOne({ email });
      if (!user || !user.reset_code || user.reset_code !== code) {
        return res.json({ success: false, error: 'Invalid verification code.' });
      }
      if (user.reset_expires && user.reset_expires < new Date()) {
        return res.json({ success: false, error: 'Verification code has expired. Request a new one.' });
      }
      user.password = await bcrypt.hash(newPassword, 10);
      user.reset_code = null;
      user.reset_expires = null;
      await user.save();
      await logActivity(user._id, 'password_reset', 'Reset password via verification code');
      return res.json({ success: true });
    }

    if (action === 'logout') {
      if (req.user) {
        await logActivity(req.user.id, 'logout', `${req.user.name} logged out`);
      }
      res.clearCookie(COOKIE_NAME, { path: '/' });
      return res.json({ success: true });
    }

    return res.json({ success: false, error: 'Invalid auth action' });
  } catch (err) {
    console.error('[auth.php]', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// PETS ROUTES (/api/pets.php)
// ==========================================
app.get('/api/pets.php', async (req, res) => {
  try {
    const showAll = req.query.all === '1';
    const onlyAdopted = req.query.adopted === '1';
    const filter = onlyAdopted ? { status: 'adopted' } : showAll ? {} : { status: 'available' };
    const pets = await Pet.find(filter).sort({ updated_at: -1, created_at: -1 }).lean();
    res.json(pets.map(serializeDoc));
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/pets.php', uploadFields, async (req, res) => {
  try {
    if (!req.user) return res.json({ success: false, error: 'Please log in first.' });

    const action = req.query.action || req.body.action;
    const mainFile = req.files?.image?.[0] || null;
    const galleryFiles = req.files?.gallery || [];
    const uploadedImage = getUploadedImageUrl(mainFile);
    const uploadedGallery = galleryFiles.map(getUploadedImageUrl).filter(Boolean);

    const toBool = (val, fallback = true) => {
      if (val === undefined || val === null || val === '') return fallback;
      return val === true || val === 'true' || val === '1';
    };

    if (action === 'update' || req.body.id) {
      const pet = await Pet.findById(req.body.id);
      if (!pet) return res.json({ success: false, error: 'Pet not found.' });

      pet.name = req.body.name ?? pet.name;
      pet.type = req.body.type ?? pet.type;
      pet.age = req.body.age ?? pet.age;
      pet.gender = req.body.gender ?? pet.gender;
      pet.size = req.body.size ?? pet.size;
      pet.neutered = toBool(req.body.neutered, pet.neutered);
      pet.good_with_kids = toBool(req.body.good_with_kids, pet.good_with_kids);
      pet.good_with_pets = toBool(req.body.good_with_pets, pet.good_with_pets);
      pet.description = req.body.description ?? pet.description;
      pet.history = req.body.history ?? pet.history;
      pet.food_habit = req.body.food_habit ?? pet.food_habit;
      pet.health_status = req.body.health_status ?? pet.health_status;
      pet.vaccine_status = req.body.vaccine_status ?? pet.vaccine_status;
      pet.status = req.body.status ?? pet.status;
      if (uploadedImage) pet.image = uploadedImage;
      if (uploadedGallery.length > 0) {
        pet.gallery = [pet.image, ...uploadedGallery].filter(Boolean);
      }

      await pet.save();
      await logActivity(req.user.id, 'pet_update', `Updated pet profile: ${pet.name}`);
      return res.json({ success: true, pet: serializeDoc(pet) });
    }

    const primaryImg = uploadedImage || req.body.image || '/images/dog_1.webp';
    const created = await Pet.create({
      name: req.body.name || 'Unnamed Pet',
      type: req.body.type || 'Dog',
      age: req.body.age || 'Unknown',
      gender: req.body.gender || 'Unknown',
      size: req.body.size || 'Medium',
      neutered: toBool(req.body.neutered, true),
      good_with_kids: toBool(req.body.good_with_kids, true),
      good_with_pets: toBool(req.body.good_with_pets, true),
      image: primaryImg,
      gallery: [primaryImg, ...uploadedGallery].filter(Boolean),
      description: req.body.description || '',
      history: req.body.history || 'Submitted via Paws Shelter',
      food_habit: req.body.food_habit || 'Standard diet',
      health_status: req.body.health_status || 'green',
      vaccine_status: req.body.vaccine_status || 'Fully Vaccinated',
      status: 'available',
      added_by: req.user.id,
    });

    await logActivity(req.user.id, 'pet_add', `Added pet: ${created.name} (${created.type})`);
    return res.json({ success: true, pet: serializeDoc(created) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/pets.php', async (req, res) => {
  try {
    if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'volunteer')) {
      return res.json({ success: false, error: 'Unauthorized' });
    }
    const pet = await Pet.findByIdAndDelete(req.query.id);
    if (pet) {
      await logActivity(req.user.id, 'pet_delete', `Removed pet: ${pet.name}`);
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// ADOPTIONS ROUTES (/api/adoptions.php)
// ==========================================
app.all('/api/adoptions.php', async (req, res) => {
  const action = req.query.action || '';

  try {
    if (action === 'submit' && req.method === 'POST') {
      if (!req.user) return res.json({ success: false, error: 'Unauthorized' });

      const pet = await Pet.findById(req.body.pet_id);
      if (!pet) return res.json({ success: false, error: 'Pet not found' });

      const existing = await Adoption.findOne({
        user_id: req.user.id,
        pet_id: pet._id,
        adoption_status: 'pending',
      });
      if (existing) {
        return res.json({
          success: false,
          error: 'You already have a pending adoption request for this pet.',
        });
      }

      const adoption = await Adoption.create({
        user_id: req.user.id,
        pet_id: pet._id,
        experience: req.body.experience || '',
        other_pets: req.body.other_pets || 'None',
        financial_status: req.body.financial_status || '',
        adoption_status: 'pending',
      });

      await logActivity(req.user.id, 'adoption_submit', `Submitted adoption application for ${pet.name}`);
      return res.json({ success: true, adoption: serializeDoc(adoption) });
    }

    const formatAdoptions = (docs) =>
      docs.map((a) => ({
        id: a._id.toString(),
        user_id: a.user_id?._id?.toString?.() || '',
        pet_id: a.pet_id?._id?.toString?.() || '',
        user_name: a.user_id?.name || 'Unknown User',
        email: a.user_id?.email || '',
        pet_name: a.pet_id?.name || 'Unknown Pet',
        pet_type: a.pet_id?.type || '',
        pet_image: a.pet_id?.image || '/images/dog_1.webp',
        experience: a.experience,
        other_pets: a.other_pets,
        financial_status: a.financial_status,
        adoption_status: a.adoption_status,
        submission_date: a.submission_date,
      }));

    if (action === 'list_pending') {
      if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'volunteer')) {
        return res.json([]);
      }
      const list = await Adoption.find({ adoption_status: 'pending' })
        .populate('user_id', 'name email')
        .populate('pet_id', 'name type image')
        .sort({ submission_date: -1 })
        .lean();
      return res.json(formatAdoptions(list));
    }

    if (action === 'list_mine') {
      if (!req.user) return res.json([]);
      const list = await Adoption.find({ user_id: req.user.id })
        .populate('user_id', 'name email')
        .populate('pet_id', 'name type image')
        .sort({ submission_date: -1 })
        .lean();
      return res.json(formatAdoptions(list));
    }

    if (action === 'list_all') {
      const list = await Adoption.find({})
        .populate('user_id', 'name email')
        .populate('pet_id', 'name type image')
        .sort({ submission_date: -1 })
        .lean();
      return res.json(formatAdoptions(list));
    }

    if (action === 'approve' && req.method === 'POST') {
      if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'volunteer')) {
        return res.json({ success: false, error: 'Unauthorized' });
      }
      const { id, pet_id } = req.body;
      const approved = await Adoption.findByIdAndUpdate(id, { adoption_status: 'approved' }, { new: true });
      await Adoption.updateMany(
        { pet_id, _id: { $ne: id }, adoption_status: 'pending' },
        { adoption_status: 'rejected' }
      );
      const pet = await Pet.findByIdAndUpdate(pet_id, { status: 'adopted' }, { new: true });
      await logActivity(req.user.id, 'adoption_approve', `Approved adoption for ${pet?.name || 'pet'}`);
      if (approved) {
        await createNotification(
          approved.user_id,
          'Adoption Approved! 🎉',
          `Congratulations! Your adoption application for ${pet?.name || 'your pet'} has been approved.`,
          'adoption',
          '/dashboard'
        );
      }
      return res.json({ success: true });
    }

    if (action === 'reject' && req.method === 'POST') {
      if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'volunteer')) {
        return res.json({ success: false, error: 'Unauthorized' });
      }
      const rejected = await Adoption.findByIdAndUpdate(
        req.body.id,
        { adoption_status: 'rejected' },
        { new: true }
      ).populate('pet_id', 'name');
      await logActivity(req.user.id, 'adoption_reject', `Rejected adoption request #${req.body.id}`);
      if (rejected) {
        await createNotification(
          rejected.user_id,
          'Adoption Update',
          `Your adoption application for ${rejected.pet_id?.name || 'the pet'} was not selected this time.`,
          'adoption',
          '/dashboard'
        );
      }
      return res.json({ success: true });
    }

    return res.json({ success: false, error: 'Invalid adoption action' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// SETTINGS ROUTES (/api/settings.php)
// ==========================================
app.get('/api/settings.php', async (_req, res) => {
  try {
    let settings = await Setting.findOne({ key: 'main' }).lean();
    if (!settings) {
      settings = await Setting.create({ key: 'main' });
    }
    res.json(serializeDoc(settings));
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/settings.php', async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.json({ success: false, error: 'Unauthorized' });
    }
    const updated = await Setting.findOneAndUpdate(
      { key: 'main' },
      {
        contact_email: req.body.contact_email ?? '',
        contact_phone: req.body.contact_phone ?? '',
        shelter_location: req.body.shelter_location ?? '',
        about_text: req.body.about_text ?? '',
        founder_name: req.body.founder_name ?? '',
      },
      { new: true, upsert: true }
    );
    await logActivity(req.user.id, 'settings_update', 'Updated shelter settings');
    res.json({ success: true, settings: serializeDoc(updated) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// MISC ROUTES (/api/misc.php)
// ==========================================
app.all('/api/misc.php', upload.single('image'), async (req, res) => {
  const type = req.query.type || '';
  const action = req.query.action || '';

  try {
    // --- DONATIONS ---
    if (type === 'donation') {
      if (req.method === 'GET') {
        const [donations, expenses] = await Promise.all([
          Donation.find({}).populate('user_id', 'name').sort({ donation_date: -1 }).lean(),
          Expense.find({}).populate('requested_by', 'name').sort({ expense_date: -1 }).lean(),
        ]);
        const totalDonations = donations.reduce((s, d) => s + Number(d.amount || 0), 0);
        const totalExpenses = expenses
          .filter((e) => e.status === 'approved')
          .reduce((s, e) => s + Number(e.amount || 0), 0);

        return res.json({
          balance: Number((totalDonations - totalExpenses).toFixed(2)),
          total_donations: Number(totalDonations.toFixed(2)),
          total_expenses: Number(totalExpenses.toFixed(2)),
          donations: donations.map((d) => ({
            id: d._id.toString(),
            donor_name: d.donor_name || d.user_id?.name || 'Supporter',
            amount: d.amount,
            payment_method: d.payment_method,
            donation_date: d.donation_date,
          })),
          expenses: expenses.map((e) => ({
            id: e._id.toString(),
            description: e.description,
            amount: e.amount,
            status: e.status,
            requester_name: e.requested_by?.name || 'Staff',
            expense_date: e.expense_date,
          })),
        });
      }

      if (req.method === 'POST') {
        if (!req.user) return res.json({ success: false, error: 'Please log in to donate.' });
        const amount = Number(req.body.amount);
        if (!amount || amount <= 0) {
          return res.json({ success: false, error: 'Please enter a valid donation amount.' });
        }
        const created = await Donation.create({
          user_id: req.user.id,
          donor_name: req.user.name,
          amount,
          payment_method: req.body.payment_method || 'Card',
        });
        await logActivity(req.user.id, 'donation', `Donated $${amount.toFixed(2)} via ${created.payment_method}`);
        return res.json({ success: true, donation: serializeDoc(created) });
      }
    }

    // --- EXPENSES ---
    if (type === 'expense' && req.method === 'POST') {
      if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'volunteer')) {
        return res.json({ success: false, error: 'Unauthorized' });
      }
      const amount = Number(req.body.amount);
      if (!amount || amount <= 0) return res.json({ success: false, error: 'Enter a valid amount.' });

      const status = req.user.role === 'admin' ? 'approved' : 'pending';
      const exp = await Expense.create({
        description: req.body.description || 'Shelter Expense',
        amount,
        status,
        requested_by: req.user.id,
      });
      await logActivity(
        req.user.id,
        status === 'approved' ? 'expense_record' : 'expense_request',
        `${status === 'approved' ? 'Recorded' : 'Requested'} $${amount.toFixed(2)}: ${exp.description}`
      );
      return res.json({ success: true, expense: serializeDoc(exp) });
    }

    if (type === 'expense_requests') {
      if (!req.user) return res.json([]);
      const filter = req.user.role === 'volunteer' ? { requested_by: req.user.id } : { status: 'pending' };
      const list = await Expense.find(filter)
        .populate('requested_by', 'name')
        .sort({ expense_date: -1 })
        .lean();
      return res.json(
        list.map((e) => ({
          id: e._id.toString(),
          description: e.description,
          amount: e.amount,
          status: e.status,
          requester_name: e.requested_by?.name || 'Volunteer',
          expense_date: e.expense_date,
        }))
      );
    }

    if (type === 'expense_action' && req.method === 'POST') {
      if (!req.user || req.user.role !== 'admin') {
        return res.json({ success: false, error: 'Unauthorized' });
      }
      const status = req.body.status === 'approved' ? 'approved' : 'rejected';
      const exp = await Expense.findByIdAndUpdate(req.body.id, { status }, { new: true });
      if (!exp) return res.json({ success: false, error: 'Expense not found' });
      await logActivity(req.user.id, `expense_${status}`, `${status} expense ($${exp.amount}): ${exp.description}`);
      return res.json({ success: true });
    }

    // --- PAYMENT METHODS ---
    if (type === 'payment_methods') {
      if (!req.user) return res.json([]);
      if (req.method === 'GET') {
        const methods = await PaymentMethod.find({ user_id: req.user.id }).sort({ created_at: -1 }).lean();
        return res.json(methods.map(serializeDoc));
      }
      if (req.method === 'POST') {
        const pm = await PaymentMethod.create({
          user_id: req.user.id,
          type: req.body.type || 'card',
          provider: req.body.provider || 'Card',
          display_info: req.body.display_info || 'Saved method',
        });
        return res.json({ success: true, method: serializeDoc(pm) });
      }
      if (req.method === 'DELETE') {
        await PaymentMethod.findOneAndDelete({ _id: req.query.id, user_id: req.user.id });
        return res.json({ success: true });
      }
    }

    // --- FAVORITES ---
    if (type === 'favorites') {
      if (!req.user) return res.json({ success: false, favorites: [] });
      if (req.method === 'GET') {
        const user = await User.findById(req.user.id).populate('favorites').lean();
        const favPets = (user?.favorites || []).map(serializeDoc);
        return res.json({ success: true, favorites: favPets.map((p) => p.id), pets: favPets });
      }
      if (req.method === 'POST') {
        const petId = req.body.pet_id;
        const user = await User.findById(req.user.id);
        if (!user) return res.json({ success: false, error: 'User not found' });
        const exists = user.favorites.some((fid) => fid.toString() === String(petId));
        if (exists) {
          user.favorites = user.favorites.filter((fid) => fid.toString() !== String(petId));
        } else {
          user.favorites.push(petId);
        }
        await user.save();
        return res.json({
          success: true,
          favorited: !exists,
          favorites: user.favorites.map((f) => f.toString()),
        });
      }
    }

    // --- MEET-AND-GREET VISITS ---
    if (type === 'visits') {
      if (!req.user) return res.json([]);
      if (req.method === 'GET') {
        const isStaff = req.user.role === 'admin' || req.user.role === 'volunteer';
        const filter = isStaff ? {} : { user_id: req.user.id };
        const visits = await Visit.find(filter)
          .populate('user_id', 'name email')
          .populate('pet_id', 'name type image')
          .sort({ created_at: -1 })
          .lean();
        return res.json(
          visits.map((v) => ({
            id: v._id.toString(),
            user_name: v.user_id?.name || 'User',
            email: v.user_id?.email || '',
            pet_id: v.pet_id?._id?.toString?.() || '',
            pet_name: v.pet_id?.name || 'Pet',
            pet_type: v.pet_id?.type || '',
            visit_date: v.visit_date,
            visit_time: v.visit_time,
            notes: v.notes,
            status: v.status,
            created_at: v.created_at,
          }))
        );
      }

      if (action === 'book' && req.method === 'POST') {
        const { pet_id, visit_date, visit_time, notes } = req.body;
        if (!pet_id || !visit_date || !visit_time) {
          return res.json({ success: false, error: 'Please choose a date and time slot.' });
        }
        const pet = await Pet.findById(pet_id);
        if (!pet) return res.json({ success: false, error: 'Pet not found.' });
        const visit = await Visit.create({
          user_id: req.user.id,
          pet_id,
          visit_date,
          visit_time,
          notes: notes || '',
          status: 'pending',
        });
        await logActivity(req.user.id, 'visit_book', `Scheduled visit for ${pet.name} on ${visit_date} at ${visit_time}`);
        await notifyStaff(
          'New Meet & Greet Request 📅',
          `${req.user.name} requested to visit ${pet.name} on ${visit_date} (${visit_time}).`,
          'visit',
          '/admin/adoptions'
        );
        return res.json({ success: true, visit: serializeDoc(visit) });
      }

      if (action === 'update_status' && req.method === 'POST') {
        if (req.user.role !== 'admin' && req.user.role !== 'volunteer') {
          return res.json({ success: false, error: 'Unauthorized' });
        }
        const visit = await Visit.findByIdAndUpdate(
          req.body.id,
          { status: req.body.status },
          { new: true }
        ).populate('pet_id', 'name');
        if (!visit) return res.json({ success: false, error: 'Visit not found' });
        await logActivity(req.user.id, 'visit_update', `Marked visit for ${visit.pet_id?.name || 'pet'} as ${visit.status}`);
        await createNotification(
          visit.user_id,
          `Visit ${visit.status.toUpperCase()} 📅`,
          `Your meet & greet for ${visit.pet_id?.name || 'your pet'} on ${visit.visit_date} is now ${visit.status}.`,
          'visit',
          '/dashboard'
        );
        return res.json({ success: true });
      }
    }

    // --- IN-APP NOTIFICATIONS ---
    if (type === 'notifications') {
      if (!req.user) return res.json({ notifications: [], unread_count: 0 });
      if (req.method === 'GET') {
        const list = await Notification.find({ user_id: req.user.id })
          .sort({ created_at: -1 })
          .limit(30)
          .lean();
        const unreadCount = list.filter((n) => !n.is_read).length;
        return res.json({ notifications: list.map(serializeDoc), unread_count: unreadCount });
      }
      if (action === 'mark_read' && req.method === 'POST') {
        if (req.body.id) {
          await Notification.findOneAndUpdate({ _id: req.body.id, user_id: req.user.id }, { is_read: true });
        } else {
          await Notification.updateMany({ user_id: req.user.id, is_read: false }, { is_read: true });
        }
        return res.json({ success: true });
      }
    }

    // --- MY RESCUES (USER TRACKER) ---
    if (type === 'my_rescues') {
      if (!req.user) return res.json([]);
      const list = await Rescue.find({ user_id: req.user.id }).sort({ report_date: -1 }).lean();
      return res.json(list.map(serializeDoc));
    }

    // --- RESCUES ---
    if (type === 'rescue') {
      if (req.method === 'GET') {
        if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'volunteer')) {
          return res.json([]);
        }
        const rescues = await Rescue.find({ status: { $in: ['reported', 'in_progress'] } })
          .sort({ report_date: -1 })
          .lean();
        return res.json(rescues.map(serializeDoc));
      }

      if (req.method === 'POST') {
        if (action === 'in_progress') {
          if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'volunteer')) {
            return res.json({ success: false, error: 'Unauthorized' });
          }
          const rescue = await Rescue.findByIdAndUpdate(
            req.body.id,
            { status: 'in_progress' },
            { new: true }
          );
          if (!rescue) return res.json({ success: false, error: 'Rescue report not found.' });
          await logActivity(req.user.id, 'rescue_dispatch', `Rescue team dispatched for ${rescue.name}`);
          await createNotification(
            rescue.user_id,
            'Rescue Team Dispatched 🚐',
            `Our team is on the way to rescue ${rescue.name} at ${rescue.location}.`,
            'rescue',
            '/dashboard'
          );
          return res.json({ success: true, message: 'Marked as In Progress & reporter notified!' });
        }

        if (action === 'approve') {
          if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'volunteer')) {
            return res.json({ success: false, error: 'Unauthorized' });
          }
          const rescue = await Rescue.findById(req.body.id);
          if (!rescue) return res.json({ success: false, error: 'Rescue report not found.' });

          rescue.status = 'rescued';
          await rescue.save();

          const createdPet = await Pet.create({
            name: rescue.name || 'Rescued Friend',
            type: rescue.type || 'Animal',
            age: 'Unknown',
            image: rescue.image || '/images/dog_1.webp',
            gallery: [rescue.image || '/images/dog_1.webp'],
            description: rescue.description || 'Recently rescued and now safe at Paws Shelter.',
            history: `Rescued from ${rescue.location}`,
            food_habit: 'Shelter care diet',
            health_status: 'yellow',
            vaccine_status: 'Partially Vaccinated',
            status: 'available',
            added_by: req.user.id,
          });
          await logActivity(req.user.id, 'rescue_approve', `Approved rescue & created pet profile: ${createdPet.name}`);
          await createNotification(
            rescue.user_id,
            'Rescue Completed! 🐾',
            `${createdPet.name} has been safely rescued and added to our shelter catalog!`,
            'rescue',
            '/adopt'
          );
          return res.json({ success: true, message: 'Rescue approved and pet profile created!' });
        }

        if (action === 'reject') {
          if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'volunteer')) {
            return res.json({ success: false, error: 'Unauthorized' });
          }
          const rescue = await Rescue.findByIdAndUpdate(req.body.id, { status: 'rejected' }, { new: true });
          await logActivity(req.user.id, 'rescue_reject', `Dismissed rescue report #${req.body.id}`);
          if (rescue) {
            await createNotification(
              rescue.user_id,
              'Rescue Report Update',
              `Your rescue report for ${rescue.name} was closed by shelter staff.`,
              'rescue',
              '/dashboard'
            );
          }
          return res.json({ success: true, message: 'Rescue report dismissed.' });
        }

        // Report new rescue
        if (!req.user) return res.json({ success: false, error: 'Please log in to report a rescue.' });
        const uploadedImage = getUploadedImageUrl(req.file) || '/images/dog_1.webp';
        const created = await Rescue.create({
          user_id: req.user.id,
          reporter_name: req.body.reporter_name || req.user.name,
          reporter_address: req.body.reporter_address || '',
          name: req.body.name || 'Stray Animal',
          type: req.body.type || 'Dog',
          image: uploadedImage,
          location: req.body.location || 'Unknown Location',
          description: req.body.description || '',
          condition_desc: req.body.condition_desc || 'Needs attention',
          status: 'reported',
        });
        await logActivity(req.user.id, 'rescue_report', `Reported rescue: ${created.name} at ${created.location}`);
        await notifyStaff(
          'Urgent Rescue Alert 🚑',
          `${req.user.name} reported ${created.name} (${created.type}) at ${created.location}.`,
          'rescue',
          '/admin/rescues'
        );
        return res.json({ success: true, rescue: serializeDoc(created) });
      }
    }

    // --- VOLUNTEERS ---
    if (type === 'public_volunteers') {
      const volunteers = await User.find({ role: 'volunteer' })
        .select('-password')
        .sort({ created_at: -1 })
        .lean();
      return res.json(volunteers.map(serializeDoc));
    }

    if (type === 'create_volunteer' && req.method === 'POST') {
      if (!req.user || req.user.role !== 'admin') {
        return res.json({ success: false, error: 'Unauthorized' });
      }
      const email = (req.body.email || '').trim().toLowerCase();
      if (!req.body.name || !email || !req.body.password) {
        return res.json({ success: false, error: 'Name, email, and password are required.' });
      }
      const exists = await User.findOne({ email });
      if (exists) return res.json({ success: false, error: 'Email already exists.' });

      const hashedPassword = await bcrypt.hash(req.body.password, 10);
      const vol = await User.create({
        name: req.body.name.trim(),
        email,
        password: hashedPassword,
        role: 'volunteer',
        age: Number(req.body.age) || 22,
        gender: req.body.gender || 'Not Specified',
      });
      await logActivity(req.user.id, 'volunteer_add', `Added volunteer: ${vol.name}`);
      return res.json({ success: true, volunteer: serializeDoc(vol) });
    }

    if (type === 'remove_volunteer' && req.method === 'POST') {
      if (!req.user || req.user.role !== 'admin') {
        return res.json({ success: false, error: 'Unauthorized' });
      }
      const removed = await User.findOneAndDelete({ _id: req.body.id, role: 'volunteer' });
      if (removed) {
        await logActivity(req.user.id, 'volunteer_remove', `Removed volunteer: ${removed.name}`);
      }
      return res.json({ success: true });
    }

    // --- SHOP WORKERS (ADMIN-MANAGED, NO SELF-REGISTRATION) ---
    if (type === 'public_workers') {
      if (!req.user || req.user.role !== 'admin') return res.json([]);
      const workers = await User.find({ role: 'worker' }).select('-password').sort({ created_at: -1 }).lean();
      return res.json(workers.map(serializeDoc));
    }

    if (type === 'create_worker' && req.method === 'POST') {
      if (!req.user || req.user.role !== 'admin') {
        return res.json({ success: false, error: 'Unauthorized' });
      }
      const email = (req.body.email || '').trim().toLowerCase();
      if (!req.body.name || !email || !req.body.password) {
        return res.json({ success: false, error: 'Name, email, and password are required.' });
      }
      const exists = await User.findOne({ email });
      if (exists) return res.json({ success: false, error: 'Email already exists.' });

      const hashedPassword = await bcrypt.hash(req.body.password, 10);
      const worker = await User.create({
        name: req.body.name.trim(),
        email,
        password: hashedPassword,
        role: 'worker',
        age: Number(req.body.age) || 24,
        gender: req.body.gender || 'Not Specified',
      });
      await logActivity(req.user.id, 'worker_add', `Added Pet Shop worker: ${worker.name}`);
      return res.json({ success: true, worker: serializeDoc(worker) });
    }

    if (type === 'remove_worker' && req.method === 'POST') {
      if (!req.user || req.user.role !== 'admin') {
        return res.json({ success: false, error: 'Unauthorized' });
      }
      const removed = await User.findOneAndDelete({ _id: req.body.id, role: 'worker' });
      if (removed) {
        await logActivity(req.user.id, 'worker_remove', `Removed Pet Shop worker: ${removed.name}`);
      }
      return res.json({ success: true });
    }

    // --- ACTIVITY LOGS ---
    if (type === 'activity_logs') {
      if (!req.user || req.user.role !== 'admin') return res.json([]);
      const logs = await ActivityLog.find({})
        .populate('user_id', 'name role')
        .sort({ created_at: -1 })
        .limit(200)
        .lean();
      return res.json(
        logs.map((l) => ({
          id: l._id.toString(),
          action: l.action,
          details: l.details,
          created_at: l.created_at,
          user_name: l.user_id?.name || 'System',
          user_role: l.user_id?.role || 'system',
        }))
      );
    }

    return res.json({ success: false, error: `Unknown misc type: ${type}` });
  } catch (err) {
    console.error('[misc.php]', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// MESSAGES / LIVE CHAT ROUTES (/api/messages.php) — ALL STORED IN MONGODB
// ==========================================
app.all('/api/messages.php', async (req, res) => {
  if (!req.user) return res.json({ success: false, data: [], error: 'Unauthorized' });
  const action = req.query.action || '';

  try {
    if (action === 'get_users') {
      const filter =
        req.user.role === 'user'
          ? { role: { $in: ['admin', 'volunteer'] }, _id: { $ne: req.user.id } }
          : { _id: { $ne: req.user.id } };

      const users = await User.find(filter).select('name role').lean();
      const unreadAgg = await Message.aggregate([
        {
          $match: {
            receiver_id: new mongoose.Types.ObjectId(req.user.id),
            is_read: false,
          },
        },
        { $group: { _id: '$sender_id', count: { $sum: 1 } } },
      ]);
      const unreadMap = new Map(unreadAgg.map((r) => [r._id.toString(), r.count]));

      return res.json({
        success: true,
        data: users.map((u) => ({
          id: u._id.toString(),
          name: u.name,
          role: u.role,
          unread: unreadMap.get(u._id.toString()) || 0,
        })),
      });
    }

    if (action === 'get_conversation') {
      const otherId = req.query.user_id;
      if (!otherId || !mongoose.isValidObjectId(otherId)) {
        return res.json({ success: false, data: [], error: 'Valid User ID required' });
      }

      const msgs = await Message.find({
        $or: [
          { sender_id: req.user.id, receiver_id: otherId },
          { sender_id: otherId, receiver_id: req.user.id },
        ],
      })
        .populate('sender_id', 'name')
        .sort({ created_at: 1 })
        .lean();

      await Message.updateMany(
        { sender_id: otherId, receiver_id: req.user.id, is_read: false },
        { is_read: true }
      );

      return res.json({
        success: true,
        data: msgs.map((m) => ({
          id: m._id.toString(),
          sender_id: m.sender_id?._id?.toString?.() || m.sender_id?.toString?.() || '',
          receiver_id: m.receiver_id?.toString?.() || '',
          sender_name: m.sender_id?.name || 'User',
          message: m.message,
          is_read: m.is_read,
          created_at: m.created_at,
        })),
      });
    }

    if (action === 'send' && req.method === 'POST') {
      const { receiver_id, message } = req.body;
      const text = (message || '').trim();
      if (!receiver_id || !mongoose.isValidObjectId(receiver_id) || !text) {
        return res.json({ success: false, data: [], error: 'Missing message data' });
      }

      const created = await Message.create({
        sender_id: req.user.id,
        receiver_id,
        message: text,
        is_read: false,
      });

      await createNotification(
        receiver_id,
        `New message from ${req.user.name} 💬`,
        text.length > 70 ? `${text.slice(0, 70)}...` : text,
        'chat',
        ''
      );

      let autoReplySent = false;
      if (req.user.role === 'user') {
        await Message.create({
          sender_id: receiver_id,
          receiver_id: req.user.id,
          message: 'Thank you for your message! Our shelter team will connect with you shortly. 🐾',
          is_read: false,
        });
        autoReplySent = true;
      }

      return res.json({
        success: true,
        data: { message_id: created._id.toString(), auto_reply_sent: autoReplySent },
      });
    }

    if (action === 'check_unread') {
      const count = await Message.countDocuments({
        receiver_id: req.user.id,
        is_read: false,
      });
      return res.json({ success: true, data: { unread_count: count } });
    }

    return res.json({ success: false, data: [], error: 'Invalid messages action' });
  } catch (err) {
    console.error('[messages.php]', err);
    res.status(500).json({ success: false, data: [], error: err.message });
  }
});

// ==========================================
// PET SHOP ROUTES (/api/shop.php) — SEPARATED FROM SHELTER
// ==========================================
app.all('/api/shop.php', upload.single('image'), async (req, res) => {
  const action = req.query.action || '';

  try {
    if (action === 'list_products' && req.method === 'GET') {
      const products = await ShopProduct.find({}).sort({ category: 1, name: 1 }).lean();
      return res.json(products.map(serializeDoc));
    }

    if (action === 'save_product' && req.method === 'POST') {
      if (!req.user || (req.user.role !== 'worker' && req.user.role !== 'admin')) {
        return res.json({ success: false, error: 'Unauthorized — Worker or Admin required.' });
      }
      const uploadedImage = getUploadedImageUrl(req.file);
      const payload = {
        name: (req.body.name || '').trim(),
        category: (req.body.category || 'Food & Nutrition').trim(),
        pet_type: (req.body.pet_type || 'All Pets').trim(),
        price: Number(req.body.price) || 9.99,
        stock: Number(req.body.stock ?? 20),
        icon: req.body.icon || '🛍️',
        description: (req.body.description || '').trim(),
      };
      if (uploadedImage) {
        payload.image = uploadedImage;
      } else if (req.body.image && req.body.image.trim()) {
        payload.image = req.body.image.trim();
      }
      if (!payload.name) return res.json({ success: false, error: 'Product name is required.' });

      if (req.body.id) {
        const updated = await ShopProduct.findByIdAndUpdate(req.body.id, payload, { new: true });
        await logActivity(req.user.id, 'shop_product_update', `Updated shop item: ${payload.name}`);
        return res.json({ success: true, product: serializeDoc(updated) });
      }

      if (!payload.image) {
        payload.image = getDefaultProductImage(payload);
      }
      const created = await ShopProduct.create({ ...payload, added_by: req.user.id });
      await logActivity(req.user.id, 'shop_product_add', `Added shop item: ${payload.name}`);
      return res.json({ success: true, product: serializeDoc(created) });
    }

    if (action === 'delete_product' && req.method === 'POST') {
      if (!req.user || (req.user.role !== 'worker' && req.user.role !== 'admin')) {
        return res.json({ success: false, error: 'Unauthorized' });
      }
      const deleted = await ShopProduct.findByIdAndDelete(req.body.id);
      if (deleted) {
        await logActivity(req.user.id, 'shop_product_delete', `Removed shop item: ${deleted.name}`);
      }
      return res.json({ success: true });
    }

    if (action === 'checkout' && req.method === 'POST') {
      if (!req.user) return res.json({ success: false, error: 'Please sign in to complete your order.' });
      const { items, shipping_address, phone, payment_method } = req.body;
      if (!Array.isArray(items) || items.length === 0) {
        return res.json({ success: false, error: 'Your cart is empty.' });
      }
      if (!shipping_address || !shipping_address.trim()) {
        return res.json({ success: false, error: 'Please enter a delivery address.' });
      }

      let total = 0;
      const orderItems = [];
      for (const item of items) {
        const prod = await ShopProduct.findById(item.product_id);
        if (!prod) continue;
        const qty = Math.max(1, Number(item.quantity) || 1);
        total += prod.price * qty;
        orderItems.push({
          product_id: prod._id,
          name: prod.name,
          price: prod.price,
          quantity: qty,
          icon: prod.icon,
        });
        prod.stock = Math.max(0, prod.stock - qty);
        await prod.save();
      }

      if (orderItems.length === 0) {
        return res.json({ success: false, error: 'No valid items in order.' });
      }

      const order = await ShopOrder.create({
        user_id: req.user.id,
        customer_name: req.user.name,
        shipping_address: shipping_address.trim(),
        phone: (phone || '').trim(),
        payment_method: payment_method || 'Card',
        items: orderItems,
        total_amount: Number(total.toFixed(2)),
        status: 'pending',
      });

      await logActivity(req.user.id, 'shop_order', `Placed Pet Shop order ($${order.total_amount.toFixed(2)})`);
      const workers = await User.find({ role: { $in: ['worker', 'admin'] } }).select('_id').lean();
      if (workers.length) {
        await Notification.insertMany(
          workers.map((w) => ({
            user_id: w._id,
            title: 'New Pet Shop Order 🛍️',
            message: `${req.user.name} placed an order for $${order.total_amount.toFixed(2)}.`,
            type: 'system',
            link: '/worker',
            is_read: false,
          }))
        );
      }

      return res.json({ success: true, order: serializeDoc(order) });
    }

    if (action === 'my_orders' && req.method === 'GET') {
      if (!req.user) return res.json([]);
      const orders = await ShopOrder.find({ user_id: req.user.id }).sort({ created_at: -1 }).lean();
      return res.json(orders.map(serializeDoc));
    }

    if (action === 'all_orders' && req.method === 'GET') {
      if (!req.user || (req.user.role !== 'worker' && req.user.role !== 'admin')) {
        return res.json([]);
      }
      const orders = await ShopOrder.find({}).sort({ created_at: -1 }).lean();
      return res.json(orders.map(serializeDoc));
    }

    if (action === 'update_order_status' && req.method === 'POST') {
      if (!req.user || (req.user.role !== 'worker' && req.user.role !== 'admin')) {
        return res.json({ success: false, error: 'Unauthorized' });
      }
      const order = await ShopOrder.findByIdAndUpdate(
        req.body.id,
        { status: req.body.status },
        { new: true }
      );
      if (!order) return res.json({ success: false, error: 'Order not found' });
      await logActivity(req.user.id, 'shop_order_status', `Updated order #${order._id} to ${order.status}`);
      await createNotification(
        order.user_id,
        `Shop Order ${order.status.toUpperCase()} 📦`,
        `Your Pet Shop order ($${Number(order.total_amount).toFixed(2)}) is now ${order.status}.`,
        'system',
        '/dashboard'
      );
      return res.json({ success: true });
    }

    return res.json({ success: false, error: 'Invalid shop action' });
  } catch (err) {
    console.error('[shop.php]', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// START SERVER / SERVERLESS EXPORT
// ==========================================
let initPromise = null;

export async function ensureConnected() {
  if (mongoose.connection.readyState === 1) return;
  if (!initPromise) {
    initPromise = (async () => {
      await connectDB();
      await seedDatabaseIfEmpty();
      await ensureShopAndWorkerSeed();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
}

export default app;

const isMainModule = !IS_VERCEL && process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isMainModule) {
  ensureConnected()
    .then(() => {
      app.listen(PORT, '127.0.0.1', () => {
        console.log(`[Server] Paws Shelter MongoDB API listening at http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('[Server] Fatal startup error:', err);
      process.exit(1);
    });

  process.on('SIGINT', async () => {
    await stopDB();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    await stopDB();
    process.exit(0);
  });
}
