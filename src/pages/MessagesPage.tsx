import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Heart, Send } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { BrandLogo } from '../components/BrandLogo';
import { isSupabaseConfigured } from '../lib/supabase';
import { listApprovedMessages, sendGuestMessage } from '../services/messagesService';
import type { GuestMessage } from '../types/database';

export function MessagesPage() {
  const [messages, setMessages] = useState<GuestMessage[]>([]);
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    listApprovedMessages()
      .then(setMessages)
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (authorName.trim().length < 2 || message.trim().length < 3) {
      setError('Preencha seu nome e escreva uma mensagem carinhosa.');
      return;
    }

    setError(null);
    setSending(true);
    try {
      await sendGuestMessage({ authorName, authorEmail, message });
      setSent(true);
      setAuthorName('');
      setAuthorEmail('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar recado. Tente novamente.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />

      <section className="relative overflow-hidden bg-surface pb-14 pt-28 sm:pt-32">
        <div
          aria-hidden="true"
          className="orb-3d-fuchsia pointer-events-none absolute right-[8%] top-24 hidden h-12 w-12 rounded-full sm:block"
        />
        <div
          aria-hidden="true"
          className="orb-3d-orange pointer-events-none absolute left-[7%] bottom-10 hidden h-9 w-9 rounded-full md:block"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl space-y-4">
            <BrandLogo variant="monogram" tone="ink" className="h-9 w-16" />
            <span className="block font-tech text-xs font-medium uppercase tracking-[0.2em] text-fuchsia">
              Mural de Carinho
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
              Deixe sua mensagem para nós
            </h1>
            <p className="text-base leading-relaxed text-ink-muted">
              Cada palavra especial ficará guardada com muito amor. Após aprovação dos noivos, seu
              recado também aparece no mural abaixo.
            </p>
          </div>
        </div>
      </section>

      <main className="mx-auto grid w-full max-w-7xl flex-1 gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-12 lg:px-12">
        {/* Formulário */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-[2rem] border border-border-hairline bg-white p-7 shadow-sm sm:p-8">
            <h2 className="text-xl font-extrabold tracking-tight text-ink">Escrever recado</h2>

            {sent ? (
              <div className="mt-6 space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <p className="font-bold text-ink">Recado enviado com carinho!</p>
                <p className="text-xs leading-relaxed text-ink-muted">
                  Assim que Thaisa &amp; Vinicius aprovarem, sua mensagem aparecerá no mural.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="rounded-full border border-ink px-4 py-2 text-xs font-semibold text-ink hover:bg-ink hover:text-white"
                >
                  Enviar outro recado
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <label className="block space-y-1.5">
                  <span className="font-tech text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                    Seu nome *
                  </span>
                  <input
                    type="text"
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Como devemos assinar seu recado?"
                    className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-3 text-sm text-ink focus:border-fuchsia focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="font-tech text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                    E-mail (opcional)
                  </span>
                  <input
                    type="email"
                    value={authorEmail}
                    onChange={(e) => setAuthorEmail(e.target.value)}
                    placeholder="voce@email.com"
                    className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-3 text-sm text-ink focus:border-fuchsia focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="font-tech text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                    Mensagem *
                  </span>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Escreva seus votos para o casal..."
                    className="w-full resize-none rounded-2xl border border-border-hairline bg-surface/60 px-4 py-3 text-sm text-ink focus:border-fuchsia focus:bg-white focus:outline-none"
                  />
                </label>

                {error && <p className="text-sm font-medium text-red-600">{error}</p>}

                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-fuchsia px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_28px_-8px_rgba(230,0,103,0.5)] transition-all hover:bg-fuchsia-hover disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {sending ? 'Enviando...' : 'Enviar Recado'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Mural de Recados Aprovados */}
        <div className="space-y-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-border-hairline pb-4">
            <span className="font-tech text-xs font-medium uppercase tracking-[0.18em] text-ink-subtle">
              Recados publicados
            </span>
            <span className="font-tech text-xs font-semibold text-fuchsia">
              {messages.length} {messages.length === 1 ? 'mensagem' : 'mensagens'}
            </span>
          </div>

          {messages.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border-hairline bg-surface/60 p-10 text-center">
              <Heart className="mx-auto h-8 w-8 text-fuchsia/50" />
              <p className="mt-3 text-base font-bold text-ink">
                Seja o primeiro a deixar um recado!
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                As mensagens aprovadas pelos noivos aparecerão aqui no mural.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {messages.map((item, idx) => (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex flex-col justify-between rounded-3xl border border-border-hairline bg-surface/70 p-6"
                >
                  <p className="text-sm leading-relaxed text-ink">&ldquo;{item.message}&rdquo;</p>
                  <div className="mt-5 flex items-center justify-between border-t border-border-hairline pt-3">
                    <span className="text-xs font-bold text-ink">{item.author_name}</span>
                    <span className="font-tech text-[10px] text-ink-subtle">
                      {new Date(item.created_at).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
