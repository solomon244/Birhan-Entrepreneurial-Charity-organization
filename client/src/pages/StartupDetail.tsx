import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { useLang } from '../i18n';
import { L } from '../useList';
import { useSeo } from '../useSeo';

export default function StartupDetail() {
  const { id } = useParams();
  const { lang } = useLang();
  const [s, setS] = useState<any>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => { api.get(`/startups/${id}`).then((r) => setS(r.data)).catch(() => setMissing(true)); }, [id]);
  useSeo(s && L(s.title, lang), s && L(s.summary, lang));
  if (missing) return <section className="mx-auto max-w-3xl px-5 py-16"><h1 className="text-3xl font-extrabold text-navy">Profile not found</h1><Link to="/startups" className="mt-4 inline-block text-brand underline">All startups</Link></section>;
  if (!s) return <p className="p-10">Loading…</p>;
  const links: string[] = [s.website, ...(s.social || [])].filter((x) => /^https:\/\//.test(x || ''));
  return (
    <article className="mx-auto max-w-3xl px-5 py-16">
      <Link to="/startups" className="text-brand underline">All startups</Link>
      <h1 className="mt-4 text-4xl font-extrabold text-navy">{L(s.title, lang)}</h1>
      <p className="mt-1 text-ink/70">{[s.sector, s.location, s.founder && `Founder: ${s.founder}`].filter(Boolean).join(', ')}</p>
      {s.image && <img src={s.image} alt="" className="mt-6 w-full rounded aspect-video object-cover" />}
      <p className="mt-6 text-lg leading-relaxed">{L(s.summary, lang)}</p>
      <div className="mt-4 space-y-4 leading-relaxed">{L(s.body, lang).split('\n').filter(Boolean).map((p: string, i: number) => <p key={i}>{p}</p>)}</div>
      {links.length > 0 && <ul className="mt-6 flex flex-wrap gap-4">{links.map((u) => <li key={u}><a href={u} target="_blank" rel="noopener noreferrer" className="text-brand underline">{new URL(u).hostname}</a></li>)}</ul>}
    </article>
  );
}
