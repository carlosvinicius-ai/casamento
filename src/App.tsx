import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { RsvpPage } from './pages/RsvpPage';
import { GiftsPage } from './pages/GiftsPage';
import { AccommodationsPage } from './pages/AccommodationsPage';
import { MessagesPage } from './pages/MessagesPage';

const AdminLoginPage = lazy(() =>
  import('./pages/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface font-tech text-xs uppercase tracking-[0.2em] text-ink-subtle">
      Carregando...
    </div>
  );
}

export function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

  return (
    <BrowserRouter basename={basename}>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/rsvp" element={<RsvpPage />} />
          <Route path="/presentes" element={<GiftsPage />} />
          <Route path="/hospedagem" element={<AccommodationsPage />} />
          <Route path="/recados" element={<MessagesPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
