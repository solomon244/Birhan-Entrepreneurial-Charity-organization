import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ChevronDown, Facebook, Linkedin, Menu, Send, X, Youtube } from 'lucide-react';
import { useLang } from '../i18n';
import Newsletter from './Newsletter';
import { useSite } from '../site';
import { TOKEN_KEY } from '../api';

type Item = [string, string];

function Dropdown({ label, items }: { label: string; items: Item[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  const { pathname } = useLocation();
  const active = items.some(([to]) => pathname === to || pathname.startsWith(to + '/'));
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const click = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('keydown', key); document.addEventListener('mousedown', click);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('mousedown', click); };
  }, [open]);
  return (
    <li ref={ref} className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1 px-3 py-2 text-sm font-semibold hover:text-brand ${active ? 'text-brand' : ''}`}>
        {label}<ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-40 pt-2">
          <ul className="w-56 rounded border border-navy/10 bg-white py-2 shadow-xl">
            {items.map(([to, name]) => <li key={to}><NavLink to={to} onClick={() => setOpen(false)} className={({ isActive }) => `block px-4 py-2 text-sm font-semibold hover:bg-paper ${isActive ? 'text-brand' : ''}`}>{name}</NavLink></li>)}
          </ul>
        </div>
      )}
    </li>
  );
}

const SOCIAL = [['social.linkedin', 'LinkedIn', Linkedin], ['social.facebook', 'Facebook', Facebook], ['social.youtube', 'YouTube', Youtube], ['social.telegram', 'Telegram', Send]] as const;

export default function Layout() {
  const { t, lang, setLang } = useLang();
  const site = useSite();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  useEffect(() => { setMenu(false); window.scrollTo(0, 0); }, [pathname]);

  const about: Item[] = [['/about', t.nav.aboutUs], ['/impact', t.nav.impact], ['/gallery', t.nav.gallery], ['/news', t.nav.news]];
  const work: Item[] = [['/programs', t.nav.programs], ['/startups', t.nav.startups], ['/events', t.nav.events], ['/resources', t.nav.resources]];
  const plain: Item[] = [['/partnership', t.nav.partnership], ['/contact', t.nav.contact]];
  const linkCls = ({ isActive }: { isActive: boolean }) => `px-3 py-2 text-sm font-semibold hover:text-brand ${isActive ? 'text-brand' : ''}`;
  let signedIn = false;
  try { signedIn = !!sessionStorage.getItem(TOKEN_KEY); } catch { /* storage unavailable */ }
  const social = SOCIAL.filter(([k]) => site[k]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
      <header className="sticky top-0 z-30 border-b border-navy/10 bg-white text-ink">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3" aria-label="Main">
          <Link to="/" className="flex items-center gap-3" aria-label="BECO home">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-navy text-xl font-extrabold text-white" aria-hidden="true">B</span>
            <span className="leading-tight"><span className="block text-xl font-extrabold tracking-tight text-navy">BECO</span><span className="hidden max-w-[15rem] text-[11px] text-ink/70 xl:block">{t.brand}</span></span>
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            <li><NavLink to="/" end className={linkCls}>{t.nav.home}</NavLink></li>
            <Dropdown label={t.nav.about} items={about} />
            <Dropdown label={t.nav.whatWeDo} items={work} />
            {plain.map(([to, name]) => <li key={to}><NavLink to={to} className={linkCls}>{name}</NavLink></li>)}
          </ul>

          <div className="flex items-center gap-3">
            <div role="group" aria-label="Language" className="flex overflow-hidden rounded-full border border-navy/25 text-sm font-semibold">
              {(['en', 'am'] as const).map((l) => <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} className={`px-3 py-1 ${lang === l ? 'bg-navy text-white' : 'bg-white text-ink hover:bg-paper'}`}>{l === 'en' ? 'EN' : 'አማ'}</button>)}
            </div>
            {signedIn && <Link to="/admin" className="hidden rounded-full bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-brand lg:inline-block">Dashboard</Link>}
            <Link to="/membership" className="hidden rounded-full border border-navy px-5 py-2 text-sm font-semibold text-navy hover:bg-navy hover:text-white lg:inline-block">{t.ctaMember}</Link>
            <button onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="mobile-menu" aria-label={menu ? t.nav.close : t.nav.menu} className="grid h-10 w-10 place-items-center rounded-full border border-navy/25 lg:hidden">
              {menu ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </nav>
        {menu && (
          <div id="mobile-menu" className="max-h-[80vh] overflow-y-auto border-t border-navy/10 bg-white lg:hidden">
            <div className="mx-auto max-w-6xl space-y-4 px-5 py-4">
              <NavLink to="/" end className="block py-2 font-bold">{t.nav.home}</NavLink>
              {[[t.nav.about, about], [t.nav.whatWeDo, work]].map(([title, list]) => (
                <div key={title as string}><p className="text-xs font-bold uppercase tracking-wide text-ink/60">{title as string}</p><ul className="mt-1">{(list as Item[]).map(([to, n]) => <li key={to}><NavLink to={to} className={({ isActive }) => `block py-2 font-semibold ${isActive ? 'text-brand' : ''}`}>{n}</NavLink></li>)}</ul></div>
              ))}
              <ul>{plain.map(([to, n]) => <li key={to}><NavLink to={to} className={({ isActive }) => `block py-2 font-semibold ${isActive ? 'text-brand' : ''}`}>{n}</NavLink></li>)}</ul>
              <Link to="/membership" className="block rounded-full border-2 border-navy px-5 py-3 text-center font-bold text-navy">{t.ctaMember}</Link>
              {signedIn && <Link to="/admin" className="block rounded-full bg-navy px-5 py-3 text-center font-bold text-white">Dashboard</Link>}
            </div>
          </div>
        )}
      </header>

      <main id="main"><Outlet /></main>

      <footer className="mt-24 bg-ink text-white">
        <div className="mx-auto max-w-6xl px-5 pt-12">
          <div className="flex flex-wrap items-center justify-between gap-6 border-b border-white/20 pb-10">
            <p className="max-w-md text-xl font-bold">{t.newsletterTitle}</p>
            <Newsletter />
          </div>
          <div className="grid gap-10 py-12 md:grid-cols-3">
            <div>
              <p className="text-xl font-extrabold">BECO</p>
              <p className="mt-2 max-w-xs text-white/80">Birhan Entrepreneurial Charity Organization<br />ብርሃን የሥራ ፈጣሪዎች በጎ አድራጎት ድርጅት</p>
              {social.length > 0 && (
                <>
                  <p className="mt-6 font-bold">{t.followUs}</p>
                  <ul className="mt-3 flex gap-3">{social.map(([k, n, Icon]) => <li key={k}><a href={site[k]} aria-label={n} target="_blank" rel="noopener noreferrer" className="grid h-10 w-10 place-items-center rounded-full bg-white/15 hover:bg-amber hover:text-navy"><Icon className="h-5 w-5" aria-hidden="true" /></a></li>)}</ul>
                </>
              )}
            </div>
            <div className="grid grid-cols-2 gap-6 md:col-span-1">
              <div><p className="font-bold">{t.nav.about}</p><ul className="mt-3 space-y-2 text-white/80">{[...about, ['/membership', t.nav.membership] as Item].map(([to, n]) => <li key={to}><Link className="hover:text-amber" to={to}>{n}</Link></li>)}</ul></div>
              <div><p className="font-bold">{t.nav.whatWeDo}</p><ul className="mt-3 space-y-2 text-white/80">{[...work, ...plain].map(([to, n]) => <li key={to}><Link className="hover:text-amber" to={to}>{n}</Link></li>)}</ul></div>
            </div>
            <div>
              <p className="font-bold">{t.reachOut}</p>
              <address className="mt-3 space-y-1 not-italic text-white/80"><p>{site['contact.address'] || t.footer}</p>{site['contact.phone'] && <p><a href={`tel:${site['contact.phone'].replace(/\s/g, '')}`} className="hover:text-amber">{site['contact.phone']}</a></p>}{site['contact.email'] && <p><a href={`mailto:${site['contact.email']}`} className="hover:text-amber">{site['contact.email']}</a></p>}</address>
            </div>
          </div>
        </div>
        <p className="border-t border-white/15 py-4 text-center text-sm text-white/60">© {new Date().getFullYear()} Birhan Entrepreneurial Charity Organization · <Link to="/admin" className="underline hover:text-amber">{signedIn ? 'Dashboard' : 'Staff login'}</Link></p>
      </footer>
    </>
  );
}
