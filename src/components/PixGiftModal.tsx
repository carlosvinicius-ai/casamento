import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { Check, CheckCircle2, Copy, QrCode, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { formatCurrencyBRL, generateGiftTxid, generatePixPayload } from '../lib/pix';
import { claimGift } from '../services/giftsService';
import { sendGuestMessage } from '../services/messagesService';
import type { PublicGift, WeddingSettings } from '../types/database';

interface PixGiftModalProps {
  gift: PublicGift;
  settings: WeddingSettings;
  isDemo?: boolean;
  onClose: () => void;
  onClaimed: () => void;
}

export function PixGiftModal({
  gift,
  settings,
  isDemo = false,
  onClose,
  onClaimed,
}: PixGiftModalProps) {
  const [quotasCount, setQuotasCount] = useState(1);
  const [customAmountReais, setCustomAmountReais] = useState('150');
  const [step, setStep] = useState<'qr' | 'confirm' | 'done'>('qr');
  const [copied, setCopied] = useState(false);

  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const txid = useMemo(() => generateGiftTxid('TV'), []);

  const maxQuotas =
    gift.gift_type === 'quota' ? Math.max(gift.remaining_quotas ?? 1, 1) : 1;

  const amountCents = useMemo(() => {
    if (gift.gift_type === 'custom_amount') {
      const parsed = Number(customAmountReais.replace(',', '.'));
      if (!Number.isFinite(parsed) || parsed < 1) return 0;
      return Math.round(parsed * 100);
    }
    return (gift.price_cents ?? 0) * quotasCount;
  }, [gift, quotasCount, customAmountReais]);

  const effectivePixKey =
    settings.pix_key && !settings.pix_key.startsWith('SUBSTITUA')
      ? settings.pix_key
      : 'thaisa.vinicius@casamento.com.br';

  const pixPayload = useMemo(() => {
    if (amountCents < 100) return '';
    try {
      return generatePixPayload({
        pixKey: effectivePixKey,
        beneficiaryName: settings.pix_beneficiary_name || 'THAISA E VINICIUS',
        city: settings.pix_city || 'SAO PAULO',
        amountCents,
        txid,
      });
    } catch {
      return '';
    }
  }, [effectivePixKey, settings.pix_beneficiary_name, settings.pix_city, amountCents, txid]);

  async function handleCopy() {
    if (!pixPayload) return;
    await navigator.clipboard.writeText(pixPayload);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  }

  async function handleConfirmPix(e: React.FormEvent) {
    e.preventDefault();
    const finalName = buyerName.trim().length >= 2 ? buyerName.trim() : 'Convidado Anônimo';
    const trimmedMessage = message.trim();

    setError(null);
    setSubmitting(true);

    try {
      if (!isDemo) {
        await claimGift({
          giftId: gift.id,
          buyerName: finalName,
          buyerEmail,
          message: trimmedMessage || undefined,
          amountCents,
          quotasCount,
          txid,
        });

        // Se o convidado deixou um recado no Pix, também envia para moderação do Mural de Recados
        if (trimmedMessage.length >= 3) {
          try {
            await sendGuestMessage({
              authorName: finalName,
              authorEmail: buyerEmail || undefined,
              message: trimmedMessage,
            });
          } catch {
            // Não bloqueia a confirmação do presente se o recado opcional falhar
          }
        }
      }
      setStep('done');
      onClaimed();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível registrar o presente agora.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 14 }}
        transition={{ duration: 0.22 }}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[2rem] bg-white shadow-2xl"
      >
        {/* Faixa superior assinatura Fúcsia → Laranja */}
        <div className="h-1.5 w-full gradient-studio" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar modal"
          className="absolute right-4 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-hairline bg-white text-ink-muted transition-colors hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <BrandLogo variant="crest" tone="ink" className="h-11 w-11" />
            <div className="min-w-0 pr-8">
              <span className="font-tech text-[10px] font-medium uppercase tracking-[0.18em] text-fuchsia">
                Pix {settings.pix_bank_label || 'Nubank / Inter'} · 0% Taxa
              </span>
              <h2 className="truncate text-xl font-extrabold tracking-tight text-ink">
                {gift.title}
              </h2>
            </div>
          </div>

          {/* PASSO 1: QR CODE PIX COM VALOR FIXO */}
          {step === 'qr' && (
            <div className="mt-6 space-y-6">
              {/* Seletor de cotas ou valor livre */}
              {gift.gift_type === 'quota' && maxQuotas > 1 && (
                <div className="flex items-center justify-between rounded-2xl border border-border-hairline bg-surface p-4">
                  <span className="text-sm font-semibold text-ink">Quantas cotas?</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setQuotasCount((q) => Math.max(1, q - 1))}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-border-hairline bg-white font-bold text-ink"
                    >
                      −
                    </button>
                    <span className="w-6 text-center font-tech text-sm font-bold text-ink">
                      {quotasCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuotasCount((q) => Math.min(maxQuotas, q + 1))}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-border-hairline bg-white font-bold text-ink"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {gift.gift_type === 'custom_amount' && (
                <label className="block space-y-1.5">
                  <span className="font-tech text-[11px] uppercase tracking-[0.16em] text-ink-subtle">
                    Valor do presente (R$)
                  </span>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={customAmountReais}
                    onChange={(e) => setCustomAmountReais(e.target.value)}
                    className="w-full rounded-2xl border border-border-hairline bg-surface px-4 py-3 font-tech text-lg font-semibold text-ink focus:border-fuchsia focus:bg-white focus:outline-none"
                  />
                </label>
              )}

              {/* Card do QR Code */}
              <div className="flex flex-col items-center rounded-3xl border border-border-hairline bg-surface/70 p-6 text-center">
                <p className="font-tech text-xs uppercase tracking-[0.16em] text-ink-subtle">
                  Valor fixo no QR Code
                </p>
                <p className="mt-1 font-tech text-3xl font-bold text-ink tabular-nums">
                  {amountCents >= 100 ? formatCurrencyBRL(amountCents) : 'Informe um valor'}
                </p>

                {pixPayload ? (
                  <div className="mt-5 rounded-2xl border border-border-hairline bg-white p-4 shadow-sm">
                    <QRCodeSVG value={pixPayload} size={196} level="M" />
                  </div>
                ) : (
                  <div className="mt-5 flex h-48 w-48 items-center justify-center rounded-2xl border border-dashed border-border-hairline bg-white text-xs text-ink-subtle">
                    <QrCode className="h-8 w-8 opacity-40" />
                  </div>
                )}

                <p className="mt-4 font-tech text-[11px] text-ink-subtle">
                  Identificador: <strong className="text-ink">{txid}</strong>
                </p>

                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!pixPayload}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-ink bg-white px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ink hover:text-white disabled:opacity-50"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" />
                      Código Pix copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copiar Pix (Copia e Cola)
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                disabled={!pixPayload}
                onClick={() => setStep('confirm')}
                className="w-full rounded-full bg-fuchsia px-6 py-4 text-sm font-bold text-white shadow-[0_14px_28px_-8px_rgba(230,0,103,0.55)] transition-all hover:bg-fuchsia-hover disabled:opacity-50"
              >
                Já fiz o Pix →
              </button>
            </div>
          )}

          {/* PASSO 2: CONFIRMAR QUEM PRESENTEOU + RECADO */}
          {step === 'confirm' && (
            <form onSubmit={handleConfirmPix} className="mt-6 space-y-4">
              <p className="text-sm leading-relaxed text-ink-muted">
                Todos os campos abaixo são <strong className="text-ink">opcionais</strong>! Se
                quiser, deixe seu nome e um recado carinhoso — ou apenas clique em confirmar para
                registrar o presente.
              </p>

              <label className="block space-y-1.5">
                <span className="font-tech text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                  Seu nome (opcional)
                </span>
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Deixe em branco se preferir anônimo"
                  className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-3 text-sm text-ink focus:border-fuchsia focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="font-tech text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                  Seu e-mail (opcional)
                </span>
                <input
                  type="email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="voce@email.com"
                  className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-3 text-sm text-ink focus:border-fuchsia focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="font-tech text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                  Recado para Thaisa &amp; Vinicius (opcional)
                </span>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Escreva uma mensagem carinhosa..."
                  className="w-full resize-none rounded-2xl border border-border-hairline bg-surface/60 px-4 py-3 text-sm text-ink focus:border-fuchsia focus:bg-white focus:outline-none"
                />
              </label>

              {error && <p className="text-sm font-medium text-red-600">{error}</p>}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('qr')}
                  className="rounded-full border border-border-hairline px-5 py-3.5 text-xs font-semibold text-ink-muted hover:text-ink"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-full bg-orange px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_24px_-8px_rgba(255,85,0,0.55)] transition-all hover:bg-orange-hover disabled:opacity-60"
                >
                  {submitting ? 'Registrando...' : 'Confirmar Presente'}
                </button>
              </div>
            </form>
          )}

          {/* PASSO 3: OBRIGADO */}
          {step === 'done' && (
            <div className="mt-6 space-y-4 py-4 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h3 className="text-2xl font-extrabold text-ink">Muito obrigado!</h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                Seu presente de{' '}
                <strong className="text-ink">{formatCurrencyBRL(amountCents)}</strong> foi
                registrado com o código <strong className="font-tech text-ink">{txid}</strong>.
                Ficamos imensamente felizes com o carinho!
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 inline-flex rounded-full bg-ink px-7 py-3 text-xs font-bold uppercase tracking-[0.14em] text-white hover:bg-fuchsia"
              >
                Voltar para a lista
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
