import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="border-t border-border-hairline bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
        <div className="flex items-center gap-5">
          <BrandLogo variant="crest" tone="editorial" className="h-24 w-24 shrink-0" />
          <div className="space-y-1.5">
            <p className="font-tech text-[11px] uppercase tracking-[0.2em] text-ink-subtle">
              Edição 2027 · 20 · 08 · 2027
            </p>
            <h2 className="font-editorial text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Thaisa <span className="text-fuchsia">&amp;</span> Vinicius
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 font-tech text-xs font-medium uppercase tracking-[0.15em] text-ink-muted">
          <Link to="/rsvp" className="transition-colors hover:text-orange">
            RSVP
          </Link>
          <Link to="/presentes" className="transition-colors hover:text-fuchsia">
            Presentes
          </Link>
          <Link to="/hospedagem" className="transition-colors hover:text-ink">
            Hospedagem
          </Link>
          <Link to="/recados" className="transition-colors hover:text-ink">
            Recados
          </Link>
          <Link to="/admin" className="text-ink-subtle transition-colors hover:text-ink">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
