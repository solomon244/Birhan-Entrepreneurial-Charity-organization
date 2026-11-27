import nodemailer from 'nodemailer';
// Sends a notification to the organization inbox. Silently skipped when SMTP is not configured.
export async function notify(subject, text) {
  if (!process.env.SMTP_HOST || !process.env.NOTIFY_TO) return;
  try {
    const t = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: 587, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } });
    await t.sendMail({ from: process.env.SMTP_USER, to: process.env.NOTIFY_TO, subject, text });
  } catch (e) { console.error('Mail failed', e.message); }
}
