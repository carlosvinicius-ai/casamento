import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { RsvpPage } from './pages/RsvpPage';
import { GiftsPage } from './pages/GiftsPage';
import { AccommodationsPage } from './pages/AccommodationsPage';
import { MessagesPage } from './pages/MessagesPage';
import { PlaceholderPage } from './pages/PlaceholderPage';

export function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/rsvp" element={<RsvpPage />} />
        <Route path="/presentes" element={<GiftsPage />} />
        <Route path="/hospedagem" element={<AccommodationsPage />} />
        <Route path="/recados" element={<MessagesPage />} />
        <Route
          path="/admin/login"
          element={
            <PlaceholderPage
              eyebrow="Acesso Restrito"
              title="Login dos Noivos"
              description="Autenticação via Supabase Auth (signup público desabilitado)."
            />
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <PlaceholderPage
                eyebrow="Painel Administrativo"
                title="Gestão do Casamento"
                description="Convidados, validação de Pix, mural de recados, hospedagens e configurações."
              />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
