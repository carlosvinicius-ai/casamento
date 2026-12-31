import { Check, EyeOff, Trash2 } from 'lucide-react';
import { deleteMessageAdmin, setMessageApprovalAdmin } from '../../services/messagesService';
import type { GuestMessage } from '../../types/database';

interface AdminMessagesTabProps {
  messages: GuestMessage[];
  onRefresh: () => Promise<void>;
}

export function AdminMessagesTab({ messages, onRefresh }: AdminMessagesTabProps) {
  if (messages.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border-hairline bg-white p-10 text-center text-sm text-ink-muted">
        Nenhum recado recebido ainda.
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className="flex flex-col justify-between rounded-3xl border border-border-hairline bg-white p-6"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`rounded-full px-3 py-0.5 font-tech text-[10px] font-semibold uppercase ${
                  msg.is_approved
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {msg.is_approved ? 'Publicado no mural' : 'Aguardando aprovação'}
              </span>
              <span className="font-tech text-[11px] text-ink-subtle">
                {new Date(msg.created_at).toLocaleDateString('pt-BR')}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-ink">&ldquo;{msg.message}&rdquo;</p>
            <p className="text-xs font-bold text-ink-muted">
              — {msg.author_name} {msg.author_email ? `(${msg.author_email})` : ''}
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-border-hairline pt-4">
            <button
              type="button"
              onClick={async () => {
                await setMessageApprovalAdmin(msg.id, !msg.is_approved);
                await onRefresh();
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold ${
                msg.is_approved
                  ? 'border border-border-hairline text-ink-muted hover:text-ink'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {msg.is_approved ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Ocultar
                </>
              ) : (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Aprovar no Mural
                </>
              )}
            </button>

            <button
              type="button"
              onClick={async () => {
                if (window.confirm('Excluir este recado permanentemente?')) {
                  await deleteMessageAdmin(msg.id);
                  await onRefresh();
                }
              }}
              className="text-ink-subtle hover:text-red-600"
              title="Excluir recado"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
