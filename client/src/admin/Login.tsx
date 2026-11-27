import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { errMsg } from '../api';
import { useAuth } from './auth';
import { Alert, btn, input } from './ui';

export default function Login() {
  const { login } = useAuth();
  const [err, setErr] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setErr(''); setBusy(true);
    const f = new FormData(e.currentTarget);
    try { await login(String(f.get('email')), String(f.get('password'))); } catch (x) { setErr(errMsg(x, 'Could not sign in. Check your connection.')); setBusy(false); }
  };
  return (
    <div className="grid min-h-screen place-items-center bg-paper px-5">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-xl bg-navy text-2xl font-extrabold text-white" aria-hidden="true">B</span><h1 className="mt-4 text-2xl font-extrabold text-navy">BECO admin</h1><p className="text-sm text-ink/70">Sign in to manage the website</p></div>
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-navy/10 bg-white p-6 shadow-sm">
          {err && <Alert>{err}</Alert>}
          <div><label htmlFor="email" className="font-semibold">Email</label><input id="email" name="email" type="email" autoComplete="username" required className={input} /></div>
          <div>
            <label htmlFor="password" className="font-semibold">Password</label>
            <div className="relative"><input id="password" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" required minLength={8} className={`${input} pr-11`} />
              <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink/70">{show ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}</button></div>
          </div>
          <button disabled={busy} className={`${btn.primary} w-full justify-center`}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className="mt-5 text-center text-sm"><Link to="/" className="text-brand underline">Back to the website</Link></p>
      </div>
    </div>
  );
}
