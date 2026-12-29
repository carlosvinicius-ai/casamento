import { getSupabaseClient } from '../lib/supabase';
import type { Accommodation } from '../types/database';

export async function listPublicAccommodations(): Promise<Accommodation[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('accommodations')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  if (error) throw error;
  return (data ?? []) as Accommodation[];
}

export async function listAllAccommodationsAdmin(): Promise<Accommodation[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('accommodations')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) throw error;
  return (data ?? []) as Accommodation[];
}

export async function upsertAccommodationAdmin(
  item: Partial<Accommodation> & Pick<Accommodation, 'name'>,
): Promise<Accommodation> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('accommodations')
    .upsert(item)
    .select('*')
    .single();

  if (error) throw error;
  return data as Accommodation;
}

export async function deleteAccommodationAdmin(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('accommodations').delete().eq('id', id);
  if (error) throw error;
}
