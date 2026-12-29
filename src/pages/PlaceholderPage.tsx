import { Link } from 'react-router-dom';
import { isSupabaseConfigured } from '../lib/supabase';

interface PlaceholderPageProps {
  title: string;
  description: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-6 py-16">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-stone-500">
          Fase 1 · Arquitetura Base
        </p>
        <h1 className="text-3xl font-semibold text-stone-900">{title}</h1>
        <p className="text-stone-600">{description}</p>
      </div>

      <div className="rounded-lg border border-stone-200 bg-white p-4 text-sm text-stone-600">
        Status Supabase:{' '}
        <span className={isSupabaseConfigured ? 'font-medium text-emerald-700' : 'font-medium text-amber-700'}>
          {isSupabaseConfigured
            ? 'Configurado via .env'
            : 'Aguardando VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY (veja docs/SETUP_INFRA.md)'}
        </span>
      </div>

      <nav className="flex flex-wrap gap-3 text-sm">
        <Link className="underline underline-offset-4 hover:text-stone-900" to="/">
          Início
        </Link>
        <Link className="underline underline-offset-4 hover:text-stone-900" to="/rsvp">
          RSVP
        </Link>
        <Link className="underline underline-offset-4 hover:text-stone-900" to="/presentes">
          Presentes
        </Link>
        <Link className="underline underline-offset-4 hover:text-stone-900" to="/hospedagem">
          Hospedagem
        </Link>
        <Link className="underline underline-offset-4 hover:text-stone-900" to="/recados">
          Recados
        </Link>
        <Link className="underline underline-offset-4 hover:text-stone-900" to="/admin">
          Admin
        </Link>
      </nav>
    </main>
  );
}
