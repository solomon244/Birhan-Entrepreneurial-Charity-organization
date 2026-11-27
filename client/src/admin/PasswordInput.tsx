import { useState } from 'react';
import { Check, Copy, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { input } from './ui';

// 16 characters, no look-alike letters or digits. Uses the browser's secure random generator.
export function generatePassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const a = new Uint32Array(14); crypto.getRandomValues(a);
  return Array.from(a, (n) => chars[n % chars.length]).join('') + '#7';
}

export default function PasswordInput({ id, value, onChange, label, generate = false, autoComplete = 'new-password' }: { id: string; value: string; onChange: (v: string) => void; label: string; generate?: boolean; autoComplete?: string }) {
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* clipboard unavailable */ } };
  const icon = 'grid h-9 w-9 place-items-center rounded border border-navy/25 bg-white hover:bg-paper';
  return (
    <div>
      <label htmlFor={id} className="font-semibold">{label}</label>
      <div className="mt-1 flex gap-2">
        <input id={id} type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} required minLength={10} className={`${input} mt-0 min-w-0 flex-1`} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className={icon}>{show ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}</button>
        {generate && <button type="button" onClick={() => { onChange(generatePassword()); setShow(true); }} aria-label="Generate a strong password" title="Generate" className={icon}><RefreshCw className="h-4 w-4" aria-hidden="true" /></button>}
        {generate && <button type="button" onClick={copy} disabled={!value} aria-label="Copy password" title="Copy" className={`${icon} disabled:opacity-40`}>{copied ? <Check className="h-4 w-4 text-green-700" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}</button>}
      </div>
      <p className="mt-1 text-xs text-ink/60">At least 10 characters.</p>
    </div>
  );
}
