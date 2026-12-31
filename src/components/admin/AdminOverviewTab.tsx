import {
  CheckCircle2,
  Clock,
  Gift,
  MessageSquareHeart,
  Music,
  Users,
  Utensils,
  XCircle,
} from 'lucide-react';
import { formatCurrencyBRL } from '../../lib/pix';
import type { Gift as GiftModel, GiftPurchase, Guest, GuestMessage, Invitation } from '../../types/database';

interface AdminOverviewTabProps {
  invitations: Array<Invitation & { guests: Guest[] }>;
  purchases: Array<GiftPurchase & { gifts: Pick<GiftModel, 'title' | 'category'> | null }>;
  messages: GuestMessage[];
}

export function AdminOverviewTab({ invitations, purchases, messages }: AdminOverviewTabProps) {
  const allGuests = invitations.flatMap((inv) => inv.guests);
  const confirmed = allGuests.filter((g) => g.status === 'confirmed');
  const declined = allGuests.filter((g) => g.status === 'declined');
  const pending = allGuests.filter((g) => g.status === 'pending');

  const dietaryList = confirmed.filter((g) => g.dietary_restrictions?.trim());
  const songList = confirmed.filter((g) => g.song_request?.trim());

  const confirmedPixCents = purchases
    .filter((p) => p.status === 'confirmed')
    .reduce((acc, p) => acc + p.amount_cents, 0);

  const pendingPixCents = purchases
    .filter((p) => p.status === 'pending_verification')
    .reduce((acc, p) => acc + p.amount_cents, 0);

  const pendingPixCount = purchases.filter((p) => p.status === 'pending_verification').length;
  const pendingMessagesCount = messages.filter((m) => !m.is_approved).length;

  return (
    <div className="space-y-8">
      {/* KPIs de Convidados */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-border-hairline bg-white p-6">
          <div className="flex items-center justify-between text-ink-subtle">
            <span className="font-tech text-[11px] uppercase tracking-[0.16em]">Total Convidados</span>
            <Users className="h-4 w-4 text-ink" />
          </div>
          <p className="mt-3 font-tech text-3xl font-bold text-ink">{allGuests.length}</p>
          <p className="mt-1 text-xs text-ink-muted">{invitations.length} convites / famílias</p>
        </div>

        <div className="rounded-3xl border border-emerald-200 bg-emerald-50/50 p-6">
          <div className="flex items-center justify-between text-emerald-700">
            <span className="font-tech text-[11px] uppercase tracking-[0.16em]">Confirmados</span>
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <p className="mt-3 font-tech text-3xl font-bold text-emerald-800">{confirmed.length}</p>
          <p className="mt-1 text-xs text-emerald-700/80">
            {allGuests.length > 0 ? Math.round((confirmed.length / allGuests.length) * 100) : 0}% da
            lista
          </p>
        </div>

        <div className="rounded-3xl border border-amber-200 bg-amber-50/50 p-6">
          <div className="flex items-center justify-between text-amber-700">
            <span className="font-tech text-[11px] uppercase tracking-[0.16em]">Sem Resposta</span>
            <Clock className="h-4 w-4" />
          </div>
          <p className="mt-3 font-tech text-3xl font-bold text-amber-800">{pending.length}</p>
          <p className="mt-1 text-xs text-amber-700/80">Aguardando confirmação</p>
        </div>

        <div className="rounded-3xl border border-border-hairline bg-white p-6">
          <div className="flex items-center justify-between text-ink-subtle">
            <span className="font-tech text-[11px] uppercase tracking-[0.16em]">Não Vão</span>
            <XCircle className="h-4 w-4 text-red-500" />
          </div>
          <p className="mt-3 font-tech text-3xl font-bold text-ink">{declined.length}</p>
          <p className="mt-1 text-xs text-ink-muted">Recusados</p>
        </div>
      </div>

      {/* KPIs de Presentes Pix & Moderação */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-border-hairline bg-white p-6">
          <div className="flex items-center justify-between text-fuchsia">
            <span className="font-tech text-[11px] uppercase tracking-[0.16em]">Pix Confirmados</span>
            <Gift className="h-4 w-4" />
          </div>
          <p className="mt-3 font-tech text-2xl font-bold text-ink">
            {formatCurrencyBRL(confirmedPixCents)}
          </p>
          <p className="mt-1 text-xs text-ink-muted">Conferidos no extrato</p>
        </div>

        <div className="rounded-3xl border border-orange/30 bg-orange-soft/50 p-6">
          <div className="flex items-center justify-between text-orange">
            <span className="font-tech text-[11px] uppercase tracking-[0.16em]">
              Pix p/ Conferir ({pendingPixCount})
            </span>
            <Clock className="h-4 w-4" />
          </div>
          <p className="mt-3 font-tech text-2xl font-bold text-ink">
            {formatCurrencyBRL(pendingPixCents)}
          </p>
          <p className="mt-1 text-xs text-ink-muted">Aguardando validação no Nubank/Inter</p>
        </div>

        <div className="rounded-3xl border border-border-hairline bg-white p-6">
          <div className="flex items-center justify-between text-fuchsia">
            <span className="font-tech text-[11px] uppercase tracking-[0.16em]">Recados Pendentes</span>
            <MessageSquareHeart className="h-4 w-4" />
          </div>
          <p className="mt-3 font-tech text-2xl font-bold text-ink">{pendingMessagesCount}</p>
          <p className="mt-1 text-xs text-ink-muted">
            {messages.length - pendingMessagesCount} já publicados no mural
          </p>
        </div>
      </div>

      {/* Restrições Alimentares & Playlist de Músicas */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-border-hairline bg-white p-6">
          <div className="mb-4 flex items-center justify-between border-b border-border-hairline pb-3">
            <h3 className="flex items-center gap-2 text-base font-bold text-ink">
              <Utensils className="h-4 w-4 text-orange" />
              Restrições Alimentares ({dietaryList.length})
            </h3>
          </div>
          {dietaryList.length === 0 ? (
            <p className="text-sm text-ink-subtle">Nenhuma restrição informada ainda.</p>
          ) : (
            <ul className="space-y-2.5 text-sm">
              {dietaryList.map((g) => (
                <li
                  key={g.id}
                  className="flex items-start justify-between gap-4 rounded-2xl bg-surface px-4 py-2.5"
                >
                  <span className="font-semibold text-ink">{g.full_name}</span>
                  <span className="text-right text-ink-muted">{g.dietary_restrictions}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-3xl border border-border-hairline bg-white p-6">
          <div className="mb-4 flex items-center justify-between border-b border-border-hairline pb-3">
            <h3 className="flex items-center gap-2 text-base font-bold text-ink">
              <Music className="h-4 w-4 text-fuchsia" />
              Playlist Sugerida ({songList.length})
            </h3>
          </div>
          {songList.length === 0 ? (
            <p className="text-sm text-ink-subtle">Nenhuma música sugerida ainda.</p>
          ) : (
            <ul className="space-y-2.5 text-sm">
              {songList.map((g) => (
                <li
                  key={g.id}
                  className="flex items-start justify-between gap-4 rounded-2xl bg-surface px-4 py-2.5"
                >
                  <span className="font-semibold text-ink">{g.song_request}</span>
                  <span className="shrink-0 font-tech text-xs text-ink-subtle">{g.full_name}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
