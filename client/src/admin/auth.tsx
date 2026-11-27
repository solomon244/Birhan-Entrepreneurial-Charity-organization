import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api, TOKEN_KEY } from '../api';

export type User = { id: string; name: string; role: 'super_admin' | 'admin' | 'editor' | 'membership_officer' };
const Ctx = createContext<{ user: User | null; ready: boolean; login: (e: string, p: string) => Promise<void>; logout: () => void }>(null!);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let t: string | null = null;
    try { t = sessionStorage.getItem(TOKEN_KEY); } catch { /* ignore */ }
    if (!t) { setReady(true); return; }
    api.get('/auth/me').then((r) => setUser(r.data)).catch(() => {}).finally(() => setReady(true));
  }, []);
  const login = async (email: string, password: string) => {
    const r = await api.post('/auth/login', { email, password });
    try { sessionStorage.setItem(TOKEN_KEY, r.data.token); } catch { /* ignore */ }
    setUser(r.data.user);
  };
  const logout = () => { try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ } setUser(null); };
  return <Ctx.Provider value={{ user, ready, login, logout }}>{children}</Ctx.Provider>;
};
export const useAuth = () => useContext(Ctx);
