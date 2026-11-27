import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Check, Download, Mail, MessageSquare, Phone, Search, X } from 'lucide-react';
import { api, errMsg } from '../api';
import { Alert, Empty, Modal, PageHeader, Pill, btn, fmtDate, initials, input } from './ui';
import { useAdminStats } from './stats';

const TABS = ['pending', 'approved', 'rejected'] as const;
type Status = (typeof TABS)[number];
type Notice = { name: string; phone: string; email?: string; status: Status; note: string };

// Messages for the applicant. The site does not email applicants itself, so staff send these by email or text.
// Amharic wording should be reviewed by a native speaker before regular use.
const message = (n: Notice, lang: 'en' | 'am') => {
  if (lang === 'am') return n.status === 'approved'
    ? `ውድ ${n.name}፣ ወደ ብርሃን የሥራ ፈጣሪዎች በጎ አድራጎት ድርጅት (BECO) ያቀረቡት የአባልነት ማመልከቻ ጸድቋል። እንኳን ደህና መጡ! ቀጣይ እርምጃዎችን በተመለከተ እናገኝዎታለን።`
    : `ውድ ${n.name}፣ ለBECO አባልነት ስላመለከቱ እናመሰግናለን። ማመልከቻዎን መርምረን በአሁኑ ጊዜ ማጽደቅ አልቻልንም።${n.note ? ` ምክንያት፦ ${n.note}` : ''}`;
  return n.status === 'approved'
    ? `Dear ${n.name}, your application to join the Birhan Entrepreneurial Charity Organization (BECO) has been approved. Welcome! We will contact you with the next steps.`
    : `Dear ${n.name}, thank you for applying to BECO. After review, we are unable to approve your application at this time.${n.note ? ` Reason: ${n.note}` : ''}`;
};

function Check18({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return <li className={`flex items-center gap-1.5 ${ok ? 'text-green-800' : 'text-red-700'}`}>{ok ? <Check className="h-4 w-4" aria-hidden="true" /> : <X className="h-4 w-4" aria-hidden="true" />}{children}</li>;
}

export default function Applications() {
  const [items, setItems] = useState<any[]>([]);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [status, setStatus] = useState<Status>('pending');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [deciding, setDeciding] = useState<{ a: any; status: 'approved' | 'rejected' } | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [lang, setLang] = useState<'en' | 'am'>('en');
  const { refresh } = useAdminStats();

  const load = useCallback(() => {
    setLoading(true);
    api.get('/admin/applications', { params: { status, q: q || undefined, page, limit: 10 } })
      .then((r) => { setItems(r.data.items); setCounts(r.data.counts); setPages(r.data.pages || 1); setMsg(''); })
      .catch((e) => setMsg(errMsg(e))).finally(() => setLoading(false));
  }, [status, q, page]);
  useEffect(() => { setPage(1); }, [status, q]);
  useEffect(() => { const h = setTimeout(load, q ? 300 : 0); return () => clearTimeout(h); }, [load, q]);

  const decide = async () => {
    if (!deciding) return;
    setBusy(true);
    try {
      await api.patch(`/admin/applications/${deciding.a._id}`, { status: deciding.status, reviewNote: note.trim() || undefined });
      setNotice({ name: deciding.a.fullName, phone: deciding.a.phone, email: deciding.a.email, status: deciding.status, note: note.trim() });
      setDeciding(null); setNote(''); load(); refresh();
    } catch (e) { setMsg(errMsg(e)); setDeciding(null); } finally { setBusy(false); }
  };
  const exportCsv = async () => {
    try {
      const r = await api.get('/admin/applications', { params: { status, q: q || undefined, limit: 500 } });
      const qt = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const head = ['Name', 'Phone', 'Email', 'Business', 'Sector', 'Other civil society', 'Status', 'Applied', 'Decision note'];
      const rows = r.data.items.map((a: any) => [a.fullName, a.phone, a.email, a.businessName, a.sector, a.otherCivilSociety, a.status, fmtDate(a.createdAt), a.reviewNote]);
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob(['\ufeff' + [head, ...rows].map((x) => x.map(qt).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' }));
      link.download = `membership-applications-${status}.csv`; link.click();
    } catch (e) { setMsg(errMsg(e)); }
  };

  return (
    <div>
      <PageHeader title="Membership applications" subtitle="Check each application against Article 8 of the bylaws before approving. Applicants are not emailed automatically."
        action={<button onClick={exportCsv} className={btn.ghost}><Download className="h-4 w-4" aria-hidden="true" />Export CSV</button>} />

      {notice && (
        <div role="status" className="mb-5 rounded-xl border border-green-300 bg-green-50 p-4">
          <p className="font-bold text-green-900">{notice.status === 'approved' ? `${notice.name} is now a member.` : `Application from ${notice.name} was rejected.`} Let them know:</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <div role="group" aria-label="Message language" className="flex overflow-hidden rounded-full border border-navy/25 text-sm font-semibold">{(['en', 'am'] as const).map((l) => <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} className={`px-3 py-1 ${lang === l ? 'bg-navy text-white' : 'bg-white'}`}>{l === 'en' ? 'English' : 'አማርኛ'}</button>)}</div>
            {notice.email && <a className={btn.ghost} href={`mailto:${notice.email}?subject=${encodeURIComponent('Your BECO membership application')}&body=${encodeURIComponent(message(notice, lang))}`}><Mail className="h-4 w-4" aria-hidden="true" />Email</a>}
            <a className={btn.ghost} href={`sms:${notice.phone}?body=${encodeURIComponent(message(notice, lang))}`}><MessageSquare className="h-4 w-4" aria-hidden="true" />Text</a>
            <a className={btn.ghost} href={`tel:${notice.phone}`}><Phone className="h-4 w-4" aria-hidden="true" />Call</a>
            <button onClick={() => setNotice(null)} className="ml-auto text-sm font-semibold underline">Dismiss</button>
          </div>
          <p className="mt-2 text-sm text-green-900/80">{message(notice, lang)}</p>
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" className="flex gap-2">
          {TABS.map((s) => <button key={s} role="tab" aria-selected={status === s} onClick={() => setStatus(s)} className={`rounded-full border px-4 py-1.5 text-sm font-bold capitalize ${status === s ? 'border-navy bg-navy text-white' : 'border-navy/25 bg-white hover:bg-paper'}`}>{s}<span className={`ml-2 rounded-full px-2 text-xs ${s === 'pending' && counts.pending > 0 ? 'bg-amber text-navy' : 'bg-ink/10'}`}>{counts[s]}</span></button>)}
        </div>
        <div className="relative w-full max-w-xs"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50" aria-hidden="true" /><input aria-label="Search applications" placeholder="Search name, phone, business" value={q} onChange={(e) => setQ(e.target.value)} className="w-full rounded border border-navy/30 bg-white py-2 pl-9 pr-3" /></div>
      </div>
      {msg && <Alert>{msg}</Alert>}
      {!loading && items.length === 0 && !msg && <Empty>{q ? 'No applications match your search.' : status === 'pending' ? 'No applications are waiting for review.' : `No ${status} applications.`}</Empty>}

      <ul className="space-y-4">
        {items.map((a) => (
          <li key={a._id} className="rounded-xl border border-navy/10 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-navy text-sm font-bold text-white" aria-hidden="true">{initials(a.fullName)}</span>
                <div><p className="text-lg font-bold leading-tight text-navy">{a.fullName}</p><p className="text-sm text-ink/70">{[a.businessName, a.sector].filter(Boolean).join(' · ') || 'No business listed'}</p></div></div>
              <div className="text-right"><Pill tone={a.status === 'approved' ? 'green' : a.status === 'rejected' ? 'red' : 'amber'}>{a.status}</Pill><p className="mt-1 text-xs text-ink/60">Applied {fmtDate(a.createdAt)}</p></div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
              <a href={`tel:${a.phone}`} className="flex items-center gap-1.5 rounded-full border border-navy/20 px-3 py-1 hover:bg-paper"><Phone className="h-3.5 w-3.5" aria-hidden="true" />{a.phone}</a>
              {a.email && <a href={`mailto:${a.email}`} className="flex items-center gap-1.5 rounded-full border border-navy/20 px-3 py-1 hover:bg-paper"><Mail className="h-3.5 w-3.5" aria-hidden="true" />{a.email}</a>}
            </div>

            <ul aria-label="Article 8 checks" className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm font-semibold">
              <Check18 ok={!!a.age18Plus}>Declared over 18</Check18>
              <Check18 ok={!!a.acceptsBylaws}>Accepted the bylaws</Check18>
              {a.otherCivilSociety
                ? <li className="flex items-center gap-1.5 text-[#8A4B05]"><AlertTriangle className="h-4 w-4" aria-hidden="true" />Belongs to “{a.otherCivilSociety}”: ask for a release letter (Art. 8, point 5)</li>
                : <Check18 ok>No other civil society membership declared</Check18>}
            </ul>

            {(a.businessIdea || a.address || a.gender) && (
              <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                {a.businessIdea && <div className="sm:col-span-2"><dt className="font-semibold">Business or idea</dt><dd className="whitespace-pre-line">{a.businessIdea}</dd></div>}
                {a.address && <div><dt className="font-semibold">Address</dt><dd>{a.address}</dd></div>}
                {a.gender && <div><dt className="font-semibold">Gender</dt><dd>{a.gender}</dd></div>}
              </dl>
            )}

            {a.status !== 'pending' && (
              <p className="mt-4 rounded bg-paper px-3 py-2 text-sm">{a.status === 'approved' ? 'Approved' : 'Rejected'} by <b>{a.reviewedBy?.name ?? 'a staff member'}</b> on {fmtDate(a.updatedAt)}.{a.reviewNote && <> Note: {a.reviewNote}</>}</p>
            )}

            <div className="mt-4 flex flex-wrap gap-3">
              {a.status === 'pending' && <><button onClick={() => { setNote(''); setDeciding({ a, status: 'approved' }); }} className={btn.primary}><Check className="h-4 w-4" aria-hidden="true" />Approve</button><button onClick={() => { setNote(''); setDeciding({ a, status: 'rejected' }); }} className={btn.danger}><X className="h-4 w-4" aria-hidden="true" />Reject</button></>}
              {a.status === 'rejected' && <button onClick={() => { setNote(''); setDeciding({ a, status: 'approved' }); }} className={btn.ghost}>Reconsider and approve</button>}
              {a.status === 'approved' && <Link to="/admin/members" className={btn.ghost}>See member records</Link>}
            </div>
          </li>
        ))}
      </ul>
      {pages > 1 && <div className="mt-5 flex items-center gap-4 text-sm"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className={`${btn.ghost} disabled:opacity-40`}>Previous</button>Page {page} of {pages}<button disabled={page >= pages} onClick={() => setPage(page + 1)} className={`${btn.ghost} disabled:opacity-40`}>Next</button></div>}

      {deciding && (
        <Modal title={deciding.status === 'approved' ? `Approve ${deciding.a.fullName}?` : `Reject ${deciding.a.fullName}?`} onClose={() => setDeciding(null)}>
          <p className="text-sm">{deciding.status === 'approved' ? 'A member record will be created. You will then see ready-made messages to tell the applicant.' : 'The applicant is not notified automatically. A short reason helps if they ask.'}</p>
          <label htmlFor="note" className="mt-4 block font-semibold">{deciding.status === 'approved' ? 'Note for the record (optional)' : 'Reason (optional)'}</label>
          <textarea id="note" rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} className={input} />
          <div className="mt-4 flex gap-3"><button disabled={busy} onClick={decide} className={deciding.status === 'approved' ? btn.primary : btn.danger}>{busy ? 'Saving…' : deciding.status === 'approved' ? 'Approve and create member' : 'Reject application'}</button><button onClick={() => setDeciding(null)} className={btn.ghost}>Cancel</button></div>
        </Modal>
      )}
    </div>
  );
}
