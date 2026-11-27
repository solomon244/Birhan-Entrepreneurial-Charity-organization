import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { api } from '../api';

type Ctx = { stats: Record<string, number>; refresh: () => void };
const C = createContext<Ctx>({ stats: {}, refresh: () => {} });
export const StatsProvider = ({ children }: { children: ReactNode }) => {
  const [stats, setStats] = useState<Record<string, number>>({});
  const refresh = useCallback(() => { api.get('/admin/stats').then((r) => setStats(r.data)).catch(() => {}); }, []);
  useEffect(() => { refresh(); const id = setInterval(refresh, 60000); return () => clearInterval(id); }, [refresh]);
  return <C.Provider value={{ stats, refresh }}>{children}</C.Provider>;
};
export const useAdminStats = () => useContext(C);
