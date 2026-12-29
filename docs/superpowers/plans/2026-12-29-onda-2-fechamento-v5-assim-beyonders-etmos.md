# Onda 2 — Fechamento Criativo de V5, Assimilação, Beyonders e Etmos Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Substituir os `TeamGroupSheet` genéricos restantes por fichas coletivas autorais em **Beyonders** (**Organização / Clube de Tarô**) e **Etmos** (**Santuário**), habilitar criação de personagem em página inteira para **Assimilação** e **Etmos**, e aplicar skins criativas nas superfícies ainda neutras de **V5, Assimilação, Beyonders e Etmos**.

**Architecture:** Estender `src/lib/systems/groupSheet.ts` com contratos tipados e retrocompatíveis para `beyonders` e `etmos` mantendo fallback de `TeamGroupData` legado; habilitar `assimilacao` e `etmos` em `src/app/c/[campaignId]/characters/new/page.tsx` via `WizardShell` `presentation="page"`; e completar o CSS temático das rotas de Compêndio, Wiki, Mapa, Diário/Cronologia e `EtmosMiniSheet`.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript 5.9, CSS com tokens de sistema (`data-system`), Vitest 3.

**Spec:** `docs/superpowers/specs/2026-12-29-chronicle-hub-roadmap-design.md`

## Global Constraints

- **Âncora estética:** em V5, Assimilação, Beyonders e Etmos, todas as fichas coletivas, criações em página inteira e skins de Compêndio/Wiki/Mapa/Diário devem herdar diretamente a vibe da Ficha e do Escudo do Mestre do respectivo sistema.
- Sistema Livre (`generic`) permanece fora de escopo; `TeamGroupSheet.tsx` continua intacto para `generic`.
- Proibições do `DESIGN.md`:
  - **Etmos:** proibido pergaminho europeu, ouro universal, retícula sobre texto ou grau automático por contagem de palavras.
  - **Assimilação:** proibido azul elétrico, ciano sci-fi, `emerald-*` ou brilho neon.
  - **Beyonders:** proibido verde Bootstrap `#28a745` ou botões vermelho-vivo fora de alertas.
  - **V5:** proibir cantos excessivamente arredondados; manter obsidiana, texto de osso e laca carmesim.
- Respeitar `data-fx="off"`, `prefers-reduced-motion`, 320/375/1280 px, alvos >= 44 px e visibilidade pública vs privada na Wiki e Diário.
- Rodar `npm run verify` ao final de cada entrega.

## Review Focus

- Campanha antiga de Beyonders ou Etmos com `groupSheets/main` salvo apenas em `team`: `BeyondersGroupSheet` e `EtmosGroupSheet` devem migrar/ler os campos legados sem sobrescrever ou apagar dados (coberto nas Tasks 1 e 2).
- Troca rápida A (Etmos) → B (Assimilação) → A em `/characters/new`: chave de `Suspense` e `creationDraftKey` deve isolar rascunhos e evitar estado residual de `BrasilVerso` ou `AssimilacaoScenes` (coberto na Task 3).
- Nomes de verbetes ou títulos de cartas longos em `EtmosMiniSheet.tsx` e nas skins de Compêndio/Wiki em `375 px`: sem overflow horizontal nem sobreposição de medalhões/selos (coberto na Task 4).
- NPCs parcialmente revelados e entradas privadas na Wiki de V5 (SchreckNET) e Assimilação: skin não pode expor campos secretos do Mestre na visão do jogador (coberto na Task 5).
- Modo foco (`data-fx="off"`) desligando animações e texturas decorativas sem ocultar valores numéricos ou ações nas novas fichas coletivas e skins (coberto em todas as Tasks e validado via `designGuard.test.ts`).

---

### Task 1: Ficha Coletiva **Organização / Clube de Tarô** de Beyonders

**Files:**
- Create: `src/components/group/BeyondersGroupSheet.tsx`
- Create: `src/components/group/beyonders-group.css`
- Modify: `src/lib/systems/groupSheet.ts`
- Modify: `src/components/group/GroupSheetHub.tsx:530-555`
- Test: `src/lib/systems/groupSheet.test.ts`

**Interfaces:**
- Consumes: `GroupSheetData`, `TeamGroupData`, `BEYONDERS_TAROT_DECK`, `getPathwaySymbolSrc`.
- Produces: `BeyondersOrgData` + `normalizeBeyondersGroupData(sheet: GroupSheetData): BeyondersOrgData` em `src/lib/systems/groupSheet.ts`, e `BeyondersGroupSheet` conectado no `GroupSheetHub.tsx`.

- [ ] **Step 1: Escrever teste falhando em `src/lib/systems/groupSheet.test.ts`**

Testar que `normalizeBeyondersGroupData` preserva membros/notas de `team` legado e inicializa assentos de Tarô com codinome e arcano sem mutar o objeto original.

- [ ] **Step 2: Rodar teste para confirmar falha**

Run: `npx vitest run src/lib/systems/groupSheet.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementar `BeyondersOrgData`, `BeyondersGroupSheet.tsx` e `beyonders-group.css`**

Estética vitoriana, latão (`#c89b3c`), névoa prateada e medalhões de Caminho; assentos do Clube de Tarô, sede, artefatos selados coletivos e registros de reunião; conectar em `GroupSheetHub.tsx` para `system === "beyonders"`.

- [ ] **Step 4: Rodar testes e `npm run verify`**

Run: `npx vitest run src/lib/systems/groupSheet.test.ts && npm run verify -- src/lib/systems/groupSheet.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/group/BeyondersGroupSheet.tsx src/components/group/beyonders-group.css src/lib/systems/groupSheet.ts src/components/group/GroupSheetHub.tsx src/lib/systems/groupSheet.test.ts
git commit -m "feat(beyonders): cria ficha coletiva Organizacao e Clube de Taro"
```

---

### Task 2: Ficha Coletiva **Santuário** de Etmos

**Files:**
- Create: `src/components/group/EtmosGroupSheet.tsx`
- Create: `src/components/group/etmos-group.css`
- Modify: `src/lib/systems/groupSheet.ts`
- Modify: `src/components/group/GroupSheetHub.tsx:530-555`
- Test: `src/lib/systems/groupSheet.test.ts`

**Interfaces:**
- Consumes: `GroupSheetData`, `TeamGroupData`, `CharacterData[]`.
- Produces: `EtmosSanctuaryData` + `normalizeEtmosGroupData(sheet: GroupSheetData): EtmosSanctuaryData` e `EtmosGroupSheet` em `GroupSheetHub.tsx` quando `system === "etmos"`.

- [ ] **Step 1: Escrever teste falhando para `normalizeEtmosGroupData` em `groupSheet.test.ts`**

- [ ] **Step 2: Rodar teste para confirmar falha**

Run: `npx vitest run src/lib/systems/groupSheet.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementar `EtmosSanctuaryData`, `EtmosGroupSheet.tsx` e `etmos-group.css`**

Estética lambe-lambe/cordel/estêncil (asfalto anil, tinta de ipê `#f2b830` e urucum); rank do Santuário, portais e encantamentos locais, reservas compartilhadas e oradores vinculados.

- [ ] **Step 4: Rodar testes e `npm run verify`**

Run: `npx vitest run src/lib/systems/groupSheet.test.ts && npm run verify -- src/lib/systems/groupSheet.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/group/EtmosGroupSheet.tsx src/components/group/etmos-group.css src/lib/systems/groupSheet.ts src/components/group/GroupSheetHub.tsx src/lib/systems/groupSheet.test.ts
git commit -m "feat(etmos): cria ficha coletiva Santuario em estetica mural e cordel"
```

---

### Task 3: Criação em página inteira para **Assimilação** e **Etmos**

**Files:**
- Modify: `src/components/character/CharacterCreationWizard.tsx` (`supportsCreationPage`, exportar `AssimilacaoWizard` e `EtmosWizard`)
- Modify: `src/app/c/[campaignId]/characters/new/page.tsx`
- Modify: `src/components/character/wizard/AssimilacaoWizardSteps.tsx` (suporte a `presentation?: "page" | "dialog"`)
- Modify: `src/components/character/etmos/Wizard.tsx` (suporte a `presentation?: "page" | "dialog"`)
- Test: `src/components/character/wizard/ordemRouteCreation.test.ts` (ou renomear para `creationRoutes.test.ts`)

**Interfaces:**
- Consumes: `supportsCreationPage(system)` em `CharacterCreationWizard.tsx`, `WizardShell` (`presentation="page"`).
- Produces: criação em página inteira para `"assimilacao"` e `"etmos"` via `/c/[campaignId]/characters/new`, mantendo `?modo=rapida` e compatibilidade do modo modal no Escudo.

- [ ] **Step 1: Atualizar teste falhando em `creationRoutes.test.ts` exigindo `supportsCreationPage("assimilacao") === true` e `supportsCreationPage("etmos") === true`**

- [ ] **Step 2: Rodar teste para confirmar falha**

Run: `npx vitest run src/components/character/wizard/ordemRouteCreation.test.ts`
Expected: FAIL.

- [ ] **Step 3: Habilitar `assimilacao` e `etmos` em `CharacterCreationWizard.tsx`, `new/page.tsx`, `AssimilacaoWizardSteps.tsx` e `etmos/Wizard.tsx`**

- [ ] **Step 4: Rodar testes e `npm run verify`**

Run: `npx vitest run src/components/character/wizard/ordemRouteCreation.test.ts && npm run verify`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/character/CharacterCreationWizard.tsx src/app/c/[campaignId]/characters/new/page.tsx src/components/character/wizard/AssimilacaoWizardSteps.tsx src/components/character/etmos/Wizard.tsx src/components/character/wizard/ordemRouteCreation.test.ts
git commit -m "feat(creation): habilita criacao em pagina inteira para Assimilacao e Etmos"
```

---

### Task 4: Skins de superfícies neutras para **Etmos** e **Beyonders**

**Files:**
- Modify: `src/styles/compendium-arsenal.css`
- Modify: `src/components/wiki/etmos-roots.css`
- Create: `src/components/wiki/beyonders-world.css`
- Modify: `src/components/diary/diary-timeline.css`
- Modify: `src/styles/leaflet-map.css`
- Modify: `src/components/storyteller/mini-sheets/EtmosMiniSheet.tsx`

**Interfaces:**
- Consumes: `data-system="etmos"` e `data-system="beyonders"` nas rotas compartilhadas.
- Produces: skins completas de Compêndio, Wiki, Mapa e Diário/Cronologia para Etmos (cordel/mural) e Beyonders (grimório vitoriano/latão), além de `EtmosMiniSheet.tsx` enriquecida com estresse, ferimentos e empenho visíveis sem truncar.

- [ ] **Step 1: Atualizar `EtmosMiniSheet.tsx` e CSS de Etmos (Compêndio, Mapa, Diário)**

- [ ] **Step 2: Criar `beyonders-world.css` e atualizar CSS de Compêndio, Mapa e Diário para Beyonders**

- [ ] **Step 3: Rodar `designGuard.test.ts`, `npm run verify` e validar em 375/1280 px**

Run: `npx vitest run src/lib/designGuard.test.ts && npm run verify`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/styles/compendium-arsenal.css src/components/wiki/etmos-roots.css src/components/wiki/beyonders-world.css src/components/diary/diary-timeline.css src/styles/leaflet-map.css src/components/storyteller/mini-sheets/EtmosMiniSheet.tsx
git commit -m "feat(ui): aplica skins autorais em Compendio, Wiki, Mapa e Diario para Etmos e Beyonders"
```

---

### Task 5: Skins de superfícies neutras para **Vampiro V5** e **Assimilação**

**Files:**
- Create: `src/components/wiki/v5-schrecknet.css`
- Create: `src/components/wiki/assimilacao-world.css`
- Modify: `src/components/diary/diary-timeline.css`
- Modify: `src/components/documents/DocumentsHub.tsx` (classes de escopo por sistema se necessário)
- Test: `src/lib/designGuard.test.ts`

**Interfaces:**
- Consumes: `data-system="vtm_v5"` / `"vampiro"` e `data-system="assimilacao"` em Wiki, Diário/Cronologia e Documentos.
- Produces: dossiês SchreckNET + Diário de Sangue em V5; diário de campo/fita crepe/nanquim em Assimilação, respeitando `data-fx="off"` e visibilidade pública vs privada.

- [ ] **Step 1: Criar `v5-schrecknet.css` e `assimilacao-world.css` e aplicar skins no Diário/Documentos**

- [ ] **Step 2: Rodar `designGuard.test.ts`, `npm run verify` e `npm run build`**

Run: `npx vitest run src/lib/designGuard.test.ts && npm run verify && npm run build`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/components/wiki/v5-schrecknet.css src/components/wiki/assimilacao-world.css src/components/diary/diary-timeline.css src/components/documents/DocumentsHub.tsx
git commit -m "feat(ui): completa skins de Wiki, Diario e Documentos para V5 e Assimilacao"
```
