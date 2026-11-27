import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { useLang } from '../i18n';
import { L, useList } from '../useList';
import { useSeo } from '../useSeo';
import Status from '../components/Status';

export function NewsList() {
  const { lang } = useLang();
  const { items, state } = useList('/news');
  useSeo('News', 'News and announcements from Birhan Entrepreneurial Charity Organization.');
  return (
    <section className="mx-auto max-w-4xl px-5 py-16">
      <h1 className="text-4xl font-extrabold text-navy">News and articles</h1>
      <Status state={state} count={items.length} empty="No articles are published yet." />
      <ul className="mt-8 divide-y divide-navy/15 border-y border-navy/15">
        {items.map((n: any) => <li key={n._id} className="py-5"><Link to={`/news/${n._id}`} className="text-xl font-bold text-navy hover:text-brand">{L(n.title, lang)}</Link><p className="mt-1">{L(n.summary, lang)}</p></li>)}
      </ul>
    </section>
  );
}
export function NewsDetail() {
  const { id } = useParams();
  const { lang } = useLang();
  const [n, setN] = useState<any>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => { api.get(`/news/${id}`).then((r) => setN(r.data)).catch(() => setMissing(true)); }, [id]);
  useSeo(n && L(n.title, lang), n && L(n.summary, lang));
  if (missing) return <p className="p-10">Article not found. <Link to="/news" className="text-brand underline">Back to news</Link></p>;
  if (!n) return <p className="p-10">Loading…</p>;
  return (
    <article className="mx-auto max-w-3xl px-5 py-16">
      <Link to="/news" className="text-brand underline">All news</Link>
      <h1 className="mt-4 text-4xl font-extrabold text-navy">{L(n.title, lang)}</h1>
      {n.image && <img src={n.image} alt="" className="mt-6 w-full rounded aspect-video object-cover" />}
      <div className="mt-6 space-y-4 leading-relaxed">{L(n.body, lang).split('\n').filter(Boolean).map((p: string, i: number) => <p key={i}>{p}</p>)}</div>
    </article>
  );
}
