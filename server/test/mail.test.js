import test from 'node:test';
import assert from 'node:assert/strict';
import { notify } from '../src/utils/mail.js';

test('notify does nothing and does not throw when SMTP is not configured', async () => {
  delete process.env.SMTP_HOST;
  await assert.doesNotReject(() => notify('Subject', 'Body'));
});
