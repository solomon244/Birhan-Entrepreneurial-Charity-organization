import { FormEvent, useCallback, useEffect, useState } from 'react';
import { KeyRound, Plus, Search, UserCheck, UserX } from 'lucide-react';
import { api, errMsg } from '../api';
import { useAuth } from './auth';
import { Alert, Empty, Modal, PageHeader, Pill, btn, fmtDate, initials, input } from './ui';
import PasswordInput, { generatePassword } from './PasswordInput';

const ROLES: { key: string; label: string; text: string }[] = [
  { key: 'super_admin', label: 'Super admin', text: 'Everything, including users and roles.' },
  { key: 'admin', label: 'Admin', text: 'All content, membership, inquiries, statistics, partners, website settings, and the activity log. Can delete.' },
  { key: 'editor', label: 'Editor', text: 'Programs, startups, events, news, success stories, and resources. Cannot delete.' },
  { key: 'membership_officer', label: 'Membership officer', text: 'Membership applications and member records only.' },
];
const roleName = (k: string) => ROLES.find((r) => r.key === k)?.label ?? k;

export default function Users() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState('');
  const [q, setQ] = useState('');
  const [roleF, setRoleF] = useState('');
  const [statusF, setStatusF] = useState('');
  const [adding, setAdding] = useState(false);
  const [resetting, setResetting] = useState<any | null>(null);
  const [pw, setPw] = useState('');
  const [role, setRole] = useState('editor');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => { api.get('/admin/users').then((r) => setUsers(r.data)).catch((e) => setMsg(errMsg(e))); }, []);
  useEffect(load, [load]);
  const patch = async (id: string, body: object, done?: string) => {
    setMsg(''); setOk('');
    try { await api.patch(`/admin/users/${id}`, body); if (done) setOk(done); load(); return true; } catch (x: any) { setMsg(x?.response?.data?.issues?.[0]?.message ?? errMsg(x)); return false; }
  };
  const add = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setMsg(''); setOk('');
    const f = new FormData(e.currentTarget);
    try { await api.post('/admin/users', { name: f.get('name'), email: f.get('email'), role, password: pw }); setOk(`${f.get('name')} was added. Share the temporary password securely and ask them to change it under My account.`); setAdding(false); setPw(''); load(); }
    catch (x: any) { setMsg(x?.response?.data?.issues?.[0]?.message ?? errMsg(x)); } finally { setBusy(false); }
  };
  const reset = async (e: FormEvent) => { e.preventDefault(); setBusy(true); if (await patch(resetting._id, { password: pw }, `Password for ${resetting.name} was reset. They are signed out everywhere and must sign in with the new password.`)) { setResetting(null); setPw(''); } setBusy(false); };
  const changeRole = async (u: any, r: string) => { if (r !== u.role && confirm(`Change ${u.name} from ${roleName(u.role)} to ${roleName(r)}?`)) await patch(u._id, { role: r }, `${u.name} is now ${roleName(r)}.`); };
  const toggle = async (u: any) => { if (u.active && !confirm(`Disable ${u.name}? They will be signed out and cannot sign in until you enable them again.`)) return; await patch(u._id, { active: !u.active }, `${u.name} was ${u.active ? 'disabled' : 'enabled'}.`); };

  const shown = users.filter((u) => (!q || `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase())) && (!roleF || u.role === roleF) && (!statusF || (statusF === 'active') === u.active));

  return (
    <div>
      <PageHeader title="Users and roles" subtitle={`${users.length} ${users.length === 1 ? 'person has' : 'people have'} access to this dashboard`}
        action={<button onClick={() => { setPw(generatePassword()); setRole('editor'); setAdding(true); }} className={btn.primary}><Plus className="h-4 w-4" aria-hidden="true" />Add user</button>} />
      {msg && <Alert>{msg}</Alert>}
      {ok && <p role="status" className="mb-4 rounded border border-green-300 bg-green-50 px-4 py-2 text-green-900">{ok}</p>}

      <details className="mb-5 rounded-xl border border-navy/10 bg-white p-4">
        <summary className="cursor-pointer font-bold text-navy">What each role can do</summary>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">{ROLES.map((r) => <div key={r.key}><dt className="font-semibold">{r.label}</dt><dd className="text-sm text-ink/80">{r.text}</dd></div>)}</dl>
      </details>

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative w-full max-w-xs"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50" aria-hidden="true" /><input aria-label="Search users" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} className="w-full rounded border border-navy/30 bg-white py-2 pl-9 pr-3" /></div>
        <select aria-label="Filter by role" value={roleF} onChange={(e) => setRoleF(e.target.value)} className="rounded border border-navy/30 bg-white px-3 py-2"><option value="">All roles</option>{ROLES.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}</select>
        <select aria-label="Filter by status" value={statusF} onChange={(e) => setStatusF(e.target.value)} className="rounded border border-navy/30 bg-white px-3 py-2"><option value="">Any status</option><option value="active">Active</option><option value="disabled">Disabled</option></select>
      </div>

      {shown.length === 0 ? <Empty>No users match.</Empty> : (
        <ul className="divide-y divide-navy/10 overflow-hidden rounded-xl border border-navy/10 bg-white">
          {shown.map((u) => {
            const self = u._id === me!.id;
            return (
              <li key={u._id} className="flex flex-wrap items-center gap-4 px-4 py-3">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${u.active ? 'bg-navy' : 'bg-ink/40'}`} aria-hidden="true">{initials(u.name)}</span>
                <span className="min-w-0 flex-1 basis-48">
                  <span className="flex flex-wrap items-center gap-2 font-semibold"><span className="truncate">{u.name}</span>{self && <Pill tone="blue">You</Pill>}{!u.active && <Pill tone="red">Disabled</Pill>}</span>
                  <span className="block truncate text-sm text-ink/70">{u.email}</span>
                  <span className="block text-xs text-ink/60">{u.lastLoginAt ? `Last sign-in ${fmtDate(u.lastLoginAt, true)}` : 'Has not signed in yet'}</span>
                </span>
                <label className="text-sm"><span className="sr-only">Role for {u.name}</span>
                  <select value={u.role} disabled={self} onChange={(e) => changeRole(u, e.target.value)} className={`${input} mt-0 w-auto disabled:opacity-60`}>{ROLES.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}</select></label>
                <span className="flex gap-2 text-sm font-semibold">
                  <button onClick={() => { setPw(generatePassword()); setResetting(u); }} className="flex items-center gap-1 rounded px-2 py-1 text-brand hover:bg-brand/10"><KeyRound className="h-4 w-4" aria-hidden="true" />Reset password</button>
                  {!self && <button onClick={() => toggle(u)} className={`flex items-center gap-1 rounded px-2 py-1 ${u.active ? 'text-red-700 hover:bg-red-50' : 'text-green-800 hover:bg-green-50'}`}>{u.active ? <UserX className="h-4 w-4" aria-hidden="true" /> : <UserCheck className="h-4 w-4" aria-hidden="true" />}{u.active ? 'Disable' : 'Enable'}</button>}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {adding && (
        <Modal title="Add a user" onClose={() => setAdding(false)}>
          <form onSubmit={add} className="space-y-4">
            <div><label htmlFor="n" className="font-semibold">Full name</label><input id="n" name="name" required minLength={2} className={input} /></div>
            <div><label htmlFor="e" className="font-semibold">Email</label><input id="e" name="email" type="email" required autoComplete="off" className={input} /></div>
            <div><label htmlFor="r" className="font-semibold">Role</label><select id="r" value={role} onChange={(e) => setRole(e.target.value)} className={input}>{ROLES.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}</select><p className="mt-1 text-sm text-ink/70">{ROLES.find((r) => r.key === role)?.text}</p></div>
            <PasswordInput id="p" label="Temporary password" value={pw} onChange={setPw} generate />
            <div className="flex gap-3"><button disabled={busy} className={btn.primary}>{busy ? 'Adding…' : 'Add user'}</button><button type="button" onClick={() => setAdding(false)} className={btn.ghost}>Cancel</button></div>
          </form>
        </Modal>
      )}
      {resetting && (
        <Modal title={`Reset password for ${resetting.name}`} onClose={() => setResetting(null)}>
          <form onSubmit={reset} className="space-y-4">
            <p className="text-sm">They will be signed out everywhere. Copy the new password and share it securely. They can change it under My account.</p>
            <PasswordInput id="rp" label="New password" value={pw} onChange={setPw} generate />
            <div className="flex gap-3"><button disabled={busy} className={btn.primary}>{busy ? 'Saving…' : 'Reset password'}</button><button type="button" onClick={() => setResetting(null)} className={btn.ghost}>Cancel</button></div>
          </form>
        </Modal>
      )}
    </div>
  );
}
