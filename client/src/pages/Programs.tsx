import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useSeo } from '../useSeo';
import { useLang } from '../i18n';

type P = { _id: string; slug?: string; title?: { en?: string; am?: string }; summary?: { en?: string; am?: string } };

export default function Programs({ embedded = false }: { embedded?: boolean }) {
  const { t, lang } = useLang();
  useSeo(embedded ? undefined : 'Programs', embedded ? undefined : 'BECO programs: business incubation, capacity building, market linkages, operations support, and research.');
  const [items, setItems] = useState<P[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  useEffect(() => {
    api.get('/programs').then((r) => { setItems(r.data.items); setState('ready'); }).catch(() => setState('error'));
  }, []);
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <h2 className="text-3xl font-extrabold text-navy">{t.programsTitle}</h2>
      {state === 'loading' && <p className="mt-6">Loading…</p>}
      {state === 'error' && <p className="mt-6 text-red-700">Programs could not be loaded. Check that the API is running and try again.</p>}
      {state === 'ready' && items.length === 0 && <p className="mt-6">No programs are published yet. Add them in the admin dashboard.</p>}
      <ul className="mt-8 divide-y divide-navy/15 border-y border-navy/15">
        {items.map((p) => (
          <li key={p._id} className="py-6 grid md:grid-cols-12 gap-3">
            <h3 className="md:col-span-5 text-xl font-bold text-navy"><Link to={`/programs/${p.slug || p._id}`} className="hover:text-brand">{p.title?.[lang] || p.title?.en}</Link></h3>
            <p className="md:col-span-7 leading-relaxed">{p.summary?.[lang] || p.summary?.en}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
