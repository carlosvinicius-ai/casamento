import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Plus,
  Search,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';
import {
  addGuestToInvitation,
  bulkCreateInvitations,
  createInvitation,
  deleteGuestAdmin,
  deleteInvitation,
  updateGuestStatusAdmin,
} from '../../services/rsvpService';
import type { Guest, Invitation, RsvpStatus } from '../../types/database';

interface AdminGuestsTabProps {
  invitations: Array<Invitation & { guests: Guest[] }>;
  onRefresh: () => Promise<void>;
}

const STATUS_BADGE: Record<RsvpStatus, string> = {
  confirmed: 'bg-emerald-100 text-emerald-800',
  declined: 'bg-red-100 text-red-700',
  pending: 'bg-amber-100 text-amber-800',
};

const STATUS_LABEL: Record<RsvpStatus, string> = {
  confirmed: 'Confirmado',
  declined: 'Não vai',
  pending: 'Pendente',
};

export function AdminGuestsTab({ invitations, onRefresh }: AdminGuestsTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | RsvpStatus>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Novo convite
  const [label, setLabel] = useState('');
  const [code, setCode] = useState('');
  const [firstGuests, setFirstGuests] = useState('');
  const [creating, setCreating] = useState(false);

  // Adicionar membro a um convite existente
  const [addingToId, setAddingToId] = useState<string | null>(null);
  const [newGuestName, setNewGuestName] = useState('');

  // Importação em lote
  const [showBulk, setShowBulk] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkLoading, setBulkLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invitations
      .map((inv) => {
        const matchingGuests = inv.guests.filter((g) => {
          const matchesStatus = statusFilter === 'all' || g.status === statusFilter;
          const matchesQuery =
            !q ||
            inv.label.toLowerCase().includes(q) ||
            inv.code.toLowerCase().includes(q) ||
            g.full_name.toLowerCase().includes(q);
          return matchesStatus && matchesQuery;
        });
        return { ...inv, guests: matchingGuests };
      })
      .filter((inv) => {
        if (statusFilter !== 'all') return inv.guests.length > 0;
        if (!q) return true;
        return (
          inv.label.toLowerCase().includes(q) ||
          inv.code.toLowerCase().includes(q) ||
          inv.guests.length > 0
        );
      });
  }, [invitations, search, statusFilter]);

  async function handleCreateInvitation(e: React.FormEvent) {
    e.preventDefault();
    if (!label.trim() || !code.trim()) return;
    setCreating(true);
    setFeedback(null);
    try {
      const inv = await createInvitation({ label, code });
      const names = firstGuests
        .split(',')
        .map((n) => n.trim())
        .filter((n) => n.length >= 2);
      for (const name of names) {
        await addGuestToInvitation({ invitation_id: inv.id, full_name: name });
      }
      setLabel('');
      setCode('');
      setFirstGuests('');
      await onRefresh();
      setFeedback(`Convite "${inv.label}" criado com sucesso.`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erro ao criar convite.');
    } finally {
      setCreating(false);
    }
  }

  async function handleAddMember(invitationId: string) {
    if (newGuestName.trim().length < 2) return;
    await addGuestToInvitation({ invitation_id: invitationId, full_name: newGuestName });
    setNewGuestName('');
    setAddingToId(null);
    await onRefresh();
  }

  async function handleBulkImport(e: React.FormEvent) {
    e.preventDefault();
    const lines = bulkText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    setBulkLoading(true);
    setFeedback(null);
    try {
      const entries = lines.map((line, i) => {
        const parts = line.split('|').map((p) => p.trim());
        const invLabel = parts[0] || `Convite ${i + 1}`;
        const invCode =
          parts[1] ||
          `${invLabel.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 8)}${i + 1}`;
        const guestNames = (parts[2] || invLabel)
          .split(',')
          .map((n) => n.trim())
          .filter(Boolean);
        return { label: invLabel, code: invCode, guestNames };
      });
      const count = await bulkCreateInvitations(entries);
      setBulkText('');
      setShowBulk(false);
      await onRefresh();
      setFeedback(`${count} convites importados com sucesso!`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erro na importação em lote.');
    } finally {
      setBulkLoading(false);
    }
  }

  async function copyWhatsAppLink(invCode: string) {
    const base = `${window.location.origin}${import.meta.env.BASE_URL}`;
    const url = `${base}rsvp?convite=${encodeURIComponent(invCode)}`;
    await navigator.clipboard.writeText(url);
    setCopiedCode(invCode);
    window.setTimeout(() => setCopiedCode(null), 2200);
  }

  function exportCsv() {
    const header = ['Convite', 'Codigo', 'Convidado', 'Status', 'Restricao Alimentar', 'Musica'];
    const rows = invitations.flatMap((inv) =>
      inv.guests.map((g) => [
        inv.label,
        inv.code,
        g.full_name,
        STATUS_LABEL[g.status],
        g.dietary_restrictions ?? '',
        g.song_request ?? '',
      ]),
    );
    const csv = [header, ...rows]
      .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';'))
      .join('\n');

    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'convidados-thaisa-vinicius.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Formulário rápido de novo convite */}
      <form
        onSubmit={handleCreateInvitation}
        className="rounded-3xl border border-border-hairline bg-white p-6"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-ink">Novo Convite / Família</h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowBulk((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline px-4 py-2 text-xs font-semibold text-ink hover:border-ink"
            >
              <Upload className="h-3.5 w-3.5" />
              Importar em Lote
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline px-4 py-2 text-xs font-semibold text-ink hover:border-ink"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar CSV
            </button>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-12">
          <input
            type="text"
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Nome do convite (ex: Família Silva)"
            className="rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm md:col-span-4"
          />
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Código (ex: SILVA27)"
            className="rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 font-tech text-sm uppercase md:col-span-2"
          />
          <input
            type="text"
            value={firstGuests}
            onChange={(e) => setFirstGuests(e.target.value)}
            placeholder="Convidados separados por vírgula (ex: João Silva, Maria Silva)"
            className="rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm md:col-span-4"
          />
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-orange px-5 py-2.5 text-xs font-bold text-white hover:bg-orange-hover disabled:opacity-60 md:col-span-2"
          >
            <Plus className="h-4 w-4" />
            {creating ? 'Salvando...' : 'Adicionar'}
          </button>
        </div>

        {feedback && <p className="mt-3 text-xs font-medium text-fuchsia">{feedback}</p>}
      </form>

      {/* Importação em lote */}
      {showBulk && (
        <form
          onSubmit={handleBulkImport}
          className="rounded-3xl border border-fuchsia/30 bg-fuchsia-soft/40 p-6 space-y-3"
        >
          <p className="text-sm font-bold text-ink">
            Importar várias famílias (1 por linha no formato: <code>Família | Código | Nome 1, Nome 2</code>)
          </p>
          <textarea
            rows={4}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={'Família Silva | SILVA27 | João Silva, Maria Silva\nCasal Souza | SOUZA27 | Pedro Souza, Ana Souza'}
            className="w-full rounded-2xl border border-border-hairline bg-white p-4 font-tech text-xs"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowBulk(false)}
              className="rounded-full px-4 py-2 text-xs font-semibold text-ink-muted"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={bulkLoading}
              className="rounded-full bg-fuchsia px-5 py-2 text-xs font-bold text-white hover:bg-fuchsia-hover disabled:opacity-60"
            >
              {bulkLoading ? 'Importando...' : 'Importar Agora'}
            </button>
          </div>
        </form>
      )}

      {/* Filtros */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2 rounded-full border border-border-hairline bg-white px-4 py-2">
          <Search className="h-4 w-4 text-ink-subtle" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar convidado, família ou código..."
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'confirmed', 'pending', 'declined'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 font-tech text-[11px] font-medium uppercase ${
                statusFilter === st
                  ? 'bg-ink text-white'
                  : 'border border-border-hairline bg-white text-ink-muted hover:text-ink'
              }`}
            >
              {st === 'all' ? 'Todos' : STATUS_LABEL[st]}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de Convites */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border-hairline bg-white p-10 text-center text-sm text-ink-muted">
          Nenhum convite encontrado.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((inv) => (
            <div
              key={inv.id}
              className="rounded-3xl border border-border-hairline bg-white p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-hairline pb-4">
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-surface px-3 py-1 font-tech text-xs font-semibold text-ink">
                    {inv.code}
                  </span>
                  <h4 className="text-lg font-bold text-ink">{inv.label}</h4>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyWhatsAppLink(inv.code)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-orange-soft px-3.5 py-1.5 text-xs font-bold text-orange hover:bg-orange hover:text-white"
                  >
                    {copiedCode === inv.code ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Link copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Link WhatsApp
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setAddingToId(addingToId === inv.id ? null : inv.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-border-hairline px-3 py-1.5 text-xs font-semibold text-ink hover:border-ink"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Pessoa
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      if (window.confirm(`Excluir o convite "${inv.label}" e seus convidados?`)) {
                        await deleteInvitation(inv.id);
                        await onRefresh();
                      }
                    }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-subtle hover:bg-red-50 hover:text-red-600"
                    title="Excluir convite"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {addingToId === inv.id && (
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={newGuestName}
                    onChange={(e) => setNewGuestName(e.target.value)}
                    placeholder="Nome completo do convidado"
                    className="flex-1 rounded-full border border-border-hairline bg-surface px-4 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddMember(inv.id)}
                    className="rounded-full bg-fuchsia px-4 py-2 text-xs font-bold text-white"
                  >
                    Salvar
                  </button>
                </div>
              )}

              <div className="mt-4 divide-y divide-border-hairline/70">
                {inv.guests.map((guest) => (
                  <div
                    key={guest.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-ink">{guest.full_name}</p>
                      {(guest.dietary_restrictions || guest.song_request) && (
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {guest.dietary_restrictions && `Alergia: ${guest.dietary_restrictions}`}
                          {guest.dietary_restrictions && guest.song_request && ' · '}
                          {guest.song_request && `Música: ${guest.song_request}`}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={guest.status}
                        onChange={async (e) => {
                          await updateGuestStatusAdmin(guest.id, e.target.value as RsvpStatus);
                          await onRefresh();
                        }}
                        className={`rounded-full px-3 py-1 font-tech text-[11px] font-semibold focus:outline-none ${STATUS_BADGE[guest.status]}`}
                      >
                        <option value="pending">Pendente</option>
                        <option value="confirmed">Confirmado</option>
                        <option value="declined">Não vai</option>
                      </select>

                      <button
                        type="button"
                        onClick={async () => {
                          await deleteGuestAdmin(guest.id);
                          await onRefresh();
                        }}
                        className="text-ink-subtle hover:text-red-600"
                        title="Remover pessoa"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
