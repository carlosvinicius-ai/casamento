export type RsvpStatus = 'pending' | 'confirmed' | 'declined';
export type GiftType = 'single' | 'quota' | 'custom_amount';
export type PurchaseStatus = 'pending_verification' | 'confirmed' | 'cancelled';

export interface WeddingSettings {
  id: number;
  couple_names: string;
  event_date: string;
  ceremony_time: string;
  venue_name: string;
  venue_address: string;
  venue_city: string;
  maps_url: string | null;
  waze_url: string | null;
  dress_code_title: string;
  dress_code_description: string;
  dress_code_palette: string[];
  rsvp_deadline: string | null;
  pix_key: string;
  pix_beneficiary_name: string;
  pix_city: string;
  pix_bank_label: string;
  welcome_quote: string;
  story_title: string;
  story_text: string;
  updated_at: string;
}

export interface Accommodation {
  id: string;
  name: string;
  description: string;
  distance_label: string;
  price_range: string;
  discount_code: string | null;
  booking_url: string | null;
  phone: string | null;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Invitation {
  id: string;
  code: string;
  label: string;
  whatsapp: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Guest {
  id: string;
  invitation_id: string;
  full_name: string;
  status: RsvpStatus;
  dietary_restrictions: string | null;
  song_request: string | null;
  responded_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PublicGuestItem {
  id: string;
  full_name: string;
  status: RsvpStatus;
  dietary_restrictions: string | null;
  song_request: string | null;
  responded_at: string | null;
}

export interface InvitationLookupResult {
  invitation_id: string;
  code: string;
  label: string;
  guests: PublicGuestItem[];
}

export interface SubmitRsvpGuestInput {
  id: string;
  status: Exclude<RsvpStatus, 'pending'>;
  dietary_restrictions?: string | null;
  song_request?: string | null;
}

export interface Gift {
  id: string;
  title: string;
  description: string;
  category: string;
  gift_type: GiftType;
  price_cents: number | null;
  total_quotas: number | null;
  image_url: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface PublicGift {
  id: string;
  title: string;
  description: string;
  category: string;
  gift_type: GiftType;
  price_cents: number | null;
  total_quotas: number | null;
  image_url: string | null;
  display_order: number;
  claimed_quotas: number;
  remaining_quotas: number | null;
  is_available: boolean;
}

export interface GiftPurchase {
  id: string;
  gift_id: string;
  buyer_name: string;
  buyer_email: string | null;
  message: string | null;
  amount_cents: number;
  quotas_count: number;
  txid: string;
  status: PurchaseStatus;
  created_at: string;
  verified_at: string | null;
}

export interface ClaimGiftInput {
  giftId: string;
  buyerName: string;
  buyerEmail?: string;
  message?: string;
  amountCents?: number;
  quotasCount?: number;
  txid?: string;
}

export interface ClaimGiftResult {
  purchase_id: string;
  txid: string;
  amount_cents: number;
  status: PurchaseStatus;
}

export interface GuestMessage {
  id: string;
  author_name: string;
  author_email: string | null;
  message: string;
  is_approved: boolean;
  created_at: string;
}
