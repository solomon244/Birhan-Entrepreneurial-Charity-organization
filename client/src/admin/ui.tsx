import { ReactNode, useEffect } from 'react';

export const btn = {
  primary: 'inline-flex items-center gap-2 rounded bg-amber px-4 py-2 font-bold text-navy hover:brightness-95 disabled:opacity-60',
  ghost: 'inline-flex items-center gap-2 rounded border border-navy/25 bg-white px-4 py-2 font-semibold hover:bg-paper',
  danger: 'inline-flex items-center gap-2 rounded border border-red-700 px-4 py-2 font-semibold text-red-700 hover:bg-red-50',
};
export const input = 'mt-1 w-full rounded border border-navy/30 bg-white px-3 py-2';

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-navy/10 pb-4">
      <div><h1 className="text-2xl font-extrabold text-navy">{title}</h1>{subtitle && <p className="mt-1 text-sm text-ink/70">{subtitle}</p>}</div>
      {action}
    </div>
  );
}

const tones = { gray: 'bg-ink/10 text-ink', green: 'bg-green-100 text-green-800', amber: 'bg-amber/25 text-[#8A4B05]', red: 'bg-red-100 text-red-800', blue: 'bg-brand/15 text-brand' };
export const Pill = ({ tone = 'gray', children }: { tone?: keyof typeof tones; children: ReactNode }) => <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${tones[tone]}`}>{children}</span>;

export const Empty = ({ children }: { children: ReactNode }) => <div className="rounded border border-dashed border-navy/25 bg-white px-6 py-10 text-center text-ink/70">{children}</div>;
export const Alert = ({ children }: { children: ReactNode }) => <p role="alert" className="mb-4 rounded border border-red-300 bg-red-50 px-4 py-2 text-red-800">{children}</p>;

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [onClose]);
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 grid place-items-center bg-navy/60 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`max-h-[92vh] w-full ${wide ? 'max-w-2xl' : 'max-w-md'} overflow-y-auto rounded-2xl bg-paper p-6 shadow-xl`}>
        <h2 className="text-xl font-extrabold text-navy">{title}</h2>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

export const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
export const fmtDate = (d?: string, withTime = false) => (d ? new Date(d).toLocaleString('en-GB', withTime ? { dateStyle: 'medium', timeStyle: 'short' } : { dateStyle: 'medium' }) : '');
