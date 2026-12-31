# Engenharia Reversa de UI, CSS e Mecânicas — `erpg.app/pt/` e `vvd.world/`

Artefatos gerados via inspeção real com **Chrome DevTools Protocol (CDP)** (CSS computado, stylesheets completos, `@keyframes`, `@font-face`, container de scroll e emulação desktop `1440×900` + mobile `390×844`).

## Comparativo Rápido

| Aspecto | `https://erpg.app/pt/` (Mini Kraken) | `https://vvd.world/` (vvd) |
| :--- | :--- | :--- |
| **Stack** | Vite SPA + hidratação, Tailwind v4, CSS View Transitions API | React + TanStack Start, Tailwind v4.3.1, Framer Motion |
| **Scroll** | Scroll padrão do documento (`window.scrollY`, `10866px`) | Container interno `div.h-full.overflow-y-auto` (`14034px`, `window.scrollY === 0`) |
| **Tipografia** | Display geométrica (`Space Grotesk`), corpo `Hanken Grotesk`, mono `Space Mono` | Editorial serif (`Arizona Flare`), corpo `Space Grotesk`, UI `Inter`, mono `Geist Mono` |
| **Paleta** | Dark-first `#08070d` + acento carmesim `#e60049` + Discord `#5865f2` | Void `#09090b` + painéis `#18181b` + vidro translúcido e hairlines `8%–14%` |
| **Mecânicas-chave** | Sticky bar, Hero 3D tilt, Sheen diagonal no CTA, Journey Tabs com indicador deslizante, Bento 12-col, Marquee 3D inclinado, FAQ `grid-template-rows` | Emblemas de vidro com shimmer 15s, Stage de ferramentas, Strip de reels 9:16, Atlas `400vh` dirigido por scroll interno, pílulas tintadas |

## Entregáveis

### 1. Mini Kraken (`erpg.app/pt/`)
- Especificação: [`erpg/specs-re.md`](erpg/specs-re.md)
- Tokens & Keyframes: [`erpg/tokens.css`](erpg/tokens.css)
- Protótipo limpo: [`erpg/index.html`](erpg/index.html) · [`erpg/styles.css`](erpg/styles.css) · [`erpg/app.js`](erpg/app.js)

### 2. vvd (`vvd.world/`)
- Especificação: [`vvd-world/specs-re.md`](vvd-world/specs-re.md)
- Tokens & Keyframes: [`vvd-world/tokens.css`](vvd-world/tokens.css)
- Protótipo limpo: [`vvd-world/index.html`](vvd-world/index.html) · [`vvd-world/styles.css`](vvd-world/styles.css) · [`vvd-world/app.js`](vvd-world/app.js)

### 3. vvd Studio Workspace (Editor, Timeline, Quill & Wiki + Inspirações Chronicle Hub)
- Especificação e Blueprint para o Chronicle Hub: [`vvd-workspace/specs-re.md`](vvd-workspace/specs-re.md)
- Tokens: [`vvd-workspace/tokens.css`](vvd-workspace/tokens.css)
- Protótipo interativo 3 em 1 (Quill 3 painéis + Timeline + Wiki Portal): [`vvd-workspace/index.html`](vvd-workspace/index.html) · [`vvd-workspace/styles.css`](vvd-workspace/styles.css) · [`vvd-workspace/app.js`](vvd-workspace/app.js)

## Como visualizar localmente

Você pode abrir qualquer um dos `index.html` diretamente no navegador ou servir `docs/re/` com:

```bash
npx serve docs/re
```
