import { useLang } from '../i18n';
import { L, useList } from '../useList';
import { useSeo } from '../useSeo';
import Status from '../components/Status';

export default function Gallery() {
  const { t, lang } = useLang();
  const { items, state } = useList('/gallery', { limit: 100 });
  useSeo(t.nav.gallery, t.galleryTitle);
  const photos = items.filter((p: any) => p.image);
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <h1 className="text-4xl font-extrabold text-navy">{t.galleryTitle}</h1>
      <Status state={state} count={photos.length} empty="No photos have been published yet." />
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((p: any) => (
          <li key={p._id}>
            <a href={p.image} target="_blank" rel="noopener noreferrer" aria-label={L(p.title, lang) || 'Open photo'}><img src={p.image} alt={L(p.title, lang)} loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover transition-opacity hover:opacity-90" /></a>
            {L(p.title, lang) && <p className="mt-2 text-sm text-ink/80">{L(p.title, lang)}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
