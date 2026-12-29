import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Music,
  Search,
  Sparkles,
  UserCheck,
  Utensils,
  X,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { BrandLogo } from '../components/BrandLogo';
import { lookupInvitation, submitRsvp } from '../services/rsvpService';
import { isSupabaseConfigured } from '../lib/supabase';
import type { InvitationLookupResult, SubmitRsvpGuestInput } from '../types/database';

interface GuestDraft {
  id: string;
  full_name: string;
  status: 'confirmed' | 'declined';
  dietary_restrictions: string;
  song_request: string;
}

export function RsvpPage() {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [results, setResults] = useState<InvitationLookupResult[] | null>(null);
  const [selected, setSelected] = useState<InvitationLookupResult | null>(null);
  const [drafts, setDrafts] = useState<GuestDraft[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedCount, setSubmittedCount] = useState<number | null>(null);

  function selectInvitation(inv: InvitationLookupResult) {
    setSelected(inv);
    setSubmittedCount(null);
    setDrafts(
      inv.guests.map((g) => ({
        id: g.id,
        full_name: g.full_name,
        status: g.status === 'declined' ? 'declined' : 'confirmed',
        dietary_restrictions: g.dietary_restrictions ?? '',
        song_request: g.song_request ?? '',
      })),
    );
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = query.trim();
    if (cleaned.length < 3) {
      setSearchError('Digite pelo menos 3 letras do seu nome ou o código do convite.');
      return;
    }

    setSearchError(null);
    setSelected(null);
    setSubmittedCount(null);
    setSearching(true);

    try {
      if (!isSupabaseConfigured) {
        throw new Error('Banco de dados ainda não conectado.');
      }
      const data = await lookupInvitation(cleaned);
      setResults(data);
      if (data.length === 1) {
        selectInvitation(data[0]);
      }
    } catch (err) {
      setSearchError(
        err instanceof Error
          ? err.message
          : 'Não foi possível buscar seu convite agora. Tente novamente.',
      );
      setResults(null);
    } finally {
      setSearching(false);
    }
  }

  function updateDraft(id: string, patch: Partial<GuestDraft>) {
    setDrafts((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  }

  async function handleSubmitRsvp(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;

    setSubmitting(true);
    setSearchError(null);

    try {
      const payload: SubmitRsvpGuestInput[] = drafts.map((d) => ({
        id: d.id,
        status: d.status,
        dietary_restrictions: d.dietary_restrictions.trim() || null,
        song_request: d.song_request.trim() || null,
      }));
      const res = await submitRsvp(selected.invitation_id, payload);
      setSubmittedCount(res.updated_count);
    } catch (err) {
      setSearchError(
        err instanceof Error ? err.message : 'Erro ao salvar sua confirmação. Tente novamente.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />

      {/* Header Editorial com Bolinhas 3D */}
      <section className="relative overflow-hidden bg-surface pb-16 pt-28 sm:pt-32">
        <div
          aria-hidden="true"
          className="orb-3d-orange pointer-events-none absolute right-[8%] top-24 hidden h-12 w-12 rounded-full sm:block"
        />
        <div
          aria-hidden="true"
          className="orb-3d-fuchsia pointer-events-none absolute left-[6%] bottom-10 hidden h-9 w-9 rounded-full md:block"
        />
        <div
          aria-hidden="true"
          className="orb-3d-pearl pointer-events-none absolute right-[18%] bottom-8 hidden h-8 w-8 rounded-full lg:block"
        />

        <div className="relative z-10 mx-auto max-w-4xl px-5 text-center sm:px-8">
          <div className="mb-5 flex justify-center">
            <BrandLogo variant="monogram" tone="ink" className="h-10 w-16" />
          </div>
          <span className="font-tech text-xs font-medium uppercase tracking-[0.22em] text-fuchsia">
            RSVP · 20 · 08 · 2027
          </span>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
            Confirme sua presença
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-ink-muted">
            Digite seu nome completo ou o código do seu convite para confirmar quem da sua família
            vai celebrar esse dia conosco.
          </p>

          {/* Barra de Busca */}
          <form onSubmit={handleSearch} className="mx-auto mt-8 max-w-xl">
            <div className="flex flex-col gap-3 rounded-3xl border border-border-hairline bg-white p-2 shadow-[0_20px_50px_-24px_rgba(13,13,15,0.16)] sm:flex-row sm:items-center sm:rounded-full">
              <div className="flex flex-1 items-center gap-3 px-4 py-2">
                <Search className="h-5 w-5 shrink-0 text-ink-subtle" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ex: Família Silva ou código SILVA27"
                  className="w-full bg-transparent text-sm font-medium text-ink placeholder:text-ink-subtle focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={searching}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-orange px-7 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_12px_24px_-8px_rgba(255,85,0,0.55)] transition-all hover:bg-orange-hover disabled:opacity-60"
              >
                {searching ? 'Buscando...' : 'Buscar Convite'}
              </button>
            </div>
          </form>

          {searchError && (
            <p className="mt-4 text-sm font-medium text-red-600">{searchError}</p>
          )}
        </div>
      </section>

      {/* Área de Resultados e Formulário por Membro */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <AnimatePresence mode="wait">
          {/* Nenhum convite encontrado */}
          {results && results.length === 0 && !selected && (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-3xl border border-border-hairline bg-surface p-8 text-center"
            >
              <p className="text-lg font-bold text-ink">Não encontramos nenhum convite com esse termo.</p>
              <p className="mt-2 text-sm text-ink-muted">
                Tente digitar apenas o primeiro nome, o sobrenome ou o código enviado no WhatsApp.
              </p>
            </motion.div>
          )}

          {/* Múltiplos convites encontrados: escolher o seu */}
          {results && results.length > 1 && !selected && (
            <motion.div
              key="list"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <p className="font-tech text-xs font-medium uppercase tracking-[0.18em] text-ink-subtle">
                Selecione o seu convite ({results.length} encontrados)
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                {results.map((inv) => (
                  <button
                    key={inv.invitation_id}
                    type="button"
                    onClick={() => selectInvitation(inv)}
                    className="flex flex-col items-start gap-2 rounded-3xl border border-border-hairline bg-white p-6 text-left transition-all hover:-translate-y-0.5 hover:border-fuchsia/50 hover:shadow-md"
                  >
                    <span className="rounded-full bg-surface px-3 py-1 font-tech text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                      {inv.code}
                    </span>
                    <h2 className="text-xl font-bold text-ink">{inv.label}</h2>
                    <p className="text-xs text-ink-muted">
                      {inv.guests.map((g) => g.full_name).join(', ')}
                    </p>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Confirmação concluída */}
          {submittedCount !== null && selected && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-[2rem] border border-emerald-200 bg-emerald-50/70 p-8 text-center sm:p-12"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-ink">
                Presença registrada com sucesso!
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
                Atualizamos a resposta de{' '}
                <strong className="text-ink">
                  {submittedCount} {submittedCount === 1 ? 'convidado' : 'convidados'}
                </strong>{' '}
                do convite <strong className="text-ink">{selected.label}</strong>. Mal podemos
                esperar para celebrar com vocês em 20/08/2027!
              </p>
              <button
                type="button"
                onClick={() => setSubmittedCount(null)}
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:bg-ink hover:text-white"
              >
                Alterar resposta
              </button>
            </motion.div>
          )}

          {/* Formulário de confirmação por membro do convite */}
          {selected && submittedCount === null && (
            <motion.form
              key="form"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleSubmitRsvp}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-hairline pb-5">
                <div>
                  <span className="font-tech text-[11px] font-medium uppercase tracking-[0.18em] text-fuchsia">
                    Convite {selected.code}
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                    {selected.label}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2 font-tech text-xs text-ink-muted">
                  <UserCheck className="h-4 w-4 text-orange" />
                  {drafts.length} {drafts.length === 1 ? 'pessoa' : 'pessoas'}
                </span>
              </div>

              <div className="space-y-4">
                {drafts.map((guest) => {
                  const isConfirmed = guest.status === 'confirmed';
                  return (
                    <div
                      key={guest.id}
                      className={`rounded-3xl border p-6 transition-all ${
                        isConfirmed
                          ? 'border-border-hairline bg-white shadow-sm'
                          : 'border-border-hairline bg-surface/70'
                      }`}
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <h3 className="text-lg font-bold text-ink">{guest.full_name}</h3>

                        {/* Toggles Confirmar / Não poderei ir */}
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => updateDraft(guest.id, { status: 'confirmed' })}
                            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all sm:flex-none ${
                              isConfirmed
                                ? 'bg-fuchsia text-white shadow-[0_8px_20px_-6px_rgba(230,0,103,0.55)]'
                                : 'border border-border-hairline bg-white text-ink-muted hover:text-ink'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                            Vou sim!
                          </button>

                          <button
                            type="button"
                            onClick={() => updateDraft(guest.id, { status: 'declined' })}
                            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all sm:flex-none ${
                              !isConfirmed
                                ? 'bg-ink text-white'
                                : 'border border-border-hairline bg-white text-ink-muted hover:text-ink'
                            }`}
                          >
                            <X className="h-3.5 w-3.5" />
                            Não poderei ir
                          </button>
                        </div>
                      </div>

                      {isConfirmed && (
                        <div className="mt-5 grid gap-4 border-t border-border-hairline pt-5 sm:grid-cols-2">
                          <label className="block space-y-1.5">
                            <span className="flex items-center gap-1.5 font-tech text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                              <Utensils className="h-3.5 w-3.5 text-orange" />
                              Restrição alimentar / alergia
                            </span>
                            <input
                              type="text"
                              value={guest.dietary_restrictions}
                              onChange={(e) =>
                                updateDraft(guest.id, { dietary_restrictions: e.target.value })
                              }
                              placeholder="Opcional (ex: vegetariano, sem glúten)"
                              className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-fuchsia focus:bg-white focus:outline-none"
                            />
                          </label>

                          <label className="block space-y-1.5">
                            <span className="flex items-center gap-1.5 font-tech text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                              <Music className="h-3.5 w-3.5 text-fuchsia" />
                              Música que não pode faltar
                            </span>
                            <input
                              type="text"
                              value={guest.song_request}
                              onChange={(e) =>
                                updateDraft(guest.id, { song_request: e.target.value })
                              }
                              placeholder="Opcional (ex: nome da música / artista)"
                              className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-fuchsia focus:bg-white focus:outline-none"
                            />
                          </label>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col items-center justify-between gap-4 pt-2 sm:flex-row">
                <p className="flex items-center gap-2 text-xs text-ink-subtle">
                  <Sparkles className="h-4 w-4 text-orange" />
                  Você pode atualizar sua resposta a qualquer momento usando o mesmo código.
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-orange px-8 py-4 text-sm font-bold text-white shadow-[0_14px_30px_-8px_rgba(255,85,0,0.6)] transition-all hover:-translate-y-0.5 hover:bg-orange-hover disabled:opacity-60 sm:w-auto"
                >
                  {submitting ? 'Salvando...' : 'Salvar Confirmação'}
                </button>
              </div>
            </motion.form>
          )}

          {/* Estado inicial informativo antes da busca */}
          {!results && !selected && (
            <motion.div
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid gap-4 sm:grid-cols-3"
            >
              {[
                {
                  step: '01',
                  title: 'Encontre seu convite',
                  text: 'Busque pelo seu nome ou pelo código exclusivo da família.',
                },
                {
                  step: '02',
                  title: 'Marque quem vai',
                  text: 'Confirme ou recuse individualmente cada pessoa do seu convite.',
                },
                {
                  step: '03',
                  title: 'Personalize a festa',
                  text: 'Avise sobre restrições alimentares e sugira uma música para a pista.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-3xl border border-border-hairline bg-surface/70 p-6"
                >
                  <span className="font-tech text-xs font-semibold text-fuchsia">{item.step}</span>
                  <h3 className="mt-3 text-base font-bold text-ink">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{item.text}</p>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}
