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
  '2027-08-20T18:00:00-03:00',
  '18:00',
  'Definir nome do espaço pelo /admin',
  'Definir endereço completo pelo /admin',
  'São Paulo - SP',
  'Esporte Fino',
  'Pedimos traje Esporte Fino. Você está livre para escolher sua cor — apenas evite branco e areia, pois são as cores exclusivas dos noivos.',
  array['#FFFFFF', '#DFD3C3', '#E60067', '#FF5500'],
  'SUBSTITUA-PELA-CHAVE-PIX-NO-ADMIN',
  'THAISA E VINICIUS',
  'SAO PAULO',
  'Nubank',
  'Se queres realmente alguma coisa, o único que pode impedir-te de alcançá-la és tu.',
  '4 anos, um amor e o início do nosso para sempre.',
  'Nos conhecemos e foi conexão imediata. Não houve dúvidas, apenas a certeza de que caminharíamos juntos. Hoje, estamos construindo nossa família e cada passo até aqui foi repleto de cumplicidade.'
)
on conflict (id) do nothing;
