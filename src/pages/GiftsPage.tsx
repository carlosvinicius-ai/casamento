import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, HeartHandshake, Sparkles } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { BrandLogo } from '../components/BrandLogo';
import { PixGiftModal } from '../components/PixGiftModal';
import { useWeddingSettings } from '../hooks/useWeddingSettings';
import { formatCurrencyBRL } from '../lib/pix';
import { isSupabaseConfigured } from '../lib/supabase';
import { listPublicGifts } from '../services/giftsService';
import type { PublicGift } from '../types/database';

const DEMO_GIFTS: PublicGift[] = [
  {
    id: 'demo-1',
    title: 'Jantar Romântico na Lua de Mel',
    description: 'Uma noite especial à luz de velas para celebrarmos o início da viagem.',
    category: 'Experiências',
    gift_type: 'single',
    price_cents: 25000,
    total_quotas: 1,
    image_url:
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80',
    display_order: 1,
    claimed_quotas: 0,
    remaining_quotas: 1,
    is_available: true,
  },
  {
    id: 'demo-2',
    title: 'Cota Lua de Mel',
    description: 'Contribua com uma ou mais cotas para os passeios inesquecíveis da nossa viagem.',
    category: 'Viagem',
    gift_type: 'quota',
    price_cents: 15000,
    total_quotas: 10,
    image_url:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
    display_order: 2,
    claimed_quotas: 3,
    remaining_quotas: 7,
    is_available: true,
  },
  {
    id: 'demo-3',
    title: 'Máquina de Café Espresso',
    description: 'Para deixar as manhãs na nossa casa nova ainda mais especiais.',
    category: 'Casa Nova',
    gift_type: 'single',
    price_cents: 48000,
    total_quotas: 1,
    image_url:
      'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=900&q=80',
    display_order: 3,
    claimed_quotas: 0,
    remaining_quotas: 1,
    is_available: true,
  },
  {
    id: 'demo-4',
    title: 'Presente com Valor Livre',
    description: 'Escolha o valor que desejar para nos abençoar nessa nova jornada.',
    category: 'Especial',
    gift_type: 'custom_amount',
    price_cents: null,
    total_quotas: null,
    image_url:
      'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=80',
    display_order: 4,
    claimed_quotas: 0,
    remaining_quotas: null,
    is_available: true,
  },
];

export function GiftsPage() {
  const { settings } = useWeddingSettings();
  const [gifts, setGifts] = useState<PublicGift[]>(DEMO_GIFTS);
  const [isDemo, setIsDemo] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [activeGift, setActiveGift] = useState<PublicGift | null>(null);

  async function loadGifts() {
    if (!isSupabaseConfigured) return;
    try {
      const data = await listPublicGifts();
      if (data.length > 0) {
        setGifts(data);
        setIsDemo(false);
      }
    } catch {
      // Mantém vitrine demonstrativa enquanto o casal não cadastra presentes no /admin
    }
  }

  useEffect(() => {
    loadGifts();
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(gifts.map((g) => g.category)));
    return ['Todos', ...unique];
  }, [gifts]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'Todos') return gifts;
    return gifts.filter((g) => g.category === selectedCategory);
  }, [gifts, selectedCategory]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />

      {/* Header Editorial com Bolinhas 3D */}
      <section className="relative overflow-hidden bg-surface pb-14 pt-28 sm:pt-32">
        <div
          aria-hidden="true"
          className="orb-3d-fuchsia pointer-events-none absolute right-[7%] top-24 hidden h-14 w-14 rounded-full sm:block"
        />
        <div
          aria-hidden="true"
          className="orb-3d-orange pointer-events-none absolute left-[7%] bottom-10 hidden h-10 w-10 rounded-full md:block"
        />
        <div
          aria-hidden="true"
          className="orb-3d-pearl pointer-events-none absolute left-[20%] top-24 hidden h-7 w-7 rounded-full lg:block"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl space-y-4">
            <BrandLogo variant="monogram" tone="ink" className="h-9 w-16" />
            <span className="block font-tech text-xs font-medium uppercase tracking-[0.2em] text-fuchsia">
              Lista de Presentes · Pix Instantâneo com Valor Fixo
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
              Ajude a colorir nossa nova fase
            </h1>
            <p className="text-base leading-relaxed text-ink-muted">
              Escolha um item abaixo para gerar o <strong>QR Code Pix</strong> já com o valor fixo
              preenchido — direto para a conta de Thaisa &amp; Vinicius, sem taxas.
            </p>
          </div>

          {/* Filtros Pill */}
          <div className="mt-8 flex flex-wrap gap-2.5">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-2 font-tech text-xs font-medium uppercase tracking-[0.14em] transition-all ${
                    active
                      ? 'bg-ink text-white shadow-sm'
                      : 'border border-border-hairline bg-white text-ink-muted hover:border-ink hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Vitrine de Presentes */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        {isDemo && (
          <div className="mb-8 flex items-center gap-3 rounded-2xl border border-orange/25 bg-orange-soft/70 px-4 py-3 text-xs text-ink">
            <Sparkles className="h-4 w-4 shrink-0 text-orange" />
            <span>
              <strong>Prévia de design:</strong> exibindo itens de exemplo. Assim que vocês
              cadastrarem os presentes oficiais no <code>/admin</code>, eles aparecerão aqui
              automaticamente.
            </span>
          </div>
        )}

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((gift, idx) => {
            const isQuota = gift.gift_type === 'quota' && (gift.total_quotas ?? 0) > 1;
            const progressPct =
              isQuota && gift.total_quotas
                ? Math.min(100, Math.round((gift.claimed_quotas / gift.total_quotas) * 100))
                : 0;

            return (
              <motion.article
                key={gift.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className={`group flex flex-col overflow-hidden rounded-[1.75rem] border border-border-hairline bg-white shadow-sm transition-all ${
                  gift.is_available
                    ? 'hover:-translate-y-1.5 hover:border-fuchsia/40 hover:shadow-[0_24px_48px_-24px_rgba(230,0,103,0.22)]'
                    : 'opacity-70'
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface">
                  {gift.image_url ? (
                    <img
                      src={gift.image_url}
                      alt={gift.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-surface text-ink-subtle">
                      <Gift className="h-10 w-10 opacity-40" />
                    </div>
                  )}

                  <span className="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-3 py-1 font-tech text-[10px] font-medium uppercase tracking-[0.14em] text-ink shadow-sm">
                    {gift.category}
                  </span>

                  <span
                    className={`absolute right-3.5 top-3.5 rounded-full px-3 py-1 font-tech text-[10px] font-medium uppercase tracking-[0.12em] shadow-sm ${
                      !gift.is_available
                        ? 'bg-zinc-800 text-white'
                        : gift.gift_type === 'custom_amount'
                          ? 'bg-orange text-white'
                          : 'bg-fuchsia text-white'
                    }`}
                  >
                    {!gift.is_available
                      ? 'Presenteado'
                      : gift.gift_type === 'quota'
                        ? `${gift.remaining_quotas} cotas livres`
                        : gift.gift_type === 'custom_amount'
                          ? 'Valor Livre'
                          : 'Disponível'}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div className="space-y-2.5">
                    <h2 className="text-xl font-bold leading-snug tracking-tight text-ink">
                      {gift.title}
                    </h2>
                    {gift.description && (
                      <p className="text-sm leading-relaxed text-ink-muted">{gift.description}</p>
                    )}

                    {/* Barra de progresso para cotas */}
                    {isQuota && gift.total_quotas && (
                      <div className="pt-2">
                        <div className="mb-1.5 flex items-center justify-between font-tech text-[11px] text-ink-subtle">
                          <span>
                            {gift.claimed_quotas}/{gift.total_quotas} cotas escolhidas
                          </span>
                          <span className="font-semibold text-fuchsia">{progressPct}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-elevated">
                          <div
                            className="h-full rounded-full gradient-studio transition-all"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-border-hairline pt-4">
                    <span className="font-tech text-lg font-bold text-ink">
                      {gift.price_cents
                        ? formatCurrencyBRL(gift.price_cents)
                        : 'Você escolhe'}
                    </span>

                    <button
                      type="button"
                      disabled={!gift.is_available}
                      onClick={() => setActiveGift(gift)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-orange px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-orange-hover disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-500 disabled:shadow-none"
                    >
                      <HeartHandshake className="h-3.5 w-3.5" />
                      {gift.is_available ? 'Presentear' : 'Esgotado'}
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </main>

      <AnimatePresence>
        {activeGift && (
          <PixGiftModal
            gift={activeGift}
            settings={settings}
            isDemo={isDemo}
            onClose={() => setActiveGift(null)}
            onClaimed={loadGifts}
          />
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
