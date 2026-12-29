import { useEffect, useState } from 'react';
import { isSupabaseConfigured } from '../lib/supabase';
import { getWeddingSettings } from '../services/settingsService';
import type { WeddingSettings } from '../types/database';

export const DEFAULT_WEDDING_SETTINGS: WeddingSettings = {
  id: 1,
  couple_names: 'Thaisa & Vinicius',
  event_date: '2027-08-20T18:00:00-03:00',
  ceremony_time: '18:00',
  venue_name: 'Espaço a definir no /admin',
  venue_address: 'Endereço completo editável pelo painel /admin',
  venue_city: 'São Paulo — SP',
  maps_url: null,
  waze_url: null,
  dress_code_title: 'Esporte Fino',
  dress_code_description:
    'Pedimos traje Esporte Fino. Você está livre para escolher a cor que mais combina com você — apenas evite branco e areia, pois são as cores exclusivas dos noivos.',
  dress_code_palette: ['#FFFFFF', '#DFD3C3', '#E60067', '#FF5500'],
  rsvp_deadline: null,
  pix_key: '',
  pix_beneficiary_name: 'THAISA E VINICIUS',
  pix_city: 'SAO PAULO',
  pix_bank_label: 'Nubank',
  welcome_quote:
    'Se queres realmente alguma coisa, o único que pode impedir-te de alcançá-la és tu.',
  story_title: '4 anos, um amor e o início do nosso para sempre.',
  story_text:
    'Nos conhecemos e foi conexão imediata. Não houve dúvidas, apenas a certeza de que caminharíamos juntos. Hoje, estamos construindo nossa família e cada passo até aqui foi repleto de cor, leveza e cumplicidade.',
  updated_at: new Date().toISOString(),
};

export function useWeddingSettings() {
  const [settings, setSettings] = useState<WeddingSettings>(DEFAULT_WEDDING_SETTINGS);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    getWeddingSettings()
      .then((data) => {
        if (!cancelled && data) {
          setSettings({
            ...DEFAULT_WEDDING_SETTINGS,
            ...data,
          });
        }
      })
      .catch(() => {
        // Mantém fallback editorial se houver falha transitória de rede
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { settings, loading };
}
