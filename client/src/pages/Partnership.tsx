import { useSeo } from '../useSeo';
import { useState } from 'react';
import { api, errMsg } from '../api';
import { useList } from '../useList';

const types = ['Development organization', 'Government institution', 'Private sector company', 'Investor', 'Training institution', 'Mentor or professional'];

export default function Partnership() {
  useSeo('Partnerships', 'Partner with BECO as an institution, investor, company, or mentor.');
  const partners = useList('/partners');
  const [s, setS] = useState<'idle' | 'sent'>('idle');
  const [err, setErr] = useState('');
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setErr('');
    try { await api.post('/partnership/inquire', Object.fromEntries(new FormData(e.currentTarget))); setS('sent'); } catch (x) { setErr(errMsg(x)); }
  };
  const f = 'mt-1 w-full border border-navy/30 rounded px-3 py-2 bg-white';
  const confirmed = partners.items.filter((p: any) => p.confirmed);
  return (
    <section className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="text-4xl font-extrabold text-navy">Partner with BECO</h1>
      <p className="mt-4 leading-relaxed">BECO works with government and non-government institutions, investors, training institutions, companies, and mentors. Tell us how you would like to work together.</p>
      {confirmed.length > 0 && <ul className="mt-8 flex flex-wrap gap-6 items-center">{confirmed.map((p: any) => <li key={p._id}>{p.logo ? <img src={p.logo} alt={p.name} className="h-12" /> : p.name}</li>)}</ul>}
      {s === 'sent' ? <p className="mt-10 font-semibold">Thank you. We will reply by email.</p> : (
        <form onSubmit={submit} className="mt-10 space-y-5">
          <div><label htmlFor="organization" className="font-semibold">Organization</label><input id="organization" name="organization" required minLength={2} className={f} /></div>
          <div><label htmlFor="type" className="font-semibold">Partner type</label><select id="type" name="type" required className={f}>{types.map((t) => <option key={t}>{t}</option>)}</select></div>
          <div><label htmlFor="contactName" className="font-semibold">Contact person</label><input id="contactName" name="contactName" required className={f} /></div>
          <div><label htmlFor="pemail" className="font-semibold">Email</label><input id="pemail" name="email" type="email" required className={f} /></div>
          <div><label htmlFor="pmsg" className="font-semibold">How would you like to partner?</label><textarea id="pmsg" name="message" rows={4} required minLength={5} className={f} /></div>
          {err && <p role="alert" className="text-red-700">{err}</p>}
          <button className="bg-amber text-navy font-bold px-6 py-3 rounded">Send inquiry</button>
        </form>
      )}
    </section>
  );
}
