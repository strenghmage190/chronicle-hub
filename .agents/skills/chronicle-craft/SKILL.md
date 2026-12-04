---
name: chronicle-craft
description: Planeja, projeta e implementa telas e CSS do Chronicle Hub com direção de arte de RPG por sistema, reutilizando os componentes e assets oficiais de DESIGN.md e /devkit
---

# Chronicle Craft

Use este fluxo ao criar ou refatorar UI ou CSS do Chronicle Hub. [DESIGN.md](../../../DESIGN.md) é a fonte única da verdade para o contrato visual. Consulte os componentes em `/devkit` para ver o contrato aplicado.

## 1. Inventário rápido

Siga o [AGENTS.md](../../../AGENTS.md). Leia o índice `CONTEXTO.md` do projeto e consulte a seção 5 de `DESIGN.md` (Mapa de reuso). Localize as peças em `graphify-out/GRAPH_REPORT.md` e confirme os caminhos em `graphify-out/graph.json`. Se o grafo estiver defasado, confira o caminho indicado no contrato. Abra só o componente relevante e o catálogo do sistema indicado na seção 3, como `beyondersAssets.ts`, `wodAssets.ts`, `assimilacaoArt.ts` ou `ordemAssets.ts`. Confira o asset no navegador de acervo de `/devkit`.

## 2. Planejamento visual antes de codar

Escolha o shell da seção 1 pela tarefa do jogador ou mestre. Defina a metáfora visual do sistema ativo e vincule-a a uma peça concreta do acervo, como um arcano de Beyonders ou um dossiê de Ordem. Preserve a paleta do sistema. Misturar paletas e usar estética SaaS genérica são práticas proibidas. Defina a ação principal, os dados que precisam ficar visíveis durante o jogo, os detalhes do Inspector e os campos do Modo Edição. Se uma bifurcação importante de UX ou regra mudar esse plano, pergunte objetivamente antes de editar.

## 3. Execução padrão Chronicle Hub

- Aplique as classes canônicas conforme o papel da peça. Use `.btn-accent` na ação principal, `.btn-ghost-glass` na secundária, `.lotm-btn-gold` no contexto Beyonders e `.btn-danger` em ações destrutivas. Use `.input-dark` nos campos, `.rpg-panel` nos painéis e `.lotm-arena-scope` na Arena Beyonders.
- Siga a tipografia da seção 2 com `.font-display` nos títulos, `font-sans` nos controles, `.font-mono-num` em valores de jogo e `.rpg-prose` no texto de leitura.
- Importe a barra ou o tracker real da seção 5 que representa a mecânica. Use o `Modal.tsx` temático para diálogos e `safeUuid` de `@/lib/utils` para gerar IDs. Em galerias com 20 ou mais peças, use `loading="lazy"` e reserve as dimensões das imagens.
- A 375px, aplique `min-w-0` nos filhos de grid ou flex com texto variável. Garanta alvos de pelo menos 44px por 44px e reserve `pb-24` onde o FAB ou a navegação fixa cobrir a última ação.

## 4. Gate de qualidade final

Exercite **Normal**, **Texto Longo**, **Vazio**, **Desabilitado** e **Alerta Crítico** em `/devkit` a 1280px e 375px. Confira leitura, quebra de texto, foco e acesso à última ação. Revise a mudança contra a Lista Negra da seção 6 de `DESIGN.md`. Na raiz do projeto, rode os dois comandos e confira os resultados.

```sh
npx vitest run src/lib/designGuard.test.ts
npm run typecheck
```

## Referências Ouro do Projeto

Caminhos relativos à raiz do repositório.

- Galeria e previews interativos — `src/app/devkit/page.tsx` e `src/components/devkit/*`.
- Diálogos, tokens e classes canônicas — `src/components/ui/Modal.tsx` e `src/app/globals.css`.
- Criação de personagem Beyonders — em `packages/beyonders-sheet/components/characterCreation/`, consulte `LiveCardSummary.tsx`, `steps/Step5Bloodline.tsx`, `TotemTable.tsx` e `steps/Step9Anchors.tsx`.
- Combate e barras de recurso — `src/components/storyteller/beyonders/BeyondersCombatArena.tsx` e `src/components/live/CombatRoster.tsx`.
- Trackers de Assimilação e composição de ficha — `src/components/character/shared/AssimilationTrackers.tsx` e `src/components/character/shared/SheetCockpitLayout.tsx`.
