import { useSeo } from '../useSeo';
import { Suspense, lazy } from 'react';
const StatChart = lazy(() => import('../components/StatChart'));
import { L, useList } from '../useList';
import { useLang } from '../i18n';
import Status from '../components/Status';

export default function Impact() {
  useSeo('Impact', 'Verified impact statistics and success stories from BECO.');
  const { lang } = useLang();
  const stats = useList('/impact');
  const stories = useList('/stories');
  const verified = stats.items.filter((s: any) => s.verified && s.published !== false);
  return (
    <section className="mx-auto max-w-5xl px-5 py-16">
      <h1 className="text-4xl font-extrabold text-navy">Our impact</h1>
      <p className="mt-3 max-w-2xl">Only figures verified by BECO are shown here.</p>
      <Status state={stats.state} count={verified.length} empty="Verified statistics will appear here once they are published." />
      {verified.length > 0 && (
        <>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{verified.map((s: any) => <li key={s._id}><p className="text-4xl font-extrabold text-navy">{s.value?.toLocaleString()}{s.unit && <span className="text-lg ml-1">{s.unit}</span>}</p><p>{L(s.label, lang)}</p>{s.source && <p className="text-xs text-ink/60">Source: {s.source}</p>}</li>)}</ul>
          {verified.length > 1 && <div className="mt-10 h-64" role="img" aria-label="Bar chart of verified statistics"><Suspense fallback={null}><StatChart data={verified.map((s: any) => ({ name: L(s.label, lang), value: s.value }))} /></Suspense></div>}
        </>
      )}
      <h2 className="mt-16 text-2xl font-extrabold text-navy">Success stories</h2>
      <Status state={stories.state} count={stories.items.length} empty="No success stories are published yet." />
      <ul className="mt-6 grid gap-8 md:grid-cols-2">{stories.items.map((s: any) => <li key={s._id}>{s.image && <img src={s.image} alt="" loading="lazy" className="aspect-video w-full object-cover rounded" />}<h3 className="mt-3 text-xl font-bold text-navy">{L(s.title, lang)}</h3><p>{L(s.summary, lang)}</p></li>)}</ul>
    </section>
  );
}
