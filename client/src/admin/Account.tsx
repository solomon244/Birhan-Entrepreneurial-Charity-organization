import { FormEvent, useEffect, useState } from 'react';
import { api, errMsg, TOKEN_KEY } from '../api';
import { useAuth } from './auth';
import { roleLabel } from './nav';
import { Alert, PageHeader, btn, fmtDate, initials } from './ui';
import PasswordInput from './PasswordInput';

export default function Account() {
  const { user } = useAuth();
  const [info, setInfo] = useState<any>(null);
  const [cur, setCur] = useState('');
  const [pw, setPw] = useState('');
  const [again, setAgain] = useState('');
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.get('/auth/me').then((r) => setInfo(r.data)).catch(() => {}); }, []);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setMsg(''); setOk(false);
    if (pw !== again) { setMsg('The new password and its confirmation do not match.'); return; }
    setBusy(true);
    try {
      const r = await api.post('/auth/change-password', { currentPassword: cur, newPassword: pw });
      try { sessionStorage.setItem(TOKEN_KEY, r.data.token); } catch { /* storage unavailable */ }
      setOk(true); setCur(''); setPw(''); setAgain('');
    } catch (x: any) { setMsg(x?.response?.data?.issues?.[0]?.message ?? errMsg(x)); } finally { setBusy(false); }
  };
  return (
    <div className="max-w-xl">
      <PageHeader title="My account" />
      <div className="flex items-center gap-4 rounded-xl border border-navy/10 bg-white p-5">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-navy text-lg font-bold text-white" aria-hidden="true">{initials(user!.name)}</span>
        <div><p className="text-lg font-bold text-navy">{user!.name}</p><p className="text-sm text-ink/70">{info?.email}</p><p className="text-sm capitalize text-ink/70">{roleLabel(user!.role)}{info?.lastLoginAt && ` · last sign-in ${fmtDate(info.lastLoginAt, true)}`}</p></div>
      </div>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl border border-navy/10 bg-white p-5">
        <h2 className="text-lg font-extrabold text-navy">Change password</h2>
        <p className="text-sm text-ink/70">Changing your password signs you out on other devices.</p>
        {msg && <Alert>{msg}</Alert>}
        {ok && <p role="status" className="rounded border border-green-300 bg-green-50 px-4 py-2 text-green-900">Your password was changed.</p>}
        <div><label htmlFor="cur" className="font-semibold">Current password</label><input id="cur" type="password" autoComplete="current-password" required value={cur} onChange={(e) => setCur(e.target.value)} className="mt-1 w-full rounded border border-navy/30 bg-white px-3 py-2" /></div>
        <PasswordInput id="new" label="New password" value={pw} onChange={setPw} generate />
        <div><label htmlFor="again" className="font-semibold">Confirm new password</label><input id="again" type="password" autoComplete="new-password" required minLength={10} value={again} onChange={(e) => setAgain(e.target.value)} className="mt-1 w-full rounded border border-navy/30 bg-white px-3 py-2" /></div>
        <button disabled={busy} className={btn.primary}>{busy ? 'Saving…' : 'Change password'}</button>
      </form>
    </div>
  );
}
