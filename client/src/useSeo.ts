import { useEffect } from 'react';
const SITE = 'BECO | Birhan Entrepreneurial Charity Organization';
const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
  let m = document.querySelector(`meta[${attr}="${key}"]`);
  if (!m) { m = document.createElement('meta'); m.setAttribute(attr, key); document.head.appendChild(m); }
  m.setAttribute('content', content);
};
export function useSeo(title?: string, description?: string) {
  useEffect(() => {
    const t = title ? `${title} | BECO` : SITE;
    document.title = t;
    setMeta('property', 'og:title', t);
    if (description) { const d = description.slice(0, 160); setMeta('name', 'description', d); setMeta('property', 'og:description', d); }
  }, [title, description]);
}
