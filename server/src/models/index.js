import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
const { Schema, model } = mongoose;
const opts = { timestamps: true };
const bi = { en: { type: String, trim: true }, am: { type: String, trim: true } }; // bilingual field

const adminUser = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['super_admin', 'admin', 'editor', 'membership_officer'], default: 'editor' },
  active: { type: Boolean, default: true },
  lastLoginAt: Date,
  passwordChangedAt: Date, // tokens issued before this are rejected
}, opts);
adminUser.methods.verify = async function (pw) {
  const u = await AdminUser.findById(this._id).select('+passwordHash');
  return bcrypt.compare(pw, u.passwordHash);
};
export const AdminUser = model('AdminUser', adminUser);

export const MembershipApplication = model('MembershipApplication', new Schema({
  fullName: { type: String, required: true }, email: String, phone: { type: String, required: true },
  age18Plus: { type: Boolean, required: true }, // bylaws Art. 8(2)
  gender: String, address: String, businessName: String, sector: String, businessIdea: String,
  otherCivilSociety: String, // Art. 8(5) conflict-of-interest declaration
  acceptsBylaws: { type: Boolean, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  reviewNote: String, reviewedBy: { type: Schema.Types.ObjectId, ref: 'AdminUser' },
}, opts));

export const Member = model('Member', new Schema({
  fullName: { type: String, required: true }, email: String, phone: String,
  type: { type: String, enum: ['regular', 'special'], default: 'regular' }, // Art. 8(7)
  status: { type: String, enum: ['active', 'suspended', 'ended'], default: 'active' },
  joinedAt: { type: Date, default: Date.now }, application: { type: Schema.Types.ObjectId, ref: 'MembershipApplication' },
}, opts));

const content = (extra = {}) => new Schema({
  title: bi, summary: bi, body: bi, slug: { type: String, unique: true, sparse: true },
  image: String, published: { type: Boolean, default: false }, ...extra,
}, opts);

export const Program = model('Program', content({
  category: { type: String, enum: ['business-development', 'innovation-capacity', 'market-linkages', 'operations-support', 'research-sustainability'] },
  objectives: bi, targetParticipants: bi, activities: bi, outcomes: bi, applicationOpen: Boolean, // objectives/activities/outcomes: one item per line
}));
export const Startup = model('Startup', content({ founder: String, sector: String, location: String, website: String, social: [String], approvedForPublication: { type: Boolean, default: false } }));
export const Entrepreneur = model('Entrepreneur', content({ name: String, sector: String, location: String }));
export const Event = model('Event', content({ startsAt: Date, location: String, type: String, registrationOpen: Boolean, gallery: [String] }));
export const NewsArticle = model('NewsArticle', content({ publishedAt: Date }));
export const SuccessStory = model('SuccessStory', content({ person: String }));
export const Partner = model('Partner', content({ name: String, logo: String, url: String, confirmed: { type: Boolean, default: false } }));
export const ImpactStatistic = model('ImpactStatistic', new Schema({ label: bi, value: Number, unit: String, verified: { type: Boolean, default: false }, published: { type: Boolean, default: false }, source: String }, opts));
export const Resource = model('Resource', content({ fileUrl: String, kind: String }));
export const GalleryPhoto = model('GalleryPhoto', content()); // community photos: title = caption, image = url
export const ContactMessage = model('ContactMessage', new Schema({ name: String, email: String, subject: String, message: String, handled: { type: Boolean, default: false } }, opts));
export const PartnershipInquiry = model('PartnershipInquiry', new Schema({ organization: String, type: String, contactName: String, email: String, message: String, handled: { type: Boolean, default: false } }, opts));
export const NewsletterSubscriber = model('NewsletterSubscriber', new Schema({ email: { type: String, unique: true, lowercase: true } }, opts));
export const Media = model('Media', new Schema({ url: String, publicId: String, alt: bi, mime: String, size: Number, data: { type: Buffer, select: false } }, opts)); // data is set only when files are stored in MongoDB
export const SiteSetting = model('SiteSetting', new Schema({ key: { type: String, unique: true }, value: Schema.Types.Mixed }, opts));
export const ActivityLog = model('ActivityLog', new Schema({ user: { type: Schema.Types.ObjectId, ref: 'AdminUser' }, action: String, entity: String, entityId: String }, opts));

export const EventRegistration = model('EventRegistration', new Schema({
  event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
  name: { type: String, required: true }, phone: { type: String, required: true }, email: String,
}, opts));
