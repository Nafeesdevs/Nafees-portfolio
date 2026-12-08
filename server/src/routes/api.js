import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { createHash } from 'node:crypto';
import { Admin, Profile, Tech, Service, Experience, Project, Message } from '../models/index.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const clean = (value, max) => String(value || '').trim().slice(0, max);
const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));

async function sendEmail({ to, subject, text, replyTo }) {
  if (!process.env.RESEND_API_KEY || !process.env.CONTACT_FROM_EMAIL || !to) return { delivered: false, configured: false };
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL,
      to: [to],
      subject,
      text,
      html: `<div style="font-family:Arial,sans-serif;line-height:1.65;white-space:pre-wrap">${escapeHtml(text)}</div>`,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });
  if (!response.ok) throw new Error(`Email delivery failed (${response.status})`);
  return { delivered: true, configured: true };
}

async function getProfile() {
  let p = await Profile.findOne();
  if (!p) p = await Profile.create({});
  return p;
}

/* ================= PUBLIC ================= */

// Everything the portfolio needs in one request
router.get(
  '/portfolio',
  wrap(async (_req, res) => {
    const [profile, techs, services, experience, projects] = await Promise.all([
      getProfile(),
      Tech.find().sort('order createdAt'),
      Service.find().sort('order createdAt'),
      Experience.find().sort('order createdAt'),
      Project.find({ featured: true }).sort('order createdAt'),
    ]);
    res.set('Cache-Control', 'no-store');
    res.json({ profile, techs, services, experience, projects });
  })
);

router.get(
  '/projects/:slug',
  wrap(async (req, res) => {
    const all = await Project.find({ featured: true }).sort('order createdAt');
    const i = all.findIndex((p) => p.slug === req.params.slug);
    if (i === -1) return res.status(404).json({ message: 'Project not found' });
    res.json({ project: all[i], index: i, total: all.length, next: all[(i + 1) % all.length] });
  })
);

router.post(
  '/messages',
  wrap(async (req, res) => {
    // Hidden honeypot used by bots; return success without creating spam.
    if (req.body?.website) return res.status(201).json({ ok: true });
    const name = clean(req.body?.name, 100);
    const email = clean(req.body?.email, 180).toLowerCase();
    const phone = clean(req.body?.phone, 40);
    const message = clean(req.body?.message, 5000);
    const service = clean(req.body?.service, 150);
    if (!name || !email || !phone || !message) return res.status(400).json({ message: 'Name, email, phone number and message are required' });
    if (!validEmail(email)) return res.status(400).json({ message: 'Please enter a valid email address' });
    if (!/^[+()\-\s\d]{7,40}$/.test(phone)) return res.status(400).json({ message: 'Please enter a valid phone number' });

    const entry = await Message.create({ name, email, phone, message, service });
    const ownerProfile = await getProfile();
    const owner = process.env.CONTACT_TO_EMAIL || ownerProfile.email || process.env.ADMIN_EMAIL;
    try {
      const details = [`New portfolio enquiry from ${name}`, `Email: ${email}`, `Phone: ${phone}`, service && `Service: ${service}`, '', message].filter((line) => line !== false).join('\n');
      const delivery = await sendEmail({ to: owner, subject: `Portfolio enquiry from ${name}`, text: details, replyTo: email });
      if (delivery.delivered) { entry.notificationSent = true; await entry.save(); }
    } catch (error) {
      console.error('Contact notification:', error.message);
    }
    res.status(201).json({ ok: true, id: entry._id });
  })
);

/* ================= AUTH ================= */

router.post(
  '/auth/login',
  wrap(async (req, res) => {
    const { email, password } = req.body || {};
    const admin = await Admin.findOne({ email: (email || '').toLowerCase().trim() });
    if (!admin || !(await bcrypt.compare(password || '', admin.password)))
      return res.status(401).json({ message: 'Invalid email or password' });
    const token = jwt.sign({ id: admin._id, email: admin.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, email: admin.email });
  })
);

router.get('/auth/me', requireAdmin, (req, res) => res.json({ email: req.admin.email }));

router.put(
  '/auth/password',
  requireAdmin,
  wrap(async (req, res) => {
    const { currentPassword, newPassword, email } = req.body || {};
    const admin = await Admin.findById(req.admin.id);
    if (!admin || !(await bcrypt.compare(currentPassword || '', admin.password)))
      return res.status(400).json({ message: 'Current password is incorrect' });
    if (newPassword) admin.password = await bcrypt.hash(newPassword, 10);
    if (email) admin.email = email;
    await admin.save();
    res.json({ ok: true });
  })
);

router.post(
  '/admin/messages/:id/reply',
  requireAdmin,
  wrap(async (req, res) => {
    const message = await Message.findById(req.params.id);
    if (!message) return res.status(404).json({ message: 'Message not found' });
    const reply = clean(req.body?.reply, 10000);
    if (!reply) return res.status(400).json({ message: 'Write a reply first' });

    message.adminReply = reply;
    message.read = true;
    message.status = 'replied';
    message.repliedAt = new Date();
    await message.save();

    let delivery = { delivered: false, configured: false };
    try {
      delivery = await sendEmail({
        to: message.email,
        subject: `Re: Your message to ${process.env.PORTFOLIO_NAME || 'Mohamed Nafees'}`,
        text: reply,
        replyTo: process.env.CONTACT_TO_EMAIL || (await getProfile()).email || process.env.ADMIN_EMAIL,
      });
    } catch (error) {
      delivery = { delivered: false, configured: true, deliveryError: error.message };
    }
    res.json({ message, ...delivery });
  })
);

/* ================= CLOUDINARY UPLOADS ================= */
// Authenticated uploads from the existing admin dashboard. No local disk writes.
// Uses Cloudinary's signed Upload API via built-in Node.js fetch/FormData.
// No additional npm dependency is needed (Node.js 20+).
const allowedMimeTypes = new Set([
  'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif',
  'video/mp4', 'video/webm', 'video/quicktime', 'application/pdf',
]);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      return cb(new Error('Unsupported file type. Use JPG, PNG, WEBP, GIF, AVIF, MP4, WEBM, MOV or PDF.'));
    }
    cb(null, true);
  },
});

async function uploadToCloudinary(file) {
  const { CLOUDINARY_CLOUD_NAME: cloudName, CLOUDINARY_API_KEY: apiKey, CLOUDINARY_API_SECRET: apiSecret } = process.env;
  if (!cloudName || !apiKey || !apiSecret) {
    const error = new Error('Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET on the server.');
    error.status = 503;
    throw error;
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const folder = 'nafees-portfolio';
  // Cloudinary requires sorted signed parameters followed by the API secret.
  const signature = createHash('sha1')
    .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
    .digest('hex');
  const form = new FormData();
  form.append('file', new Blob([file.buffer], { type: file.mimetype }), file.originalname);
  form.append('api_key', apiKey);
  form.append('timestamp', timestamp);
  form.append('folder', folder);
  form.append('signature', signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/auto/upload`;
  const response = await fetch(endpoint, { method: 'POST', body: form, signal: AbortSignal.timeout(90000) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.secure_url) {
    const error = new Error(result.error?.message || `Cloudinary upload failed (${response.status})`);
    error.status = 502;
    throw error;
  }
  return result.secure_url;
}

router.post('/admin/upload', requireAdmin, upload.array('files', 10), wrap(async (req, res) => {
  const files = req.files || [];
  if (!files.length) return res.status(400).json({ message: 'Select at least one supported file.' });
  const urls = [];
  for (const file of files) urls.push(await uploadToCloudinary(file));
  console.log(`Cloudinary upload completed: ${urls.length} file(s)`);
  res.json({ urls }); // Existing React uploadFiles() expects exactly this shape.
}));

/* ================= ADMIN CRUD ================= */

router.get('/admin/profile', requireAdmin, wrap(async (_req, res) => res.json(await getProfile())));
router.put(
  '/admin/profile',
  requireAdmin,
  wrap(async (req, res) => {
    const p = await getProfile();
    const { _id, createdAt, updatedAt, __v, ...data } = req.body;
    p.set(data);
    await p.save();
    res.json(p);
  })
);

const collections = { techs: Tech, services: Service, experience: Experience, projects: Project, messages: Message };

router.get(
  '/admin/:col',
  requireAdmin,
  wrap(async (req, res) => {
    const M = collections[req.params.col];
    if (!M) return res.status(404).json({ message: 'Unknown collection' });
    res.json(await M.find().sort(req.params.col === 'messages' ? '-createdAt' : 'order createdAt'));
  })
);

router.post(
  '/admin/:col',
  requireAdmin,
  wrap(async (req, res) => {
    const M = collections[req.params.col];
    if (!M) return res.status(404).json({ message: 'Unknown collection' });
    const { _id, ...data } = req.body;
    res.status(201).json(await M.create(data));
  })
);

router.put(
  '/admin/:col/:id',
  requireAdmin,
  wrap(async (req, res) => {
    const M = collections[req.params.col];
    if (!M) return res.status(404).json({ message: 'Unknown collection' });
    const doc = await M.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Not found' });
    const { _id, createdAt, updatedAt, __v, ...data } = req.body;
    doc.set(data);
    await doc.save();
    res.json(doc);
  })
);

router.delete(
  '/admin/:col/:id',
  requireAdmin,
  wrap(async (req, res) => {
    const M = collections[req.params.col];
    if (!M) return res.status(404).json({ message: 'Unknown collection' });
    await M.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  })
);

// Reorder: body = { ids: [...] }
router.post(
  '/admin/:col/reorder',
  requireAdmin,
  wrap(async (req, res) => {
    const M = collections[req.params.col];
    if (!M) return res.status(404).json({ message: 'Unknown collection' });
    await Promise.all((req.body.ids || []).map((id, i) => M.findByIdAndUpdate(id, { order: i })));
    res.json({ ok: true });
  })
);

export default router;
