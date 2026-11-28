import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { router } from './routes/index.js';
import { errorHandler, notFound } from './middleware/error.js';
import { Program } from './models/index.js';
import { ensureAdmin, seedPrograms } from './bootstrap.js';

const prod = process.env.NODE_ENV === 'production';
// Fail fast with a clear message instead of crashing later.
const missing = ['MONGODB_URI', 'JWT_SECRET'].filter((k) => !process.env[k]);
if (missing.length) { console.error(`Missing required environment variables: ${missing.join(', ')}`); process.exit(1); }
if (prod && process.env.JWT_SECRET.length < 32) { console.error('JWT_SECRET must be at least 32 characters in production'); process.exit(1); }
if (prod && !process.env.CLIENT_URL) { console.error('CLIENT_URL must be set in production (your Vercel site address)'); process.exit(1); }

const origins = (process.env.CLIENT_URL || '').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean);

const app = express();
app.set('trust proxy', 1); // behind Render's proxy: correct client IPs and https URLs
app.use(helmet());
app.use(cors({ origin: origins.length ? origins : true }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan(prod ? 'combined' : 'dev'));
app.get('/', (_req, res) => res.json({ name: 'BECO API', status: 'ok', health: '/health' }));
app.get('/health', (_req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1 }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, message: { message: 'Too many sign-in attempts. Try again in 15 minutes.' } }));
app.use('/api/auth/change-password', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, message: { message: 'Too many attempts. Try again in 15 minutes.' } }));
app.use('/api', router);
app.use(notFound);
app.use(errorHandler);

try { await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 }); }
catch (e) { console.error('Could not connect to MongoDB. Check MONGODB_URI and Atlas Network Access:', e.message); process.exit(1); }

if (await ensureAdmin(false)) console.log('Created the first super admin. Remove SEED_ADMIN_PASSWORD from the environment now.');
if ((await Program.estimatedDocumentCount()) === 0) await seedPrograms();

const port = process.env.PORT || 5000;
const server = app.listen(port, () => console.log(`BECO API listening on ${port}`));
const stop = () => server.close(() => mongoose.disconnect().then(() => process.exit(0)));
process.on('SIGTERM', stop); process.on('SIGINT', stop);
