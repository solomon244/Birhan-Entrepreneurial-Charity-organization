import { useSeo } from '../useSeo';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { L, useList } from '../useList';
import { useLang } from '../i18n';
import Status from '../components/Status';

export default function Startups() {
  useSeo('Startups and entrepreneurs', 'Startups and entrepreneurs supported by BECO in Debre Berhan.');
  const { lang } = useLang();
  const [q, setQ] = useState('');
  const [sector, setSector] = useState('');
  const { items, state } = useList('/startups', { q: q || undefined, sector: sector || undefined, approvedForPublication: undefined });
  const sectors = [...new Set(items.map((i: any) => i.sector).filter(Boolean))];
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <h1 className="text-4xl font-extrabold text-navy">Startups and entrepreneurs</h1>
      <div className="mt-6 flex flex-wrap gap-3">
        <input aria-label="Search startups" placeholder="Search by name or sector" value={q} onChange={(e) => setQ(e.target.value)} className="border border-navy/30 rounded px-3 py-2 bg-white" />
        <select aria-label="Filter by sector" value={sector} onChange={(e) => setSector(e.target.value)} className="border border-navy/30 rounded px-3 py-2 bg-white"><option value="">All sectors</option>{sectors.map((s: any) => <option key={s}>{s}</option>)}</select>
      </div>
      <Status state={state} count={items.length} empty="No profiles are published yet. Profiles appear here after the founder approves publication." />
      <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {items.filter((i: any) => i.approvedForPublication !== false).map((i: any) => (
          <li key={i._id}>
            {i.image ? <img src={i.image} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover rounded" /> : <div className="aspect-[4/3] bg-navy/10 rounded" />}
            <h2 className="mt-3 text-xl font-bold text-navy"><Link to={`/startups/${i.slug || i._id}`} className="hover:text-brand">{L(i.title, lang)}</Link></h2>
            <p className="text-sm text-ink/70">{[i.sector, i.location, i.founder].filter(Boolean).join(', ')}</p>
            <p className="mt-2">{L(i.summary, lang)}</p>
            {i.website && <a href={i.website} rel="noopener noreferrer" className="text-brand underline">Visit website</a>}
          </li>
        ))}
      </ul>
    </section>
  );
}
