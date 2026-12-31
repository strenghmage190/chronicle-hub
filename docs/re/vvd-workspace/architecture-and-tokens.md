# Architecture & Design Tokens — `vvd.world` Studio (Quill + Timeline + Global Shell)

> **Fonte dos dados:** tokens reais extraídos do `<head>` e `<body>` da sessão autenticada do `vvd.world` + inspeção visual das capturas de tela (Quill e Timeline). *(Nota: o `chrome-devtools-mcp` não estava conectado nesta sessão, então valores dinâmicos de eventos internos não medidos diretamente foram marcados como observados visualmente.)*

---

## 1. Paleta Exata & Variáveis CSS (`:root` / Tema do Mundo)

### Fundo Atmosférico & Superfícies Translúcidas
| Token | Valor Real Extraído | Uso |
| :--- | :--- | :--- |
| `--bg-color` | `#09090b` | Base do wallpaper desfocado |
| `--bg-blur` (backdrop) | `109px` (`scale: 1.6`) | Desfoque da imagem de fundo do mundo |
| `--bg-overlay` | `color-mix(in srgb, var(--bg-color) 35%, transparent)` | Escurecimento sobre o wallpaper |
| `--color-panel-bg` | `color-mix(in oklch, #020100 60%, transparent)` | Fundo principal dos painéis (60% opaco) |
| `--color-popover-bg` | `color-mix(in oklch, #020100 60%, transparent)` | Menus e popovers |
| `--card` / `--bg-muted` | `#050200` / `#020100` | Superfície de cards internos |
| `--popover` | `#2f2110` | Superfície elevada sólida |
| `--secondary` / `--item-hover` | `#443423` | Hover de itens e botões secundários |
| `--accent` / `--item-selected` | `#281a09` | Item selecionado |
| `--btn-default-bg` / `--btn-default-text` | `#c7aa8a` / `#000000` | Botão primário quente |

### Alphas Neutros & Hairlines
| Token | Fórmula |
| :--- | :--- |
| `--neutral-a1` .. `--neutral-a6` | `color-mix(in oklab, var(--foreground) 3% | 5% | 7% | 8% | 14% | 18%, transparent)` |
| `--border` / `--divider` / `--surface-inset` | `var(--neutral-a4)` (`8%`) |
| `--border-strong` / `--glass-edge-panel` | `var(--neutral-a5)` (`14%`) |

### Sombras & Luz Superior (`Inset Highlight`)
| Token | Valor Real |
| :--- | :--- |
| `--shadow-panel` | `inset 0 1px 0 rgb(255 255 255 / 0.04), 0 4px 12px -8px rgb(0 0 0 / 0.6)` |
| `--shadow-raised` | `inset 0 1px 0 rgb(255 255 255 / 0.05), 0 8px 20px -10px rgb(0 0 0 / 0.65), 0 2px 6px -4px rgb(0 0 0 / 0.5)` |
| `--shadow-control` | `0 1px 2px -1px rgb(0 0 0 / 0.45)` |

### Tipografia & Escala do Shell
- **`--font-heading` / `--font-display`:** `"EB Garamond", ...`
- **`--font-body` / `--font-sans`:** `"Eczar", ...` (ProseMirror / Tiptap no editor)
- **Tab bar tokens:** `--tab-bar-height: 1.875rem` (small) / `2.25rem` (medium) / `2.625rem` (large), `--tab-bar-control-size: 1.5rem`, `--tab-bar-font-size: 0.75rem`, `--rail-w: 2.5rem` (`40px`).

---

## 2. Mapa de Componentes & Estado

### A. Global Shell
- **Backdrop Layer (`z-0`):** `div[data-world-bg="base"]` com imagem `scale(1.6)` + `blur(109px)` + overlay 35% + textura grain opcional.
- **Left Workspace Rail (`#workspace-rail`):** largura `0` (oculto) ou `--rail-w` (`40px`), transição `400ms cubic-bezier(0.32, 0.72, 0, 1)`.
- **Top Tab Bar:** seletor do mundo (`aasdasd`), botões de módulo (`Quill`, `W`, `Timeline`, `+`) e utilitários à direita (`Feedback`, rádio, relógio).

### B. Tela 1 — Quill (`3-Pane Collapsible Studio`)
1. **Esquerda (Capítulos):** card do livro (`asdsadasdsa · 1 chapter`) + botão recolher (`[|<-]`), lista numerada em algarismos romanos (`I Chapter 1`) e `+ New chapter` fixo na base.
2. **Centro (Manuscrito):**
   - Barra superior: `Draft 1 ▾` à esquerda, `...`, foco e `×` à direita.
   - Cabeçalho: `CHAPTER ONE` (subtítulo acima), `Chapter 1` (`EB Garamond`) + divisor SVG ornamental curvo.
   - Dropzone tracejado `Add a header image` (`border: 1px dashed var(--neutral-a5)`).
   - Barra de formatação flutuante (`T | B I U | listas/citação/alinhamento | imagem | timer`).
   - Editor ProseMirror (`white-space: pre-wrap`, sem borda de caixa) + **Dock inferior flutuante** (`Editing ▾ | Edit | Sound | Style | Publish`).
3. **Direita (Inspetor):** abas por ícone no topo + 3 cards empilhados: **`In this chapter`** (cards detectados), **`Mood board`** (dot-grid `radial-gradient` + área de drop) e **`Chapter notes`**.

### C. Tela 2 — Timeline + Explorador de Documentos
1. **Sidebar de Documentos:** abre como drawer/painel à esquerda com busca+filtro (`Pesquisar documentos...`), árvore (`New Map`, `New Timeline`, `+ New document`) e dock inferior de criação rápida.
2. **Canvas da Timeline:**
   - Fundo pontilhado (`radial-gradient(var(--neutral-a4) 1px, transparent 1px)` em grid `24px`).
   - Viewport transformável (`transform: translate(x, y) scale(zoom)`) para pan/zoom suave, eixo horizontal `1500–1900`, controles verticais de zoom à direita (`+`, `-`, fit) e dock inferior flutuante (`Selecionar`, `Mover`, `+ Add`, `Filtros`, `Configurações`, `Linha do tempo | Calendário`).
