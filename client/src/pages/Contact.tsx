import { useSeo } from '../useSeo';
import { useState } from 'react';
import { api } from '../api';
import { useLang } from '../i18n';
import { socials, useSite } from '../site';

export default function Contact() {
  useSeo('Contact', 'Contact BECO in Debre Berhan, Ethiopia.');
  const { t } = useLang();
  const site = useSite();
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('sending');
    const f = Object.fromEntries(new FormData(e.currentTarget));
    try { await api.post('/contact', f); setStatus('sent'); } catch { setStatus('error'); }
  };
  const field = 'mt-1 w-full border border-navy/30 rounded px-3 py-2 bg-white';
  return (
    <section className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="text-3xl font-extrabold text-navy">{t.contactTitle}</h1>
      <address className="mt-3 not-italic space-y-1"><p>{site['contact.address'] || t.footer}</p>{site['contact.phone'] && <p><a className="text-brand underline" href={`tel:${site['contact.phone'].replace(/\s/g, '')}`}>{site['contact.phone']}</a></p>}{site['contact.email'] && <p><a className="text-brand underline" href={`mailto:${site['contact.email']}`}>{site['contact.email']}</a></p>}<p className="flex gap-4">{socials.filter(([k]) => site[k]).map(([k, n]) => <a key={k} className="text-brand underline" href={site[k]} target="_blank" rel="noopener noreferrer">{n}</a>)}</p></address>
      {site['contact.mapUrl'] && <iframe title="BECO office location" src={site['contact.mapUrl']} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="mt-6 w-full h-72 rounded border-0" />}
      {status === 'sent' ? <p className="mt-8 font-semibold">Message sent. We will reply by email.</p> : (
        <form onSubmit={submit} className="mt-8 space-y-5">
          <div><label htmlFor="name" className="font-semibold">Name</label><input id="name" name="name" required minLength={2} className={field} /></div>
          <div><label htmlFor="email" className="font-semibold">Email</label><input id="email" name="email" type="email" required className={field} /></div>
          <div><label htmlFor="message" className="font-semibold">Message</label><textarea id="message" name="message" rows={5} required minLength={5} className={field} /></div>
          {status === 'error' && <p role="alert" className="text-red-700">Your message was not sent. Try again in a moment.</p>}
          <button disabled={status === 'sending'} className="bg-amber text-navy font-bold px-6 py-3 rounded disabled:opacity-60">{t.send}</button>
        </form>
      )}
    </section>
  );
}
