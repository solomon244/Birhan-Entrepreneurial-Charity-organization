import { useSeo } from '../useSeo';
import { useState } from 'react';
import { L, useList } from '../useList';
import { useLang } from '../i18n';
import { api, errMsg } from '../api';
import Status from '../components/Status';

function Register({ id }: { id: string }) {
  const [s, setS] = useState<'idle' | 'open' | 'sent'>('idle');
  const [err, setErr] = useState('');
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try { await api.post(`/events/${id}/register`, Object.fromEntries(new FormData(e.currentTarget))); setS('sent'); } catch (x) { setErr(errMsg(x)); }
  };
  if (s === 'sent') return <p className="mt-3 font-semibold">You are registered. We will contact you with details.</p>;
  if (s === 'idle') return <button onClick={() => setS('open')} className="mt-3 bg-amber text-navy font-bold px-4 py-2 rounded">Register</button>;
  return (
    <form onSubmit={submit} className="mt-3 grid gap-3 max-w-sm">
      <label>Name<input name="name" required minLength={2} className="block w-full border border-navy/30 rounded px-3 py-2" /></label>
      <label>Phone<input name="phone" required minLength={7} className="block w-full border border-navy/30 rounded px-3 py-2" /></label>
      <label>Email (optional)<input name="email" type="email" className="block w-full border border-navy/30 rounded px-3 py-2" /></label>
      {err && <p role="alert" className="text-red-700">{err}</p>}
      <button className="bg-amber text-navy font-bold px-4 py-2 rounded">Confirm registration</button>
    </form>
  );
}

export default function Events() {
  useSeo('Events', 'Workshops, meetups, exhibitions, and training from BECO.');
  const { lang } = useLang();
  const { items, state } = useList('/events');
  const now = Date.now();
  const when = (i: any) => (i.startsAt ? new Date(i.startsAt).getTime() : 0);
  const upcoming = items.filter((i: any) => when(i) >= now), past = items.filter((i: any) => when(i) < now);
  const card = (i: any, reg: boolean) => (
    <li key={i._id} className="py-6 border-b border-navy/15">
      <h3 className="text-xl font-bold text-navy">{L(i.title, lang)}</h3>
      <p className="text-sm text-ink/70">{[i.startsAt && new Date(i.startsAt).toLocaleDateString(lang === 'am' ? 'am-ET' : 'en-GB', { dateStyle: 'long' }), i.location, i.type].filter(Boolean).join(', ')}</p>
      <p className="mt-2">{L(i.summary, lang)}</p>
      {reg && i.registrationOpen && <Register id={i._id} />}
      {!reg && i.gallery?.length > 0 && <div className="mt-3 flex gap-2 overflow-x-auto">{i.gallery.map((g: string) => <img key={g} src={g} alt="" loading="lazy" className="h-28 rounded" />)}</div>}
    </li>
  );
  return (
    <section className="mx-auto max-w-4xl px-5 py-16">
      <h1 className="text-4xl font-extrabold text-navy">Community and events</h1>
      <Status state={state} count={items.length} empty="No events are published yet." />
      {upcoming.length > 0 && <><h2 className="mt-10 text-2xl font-extrabold text-navy">Upcoming</h2><ul>{upcoming.map((i: any) => card(i, true))}</ul></>}
      {past.length > 0 && <><h2 className="mt-10 text-2xl font-extrabold text-navy">Past events</h2><ul>{past.map((i: any) => card(i, false))}</ul></>}
    </section>
  );
}
