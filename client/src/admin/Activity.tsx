import { useEffect, useState } from 'react';
import { api, errMsg } from '../api';
import { PageHeader } from './ui';

export default function Activity() {
  const [items, setItems] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [msg, setMsg] = useState('');
  useEffect(() => { api.get('/admin/activity', { params: { page } }).then((r) => { setItems(r.data.items); setPages(r.data.pages || 1); }).catch((e) => setMsg(errMsg(e))); }, [page]);
  return (
    <div>
      <PageHeader title="Activity log" />
      {msg && <p role="alert" className="mt-3 text-red-700">{msg}</p>}
      <ul className="mt-5 bg-white border border-navy/10 rounded divide-y text-sm">
        {items.map((a) => <li key={a._id} className="px-4 py-2">{new Date(a.createdAt).toLocaleString('en-GB')}: <b>{a.user?.name ?? 'Unknown user'}</b> {a.action} {a.entity}</li>)}
        {items.length === 0 && !msg && <li className="px-4 py-4 text-ink/70">No activity recorded yet.</li>}
      </ul>
      {pages > 1 && <div className="mt-4 flex gap-3"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className="underline disabled:opacity-40">Previous</button>Page {page} of {pages}<button disabled={page >= pages} onClick={() => setPage(page + 1)} className="underline disabled:opacity-40">Next</button></div>}
    </div>
  );
}
