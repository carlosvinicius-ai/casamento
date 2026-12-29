import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { BrandLogo } from './BrandLogo';

const NAV_ITEMS = [
  { to: '/', label: 'Início' },
  { to: '/presentes', label: 'Presentes' },
  { to: '/hospedagem', label: 'Hospedagem' },
  { to: '/recados', label: 'Recados' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border-hairline/80 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link to="/" className="group flex items-center gap-3">
          <BrandLogo
            variant="monogram"
            tone="editorial"
            className="h-10 w-16 transition-transform duration-300 group-hover:scale-105"
          />
          <div className="hidden flex-col leading-none sm:flex">
            <span className="text-xs font-bold tracking-tight text-ink">Thaisa &amp; Vinicius</span>
            <span className="mt-0.5 font-tech text-[10px] uppercase tracking-[0.2em] text-ink-subtle">
              Ed. 2027
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `font-tech text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                  isActive ? 'text-fuchsia' : 'text-ink-muted hover:text-ink'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          <Link
            to="/rsvp"
            className="group inline-flex items-center gap-2 rounded-full bg-orange px-5 py-2.5 text-xs font-semibold tracking-wide text-white shadow-[0_10px_25px_-8px_rgba(255,85,0,0.55)] transition-all hover:-translate-y-0.5 hover:bg-orange-hover"
          >
            Confirmar Presença
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </nav>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-hairline bg-white text-ink md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Fullscreen Editorial Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="border-b border-border-hairline bg-white px-6 pb-8 pt-4 md:hidden"
          >
            <nav className="flex flex-col gap-5">
              {NAV_ITEMS.map((item, idx) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-baseline justify-between border-b border-border-hairline pb-3 ${
                      isActive ? 'text-fuchsia' : 'text-ink'
                    }`
                  }
                >
                  <span className="text-2xl font-bold tracking-tight">{item.label}</span>
                  <span className="font-tech text-[11px] text-ink-subtle">0{idx + 1}</span>
                </NavLink>
              ))}

              <Link
                to="/rsvp"
                onClick={() => setOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-orange px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(255,85,0,0.5)]"
              >
                Confirmar Presença
                <ArrowRight className="h-4 w-4" />
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
