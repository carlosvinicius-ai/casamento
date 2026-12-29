-- ============================================================================
-- 001_initial_schema.sql
-- Casamento Thaisa & Vinicius — Schema inicial, índices, triggers e view pública
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.rsvp_status as enum ('pending', 'confirmed', 'declined');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.gift_type as enum ('single', 'quota', 'custom_amount');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.purchase_status as enum ('pending_verification', 'confirmed', 'cancelled');
exception
  when duplicate_object then null;
end $$;

-- ----------------------------------------------------------------------------
-- Trigger genérico para updated_at
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. wedding_settings (Singleton: id = 1)
-- ----------------------------------------------------------------------------
create table if not exists public.wedding_settings (
  id smallint primary key default 1 check (id = 1),
  couple_names text not null default 'Thaisa & Vinicius',
  event_date timestamptz not null,
  ceremony_time text not null default '18:00',
  venue_name text not null default '',
  venue_address text not null default '',
  venue_city text not null default '',
  maps_url text,
  waze_url text,
  dress_code_title text not null default 'Esporte Fino',
  dress_code_description text not null default '',
  dress_code_palette text[] not null default '{}',
  rsvp_deadline date,
  pix_key text not null default '',
  pix_beneficiary_name text not null default 'Thaisa e Vinicius',
  pix_city text not null default 'SAO PAULO',
  pix_bank_label text not null default 'Nubank',
  welcome_quote text not null default '',
  story_title text not null default '',
  story_text text not null default '',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_wedding_settings_updated_at on public.wedding_settings;
create trigger trg_wedding_settings_updated_at
  before update on public.wedding_settings
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. accommodations (Hospedagens recomendadas)
-- ----------------------------------------------------------------------------
create table if not exists public.accommodations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  distance_label text not null default '',
  price_range text not null default '',
  discount_code text,
  booking_url text,
  phone text,
  image_url text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_accommodations_order
  on public.accommodations (is_active, display_order);

drop trigger if exists trg_accommodations_updated_at on public.accommodations;
create trigger trg_accommodations_updated_at
  before update on public.accommodations
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. invitations (Grupos / Famílias de convite — PRIVADO)
-- ----------------------------------------------------------------------------
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (char_length(trim(code)) between 3 and 24),
  label text not null check (char_length(trim(label)) between 2 and 120),
  whatsapp text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_invitations_code_upper
  on public.invitations (upper(code));

drop trigger if exists trg_invitations_updated_at on public.invitations;
create trigger trg_invitations_updated_at
  before update on public.invitations
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. guests (Convidados individuais ligados ao convite — PRIVADO)
-- ----------------------------------------------------------------------------
create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  status public.rsvp_status not null default 'pending',
  dietary_restrictions text,
  song_request text,
  responded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_guests_invitation_id on public.guests (invitation_id);
create index if not exists idx_guests_status on public.guests (status);

drop trigger if exists trg_guests_updated_at on public.guests;
create trigger trg_guests_updated_at
  before update on public.guests
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. gifts (Lista de presentes — único, cotas ou valor livre)
-- ----------------------------------------------------------------------------
create table if not exists public.gifts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 2 and 120),
  description text not null default '',
  category text not null default 'Geral',
  gift_type public.gift_type not null default 'single',
  price_cents integer check (price_cents is null or price_cents >= 100),
  total_quotas integer check (total_quotas is null or total_quotas >= 1),
  image_url text,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_gifts_type_consistency check (
    (gift_type = 'single' and total_quotas = 1 and price_cents is not null)
    or (gift_type = 'quota' and total_quotas >= 1 and price_cents is not null)
    or (gift_type = 'custom_amount' and total_quotas is null)
  )
);

create index if not exists idx_gifts_active_order
  on public.gifts (is_active, display_order);

drop trigger if exists trg_gifts_updated_at on public.gifts;
create trigger trg_gifts_updated_at
  before update on public.gifts
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. gift_purchases (Registros de Pix — PRIVADO, inserção via RPC atômica)
-- ----------------------------------------------------------------------------
create table if not exists public.gift_purchases (
  id uuid primary key default gen_random_uuid(),
  gift_id uuid not null references public.gifts(id) on delete restrict,
  buyer_name text not null check (char_length(trim(buyer_name)) between 2 and 120),
  buyer_email text,
  message text,
  amount_cents integer not null check (amount_cents >= 100),
  quotas_count integer not null default 1 check (quotas_count >= 1),
  txid text not null unique check (char_length(trim(txid)) between 4 and 25),
  status public.purchase_status not null default 'pending_verification',
  created_at timestamptz not null default now(),
  verified_at timestamptz
);

create index if not exists idx_gift_purchases_gift_status
  on public.gift_purchases (gift_id, status);

-- ----------------------------------------------------------------------------
-- 7. guest_messages (Mural de recados — moderação obrigatória)
-- ----------------------------------------------------------------------------
create table if not exists public.guest_messages (
  id uuid primary key default gen_random_uuid(),
  author_name text not null check (char_length(trim(author_name)) between 2 and 80),
  author_email text,
  message text not null check (char_length(trim(message)) between 3 and 1000),
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_guest_messages_approved
  on public.guest_messages (is_approved, created_at desc);

-- ----------------------------------------------------------------------------
-- View pública: gifts_with_availability
-- Agrega cotas reservadas/confirmadas sem expor dados pessoais de gift_purchases
-- ----------------------------------------------------------------------------
create or replace view public.gifts_with_availability as
select
  g.id,
  g.title,
  g.description,
  g.category,
  g.gift_type,
  g.price_cents,
  g.total_quotas,
  g.image_url,
  g.display_order,
  coalesce(
    sum(gp.quotas_count) filter (where gp.status in ('pending_verification', 'confirmed')),
    0
  )::integer as claimed_quotas,
  case
    when g.gift_type = 'custom_amount' then null
    else greatest(
      g.total_quotas - coalesce(
        sum(gp.quotas_count) filter (where gp.status in ('pending_verification', 'confirmed')),
        0
      )::integer,
      0
    )
  end as remaining_quotas,
  case
    when g.gift_type = 'custom_amount' then true
    else (
      g.total_quotas - coalesce(
        sum(gp.quotas_count) filter (where gp.status in ('pending_verification', 'confirmed')),
        0
      )::integer
    ) > 0
  end as is_available
from public.gifts g
left join public.gift_purchases gp on gp.gift_id = g.id
where g.is_active = true
group by g.id;

grant select on public.gifts_with_availability to anon, authenticated;
