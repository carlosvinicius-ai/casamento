import { getSupabaseClient } from '../lib/supabase';
import type {
  ClaimGiftInput,
  ClaimGiftResult,
  Gift,
  GiftPurchase,
  PublicGift,
  PurchaseStatus,
} from '../types/database';

export async function listPublicGifts(): Promise<PublicGift[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('gifts_with_availability')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) throw error;
  return (data ?? []) as PublicGift[];
}

export async function claimGift(input: ClaimGiftInput): Promise<ClaimGiftResult> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('claim_gift', {
    p_gift_id: input.giftId,
    p_buyer_name: input.buyerName.trim(),
    p_buyer_email: input.buyerEmail?.trim() || null,
    p_message: input.message?.trim() || null,
    p_amount_cents: input.amountCents ?? null,
    p_quotas_count: input.quotasCount ?? 1,
    p_txid: input.txid ?? null,
  });

  if (error) throw error;
  return data as ClaimGiftResult;
}

// --- Admin ---

export async function listAllGiftsAdmin(): Promise<Gift[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('gifts')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) throw error;
  return (data ?? []) as Gift[];
}

export async function upsertGiftAdmin(
  gift: Partial<Gift> & Pick<Gift, 'title' | 'gift_type'>,
): Promise<Gift> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('gifts')
    .upsert(gift)
    .select('*')
    .single();

  if (error) throw error;
  return data as Gift;
}

export async function listGiftPurchasesAdmin(): Promise<
  Array<GiftPurchase & { gifts: Pick<Gift, 'title' | 'category'> | null }>
> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('gift_purchases')
    .select('*, gifts(title, category)')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Array<GiftPurchase & { gifts: Pick<Gift, 'title' | 'category'> | null }>;
}

export async function updatePurchaseStatusAdmin(
  purchaseId: string,
  status: PurchaseStatus,
): Promise<GiftPurchase> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('gift_purchases')
    .update({
      status,
      verified_at: status === 'confirmed' ? new Date().toISOString() : null,
    })
    .eq('id', purchaseId)
    .select('*')
    .single();

  if (error) throw error;
  return data as GiftPurchase;
}

export async function toggleGiftActiveAdmin(giftId: string, isActive: boolean): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('gifts')
    .update({ is_active: isActive })
    .eq('id', giftId);
  if (error) throw error;
}

export async function deleteGiftAdmin(giftId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('gifts').delete().eq('id', giftId);
  if (error) throw error;
}

export async function deleteGiftPurchaseAdmin(purchaseId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('gift_purchases').delete().eq('id', purchaseId);
  if (error) throw error;
}
