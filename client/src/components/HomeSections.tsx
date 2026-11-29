import { Link } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { ArrowRight, Award, Eye, GraduationCap, Handshake, HeartHandshake, Leaf, Lightbulb, Mountain, Rocket, Scale, Settings, ShieldCheck, Sparkles, Target, TrendingUp, Users, Zap } from 'lucide-react';
const StatChart = lazy(() => import('./StatChart'));
import { useLang } from '../i18n';
import { L, useList } from '../useList';

// Every block hides itself when it has no published content, so the homepage never shows invented material.
const Block = ({ title, to, children, tone = 'paper' }: { title: string; to?: string; children: React.ReactNode; tone?: 'paper' | 'white' }) => {
  const { t } = useLang();
  return (
    <section className={tone === 'white' ? 'bg-white py-16' : 'py-16'}>
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex items-end justify-between gap-4"><h2 className="text-3xl font-extrabold text-navy">{title}</h2>{to && <Link to={to} className="text-brand font-semibold underline shrink-0">{t.seeAll}</Link>}</div>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
};
const Img = ({ src }: { src?: string }) => (src ? <img src={src} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover rounded" /> : <div className="aspect-[4/3] w-full rounded bg-navy/10" />);

const VALUE_ICONS = [Lightbulb, Users, Award, Mountain, ShieldCheck, Scale, Zap];

export function AboutSection() {
  const { t } = useLang();
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="block h-1.5 w-16 rounded bg-amber" aria-hidden="true" />
            <h2 className="mt-4 text-4xl font-extrabold text-navy">{t.aboutTitle}</h2>
            <p className="mt-6 text-lg leading-relaxed text-ink/90">{t.aboutText}</p>
            <Link to="/about" className="mt-6 inline-flex items-center gap-2 font-bold text-brand hover:underline">{t.aboutLink}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          <div className="grid gap-5 lg:col-span-6">
            <article className="rounded-2xl bg-navy p-7 text-white">
              <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-amber text-navy"><Eye className="h-5 w-5" aria-hidden="true" /></span><h3 className="text-xl font-extrabold">{t.visionTitle}</h3></div>
              <p className="mt-4 leading-relaxed text-white/90">{t.vision}</p>
            </article>
            <article className="rounded-2xl bg-[#FBE3C0] p-7 text-navy">
              <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-navy text-white"><Target className="h-5 w-5" aria-hidden="true" /></span><h3 className="text-xl font-extrabold">{t.missionTitle}</h3></div>
              <p className="mt-4 leading-relaxed">{t.mission}</p>
            </article>
          </div>
        </div>

        <div className="mt-16">
          <h3 className="text-2xl font-extrabold text-navy">{t.valuesTitle}</h3>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {t.values.map((v, i) => {
              const Icon = VALUE_ICONS[i] ?? Sparkles;
              return <li key={v} className="flex flex-col items-center gap-2 rounded-xl border border-navy/10 bg-paper px-3 py-5 text-center transition-colors hover:border-amber"><Icon className="h-7 w-7 text-brand" aria-hidden="true" /><span className="text-sm font-bold text-navy">{v}</span></li>;
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

const FOCUS = [
  { Icon: GraduationCap, bg: '#17365D', fg: '#fff' },
  { Icon: TrendingUp, bg: '#2864A5', fg: '#fff' },
  { Icon: Rocket, bg: '#E89A36', fg: '#17365D' },
  { Icon: HeartHandshake, bg: '#0F2540', fg: '#fff' },
  { Icon: Leaf, bg: '#2E7D5B', fg: '#fff' },
];
export function Focus() {
  const { t } = useLang();
  return (
    <section className="py-20">
      <div className="mx-auto max-w-6xl px-5">
        <span className="block h-1.5 w-16 rounded bg-amber" aria-hidden="true" />
        <h2 className="mt-4 text-4xl font-extrabold text-navy">{t.focusTitle}</h2>
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {t.focus.map((f, i) => {
            const c = FOCUS[i]; const Icon = c.Icon;
            return (
              <li key={f} className={`group relative overflow-hidden rounded-2xl border border-navy/10 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg ${i < 3 ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
                <span className="absolute right-5 top-3 text-6xl font-extrabold text-navy/[0.06]" aria-hidden="true">{i + 1}</span>
                <span style={{ backgroundColor: c.bg, color: c.fg }} className="grid h-12 w-12 place-items-center rounded-xl"><Icon className="h-6 w-6" aria-hidden="true" /></span>
                <h3 className="mt-5 text-lg font-extrabold leading-snug text-navy">{f}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/80">{t.focusDesc[i]}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export function FeaturedStartups() {
  const { t, lang } = useLang();
  const { items } = useList('/startups', { limit: 3 });
  if (!items.length) return null;
  return (
    <Block title={t.startupsTitle} to="/startups">
      <ul className="grid gap-8 md:grid-cols-3">{items.map((i: any) => <li key={i._id}><Img src={i.image} /><h3 className="mt-3 text-xl font-bold text-navy">{L(i.title, lang)}</h3><p className="text-sm text-ink/70">{[i.sector, i.location].filter(Boolean).join(', ')}</p><p className="mt-1">{L(i.summary, lang)}</p></li>)}</ul>
    </Block>
  );
}

export function UpcomingEvents() {
  const { t, lang } = useLang();
  const { items } = useList('/events', { limit: 20 });
  const upcoming = items.filter((e: any) => e.startsAt && new Date(e.startsAt).getTime() >= Date.now()).sort((a: any, b: any) => +new Date(a.startsAt) - +new Date(b.startsAt)).slice(0, 3);
  if (!upcoming.length) return null;
  return (
    <Block title={t.eventsTitle} to="/events" tone="white">
      <ul className="grid gap-6 md:grid-cols-3">{upcoming.map((e: any) => <li key={e._id} className="border-l-4 border-amber pl-4"><p className="text-sm font-semibold text-brand">{new Date(e.startsAt).toLocaleDateString(lang === 'am' ? 'am-ET' : 'en-GB', { dateStyle: 'long' })}</p><h3 className="text-xl font-bold text-navy">{L(e.title, lang)}</h3><p className="text-sm text-ink/70">{[e.location, e.type].filter(Boolean).join(', ')}</p></li>)}</ul>
    </Block>
  );
}

export function ImpactStrip() {
  const { t, lang } = useLang();
  const { items } = useList('/impact');
  const v = items.filter((s: any) => s.verified && s.published !== false);
  if (!v.length) return null;
  return (
    <section className="bg-navy text-white py-16">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex items-end justify-between"><h2 className="text-3xl font-extrabold">{t.impactTitle}</h2><Link to="/impact" className="underline text-amber">{t.seeAll}</Link></div>
        <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{v.slice(0, 4).map((s: any) => <li key={s._id}><p className="text-5xl font-extrabold text-amber">{s.value?.toLocaleString()}{s.unit && <span className="text-xl ml-1">{s.unit}</span>}</p><p className="mt-1">{L(s.label, lang)}</p></li>)}</ul>
        {v.length > 2 && <div className="mt-10 h-56" role="img" aria-label="Chart of verified statistics"><Suspense fallback={null}><StatChart fill="#E89A36" axis="#fff" data={v.map((s: any) => ({ name: L(s.label, lang), value: s.value }))} /></Suspense></div>}
      </div>
    </section>
  );
}

export function Stories() {
  const { t, lang } = useLang();
  const { items } = useList('/stories', { limit: 2 });
  if (!items.length) return null;
  return (
    <Block title={t.storiesTitle} to="/impact">
      <ul className="grid gap-8 md:grid-cols-2">{items.map((s: any) => <li key={s._id} className="grid gap-4 sm:grid-cols-5"><div className="sm:col-span-2"><Img src={s.image} /></div><div className="sm:col-span-3"><h3 className="text-xl font-bold text-navy">{L(s.title, lang)}</h3>{s.person && <p className="text-sm text-ink/70">{s.person}</p>}<p className="mt-2">{L(s.summary, lang)}</p></div></li>)}</ul>
    </Block>
  );
}

const CARD: Record<string, { bg: string; fg: string; Icon: typeof Rocket }> = {
  'business-development': { bg: '#17365D', fg: '#FFFFFF', Icon: Rocket },
  'innovation-capacity': { bg: '#D6E4F5', fg: '#17365D', Icon: GraduationCap },
  'market-linkages': { bg: '#2864A5', fg: '#FFFFFF', Icon: Handshake },
  'operations-support': { bg: '#FBE3C0', fg: '#17365D', Icon: Settings },
  'research-sustainability': { bg: '#2E7D5B', fg: '#FFFFFF', Icon: Leaf },
};
export function ServiceCards() {
  const { t, lang } = useLang();
  const { items } = useList('/programs', { limit: 6 });
  if (!items.length) return null;
  return (
    <section className="mx-auto max-w-6xl px-5 pb-16">
      <h2 className="sr-only">{t.programsTitle}</h2>
      <ul className="grid gap-5 md:grid-cols-2">
        {items.map((p: any, i: number) => {
          const c = CARD[p.category] ?? { bg: '#17365D', fg: '#FFFFFF', Icon: Sparkles };
          return (
            <li key={p._id} className={items.length % 2 === 1 && i === items.length - 1 ? 'md:col-span-2' : ''}>
              <Link to={`/programs/${p.slug || p._id}`} style={{ backgroundColor: c.bg, color: c.fg }} className="group relative flex min-h-[132px] items-center overflow-hidden rounded-[2rem] px-8 py-6 transition-transform hover:-translate-y-1">
                <c.Icon className="absolute -right-2 top-1/2 h-28 w-28 -translate-y-1/2 opacity-20" aria-hidden="true" />
                <span className="relative max-w-[80%]"><span className="block text-xl font-bold">{L(p.title, lang)}</span><span className="mt-2 flex items-center gap-1 text-sm font-semibold opacity-90">{t.readMore}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span></span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const GALLERY_SAMPLES = ['/sample/hero-1.svg', '/sample/hero-4.svg', '/sample/hero-2.svg', '/sample/hero-5.svg', '/sample/hero-3.svg'];
export function CommunityGallery() {
  const { t, lang } = useLang();
  const photos = useList('/gallery', { limit: 5 });
  const events = useList('/events', { limit: 20 });
  const fromGallery = photos.items.filter((p: any) => p.image).map((p: any) => ({ src: p.image as string, alt: L(p.title, lang) }));
  const fromEvents = events.items.flatMap((e: any) => e.gallery ?? []).filter(Boolean).map((src: string) => ({ src, alt: '' }));
  const real = (fromGallery.length ? fromGallery : fromEvents).slice(0, 5);
  const imgs = real.length ? real : GALLERY_SAMPLES.map((src) => ({ src, alt: '' })); // sample illustrations until real photos are added in Admin > Gallery
  return (
    <section className="bg-navy py-16 text-white">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex items-end justify-between gap-4"><h2 className="text-3xl font-extrabold">{t.galleryTitle}</h2>{fromGallery.length > 0 && <Link to="/gallery" className="shrink-0 font-semibold text-amber underline">{t.seeAll}</Link>}</div>
        <div className="mt-8 grid gap-4 md:grid-cols-6">
          {imgs.map((im, i) => <img key={im.src + i} src={im.src} alt={im.alt} loading="lazy" className={`w-full rounded-lg object-cover aspect-[4/3] ${imgs.length >= 5 ? (i < 2 ? 'md:col-span-3' : 'md:col-span-2') : 'md:col-span-2'}`} />)}
        </div>
      </div>
    </section>
  );
}

export function PartnersRow() {
  const { t } = useLang();
  const { items } = useList('/partners', { limit: 12 });
  const p = items.filter((x: any) => x.confirmed);
  if (!p.length) return null;
  return (
    <section className="py-16">
      <div className="mx-auto max-w-6xl px-5 text-center">
        <h2 className="text-3xl font-extrabold text-navy">{t.partnersTitle}</h2>
        <p className="mt-2 text-ink/75">{t.partnersSub}</p>
        <ul className="mt-10 flex flex-wrap items-center justify-center gap-x-14 gap-y-8">{p.map((x: any) => <li key={x._id}>{x.logo ? <img src={x.logo} alt={x.name} loading="lazy" className="h-14 w-auto object-contain" /> : <span className="font-bold text-navy">{x.name}</span>}</li>)}</ul>
        <Link to="/partnership" className="mt-8 inline-block text-brand font-semibold underline">{t.seeAll}</Link>
      </div>
    </section>
  );
}

export function JoinCta() {
  const { t } = useLang();
  return (
    <section className="bg-amber">
      <div className="mx-auto max-w-6xl px-5 py-14 flex flex-wrap items-center justify-between gap-6">
        <div className="max-w-2xl"><h2 className="text-3xl font-extrabold text-navy">{t.joinTitle}</h2><p className="mt-2 text-navy/90">{t.joinText}</p></div>
        <Link to="/membership" className="bg-navy text-white font-bold px-7 py-3 rounded hover:bg-ink">{t.ctaMember}</Link>
      </div>
    </section>
  );
}
