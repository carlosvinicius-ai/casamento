import { useRef, useState } from 'react';
import { Eye, EyeOff, ImagePlus, MapPin, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import {
  deleteAccommodationAdmin,
  upsertAccommodationAdmin,
} from '../../services/accommodationsService';
import { uploadWeddingMedia } from '../../services/storageService';
import type { Accommodation } from '../../types/database';

interface AdminAccommodationsTabProps {
  accommodations: Accommodation[];
  onRefresh: () => Promise<void>;
}

export function AdminAccommodationsTab({
  accommodations,
  onRefresh,
}: AdminAccommodationsTabProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDisplayOrder, setEditingDisplayOrder] = useState<number | null>(null);
  const [editingIsActive, setEditingIsActive] = useState<boolean>(true);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [distanceLabel, setDistanceLabel] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [discountCode, setDiscountCode] = useState('');
  const [bookingUrl, setBookingUrl] = useState('');
  const [phone, setPhone] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  function resetForm() {
    setEditingId(null);
    setEditingDisplayOrder(null);
    setEditingIsActive(true);
    setName('');
    setDescription('');
    setDistanceLabel('');
    setPriceRange('');
    setDiscountCode('');
    setBookingUrl('');
    setPhone('');
    setImageUrl('');
  }

  function startEditing(item: Accommodation) {
    setEditingId(item.id);
    setEditingDisplayOrder(item.display_order);
    setEditingIsActive(item.is_active);
    setName(item.name);
    setDescription(item.description || '');
    setDistanceLabel(item.distance_label || '');
    setPriceRange(item.price_range || '');
    setDiscountCode(item.discount_code || '');
    setBookingUrl(item.booking_url || '');
    setPhone(item.phone || '');
    setImageUrl(item.image_url || '');
    setFeedback(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    try {
      const url = await uploadWeddingMedia(file, 'accommodations');
      setImageUrl(url);
      setFeedback('Foto enviada para o Supabase Storage!');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erro no upload.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setFeedback(null);
    try {
      await upsertAccommodationAdmin({
        ...(editingId ? { id: editingId } : {}),
        name: name.trim(),
        description: description.trim(),
        distance_label: distanceLabel.trim(),
        price_range: priceRange.trim(),
        discount_code: discountCode.trim() || null,
        booking_url: bookingUrl.trim() || null,
        phone: phone.trim() || null,
        image_url: imageUrl.trim() || null,
        display_order: editingId ? (editingDisplayOrder ?? 1) : accommodations.length + 1,
        is_active: editingId ? editingIsActive : true,
      });
      const wasEditing = Boolean(editingId);
      resetForm();
      await onRefresh();
      setFeedback(
        wasEditing ? 'Hospedagem atualizada com sucesso!' : 'Hospedagem cadastrada com sucesso!',
      );
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erro ao salvar hospedagem.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Formulário de Cadastro / Edição */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className={`space-y-4 rounded-3xl border bg-white p-6 transition-colors ${
          editingId ? 'border-orange/50 ring-2 ring-orange/15' : 'border-border-hairline'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-ink">
            {editingId ? `Editando Hospedagem: ${name || '...'}` : 'Adicionar Hotel / Pousada'}
          </h3>
          {editingId && (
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
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nome do hotel ou pousada"
            className="rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
          />
          <input
            type="text"
            value={distanceLabel}
            onChange={(e) => setDistanceLabel(e.target.value)}
            placeholder="Distância (ex: ~5 min do local)"
            className="rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
          />
        </div>

        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descrição breve (café da manhã, estacionamento, etc.)"
          className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            placeholder="Faixa de preço (ex: R$ 280 / diária)"
            className="rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
          />
          <input
            type="text"
            value={discountCode}
            onChange={(e) => setDiscountCode(e.target.value)}
            placeholder="Cupom (opcional)"
            className="rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 font-tech text-sm"
          />
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Telefone / WhatsApp"
            className="rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
          />
        </div>

        <input
          type="url"
          value={bookingUrl}
          onChange={(e) => setBookingUrl(e.target.value)}
          placeholder="Link de reserva (https://...)"
          className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
        />

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-hairline bg-surface px-4 py-2.5 text-xs font-semibold text-ink hover:border-orange">
            <ImagePlus className="h-4 w-4 text-orange" />
            {uploading ? 'Enviando foto...' : 'Enviar Foto (Storage)'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleUpload}
              className="hidden"
            />
          </label>
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Ou cole a URL da foto"
            className="flex-1 rounded-full border border-border-hairline bg-surface/60 px-4 py-2 text-xs"
          />
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-1.5 rounded-full bg-orange px-6 py-2.5 text-xs font-bold text-white hover:bg-orange-hover disabled:opacity-60"
          >
            {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {saving ? 'Salvando...' : editingId ? 'Salvar Alterações' : 'Cadastrar'}
          </button>
        </div>

        {imageUrl && (
          <div className="flex items-center gap-3 rounded-2xl border border-border-hairline bg-surface/60 p-2.5">
            <img
              src={imageUrl}
              alt="Prévia da hospedagem"
              className="h-14 w-20 rounded-xl object-cover"
            />
            <span className="truncate font-tech text-[11px] text-ink-muted">
              Prévia da foto selecionada
            </span>
          </div>
        )}

        {feedback && <p className="text-xs font-medium text-fuchsia">{feedback}</p>}
      </form>

      {/* Catálogo de Hospedagens Cadastradas */}
      {accommodations.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border-hairline bg-white p-10 text-center text-sm text-ink-muted">
          Nenhuma hospedagem cadastrada ainda.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accommodations.map((item) => (
            <div
              key={item.id}
              className={`flex flex-col justify-between rounded-3xl border border-border-hairline bg-white p-5 ${
                !item.is_active ? 'opacity-60' : ''
              }`}
            >
              <div className="space-y-3">
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="aspect-[16/10] w-full rounded-2xl object-cover"
                  />
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {item.distance_label && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-0.5 font-tech text-[10px] text-ink-muted">
                      <MapPin className="h-3 w-3 text-fuchsia" />
                      {item.distance_label}
                    </span>
                  )}
                  {item.price_range && (
                    <span className="font-tech text-[11px] font-bold text-orange">
                      {item.price_range}
                    </span>
                  )}
                </div>
                <h4 className="text-base font-bold text-ink">{item.name}</h4>
                {item.description && (
                  <p className="line-clamp-2 text-xs leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-border-hairline pt-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => startEditing(item)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-orange hover:text-orange-hover"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Editar
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      await upsertAccommodationAdmin({
                        id: item.id,
                        name: item.name,
                        is_active: !item.is_active,
                      });
                      await onRefresh();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted hover:text-ink"
                  >
                    {item.is_active ? (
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
                    if (window.confirm(`Remover "${item.name}"?`)) {
                      await deleteAccommodationAdmin(item.id);
                      await onRefresh();
                    }
                  }}
                  className="text-ink-subtle hover:text-red-600"
                  title="Excluir hospedagem"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
