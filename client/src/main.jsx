import React, { lazy, Suspense, useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './index.css';
import { DataProvider, useData } from './lib/data';
import { SmoothScroll, useLenis } from './lib/smooth';
import { TransitionProvider } from './lib/transition';
import Navbar from './components/Navbar';
import Cursor from './components/Cursor';
import Preloader from './components/Preloader';
import Home from './pages/Home';
import CaseStudy from './pages/CaseStudy';
import Work from './pages/Work';

const AdminLogin = lazy(() => import('./admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./admin/AdminDashboard'));

function PublicLayout({ ready, setReady }) {
  const data = useData();
  const lenis = useLenis();
  const { pathname } = useLocation();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true });
    const t = setTimeout(() => ScrollTrigger.refresh(), 200);
    return () => clearTimeout(t);
  }, [pathname, lenis]);

  useEffect(() => {
    if (!lenis) return;
    loading ? lenis.stop() : lenis.start();
  }, [loading, lenis]);

  return (
    <div className="grain">
      <Cursor />
      <Navbar profile={data?.profile} logo={data?.profile?.logoText || 'nafees'} show={ready} />
      {loading && data && (
        <Preloader
          name={data.profile?.name}
          onDone={() => {
            setLoading(false);
            setReady(true);
          }}
        />
      )}
      {!data && <div className="fixed inset-0 z-[95] bg-ink" />}
      <Outlet />
    </div>
  );
}

function App() {
  const [ready, setReady] = useState(false);
  return (
    <Routes>
      <Route
        element={
          <DataProvider>
            <SmoothScroll>
              <TransitionProvider>
                <PublicLayout ready={ready} setReady={setReady} />
              </TransitionProvider>
            </SmoothScroll>
          </DataProvider>
        }
      >
        <Route path="/" element={<Home ready={ready} />} />
        <Route path="/work" element={<Work />} />
        <Route path="/work/:slug" element={<CaseStudy />} />
        <Route path="*" element={<Home ready={ready} />} />
      </Route>
      <Route path="/admin-side" element={<Suspense fallback={<div className="h-screen bg-ink" />}><AdminLogin /></Suspense>} />
      <Route path="/admin-side/dashboard" element={<Suspense fallback={<div className="h-screen bg-ink" />}><AdminDashboard /></Suspense>} />
    </Routes>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
