# DESIGN — Sistema Visual & Direção de Arte (Thaisa & Vinicius)

> **Conceito Central:** *Vogue Editorial × Minimalismo Moderno × Profundidade 3D Tátil*  
> **Personalidade:** Vivo, colorido, contemporâneo, fotográfico e arquitetônico — **zero cara de template genérico de casamento**.

---

## 1. Filosofia Visual

O site é desenhado como uma **edição especial de revista de moda (Vogue) com direção de arte 3D contemporânea**:

1. **Galeria Limpa (80%)**: Fundos em **branco puro** e **cinza claro de estúdio**, com respiro amplo, grid rigoroso e bordas hairline (`1px`), deixando a fotografia e as cores falarem alto.
2. **Energia Viva (20%)**: **Fúcsia** e **Laranja** vibrantes usados com intenção cirúrgica — botões pill de alta presença, halos de luz 3D sob elementos flutuantes, tags editoriais, progresso de cotas e estados ativos.
3. **Profundidade 3D & Camadas (Eixo Z)**: Inspirado em composições editoriais 3D contemporâneas (`direction-a`), usamos **tipografia monumental em camadas** atrás/ao redor do retrato central, cartões com **perspectiva 3D interativa (tilt suave)**, objetos/selos 3D com iluminação de estúdio e **brilho colorido projetado no plano inferior** (floor glow fúcsia/laranja).
4. **Precisão Moderna**: Metadados técnicos em fonte monoespaçada (edição, data, contagem regressiva, distância do hotel, código do convite, `txid` do Pix), criando o contraste chique entre alta moda e precisão digital.

---

## 2. Paleta de Cores & Tokens

### Superfícies & Neutros (Base Minimalista)
| Token | Hex | Uso |
| :--- | :--- | :--- |
| `--color-canvas` | `#FFFFFF` | Fundo principal de galeria |
| `--color-surface` | `#F5F5F7` | Superfície secundária, cards, seções alternadas (cinza claro estúdio) |
| `--color-surface-elevated` | `#EBECEF` | Hover de superfícies neutras, trilhas de progresso, chips |
| `--color-border` | `#E4E4E9` | Linhas divisórias editoriais (`1px`) e contornos sutis |
| `--color-ink` | `#0D0D0F` | Texto principal, títulos Vogue, contraste máximo |
| `--color-ink-muted` | `#52525B` | Subtítulos, descrições e textos de apoio |
| `--color-ink-subtle` | `#8E8E98` | Legendas, metadados monoespaçados, labels |

### Cores Vivas do Casamento (Fúcsia & Laranja)
| Token | Hex | Uso |
| :--- | :--- | :--- |
| `--color-fuchsia` | `#E60067` | Acento primário vivo (destaques, badges, indicadores ativos, seleções) |
| `--color-fuchsia-hover` | `#C20056` | Estado hover de ações fúcsia |
| `--color-fuchsia-soft` | `#FFF0F6` | Fundo suave para avisos/chips em fúcsia |
| `--color-orange` | `#FF5500` | CTA principal (botões pill de impacto, igual ao estilo editorial 3D) |
| `--color-orange-hover` | `#E04800` | Estado hover de CTAs laranja |
| `--color-orange-soft` | `#FFF3EC` | Fundo suave para destaques em laranja |
| `--gradient-studio` | `linear-gradient(135deg, #E60067 0%, #FF5500 100%)` | Assinatura de luz: floor glow 3D, barra de progresso de cotas e detalhes especiais |

### Estados Semânticos
- **Confirmado / Sucesso**: `#0F9D58` (fundo `#ECFDF3`)
- **Aguardando / Pendente**: `#D97706` (fundo `#FFFBEB`)
- **Recusado / Erro**: `#DC2626` (fundo `#FEF2F2`)

### Regra de Proporção de Cor (80 / 15 / 5)
- **80%** Branco (`#FFFFFF`) e Cinza Claro (`#F5F5F7`)
- **15%** Preto Tinta (`#0D0D0F`) e Cinzas tipográficos
- **5%** Fúcsia (`#E60067`) e Laranja (`#FF5500`) — impacto alto sem cansar a vista

---

## 3. Sistema Tipográfico (Tríade Editorial)

Carregamento via Google Fonts em `index.html`:

1. **Display Editorial Legível (`Playfair Display` — pesos 600, 700, 800)**
   - Uso: Apenas nos nomes monumentais da capa (`THAISA` / `VINICIUS`), data principal e assinatura do rodapé, garantindo leitura firme e elegante sem hastes ultra-finas que prejudicam telas comuns.
2. **UI & Títulos Modernos (`Plus Jakarta Sans` — pesos 400, 500, 600, 700, 800)**
   - Uso: Citações, títulos de seção, títulos de cards de presentes/hospedagens, corpo de texto, botões, formulários e painel `/admin`.
   - `line-height: 1.6` para leitura confortável em mobile.
3. **Micro-tipografia Técnica (`JetBrains Mono` — pesos 400, 500, 600)**
   - Uso: Metadados editoriais (`EDIÇÃO 2027 — 20·08·2027`), cronômetro (com `tabular-nums`), preços, códigos de convite, `txid` do Pix, distâncias e rótulos de seção em caixa alta.

### Identidade / Logotipo Oficial Adaptável (`src/components/BrandLogo.tsx`)
Utiliza **literalmente a arte original** enviada pelos noivos (`2.png` e `3.png`), extraída com fundo 100% transparente e recorte preciso em `public/images/logo-crest.png` (`1476×1476`) e `public/images/logo-monogram.png` (`1380×816`), aplicada via `mask-image` para se adaptar sem perder nenhum traço a todas as etapas do projeto:
- `variant="monogram"`: Monograma original `T V` com arabescos — usado na **Navbar**, **divisores editoriais de seção**, **páginas internas** e **marcas d'água**.
- `variant="crest"`: Brasão circular original (`THATA & VINI · 20.08.27`) — usado no **selo 3D do Hero**, **Footer**, **favicon**, **login `/admin`** e **modal Pix**.
- Tons adaptáveis (`tone`): `ink` / `editorial` (`#0D0D0F`, preto tinta limpo sem rosa), `light` (`#FFFFFF` para fundos escuros) e `monochrome`.

### Escala Tipográfica (Fluida com `clamp`)
- **Hero Monumental**: `clamp(3.25rem, 11vw, 9.5rem)` (`Bodoni Moda`)
- **H1 Página**: `clamp(2.25rem, 5vw, 4.25rem)` (`Bodoni Moda`)
- **H2 Seção**: `clamp(1.75rem, 3.2vw, 2.75rem)` (`Bodoni Moda`)
- **H3 Card**: `1.125rem` – `1.25rem` (`Plus Jakarta Sans`, semibold)
- **Body**: `1rem` (`Plus Jakarta Sans`)
- **Meta / Eyebrow**: `0.75rem` (`JetBrains Mono`, uppercase, `tracking-[0.18em]`)

---

## 4. Linguagem 3D, Profundidade & Iluminação de Estúdio

O efeito 3D deve ser **sofisticado, leve e fluido (60fps no celular)** — sem pesar o carregamento do GitHub Pages:

1. **Composição em Camadas (Hero 3D Editorial)**:
   - **Camada 0 (Fundo)**: Canvas cinza claro/branco com gradiente radial suave de estúdio + *floor glow* difuso em **Fúcsia + Laranja** sob o eixo central.
   - **Camada 1 (Tipografia Monumental)**: `THAISA` e `VINICIUS` ocupando a largura da tela em `Bodoni Moda`, posicionados parcialmente atrás/ao lado do quadro central.
   - **Camada 2 (Foco Central 3D)**: **Dois personagens 3D exclusivos de Thaisa & Vinicius em estilo Funko Pop colecionável** (cabeça oversized quadrada-arredondada, olhos pretos redondos brilhantes de vinil, trajes editoriais modernos com toques de fúcsia e laranja), flutuando sobre o plano central com perspectiva 3D interativa no mouse (`perspective(1200px)`) e *floor glow* colorido realista sob os pés.
   - **Camada 3 (Objetos Flutuantes Sutis)**: 1 a 2 elementos 3D minimalistas leves (ex: esfera/anel gloss em CSS/SVG 3D ou selo circular flutuante da data `23·03·26` com brilho especular e flutuação suave de 6s).
2. **Cartões Táteis (Cards de Presentes & Hospedagem)**:
   - Superfície `#FFFFFF` sobre fundo `#F5F5F7`, borda `1px solid #E4E4E9`, raio `20px`.
   - Ao passar o mouse: elevação sutil (`translateY(-4px)`), micro-inclinação 3D opcional em desktop e halo discreto fúcsia/laranja.
3. **Respeito a Acessibilidade**:
   - Todo movimento respeita `prefers-reduced-motion: reduce`.

---

## 5. Grid, Layout & Navegação

- **Container Principal**: `max-w-7xl` (`1280px`) com padding horizontal `px-5 sm:px-8 lg:px-12`.
- **Ritmo Vertical**: Seções amplas (`py-20 lg:py-32`) separadas por respiro generoso ou divisores hairline `1px` numerados estilo editorial (`01 / O EVENTO`, `02 / DRESS CODE`, `03 / PRESENTES`, `04 / HOSPEDAGEM`).
- **Header Flutuante Minimalista**:
  - Fixo no topo com *glassmorphism* branco (`bg-white/80 backdrop-blur-md border-b border-zinc-200/70`).
  - Esquerda: Monograma editorial `T&V` + `2026` (mono).
  - Centro/Direita: Links limpos (`Início`, `Presentes`, `Hospedagem`, `Recados`) + **Botão Pill Laranja** `Confirmar Presença →` (`/rsvp`).
  - Mobile: Menu drawer minimalista em tela cheia com tipografia grande Vogue e links diretos.
- **Fotografia**:
  - Fotos do casal (`header_cover.jpg` e `text_image.jpg`) são **retratos verticais**: usar sempre proporções `3:4` ou `4:5` (`aspect-[3/4]`, `object-cover`) para valorizar o enquadramento editorial sem cortes estranhos.

---

## 6. Padrões de Componentes

### Botões
- **Primary Pill (CTA Principal)**: Fundo Laranja `#FF5500`, texto branco, `rounded-full`, padding generoso (`px-6 py-3`), seta `→` animada no hover, sombra colorida sutil.
- **Accent Pill (Destaque Fúcsia)**: Fundo Fúcsia `#E60067`, texto branco, `rounded-full` — usado em ações de destaque (ex: "Presentear", "Já fiz o Pix").
- **Secondary Editorial**: Fundo transparente/branco, borda `1px solid #0D0D0F`, texto `#0D0D0F`, `rounded-full`; hover inverte para `#0D0D0F` com texto branco.

### Badges & Etiquetas
- Formato pill fino (`rounded-full px-3 py-1`), fonte `JetBrains Mono` `11px` uppercase:
  - Disponível: fundo `#F5F5F7`, texto `#0D0D0F`
  - Em cotas: fundo `#FFF0F6`, texto `#E60067`
  - Presenteado / Esgotado: fundo `#EBECEF`, texto `#8E8E98`

### Modal Pix (Cartão de Presente)
- Modal limpo em branco puro (`rounded-3xl`), sombra profunda, topo com gradiente fino Fúcsia → Laranja (`3px`).
- QR Code centralizado em moldura branca limpa (garantindo leitura instantânea por câmera de celular), valor fixo em destaque (`tabular-nums`), banco configurado (`Nubank` ou `Inter`), botão **"Copiar Pix (Copia e Cola)"** com feedback imediato e fluxo claro para **"Já fiz o Pix"** (nome + recado).

### Painel `/admin`
- Mesma linguagem minimalista (branco + cinza claro + fúcsia/laranja nos indicadores), priorizando **alta densidade legível**, tabelas limpas, filtros rápidos e cartões de métricas com números em `JetBrains Mono`.

---

## 7. Blueprint das Páginas

1. **Home (`/`)**:
   - **Hero Vogue 3D**: Barra superior + `THAISA` / Retrato 3D flutuante (`header_cover.jpg`) com floor glow fúcsia-laranja / `VINICIUS` + selo flutuante `23·03·26` + rodapé do hero com contagem regressiva monoespaçada e pill CTA `Confirmar Presença →`.
   - **01 / Manifesto & Nossa História**: Layout assimétrico editorial (texto à esquerda com citação em `Bodoni Moda` itálico + foto `text_image.jpg` em moldura `3:4` à direita).
   - **02 / O Grande Dia (Data, Local & Dress Code)**: Card arquitetônico com data, horário, endereço completo, botões **Google Maps** e **Waze**, e bloco visual interativo da **paleta do Dress Code** (mostrando as cores vivas em esferas/swatches 3D sutis).
   - **03 / Prévia de Presentes**: 3–4 destaques em grid editorial com botão para `/presentes`.
   - **04 / Prévia do Mural de Recados + CTA RSVP**: Cartões de recados aprovados + chamada final de alto impacto.
2. **RSVP (`/rsvp`)**: Experiência focada em 2 passos (buscar por nome ou código → cartões individuais por membro da família com toggles Confirmar/Recusar + restrição alimentar + música).
3. **Presentes (`/presentes`)**: Filtros pill por categoria, grid 3 colunas de cards táteis, barra de progresso gradiente Fúcsia→Laranja para cotas, card especial de "Valor Livre" e Modal Pix EMVCo.
4. **Hospedagem (`/hospedagem`)**: Cards editoriais de hotéis/pousadas com foto, badge de distância, faixa de preço, cupom copiável em 1 clique e botão de reserva.
5. **Recados (`/recados`)**: Formulário minimalista de envio + grade masonry/editorial com recados aprovados.

---

## 8. Anti-Padrões (O que NÃO fazer)

- ❌ **Nada de clichês genéricos de casamento**: sem fontes cursivas ilegíveis de convite barato, sem florais clipart, sem fundos bege lavado sem contraste.
- ❌ **Nada de arco-íris desordenado**: Fúcsia e Laranja são protagonistas sobre branco e cinza claro — nunca misturar com outras cores aleatórias de acento.
- ❌ **Nada de 3D pesado que trava celular**: evitar cenas WebGL pesadas desnecessárias; priorizar composição em camadas, CSS 3D/Framer Motion com aceleração de GPU (`transform`, `opacity`) e brilho de estúdio leve.
- ❌ **Nada de cortar cabeças nas fotos**: sempre respeitar o enquadramento vertical (`3:4` / `4:5`) e `object-cover object-top` quando necessário.
