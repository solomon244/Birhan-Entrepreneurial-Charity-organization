import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api } from './api';

export type Site = Record<string, string>;
const Ctx = createContext<Site>({});
export const SiteProvider = ({ children }: { children: ReactNode }) => {
  const [site, setSite] = useState<Site>({});
  useEffect(() => { api.get('/site').then((r) => setSite(r.data)).catch(() => {}); }, []); // missing settings simply hide the related blocks
  return <Ctx.Provider value={site}>{children}</Ctx.Provider>;
};
export const useSite = () => useContext(Ctx);
export const socials: [string, string][] = [['social.facebook', 'Facebook'], ['social.telegram', 'Telegram'], ['social.linkedin', 'LinkedIn'], ['social.youtube', 'YouTube']];
