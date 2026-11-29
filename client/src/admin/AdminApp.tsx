import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth';
import { StatsProvider } from './stats';
import { canSee } from './nav';
import { resources } from './config';
import AdminLayout from './AdminLayout';
import Login from './Login';
import Overview from './Overview';
import Manager from './Manager';
import Applications from './Applications';
import Users from './Users';
import Activity from './Activity';
import SiteSettings from './SiteSettings';
import Account from './Account';
import GalleryAdmin from './GalleryAdmin';

function ResourcePage() {
  const { key } = useParams();
  const { user } = useAuth();
  const r = resources.find((x) => x.key === key);
  if (!r) return <p>Module not found.</p>;
  if (!canSee(user!.role, r.roles)) return <p role="alert" className="rounded border border-red-300 bg-red-50 p-4 text-red-800">Your role does not have access to {r.label.toLowerCase()}.</p>;
  return <Manager key={r.key} res={r} />;
}

function Gate() {
  const { user, ready } = useAuth();
  if (!ready) return <p className="p-8">Loading…</p>;
  if (!user) return <Login />;
  return (
    <StatsProvider>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route index element={<Overview />} />
          <Route path="applications" element={<Applications />} />
          <Route path="users" element={user.role === 'super_admin' ? <Users /> : <Navigate to="/admin" replace />} />
          <Route path="site" element={<SiteSettings />} />
          <Route path="account" element={<Account />} />
          <Route path="gallery" element={<GalleryAdmin />} />
          <Route path="activity" element={<Activity />} />
          <Route path=":key" element={<ResourcePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </StatsProvider>
  );
}
export default function AdminApp() { return <AuthProvider><Gate /></AuthProvider>; }
