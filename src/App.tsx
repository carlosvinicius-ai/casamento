import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PlaceholderPage } from './pages/PlaceholderPage';

export function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route
          path="/"
          element={
            <PlaceholderPage
              title="Thaisa & Vinicius"
              description="Estrutura base pronta. A direção visual Editorial / Revista de Luxo será construída na Fase 2."
            />
          }
        />
        <Route
          path="/rsvp"
          element={
            <PlaceholderPage
              title="Confirmação de Presença (RSVP)"
              description="Busca segura por nome ou código via RPC lookup_invitation e confirmação via submit_rsvp."
            />
          }
        />
        <Route
          path="/presentes"
          element={
            <PlaceholderPage
              title="Lista de Presentes"
              description="Presentes únicos, cotas e valor livre com QR Code Pix EMVCo (Nubank/Inter) e reserva atômica."
            />
          }
        />
        <Route
          path="/hospedagem"
          element={
            <PlaceholderPage
              title="Hospedagem"
              description="Hotéis e pousadas recomendados gerenciáveis pelo /admin."
            />
          }
        />
        <Route
          path="/recados"
          element={
            <PlaceholderPage
              title="Mural de Recados"
              description="Envio de carinho salvo no Supabase com moderação obrigatória antes de ir ao ar."
            />
          }
        />
        <Route
          path="/admin/login"
          element={
            <PlaceholderPage
              title="Acesso dos Noivos (/admin/login)"
              description="Autenticação via Supabase Auth (signup público desabilitado)."
            />
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <PlaceholderPage
                title="Painel Administrativo (/admin)"
                description="Gestão de convidados, validação de Pix, mural de recados, hospedagens e configurações."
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
