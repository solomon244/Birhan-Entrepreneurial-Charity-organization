import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { useLang } from '../i18n';
import { L } from '../useList';
import { useSeo } from '../useSeo';

const lines = (t?: string) => (t || '').split('\n').map((x) => x.trim()).filter(Boolean);

export default function ProgramDetail() {
  const { id } = useParams();
  const { lang } = useLang();
  const [p, setP] = useState<any>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'missing'>('loading');
  useEffect(() => { api.get(`/programs/${id}`).then((r) => { setP(r.data); setState('ready'); }).catch(() => setState('missing')); }, [id]);
  useSeo(p && L(p.title, lang), p && L(p.summary, lang));
  if (state === 'loading') return <p className="p-10">Loading…</p>;
  if (state === 'missing') return <section className="mx-auto max-w-3xl px-5 py-16"><h1 className="text-3xl font-extrabold text-navy">Program not found</h1><Link to="/programs" className="mt-4 inline-block text-brand underline">See all programs</Link></section>;
  const block = (title: string, v: any, list = true) => { const t = L(v, lang); return t ? <div className="mt-10"><h2 className="text-2xl font-extrabold text-navy">{title}</h2>{list ? <ul className="mt-3 list-disc pl-6 space-y-1">{lines(t).map((x) => <li key={x}>{x}</li>)}</ul> : <p className="mt-3 leading-relaxed">{t}</p>}</div> : null; };
  return (
    <article className="mx-auto max-w-3xl px-5 py-16">
      <Link to="/programs" className="text-brand underline">All programs</Link>
      <h1 className="mt-4 text-4xl font-extrabold text-navy">{L(p.title, lang)}</h1>
      {p.image && <img src={p.image} alt="" className="mt-6 w-full rounded aspect-video object-cover" />}
      <p className="mt-6 text-lg leading-relaxed">{L(p.summary, lang)}</p>
      {block('Objectives', p.objectives)}{block('Who it is for', p.targetParticipants, false)}{block('Activities', p.activities)}{block('Expected outcomes', p.outcomes)}{block('Details', p.body, false)}
      <div className="mt-12 border-t border-navy/15 pt-6">
        {p.applicationOpen ? <Link to="/membership" className="bg-amber text-navy font-bold px-6 py-3 rounded inline-block">Apply to join BECO</Link> : <p className="text-ink/70">Applications for this program are not open right now. Members hear about new openings first.</p>}
      </div>
    </article>
  );
}
