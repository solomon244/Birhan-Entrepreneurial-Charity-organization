import React, { Suspense, lazy } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './index.css';
import { LangProvider } from './i18n';
import Layout from './components/Layout';
import Home from './pages/Home';
import Programs from './pages/Programs';
import Membership from './pages/Membership';
import Contact from './pages/Contact';
import About from './pages/About';
import Startups from './pages/Startups';
import Events from './pages/Events';
import Resources from './pages/Resources';
import Partnership from './pages/Partnership';
import ProgramDetail from './pages/ProgramDetail';
import { NewsDetail, NewsList } from './pages/News';
import { SiteProvider } from './site';
import StartupDetail from './pages/StartupDetail';
import NotFound from './pages/NotFound';
import Gallery from './pages/Gallery';
import ErrorBoundary from './components/ErrorBoundary';

// Admin and chart pages load only when visited, which keeps the public site fast.
const Impact = lazy(() => import('./pages/Impact'));
const AdminApp = lazy(() => import('./admin/AdminApp'));

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <LangProvider>
      <SiteProvider>
      <BrowserRouter>
        <ErrorBoundary>
        <Suspense fallback={<p className="p-10">Loading…</p>}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="programs" element={<Programs />} />
            <Route path="programs/:id" element={<ProgramDetail />} />
            <Route path="news" element={<NewsList />} />
            <Route path="news/:id" element={<NewsDetail />} />
            <Route path="startups" element={<Startups />} />
            <Route path="startups/:id" element={<StartupDetail />} />
            <Route path="gallery" element={<Gallery />} />
            <Route path="events" element={<Events />} />
            <Route path="impact" element={<Impact />} />
            <Route path="resources" element={<Resources />} />
            <Route path="partnership" element={<Partnership />} />
            <Route path="membership" element={<Membership />} />
            <Route path="contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="admin/*" element={<AdminApp />} />
        </Routes>
        </Suspense>
        </ErrorBoundary>
      </BrowserRouter>
      </SiteProvider>
    </LangProvider>
  </React.StrictMode>
);
