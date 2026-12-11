---
name: chronicle-ui
description: Implementar ou revisar interfaces do Chronicle Hub em TSX e CSS usando os componentes das fichas, os temas do RPG, tokens de geometria e a galeria /devkit.
---

Antes de mudar TSX ou CSS de interface, leia o `DESIGN.md` na raiz do checkout.
Escolha um dos quatro shells e procure a peça no mapa de reuso. Consulte os módulos de `src/styles/` (importados por `src/app/globals.css`) e a folha dedicada do sistema (`v5-hunger-sheet.css`, `v20-codex-sheet.css`, `ordem-sheet.css`, `assim-sheet.css`, `generic-sheet.css`).
Para um sistema específico, use Copiar spec e procure o símbolo no Asset Browser de `/devkit`. Importe o componente de produção e mantenha dados de demonstração locais.
Use os tokens de geometria do tema (`--radius-card`, `--radius-control`, `--radius-badge`), botões canônicos (`.btn-accent`, `.btn-ghost-glass`, `.btn-danger`, `.lotm-btn-gold`, `.ordem-tactical-btn`), `text-[var(--accent-foreground)]` sobre `bg-[var(--accent)]`, `.chronicle-scroll`, `.chronicle-progress` e o contrato `[data-fx="off"]` de modo foco.
Confira a lista negra do `DESIGN.md`. Valide o componente a 375 px, com foco por teclado e nos estados relevantes do seletor de estresse.
Se mudar o contrato compartilhado, atualize o exemplo vivo e a seção correspondente do `DESIGN.md`. Rode `npx vitest run src/lib/designGuard.test.ts` para verificar as sete regras automatizadas.
