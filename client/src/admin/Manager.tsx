import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { api, errMsg } from '../api';
import { compressImage } from '../compressImage';
import type { Field, Resource } from './config';
import { Alert, Empty, PageHeader, Pill, btn, input } from './ui';
import { useAdminStats } from './stats';

const get = (o: any, p: string) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const set = (o: any, p: string, v: any) => { const k = p.split('.'); let c = o; k.slice(0, -1).forEach((x) => (c = c[x] ??= {})); c[k[k.length - 1]] = v; };

export default function Manager({ res }: { res: Resource }) {
  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any | null>(null);
  const [msg, setMsg] = useState('');
  const [regs, setRegs] = useState<{ title: string; rows: any[] } | null>(null);
  const [params, setParams] = useSearchParams();
  const { refresh } = useAdminStats();

  const load = useCallback(() => {
    setLoading(true);
    api.get(res.endpoint, { params: { q: q || undefined, page, limit: 15 } })
      .then((r) => { setItems(r.data.items); setPages(r.data.pages || 1); setTotal(r.data.total ?? r.data.items.length); setMsg(''); })
      .catch((e) => setMsg(errMsg(e))).finally(() => setLoading(false));
  }, [res.endpoint, q, page]);
  useEffect(() => { setPage(1); }, [res.key, q]);
  useEffect(load, [load]);
  // Quick actions link here with ?new=1 to open the "add" form straight away.
  useEffect(() => { if (params.get('new') === '1' && !res.noCreate) { setEditing({}); setParams({}, { replace: true }); } }, [params, res.noCreate, setParams]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const body: any = {};
    res.fields.forEach((f) => { const v = get(editing, f.name); if (v !== undefined) set(body, f.name, f.type === 'number' ? Number(v) : v); });
    try { editing._id ? await api.put(`${res.endpoint}/${editing._id}`, body) : await api.post(res.endpoint, body); setEditing(null); load(); refresh(); }
    catch (er) { setMsg(errMsg(er)); }
  };
  const remove = async (i: any) => {
    if (!confirm(`Delete "${res.title(i)}"? This cannot be undone.`)) return;
    try { await api.delete(`${res.endpoint}/${i._id}`); load(); refresh(); } catch (e) { setMsg(errMsg(e, 'You may not have permission to delete this.')); }
  };
  const upload = async (f: Field, file?: File) => {
    if (!file) return;
    const fd = new FormData(); fd.append('file', await compressImage(file));
    try { const r = await api.post('/admin/media', fd); setEditing((p: any) => { const n = structuredClone(p); set(n, f.name, r.data.url); return n; }); }
    catch (e) { setMsg(errMsg(e)); }
  };
  const change = (f: Field, v: any) => setEditing((p: any) => { const n = structuredClone(p); set(n, f.name, v); return n; });
  const showRegs = async (i: any) => { try { const r = await api.get(`/admin/events/${i._id}/registrations`); setRegs({ title: res.title(i), rows: r.data }); } catch (e) { setMsg(errMsg(e)); } };
  const csv = () => {
    if (!regs) return;
    const qt = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const body = [['Name', 'Phone', 'Email', 'Registered'], ...regs.rows.map((r) => [r.name, r.phone, r.email, new Date(r.createdAt).toISOString()])].map((r) => r.map(qt).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + body], { type: 'text/csv;charset=utf-8' })); a.download = 'registrations.csv'; a.click();
  };

  return (
    <div>
      <PageHeader title={res.label} subtitle={loading ? 'Loading…' : `${total} ${total === 1 ? 'item' : 'items'}`}
        action={!res.noCreate && <button onClick={() => setEditing({})} className={btn.primary}><Plus className="h-4 w-4" aria-hidden="true" />Add new</button>} />
      <div className="relative mb-4 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50" aria-hidden="true" />
        <input aria-label={`Search ${res.label.toLowerCase()}`} placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} className="w-full rounded border border-navy/30 bg-white py-2 pl-9 pr-3" />
      </div>
      {msg && <Alert>{msg}</Alert>}

      {!loading && items.length === 0 && !msg ? (
        <Empty>{q ? 'Nothing matches your search.' : <>Nothing here yet.{!res.noCreate && <> <button onClick={() => setEditing({})} className="font-bold text-brand underline">Add the first one</button>.</>}</>}</Empty>
      ) : (
        <ul className="divide-y divide-navy/10 overflow-hidden rounded-xl border border-navy/10 bg-white">
          {items.map((i) => (
            <li key={i._id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-paper/60">
              <span className="flex min-w-0 flex-wrap items-center gap-2"><span className="truncate font-semibold">{res.title(i)}</span>
                {i.published === false && <Pill>Draft</Pill>}{i.published === true && <Pill tone="green">Published</Pill>}
                {i.handled === false && <Pill tone="amber">New</Pill>}{i.handled === true && <Pill>Handled</Pill>}
                {i.approvedForPublication === false && <Pill tone="amber">Awaiting founder approval</Pill>}
              </span>
              <span className="flex items-center gap-1 text-sm font-semibold">
                {res.registrations && <button onClick={() => showRegs(i)} className="flex items-center gap-1 rounded px-2 py-1 text-brand hover:bg-brand/10"><Users className="h-4 w-4" aria-hidden="true" />Registrations</button>}
                <button onClick={() => setEditing(structuredClone(i))} className="flex items-center gap-1 rounded px-2 py-1 text-brand hover:bg-brand/10"><Pencil className="h-4 w-4" aria-hidden="true" />Edit</button>
                <button onClick={() => remove(i)} className="flex items-center gap-1 rounded px-2 py-1 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" aria-hidden="true" />Delete</button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && <div className="mt-4 flex items-center gap-4 text-sm"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className={`${btn.ghost} disabled:opacity-40`}>Previous</button>Page {page} of {pages}<button disabled={page >= pages} onClick={() => setPage(page + 1)} className={`${btn.ghost} disabled:opacity-40`}>Next</button></div>}

      {regs && (
        <div role="dialog" aria-modal="true" aria-label="Event registrations" className="fixed inset-0 z-50 grid place-items-center bg-navy/60 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-paper p-6">
            <h2 className="text-xl font-extrabold text-navy">Registrations: {regs.title}</h2>
            <p className="mt-1 text-sm">{regs.rows.length} registered</p>
            <ul className="mt-4 divide-y divide-navy/10 rounded border border-navy/10 bg-white">{regs.rows.map((r) => <li key={r._id} className="px-4 py-2">{r.name}, {r.phone}{r.email && `, ${r.email}`}</li>)}{regs.rows.length === 0 && <li className="px-4 py-4 text-ink/70">No one has registered yet.</li>}</ul>
            <div className="mt-4 flex gap-3">{regs.rows.length > 0 && <button onClick={csv} className={btn.primary}><Download className="h-4 w-4" aria-hidden="true" />Download CSV</button>}<button onClick={() => setRegs(null)} className={btn.ghost}>Close</button></div>
          </div>
        </div>
      )}

      {editing && (
        <div role="dialog" aria-modal="true" aria-label={`Edit ${res.label}`} className="fixed inset-0 z-50 grid place-items-center bg-navy/60 p-4">
          <form onSubmit={save} className="max-h-[92vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl bg-paper p-6">
            <h2 className="text-xl font-extrabold text-navy">{editing._id ? 'Edit' : 'Add'} {res.label.toLowerCase()}</h2>
            {res.fields.map((f) => {
              const v = get(editing, f.name); const ro = res.readOnlyFields?.includes(f.name); const id = `f-${f.name}`;
              return (
                <div key={f.name}>
                  {f.type === 'checkbox' ? <label className="flex items-center gap-2 font-semibold"><input type="checkbox" className="h-4 w-4" checked={!!v} onChange={(e) => change(f, e.target.checked)} /> {f.label}</label> : (
                    <>
                      <label htmlFor={id} className="font-semibold">{f.label}</label>
                      {f.type === 'textarea' ? <textarea id={id} rows={3} readOnly={ro} className={input} value={v ?? ''} onChange={(e) => change(f, e.target.value)} />
                        : f.type === 'select' ? <select id={id} className={input} value={v ?? ''} onChange={(e) => change(f, e.target.value)}><option value="">Choose</option>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
                        : f.type === 'image' ? <div className="mt-1"><input id={id} type="file" accept="image/png,image/jpeg,image/webp,application/pdf" onChange={(e) => upload(f, e.target.files?.[0])} />{v && (/\.(pdf)$/i.test(v) ? <p className="mt-1 break-all text-sm">{v}</p> : <img src={v} alt="" className="mt-2 h-24 rounded object-cover" />)}</div>
                        : <input id={id} readOnly={ro} type={f.type === 'date' ? 'date' : f.type === 'number' ? 'number' : 'text'} className={input} value={f.type === 'date' && v ? String(v).slice(0, 10) : v ?? ''} onChange={(e) => change(f, e.target.value)} />}
                    </>
                  )}
                </div>
              );
            })}
            <div className="flex gap-3 pt-2"><button className={btn.primary}>Save</button><button type="button" onClick={() => setEditing(null)} className={btn.ghost}>Cancel</button></div>
          </form>
        </div>
      )}
    </div>
  );
}
