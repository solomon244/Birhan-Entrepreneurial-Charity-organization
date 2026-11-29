import { Router } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { z } from 'zod';
import mongoose from 'mongoose';
import * as M from '../models/index.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

export const extra = Router();

// Event registration (public)
extra.post('/events/:id/register', async (req, res, next) => {
  try {
    const d = z.object({ name: z.string().min(2), phone: z.string().min(7), email: z.string().email().optional().or(z.literal('')) }).parse(req.body);
    const ev = await M.Event.findOne({ _id: req.params.id, published: true });
    if (!ev || !ev.registrationOpen) return res.status(400).json({ message: 'Registration is closed for this event' });
    await M.EventRegistration.create({ ...d, event: ev._id });
    res.status(201).json({ ok: true });
  } catch (e) { next(e); }
});

// Media upload. Default: files are stored in MongoDB (free, no extra account). If CLOUDINARY_URL is set, Cloudinary is used instead.
// SVG is not accepted: an uploaded SVG served from our own domain could run scripts.
const upload = multer({
  storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_r, f, cb) => cb(/^(image\/(png|jpe?g|webp)|application\/pdf)$/.test(f.mimetype) ? null : Object.assign(new Error('Only PNG, JPG, WebP images and PDFs are allowed'), { status: 400 }), true),
});
const publicBase = (req) => (process.env.API_PUBLIC_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');

extra.post('/admin/media', requireAuth, requireRole('admin', 'editor'), upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Choose a file to upload' });
    const { buffer, mimetype, size } = req.file;
    if (process.env.CLOUDINARY_URL) {
      const r = await new Promise((ok, no) => cloudinary.uploader.upload_stream({ resource_type: 'auto', folder: 'beco' }, (e, x) => (e ? no(e) : ok(x))).end(buffer));
      const m = await M.Media.create({ url: r.secure_url, publicId: r.public_id, mime: mimetype, size });
      return res.status(201).json({ _id: m._id, url: m.url, mime: m.mime });
    }
    const m = await M.Media.create({ mime: mimetype, size, data: buffer });
    m.url = `${publicBase(req)}/api/media/${m._id}`;
    await m.save();
    res.status(201).json({ _id: m._id, url: m.url, mime: m.mime });
  } catch (e) { next(e); }
});

// Remove an uploaded file (frees database space). Cloudinary copies are removed too when configured.
extra.delete('/admin/media/:id', requireAuth, requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
    const m = await M.Media.findByIdAndDelete(req.params.id);
    if (m?.publicId && process.env.CLOUDINARY_URL) { try { await cloudinary.uploader.destroy(m.publicId); } catch { /* ignore */ } }
    res.status(204).end();
  } catch (e) { next(e); }
});

// Public file serving for MongoDB-stored media. CORP must be cross-origin so the website (another domain) can show the images.
extra.get('/media/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).end();
    const m = await M.Media.findById(req.params.id).select('+data mime');
    if (!m?.data) return res.status(404).end();
    res.set({ 'Content-Type': m.mime, 'Cache-Control': 'public, max-age=31536000, immutable', 'Cross-Origin-Resource-Policy': 'cross-origin', 'X-Content-Type-Options': 'nosniff' });
    res.send(m.data);
  } catch (e) { next(e); }
});

// Dashboard overview counts
extra.get('/admin/stats', requireAuth, async (_req, res, next) => {
  try {
    const c = (m, f = {}) => m.countDocuments(f);
    const [pendingApplications, members, unhandledMessages, unhandledPartnerships, programs, events, startups, news, stories, partners, resources] = await Promise.all([
      c(M.MembershipApplication, { status: 'pending' }), c(M.Member, { status: 'active' }), c(M.ContactMessage, { handled: false }),
      c(M.PartnershipInquiry, { handled: false }), c(M.Program), c(M.Event), c(M.Startup), c(M.NewsArticle), c(M.SuccessStory), c(M.Partner), c(M.Resource)]);
    res.json({ pendingApplications, members, unhandledMessages, unhandledPartnerships, programs, events, startups, news, stories, partners, resources });
  } catch (e) { next(e); }
});
extra.get('/admin/events/:id/registrations', requireAuth, requireRole('admin', 'editor'), async (req, res, next) => {
  try { if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id' }); res.json(await M.EventRegistration.find({ event: req.params.id }).sort('-createdAt')); } catch (e) { next(e); }
});
