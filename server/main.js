const path = require('path');
const crypto = require('crypto');
const express = require('express');
const helmet = require('helmet');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookies = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
const { pool, init, parse } = require('./db');

const SECRET = process.env.JWT_SECRET;
if (!SECRET || SECRET.length < 32 || SECRET.startsWith('CHANGE_ME')) throw new Error('Set a random JWT_SECRET (32+ chars)');
const PROD = process.env.NODE_ENV === 'production';
const root = path.join(__dirname, '..');
const app = express();
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: { directives: {
  scriptSrc: ["'self'", 'https://cdn.jsdelivr.net', 'https://cdnjs.cloudflare.com'],
  styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
  imgSrc: ["'self'", 'data:', 'blob:'],
  upgradeInsecureRequests: PROD ? [] : null } } }));
app.use(express.json({ limit: '3mb' }), cookies());

const fail = (status, message) => Object.assign(new Error(message), { status });
const clean = (v, max = 200) => String(v ?? '').replace(/[<>]/g, '').trim().slice(0, max);
const cleanObj = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) =>
  [k, typeof v === 'string' && k !== 'photoDataUrl' ? clean(v, 500) : v]));
const uid = (p) => `${p}-${crypto.randomInt(100000, 999999)}`;
const rows = async (sql, args, db = pool) => (await db.query(sql, args))[0];
const docs = async (sql, args, db) => (await rows(sql, args, db)).map((r) => parse(r.data));
const label = (d = new Date()) => d.toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true });

const mailer = process.env.SMTP_HOST && nodemailer.createTransport({ host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587), auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } });
async function mail(userId, subject) {
  const [u] = await rows('SELECT email FROM users WHERE id=?', [userId]);
  if (mailer && u) mailer.sendMail({ from: process.env.SMTP_USER, to: u.email, subject, text: subject }).catch((e) => console.error(e.message));
}
const notify = (userId, n) => pool.query('INSERT INTO notifications(id,user_id,data) VALUES (?,?,?)', [n.id, userId, JSON.stringify(n)]);

/* ---------- auth ---------- */
function signIn(res, u) {
  res.cookie('bv_token', jwt.sign({ id: u.id }, SECRET, { expiresIn: '8h' }),
    { httpOnly: true, sameSite: 'strict', secure: PROD, maxAge: 8 * 3600e3 });
  res.json({ user: { id: u.id, name: u.name, email: u.email, role: u.role, roleLabel: u.role_label, department: u.department } });
}
const limiter = rateLimit({ windowMs: 15 * 60e3, limit: 20, message: { error: 'Too many attempts. Try again later.' } });
app.post('/api/login', limiter, async (req, res) => {
  const who = clean(req.body.identifier, 120).toLowerCase();
  const [u] = await rows('SELECT * FROM users WHERE email=? OR id=?', [who, who]);
  if (!u || !(await bcrypt.compare(String(req.body.password || ''), u.password_hash))) throw fail(401, 'Invalid email/ID or password.');
  signIn(res, u);
});
app.post('/api/register', limiter, async (req, res) => {
  const name = clean(req.body.name, 80), id = clean(req.body.id, 32), email = clean(req.body.email, 120).toLowerCase();
  const pw = String(req.body.password || '');
  if (!name || !/^[\w.-]+$/.test(id) || !/^\S+@\S+\.\S{2,}$/.test(email) || pw.length < 8 || pw.length > 72)
    throw fail(400, 'Check your name, ID, email and password (8-72 characters).');
  const u = { id, name, email, role: 'student', role_label: req.body.category === 'Faculty' ? 'Faculty Rider' : 'Student / Faculty Rider',
    department: clean(req.body.department, 80) || 'Campus' };
  try {
    await pool.query('INSERT INTO users VALUES (?,?,?,?,?,?,?)', [id, name, email, u.role, u.role_label, u.department, await bcrypt.hash(pw, 12)]);
  } catch (e) { if (e.code === 'ER_DUP_ENTRY') throw fail(409, 'This email or ID is already registered.'); throw e; }
  signIn(res, u);
});
app.post('/api/logout', (req, res) => res.clearCookie('bv_token').json({ ok: true }));

app.use('/api', async (req, res, next) => {
  let id;
  try { id = jwt.verify(req.cookies.bv_token, SECRET).id; } catch { throw fail(401, 'Please sign in.'); }
  [req.user] = await rows('SELECT * FROM users WHERE id=?', [id]);
  if (!req.user) throw fail(401, 'Please sign in.');
  next();
});
const only = (...roles) => (req, res, next) => (roles.includes(req.user.role) ? next() : next(fail(403, 'Not allowed for your role.')));
const staff = only('admin', 'attendant');

/* ---------- read (filtered by role) ---------- */
app.get('/api/state', async (req, res) => {
  const me = req.user, rider = me.role === 'student', args = rider ? [me.id] : [];
  let slots = await docs('SELECT data FROM slots ORDER BY code');
  if (rider) slots = slots.map((s) => (s.session && s.session.riderId !== me.id ? { ...s, session: null } : s));
  const today = await docs('SELECT data FROM logs');
  const day = new Date().toDateString();
  res.json({
    slots,
    vehicles: await docs(`SELECT data FROM vehicles ${rider ? 'WHERE owner_id=?' : ''}`, args),
    logs: await docs(`SELECT data FROM logs ${rider ? 'WHERE rider_id=?' : ''} ORDER BY seq DESC`, args),
    incidents: await docs(`SELECT data FROM incidents ${rider ? 'WHERE owner_id=?' : ''} ORDER BY seq DESC`, args),
    notifications: await docs('SELECT data FROM notifications WHERE user_id=? ORDER BY seq DESC LIMIT 15', [me.id]),
    counters: { checkIns: today.filter((l) => l.checkInAt && new Date(l.checkInAt).toDateString() === day).length,
      checkOuts: today.filter((l) => l.checkOutAt && new Date(l.checkOutAt).toDateString() === day).length },
    users: me.role === 'admin' ? await rows('SELECT id,name,email,role,role_label AS roleLabel,department FROM users') : []
  });
});

/* ---------- vehicles ---------- */
app.put('/api/vehicles', only('admin', 'student'), async (req, res) => {
  const me = req.user, admin = me.role === 'admin';
  for (const raw of req.body.list || []) {
    const v = cleanObj(raw);
    const [old] = await docs('SELECT data FROM vehicles WHERE id=?', [String(v.id)]);
    if (old) {
      if (!admin || old.status === v.status) continue;
      if (!['Approved', 'Rejected', 'Pending'].includes(v.status)) throw fail(400, 'Bad status.');
      const next = { ...old, status: v.status, rejectionReason: v.rejectionReason || '' };
      if (v.status === 'Approved' && next.passId.startsWith('PENDING')) next.passId = uid('BV-2026');
      await pool.query('UPDATE vehicles SET pass_id=?, data=? WHERE id=?', [next.passId, JSON.stringify(next), next.id]);
      await notify(next.ownerId, { id: uid('N'), title: `Vehicle ${next.status}`, desc: `${next.brand} ${next.model}`, time: label(), type: 'navy', unread: true, href: 'vehicles.html' });
      mail(next.ownerId, `BikeVault: your vehicle is ${next.status}`);
    } else {
      if (!v.identifier || !v.brand) throw fail(400, 'Missing vehicle details.');
      if (v.photoDataUrl && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v.photoDataUrl)) v.photoDataUrl = '';
      const dup = await rows("SELECT 1 FROM vehicles WHERE identifier=? AND JSON_UNQUOTE(JSON_EXTRACT(data,'$.status'))<>'Rejected'", [v.identifier]);
      if (dup.length) throw fail(409, 'This plate / frame number is already registered.');
      const next = { ...v, id: uid('VEH'), passId: uid('PENDING'), status: 'Pending', parkedState: 'Outside', slot: null, checkInTime: null,
        ownerId: admin ? v.ownerId : me.id, ownerName: admin ? v.ownerName : me.name };
      await pool.query('INSERT INTO vehicles VALUES (?,?,?,?,?)', [next.id, next.ownerId, next.passId, next.identifier, JSON.stringify(next)]);
    }
  }
  res.json({ ok: true });
});

/* ---------- gate (transaction + row locks stop double booking) ---------- */
async function tx(work) {
  const db = await pool.getConnection();
  try { await db.beginTransaction(); const out = await work(db); await db.commit(); return out; }
  catch (e) { await db.rollback(); throw e; }
  finally { db.release(); }
}
const put = (db, table, key, value, obj) => db.query(`UPDATE ${table} SET data=? WHERE ${key}=?`, [JSON.stringify(obj), value]);

app.post('/api/checkin', staff, async (req, res) => {
  const { vehicleId, slotCode, gate } = req.body;
  res.json(await tx(async (db) => {
    const [v] = await docs('SELECT data FROM vehicles WHERE id=? FOR UPDATE', [vehicleId], db);
    if (!v || v.status !== 'Approved') throw fail(400, 'Vehicle not found or not approved.');
    if (v.parkedState !== 'Outside' && v.slot) throw fail(409, `Vehicle already parked at ${v.slot}.`);
    const free = (await docs('SELECT data FROM slots ORDER BY code FOR UPDATE', [], db)).filter((s) => s.state === 'available');
    const slot = free.find((s) => s.code === slotCode) || free.find((s) => s.zoneCode === v.zone);
    if (!slot) throw fail(409, `No available slots in ${v.zone}.`);
    const now = new Date();
    const log = { id: uid('LOG'), passId: v.passId, riderName: v.ownerName, riderId: v.ownerId, vehicle: `${v.brand} ${v.model}`,
      vehicleType: v.type, identifier: v.identifier, gate: clean(gate, 40), zone: slot.zoneCode, slot: slot.code,
      checkIn: label(now), checkInAt: now.toISOString(), isoDate: now.toISOString().slice(0, 10), checkOut: '—', duration: 'Just checked in', status: 'Active' };
    Object.assign(slot, { state: 'occupied', vehicleCategory: v.type, session: { ...log, logId: log.id } });
    Object.assign(v, { parkedState: 'Checked In', slot: slot.code, checkInTime: log.checkIn });
    await put(db, 'slots', 'code', slot.code, slot);
    await put(db, 'vehicles', 'id', v.id, v);
    await db.query('INSERT INTO logs(id,rider_id,data) VALUES (?,?,?)', [log.id, v.ownerId, JSON.stringify(log)]);
    return { ok: true, slotCode: slot.code, log, vehicle: v };
  }));
});

app.post('/api/checkout', staff, async (req, res) => {
  res.json(await tx(async (db) => {
    const [slot] = await docs('SELECT data FROM slots WHERE code=? FOR UPDATE', [req.body.slotCode], db);
    if (!slot || !slot.session) throw fail(400, 'Slot has no active session.');
    const session = slot.session, now = new Date();
    const [log] = await docs('SELECT data FROM logs WHERE id=?', [session.logId], db);
    const mins = Math.max(1, Math.round((now - new Date(log.checkInAt)) / 60000));
    Object.assign(log, { status: 'Completed', checkOut: label(now), checkOutAt: now.toISOString(), duration: `${Math.floor(mins / 60)}h ${mins % 60}m` });
    await put(db, 'logs', 'id', log.id, log);
    const [v] = await docs("SELECT data FROM vehicles WHERE pass_id=?", [session.passId], db);
    if (v) await put(db, 'vehicles', 'id', v.id, { ...v, parkedState: 'Outside', slot: null, checkInTime: null });
    Object.assign(slot, { state: 'available', session: null });
    await put(db, 'slots', 'code', slot.code, slot);
    return { ok: true, slotCode: slot.code, freedSession: session };
  }));
});

app.post('/api/slot', staff, async (req, res) => {
  const { code, state } = req.body;
  if (!['available', 'reserved', 'maintenance'].includes(state)) throw fail(400, 'Bad slot state.');
  res.json(await tx(async (db) => {
    const [slot] = await docs('SELECT data FROM slots WHERE code=? FOR UPDATE', [code], db);
    if (!slot || slot.session) throw fail(409, 'Slot not found or still occupied.');
    slot.state = state;
    await put(db, 'slots', 'code', code, slot);
    return { ok: true, slot };
  }));
});

/* ---------- incidents & notifications ---------- */
app.put('/api/incidents', async (req, res) => {
  const me = req.user, rider = me.role === 'student';
  for (const raw of req.body.list || []) {
    const i = cleanObj(raw);
    const [old] = await docs('SELECT data FROM incidents WHERE id=?', [String(i.id)]);
    if (old) {
      if (!rider && old.status !== i.status) await put(pool, 'incidents', 'id', old.id, { ...old, status: i.status });
    } else {
      if (rider) Object.assign(i, { status: 'Open', rider: `${me.name} (${me.id})` });
      await pool.query('INSERT INTO incidents(id,owner_id,data) VALUES (?,?,?)', [String(i.id), me.id, JSON.stringify(i)]);
    }
  }
  res.json({ ok: true });
});
app.put('/api/notifications', async (req, res) => {
  await pool.query('DELETE FROM notifications WHERE user_id=?', [req.user.id]);
  for (const n of (req.body.list || []).slice(0, 15).reverse()) await notify(req.user.id, cleanObj(n));
  res.json({ ok: true });
});

/* ---------- static files: only the public folders, never server/ or .env ---------- */
app.use('/assets', express.static(path.join(root, 'assets')));
app.use('/pages', express.static(path.join(root, 'pages')));
app.get(['/', '/index.html'], (req, res) => res.sendFile(path.join(root, 'index.html')));
app.use((err, req, res, next) => {
  if (!err.status) console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Server error.' });
});

async function flagOverstays() {
  const limit = Number(process.env.OVERSTAY_HOURS || 12) * 3600e3;
  for (const l of await docs("SELECT data FROM logs WHERE JSON_UNQUOTE(JSON_EXTRACT(data,'$.status'))='Active'")) {
    if (Date.now() - new Date(l.checkInAt) < limit) continue;
    l.status = 'Overstay';
    await put(pool, 'logs', 'id', l.id, l);
    await pool.query("UPDATE slots SET data=JSON_SET(data,'$.session.status','Overstay') WHERE code=?", [l.slot]);
    mail(l.riderId, `BikeVault overstay: ${l.vehicle} at ${l.slot}`);
  }
}
init().then(() => {
  setInterval(() => flagOverstays().catch(console.error), 10 * 60e3);
  const port = process.env.PORT || 8080;
  app.listen(port, () => console.log(`BikeVault running on http://localhost:${port}`));
}).catch((e) => { console.error(e); process.exit(1); });
