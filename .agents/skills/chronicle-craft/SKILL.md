---
name: chronicle-craft
description: Planeja, projeta e implementa telas, fichas, Escudo do Mestre, modais, barras de recurso, temas e CSS do Chronicle Hub com direção de arte de RPG por sistema, reutilizando os componentes e assets oficiais de DESIGN.md e /devkit.
---

# Chronicle Craft

Use este fluxo sempre que criar ou refatorar UI ou CSS do Chronicle Hub. [DESIGN.md](../../../DESIGN.md) é a fonte única da verdade para o contrato visual, `src/styles/` define os tokens reais importados por `src/app/globals.css`, as fichas têm folhas dedicadas (`v5-hunger-sheet.css`, `v20-codex-sheet.css`, `ordem-sheet.css`, `assim-sheet.css`, `generic-sheet.css`) e `/devkit` mostra o contrato aplicado ao vivo.

## 1. Inventário rápido (antes de inventar)

1. Siga o [AGENTS.md](../../../AGENTS.md): crie uma branch a partir da `main` antes de editar e consulte `CONTEXTO.md`.
2. Consulte a seção 5 de `DESIGN.md` (Mapa de reuso) e localize as peças em `graphify-out/GRAPH_REPORT.md` / `graphify-out/graph.json`. Abra apenas os arquivos relevantes.
3. Confira o catálogo oficial de assets do sistema ativo (`beyondersAssets.ts`, `wodAssets.ts`, `assimilacaoArt.ts`, `ordemAssets.ts`) e valide caminhos no Asset Browser de `/devkit`.
4. Cheque riscos de dados/segurança do módulo: updates granulares (nunca sobrescrever `systemData` inteiro), isolamento de `secrets` / `npcStatblocks` / `npcDetails` e `isStoryteller = false` em telas de projeção/TV (`/display`).

## 2. Conceito visual e plano curto (pensar antes de codar)

Antes de editar múltiplos arquivos, apresente um **plano curto (6 a 10 linhas)** com as decisões abaixo.

- **Shell oficial** (seção 1 de `DESIGN.md`) adequado à tarefa;
- **Metáfora visual e continuidade Wizard → Ficha do sistema ativo:**
  - **Ordem Paranormal:** Dossiê físico Ordo Realitas sobre `ordo-desk.webp`, orelha de pasta (`.ordem-folder-tab`), clipe de latão no retrato 3×4 (`.ordem-brass-clip`), carimbos inclinados (`.ordem-status-stamp`), tipografia `--font-typewriter` / `--font-signature` e toggle **Ardósia / Papel Manila** (`[data-paper="manila"]`).
  - **Vampiro V5:** Horror editorial, arco gótico (`.rpg-portrait`), Polaroids em Pilares & Convicções, lacre `.v5-ritual-btn` e vinheta de Fome controlada por `[data-fx="off"]`.
  - **Vampiro V20:** Códice Clássico 20 Anos com marca d'água Ankh, moldura dupla `.v20-panel` e grade clicável `.v20-blood-pip`.
  - **Assimilação:** Diário de campo pós-colapso orgânico (`.assim-paper-surface`, `.assim-field-tape`, sem `emerald-*` neon).
  - **Beyonders:** Grimório astronômico vitoriano, Carta de Tarô e latão envelhecido (`#c89b3c` / `#ebd089`).
  - **Sistema Livre:** Geometria e material adaptativos ao tema ativo (`obsidian`, `dark-fantasy`, `cyber-noir`).
- **Hierarquia:** destaque primário em jogo, detalhes no Inspector e campos reservados ao Modo Edição.

Se houver bifurcação real de UX ou regra que mude a estrutura, faça **até três perguntas objetivas, cada uma com uma recomendação** antes de codar.

## 3. Execução padrão Chronicle Hub (anti-slop)

- **Geometria dirigida por tema:** use `rounded-[var(--radius-card)]`, `rounded-[var(--radius-control)]` e `rounded-[var(--radius-badge)]` (definidos por `[data-theme]` em `src/styles/tokens-themes.css`). **Proibido `rounded-2xl` genérico** em Ordem, Vampiro, Assimilação e Cyber-Noir.
- **Botões canônicos e blindagem Tailwind v4:** nenhum `<button>`, `<select>` ou `<input>` pode ficar pelado ou cru. Use `.btn-accent` (primária), `.btn-ghost-glass` (secundária), `.lotm-btn-gold` (Beyonders), `.btn-danger` (destrutiva), `.ordem-tactical-btn` (tática Ordem), `.v5-ritual-btn` (lacre V5), `.input-dark`, `.rpg-panel` + `.rpg-corner` e `.lotm-arena-scope` (Arena Beyonders). Sempre use `text-[var(--accent-foreground)]` sobre `bg-[var(--accent)]` (nunca `text-white`). Estados `:disabled` devem permanecer legíveis e o foco deve usar o accent do tema.
- **Tipografia estrita:** `.font-display` em títulos/nomes, `font-sans` em controles, `.font-mono-num` em números/frações/dados (usando `var(--font-jetbrains)` — **proibido `var(--font-mono)`**) e `.rpg-prose` em textos narrativos. **Proibido `font-serif` genérico.**
- **Controles RPG reais e contratos globais:** importe as barras e trackers reais da seção 5 (`StatusBar`, `ResourceBar`, `TugOfWar`, `HealthBands`, `ThreeStateTracker`, `HungerTracker`, `HumanityTracker`). Use `.chronicle-scroll` em painéis roláveis e `.chronicle-progress` (`role="progressbar"`) para barras de progresso. **Proibido `<input type="range">` em recursos RPG, `<progress>` nativo, `background-attachment: fixed`, `crypto.randomUUID()` (use `safeUuid` de `@/lib/utils`) e dados fake hardcoded no `value` (use `placeholder`).**
- **Ergonomia de layout:** use grids simétricos em barras de ação (sem botões órfãos ou rótulos quebrando em 2 linhas) e mantenha um título por bloco e uma única instância de cada ação na barra. Em modais, use `Modal.tsx` com `max-h-[90vh] flex flex-col` e corpo `flex-1 min-h-0 overflow-y-auto` para não cortar em telas `720px`.
- **Mobile (`375px`) e Modo Foco:** `min-w-0` em filhos flex/grid com texto variável, alvos `>= 44×44px`, `pb-24` onde FAB/nav fixa cobrir o rodapé, `loading="lazy"` + dimensões reservadas em galerias com 20+ imagens, animações curtas (`180–300ms`) respeitando `prefers-reduced-motion` e o contrato global `[data-fx="off"]`.

## 4. Gate de qualidade final

Exercite **Normal**, **Texto Longo**, **Vazio**, **Desabilitado** e **Alerta Crítico** a `1280px` e `375px` em `/devkit`. Para modais, confira também se a última ação continua acessível em 1280×720 e 1366×768. Revise contra a Lista Negra da seção 6 de `DESIGN.md` e rode na raiz:

```sh
npx vitest run src/lib/designGuard.test.ts
npm run typecheck
```

O `designGuard.test.ts` valida automaticamente as **7 regras** (UUID, `font-serif`, `emerald-*` em Assimilação, `var(--font-mono)`, `<progress>`, `background-attachment: fixed` e `bg-[var(--accent)]` + `text-white`). Quando alterar a lógica ou a atualização de dados de um sistema, execute também `npx vitest run <teste-do-modulo>` com o caminho do teste afetado.

## Referências Ouro do Projeto

Caminhos relativos à raiz do repositório.

- Tokens, módulos CSS e folhas por ficha — `src/styles/*`, `src/components/character/ordem-sheet.css`, `v5-hunger-sheet.css`, `v20-codex-sheet.css`, `assim-sheet.css`, `generic-sheet.css`.
- Galeria e previews interativos — `src/app/devkit/page.tsx` e `src/components/devkit/*`.
- Diálogos, tokens e classes canônicas — `src/components/ui/Modal.tsx` e `src/styles/controls-modals.css`.
- Criação de personagem Beyonders — em `packages/beyonders-sheet/components/characterCreation/`, consulte `LiveCardSummary.tsx`, `steps/Step5Bloodline.tsx`, `TotemTable.tsx` e `steps/Step9Anchors.tsx`.
- Combate e barras de recurso — `src/components/storyteller/beyonders/BeyondersCombatArena.tsx` e `src/components/live/CombatRoster.tsx`.
- Trackers de Assimilação e composição de ficha — `src/components/character/shared/AssimilationTrackers.tsx` e `src/components/character/shared/SheetCockpitLayout.tsx`.
