# TASK — Roadmap de Execução (Casamento Thaisa & Vinicius)

> Acompanhe o progresso do projeto fase a fase. Cada etapa respeita as travas definidas em [SPEC.md](./SPEC.md).

---

## Fase 1 — Arquitetura, Banco de Dados e Infraestrutura

### 1.1 Documentação & Governança
- [x] Criar [SPEC.md](./SPEC.md) com requisitos funcionais, modelagem e travas de segurança
- [x] Criar [TASK.md](./TASK.md) dividido por fases
- [x] Criar guia passo a passo de infraestrutura em [docs/SETUP_INFRA.md](./docs/SETUP_INFRA.md)

### 1.2 Limpeza e Estrutura Base do Projeto
- [x] Preservar fotos do casal em `public/images/` (`header_cover.jpg`, `text_image.jpg`) e remover protótipo legado
- [x] Configurar **Vite + React + TypeScript + Tailwind CSS + Vitest**
- [x] Configurar roteamento SPA (`react-router-dom`) com fallback `public/404.html` para GitHub Pages
- [x] Criar workflow CI/CD `.github/workflows/deploy.yml` (testes + build + deploy GitHub Pages)

### 1.3 Banco de Dados Supabase (SQL & Segurança)
- [x] Criar migration `001_initial_schema.sql` (enums, 7 tabelas, índices, triggers `updated_at` e view `gifts_with_availability`)
- [x] Criar migration `002_rls_and_rpcs.sql` (RLS em todas as tabelas, bucket `wedding-media` e RPCs `SECURITY DEFINER`: `lookup_invitation`, `submit_rsvp`, `claim_gift`)
- [x] Criar migration `003_seed_example.sql` com configurações iniciais de Thaisa & Vinicius

### 1.4 Core Client & Camada de Serviços
- [x] Definir tipos TypeScript estritos em `src/types/database.ts`
- [x] Configurar cliente Supabase em `src/lib/supabase.ts`
- [x] Implementar motor **Pix EMVCo / BR Code (CRC16-CCITT)** em `src/lib/pix.ts`
- [x] Criar testes unitários do motor Pix em `src/lib/pix.test.ts`
- [x] Implementar camada de serviços (`settingsService`, `rsvpService`, `giftsService`, `accommodationsService`, `messagesService`, `storageService`, `adminService`)
- [x] Criar hook `useAuth` e guarda de rota `ProtectedRoute` para `/admin`
- [x] Criar esqueletos estruturais de rotas para validação da arquitetura
- [x] Validar `npm test` e `npm run build` sem erros

### 1.5 Provisionamento na Nuvem (Ação do Usuário com `docs/SETUP_INFRA.md`)
- [ ] Criar repositório no GitHub e subir a estrutura base
- [ ] Criar projeto gratuito no Supabase
- [ ] Executar as migrations `001`, `002` e `003` no SQL Editor do Supabase
- [ ] Desabilitar signup público no Supabase Auth e criar usuário(s) dos noivos
- [ ] Configurar `.env` local e Secrets no GitHub (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)

---

## Fase 2 — Design Editorial Único (Foco Exclusivo em UI/UX)

- [ ] Definir paleta de cores editorial, escala tipográfica (serifa display + sans-serif refinada) e tokens CSS/Tailwind
- [ ] Projetar layout autoral da **Home** (Hero fotográfico com `header_cover.jpg`, contagem regressiva, citação, Save the Date, Nossa História com `text_image.jpg`, resumo do evento)
- [ ] Projetar seção de **Local & Dress Code** (mapa/links Google Maps e Waze + paleta visual interativa do dress code)
- [ ] Projetar experiência fluida de **RSVP** (busca por nome/código, cartões por membro da família, restrições alimentares e música)
- [ ] Projetar vitrine de **Presentes & Modal Pix** (filtros por categoria, barra de progresso de cotas, QR Code limpo, copia-e-cola e confirmação "Já fiz o Pix")
- [ ] Projetar página de **Hospedagens** e **Mural de Recados**
- [ ] Definir biblioteca e coreografia de animações suaves de scroll e transições (Framer Motion)
- [ ] Garantir responsividade impecável em mobile (onde a maioria dos convidados acessa via WhatsApp)

---

## Fase 3 — Implementação Completa, Painel `/admin` e Deploy

### 3.1 Páginas Públicas Integradas ao Supabase
- [ ] Implementar **Home** consumindo `wedding_settings` e `gifts_with_availability`
- [ ] Implementar **Local, Data & Dress Code** dinâmicos
- [ ] Implementar fluxo completo de **RSVP** integrado às RPCs `lookup_invitation` e `submit_rsvp`
- [ ] Implementar **Lista de Presentes** (únicos, cotas e valor livre) com geração de QR Code Pix + `claim_gift`
- [ ] Implementar **Hospedagens** e **Mural de Recados** (envio + exibição dos aprovados)

### 3.2 Painel Administrativo (`/admin`)
- [ ] Tela de Login segura via Supabase Auth
- [ ] **Dashboard de Métricas**: confirmados, recusados, pendentes, restrições alimentares, playlist de músicas e resumo financeiro dos presentes
- [ ] **Gestão de Convidados & Convites**: CRUD de famílias/convidados, importação em lote, filtro por status, botão copiar código/link pro WhatsApp e exportação CSV
- [ ] **Gestão de Presentes & Conferência Pix**: CRUD de presentes com upload de foto (Supabase Storage) + fila de validação de Pix (`pending_verification` → confirmar ou liberar cota)
- [ ] **Moderação do Mural**: aprovar, ocultar ou excluir recados
- [ ] **Configurações & Hospedagens**: editar data, endereço, dress code, hotéis e trocar chave Pix (Nubank ↔ Inter) em tempo real

### 3.3 QA Final e Lançamento
- [ ] Testar fluxo completo de RSVP (busca, confirmação, recusa, privacidade)
- [ ] Testar leitura real do QR Code Pix no app do **Nubank** e do **Inter** (valor fixo + `txid`)
- [ ] Testar reserva concorrente de presente único e por cotas
- [ ] Publicar no GitHub Pages via GitHub Actions e validar todas as rotas em produção
