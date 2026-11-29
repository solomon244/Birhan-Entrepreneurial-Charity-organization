import { FormEvent, useEffect, useState } from 'react';
import { api, errMsg } from '../api';
import { PageHeader } from './ui';
import { compressImage } from '../compressImage';

const fields: { key: string; label: string; hint?: string; image?: boolean }[] = [
  { key: 'hero.image', label: 'Homepage photo 1', image: true, hint: 'Shown full width behind the headline. Use wide landscape photos of real BECO members or activities, at least 1600 px wide (2000 px is best). Photos are kept sharp, and only the left side behind the headline is darkened. Add up to three and the homepage rotates them. With none, the site shows sample illustrations.' },
  { key: 'hero.image2', label: 'Homepage photo 2', image: true },
  { key: 'hero.image3', label: 'Homepage photo 3', image: true },
  { key: 'contact.address', label: 'Office address', hint: 'Shown in the footer and on the Contact page.' },
  { key: 'contact.phone', label: 'Phone' },
  { key: 'contact.email', label: 'Public email' },
  { key: 'contact.mapUrl', label: 'Map address', hint: 'In Google Maps: Share > Embed a map > copy the address after src=" (starts with https://www.google.com/maps/embed). Leave empty until the office location is confirmed.' },
  { key: 'social.facebook', label: 'Facebook page address' },
  { key: 'social.telegram', label: 'Telegram channel address' },
  { key: 'social.linkedin', label: 'LinkedIn page address' },
  { key: 'social.youtube', label: 'YouTube channel address' },
];

export default function SiteSettings() {
  const [v, setV] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState(false);
  useEffect(() => { api.get('/site').then((r) => setV(r.data)).catch((e) => setMsg(errMsg(e))); }, []);
  const upload = async (key: string, file?: File) => {
    if (!file) return;
    const fd = new FormData(); fd.append('file', await compressImage(file, 2000, 0.88)); // homepage photos stay sharp on large screens
    try { const r = await api.post('/admin/media', fd); setV((p) => ({ ...p, [key]: r.data.url })); } catch (e) { setMsg(errMsg(e)); }
  };
  const save = async (e: FormEvent) => {
    e.preventDefault(); setOk(false); setMsg('');
    const body = Object.fromEntries(fields.map((f) => [f.key, (v[f.key] ?? '').trim()]));
    try { await api.put('/admin/site', body); setOk(true); } catch (x: any) { setMsg(x?.response?.data?.issues?.[0]?.message ?? errMsg(x)); }
  };
  const inp = 'mt-1 w-full border border-navy/30 rounded px-3 py-2 bg-white';
  return (
    <form onSubmit={save} className="max-w-2xl space-y-5">
      <PageHeader title="Website settings" />
      <p>These details appear on the public website. Leave a field empty to hide it.</p>
      {fields.map((f) => (
        <div key={f.key}>
          <label htmlFor={f.key} className="font-semibold">{f.label}</label>
          {f.hint && <p className="text-sm text-ink/70">{f.hint}</p>}
          {f.image ? (
            <div className="mt-1"><input id={f.key} type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => upload(f.key, e.target.files?.[0])} />{v[f.key] && <img src={v[f.key]} alt="" className="mt-2 h-32 rounded object-cover" />}</div>
          ) : <input id={f.key} className={inp} value={v[f.key] ?? ''} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />}
        </div>
      ))}
      {msg && <p role="alert" className="text-red-700">{msg}</p>}
      {ok && <p role="status" className="font-semibold text-brand">Saved. Changes show on the website within a minute.</p>}
      <button className="bg-amber text-navy font-bold px-6 py-2 rounded">Save settings</button>
    </form>
  );
}
