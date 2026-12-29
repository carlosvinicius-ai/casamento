-- ============================================================================
-- 003_seed_example.sql
-- Registro inicial de configurações para Thaisa & Vinicius (editável no /admin)
-- ============================================================================

insert into public.wedding_settings (
  id,
  couple_names,
  event_date,
  ceremony_time,
  venue_name,
  venue_address,
  venue_city,
  dress_code_title,
  dress_code_description,
  dress_code_palette,
  pix_key,
  pix_beneficiary_name,
  pix_city,
  pix_bank_label,
  welcome_quote,
  story_title,
  story_text
)
values (
  1,
  'Thaisa & Vinicius',
  '2026-03-23T18:00:00-03:00',
  '18:00',
  'Definir nome do espaço pelo /admin',
  'Definir endereço completo pelo /admin',
  'São Paulo - SP',
  'Esporte Fino',
  'Sugerimos trajes leves e elegantes. Evite branco ou off-white (reservados para a noiva).',
  array['#2C3E2D', '#8C6D53', '#C9B39B', '#1C1B1A'],
  'SUBSTITUA-PELA-CHAVE-PIX-NO-ADMIN',
  'THAISA E VINICIUS',
  'SAO PAULO',
  'Nubank',
  'Se queres realmente alguma coisa, o único que pode impedir-te de alcançá-la és tu.',
  '4 anos, um amor e o início do nosso para sempre.',
  'Nos conhecemos e foi conexão imediata. Não houve dúvidas, apenas a certeza de que caminharíamos juntos. Hoje, estamos construindo nossa família e cada passo até aqui foi repleto de cumplicidade.'
)
on conflict (id) do nothing;
