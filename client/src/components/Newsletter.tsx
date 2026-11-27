import { FormEvent, useState } from 'react';
import { api, errMsg } from '../api';
import { useLang } from '../i18n';

export default function Newsletter() {
  const { lang } = useLang();
  const [s, setS] = useState<'idle' | 'sending' | 'done'>('idle');
  const [err, setErr] = useState('');
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setS('sending'); setErr('');
    try { await api.post('/newsletter', { email: new FormData(e.currentTarget).get('email') }); setS('done'); }
    catch (x) { setErr(errMsg(x, 'Could not subscribe. Try again.')); setS('idle'); }
  };
  if (s === 'done') return <p className="font-semibold">{lang === 'am' ? 'ተመዝግበዋል። እናመሰግናለን።' : 'You are subscribed. Thank you.'}</p>;
  return (
    <form onSubmit={submit} className="w-full max-w-md">
      <label htmlFor="nl" className="sr-only">Email address</label>
      <div className="flex">
        <input id="nl" name="email" type="email" required placeholder="Email" className="min-w-0 flex-1 rounded-l px-4 py-3 text-ink" />
        <button disabled={s === 'sending'} className="rounded-r bg-amber px-6 font-bold text-navy hover:brightness-95 disabled:opacity-60">{lang === 'am' ? 'ይመዝገቡ' : 'Subscribe'}</button>
      </div>
      {err && <p role="alert" className="mt-2 text-amber">{err}</p>}
    </form>
  );
}
