import jwt from 'jsonwebtoken';
import { AdminUser } from '../models/index.js';

// Roles: super_admin (everything) > admin > editor > membership_officer
async function userFromToken(token) {
  const { id, iat } = jwt.verify(token, process.env.JWT_SECRET);
  const user = await AdminUser.findById(id);
  if (!user || !user.active) return null;
  // A password change or reset signs the user out everywhere else (1 s tolerance for the token issued at that moment).
  if (user.passwordChangedAt && iat * 1000 < user.passwordChangedAt.getTime() - 1000) return null;
  return user;
}

export const requireAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'Sign in required' });
    const user = await userFromToken(token);
    if (!user) return res.status(401).json({ message: 'Session expired. Sign in again.' });
    req.user = user;
    next();
  } catch { res.status(401).json({ message: 'Session expired. Sign in again.' }); }
};

export const requireRole = (...allowed) => (req, res, next) =>
  req.user.role === 'super_admin' || allowed.includes(req.user.role)
    ? next()
    : res.status(403).json({ message: 'You do not have permission for this action' });

// Optional auth: attaches req.user only for a valid, active account (used by content lists)
export const optionalAuth = async (req, _res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (token) req.user = (await userFromToken(token)) ?? undefined;
  } catch { /* treat as anonymous */ }
  next();
};
