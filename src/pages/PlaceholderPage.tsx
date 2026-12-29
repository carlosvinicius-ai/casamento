import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { BrandLogo } from '../components/BrandLogo';

interface PlaceholderPageProps {
  title: string;
  description: string;
  eyebrow?: string;
}

export function PlaceholderPage({
  title,
  description,
  eyebrow = 'Em construção · Fase 2/3',
}: PlaceholderPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-6 px-5 pb-20 pt-32 sm:px-8">
        <BrandLogo variant="monogram" tone="editorial" className="h-12 w-20" />
        <span className="font-tech text-xs font-medium uppercase tracking-[0.2em] text-fuchsia">
          {eyebrow}
        </span>
        <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-6xl">{title}</h1>
        <p className="max-w-xl text-base leading-relaxed text-ink-muted">{description}</p>
        <div className="pt-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:bg-ink hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para a capa
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
