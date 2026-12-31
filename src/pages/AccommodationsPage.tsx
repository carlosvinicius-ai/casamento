import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Hotel, MapPin, MessageCircle, Phone, Tag } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { BrandLogo } from '../components/BrandLogo';
import { isSupabaseConfigured } from '../lib/supabase';
import { listPublicAccommodations } from '../services/accommodationsService';
import type { Accommodation } from '../types/database';

const DEMO_ACCOMMODATIONS: Accommodation[] = [
  {
    id: 'demo-hotel-1',
    name: 'Hotel Boutique Jardim (Exemplo)',
    description:
      'Opções confortáveis com café da manhã incluso e acesso rápido ao local da cerimônia.',
    distance_label: '5 min do local',
    price_range: 'R$ 320 – R$ 450 / diária',
    discount_code: 'THATAVINI27',
    booking_url: 'https://www.booking.com',
    phone: '(11) 99999-0000',
    image_url:
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
    display_order: 1,
    is_active: true,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'demo-hotel-2',
    name: 'Pousada Vila Serena (Exemplo)',
    description:
      'Ambiente acolhedor e tranquilo, ideal para famílias e grupos de amigos que vêm de fora.',
    distance_label: '10 min do local',
    price_range: 'R$ 240 – R$ 340 / diária',
    discount_code: null,
    booking_url: 'https://www.booking.com',
    phone: '(11) 98888-0000',
    image_url:
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
    display_order: 2,
    is_active: true,
    created_at: '',
    updated_at: '',
  },
];

export function AccommodationsPage() {
  const [items, setItems] = useState<Accommodation[]>(DEMO_ACCOMMODATIONS);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedPhoneId, setCopiedPhoneId] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    listPublicAccommodations()
      .then((data) => {
        if (data.length > 0) setItems(data);
      })
      .catch(() => {});
  }, []);

  async function copyCoupon(id: string, code: string) {
    await navigator.clipboard.writeText(code);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2200);
  }

  async function copyPhone(id: string, phone: string) {
    await navigator.clipboard.writeText(phone);
    setCopiedPhoneId(id);
    window.setTimeout(() => setCopiedPhoneId(null), 2200);
  }

  function buildWhatsAppUrl(phone: string) {
    const digits = phone.replace(/\D/g, '');
    const withCountry = digits.startsWith('55') ? digits : `55${digits}`;
    return `https://wa.me/${withCountry}`;
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />

      <section className="relative overflow-hidden bg-surface pb-14 pt-28 sm:pt-32">
        <div
          aria-hidden="true"
          className="orb-3d-orange pointer-events-none absolute right-[8%] top-24 hidden h-12 w-12 rounded-full sm:block"
        />
        <div
          aria-hidden="true"
          className="orb-3d-pearl pointer-events-none absolute left-[7%] bottom-10 hidden h-10 w-10 rounded-full md:block"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl space-y-4">
            <BrandLogo variant="monogram" tone="ink" className="h-9 w-16" />
            <span className="block font-tech text-xs font-medium uppercase tracking-[0.2em] text-orange">
              Guia de Hospedagem
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
              Onde ficar perto da festa
            </h1>
            <p className="text-base leading-relaxed text-ink-muted">
              Selecionamos opções de hotéis e pousadas bem localizados para você aproveitar o
              casamento com tranquilidade e conforto.
            </p>
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="grid gap-8 md:grid-cols-2">
          {items.map((hotel, idx) => (
            <motion.article
              key={hotel.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="group flex flex-col overflow-hidden rounded-[2rem] border border-border-hairline bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface">
                {hotel.image_url ? (
                  <img
                    src={hotel.image_url}
                    alt={hotel.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-ink-subtle">
                    <Hotel className="h-10 w-10 opacity-40" />
                  </div>
                )}

                {hotel.distance_label && (
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 font-tech text-[11px] font-medium text-ink shadow-sm">
                    <MapPin className="h-3.5 w-3.5 text-fuchsia" />
                    {hotel.distance_label}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-7">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-2xl font-extrabold tracking-tight text-ink">
                      {hotel.name}
                    </h2>
                    {hotel.price_range && (
                      <span className="font-tech text-xs font-semibold text-orange">
                        {hotel.price_range}
                      </span>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed text-ink-muted">{hotel.description}</p>
                </div>

                <div className="mt-6 space-y-3 border-t border-border-hairline pt-5">
                  {hotel.discount_code && (
                    <div className="flex items-center justify-between rounded-2xl border border-fuchsia/20 bg-fuchsia-soft/60 px-4 py-2.5">
                      <span className="flex items-center gap-2 text-xs font-semibold text-ink">
                        <Tag className="h-3.5 w-3.5 text-fuchsia" />
                        Cupom:{' '}
                        <strong className="font-tech text-fuchsia">{hotel.discount_code}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => copyCoupon(hotel.id, hotel.discount_code!)}
                        className="inline-flex items-center gap-1 font-tech text-[11px] font-semibold uppercase text-ink hover:text-fuchsia"
                      >
                        {copiedId === hotel.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copiar
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {hotel.phone && (
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={buildWhatsAppUrl(hotel.phone)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-2 font-tech text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-600 hover:text-white"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={() => copyPhone(hotel.id, hotel.phone!)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-surface px-3 py-2 font-tech text-xs text-ink-muted transition-colors hover:border-ink hover:text-ink"
                          title="Copiar telefone"
                        >
                          {copiedPhoneId === hotel.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              Copiado!
                            </>
                          ) : (
                            <>
                              <Phone className="h-3.5 w-3.5" />
                              {hotel.phone}
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {hotel.booking_url && (
                      <a
                        href={hotel.booking_url}
                        target="_blank"
                        rel="noreferrer"
                        className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-orange"
                      >
                        Ver disponibilidade
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
