import { Helmet } from 'react-helmet-async';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import AddPharmacyPage from './pages/AddPharmacyPage';
import DashboardPage from './pages/DashboardPage';
import DraftRequestsPage from './pages/DraftRequestsPage';
import EnquiriesPage from './pages/EnquiriesPage';
import LoginPage from './pages/LoginPage';

export default function App({ isPreRendered = false }) {
  return (
    <ErrorBoundary>
      <AuthProvider isPreRendered={isPreRendered}>
        <Helmet
          titleTemplate="%s — RxAssure CTRL"
          defaultTitle="RxAssure CTRL — Superadmin Control Panel"
        >
          <html lang="en" />
          <meta name="robots" content="noindex, nofollow" />
          <meta name="theme-color" content="#0A0A0A" />
        </Helmet>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <DashboardPage />
                  </AppShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/add-pharmacy"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <AddPharmacyPage />
                  </AppShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/draft-requests"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <DraftRequestsPage />
                  </AppShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/enquiries"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <EnquiriesPage />
                  </AppShell>
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
