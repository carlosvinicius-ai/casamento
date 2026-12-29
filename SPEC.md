# SPEC — Site de Casamento Thaisa & Vinicius

> **Versão:** 1.0 (Arquitetura Base)  
> **Stack:** Vite + React + TypeScript + Tailwind CSS | Supabase (PostgreSQL, RLS, RPC, Auth, Storage) | GitHub Pages (GitHub Actions)

---

## 1. Visão Geral e Objetivo

Construir um site de casamento **único, autoral e nada genérico** (direção estética **Editorial / Revista de Luxo**, a ser detalhada na Fase 2) que centralize toda a experiência dos convidados e dê aos noivos controle total na nuvem sobre confirmações, presentes via Pix e conteúdo do evento.

### Funcionalidades Core
1. **Informações do Casamento**: Data, contagem regressiva, horário, endereço completo, links diretos para Google Maps/Waze e guia visual de **Dress Code**.
2. **RSVP (Confirmação de Presença)**: Lista pré-cadastrada por família/convite. O convidado busca pelo nome ou informa o código do convite, confirma ou recusa presença individualmente para cada membro do convite, informa **restrições alimentares/alergias** e pode enviar **sugestão de música**.
3. **Lista de Presentes com Pix Valor Fixo (Nubank ou Inter)**:
   - Suporte híbrido: presentes **únicos** (1 unidade), presentes por **cotas** (ex: 5 cotas de Lua de Mel) e opção de **valor livre**.
   - Geração local de **QR Code Pix (BR Code / EMVCo)** com valor fixo embutido e **0% de taxa**, compatível com Nubank, Inter e qualquer banco brasileiro.
   - Botão **"Já fiz o Pix"** com nome e recado opcional, reservando imediatamente o presente/cota (`pending_verification`) até conferência dos noivos no extrato.
4. **Hospedagens**: Lista de hotéis e pousadas recomendados com foto, distância até o local, faixa de preço, cupom de desconto e link de reserva.
5. **Mural de Recados**: Convidados enviam mensagens de carinho salvas no Supabase; mensagens aprovadas no `/admin` aparecem no mural público.
6. **Painel Administrativo (`/admin`)**: Área autenticada exclusiva dos noivos para acompanhar confirmados/recusados/pendentes, restrições alimentares, músicas sugeridas, gerenciar presentes/Pix, aprovar recados e editar todas as informações do evento (incluindo troca instantânea da chave Pix entre Nubank e Inter).

---

## 2. Travas de Segurança e Regras de Integridade (Obrigatórias)

Estas travas são **inegociáveis** e devem ser mantidas em todas as fases do projeto:

### Trava 1 — Privacidade Absoluta da Lista de Convidados (Anti-Dump)
- As tabelas `invitations` e `guests` **NUNCA** podem ter política `SELECT`, `INSERT`, `UPDATE` ou `DELETE` liberada para a role `anon`.
- Toda consulta pública de RSVP deve passar exclusivamente pela função RPC `lookup_invitation(p_query TEXT)` com `SECURITY DEFINER`:
  - Aceita código exato do convite (case-insensitive) **OU** busca por nome com **mínimo de 3 caracteres**.
  - Retorna no máximo **5 convites** correspondentes, apenas com os campos necessários (`invitation_id`, `code`, `label`, lista de membros com `id`, `full_name`, `status`, `dietary_restrictions`, `song_request`).
  - Nunca expõe WhatsApp, observações internas ou a lista completa de convidados.
- Toda atualização pública de RSVP passa exclusivamente pela RPC `submit_rsvp(p_invitation_id UUID, p_guests JSONB)`:
  - Valida que cada `guest_id` pertence ao `p_invitation_id` informado.
  - Aceita apenas status válidos (`confirmed` ou `declined`).

### Trava 2 — Reserva Atômica de Presentes (Anti-Duplicidade / Race Condition)
- A marcação de **"Já fiz o Pix"** ocorre exclusivamente via RPC `claim_gift(...)` com `SECURITY DEFINER`:
  - Executa `SELECT ... FROM gifts WHERE id = p_gift_id FOR UPDATE` para travar a linha durante a transação.
  - Verifica se o presente está ativo (`is_active = true`).
  - Para `gift_type IN ('single', 'quota')`: soma todas as cotas já registradas com status `pending_verification` ou `confirmed` e bloqueia a operação com erro explícito se `claimed + p_quotas_count > total_quotas`.
  - Para `gift_type = 'custom_amount'`: exige `p_amount_cents >= 100` (mínimo R\$ 1,00).
  - Grava o registro em `gift_purchases` sempre com `status = 'pending_verification'`.
- A tabela `gift_purchases` **NUNCA** tem `SELECT` público (não expõe nome/e-mail/valores de quem presenteou). O frontend público consulta apenas a view agregada `gifts_with_availability`, que retorna exclusivamente a contagem de cotas reservadas/confirmadas.

### Trava 3 — Padrão Oficial Pix BR Code / EMVCo (CRC16-CCITT)
- Todo QR Code Pix gerado pelo motor `src/lib/pix.ts` deve obedecer estritamente à especificação do Banco Central (EMVCo QRCPS-MPM):
  - Payload Format Indicator (`00`: `01`).
  - Merchant Account Information (`26`) com GUI `br.gov.bcb.pix` (`00`) e Chave Pix (`01`).
  - Merchant Category Code (`52`: `0000`), Transaction Currency (`53`: `986` = BRL).
  - Transaction Amount (`54`): formatado com ponto decimal e 2 casas (`150.00`), obrigatório quando o presente tiver valor fixo ou escolhido.
  - Country Code (`58`: `BR`).
  - Merchant Name (`59`): normalizado sem acentos/caracteres especiais, máximo 25 caracteres.
  - Merchant City (`60`): normalizado sem acentos/caracteres especiais, máximo 15 caracteres.
  - Additional Data Field (`62`) com Reference Label / `txid` (`05`): alfanumérico (`[A-Za-z0-9]`), até 25 caracteres, único por intenção de presente (ex: `TVA1B2C3D4`), permitindo conciliação rápida no extrato Nubank/Inter.
  - CRC16 (`63`): calculado com polinômio `0x1021`, valor inicial `0xFFFF`, representado em 4 dígitos hexadecimais maiúsculos.
- A chave Pix fica em `wedding_settings` no Supabase, permitindo alternar entre **Nubank** e **Inter** pelo `/admin` sem redeploy.

### Trava 4 — Moderação Obrigatória do Mural de Recados
- `guest_messages` recebe `INSERT` público exigindo `author_name` (2–80 chars) e `message` (3–1000 chars), **forçando** `is_approved = false` (tanto via default quanto via política RLS `WITH CHECK (is_approved = false)`).
- Leitura pública (`SELECT` para `anon`) retorna **somente** registros onde `is_approved = true`.

### Trava 5 — Blindagem do Painel `/admin` e Chaves de Ambiente
- O frontend recebe **exclusivamente** `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
- A chave `service_role` do Supabase **jamais** entra no repositório, no `.env` do frontend ou nos Secrets do GitHub Actions de build.
- No Supabase Auth, a opção **Allow new users to sign up** deve permanecer **desabilitada** após criar as contas dos noivos.
- Todas as rotas `/admin/*` passam por guarda de autenticação (`ProtectedRoute`), e a autorização real é garantida no banco via RLS (`auth.role() = 'authenticated'`).

### Trava 6 — Segurança de Mídia (Supabase Storage)
- Bucket `wedding-media` configurado com:
  - Leitura pública (`SELECT`) para exibir fotos de presentes e hospedagens.
  - Upload (`INSERT`), atualização (`UPDATE`) e remoção (`DELETE`) restritos exclusivamente a usuários autenticados (`authenticated`).
  - Limite de tamanho (máx. 5 MB por arquivo) e MIME types permitidos (`image/jpeg`, `image/png`, `image/webp`).

### Trava 7 — Roteamento SPA no GitHub Pages
- O build Vite usa `base: process.env.VITE_BASE_PATH || '/'`.
- Inclui `public/404.html` + script de restauração em `index.html` para que acessos diretos a rotas como `/rsvp`, `/presentes` ou `/admin` não retornem erro 404 no GitHub Pages.

---

## 3. Modelo de Dados (PostgreSQL / Supabase)

### Enums
- `rsvp_status`: `'pending' | 'confirmed' | 'declined'`
- `gift_type`: `'single' | 'quota' | 'custom_amount'`
- `purchase_status`: `'pending_verification' | 'confirmed' | 'cancelled'`

### Tabelas
1. **`wedding_settings`** (singleton `id = 1`): `couple_names`, `event_date`, `ceremony_time`, `venue_name`, `venue_address`, `venue_city`, `maps_url`, `waze_url`, `dress_code_title`, `dress_code_description`, `dress_code_palette` (`text[]`), `rsvp_deadline`, `pix_key`, `pix_beneficiary_name`, `pix_city`, `pix_bank_label`, `welcome_quote`, `story_title`, `story_text`.
2. **`accommodations`**: `id`, `name`, `description`, `distance_label`, `price_range`, `discount_code`, `booking_url`, `phone`, `image_url`, `display_order`, `is_active`.
3. **`invitations`**: `id`, `code` (único, uppercase), `label`, `whatsapp`, `notes`, `created_at`, `updated_at`.
4. **`guests`**: `id`, `invitation_id` (FK `invitations`), `full_name`, `status` (`rsvp_status`), `dietary_restrictions`, `song_request`, `responded_at`, `created_at`, `updated_at`.
5. **`gifts`**: `id`, `title`, `description`, `category`, `gift_type`, `price_cents`, `total_quotas`, `image_url`, `is_active`, `display_order`, `created_at`, `updated_at`.
6. **`gift_purchases`**: `id`, `gift_id` (FK `gifts`), `buyer_name`, `buyer_email`, `message`, `amount_cents`, `quotas_count`, `txid` (único), `status` (`purchase_status`), `created_at`, `verified_at`.
7. **`guest_messages`**: `id`, `author_name`, `author_email`, `message`, `is_approved`, `created_at`.

### View Pública
- **`gifts_with_availability`**: retorna todos os campos de `gifts` ativos + `claimed_quotas` (soma de `quotas_count` em `gift_purchases` onde `status IN ('pending_verification', 'confirmed')`) + `remaining_quotas` + `is_available`.

---

## 4. Arquitetura de Pastas

```text
d:\Casamento\
├── .github/workflows/deploy.yml       # CI/CD automático para GitHub Pages
├── docs/SETUP_INFRA.md                # Passo a passo GitHub + Supabase
├── public/
│   ├── 404.html                       # Fallback SPA para GitHub Pages
│   └── images/                        # Fotos fixas do casal (header_cover.jpg, text_image.jpg)
├── supabase/migrations/
│   ├── 001_initial_schema.sql         # Enums, tabelas, triggers e view
│   ├── 002_rls_and_rpcs.sql           # RLS, Storage policies e RPCs seguras
│   └── 003_seed_example.sql           # Registro inicial de Thaisa & Vinicius
├── src/
│   ├── components/                    # Componentes compartilhados e ProtectedRoute
│   ├── hooks/                         # useAuth, useWeddingSettings
│   ├── lib/                           # supabase.ts, pix.ts, pix.test.ts
│   ├── pages/                         # Rotas públicas e /admin
│   ├── services/                      # Camada de acesso tipada ao Supabase
│   ├── types/                         # database.ts (tipos estritos)
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── SPEC.md
├── TASK.md
└── package.json
```

---

## 5. Diretriz de Design (Reservada para Fase 2)

- **Direção escolhida**: **Editorial / Revista de Luxo** (tipografia serifada marcante combinada com sans-serif refinada, respiro amplo, ritmo de convite artesanal, microinterações sutis e animações suaves de scroll).
- **Regra de separação**: A Fase 1 entrega apenas a arquitetura funcional, dados, segurança e esqueletos de rota. Nenhum visual definitivo será engessado antes da sessão dedicada da Fase 2.
