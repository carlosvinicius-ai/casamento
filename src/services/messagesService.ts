import { getSupabaseClient } from '../lib/supabase';
import type { GuestMessage } from '../types/database';

export async function listApprovedMessages(): Promise<GuestMessage[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('guest_messages')
    .select('*')
    .eq('is_approved', true)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as GuestMessage[];
}

export async function sendGuestMessage(input: {
  authorName: string;
  authorEmail?: string;
  message: string;
}): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('guest_messages').insert({
    author_name: input.authorName.trim(),
    author_email: input.authorEmail?.trim() || null,
    message: input.message.trim(),
    is_approved: false,
  });

  if (error) throw error;
}

// --- Admin ---

export async function listAllMessagesAdmin(): Promise<GuestMessage[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('guest_messages')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as GuestMessage[];
}

export async function setMessageApprovalAdmin(id: string, isApproved: boolean): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('guest_messages')
    .update({ is_approved: isApproved })
    .eq('id', id);

  if (error) throw error;
}

export async function deleteMessageAdmin(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('guest_messages').delete().eq('id', id);
  if (error) throw error;
}
