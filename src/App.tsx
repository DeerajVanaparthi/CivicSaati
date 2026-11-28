import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { CivicProvider } from './context/CivicContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './pages/LandingPage';
import { CitizenPortalPage } from './pages/CitizenPortalPage';
import { ConfirmationPage } from './pages/ConfirmationPage';
import { TrackComplaintPage } from './pages/TrackComplaintPage';
import { AuthorityOverviewPage } from './pages/AuthorityOverviewPage';
import { ComplaintManagementPage } from './pages/ComplaintManagementPage';
import { ComplaintDetailsPage } from './pages/ComplaintDetailsPage';
import { MapViewPage } from './pages/MapViewPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AuthoritySettingsPage } from './pages/AuthoritySettingsPage';

const ScrollManager: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return null;
};

const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen flex flex-col bg-[#F8F7F4]">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
  </div>
);

export function App() {
  return (
    <CivicProvider>
      <BrowserRouter>
        <ScrollManager />
        <Routes>
          {/* Public & Citizen Routes */}
          <Route
            path="/"
            element={
              <PublicLayout>
                <LandingPage />
              </PublicLayout>
            }
          />
          <Route
            path="/report"
            element={
              <PublicLayout>
                <CitizenPortalPage />
              </PublicLayout>
            }
          />
          <Route
            path="/confirmation/:id"
            element={
              <PublicLayout>
                <ConfirmationPage />
              </PublicLayout>
            }
          />
          <Route
            path="/track"
            element={
              <PublicLayout>
                <TrackComplaintPage />
              </PublicLayout>
            }
          />
          <Route
            path="/track/:id"
            element={
              <PublicLayout>
                <TrackComplaintPage />
              </PublicLayout>
            }
          />

          {/* Authority Dashboard Routes */}
          <Route path="/authority" element={<AuthorityOverviewPage />} />
          <Route path="/authority/complaints" element={<ComplaintManagementPage />} />
          <Route path="/authority/complaints/:id" element={<ComplaintDetailsPage />} />
          <Route path="/authority/map" element={<MapViewPage />} />
          <Route path="/authority/analytics" element={<AnalyticsPage />} />
          <Route path="/authority/settings" element={<AuthoritySettingsPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </CivicProvider>
  );
}

export default App;
