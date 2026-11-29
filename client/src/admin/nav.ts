import { BarChart3, Images, CalendarDays, ClipboardCheck, FileText, Handshake, History, Inbox, LayoutDashboard, Lightbulb, Mail, Newspaper, Quote, Rocket, Settings, ShieldCheck, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { resources } from './config';
import type { User } from './auth';

type Role = User['role'];
export type NavItem = { to: string; label: string; icon: LucideIcon; roles: Role[] | 'all'; badge?: string; end?: boolean };
export type NavGroup = { title: string; items: NavItem[] };

const res = (key: string, icon: LucideIcon, badge?: string): NavItem => {
  const r = resources.find((x) => x.key === key)!;
  return { to: `/admin/${key}`, label: r.label, icon, roles: r.roles, badge };
};

export const navGroups: NavGroup[] = [
  { title: '', items: [{ to: '/admin', label: 'Overview', icon: LayoutDashboard, roles: 'all', end: true }] },
  { title: 'Membership', items: [
    { to: '/admin/applications', label: 'Applications', icon: ClipboardCheck, roles: ['admin', 'membership_officer'], badge: 'pendingApplications' },
    res('members', Users),
  ] },
  { title: 'Website content', items: [res('programs', Rocket), res('startups', Lightbulb), res('events', CalendarDays), res('news', Newspaper), res('stories', Quote), res('gallery', Images), res('resources', FileText)] },
  { title: 'Impact and partners', items: [res('impact', BarChart3), res('partners', Handshake)] },
  { title: 'Inbox', items: [res('contact', Mail, 'unhandledMessages'), res('partnership', Inbox, 'unhandledPartnerships')] },
  { title: 'Administration', items: [
    { to: '/admin/site', label: 'Website settings', icon: Settings, roles: ['admin'] },
    { to: '/admin/activity', label: 'Activity log', icon: History, roles: ['admin'] },
    { to: '/admin/users', label: 'Users and roles', icon: ShieldCheck, roles: [] },
  ] },
];
export const canSee = (role: Role, roles: Role[] | 'all') => role === 'super_admin' || roles === 'all' || roles.includes(role);
export const roleLabel = (r: string) => r.replace('_', ' ');
