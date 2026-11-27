import test from 'node:test';
import assert from 'node:assert/strict';
import { requireRole } from '../src/middleware/auth.js';

const run = (role, allowed) => {
  let status = null, nexted = false;
  const res = { status(c) { status = c; return this; }, json() { return this; } };
  requireRole(...allowed)({ user: { role } }, res, () => { nexted = true; });
  return { status, nexted };
};

test('super_admin passes every role check', () => assert.equal(run('super_admin', ['membership_officer']).nexted, true));
test('allowed role passes', () => assert.equal(run('editor', ['admin', 'editor']).nexted, true));
test('editor cannot access admin-only routes', () => { const r = run('editor', ['admin']); assert.equal(r.nexted, false); assert.equal(r.status, 403); });
test('membership officer cannot edit content', () => assert.equal(run('membership_officer', ['admin', 'editor']).status, 403));
