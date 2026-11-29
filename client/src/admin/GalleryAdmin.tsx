import { useCallback, useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { api, errMsg } from '../api';
import { compressImage } from '../compressImage';
import { Alert, Empty, PageHeader, Pill, btn } from './ui';

const mediaId = (url?: string) => url?.match(/\/api\/media\/([a-f0-9]{24})/)?.[1];

export default function GalleryAdmin() {
  const [photos, setPhotos] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  const [progress, setProgress] = useState('');
  const [loading, setLoading] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => { api.get('/gallery', { params: { limit: 100 } }).then((r) => setPhotos(r.data.items)).catch((e) => setMsg(errMsg(e))).finally(() => setLoading(false)); }, []);
  useEffect(load, [load]);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setMsg(''); const list = Array.from(files); let failed = 0;
    for (let n = 0; n < list.length; n++) {
      setProgress(`Uploading photo ${n + 1} of ${list.length}…`);
      try {
        const fd = new FormData(); fd.append('file', await compressImage(list[n], 1800, 0.85));
        const m = await api.post('/admin/media', fd);
        await api.post('/gallery', { image: m.data.url, published: true });
      } catch (e) { failed++; setMsg(errMsg(e, 'A photo could not be uploaded.')); }
    }
    setProgress(failed ? `${list.length - failed} of ${list.length} uploaded.` : `${list.length} ${list.length === 1 ? 'photo' : 'photos'} added.`);
    if (fileRef.current) fileRef.current.value = '';
    load();
  };
  const saveCaption = async (p: any, lang: 'en' | 'am', value: string) => {
    if ((p.title?.[lang] ?? '') === value.trim()) return;
    try { await api.put(`/gallery/${p._id}`, { title: { ...p.title, [lang]: value.trim() } }); load(); } catch (e) { setMsg(errMsg(e)); }
  };
  const toggle = async (p: any) => { try { await api.put(`/gallery/${p._id}`, { published: !p.published }); load(); } catch (e) { setMsg(errMsg(e)); } };
  const remove = async (p: any) => {
    if (!confirm('Delete this photo? This cannot be undone.')) return;
    try {
      await api.delete(`/gallery/${p._id}`);
      const id = mediaId(p.image); if (id) await api.delete(`/admin/media/${id}`).catch(() => {}); // frees the stored file
      load();
    } catch (e) { setMsg(errMsg(e, 'You may not have permission to delete photos.')); }
  };

  return (
    <div>
      <PageHeader title="Gallery" subtitle="Photos of BECO activities. The newest five published photos appear on the homepage under “Our community in pictures”; all appear on the Gallery page."
        action={<><input ref={fileRef} id="gal" type="file" accept="image/png,image/jpeg,image/webp" multiple className="sr-only" onChange={(e) => upload(e.target.files)} /><label htmlFor="gal" className={`${btn.primary} cursor-pointer`}><ImagePlus className="h-4 w-4" aria-hidden="true" />Add photos</label></>} />
      {msg && <Alert>{msg}</Alert>}
      {progress && <p role="status" className="mb-4 rounded border border-navy/15 bg-white px-4 py-2 text-sm">{progress}</p>}
      <p className="mb-5 text-sm text-ink/70">You can pick several photos at once. Use real photos of BECO members and activities, and only people who agreed to be photographed. Photos are shrunk automatically, and the database has limited space.</p>

      {!loading && photos.length === 0 && !msg && <Empty>No photos yet. Choose <b>Add photos</b> to upload the first ones.</Empty>}
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {photos.map((p) => (
          <li key={p._id} className="overflow-hidden rounded-xl border border-navy/10 bg-white">
            <img src={p.image} alt={p.title?.en ?? ''} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            <div className="space-y-2 p-3">
              <input aria-label="Caption in English" placeholder="Caption (English)" defaultValue={p.title?.en ?? ''} onBlur={(e) => saveCaption(p, 'en', e.target.value)} className="w-full rounded border border-navy/25 px-2 py-1.5 text-sm" />
              <input aria-label="Caption in Amharic" placeholder="መግለጫ (አማርኛ)" defaultValue={p.title?.am ?? ''} onBlur={(e) => saveCaption(p, 'am', e.target.value)} className="w-full rounded border border-navy/25 px-2 py-1.5 text-sm" />
              <div className="flex items-center justify-between">
                <button onClick={() => toggle(p)} className="rounded-full focus-visible:ring-2 focus-visible:ring-amber" aria-label={p.published ? 'Unpublish photo' : 'Publish photo'}><Pill tone={p.published ? 'green' : 'gray'}>{p.published ? 'Published' : 'Draft'}</Pill></button>
                <button onClick={() => remove(p)} className="flex items-center gap-1 rounded px-2 py-1 text-sm font-semibold text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" aria-hidden="true" />Delete</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
