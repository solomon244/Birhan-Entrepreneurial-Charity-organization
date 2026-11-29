import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import * as M from '../models/index.js';
import { crud } from '../utils/crud.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { extra } from './extra.js';
import { applicationSchema, contactSchema, partnershipSchema, userCreateSchema, siteSettingsSchema, changePasswordSchema, userUpdateSchema, decisionSchema } from '../schemas.js';
import { notify } from '../utils/mail.js';

export const router = Router();
router.use(extra); // registered first so /events/:id/register is not shadowed by the generic CRUD

// --- Auth ---
router.post('/auth/login', async (req, res, next) => {
  try {
    const { email, password } = z.object({ email: z.string().email(), password: z.string().min(8) }).parse(req.body);
    const user = await M.AdminUser.findOne({ email: email.toLowerCase() });
    if (!user || !user.active || !(await user.verify(password))) return res.status(401).json({ message: 'Email or password is incorrect' });
    user.lastLoginAt = new Date(); await user.save();
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.json({ token, user: { id: user._id, name: user.name, role: user.role } });
  } catch (e) { next(e); }
});
router.get('/auth/me', requireAuth, (req, res) => res.json({ id: req.user._id, name: req.user.name, role: req.user.role, email: req.user.email, lastLoginAt: req.user.lastLoginAt }));
router.post('/auth/change-password', requireAuth, async (req, res, next) => {
  try {
    const d = changePasswordSchema.parse(req.body);
    const u = await M.AdminUser.findById(req.user._id).select('+passwordHash');
    if (!(await bcrypt.compare(d.currentPassword, u.passwordHash))) return res.status(400).json({ message: 'Your current password is incorrect' });
    u.passwordHash = await bcrypt.hash(d.newPassword, 12); u.passwordChangedAt = new Date(); await u.save();
    await M.ActivityLog.create({ user: u._id, action: 'update', entity: 'AdminUser (own password)', entityId: String(u._id) });
    res.json({ token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '8h' }) }); // other sessions are signed out
  } catch (e) { next(e); }
});

// --- Public submissions (validated with Zod) ---
router.post('/membership/apply', async (req, res, next) => {
  try { const a = await M.MembershipApplication.create(applicationSchema.parse(req.body)); notify('New BECO membership application', `${a.fullName} (${a.phone})`); res.status(201).json({ id: a._id }); } catch (e) { next(e); }
});
router.post('/contact', async (req, res, next) => {
  try { await M.ContactMessage.create(contactSchema.parse(req.body)); res.status(201).json({ ok: true }); } catch (e) { next(e); }
});
router.post('/partnership/inquire', async (req, res, next) => {
  try { await M.PartnershipInquiry.create(partnershipSchema.parse(req.body)); res.status(201).json({ ok: true }); } catch (e) { next(e); }
});
router.post('/newsletter', async (req, res, next) => {
  try { const { email } = z.object({ email: z.string().email() }).parse(req.body); await M.NewsletterSubscriber.updateOne({ email }, { email }, { upsert: true }); res.status(201).json({ ok: true }); } catch (e) { next(e); }
});

// --- Admin: membership review. Approving creates a Member record ---
const escRe = (v) => String(v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
router.get('/admin/applications', requireAuth, requireRole('admin', 'membership_officer'), async (req, res, next) => {
  try {
    const { status, q, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (['pending', 'approved', 'rejected'].includes(status)) filter.status = status;
    if (q) { const re = new RegExp(escRe(q), 'i'); filter.$or = ['fullName', 'phone', 'email', 'businessName'].map((f) => ({ [f]: re })); }
    const lim = Math.min(Number(limit) || 10, 500), pg = Math.max(Number(page) || 1, 1);
    const sort = filter.status === 'pending' ? 'createdAt' : '-updatedAt'; // review queue is oldest first
    const [items, total, grouped] = await Promise.all([
      M.MembershipApplication.find(filter).sort(sort).skip((pg - 1) * lim).limit(lim).populate('reviewedBy', 'name'),
      M.MembershipApplication.countDocuments(filter),
      M.MembershipApplication.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
    ]);
    res.json({ items, total, pages: Math.ceil(total / lim), counts: { pending: 0, approved: 0, rejected: 0, ...Object.fromEntries(grouped.map((g) => [g._id, g.n])) } });
  } catch (e) { next(e); }
});
router.patch('/admin/applications/:id', requireAuth, requireRole('admin', 'membership_officer'), async (req, res, next) => {
  try {
    const { status, reviewNote } = decisionSchema.parse(req.body);
    const current = await M.MembershipApplication.findById(req.params.id);
    if (!current) return res.status(404).json({ message: 'Application not found' });
    if (current.status === 'approved' && status === 'rejected') return res.status(400).json({ message: 'An approved application cannot be rejected here. Change the member’s status under Member records.' });
    const a = await M.MembershipApplication.findByIdAndUpdate(req.params.id, { status, reviewNote, reviewedBy: req.user._id }, { new: true }).populate('reviewedBy', 'name');
    await M.ActivityLog.create({ user: req.user._id, action: status, entity: 'MembershipApplication', entityId: String(a._id) });
    if (status === 'approved') await M.Member.updateOne({ application: a._id }, { fullName: a.fullName, email: a.email, phone: a.phone, application: a._id }, { upsert: true });
    res.json(a);
  } catch (e) { next(e); }
});

// --- Admin-only inboxes and records ---
router.use('/admin/contact', crud(M.ContactMessage, { writeRoles: ['admin'], publicRead: false, searchFields: ['name', 'email'] }));
router.use('/admin/partnership', crud(M.PartnershipInquiry, { writeRoles: ['admin'], publicRead: false, searchFields: ['organization'] }));
router.use('/admin/members', crud(M.Member, { writeRoles: ['admin', 'membership_officer'], publicRead: false, searchFields: ['fullName'] }));
// --- Users (super_admin only) ---
router.get('/admin/users', requireAuth, requireRole('super_admin'), async (_req, res, next) => { try { res.json(await M.AdminUser.find().sort('name')); } catch (e) { next(e); } });
const roleEnum = z.enum(['super_admin', 'admin', 'editor', 'membership_officer']);
router.post('/admin/users', requireAuth, requireRole('super_admin'), async (req, res, next) => {
  try {
    const d = userCreateSchema.parse(req.body);
    if (await M.AdminUser.exists({ email: d.email.toLowerCase() })) return res.status(409).json({ message: 'A user with this email already exists' });
    const u = await M.AdminUser.create({ name: d.name, email: d.email, role: d.role, passwordHash: await bcrypt.hash(d.password, 12) });
    await M.ActivityLog.create({ user: req.user._id, action: 'create', entity: 'AdminUser', entityId: String(u._id) });
    res.status(201).json(u);
  } catch (e) { next(e); }
});
router.patch('/admin/users/:id', requireAuth, requireRole('super_admin'), async (req, res, next) => {
  try {
    const d = userUpdateSchema.parse(req.body);
    const target = await M.AdminUser.findById(req.params.id);
    if (!target) return res.status(404).json({ message: 'User not found' });
    if (String(req.user._id) === req.params.id && (d.active === false || (d.role && d.role !== 'super_admin'))) return res.status(400).json({ message: 'You cannot disable or demote your own account' });
    const losingSuper = target.role === 'super_admin' && target.active && ((d.role && d.role !== 'super_admin') || d.active === false);
    if (losingSuper && (await M.AdminUser.countDocuments({ role: 'super_admin', active: true, _id: { $ne: target._id } })) === 0) return res.status(400).json({ message: 'There must always be at least one active super admin' });
    if (d.name) target.name = d.name;
    if (d.role) target.role = d.role;
    if (d.active !== undefined) target.active = d.active;
    if (d.password) { target.passwordHash = await bcrypt.hash(d.password, 12); target.passwordChangedAt = new Date(); }
    await target.save();
    await M.ActivityLog.create({ user: req.user._id, action: 'update', entity: 'AdminUser', entityId: String(target._id) });
    res.json(target);
  } catch (e) { next(e); }
});
router.get('/admin/activity', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const [items, total] = await Promise.all([M.ActivityLog.find().sort('-createdAt').skip((page - 1) * 30).limit(30).populate('user', 'name role'), M.ActivityLog.countDocuments()]);
    res.json({ items, total, pages: Math.ceil(total / 30) });
  } catch (e) { next(e); }
});

// --- Content (public read of published items, role-based write) ---
router.use('/programs', crud(M.Program));
router.use('/startups', crud(M.Startup, { searchFields: ['title.en', 'title.am', 'sector'], publicFilter: { approvedForPublication: true } }));
router.use('/entrepreneurs', crud(M.Entrepreneur));
router.use('/events', crud(M.Event));
router.use('/news', crud(M.NewsArticle));
router.use('/gallery', crud(M.GalleryPhoto));
router.use('/stories', crud(M.SuccessStory));
router.use('/partners', crud(M.Partner, { publicFilter: { confirmed: true } }));
router.use('/resources', crud(M.Resource));
router.use('/impact', crud(M.ImpactStatistic, { searchFields: ['label.en'], publicFilter: { verified: true } }));

// --- Website settings: public read of a fixed set of keys, admin write ---
const siteMap = async () => Object.fromEntries((await M.SiteSetting.find({ key: { $in: Object.keys(siteSettingsSchema.shape) } })).map((x) => [x.key, x.value]));
router.get('/site', async (_req, res, next) => { try { res.set('Cache-Control', 'public, max-age=60'); res.json(await siteMap()); } catch (e) { next(e); } });
router.put('/admin/site', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const d = siteSettingsSchema.parse(req.body);
    await M.SiteSetting.bulkWrite(Object.entries(d).map(([key, value]) => ({ updateOne: { filter: { key }, update: { key, value }, upsert: true } })));
    await M.ActivityLog.create({ user: req.user._id, action: 'update', entity: 'SiteSetting' });
    res.json(await siteMap());
  } catch (e) { next(e); }
});
