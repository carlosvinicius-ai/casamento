import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useAuth } from '../hooks/useAuth';

export function AdminLoginPage() {
  const { isAuthenticated, loading, signIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loading && isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await signIn(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'E-mail ou senha inválidos. Verifique suas credenciais do Supabase Auth.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-surface px-5 py-12 text-ink">
      <div
        aria-hidden="true"
        className="orb-3d-fuchsia pointer-events-none absolute right-[10%] top-20 hidden h-14 w-14 rounded-full sm:block"
      />
      <div
        aria-hidden="true"
        className="orb-3d-orange pointer-events-none absolute left-[10%] bottom-20 hidden h-12 w-12 rounded-full sm:block"
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[2rem] border border-border-hairline bg-white shadow-[0_28px_60px_-24px_rgba(13,13,15,0.16)]">
        <div className="h-1.5 w-full gradient-studio" />

        <div className="p-8 sm:p-10">
          <div className="flex flex-col items-center text-center">
            <BrandLogo variant="crest" tone="ink" className="h-20 w-20" />
            <span className="mt-4 inline-flex items-center gap-1.5 font-tech text-[11px] font-medium uppercase tracking-[0.18em] text-fuchsia">
              <Lock className="h-3.5 w-3.5" />
              Acesso Exclusivo dos Noivos
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink">
              Painel Administrativo
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <label className="block space-y-1.5">
              <span className="font-tech text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                E-mail
              </span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-3 text-sm text-ink focus:border-fuchsia focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="font-tech text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                Senha
              </span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-3 text-sm text-ink focus:border-fuchsia focus:bg-white focus:outline-none"
              />
            </label>

            {error && (
              <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-full bg-orange px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_24px_-8px_rgba(255,85,0,0.55)] transition-all hover:bg-orange-hover disabled:opacity-60"
            >
              {submitting ? 'Entrando...' : 'Entrar no Painel'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 font-tech text-xs text-ink-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Voltar para o site
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
