-- ============================================================================
-- 002_rls_and_rpcs.sql
-- Travas de Segurança (RLS), Storage Policies e RPCs SECURITY DEFINER
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Ativar RLS em todas as tabelas
-- ----------------------------------------------------------------------------
alter table public.wedding_settings enable row level security;
alter table public.accommodations enable row level security;
alter table public.invitations enable row level security;
alter table public.guests enable row level security;
alter table public.gifts enable row level security;
alter table public.gift_purchases enable row level security;
alter table public.guest_messages enable row level security;

-- ----------------------------------------------------------------------------
-- 2. Políticas RLS
-- ----------------------------------------------------------------------------

-- wedding_settings: leitura pública, escrita apenas admin autenticado
drop policy if exists "wedding_settings_public_read" on public.wedding_settings;
create policy "wedding_settings_public_read"
  on public.wedding_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "wedding_settings_admin_all" on public.wedding_settings;
create policy "wedding_settings_admin_all"
  on public.wedding_settings for all
  to authenticated
  using (true)
  with check (true);

-- accommodations: leitura pública (apenas ativos), CRUD apenas admin
drop policy if exists "accommodations_public_read" on public.accommodations;
create policy "accommodations_public_read"
  on public.accommodations for select
  to anon
  using (is_active = true);

drop policy if exists "accommodations_admin_all" on public.accommodations;
create policy "accommodations_admin_all"
  on public.accommodations for all
  to authenticated
  using (true)
  with check (true);

-- invitations: ZERO acesso direto para anon; CRUD apenas admin
drop policy if exists "invitations_admin_all" on public.invitations;
create policy "invitations_admin_all"
  on public.invitations for all
  to authenticated
  using (true)
  with check (true);

-- guests: ZERO acesso direto para anon; CRUD apenas admin
drop policy if exists "guests_admin_all" on public.guests;
create policy "guests_admin_all"
  on public.guests for all
  to authenticated
  using (true)
  with check (true);

-- gifts: leitura pública apenas ativos (preferir view gifts_with_availability); CRUD admin
drop policy if exists "gifts_public_read" on public.gifts;
create policy "gifts_public_read"
  on public.gifts for select
  to anon
  using (is_active = true);

drop policy if exists "gifts_admin_all" on public.gifts;
create policy "gifts_admin_all"
  on public.gifts for all
  to authenticated
  using (true)
  with check (true);

-- gift_purchases: ZERO acesso direto para anon (inserção via RPC claim_gift); leitura/edição admin
drop policy if exists "gift_purchases_admin_all" on public.gift_purchases;
create policy "gift_purchases_admin_all"
  on public.gift_purchases for all
  to authenticated
  using (true)
  with check (true);

-- guest_messages: anon lê apenas aprovados e insere sempre com is_approved = false; admin gerencia tudo
drop policy if exists "guest_messages_public_read" on public.guest_messages;
create policy "guest_messages_public_read"
  on public.guest_messages for select
  to anon
  using (is_approved = true);

drop policy if exists "guest_messages_public_insert" on public.guest_messages;
create policy "guest_messages_public_insert"
  on public.guest_messages for insert
  to anon
  with check (is_approved = false);

drop policy if exists "guest_messages_admin_all" on public.guest_messages;
create policy "guest_messages_admin_all"
  on public.guest_messages for all
  to authenticated
  using (true)
  with check (true);

-- ----------------------------------------------------------------------------
-- 3. Storage Bucket: wedding-media (fotos de presentes e hospedagens)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'wedding-media',
  'wedding-media',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "wedding_media_public_read" on storage.objects;
create policy "wedding_media_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'wedding-media');

drop policy if exists "wedding_media_admin_insert" on storage.objects;
create policy "wedding_media_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'wedding-media');

drop policy if exists "wedding_media_admin_update" on storage.objects;
create policy "wedding_media_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'wedding-media')
  with check (bucket_id = 'wedding-media');

drop policy if exists "wedding_media_admin_delete" on storage.objects;
create policy "wedding_media_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'wedding-media');

-- ----------------------------------------------------------------------------
-- 4. RPC: lookup_invitation(p_query text)
-- Busca segura por código exato ou nome (>= 3 chars), máx. 5 resultados
-- ----------------------------------------------------------------------------
create or replace function public.lookup_invitation(p_query text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_query text := trim(coalesce(p_query, ''));
  v_result jsonb;
begin
  if char_length(v_query) < 3 then
    raise exception 'Digite pelo menos 3 caracteres ou o código do convite.';
  end if;

  -- 1) Tenta correspondência exata pelo código do convite
  select coalesce(jsonb_agg(inv_row), '[]'::jsonb)
  into v_result
  from (
    select
      i.id as invitation_id,
      i.code,
      i.label,
      (
        select coalesce(jsonb_agg(
          jsonb_build_object(
            'id', g.id,
            'full_name', g.full_name,
            'status', g.status,
            'dietary_restrictions', g.dietary_restrictions,
            'song_request', g.song_request,
            'responded_at', g.responded_at
          ) order by g.full_name
        ), '[]'::jsonb)
        from public.guests g
        where g.invitation_id = i.id
      ) as guests
    from public.invitations i
    where upper(i.code) = upper(v_query)
    limit 1
  ) inv_row;

  if jsonb_array_length(v_result) > 0 then
    return v_result;
  end if;

  -- 2) Busca parcial pelo nome do convite ou nome de algum convidado (máx. 5)
  select coalesce(jsonb_agg(inv_row), '[]'::jsonb)
  into v_result
  from (
    select
      i.id as invitation_id,
      i.code,
      i.label,
      (
        select coalesce(jsonb_agg(
          jsonb_build_object(
            'id', g.id,
            'full_name', g.full_name,
            'status', g.status,
            'dietary_restrictions', g.dietary_restrictions,
            'song_request', g.song_request,
            'responded_at', g.responded_at
          ) order by g.full_name
        ), '[]'::jsonb)
        from public.guests g
        where g.invitation_id = i.id
      ) as guests
    from public.invitations i
    where
      i.label ilike '%' || v_query || '%'
      or exists (
        select 1
        from public.guests g2
        where g2.invitation_id = i.id
          and g2.full_name ilike '%' || v_query || '%'
      )
    order by i.label
    limit 5
  ) inv_row;

  return v_result;
end;
$$;

grant execute on function public.lookup_invitation(text) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. RPC: submit_rsvp(p_invitation_id uuid, p_guests jsonb)
-- Atualiza apenas convidados pertencentes ao p_invitation_id informado
-- ----------------------------------------------------------------------------
create or replace function public.submit_rsvp(
  p_invitation_id uuid,
  p_guests jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_guest_id uuid;
  v_status text;
  v_dietary text;
  v_song text;
  v_updated_count integer := 0;
begin
  if p_invitation_id is null or p_guests is null or jsonb_typeof(p_guests) <> 'array' then
    raise exception 'Dados de confirmação inválidos.';
  end if;

  if not exists (select 1 from public.invitations where id = p_invitation_id) then
    raise exception 'Convite não encontrado.';
  end if;

  for v_item in select * from jsonb_array_elements(p_guests)
  loop
    v_guest_id := (v_item ->> 'id')::uuid;
    v_status := v_item ->> 'status';
    v_dietary := nullif(trim(coalesce(v_item ->> 'dietary_restrictions', '')), '');
    v_song := nullif(trim(coalesce(v_item ->> 'song_request', '')), '');

    if v_status not in ('confirmed', 'declined') then
      raise exception 'Status inválido para o convidado. Use confirmed ou declined.';
    end if;

    update public.guests
    set
      status = v_status::public.rsvp_status,
      dietary_restrictions = left(v_dietary, 250),
      song_request = left(v_song, 150),
      responded_at = now()
    where id = v_guest_id
      and invitation_id = p_invitation_id;

    if found then
      v_updated_count := v_updated_count + 1;
    end if;
  end loop;

  if v_updated_count = 0 then
    raise exception 'Nenhum convidado válido encontrado para este convite.';
  end if;

  return jsonb_build_object(
    'invitation_id', p_invitation_id,
    'updated_count', v_updated_count
  );
end;
$$;

grant execute on function public.submit_rsvp(uuid, jsonb) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 6. RPC: claim_gift(...)
-- Reserva atômica (FOR UPDATE) ao clicar em "Já fiz o Pix"
-- ----------------------------------------------------------------------------
create or replace function public.claim_gift(
  p_gift_id uuid,
  p_buyer_name text,
  p_buyer_email text default null,
  p_message text default null,
  p_amount_cents integer default null,
  p_quotas_count integer default 1,
  p_txid text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_gift public.gifts%rowtype;
  v_claimed integer;
  v_final_amount integer;
  v_final_txid text;
  v_purchase_id uuid;
begin
  if char_length(trim(coalesce(p_buyer_name, ''))) < 2 then
    raise exception 'Informe seu nome para registrar o presente.';
  end if;

  if p_quotas_count is null or p_quotas_count < 1 then
    raise exception 'Quantidade de cotas inválida.';
  end if;

  -- Lock exclusivo na linha do presente para evitar race condition
  select *
  into v_gift
  from public.gifts
  where id = p_gift_id
    and is_active = true
  for update;

  if not found then
    raise exception 'Presente não encontrado ou indisponível.';
  end if;

  if v_gift.gift_type in ('single', 'quota') then
    select coalesce(sum(quotas_count), 0)::integer
    into v_claimed
    from public.gift_purchases
    where gift_id = p_gift_id
      and status in ('pending_verification', 'confirmed');

    if (v_claimed + p_quotas_count) > v_gift.total_quotas then
      raise exception 'Ops! Este presente (ou cota) acabou de ser escolhido por outro convidado.';
    end if;

    v_final_amount := v_gift.price_cents * p_quotas_count;
  else
    -- custom_amount
    if p_amount_cents is null or p_amount_cents < 100 then
      raise exception 'Informe um valor mínimo de R$ 1,00.';
    end if;
    v_final_amount := p_amount_cents;
  end if;

  v_final_txid := upper(regexp_replace(coalesce(p_txid, ''), '[^A-Za-z0-9]', '', 'g'));
  if char_length(v_final_txid) < 4 then
    v_final_txid := 'TV' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  else
    v_final_txid := left(v_final_txid, 25);
  end if;

  insert into public.gift_purchases (
    gift_id,
    buyer_name,
    buyer_email,
    message,
    amount_cents,
    quotas_count,
    txid,
    status
  )
  values (
    p_gift_id,
    left(trim(p_buyer_name), 120),
    nullif(left(trim(coalesce(p_buyer_email, '')), 160), ''),
    nullif(left(trim(coalesce(p_message, '')), 600), ''),
    v_final_amount,
    case when v_gift.gift_type = 'custom_amount' then 1 else p_quotas_count end,
    v_final_txid,
    'pending_verification'
  )
  returning id into v_purchase_id;

  return jsonb_build_object(
    'purchase_id', v_purchase_id,
    'txid', v_final_txid,
    'amount_cents', v_final_amount,
    'status', 'pending_verification'
  );
end;
$$;

grant execute on function public.claim_gift(uuid, text, text, text, integer, integer, text) to anon, authenticated;
