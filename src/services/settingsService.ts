import { getSupabaseClient } from '../lib/supabase';
import type { WeddingSettings } from '../types/database';

export async function getWeddingSettings(): Promise<WeddingSettings | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('wedding_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error) throw error;
  return data as WeddingSettings | null;
}

export async function updateWeddingSettings(
  patch: Partial<Omit<WeddingSettings, 'id' | 'updated_at'>>,
): Promise<WeddingSettings> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('wedding_settings')
    .update(patch)
    .eq('id', 1)
    .select('*')
    .single();

  if (error) throw error;
  return data as WeddingSettings;
}
