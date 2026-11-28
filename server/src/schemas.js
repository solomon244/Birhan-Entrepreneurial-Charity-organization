import { z } from 'zod';

const ok = (msg) => ({ message: msg }); // works in zod 3 and 4

// Membership applications follow bylaws Art. 8: over 18, accepts the bylaws, declares other civil society membership.
export const applicationSchema = z.object({
  fullName: z.string().min(2), phone: z.string().min(7), email: z.string().email().optional().or(z.literal('')),
  age18Plus: z.literal(true, ok('Members must be over 18')),
  acceptsBylaws: z.literal(true, ok('You must accept the bylaws')),
  businessName: z.string().optional(), sector: z.string().optional(), businessIdea: z.string().optional(),
  otherCivilSociety: z.string().optional(), gender: z.string().optional(), address: z.string().optional(),
});
export const contactSchema = z.object({ name: z.string().min(2), email: z.string().email(), subject: z.string().optional(), message: z.string().min(5) });
export const partnershipSchema = z.object({ organization: z.string().min(2), type: z.string(), contactName: z.string(), email: z.string().email(), message: z.string().min(5) });
export const userCreateSchema = z.object({
  name: z.string().min(2), email: z.string().email(), password: z.string().min(10, 'Use at least 10 characters'),
  role: z.enum(['super_admin', 'admin', 'editor', 'membership_officer']),
});

// Website settings (contact details, social links, map, hero photo). Only these keys can be stored.
const httpsUrl = z.string().max(500).refine((u) => u === '' || /^https:\/\/[^\s]+$/.test(u), 'Use a full address starting with https://');
const mapUrl = z.string().max(1000).refine((u) => u === '' || /^https:\/\/(www\.google\.com\/maps\/embed|www\.openstreetmap\.org\/export\/embed)/.test(u), 'Use the "Embed a map" address from Google Maps or OpenStreetMap');
export const siteSettingsSchema = z.object({
  'contact.phone': z.string().max(60), 'contact.email': z.string().email().or(z.literal('')), 'contact.address': z.string().max(300),
  'contact.mapUrl': mapUrl, 'social.facebook': httpsUrl, 'social.telegram': httpsUrl, 'social.linkedin': httpsUrl, 'social.youtube': httpsUrl,
  'hero.image': httpsUrl, 'hero.image2': httpsUrl, 'hero.image3': httpsUrl,
}).partial().strict();

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password'),
  newPassword: z.string().min(10, 'Use at least 10 characters'),
}).refine((d) => d.newPassword !== d.currentPassword, { message: 'Choose a password different from the current one', path: ['newPassword'] });
export const userUpdateSchema = z.object({
  name: z.string().min(2).optional(), role: z.enum(['super_admin', 'admin', 'editor', 'membership_officer']).optional(),
  active: z.boolean().optional(), password: z.string().min(10, 'Use at least 10 characters').optional(),
});
export const decisionSchema = z.object({ status: z.enum(['approved', 'rejected']), reviewNote: z.string().max(500).optional() });
