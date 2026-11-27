import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Check, Circle, ClipboardCheck, Handshake, Mail, Newspaper, Plus, Rocket, Settings } from 'lucide-react';
import { api } from '../api';
import { useAuth } from './auth';
import { useAdminStats } from './stats';
import { canSee } from './nav';
import { resources } from './config';
import { Pill } from './ui';

const roleOf = (key: string) => resources.find((r) => r.key === key)!.roles;

export default function Overview() {
  const { user } = useAuth();
  const { stats } = useAdminStats();
  const [site, setSite] = useState<Record<string, string>>({});
  const [activity, setActivity] = useState<any[]>([]);
  const role = user!.role;
  useEffect(() => { api.get('/site').then((r) => setSite(r.data)).catch(() => {}); }, []);
  useEffect(() => { if (canSee(role, ['admin'])) api.get('/admin/activity').then((r) => setActivity(r.data.items.slice(0, 6))).catch(() => {}); }, [role]);

  const first = user!.name.split(' ')[0];
  const attention = [
    { n: stats.pendingApplications, label: 'applications waiting for review', to: '/admin/applications', icon: ClipboardCheck, roles: ['admin', 'membership_officer'] as const },
    { n: stats.unhandledMessages, label: 'new contact messages', to: '/admin/contact', icon: Mail, roles: ['admin'] as const },
    { n: stats.unhandledPartnerships, label: 'new partnership inquiries', to: '/admin/partnership', icon: Handshake, roles: ['admin'] as const },
  ].filter((a) => canSee(role, [...a.roles]));
  const pending = attention.filter((a) => a.n > 0);

  const actions = [
    { label: 'Write a news article', to: '/admin/news?new=1', icon: Newspaper, roles: roleOf('news') },
    { label: 'Add an event', to: '/admin/events?new=1', icon: CalendarDays, roles: roleOf('events') },
    { label: 'Add a program', to: '/admin/programs?new=1', icon: Rocket, roles: roleOf('programs') },
    { label: 'Add a partner', to: '/admin/partners?new=1', icon: Handshake, roles: roleOf('partners') },
    { label: 'Homepage photos and contact details', to: '/admin/site', icon: Settings, roles: ['admin' as const] },
  ].filter((a) => canSee(role, a.roles));

  const checklist = [
    { done: !!site['hero.image'], label: 'Add homepage photos', to: '/admin/site' },
    { done: !!(site['contact.address'] || site['contact.phone'] || site['contact.email']), label: 'Add contact details', to: '/admin/site' },
    { done: stats.programs > 0, label: 'Publish at least one program', to: '/admin/programs' },
    { done: stats.events > 0, label: 'Add your first event', to: '/admin/events?new=1' },
    { done: stats.news > 0, label: 'Publish a news article', to: '/admin/news?new=1' },
    { done: stats.partners > 0, label: 'Add a confirmed partner', to: '/admin/partners?new=1' },
  ];
  const doneN = checklist.filter((c) => c.done).length;
  const glance: [string, string, string][] = [['members', 'Active members', '/admin/members'], ['programs', 'Programs', '/admin/programs'], ['events', 'Events', '/admin/events'], ['startups', 'Startup profiles', '/admin/startups'], ['news', 'News articles', '/admin/news'], ['stories', 'Success stories', '/admin/stories']];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold text-navy">Welcome, {first}</h1><p className="text-sm text-ink/70">{new Date().toLocaleDateString('en-GB', { dateStyle: 'full' })}</p></div>
        <a href="/" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-brand underline">Open the website</a>
      </div>

      {attention.length > 0 && (
        <section aria-labelledby="needs">
          <h2 id="needs" className="mb-3 text-lg font-extrabold text-navy">Needs your attention</h2>
          {pending.length === 0 ? <p className="rounded-xl border border-navy/10 bg-white px-5 py-4">You are all caught up. Nothing is waiting for review.</p> : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {pending.map(({ n, label, to, icon: Icon }) => (
                <li key={to}><Link to={to} className="group flex items-center gap-4 rounded-xl border-l-4 border-amber bg-white p-5 shadow-sm hover:shadow-md">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-amber/20 text-[#8A4B05]"><Icon className="h-6 w-6" aria-hidden="true" /></span>
                  <span><span className="block text-3xl font-extrabold text-navy">{n}</span><span className="text-sm">{label}</span></span>
                  <ArrowRight className="ml-auto h-5 w-5 text-brand transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link></li>
              ))}
            </ul>
          )}
        </section>
      )}

      <div className="grid gap-8 xl:grid-cols-3">
        <div className="space-y-8 xl:col-span-2">
          {actions.length > 0 && (
            <section aria-labelledby="quick">
              <h2 id="quick" className="mb-3 text-lg font-extrabold text-navy">Quick actions</h2>
              <ul className="grid gap-3 sm:grid-cols-2">{actions.map(({ label, to, icon: Icon }) => <li key={to}><Link to={to} className="flex items-center gap-3 rounded-xl border border-navy/10 bg-white px-4 py-3 font-semibold hover:border-amber hover:shadow-sm"><span className="grid h-9 w-9 place-items-center rounded-lg bg-navy text-white"><Icon className="h-4 w-4" aria-hidden="true" /></span>{label}<Plus className="ml-auto h-4 w-4 text-brand" aria-hidden="true" /></Link></li>)}</ul>
            </section>
          )}
          <section aria-labelledby="glance">
            <h2 id="glance" className="mb-3 text-lg font-extrabold text-navy">At a glance</h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">{glance.filter(([, , to]) => canSee(role, roleOf(to.split('/')[2]))).map(([k, label, to]) => <li key={k}><Link to={to} className="block rounded-xl border border-navy/10 bg-white p-4 hover:border-amber"><span className="block text-2xl font-extrabold text-navy">{stats[k] ?? '–'}</span><span className="text-sm text-ink/80">{label}</span></Link></li>)}</ul>
          </section>
        </div>

        <div className="space-y-8">
          {canSee(role, ['admin']) && doneN < checklist.length && (
            <section aria-labelledby="setup" className="rounded-xl border border-navy/10 bg-white p-5">
              <h2 id="setup" className="text-lg font-extrabold text-navy">Set up your website</h2>
              <p className="mt-1 text-sm text-ink/70">{doneN} of {checklist.length} done</p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink/10" role="progressbar" aria-valuenow={doneN} aria-valuemin={0} aria-valuemax={checklist.length}><div className="h-full bg-amber" style={{ width: `${(doneN / checklist.length) * 100}%` }} /></div>
              <ul className="mt-4 space-y-2">{checklist.map((c) => <li key={c.label}>{c.done ? <span className="flex items-center gap-2 text-ink/60"><Check className="h-4 w-4 text-green-700" aria-hidden="true" /><s>{c.label}</s></span> : <Link to={c.to} className="flex items-center gap-2 font-semibold text-brand hover:underline"><Circle className="h-4 w-4" aria-hidden="true" />{c.label}</Link>}</li>)}</ul>
            </section>
          )}
          {activity.length > 0 && (
            <section aria-labelledby="recent" className="rounded-xl border border-navy/10 bg-white p-5">
              <div className="flex items-center justify-between"><h2 id="recent" className="text-lg font-extrabold text-navy">Recent activity</h2><Link to="/admin/activity" className="text-sm font-semibold text-brand underline">All</Link></div>
              <ul className="mt-3 space-y-3 text-sm">{activity.map((a) => <li key={a._id}><p><b>{a.user?.name ?? 'Someone'}</b> <Pill tone={a.action === 'delete' ? 'red' : a.action === 'create' ? 'green' : 'blue'}>{a.action}</Pill> {a.entity}</p><p className="text-xs text-ink/60">{new Date(a.createdAt).toLocaleString('en-GB')}</p></li>)}</ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
