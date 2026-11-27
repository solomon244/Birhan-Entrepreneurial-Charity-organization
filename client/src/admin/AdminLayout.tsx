import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ExternalLink, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from './auth';
import { useAdminStats } from './stats';
import { canSee, navGroups, roleLabel } from './nav';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { stats } = useAdminStats();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => { document.title = 'BECO admin'; }, []);
  const groups = navGroups.map((g) => ({ ...g, items: g.items.filter((i) => canSee(user!.role, i.roles)) })).filter((g) => g.items.length);
  const initials = user!.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  const sidebar = (
    <div className="flex h-full flex-col bg-navy text-white">
      <Link to="/admin" className="flex items-center gap-3 px-5 py-5"><span className="grid h-9 w-9 place-items-center rounded-lg bg-amber text-lg font-extrabold text-navy" aria-hidden="true">B</span><span className="leading-tight"><span className="block text-lg font-extrabold">BECO</span><span className="block text-xs text-white/70">Admin dashboard</span></span></Link>
      <nav aria-label="Admin" className="flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        {groups.map((g) => (
          <div key={g.title || 'top'}>
            {g.title && <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-white/50">{g.title}</p>}
            <ul className="space-y-0.5">
              {g.items.map(({ to, label, icon: Icon, badge, end }) => {
                const n = badge ? stats[badge] : 0;
                return (
                  <li key={to}>
                    <NavLink to={to} end={end} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold outline-none ring-inset focus-visible:ring-2 focus-visible:ring-amber ${isActive ? 'bg-white/15 text-amber' : 'text-white/90 hover:bg-white/10'}`}>
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="truncate">{label}</span>
                      {n > 0 && <span className="ml-auto rounded-full bg-amber px-2 py-0.5 text-xs font-bold text-navy" aria-label={`${n} new`}>{n}</span>}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/15 p-4">
        <Link to="/admin/account" title="My account" className="flex items-center gap-3 rounded-lg p-1 outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-amber"><span className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-sm font-bold">{initials}</span><span className="min-w-0 leading-tight"><span className="block truncate text-sm font-bold">{user!.name}</span><span className="block text-xs capitalize text-white/70">{roleLabel(user!.role)} · My account</span></span></Link>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm font-semibold">
          <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 hover:bg-white/20">View site<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a>
          <button onClick={logout} className="flex items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 hover:bg-white/20">Sign out<LogOut className="h-3.5 w-3.5" aria-hidden="true" /></button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper lg:flex">
      <aside className="hidden w-64 shrink-0 lg:block"><div className="sticky top-0 h-screen">{sidebar}</div></aside>
      <div className="sticky top-0 z-30 flex items-center justify-between bg-navy px-4 py-3 text-white lg:hidden">
        <Link to="/admin" className="font-extrabold">BECO admin</Link>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded border border-white/40"><Menu className="h-5 w-5" aria-hidden="true" /></button>
      </div>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button className="absolute inset-0 bg-ink/60" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw]"><button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-2 top-3 z-10 grid h-9 w-9 place-items-center rounded text-white"><X className="h-5 w-5" aria-hidden="true" /></button>{sidebar}</div>
        </div>
      )}
      <main className="min-w-0 flex-1 p-5 lg:p-8"><Outlet /></main>
    </div>
  );
}
