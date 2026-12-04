import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import ChatWidget from './components/ChatWidget';

import HomePage from './pages/HomePage';
import AdoptPage from './pages/AdoptPage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DonatePage from './pages/DonatePage';
import GivePetPage from './pages/GivePetPage';
import RescuePage from './pages/RescuePage';
import UserDashboard from './pages/UserDashboard';
import VolunteerDashboard from './pages/VolunteerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminPetsPage from './pages/AdminPetsPage';
import AdminAdoptionsPage from './pages/AdminAdoptionsPage';
import AdminFundsPage from './pages/AdminFundsPage';
import AdminVolunteersPage from './pages/AdminVolunteersPage';
import AdminRescuesPage from './pages/AdminRescuesPage';
import AdminSettingsPage from './pages/AdminSettingsPage';
import AdminActivityPage from './pages/AdminActivityPage';
import PetShopPage from './pages/PetShopPage';
import WorkerDashboard from './pages/WorkerDashboard';
import AdminWorkersPage from './pages/AdminWorkersPage';

function ProtectedRoute({ allowedRoles, children }) {
  const { loggedIn, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-center" style={{ minHeight: '60vh' }}>
        <div className="spinner" />
        <p>Checking session...</p>
      </div>
    );
  }

  if (!loggedIn || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'volunteer') return <Navigate to="/volunteer" replace />;
    if (user.role === 'worker') return <Navigate to="/worker" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function Footer() {
  return (
    <footer
      style={{
        textAlign: 'center',
        padding: '18px 20px',
        color: 'var(--text-muted)',
        fontSize: '0.88rem',
        borderTop: '1px solid rgba(0, 0, 0, 0.06)',
        background: 'rgba(255, 255, 255, 0.55)',
      }}
    >
      <div className="container">
        🐾 <strong>Paws Shelter &amp; Adoption System</strong> — Saving lives, one paw at a time.
      </div>
    </footer>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
        <ScrollToTop />
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Navbar />
          <main style={{ flex: 1 }}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/adopt" element={<AdoptPage />} />
              <Route path="/petshop" element={<PetShopPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Authenticated User / Staff Shared Routes */}
              <Route
                path="/donate"
                element={
                  <ProtectedRoute allowedRoles={['user', 'volunteer', 'admin']}>
                    <DonatePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/give-pet"
                element={
                  <ProtectedRoute allowedRoles={['user', 'volunteer', 'admin']}>
                    <GivePetPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/rescue"
                element={
                  <ProtectedRoute allowedRoles={['user', 'volunteer', 'admin']}>
                    <RescuePage />
                  </ProtectedRoute>
                }
              />

              {/* User Portal */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['user']}>
                    <UserDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Volunteer Portal */}
              <Route
                path="/volunteer"
                element={
                  <ProtectedRoute allowedRoles={['volunteer']}>
                    <VolunteerDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Pet Shop Worker Portal */}
              <Route
                path="/worker"
                element={
                  <ProtectedRoute allowedRoles={['worker', 'admin']}>
                    <WorkerDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Staff (Admin + Volunteer) Management Routes */}
              <Route
                path="/admin/pets"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'volunteer']}>
                    <AdminPetsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/adoptions"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'volunteer']}>
                    <AdminAdoptionsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/rescues"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'volunteer']}>
                    <AdminRescuesPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin-Only Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/funds"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminFundsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/volunteers"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminVolunteersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/workers"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminWorkersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminSettingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/activity"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminActivityPage />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <ChatWidget />
        </div>
      </BrowserRouter>
    </AuthProvider>
    </ToastProvider>
  );
}
