import bcrypt from 'bcryptjs';
import { AdminUser, Program } from './models/index.js';

// Program categories follow the bylaws (Art. 20). Details are left for admins to complete; nothing is invented.
const programs = [
  ['business-development', 'Business Development and Incubation', 'የቢዝነስ ልማትና ኢንኩቤሽን', 'Recruiting new business ideas, business-building training, and helping startups bring ideas to market.'],
  ['innovation-capacity', 'Innovation and Capacity Building', 'ኢኖቬሽንና አቅም ግንባታ', 'Practical training, links to mentors, and skills transfer.'],
  ['market-linkages', 'Market Linkages and Investment Opportunities', 'የገበያ ትስስርና የገንዘብ ምንጭ', 'Finding markets for members’ products, organizing exhibitions, and linking to lenders and donors.'],
  ['operations-support', 'Operations and Organizational Support', 'የኦፕሬሽንና ፋይናንስ ክፍል', 'Human resources, financial control, and office administration.'],
  ['research-sustainability', 'Research, Development and Sustainability', 'ጥናት፣ ምርምርና ዘላቂነት', 'Studying green business models, market trends, and evaluating community programs.'],
];

export async function seedPrograms() {
  for (const [category, en, am, summary] of programs)
    await Program.updateOne({ slug: category }, { slug: category, category, title: { en, am }, summary: { en: summary }, published: true }, { upsert: true });
}

// force=true (manual seed script) creates or resets the super admin. force=false (server start) only creates one when no users exist,
// so free hosting without a shell can still get a first login. Remove SEED_ADMIN_PASSWORD from the environment afterwards.
export async function ensureAdmin(force = false) {
  const { SEED_ADMIN_EMAIL: email, SEED_ADMIN_PASSWORD: pw } = process.env;
  if (!email || !pw) return false;
  if (!force && (await AdminUser.estimatedDocumentCount()) > 0) return false;
  await AdminUser.updateOne({ email: email.toLowerCase() }, { name: 'Super Admin', email: email.toLowerCase(), role: 'super_admin', active: true, passwordHash: await bcrypt.hash(pw, 12) }, { upsert: true });
  return true;
}
