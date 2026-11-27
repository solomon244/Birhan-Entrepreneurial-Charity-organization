import { useEffect, useState } from 'react';
import { api } from './api';
export function useList<T = any>(endpoint: string, params: Record<string, any> = {}) {
  const [items, setItems] = useState<T[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const key = JSON.stringify(params);
  useEffect(() => {
    setState('loading');
    const h = setTimeout(() => api.get(endpoint, { params }).then((r) => { setItems(r.data.items); setState('ready'); }).catch(() => setState('error')), 250);
    return () => clearTimeout(h);
  }, [endpoint, key]);
  return { items, state };
}
export const L = (o: any, lang: 'en' | 'am') => o?.[lang] || o?.en || o?.am || '';
