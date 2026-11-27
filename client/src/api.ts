import axios from 'axios';
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api' });
export const TOKEN_KEY = 'beco_token';
api.interceptors.request.use((c) => {
  try { const t = sessionStorage.getItem(TOKEN_KEY); if (t) c.headers.Authorization = `Bearer ${t}`; } catch { /* storage unavailable */ }
  return c;
});
export const errMsg = (e: any, fallback = 'Something went wrong. Try again.') => e?.response?.data?.message ?? fallback;
