import test from 'node:test';
import assert from 'node:assert/strict';
import { applicationSchema, contactSchema, partnershipSchema, userCreateSchema } from '../src/schemas.js';

const valid = { fullName: 'Abebe Kebede', phone: '0911000000', age18Plus: true, acceptsBylaws: true };

test('application: accepts a minimal valid application', () => assert.ok(applicationSchema.safeParse(valid).success));
test('application: rejects applicants who are not over 18', () => {
  const r = applicationSchema.safeParse({ ...valid, age18Plus: false });
  assert.equal(r.success, false);
  assert.match(r.error.issues[0].message, /over 18/);
});
test('application: requires accepting the bylaws', () => assert.equal(applicationSchema.safeParse({ ...valid, acceptsBylaws: false }).success, false));
test('application: allows an empty email string but not an invalid one', () => {
  assert.ok(applicationSchema.safeParse({ ...valid, email: '' }).success);
  assert.equal(applicationSchema.safeParse({ ...valid, email: 'nope' }).success, false);
});
test('application: rejects short phone numbers', () => assert.equal(applicationSchema.safeParse({ ...valid, phone: '123' }).success, false));
test('contact: needs name, valid email, and a message', () => {
  assert.ok(contactSchema.safeParse({ name: 'Sara', email: 's@example.org', message: 'Hello there' }).success);
  assert.equal(contactSchema.safeParse({ name: 'Sara', email: 'bad', message: 'Hello there' }).success, false);
  assert.equal(contactSchema.safeParse({ name: 'S', email: 's@example.org', message: 'Hello there' }).success, false);
});
test('partnership: requires organization and type', () => {
  assert.ok(partnershipSchema.safeParse({ organization: 'Acme', type: 'Investor', contactName: 'Li', email: 'l@acme.org', message: 'Let us talk' }).success);
  assert.equal(partnershipSchema.safeParse({ type: 'Investor' }).success, false);
});
test('user: enforces 10+ character passwords and known roles', () => {
  const u = { name: 'Admin Two', email: 'a2@example.org', password: 'longenough1', role: 'editor' };
  assert.ok(userCreateSchema.safeParse(u).success);
  assert.equal(userCreateSchema.safeParse({ ...u, password: 'short' }).success, false);
  assert.equal(userCreateSchema.safeParse({ ...u, role: 'root' }).success, false);
});

import { siteSettingsSchema } from '../src/schemas.js';
test('site settings: accepts known keys with https links and a Google embed map', () => {
  assert.ok(siteSettingsSchema.safeParse({ 'contact.phone': '+251 11 000 0000', 'social.facebook': 'https://facebook.com/beco', 'contact.mapUrl': 'https://www.google.com/maps/embed?pb=abc', 'hero.image': '', 'hero.image2': 'https://example.org/a.jpg', 'hero.image3': '' }).success);
});
test('site settings: rejects unknown keys, plain http, and non-embed map links', () => {
  assert.equal(siteSettingsSchema.safeParse({ 'admin.secret': 'x' }).success, false);
  assert.equal(siteSettingsSchema.safeParse({ 'social.facebook': 'http://facebook.com/beco' }).success, false);
  assert.equal(siteSettingsSchema.safeParse({ 'social.facebook': 'javascript:alert(1)' }).success, false);
  assert.equal(siteSettingsSchema.safeParse({ 'contact.mapUrl': 'https://evil.example/map' }).success, false);
});

import { changePasswordSchema, userUpdateSchema, decisionSchema } from '../src/schemas.js';
test('change password: needs 10+ characters and a different password', () => {
  assert.ok(changePasswordSchema.safeParse({ currentPassword: 'oldpassword1', newPassword: 'brandnewpass1' }).success);
  assert.equal(changePasswordSchema.safeParse({ currentPassword: 'oldpassword1', newPassword: 'short' }).success, false);
  assert.equal(changePasswordSchema.safeParse({ currentPassword: 'samepassword1', newPassword: 'samepassword1' }).success, false);
});
test('user update: accepts partial changes, rejects bad roles and short passwords', () => {
  assert.ok(userUpdateSchema.safeParse({ active: false }).success);
  assert.ok(userUpdateSchema.safeParse({ name: 'New Name', role: 'editor' }).success);
  assert.equal(userUpdateSchema.safeParse({ role: 'root' }).success, false);
  assert.equal(userUpdateSchema.safeParse({ password: 'short' }).success, false);
});
test('application decision: only approved or rejected, note under 500 characters', () => {
  assert.ok(decisionSchema.safeParse({ status: 'approved' }).success);
  assert.equal(decisionSchema.safeParse({ status: 'pending' }).success, false);
  assert.equal(decisionSchema.safeParse({ status: 'rejected', reviewNote: 'x'.repeat(501) }).success, false);
});
