import { useEffect, useState } from 'react';
import { CheckCircle2, QrCode, Save } from 'lucide-react';
import { generatePixPayload } from '../../lib/pix';
import { updateWeddingSettings } from '../../services/settingsService';
import type { WeddingSettings } from '../../types/database';

interface AdminSettingsTabProps {
  settings: WeddingSettings;
  onRefresh: () => Promise<void>;
}

export function AdminSettingsTab({ settings, onRefresh }: AdminSettingsTabProps) {
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  let pixTestValid = false;
  try {
    if (form.pix_key.trim()) {
      generatePixPayload({
        pixKey: form.pix_key,
        beneficiaryName: form.pix_beneficiary_name,
        city: form.pix_city,
        amountCents: 10000,
        txid: 'TVTESTE01',
      });
      pixTestValid = true;
    }
  } catch {
    pixTestValid = false;
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setError(null);

    try {
      await updateWeddingSettings({
        couple_names: form.couple_names,
        event_date: form.event_date,
        ceremony_time: form.ceremony_time,
        venue_name: form.venue_name,
        venue_address: form.venue_address,
        venue_city: form.venue_city,
        maps_url: form.maps_url || null,
        waze_url: form.waze_url || null,
        dress_code_title: form.dress_code_title,
        dress_code_description: form.dress_code_description,
        pix_key: form.pix_key.trim(),
        pix_beneficiary_name: form.pix_beneficiary_name.trim(),
        pix_city: form.pix_city.trim(),
        pix_bank_label: form.pix_bank_label,
        welcome_quote: form.welcome_quote,
        story_title: form.story_title,
        story_text: form.story_text,
      });
      await onRefresh();
      setSavedMsg('Configurações salvas e publicadas em tempo real!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar configurações.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Bloco Pix Nubank / Inter */}
      <div className="rounded-3xl border border-fuchsia/25 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline pb-3">
          <h3 className="flex items-center gap-2 text-base font-bold text-ink">
            <QrCode className="h-4 w-4 text-fuchsia" />
            Configuração Pix (Nubank / Inter)
          </h3>
          <span
            className={`rounded-full px-3 py-0.5 font-tech text-[10px] font-semibold uppercase ${
              pixTestValid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}
          >
            {pixTestValid ? 'Payload EMVCo válido' : 'Informe a chave Pix'}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="block space-y-1">
            <span className="font-tech text-[11px] uppercase text-ink-subtle">Banco</span>
            <select
              value={form.pix_bank_label}
              onChange={(e) => setForm({ ...form, pix_bank_label: e.target.value })}
              className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
            >
              <option value="Nubank">Nubank</option>
              <option value="Inter">Banco Inter</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="font-tech text-[11px] uppercase text-ink-subtle">
              Chave Pix (CPF, e-mail, celular ou aleatória)
            </span>
            <input
              type="text"
              value={form.pix_key}
              onChange={(e) => setForm({ ...form, pix_key: e.target.value })}
              className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 font-tech text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-tech text-[11px] uppercase text-ink-subtle">
              Nome do beneficiário (até 25 chars)
            </span>
            <input
              type="text"
              maxLength={25}
              value={form.pix_beneficiary_name}
              onChange={(e) => setForm({ ...form, pix_beneficiary_name: e.target.value })}
              className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-tech text-[11px] uppercase text-ink-subtle">
              Cidade (até 15 chars, sem acento)
            </span>
            <input
              type="text"
              maxLength={15}
              value={form.pix_city}
              onChange={(e) => setForm({ ...form, pix_city: e.target.value })}
              className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
            />
          </label>
        </div>
      </div>

      {/* Bloco Data, Local & Mapas */}
      <div className="rounded-3xl border border-border-hairline bg-white p-6 space-y-4">
        <h3 className="border-b border-border-hairline pb-3 text-base font-bold text-ink">
          Data, Local &amp; Mapas
        </h3>

        <div className="grid gap-4 md:grid-cols-3">
          <label className="block space-y-1">
            <span className="font-tech text-[11px] uppercase text-ink-subtle">
              Data/Hora ISO (20/08/2027)
            </span>
            <input
              type="text"
              value={form.event_date}
              onChange={(e) => setForm({ ...form, event_date: e.target.value })}
              className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 font-tech text-xs"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-tech text-[11px] uppercase text-ink-subtle">Horário</span>
            <input
              type="text"
              value={form.ceremony_time}
              onChange={(e) => setForm({ ...form, ceremony_time: e.target.value })}
              className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-tech text-[11px] uppercase text-ink-subtle">Cidade</span>
            <input
              type="text"
              value={form.venue_city}
              onChange={(e) => setForm({ ...form, venue_city: e.target.value })}
              className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
            />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="block space-y-1">
            <span className="font-tech text-[11px] uppercase text-ink-subtle">Nome do Espaço</span>
            <input
              type="text"
              value={form.venue_name}
              onChange={(e) => setForm({ ...form, venue_name: e.target.value })}
              className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-tech text-[11px] uppercase text-ink-subtle">
              Endereço Completo
            </span>
            <input
              type="text"
              value={form.venue_address}
              onChange={(e) => setForm({ ...form, venue_address: e.target.value })}
              className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-tech text-[11px] uppercase text-ink-subtle">Link Google Maps</span>
            <input
              type="url"
              value={form.maps_url ?? ''}
              onChange={(e) => setForm({ ...form, maps_url: e.target.value })}
              placeholder="https://maps.google.com/..."
              className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-tech text-[11px] uppercase text-ink-subtle">Link Waze</span>
            <input
              type="url"
              value={form.waze_url ?? ''}
              onChange={(e) => setForm({ ...form, waze_url: e.target.value })}
              placeholder="https://waze.com/ul/..."
              className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
            />
          </label>
        </div>
      </div>

      {/* Bloco História */}
      <div className="rounded-3xl border border-border-hairline bg-white p-6 space-y-4">
        <h3 className="border-b border-border-hairline pb-3 text-base font-bold text-ink">
          Citação &amp; Nossa História
        </h3>
        <input
          type="text"
          value={form.welcome_quote}
          onChange={(e) => setForm({ ...form, welcome_quote: e.target.value })}
          placeholder="Frase de abertura"
          className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
        />
        <input
          type="text"
          value={form.story_title}
          onChange={(e) => setForm({ ...form, story_title: e.target.value })}
          placeholder="Título da história"
          className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
        />
        <textarea
          rows={3}
          value={form.story_text}
          onChange={(e) => setForm({ ...form, story_text: e.target.value })}
          className="w-full rounded-2xl border border-border-hairline bg-surface/60 px-4 py-2.5 text-sm"
        />
      </div>

      {savedMsg && (
        <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          {savedMsg}
        </p>
      )}
      {error && <p className="text-sm font-medium text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-full bg-orange px-8 py-4 text-sm font-bold text-white shadow-[0_12px_24px_-8px_rgba(255,85,0,0.55)] hover:bg-orange-hover disabled:opacity-60"
      >
        <Save className="h-4 w-4" />
        {saving ? 'Salvando...' : 'Salvar Configurações'}
      </button>
    </form>
  );
}
