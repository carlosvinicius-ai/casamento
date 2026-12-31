import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Gift,
  Heart,
  Hotel,
  MapPin,
  MessageSquareHeart,
  Sparkles,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Tilt3D } from '../components/Tilt3D';
import { BrandLogo } from '../components/BrandLogo';
import { useWeddingSettings } from '../hooks/useWeddingSettings';
import { formatCurrencyBRL } from '../lib/pix';
import { isSupabaseConfigured } from '../lib/supabase';
import { listPublicGifts } from '../services/giftsService';
import { listApprovedMessages } from '../services/messagesService';
import type { GuestMessage, PublicGift } from '../types/database';

interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

const OFFICIAL_WEDDING_DATE = '2027-08-20T18:00:00-03:00';

function getCountdown(targetIso: string): CountdownParts {
  const diff = Math.max(new Date(targetIso).getTime() - Date.now(), 0);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

const HERO_ORBS = [
  {
    className: 'orb-3d-orange left-[5%] top-[14%] h-14 w-14 lg:h-16 lg:w-16',
    y: [0, -16, 0],
    duration: 6.2,
    delay: 0,
  },
  {
    className: 'orb-3d-fuchsia right-[6%] top-[16%] h-16 w-16 lg:h-20 lg:w-20',
    y: [0, 14, 0],
    duration: 7.4,
    delay: 0.4,
  },
  {
    className: 'orb-3d-pearl left-[14%] top-[34%] h-8 w-8 lg:h-10 lg:w-10',
    y: [0, 12, 0],
    duration: 5.8,
    delay: 0.9,
  },
  {
    className: 'orb-3d-fuchsia left-[8%] bottom-[24%] h-11 w-11 lg:h-14 lg:w-14',
    y: [0, -14, 0],
    duration: 6.8,
    delay: 0.6,
  },
  {
    className: 'orb-3d-orange right-[13%] top-[38%] h-9 w-9 lg:h-11 lg:w-11',
    y: [0, -12, 0],
    duration: 5.5,
    delay: 1.1,
  },
  {
    className: 'orb-3d-pearl right-[8%] bottom-[26%] h-12 w-12 lg:h-16 lg:w-16',
    y: [0, 15, 0],
    duration: 7.1,
    delay: 0.2,
  },
  {
    className: 'orb-3d-fuchsia left-[27%] top-[13%] hidden h-6 w-6 md:block',
    y: [0, 10, 0],
    duration: 5.2,
    delay: 1.4,
  },
  {
    className: 'orb-3d-orange right-[26%] top-[12%] hidden h-7 w-7 md:block',
    y: [0, -10, 0],
    duration: 6.0,
    delay: 0.7,
  },
  {
    className: 'orb-3d-orange left-[23%] bottom-[18%] hidden h-7 w-7 lg:block',
    y: [0, -11, 0],
    duration: 6.4,
    delay: 1.2,
  },
  {
    className: 'orb-3d-fuchsia right-[24%] bottom-[19%] hidden h-6 w-6 lg:block',
    y: [0, 11, 0],
    duration: 5.9,
    delay: 0.5,
  },
];

const PREVIEW_GIFTS = [
  {
    title: 'Jantar Romântico na Lua de Mel',
    description: 'Uma noite especial à luz de velas para celebrarmos o início da viagem.',
    category: 'Experiências',
    price: 'R$ 250,00',
    badge: 'Presente Único',
    image:
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Cota Lua de Mel',
    description: 'Contribua com uma cota para os passeios e momentos da nossa lua de mel.',
    category: 'Viagem',
    price: 'R$ 150,00',
    badge: 'Cotas',
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Máquina de Café Espresso',
    description: 'Para deixar as manhãs na nossa casa nova ainda mais especiais.',
    category: 'Casa Nova',
    price: 'R$ 480,00',
    badge: 'Presente Único',
    image:
      'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=900&q=80',
  },
];

const COUPLE_AND_GROOMSMEN_PALETTE = [
  {
    name: 'Branco',
    role: 'Exclusivo da Noiva',
    hex: '#FFFFFF',
    ring: 'border-zinc-300',
    reserved: true,
  },
  {
    name: 'Areia',
    role: 'Exclusivo do Noivo',
    hex: '#DFD3C3',
    ring: 'border-stone-300',
    reserved: true,
  },
  {
    name: 'Fúcsia',
    role: 'Madrinhas',
    hex: '#E60067',
    ring: 'border-fuchsia/30',
    reserved: false,
  },
  {
    name: 'Cinza Claro',
    role: 'Padrinhos',
    hex: '#D4D4DC',
    ring: 'border-zinc-300',
    reserved: false,
  },
];

export function HomePage() {
  const { settings } = useWeddingSettings();
  const [liveGifts, setLiveGifts] = useState<PublicGift[]>([]);
  const [approvedMessages, setApprovedMessages] = useState<GuestMessage[]>([]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    listPublicGifts()
      .then((data) => setLiveGifts(data.slice(0, 3)))
      .catch(() => {});
    listApprovedMessages()
      .then((data) => setApprovedMessages(data.slice(0, 6)))
      .catch(() => {});
  }, []);

  const displayedGifts = useMemo(() => {
    if (liveGifts.length === 0) return PREVIEW_GIFTS;
    return liveGifts.map((g) => ({
      title: g.title,
      description: g.description || 'Escolha este presente e gere o QR Code Pix instantâneo.',
      category: g.category,
      price: g.price_cents ? formatCurrencyBRL(g.price_cents) : 'Valor Livre',
      badge:
        !g.is_available
          ? 'Presenteado'
          : g.gift_type === 'quota'
            ? `${g.remaining_quotas} cotas`
            : g.gift_type === 'custom_amount'
              ? 'Valor Livre'
              : 'Disponível',
      image:
        g.image_url ||
        'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=80',
    }));
  }, [liveGifts]);

  // Garante 20/08/2027 caso o seed antigo de 2026 ainda esteja no banco
  const effectiveEventDate = useMemo(() => {
    const parsed = new Date(settings.event_date);
    if (Number.isNaN(parsed.getTime()) || parsed.getFullYear() < 2027) {
      return OFFICIAL_WEDDING_DATE;
    }
    return settings.event_date;
  }, [settings.event_date]);

  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    getCountdown(effectiveEventDate),
  );

  useEffect(() => {
    setCountdown(getCountdown(effectiveEventDate));
    const timer = window.setInterval(() => {
      setCountdown(getCountdown(effectiveEventDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [effectiveEventDate]);

  const formattedDate = useMemo(() => {
    const d = new Date(effectiveEventDate);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day} · ${month} · ${year}`;
  }, [effectiveEventDate]);

  const baseUrl = import.meta.env.BASE_URL;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar />

      {/* =====================================================================
          HERO VOGUE 3D — Bolinhas 3D, Tipografia Legível, Brasão & Personagens 3D
         ===================================================================== */}
      <section className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#EAEBED] pt-20">
        {/* Luz ambiente de estúdio */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,#ffffff_0%,#eaebed_55%,#e1e2e7_100%)]"
        />

        {/* Constelação de bolinhas 3D vivas no fundo */}
        {HERO_ORBS.map((orb, i) => (
          <motion.div
            key={i}
            aria-hidden="true"
            animate={{ y: orb.y }}
            transition={{
              duration: orb.duration,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: orb.delay,
            }}
            className={`pointer-events-none absolute rounded-full ${orb.className}`}
          />
        ))}

        {/* Micro-metadado superior */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 pt-4 sm:px-8 lg:px-12">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-fuchsia" />
            <span className="font-tech text-xs font-medium uppercase tracking-[0.2em] text-ink-muted">
              Edição 2027 — Casamento
            </span>
          </div>
          <span className="font-tech text-xs font-medium uppercase tracking-[0.2em] text-ink-muted">
            {formattedDate}
          </span>
        </div>

        {/* Palco Central: Tipografia Editorial Legível + Personagens 3D */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center px-5 py-6 sm:px-8 lg:px-12">
          <div className="relative flex w-full flex-col items-center justify-center lg:min-h-[540px]">
            {/* Nomes Monumentais — Playfair Display Bold (alta legibilidade) */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none flex w-full flex-col items-center justify-between gap-1 text-center select-none lg:absolute lg:inset-x-0 lg:top-1/2 lg:-translate-y-1/2 lg:flex-row lg:gap-0"
            >
              <h1 className="font-editorial text-[clamp(3.4rem,9.2vw,7.4rem)] font-bold leading-none tracking-[-0.02em] text-ink">
                THAISA
              </h1>
              <span className="font-editorial text-2xl font-semibold text-fuchsia lg:hidden">
                &amp;
              </span>
              <span className="font-editorial text-[clamp(3.4rem,9.2vw,7.4rem)] font-bold leading-none tracking-[-0.02em] text-ink">
                VINICIUS
              </span>
            </motion.div>

            {/* Personagens 3D Centrais com Tilt 3D + Studio Floor Glow */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-20 mt-4 w-[280px] sm:w-[330px] lg:mt-0 lg:w-[365px]"
            >
              <div
                aria-hidden="true"
                className="studio-floor-glow pointer-events-none absolute -bottom-5 left-1/2 h-24 w-[94%] -translate-x-1/2 rounded-full"
              />

              <Tilt3D maxTilt={8}>
                <div className="relative overflow-hidden rounded-[2rem] bg-[#E7E8EB]">
                  <img
                    src={`${baseUrl}images/couple-3d.jpg`}
                    alt="Personagens 3D estilo Funko Pop de Thaisa e Vinicius"
                    className="aspect-[3/4] w-full object-cover [mask-image:radial-gradient(ellipse_92%_92%_at_50%_50%,black_72%,transparent_100%)]"
                  />
                </div>
              </Tilt3D>
            </motion.div>
          </div>
        </div>

        {/* Barra inferior do Hero */}
        <div className="relative z-20 mx-auto w-full max-w-7xl border-t border-black/8 px-5 py-6 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <p className="max-w-md text-sm font-medium leading-relaxed text-ink-muted">
              Um dia vivo, colorido e inesquecível. Confirme sua presença, confira o dress code e
              celebre conosco em{' '}
              <span className="font-semibold text-ink">{settings.venue_city}</span>.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-3.5 font-tech tabular-nums">
                {[
                  { label: 'DIAS', value: countdown.days },
                  { label: 'HRS', value: countdown.hours },
                  { label: 'MIN', value: countdown.minutes },
                  { label: 'SEG', value: countdown.seconds },
                ].map((unit) => (
                  <div key={unit.label} className="flex flex-col items-center">
                    <span className="text-lg font-semibold text-ink sm:text-xl">{unit.value}</span>
                    <span className="text-[10px] tracking-[0.16em] text-ink-subtle">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>

              <Link
                to="/rsvp"
                className="group inline-flex items-center gap-2.5 rounded-full bg-orange px-6 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-8px_rgba(255,85,0,0.6)] transition-all hover:-translate-y-0.5 hover:bg-orange-hover"
              >
                Confirmar Presença
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          01 / MANIFESTO & NOSSA HISTÓRIA (Legibilidade Máxima)
         ===================================================================== */}
      <section className="relative overflow-hidden py-24 lg:py-32">
        {/* Bolinhas 3D decorativas sutis */}
        <div
          aria-hidden="true"
          className="orb-3d-fuchsia pointer-events-none absolute -right-4 top-20 hidden h-12 w-12 rounded-full opacity-85 lg:block"
        />
        <div
          aria-hidden="true"
          className="orb-3d-orange pointer-events-none absolute left-6 bottom-16 hidden h-8 w-8 rounded-full opacity-80 lg:block"
        />

        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mb-12 flex items-center justify-between border-b border-border-hairline pb-4">
            <span className="font-tech text-xs font-medium uppercase tracking-[0.2em] text-ink-subtle">
              01 / Nossa História
            </span>
            <BrandLogo variant="monogram" tone="editorial" className="hidden h-7 w-12 sm:block" />
            <span className="font-tech text-xs font-medium uppercase tracking-[0.2em] text-fuchsia">
              Thaisa &amp; Vinicius
            </span>
          </div>

          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6 }}
              className="space-y-8 lg:col-span-7"
            >
              {/* Citação em Plus Jakarta Sans limpa e muito legível */}
              <blockquote className="border-l-4 border-fuchsia pl-6 text-2xl font-semibold leading-snug tracking-tight text-ink sm:text-3xl">
                &ldquo;{settings.welcome_quote}&rdquo;
              </blockquote>

              <div className="space-y-4">
                <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                  {settings.story_title}
                </h2>
                <p className="max-w-xl text-base leading-relaxed text-ink-muted">
                  {settings.story_text}
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <Tilt3D maxTilt={6}>
                <div className="overflow-hidden rounded-[2rem] border border-border-hairline bg-surface p-3 shadow-[0_24px_60px_-24px_rgba(13,13,15,0.16)]">
                  <img
                    src={`${baseUrl}images/text_image.jpg`}
                    alt="Thaisa e Vinicius nas escadarias do Museu do Ipiranga"
                    className="aspect-[2/3] w-full rounded-[1.5rem] object-cover object-bottom"
                  />
                </div>
              </Tilt3D>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          02 / O GRANDE DIA: DATA, LOCAL & DRESS CODE
         ===================================================================== */}
      <section className="relative overflow-hidden bg-surface py-24 lg:py-32">
        <div
          aria-hidden="true"
          className="orb-3d-orange pointer-events-none absolute right-10 top-14 hidden h-10 w-10 rounded-full opacity-85 lg:block"
        />
        <div
          aria-hidden="true"
          className="orb-3d-pearl pointer-events-none absolute left-10 bottom-14 hidden h-12 w-12 rounded-full lg:block"
        />

        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mb-12 flex items-center justify-between border-b border-border-hairline pb-4">
            <span className="font-tech text-xs font-medium uppercase tracking-[0.2em] text-ink-subtle">
              02 / O Evento &amp; Dress Code
            </span>
            <span className="font-tech text-xs font-medium uppercase tracking-[0.2em] text-orange">
              {settings.ceremony_time}H
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Card Local & Data */}
            <div className="flex flex-col justify-between rounded-[2rem] border border-border-hairline bg-white p-8 sm:p-10 lg:col-span-6">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-orange-soft px-3.5 py-1.5 font-tech text-[11px] font-medium uppercase tracking-[0.16em] text-orange">
                  <Calendar className="h-3.5 w-3.5" />
                  Cerimônia &amp; Recepção
                </div>

                <div>
                  <p className="font-editorial text-4xl font-bold tracking-tight text-ink sm:text-5xl">
                    {formattedDate}
                  </p>
                  <p className="mt-2 font-tech text-sm font-medium uppercase tracking-[0.16em] text-ink-muted">
                    Sexta-feira · A partir das {settings.ceremony_time}
                  </p>
                </div>

                <div className="flex items-start gap-3 border-t border-border-hairline pt-6">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-fuchsia" />
                  <div>
                    <h3 className="text-lg font-bold text-ink">{settings.venue_name}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                      {settings.venue_address} · {settings.venue_city}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                {settings.maps_url ? (
                  <a
                    href={settings.maps_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-fuchsia"
                  >
                    Abrir no Google Maps
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full border border-border-hairline bg-surface px-4 py-2 font-tech text-[11px] text-ink-subtle">
                    Link do Google Maps configurável no /admin
                  </span>
                )}

                {settings.waze_url && (
                  <a
                    href={settings.waze_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-ink px-5 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
                  >
                    Abrir no Waze
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Card Dress Code — Esporte Fino + Regra Clara de Branco & Areia */}
            <div className="flex flex-col justify-between rounded-[2rem] border border-border-hairline bg-white p-8 sm:p-10 lg:col-span-6">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full bg-fuchsia-soft px-3.5 py-1.5 font-tech text-[11px] font-medium uppercase tracking-[0.16em] text-fuchsia">
                  <Sparkles className="h-3.5 w-3.5" />
                  Dress Code dos Convidados
                </div>

                <h3 className="text-3xl font-extrabold tracking-tight text-ink">Esporte Fino</h3>

                <p className="text-sm leading-relaxed text-ink-muted">
                  Queremos vocês elegantes e confortáveis para aproveitar a festa! Você pode usar a
                  cor que preferir, respeitando apenas a reserva de cor dos noivos abaixo.
                </p>

                {/* Aviso explícito: Não usar Branco nem Areia */}
                <div className="flex items-start gap-3 rounded-2xl border border-fuchsia/25 bg-fuchsia-soft/70 p-4">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-fuchsia" />
                  <p className="text-sm leading-snug text-ink">
                    <strong className="font-bold">Atenção às cores:</strong> por favor,{' '}
                    <strong className="font-bold text-fuchsia">
                      não utilize branco nem areia/bege
                    </strong>
                    , pois são as cores exclusivas da noiva e do noivo.
                  </p>
                </div>
              </div>

              {/* Paleta Oficial dos Noivos & Padrinhos */}
              <div className="mt-8 border-t border-border-hairline pt-6">
                <p className="mb-3 font-tech text-[11px] font-medium uppercase tracking-[0.16em] text-ink-subtle">
                  Paleta dos Noivos &amp; Padrinhos
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {COUPLE_AND_GROOMSMEN_PALETTE.map((swatch) => (
                    <div
                      key={swatch.name}
                      className="flex items-center gap-3 rounded-2xl border border-border-hairline bg-surface/70 p-2.5"
                    >
                      <span
                        className={`h-8 w-8 shrink-0 rounded-full border shadow-sm ${swatch.ring}`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-ink">{swatch.name}</p>
                        <p
                          className={`truncate font-tech text-[10px] ${
                            swatch.reserved ? 'font-medium text-fuchsia' : 'text-ink-subtle'
                          }`}
                        >
                          {swatch.role}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          03 / PRÉVIA DA LISTA DE PRESENTES (COM IMAGENS CLARAS & FONTE LEGÍVEL)
         ===================================================================== */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        <div className="mb-12 flex flex-col justify-between gap-6 border-b border-border-hairline pb-6 md:flex-row md:items-end">
          <div className="space-y-3">
            <span className="font-tech text-xs font-medium uppercase tracking-[0.2em] text-ink-subtle">
              03 / Lista de Presentes · Pix 0% Taxa
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
              Ajude a colorir nossa nova fase
            </h2>
          </div>

          <Link
            to="/presentes"
            className="group inline-flex items-center gap-2 self-start rounded-full bg-fuchsia px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-[0_12px_28px_-8px_rgba(230,0,103,0.5)] transition-all hover:-translate-y-0.5 hover:bg-fuchsia-hover md:self-auto"
          >
            Ver Lista Completa
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="grid gap-7 md:grid-cols-3">
          {displayedGifts.map((gift, index) => (
            <motion.div
              key={gift.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-border-hairline bg-white shadow-sm transition-all hover:-translate-y-1.5 hover:border-fuchsia/40 hover:shadow-[0_24px_48px_-24px_rgba(230,0,103,0.22)]"
            >
              {/* Imagem clara do item */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface">
                <img
                  src={gift.image}
                  alt={gift.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
                  <span className="rounded-full bg-white/95 px-3 py-1 font-tech text-[10px] font-medium uppercase tracking-[0.14em] text-ink shadow-sm backdrop-blur-sm">
                    {gift.category}
                  </span>
                </div>
                <span className="absolute right-3.5 top-3.5 rounded-full bg-fuchsia px-3 py-1 font-tech text-[10px] font-medium uppercase tracking-[0.12em] text-white shadow-sm">
                  {gift.badge}
                </span>
              </div>

              {/* Conteúdo super legível */}
              <div className="flex flex-1 flex-col justify-between p-6">
                <div className="space-y-2">
                  <h3 className="text-xl font-bold leading-snug tracking-tight text-ink">
                    {gift.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-muted">{gift.description}</p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-border-hairline pt-4">
                  <span className="font-tech text-lg font-semibold text-ink">{gift.price}</span>
                  <Link
                    to="/presentes"
                    className="inline-flex items-center gap-1.5 rounded-full bg-orange-soft px-4 py-2 text-xs font-bold text-orange transition-colors group-hover:bg-orange group-hover:text-white"
                  >
                    <Gift className="h-3.5 w-3.5" />
                    Presentear
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          04 / BALÕES DE RECADOS ESTILO INSTAGRAM + ATALHOS FINAIS
         ===================================================================== */}
      {approvedMessages.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:px-12">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-border-hairline pb-5">
            <div className="space-y-2">
              <span className="font-tech text-xs font-medium uppercase tracking-[0.2em] text-fuchsia">
                Carinho dos Convidados
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Mensagens que aquecem o coração
              </h2>
            </div>
            <Link
              to="/recados"
              className="font-tech text-xs font-semibold uppercase tracking-[0.16em] text-orange hover:text-fuchsia"
            >
              Ver todos os recados →
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {approvedMessages.map((msg, idx) => {
              const initials = msg.author_name
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase() ?? '')
                .join('');
              const isAccent = idx % 2 === 1;

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className="flex items-end gap-3"
                >
                  {/* Avatar estilo Instagram */}
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full p-[2px] gradient-studio shadow-sm">
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-white font-tech text-[11px] font-bold text-ink">
                      {initials || '♥'}
                    </div>
                  </div>

                  {/* Balão de mensagem DM / Notes */}
                  <div
                    className={`relative flex-1 rounded-[1.5rem] rounded-bl-sm px-5 py-4 shadow-sm ${
                      isAccent
                        ? 'bg-gradient-to-br from-fuchsia to-orange text-white'
                        : 'border border-border-hairline bg-surface text-ink'
                    }`}
                  >
                    <p
                      className={`text-sm leading-relaxed ${
                        isAccent ? 'font-medium text-white' : 'text-ink'
                      }`}
                    >
                      {msg.message}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-bold ${
                          isAccent ? 'text-white/90' : 'text-ink-muted'
                        }`}
                      >
                        {msg.author_name}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isAccent
                            ? 'bg-white/20 text-white'
                            : 'bg-white text-fuchsia shadow-xs'
                        }`}
                      >
                        <Heart className="h-2.5 w-2.5 fill-current" />
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8 lg:px-12 lg:pb-32">
        <div className="grid gap-6 md:grid-cols-2">
          <Link
            to="/hospedagem"
            className="group flex flex-col justify-between rounded-[2rem] border border-border-hairline bg-surface p-8 transition-all hover:-translate-y-1 hover:border-orange/40 hover:bg-white sm:p-10"
          >
            <div className="flex items-center justify-between">
              <span className="font-tech text-xs font-medium uppercase tracking-[0.2em] text-ink-subtle">
                04 / Hospedagem
              </span>
              <Hotel className="h-5 w-5 text-orange" />
            </div>
            <div className="mt-10 space-y-2">
              <h3 className="text-3xl font-extrabold tracking-tight text-ink">
                Onde ficar perto da festa
              </h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                Seleção de hotéis e pousadas recomendados com distância e links diretos de reserva.
              </p>
            </div>
            <span className="mt-8 inline-flex items-center gap-2 font-tech text-xs font-semibold uppercase tracking-[0.16em] text-orange">
              Explorar hospedagens
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>

          <Link
            to="/recados"
            className="group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-border-hairline bg-ink p-8 text-white transition-all hover:-translate-y-1 sm:p-10"
          >
            {/* Marca d'água vetorial clara do monograma no card escuro */}
            <BrandLogo
              variant="monogram"
              tone="light"
              className="pointer-events-none absolute -bottom-4 -right-4 h-36 w-56 opacity-15 transition-opacity duration-300 group-hover:opacity-25"
            />
            <div className="relative z-10 flex items-center justify-between">
              <span className="font-tech text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
                05 / Mural de Carinho
              </span>
              <MessageSquareHeart className="h-5 w-5 text-fuchsia" />
            </div>
            <div className="relative z-10 mt-10 space-y-2">
              <h3 className="text-3xl font-extrabold tracking-tight text-white">
                Deixe sua mensagem para nós
              </h3>
              <p className="text-sm leading-relaxed text-zinc-300">
                Escreva um recado especial para guardar para sempre no mural do nosso casamento.
              </p>
            </div>
            <span className="relative z-10 mt-8 inline-flex items-center gap-2 font-tech text-xs font-semibold uppercase tracking-[0.16em] text-fuchsia">
              Escrever recado
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
