import { L, useList } from '../useList';
import { useLang } from '../i18n';
import { useSeo } from '../useSeo';
import Status from '../components/Status';

export default function Resources() {
  const { lang } = useLang();
  const { items, state } = useList('/resources');
  useSeo('Resources', 'Annual reports, guides, and training materials from BECO.');
  // Group by kind; annual reports come first.
  const groups = items.reduce((g: Record<string, any[]>, r: any) => { (g[r.kind || 'Other documents'] ??= []).push(r); return g; }, {});
  const names = Object.keys(groups).sort((a, b) => (/annual/i.test(a) ? -1 : /annual/i.test(b) ? 1 : a.localeCompare(b)));
  return (
    <section className="mx-auto max-w-4xl px-5 py-16">
      <h1 className="text-4xl font-extrabold text-navy">Resources</h1>
      <Status state={state} count={items.length} empty="No documents are published yet. Annual reports, guides, and training materials will appear here." />
      {names.map((k) => (
        <div key={k} className="mt-10"><h2 className="text-2xl font-extrabold text-navy">{k}</h2>
          <ul className="mt-3 divide-y divide-navy/15 border-y border-navy/15">{groups[k].map((r: any) => <li key={r._id} className="py-4 flex justify-between gap-4"><b>{L(r.title, lang)}</b>{r.fileUrl && <a href={r.fileUrl} target="_blank" rel="noopener noreferrer" className="text-brand font-semibold underline">Download</a>}</li>)}</ul>
        </div>
      ))}
    </section>
  );
}
