# Reverse Engineering Spec — `https://vvd.world/` (vvd)

**URL analisada:** `https://vvd.world/`\
**Título:** `vvd — Worldbuilding Platform for Maps, Wikis & Lore`\
**Coleta via:** Chrome DevTools Protocol (CDP) em `1440×900` (desktop) e `390×844` (mobile) + inspeção do container de scroll interno.

---

## 1. Stack, Arquitetura e Scroll Interno

- **Framework & Bundler:** React + TanStack Start / Vite (`/_start/` chunks, runtime Rolldown), Tailwind CSS v4.3.1 (`@layer properties, theme, base, components, utilities`).
- **Motor de Animação:** Framer Motion (`useScroll`, `useTransform`, `AnimatePresence`) com curvas `linear()` amostradas para física de mola, mais controle adaptativo de GPU (`effects-budget`) e reprodução de vídeo condicionada ao viewport (`viewport-video`).
- **Container de Scroll Interno (Descoberta Crítica):**
  - `window.scrollY` permanece `0` durante toda a navegação.
  - O scroll real acontece em um wrapper interno: `div.h-full.overflow-y-auto.relative` com `scrollHeight: 14034px` e `clientHeight: 900px` (`maxScroll: 13134px`).
- **Tema:** Estética escura atmosférica (`#fafafa` sobre `#09090b` / `#18181b` com vidro translúcido e hairlines de `8%`–`14%`), idêntica em `colorScheme: light` e `dark`.
- **Tipografia:**
  - Display editorial: `"Arizona Flare"` (H1 `50.4px/50.4px`, tracking `-1.26px`; H2 `37.8px/47.25px`; H3 `21px/29.4px`).
  - Corpo / UI: `"Space Grotesk"` e `"Inter"`.
  - Mono: `"Geist Mono"` / `"JetBrains Mono"`.
  - Stacks temáticos de mapa e diário declarados em `:root`: `"IM Fell English"`, `"Cinzel"`, `"EB Garamond"`, `"Alegreya"`, `"Caveat"`, `"Reenie Beanie"`.

---

## 2. Arquitetura de Seções (Desktop `1440px`, altura total `14034px`)

1. **Navbar Flutuante Minimalista (`34px` de altura):**
   - Marca `vvd` à esquerda e links `Pricing`, `Download`, `Fellowship` com opacidade `0.8 -> 1.0` no hover, fundo transparente (`rgba(0,0,0,0)`).
2. **Hero (`min-h-screen`, `900px`):**
   - Vídeo WebM em tela cheia (`hero-all-worlds-1080.webm` no desktop / `hero-all-worlds-mobile.webm` no mobile) com poster WebP.
   - H1 em `Arizona Flare` (`50.4px`): *"The modern storytelling toolkit"*.
   - Emblemas circulares flutuantes em vidro (`.glass`) com brilho diagonal periódico a cada **15s** (`@keyframes _shimmer`, 0%–94% parado, 95%–100% varredura `115deg`).
   - CTA primário claro fosco (`oklab(0.965 0 0 / 0.94)`, `border-radius: 12.6px`): *"Start building - it's free"*.
3. **Feature Showcase (`3655px`):**
   - H2 (`37.8px`): *"Everything you need, in one place"*.
   - 4 estágios com vídeos sob demanda (`1274×759`, MP4 + poster WebP):
     1. *Organize Your World* (`app-organize.mp4`)
     2. *Create Interactive Maps* (`app-maps.mp4`)
     3. *Visualize Connections* (`app-canvas.mp4`)
     4. *Create a Custom Wiki* (`app-wiki.mp4`)
   - Pílulas interativas de módulos (`Timelines`, `Family trees`, `Quill`) com `border-radius: 12.6px`.
4. **Prova Social & Reels (`714px`):**
   - H2 (`37.8px`): *"Join 300,000+ creators telling Fantasy stories"* com gênero dinâmico e faixa horizontal de reels verticais `9:16` (`240×427px` laterais e `254×453px` em destaque central).
5. **Pinned `400vh` World Explorer (`3600px`):**
   - Seção `min-h-[400vh]` com palco `position: sticky` dirigido pelo progresso de scroll do container interno.
   - Alterna entre 4 locais do mundo de exemplo: `Redwake Harbor`, `The Larkspire`, `Harrowdeep`, `Kethvari Outlook` (título em `Space Grotesk` `25.2px/33.6px`).
6. **Final CTA (`#final-cta`, `900px`):**
   - H2 (`31.5px`): *"Ready to get to work?"*.
   - Pílulas de widgets com tintas semânticas (`border-radius: 8.6px`):
     - **5e Character Sheet** (Azul `rgb(96 165 250 / 0.08)` / borda `0.3`)
     - **Travel** (Esmeralda `rgb(52 211 153 / 0.08)` / borda `0.3`)
     - **File Viewer** (Rosa `rgb(244 114 182 / 0.08)` / borda `0.3`)
     - **Spotify** (Laranja `rgb(251 146 60 / 0.08)` / borda `0.3`)
   - Globo giratório `25×25` (`earth-spinning.mp4`).

---

## 3. Breakpoints & Mobile (`390px`)

- **Mobile (`390×844`):** `scrollWidth = 390` (zero overflow horizontal), H1 reduz de `50.4px` para `31.5px` (`line-height: 37.8px`), header `34px` com botão de menu mobile.
- **Media Queries:** `width >= 40rem / 48rem / 64rem / 80rem / 96rem`, `(width < 48rem) and (pointer: coarse)`, `(prefers-reduced-motion: reduce)`, `(forced-colors: active)`.

---

## 4. Resumo de Assets de Rede Observados

- **Fontes:** `arizona-flare-{regular,medium,bold}-latin.woff2`, `arizona-sans-regular-latin.woff2`, `space-grotesk-latin-wght-normal-core.woff2`, `Noto Sans Variable` (Latin/CJK/Thai/Devanagari).
- **Vídeos:** `hero-all-worlds-1080.webm`, `hero-all-worlds-mobile.webm`, `app-{organize,maps,canvas,wiki}.mp4`, `reel-01..11.mp4`, `earth-spinning.mp4`.
