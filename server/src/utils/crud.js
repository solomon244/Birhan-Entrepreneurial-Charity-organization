import { Router } from 'express';
import mongoose from 'mongoose';
import { ActivityLog } from '../models/index.js';
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth.js';

const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Generic REST factory: public reads (published only), protected writes, pagination, search, filters.
export function crud(Model, { writeRoles = ['admin', 'editor'], publicRead = true, searchFields = ['title.en', 'title.am'], publicFilter = {} } = {}) {
  const r = Router();
  const hasPublished = !!Model.schema.path('published');
  const list = async (req, res, next) => {
    try {
      const { page = 1, limit = 12, q, ...filters } = req.query;
      const find = {};
      for (const [k, v] of Object.entries(filters)) if (Model.schema.path(k) && typeof v === 'string') find[k] = v; // whitelist filters to schema fields
      if (!req.user) { if (hasPublished) find.published = true; Object.assign(find, publicFilter); } // visitors only see approved/verified/confirmed items
      if (q) find.$or = searchFields.map((f) => ({ [f]: new RegExp(escapeRe(q), 'i') }));
      const lim = Math.min(Number(limit) || 12, 100);
      const [items, total] = await Promise.all([
        Model.find(find).sort('-createdAt').skip((Math.max(Number(page), 1) - 1) * lim).limit(lim),
        Model.countDocuments(find),
      ]);
      res.json({ items, total, page: Number(page), pages: Math.ceil(total / lim) });
    } catch (e) { next(e); }
  };
  const log = (action) => (req, _res, next) => { ActivityLog.create({ user: req.user._id, action, entity: Model.modelName, entityId: req.params.id }).catch(() => {}); next(); };
  const guard = [requireAuth, requireRole(...writeRoles)];
  if (publicRead) r.get('/', optionalAuth, list); else r.get('/', ...guard, list);
  r.get('/:id', optionalAuth, async (req, res, next) => {
    try {
      const q = mongoose.isValidObjectId(req.params.id) ? { _id: req.params.id } : Model.schema.path('slug') ? { slug: req.params.id } : null;
      if (!q) return res.status(404).json({ message: 'Not found' });
      if (!req.user) { if (hasPublished) q.published = true; Object.assign(q, publicFilter); }
      const d = await Model.findOne(q);
      if (!d) return res.status(404).json({ message: 'Not found' });
      res.json(d);
    } catch (e) { next(e); }
  });
  r.post('/', ...guard, log('create'), async (req, res, next) => { try { res.status(201).json(await Model.create(req.body)); } catch (e) { next(e); } });
  r.put('/:id', ...guard, log('update'), async (req, res, next) => { try { res.json(await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })); } catch (e) { next(e); } });
  r.delete('/:id', requireAuth, requireRole('admin'), log('delete'), async (req, res, next) => { try { await Model.findByIdAndDelete(req.params.id); res.status(204).end(); } catch (e) { next(e); } });
  return r;
}
