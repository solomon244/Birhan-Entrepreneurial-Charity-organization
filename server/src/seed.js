import 'dotenv/config';
import mongoose from 'mongoose';
import { ensureAdmin, seedPrograms } from './bootstrap.js';

await mongoose.connect(process.env.MONGODB_URI);
const admin = await ensureAdmin(true);
await seedPrograms();
console.log(admin ? 'Seeded super admin and programs' : 'Seeded programs (set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD to create the admin)');
await mongoose.disconnect();
