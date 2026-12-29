# Onda 1B — Ordem Paranormal Identidade Tátil, Escudo, Base & Mundo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar materialidade e geometria próprias no nível da Vigília para **Arquivo** e **Renascimento Legado** na ficha e no Escudo, corrigir as tabelas de `SystemRulesShield`, substituir `TeamGroupSheet` pela **Base da Ordo Realitas & Equipe** (`OrdemGroupSheet`) e expandir `ordem-world.css`.

**Architecture:** Extrair estilos de `Arquivo` e `Legado` para folhas dedicadas (`ordem-arquivo-sheet.css`, `ordem-legado-sheet.css`) com ornamentos SVG locais sem depender de CRT; unificar consultas de regras de `SystemRulesShield.tsx` com as funções puras de `src/lib/systems/ordem*.ts`; criar `OrdemGroupSheet.tsx` respeitando retrocompatibilidade com `TeamGroupData`.

**Tech Stack:** Next.js 15, React 19, TypeScript 5.9, CSS com container queries, SVG, Vitest 3, Playwright (`tests/visual/`).

**Spec:** `docs/superpowers/specs/2026-12-29-chronicle-hub-roadmap-design.md`

## Global Constraints

- **Âncora estética:** a Ficha do Jogador e o Escudo do Mestre são as âncoras visuais de Ordem; Base da Ordo, Wiki, Diário e Compêndio devem herdar diretamente a linguagem tátil da ficha e do escudo da edição ativa.
- Sistema Livre (`generic`) fora de escopo.
- Proibido "só mudar cor": **Arquivo** usa pasta física da Ordo (manila/ardósia, grampos, carimbos, moldura reativa ao Elemento por símbolo/textura/forma sem CRT); **Legado** usa carvão industrial, fita de contenção chanfrada e selos de trilha/multi-trilha.
- Respeitar `data-fx="off"`, `prefers-reduced-motion`, 320/375/1280 px, alvos de 44 px e compatibilidade com fichas antigas.
- Proteger dados privados (notas secretas do Mestre, pistas ocultas, bilhetes) em projeções e na visão do jogador.
- `npm run verify` e `npm run test:visual` obrigatórios antes de concluir.

## Review Focus

- Ficha de Ordem antiga sem `systemData.ordemEdition`: deve assumir `"arquivo"` e renderizar pasta física da Ordo sem quebrar campos salvos (coberto na Task 1).
- Multi-trilha e pactos no Legado com nomes longos em `375 px` e modo foco (`data-fx="off"`): selos e fitas não podem cortar texto nem depender de animação contínua (coberto na Task 2).
- Divergência de regras entre edições em `SystemRulesShield.tsx` (ex.: NEX 99% = 20 PE em `getOrdemExposureSteps` vs 19 PE estático, Sangrando e DTs): teste unitário deve pinar os valores corretos por edição (coberto na Task 3).
- Campanha de Ordem já existente com `groupSheets/main` no formato `TeamGroupData`: `OrdemGroupSheet` deve ler campos antigos sem perda e preservar permissão de edição do Mestre vs Jogador (coberto na Task 4).
- Pistas privadas e bilhetes no Escudo de Ordem sob `320 px` e tela dividida: nenhum conteúdo privado pode aparecer na prévia de projeção (coberto na Task 3 e Task 5).

---

### Task 1: Materialidade autoral de **Arquivo** (`ordem-arquivo-sheet.css`)

**Files:**
- Create: `src/components/character/ordem-arquivo-sheet.css`
- Modify: `src/components/character/OrdemDossier.tsx`
- Modify: `src/components/devkit/OrdemLab.tsx`
- Test: `src/lib/designGuard.test.ts`

**Interfaces:**
- Consumes: `OrdemDossier` (`edition: Edition`), `data-paper="manila" | "slate"`, `data-element` (Sangue, Morte, Conhecimento, Energia, Medo).
- Produces: folha `ordem-arquivo-sheet.css` aplicada quando `data-edition-study="arquivo"`, com pasta física, grampos, abas de dossiê, carimbo vermelho e moldura reativa por Elemento (símbolo + textura + forma, sem CRT).

- [ ] **Step 1: Garantir preview de Arquivo nos 5 elementos e 2 papéis em `OrdemLab.tsx`**

Adicionar seletor de Elemento de afinidade no estudo de Arquivo do `/devkit` para testar os 5 estados + `data-fx="off"`.

- [ ] **Step 2: Criar `src/components/character/ordem-arquivo-sheet.css` e importar em `OrdemDossier.tsx`**

Definir abas de pasta manila, textura de grão de papel, carimbos de protocolo, bordas reativas por Elemento (`Sangue` verniz carmesim, `Morte` espirais carbonizadas, `Conhecimento` sigilos dourados, `Energia` vidro refratado, `Medo` branco sobre vazio) com desligamento limpo em `data-fx="off"`.

- [ ] **Step 3: Rodar `designGuard` e `npm run verify`**

Run: `npx vitest run src/lib/designGuard.test.ts && npm run verify`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/components/character/ordem-arquivo-sheet.css src/components/character/OrdemDossier.tsx src/components/devkit/OrdemLab.tsx
git commit -m "feat(ordem): aplica materialidade autoral de pasta fisica para edicao Arquivo"
```

---

### Task 2: Materialidade autoral de **Renascimento Legado** (`ordem-legado-sheet.css`)

**Files:**
- Create: `src/components/character/ordem-legado-sheet.css`
- Create: `public/images/ordem/legado-corner.svg`, `public/images/ordem/legado-seal.svg`
- Modify: `src/components/character/ordem-live-dossier.css` (remover bloco simplificado de `--accent: #ffcf42`)
- Modify: `src/components/character/OrdemDossier.tsx`, `src/components/devkit/OrdemLab.tsx`

**Interfaces:**
- Consumes: `data-edition-study="legado"` em `OrdemDossier.tsx` e `OrdemLab.tsx`.
- Produces: identidade própria de Legado (carvão industrial, fita de contenção, cortes chanfrados, selos de multi-trilha/pactos e medidores com geometria distinta de Arquivo e Vigília).

- [ ] **Step 1: Criar ornamentos SVG `public/images/ordem/legado-corner.svg` e `legado-seal.svg` (traço `currentColor`, sem texto embutido)**

- [ ] **Step 2: Criar `src/components/character/ordem-legado-sheet.css` e limpar override antigo de `ordem-live-dossier.css`**

Garantir que medidores, cabeçalho, abas e cartões de trilha/pacto no Legado tenham geometria chanfrada e fita de contenção própria, preservando legibilidade em `375 px` e `data-fx="off"`.

- [ ] **Step 3: Rodar `designGuard` e `npm run verify`**

Run: `npx vitest run src/lib/designGuard.test.ts && npm run verify`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/components/character/ordem-legado-sheet.css src/components/character/ordem-live-dossier.css src/components/character/OrdemDossier.tsx src/components/devkit/OrdemLab.tsx public/images/ordem/legado-corner.svg public/images/ordem/legado-seal.svg
git commit -m "feat(ordem): cria identidade geometrica e tatil propria para Renascimento Legado"
```

---

### Task 3: Escudo de Ordem nas 3 edições & correção de `SystemRulesShield`

**Files:**
- Modify: `src/components/storyteller/SystemRulesShield.tsx`
- Modify: `src/components/storyteller/OrdemLiveShield.tsx`, `src/components/storyteller/OrdemDesk.tsx`, `src/components/storyteller/ordem-desk.css`, `src/components/storyteller/ordem-session.css`
- Test: `src/components/storyteller/systemRulesShield.test.ts`

**Interfaces:**
- Consumes: `getOrdemExposureSteps` / funções de `src/lib/systems/ordem*.ts`, `Edition` (`arquivo` | `vigilia` | `legado`).
- Produces: `getOrdemShieldRulesTable(edition: Edition)` em `SystemRulesShield.tsx` (sem tabelas duplicadas divergentes) e escopo visual `data-ordem-edition={edition}` no Escudo.

- [ ] **Step 1: Escrever teste falhando em `src/components/storyteller/systemRulesShield.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { getOrdemShieldRulesTable } from "./SystemRulesShield";
import { getOrdemExposureSteps } from "@/lib/systems/ordemRules";

describe("SystemRulesShield Ordem", () => {
  it("alinha PE de NEX 99% com getOrdemExposureSteps", () => {
    const table = getOrdemShieldRulesTable("arquivo");
    const steps = getOrdemExposureSteps();
    const nex99 = steps.find((s) => s.nex === 99);
    expect(table.exposureRows.find((r) => r.nex === 99)?.peLimit).toBe(nex99?.peLimit);
  });
});
```

- [ ] **Step 2: Rodar teste para confirmar falha**

Run: `npx vitest run src/components/storyteller/systemRulesShield.test.ts`
Expected: FAIL com `getOrdemShieldRulesTable is not a function`.

- [ ] **Step 3: Implementar `getOrdemShieldRulesTable` e aplicar diferenciação visual das 3 edições no Escudo**

Substituir tabelas estáticas de `SystemRulesShield.tsx` por derivação direta do módulo de regras por edição; aplicar `data-ordem-edition` em `OrdemLiveShield.tsx` e `OrdemDesk.tsx` com estilos dedicados em `ordem-desk.css` / `ordem-session.css`.

- [ ] **Step 4: Rodar testes + emulador Firestore (permissões de Membrana/bilhetes) + `npm run verify`**

Run: `npx vitest run src/components/storyteller/systemRulesShield.test.ts && npm run verify -- src/components/storyteller/systemRulesShield.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/storyteller/SystemRulesShield.tsx src/components/storyteller/systemRulesShield.test.ts src/components/storyteller/OrdemLiveShield.tsx src/components/storyteller/OrdemDesk.tsx src/components/storyteller/ordem-desk.css src/components/storyteller/ordem-session.css
git commit -m "feat(ordem): diferencia Escudo por edicao e unifica tabelas de regras"
```

---

### Task 4: Ficha Coletiva **Base da Ordo Realitas & Equipe** (`OrdemGroupSheet.tsx`)

**Files:**
- Create: `src/components/group/OrdemGroupSheet.tsx`
- Create: `src/components/group/ordem-group.css`
- Modify: `src/lib/systems/groupSheet.ts`
- Modify: `src/components/group/GroupSheetHub.tsx:530-555`
- Test: `src/lib/systems/groupSheet.test.ts`

**Interfaces:**
- Consumes: `GroupSheetData`, `TeamGroupData`, `CharacterData[]`, `canEdit: boolean`.
- Produces: `OrdemBaseData` em `src/lib/systems/groupSheet.ts` (com normalização compatível a partir de `TeamGroupData` legado) e `OrdemGroupSheet` renderizado por `GroupSheetHub.tsx` quando `system === "ordem_paranormal"`.

- [ ] **Step 1: Escrever teste falhando em `src/lib/systems/groupSheet.test.ts` para normalização de Base da Ordo**

Testar que uma ficha coletiva antiga sem `ordemBase` herda nome, notas e reservas de `team` sem perda de dados.

- [ ] **Step 2: Rodar teste para confirmar falha**

Run: `npx vitest run src/lib/systems/groupSheet.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementar `OrdemBaseData` em `groupSheet.ts`, `OrdemGroupSheet.tsx`, `ordem-group.css` e conectar em `GroupSheetHub.tsx`**

Incluir patente da equipe, categoria de crédito/arsenal da base, operações ativas, instalações da base e elenco de agentes vinculados com selos/retratos.

- [ ] **Step 4: Rodar testes e `npm run verify`**

Run: `npx vitest run src/lib/systems/groupSheet.test.ts && npm run verify -- src/lib/systems/groupSheet.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/group/OrdemGroupSheet.tsx src/components/group/ordem-group.css src/lib/systems/groupSheet.ts src/components/group/GroupSheetHub.tsx src/lib/systems/groupSheet.test.ts
git commit -m "feat(ordem): cria ficha coletiva Base da Ordo Realitas e Equipe"
```

---

### Task 5: Expandir `ordem-world.css` (Wiki, Diário, Compêndio) e atualizar `test:visual`

**Files:**
- Modify: `src/components/wiki/ordem-world.css`
- Modify: `src/styles/compendium-arsenal.css`
- Modify: `src/components/diary/diary-timeline.css`
- Test: `tests/visual/mesa.spec.ts`

**Interfaces:**
- Consumes: `data-system="ordem_paranormal"` / `data-system="ordem"` e `data-ordem-edition`.
- Produces: dossiês de Wiki, cronologia/diário e compêndio de Ordem estilizados por edição.

- [ ] **Step 1: Expandir `ordem-world.css` e skins de Compêndio/Diário para Arquivo, Vigília e Legado**

- [ ] **Step 2: Rodar `npm run verify` e `npm run test:visual`**

Run: `npm run verify && npm run test:visual`
Expected: `verify` PASS; revisar eventuais diffs visuais intencionais em `test-results/` antes de atualizar snapshots com `--update-snapshots`.

- [ ] **Step 3: Commit**

```bash
git add src/components/wiki/ordem-world.css src/styles/compendium-arsenal.css src/components/diary/diary-timeline.css tests/visual/
git commit -m "feat(ordem): estiliza Mundo, Diario e Compendio e valida regressao visual"
```
