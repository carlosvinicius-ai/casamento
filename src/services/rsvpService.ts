import { getSupabaseClient } from '../lib/supabase';
import type {
  Guest,
  Invitation,
  InvitationLookupResult,
  SubmitRsvpGuestInput,
} from '../types/database';

export async function lookupInvitation(query: string): Promise<InvitationLookupResult[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('lookup_invitation', {
    p_query: query.trim(),
  });

  if (error) throw error;
  return (data ?? []) as InvitationLookupResult[];
}

export async function submitRsvp(
  invitationId: string,
  guests: SubmitRsvpGuestInput[],
): Promise<{ invitation_id: string; updated_count: number }> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('submit_rsvp', {
    p_invitation_id: invitationId,
    p_guests: guests,
  });

  if (error) throw error;
  return data as { invitation_id: string; updated_count: number };
}

// --- Admin ---

export async function listAllInvitationsWithGuests(): Promise<
  Array<Invitation & { guests: Guest[] }>
> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('invitations')
    .select('*, guests(*)')
    .order('label', { ascending: true });

  if (error) throw error;
  return (data ?? []) as Array<Invitation & { guests: Guest[] }>;
}

export async function createInvitation(input: {
  code: string;
  label: string;
  whatsapp?: string;
  notes?: string;
}): Promise<Invitation> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('invitations')
    .insert({
      code: input.code.trim().toUpperCase(),
      label: input.label.trim(),
      whatsapp: input.whatsapp?.trim() || null,
      notes: input.notes?.trim() || null,
    })
    .select('*')
    .single();

  if (error) throw error;
  return data as Invitation;
}

export async function addGuestToInvitation(input: {
  invitation_id: string;
  full_name: string;
}): Promise<Guest> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('guests')
    .insert({
      invitation_id: input.invitation_id,
      full_name: input.full_name.trim(),
    })
    .select('*')
    .single();

  if (error) throw error;
  return data as Guest;
}

export async function deleteInvitation(invitationId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('invitations').delete().eq('id', invitationId);
  if (error) throw error;
}
