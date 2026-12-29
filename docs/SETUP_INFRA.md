# Guia de Infraestrutura — GitHub Pages + Supabase

Siga este passo a passo para colocar o banco de dados na nuvem e publicar o site gratuitamente no GitHub Pages.

---

## 1. Criar o Projeto no Supabase

1. Acesse [supabase.com](https://supabase.com), faça login e clique em **New Project**.
2. Escolha um nome (ex: `casamento-thaisa-vinicius`), defina uma senha forte para o banco e selecione a região **South America (São Paulo)** para menor latência no Brasil.
3. Aguarde o provisionamento (~2 minutos).

### Aplicar o Schema, Travas de Segurança (RLS) e RPCs
1. No menu lateral do Supabase, abra **SQL Editor** → **New query**.
2. Copie e execute o conteúdo dos arquivos **nesta ordem exata**:
   1. `supabase/migrations/001_initial_schema.sql`
   2. `supabase/migrations/002_rls_and_rpcs.sql`
   3. `supabase/migrations/003_seed_example.sql`
3. Verifique em **Storage** se o bucket `wedding-media` foi criado como público (com upload restrito a usuários autenticados).

### Configurar Autenticação Exclusiva dos Noivos (`/admin`)
1. Vá em **Authentication** → **Providers** → **Email**.
2. Deixe **Enable Email provider** ativado.
3. Vá em **Authentication** → **Sign In / Providers** (ou **User Signups**) e **desative** `Allow new users to sign up` para impedir que terceiros criem conta no `/admin`.
4. Vá em **Authentication** → **Users** → **Add user** → **Create new user**:
   - Cadastre o e-mail e senha de vocês (marque **Auto Confirm User**).

### Copiar as Chaves Públicas
1. Vá em **Project Settings** → **API**.
2. Copie:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **anon / public key** (`VITE_SUPABASE_ANON_KEY`)
3. **Nunca** copie nem use a chave `service_role` no frontend ou no GitHub.

---

## 2. Configurar Ambiente Local

1. Na raiz do projeto (`d:\Casamento`), copie `.env.example` para `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no arquivo `.env` (este arquivo está no `.gitignore` e não vai para o GitHub).
3. Rode localmente:
   ```powershell
   npm.cmd run dev
   ```

---

## 3. Criar Repositório no GitHub e Ativar GitHub Pages

1. Crie um novo repositório no GitHub (ex: `casamento` — pode ser público para usar GitHub Pages gratuito).
2. Inicialize o Git local e envie o código:
   ```powershell
   git init
   git branch -M main
   git add .
   git commit -m "feat: estrutura base e arquitetura do site de casamento"
   git remote add origin https://github.com/SEU_USUARIO/casamento.git
   git push -u origin main
   ```
3. No repositório do GitHub, vá em **Settings** → **Secrets and variables** → **Actions** → **New repository secret** e crie:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Ainda em **Settings**, vá em **Pages**:
   - Em **Build and deployment → Source**, selecione **GitHub Actions**.
5. A cada `git push` na branch `main`, o workflow `.github/workflows/deploy.yml` vai rodar os testes, fazer o build com o caminho base correto (`/casamento/`) e publicar em:
   - `https://SEU_USUARIO.github.io/casamento/`

### Migrando para Domínio Próprio no Futuro (Opcional)
- Basta adicionar o domínio em **Settings → Pages → Custom domain** e ajustar a variável `VITE_BASE_PATH` para `/` no workflow `.github/workflows/deploy.yml`.
