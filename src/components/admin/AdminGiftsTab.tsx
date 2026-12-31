import { useRef, useState } from 'react';
import { Check, CheckCircle2, Clock, Eye, EyeOff, ImagePlus, Pencil, Plus, Save, Trash2, X, XCircle } from 'lucide-react';
import { formatCurrencyBRL } from '../../lib/pix';
import {
  deleteGiftAdmin,
  deleteGiftPurchaseAdmin,
  toggleGiftActiveAdmin,
  updatePurchaseStatusAdmin,
  upsertGiftAdmin,
} from '../../services/giftsService';
import { uploadWeddingMedia } from '../../services/storageService';
import type { Gift, GiftPurchase, GiftType } from '../../types/database';

interface AdminGiftsTabProps {
  gifts: Gift[];
  purchases: Array<GiftPurchase & { gifts: Pick<Gift, 'title' | 'category'> | null }>;
  onRefresh: () => Promise<void>;
}

export function AdminGiftsTab({ gifts, purchases, onRefresh }: AdminGiftsTabProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [editingGiftId, setEditingGiftId] = useState<string | null>(null);
  const [editingDisplayOrder, setEditingDisplayOrder] = useState<number | null>(null);
  const [editingIsActive, setEditingIsActive] = useState<boolean>(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Casa Nova');
  const [giftType, setGiftType] = useState<GiftType>('single');
  const [priceReais, setPriceReais] = useState('150');
  const [totalQuotas, setTotalQuotas] = useState('5');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  function resetForm() {
    setEditingGiftId(null);
    setEditingDisplayOrder(null);
    setEditingIsActive(true);
    setTitle('');
    setDescription('');
    setCategory('Casa Nova');
    setGiftType('single');
    setPriceReais('150');
    setTotalQuotas('5');
    setImageUrl('');
  }

  function startEditingGift(gift: Gift) {
    setEditingGiftId(gift.id);
    setEditingDisplayOrder(gift.display_order);
    setEditingIsActive(gift.is_active);
    setTitle(gift.title);
    setDescription(gift.description || '');
    setCategory(gift.category || 'Geral');
    setGiftType(gift.gift_type);
    setPriceReais(gift.price_cents ? (gift.price_cents / 100).toFixed(2) : '150');
    setTotalQuotas(gift.total_quotas ? String(gift.total_quotas) : '5');
    setImageUrl(gift.image_url || '');
    setFeedback(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  const pendingPurchases = purchases.filter((p) => p.status === 'pending_verification');
  const confirmedPurchases = purchases.filter((p) => p.status === 'confirmed');
  const cancelledPurchases = purchases.filter((p) => p.status === 'cancelled');

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    try {
      const url = await uploadWeddingMedia(file, 'gifts');
      setImageUrl(url);
      setFeedback('Foto enviada para o Supabase Storage!');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erro no upload da foto.');
    } finally {
      setUploading(false);
    }
  }

  async function handleCreateGift(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setFeedback(null);

    try {
      const numericPrice = Number(priceReais.replace(',', '.'));
      const priceCents =
        giftType === 'custom_amount' ? null : Math.max(100, Math.round(numericPrice * 100));
      const quotas =
        giftType === 'single'
          ? 1
          : giftType === 'quota'
            ? Math.max(1, parseInt(totalQuotas, 10) || 1)
            : null;

      await upsertGiftAdmin({
        ...(editingGiftId ? { id: editingGiftId } : {}),
        title: title.trim(),
        description: description.trim(),
        category: category.trim() || 'Geral',
        gift_type: giftType,
        price_cents: priceCents,
        total_quotas: quotas,
        image_url: imageUrl.trim() || null,
        is_active: editingGiftId ? editingIsActive : true,
        display_order: editingGiftId ? (editingDisplayOrder ?? 1) : gifts.length + 1,
      });

      const wasEditing = Boolean(editingGiftId);
      resetForm();
      await onRefresh();
      setFeedback(wasEditing ? 'Presente atualizado com sucesso!' : 'Presente cadastrado na lista!');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erro ao salvar presente.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* 1A. Pix Aguardando Conferência */}
      <div className="rounded-3xl border border-amber-200 bg-white p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline pb-3">
          <h3 className="flex items-center gap-2 text-base font-bold text-ink">
            <Clock className="h-4 w-4 text-orange" />
            Aguardando Conferência ({pendingPurchases.length})
          </h3>
          <span className="font-tech text-[11px] text-ink-subtle">
            Confira o TXID no extrato Nubank/Inter
          </span>
        </div>

        {pendingPurchases.length === 0 ? (
          <p className="text-sm text-ink-subtle">Nenhum Pix pendente de conferência.</p>
        ) : (
          <div className="space-y-3">
            {pendingPurchases.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200/70 bg-amber-50/40 p-4 md:flex-row md:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-tech text-[10px] font-semibold uppercase text-amber-800">
                      Pendente
                    </span>
                    <span className="font-tech text-xs font-bold text-ink">TXID: {p.txid}</span>
                    <span className="font-tech text-xs font-bold text-fuchsia">
                      {formatCurrencyBRL(p.amount_cents)}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-ink">
                    {p.buyer_name}{' '}
                    <span className="font-normal text-ink-muted">
                      → {p.gifts?.title ?? 'Presente'} ({p.quotas_count}{' '}
                      {p.quotas_count === 1 ? 'unid.' : 'cotas'})
                    </span>
                  </p>
                  {p.message && (
                    <p className="text-xs italic text-ink-muted">&ldquo;{p.message}&rdquo;</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await updatePurchaseStatusAdmin(p.id, 'confirmed');
                      await onRefresh();
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Confirmar Pix
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await updatePurchaseStatusAdmin(p.id, 'cancelled');
                      await onRefresh();
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-white px-3.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancelar / Liberar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 1B. Pix Confirmados & 1C. Pix Cancelados / Liberados */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Confirmados — sem botão de cancelar/liberar */}
        <div className="rounded-3xl border border-emerald-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between border-b border-border-hairline pb-3">
            <h3 className="flex items-center gap-2 text-base font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Pix Confirmados ({confirmedPurchases.length})
            </h3>
          </div>

          {confirmedPurchases.length === 0 ? (
            <p className="text-sm text-ink-subtle">Nenhum Pix confirmado ainda.</p>
          ) : (
            <div className="space-y-2.5">
              {confirmedPurchases.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-tech text-xs font-bold text-ink">TXID: {p.txid}</span>
                    <span className="font-tech text-xs font-bold text-emerald-700">
                      {formatCurrencyBRL(p.amount_cents)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    {p.buyer_name}{' '}
                    <span className="font-normal text-ink-muted">
                      → {p.gifts?.title ?? 'Presente'}
                    </span>
                  </p>
                  {p.message && (
                    <p className="mt-0.5 text-xs italic text-ink-muted">
                      &ldquo;{p.message}&rdquo;
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cancelados / Liberados — permite excluir registro cancelado para limpeza de testes */}
        <div className="rounded-3xl border border-border-hairline bg-white p-6">
          <div className="mb-4 flex items-center justify-between border-b border-border-hairline pb-3">
            <h3 className="flex items-center gap-2 text-base font-bold text-ink-muted">
              <XCircle className="h-4 w-4 text-zinc-400" />
              Pix Cancelados / Liberados ({cancelledPurchases.length})
            </h3>
          </div>

          {cancelledPurchases.length === 0 ? (
            <p className="text-sm text-ink-subtle">Nenhum Pix cancelado.</p>
          ) : (
            <div className="space-y-2.5">
              {cancelledPurchases.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border-hairline bg-surface/70 p-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-tech text-xs font-semibold text-ink-muted">
                        {p.txid}
                      </span>
                      <span className="font-tech text-xs text-ink-subtle">
                        {formatCurrencyBRL(p.amount_cents)}
                      </span>
                    </div>
                    <p className="truncate text-xs text-ink-muted">
                      {p.buyer_name} → {p.gifts?.title ?? 'Presente'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      if (
                        window.confirm(
                          'Excluir este registro cancelado permanentemente (útil para limpeza de testes)?',
                        )
                      ) {
                        await deleteGiftPurchaseAdmin(p.id);
                        await onRefresh();
                      }
                    }}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-red-200 bg-white px-3 py-1.5 text-[11px] font-bold text-red-600 hover:bg-red-50"
                    title="Excluir registro cancelado"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Limpar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 2. Cadastrar ou Editar Presente (com Upload Supabase Storage) */}
      <form
        ref={formRef}
        onSubmit={handleCreateGift}
        className={`space-y-4 rounded-3xl border bg-white p-6 transition-colors ${
          editingGiftId ? 'border-fuchsia/50 ring-2 ring-fuchsia/15' : 'border-border-hairline'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-ink">
            {editingGiftId ? `Editando Presente: ${title || '...'}` : 'Adicionar Novo Presente'}
          </h3>
          {editingGiftId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-full border border-border-hairline px-3.5 py-1.5 text-xs font-semibold text-ink-muted hover:border-ink hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
              Cancelar edição
            </button>
          )}
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título do presente (ex: Jantar Romântico)"
            className="rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
          />
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Categoria (ex: Casa Nova, Lua de Mel, Experiências)"
            className="rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
          />
        </div>

        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descrição curta do presente"
          className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <select
            value={giftType}
            onChange={(e) => setGiftType(e.target.value as GiftType)}
            className="rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
          >
            <option value="single">Presente Único (1 unid.)</option>
            <option value="quota">Por Cotas (várias pessoas)</option>
            <option value="custom_amount">Valor Livre</option>
          </select>

          {giftType !== 'custom_amount' && (
            <input
              type="number"
              min="1"
              step="0.01"
              value={priceReais}
              onChange={(e) => setPriceReais(e.target.value)}
              placeholder="Valor em R$ (ex: 150)"
              className="rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 font-tech text-sm"
            />
          )}

          {giftType === 'quota' && (
            <input
              type="number"
              min="2"
              value={totalQuotas}
              onChange={(e) => setTotalQuotas(e.target.value)}
              placeholder="Total de cotas (ex: 5)"
              className="rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 font-tech text-sm"
            />
          )}
        </div>

        {/* Upload ou URL de imagem */}
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-hairline bg-surface px-4 py-2.5 text-xs font-semibold text-ink hover:border-fuchsia">
            <ImagePlus className="h-4 w-4 text-fuchsia" />
            {uploading ? 'Enviando foto...' : 'Enviar Foto (Storage)'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>

          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Ou cole a URL de uma foto..."
            className="flex-1 rounded-full border border-border-hairline bg-surface/60 px-4 py-2 text-xs"
          />

          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia px-6 py-2.5 text-xs font-bold text-white hover:bg-fuchsia-hover disabled:opacity-60"
          >
            {editingGiftId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {saving
              ? 'Salvando...'
              : editingGiftId
                ? 'Salvar Alterações'
                : 'Cadastrar Presente'}
          </button>
        </div>

        {imageUrl && (
          <div className="flex items-center gap-3 rounded-2xl border border-border-hairline bg-surface/60 p-2.5">
            <img
              src={imageUrl}
              alt="Prévia da imagem do presente"
              className="h-14 w-20 rounded-xl object-cover"
            />
            <span className="truncate font-tech text-[11px] text-ink-muted">
              Prévia da imagem selecionada
            </span>
          </div>
        )}

        {feedback && <p className="text-xs font-medium text-fuchsia">{feedback}</p>}
      </form>

      {/* 3. Catálogo de Presentes Cadastrados */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {gifts.map((gift) => (
          <div
            key={gift.id}
            className={`flex flex-col justify-between rounded-3xl border border-border-hairline bg-white p-5 ${
              !gift.is_active ? 'opacity-60' : ''
            }`}
          >
            <div className="space-y-3">
              {gift.image_url && (
                <img
                  src={gift.image_url}
                  alt={gift.title}
                  className="aspect-[4/3] w-full rounded-2xl object-cover"
                />
              )}
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-surface px-2.5 py-0.5 font-tech text-[10px] uppercase text-ink-muted">
                  {gift.category}
                </span>
                <span className="font-tech text-xs font-bold text-ink">
                  {gift.price_cents ? formatCurrencyBRL(gift.price_cents) : 'Valor Livre'}
                </span>
              </div>
              <h4 className="text-base font-bold text-ink">{gift.title}</h4>
              {gift.description && (
                <p className="line-clamp-2 text-xs leading-relaxed text-ink-muted">
                  {gift.description}
                </p>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-border-hairline pt-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => startEditingGift(gift)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-fuchsia hover:text-fuchsia-hover"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Editar
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    await toggleGiftActiveAdmin(gift.id, !gift.is_active);
                    await onRefresh();
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted hover:text-ink"
                >
                  {gift.is_active ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      Ocultar
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      Ativar
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm(`Excluir "${gift.title}"?`)) return;
                  try {
                    await deleteGiftAdmin(gift.id);
                    await onRefresh();
                  } catch {
                    setFeedback(
                      'Este presente ainda possui Pix vinculado. Se for teste, cancele e limpe o registro em "Pix Cancelados" primeiro, ou use "Ocultar" para preservar o histórico real.',
                    );
                  }
                }}
                className="text-ink-subtle hover:text-red-600"
                title="Excluir presente"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
