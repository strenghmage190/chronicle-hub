# Reverse Engineering Spec — `https://erpg.app/pt/` (Mini Kraken)

**URL analisada:** `https://erpg.app/pt/`\
**Título:** `Mini Kraken | Mais aventura na sua mesa de RPG`\
**Coleta via:** Chrome DevTools Protocol (CDP) em `1440×900` (desktop) e `390×844` (mobile) + emulação `prefers-color-scheme`.

---

## 1. Stack, Arquitetura e Tema

- **Renderização e Framework:** SPA Vite com pré-renderização/hidratação (`data-erpg-render-mode="hydrate"`), roteamento modular e ponte `.webmcp/bridge.js`.
- **CSS Architecture:** Tailwind CSS v4 organizado em `@layer properties, theme, base, components, utilities`, combinado com folhas de estilo modulares por componente (`Home-*.css`, `CampaignJourneySection-*.css`, `LandingFeaturesGrid-*.css`, `FaqSection-*.css`, etc.).
- **Transições Nativas:** Uso da **CSS View Transitions API** com grupos nomeados (`::view-transition-group(.erpg-route-fade)`, `.erpg-content-reveal`, `erpg-sheet-mode`, `erpg-support-banner`) usando `--erpg-view-transition-duration: .24s` e `cubic-bezier(.4, 0, .2, 1)`.
- **Tema Travado (Dark-First):** `html[data-theme="erpg-dark"][data-accent="red"]`. Testado com `emulateMedia({ colorScheme: "light" })` e `"dark"` — ambos retornaram `rgb(8, 7, 13)` (`#08070d`) e `rgb(244, 247, 252)` (`#f4f7fc`).
- **Tipografia Self-Hosted:**
  - Display: `"Space Grotesk"` (`500`, tracking `-0.045em` a `-0.065em`, line-height `1.04–1.08`)
  - Body/UI: `"Hanken Grotesk"` (`400`/`600`, `16px/24px`)
  - Mono: `"Space Mono"` (`700`)

---

## 2. Arquitetura de Seções (Desktop `1440px`, altura hidratada `10866px`)

1. **Top Navbar (`76px` de altura):**
   - Logo `MINI KRAKEN ELECTRONIC RPG` + gatilhos ghost (`JOGAR`, `GUIAS`, `FERRAMENTAS`, `COMUNIDADE`), seletor de idioma (`PORTUGUÊS`) e CTA `ENTRAR`.
   - Mega-menus (`public-nav-menu`) usando **CSS Container Queries**: `@container public-nav-tile (width <= 14rem)` reduz a opacidade da arte decorativa (`opacity: .12`) e expande o texto.
2. **Floating Sticky Bar (`.landing-sticky-bar`):**
   - Fixa no topo (`z-index: 40`), inicialmente oculta (`opacity: 0; translate: 0 -.75rem`).
   - Ao rolar além do hero, recebe `data-visible="true"`, revelando uma barra flutuante (`max-width: 44rem`) com `backdrop-filter: blur(12px)` e `color-mix(in srgb, var(--surface-1) 82%, transparent)`.
3. **Hero (`844px`) + Guided Product Stage (`.landing-product-stage`):**
   - H1 (`61.92px / 64.4px`, tracking `-4.02px`): *"Sua mesa de RPG em qualquer lugar."*
   - CTA primário carmesim (`#e60049`) com **diagonal sheen** (`::before` inclinado `-15deg` que varre `translate(0) -> translate(400%)` no hover) + elevação `translateY(-3px) scale(1.025)` e `--shadow-glow`.
   - Palco 16:10 (`.landing-product-stage[data-guided="true"]`) com `perspective: 1400px` e `position: sticky`, exibindo showreel `600p24.webm`.
4. **Comunidades Showcase (`674px`):**
   - H2 (`48px`): *"Comunidades que já jogam com a Kraken."* com grid de cards de parceiros/comunidades (`Taverna da Kraken`, `Jambo Editora`, `Insurgentes RPG`, `Torre Espiral`, `PlayRay`).
5. **Jornada da Campanha (`#campaign-journey`, `4852px` de trilha):**
   - Cabeçalho centralizado (`H2 40px`) + barra de abas em pílula de vidro (`backdrop-filter: blur(12px)`, `border-radius: 999px`) com 6 abas: `Personagens`, `Aventuras`, `Mundos`, `Mesa virtual`, `Quadro investigativo`, `Handouts`.
   - Indicador deslizante (`.tabs__indicator`) com gradiente vertical no accent e `inset 0 1px 0` sutil.
   - Painel em 2 colunas (`0.78fr / 1.22fr`) com arte flutuante ao redor do preview: capas de sistema rotacionadas (`-12deg`, `-3deg`, `+11deg`) e retrato de personagem (`-8deg`) com animação contínua `@keyframes journey-character-object-drift` (`8s ease-in-out infinite`, `translateY(-8px)` + `+2deg`).
6. **Bento Features Grid (`.landing-features__grid`, `1661px`):**
   - CSS Grid de **12 colunas** (`gap: 1rem`, `max-width: 78rem`):
     - `data-size="wide"` → `grid-column: span 7`
     - `data-size="tall"` → `grid-column: span 5`
     - Padrão → `grid-column: span 4`
     - `data-size="full"` → `grid-column: 1 / -1`
   - Mídia 16:10 com máscara inferior em gradiente (`linear-gradient(to top, var(--surface-1), transparent)`).
   - Hover sem deslocamento vertical (`transform: none`), destacando apenas `border-color: color-mix(in srgb, var(--accent) 60%, var(--line))` e `--shadow-raised`.
7. **Seção Mobile (`.landing-mobile`, `570px`):**
   - Painel em `--surface-3` (`#1d1a2a`) com fundo animado `.landing-mobile-books`: cena 3D inclinada (`transform: perspective(60rem) rotateX(24deg) rotateY(-16deg) rotate(-20deg)`) contendo fileiras de capas em marquee infinito (`cover-marquee-loop`, `40s * 3`), coberta por gradiente `105deg` que preserva legibilidade do texto à esquerda.
8. **Painel Discord (`.landing-discord`, `659px`):**
   - Grid `0.85fr / 1.15fr` em `--surface-1` com botão em `#5865f2` (`--discord`).
9. **FAQ Accordion (`1056px`):**
   - Cards em `--surface-3` que mudam para `--surface-4` no hover ou `data-state="open"`.
   - Expansão fluida sem JS de altura: `grid-template-rows: 0fr -> 1fr`, `opacity: 0 -> 1`, chevron `rotate(180deg)` e resposta `translateY(-0.25rem -> 0)`.
10. **Footer (`550px`):**
    - 5 colunas (`EXPLORAR`, `FERRAMENTAS`, `APPS E INTEGRAÇÕES`, `SOBRE`, `LEGAL`) em `--surface-0`.

---

## 3. Breakpoints, Mobile (`390px`) e Acessibilidade

- **Mobile (`390×844`):** `scrollWidth = 390` (zero overflow horizontal), H1 escala de `61.92px` para `41.6px` (`line-height: 43.26px`), header `76px` com botão de menu mobile.
- **Media Queries observadas:** `width <= 64rem` (1024px), `<= 48rem` (768px), `<= 767px`, `<= 40rem` (640px), `<= 30rem` (480px), `(hover: hover) and (pointer: fine)`, `(pointer: coarse)` (substitui `scale(.97)` por `opacity: .8` no toque).
- **Acessibilidade:** Suporte explícito a `prefers-reduced-motion: reduce`, `html[data-accessibility-reduce-motion=true]` e `@media (forced-colors: active)`.

---

## 4. Resumo de Assets de Rede Observados

- **Fontes WOFF2:** `/fonts/arcane/hanken-grotesk.woff2`, `/fonts/arcane/space-grotesk.woff2`, `/fonts/arcane/space-mono-700.woff2`.
- **Vídeos WebM 24fps:** `apresentacao-landing-16x10-600p24.webm`, `personagens-ordem-editor-nomes-landing-16x10-400p24.webm`, `aventura-landing-16x10-400p24.webm`, `vtt-3d-landing-16x10-400p24.webm`, `vtt-2d-landing-16x10-400p24.webm`, `quadro-investigativo-sem-legendas-landing-16x10-400p24.webm`, `ficha-edicao-landing.webm`.
- **SVGs de plataforma:** `/images/brands/linux.svg`, `/images/brands/google-play.svg`.
