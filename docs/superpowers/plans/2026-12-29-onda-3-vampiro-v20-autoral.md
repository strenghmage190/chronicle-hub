# Onda 3 — Vampiro V20 Autoral (Mármore Esmeralda & Ouro Antigo) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar a **Vampiro: A Máscara (V20)** uma identidade visual e mecânica completa em **Mármore Esmeralda & Ouro Antigo**, separando-o do carmesim do V5 em tema, cockpit da ficha, ritual de criação em página inteira, Escudo do Narrador, bandeja d10 e superfícies compartilhadas.

**Architecture:** Introduzir o tema `emerald-codex` no catálogo e tokens de tema preservando compatibilidade com campanhas V20 salvas anteriormente; evoluir `V20CharacterSheet.tsx` dentro do `SheetCockpitLayout`; extrair o fluxo V20 de `VampireWizardSteps.tsx` para `V20WizardSteps.tsx` em `/characters/new`; criar `V20Desk.tsx` para o `SessionDashboard.tsx` e estilizar `V20DicePanel.tsx` + superfícies compartilhadas.

**Tech Stack:** Next.js 15, React 19, TypeScript 5.9, CSS com tokens e container queries, Vitest 3.

**Spec:** `docs/superpowers/specs/2026-12-29-chronicle-hub-roadmap-design.md`

## Global Constraints

- **Âncora estética:** a Ficha (Mármore Esmeralda & Ouro Antigo) e o Escudo do Narrador V20 são as âncoras visuais que guiam criação, bandeja d10, Coterie, Compêndio, Wiki, Mapa e Diário.
- Sistema Livre (`generic`) permanece fora de escopo.
- Proibições do `DESIGN.md` para V20: **nunca** usar rosa ou carmesim de V5 (`#110b0d`, `#9f1239`) em abas, bordas ou acentos; usar mármore esmeralda, folha de ouro antigo, ankh e filigrana dourada, reservando o rubi apenas às gotas de sangue.
- Respeitar `data-fx="off"`, `prefers-reduced-motion`, 320/375/1280 px, alvos >= 44 px e compatibilidade com fichas V20 antigas.
- Não quebrar fluxos de **Vampiro V5** ao extrair o wizard V20 de `VampireWizardSteps.tsx`.
- `npm run verify` e `npm run build` obrigatórios antes de concluir.

## Review Focus

- Campanha V20 antiga salva no Firestore com `theme: "crimson-gothic"` ou sem `theme`: `resolveV20Theme` / `getSystemMeta("vtm_v20")` deve aplicar `emerald-codex` por padrão sem quebrar escolhas manuais distintas ou campanhas V5 (coberto na Task 1).
- Trilha de 7 níveis de vitalidade do V20 ao marcar dano Contusivo/Letal/Agravado e penalidades (`-1`, `-2`, `-5`, `Incapacitado`) em `375 px`: linha afetada destacada sem deslocar texto ou botões (coberto na Task 2).
- Extração de V20 de `VampireWizardSteps.tsx`: criação de V5 (O Abraço) e criação de V20 (Códice `7/5/3` e `13/9/5`) devem manter chaves de rascunho independentes e zero regressão em V5 (coberto na Task 3).
- Ações no Escudo do Narrador V20 (`V20Desk.tsx`) com Jogador vs Mestre: gasto de Sangue/FdV e testes de Frenesi/Rötschreck em fichas de terceiros restritos ao Mestre no Firestore (coberto na Task 4).
- Bandeja d10 V20 com dificuldade variável (2–10), regra de falha crítica (`1` cancelando sucessos) e gasto de Força de Vontade: cálculo puro validado com faces conhecidas antes da UI (coberto na Task 5).

---

### Task 1: Tema `emerald-codex` no catálogo, tokens e navegação

**Files:**
- Modify: `src/lib/systems/types.ts:10-20`
- Modify: `src/lib/systems/catalog.ts:24-36, 102-221`
- Modify: `src/styles/tokens-themes.css`
- Modify: `src/styles/campaign-navigation.css`
- Test: `src/lib/systems/systems.test.ts`

**Interfaces:**
- Consumes: `CampaignTheme`, `CAMPAIGN_SYSTEMS`, `CAMPAIGN_THEMES`, `normalizeCampaignTheme`.
- Produces: `CampaignTheme` incluindo `"emerald-codex"`, `vtm_v20.defaultTheme === "emerald-codex"`, tokens `[data-theme="emerald-codex"]` (mármore esmeralda + folha de ouro + rubi restrito a sangue, zero `#110b0d` ou `#9f1239`).

- [ ] **Step 1: Escrever teste falhando em `src/lib/systems/systems.test.ts`**

```ts
expect(getSystemMeta("vtm_v20").defaultTheme).toBe("emerald-codex");
expect(normalizeCampaignTheme("emerald-codex")).toBe("emerald-codex");
```

- [ ] **Step 2: Rodar teste para confirmar falha**

Run: `npx vitest run src/lib/systems/systems.test.ts`
Expected: FAIL.

- [ ] **Step 3: Adicionar `emerald-codex` em `types.ts`, `catalog.ts`, `tokens-themes.css` e `campaign-navigation.css`**

- [ ] **Step 4: Rodar testes, `designGuard.test.ts` e `npm run verify`**

Run: `npx vitest run src/lib/systems/systems.test.ts src/lib/designGuard.test.ts && npm run verify -- src/lib/systems/systems.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/systems/types.ts src/lib/systems/catalog.ts src/styles/tokens-themes.css src/styles/campaign-navigation.css src/lib/systems/systems.test.ts
git commit -m "feat(v20): cria tema emerald-codex em Marmore Esmeralda e Ouro Antigo"
```

---

### Task 2: Refinar e re-tematizar `V20CharacterSheet.tsx` no `SheetCockpitLayout`

**Files:**
- Modify: `src/components/character/V20CharacterSheet.tsx`
- Modify: `src/components/character/v20-codex-sheet.css`
- Modify: `src/components/character/shared/V20HealthTrack.tsx`
- Test: `src/lib/designGuard.test.ts`

**Interfaces:**
- Consumes: `SheetCockpitLayout`, `V20HealthTrack`, `normalizeV20Data`.
- Produces: ficha V20 com filigrana dourada, relevo de códice esmeralda, parada de sangue por Geração destacada e trilha de 7 níveis sem deslocar penalidades em `375 px` e `1280 px`.

- [ ] **Step 1: Atualizar `v20-codex-sheet.css`, `V20CharacterSheet.tsx` e `V20HealthTrack.tsx`**

Remover quaisquer tokens/cores herdadas de V5; aplicar filigrana dourada, bordas de mármore esmeralda, reserva de rubi exclusivamente para pontos de sangue e destacar a linha de dano ativa em `V20HealthTrack`.

- [ ] **Step 2: Rodar `designGuard.test.ts` e `npm run verify`**

Run: `npx vitest run src/lib/designGuard.test.ts && npm run verify`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/components/character/V20CharacterSheet.tsx src/components/character/v20-codex-sheet.css src/components/character/shared/V20HealthTrack.tsx
git commit -m "feat(v20): aplica identidade Marmore Esmeralda e Ouro na ficha e trilha de 7 niveis"
```

---

### Task 3: Extrair e construir o ritual de criação V20 em página inteira (`V20WizardSteps.tsx`)

**Files:**
- Create: `src/components/character/wizard/V20WizardSteps.tsx`
- Create: `src/components/character/wizard/v20-codex-wizard.css`
- Modify: `src/components/character/wizard/VampireWizardSteps.tsx` (manter focado em V5 sem regressão)
- Modify: `src/components/character/CharacterCreationWizard.tsx`, `src/app/c/[campaignId]/characters/new/page.tsx`
- Test: `src/components/character/wizard/ordemRouteCreation.test.ts` (ou `creationRoutes.test.ts`)

**Interfaces:**
- Consumes: `WizardShell` (`presentation="page"`), `useRitualDraft`, validadores `7/5/3` e `13/9/5` de `src/lib/compendium/vtm-v20.ts`.
- Produces: `export function V20WizardSteps(props: V20WizardStepsProps)` e suporte a `"vtm_v20"` em `supportsCreationPage`.

- [ ] **Step 1: Atualizar teste falhando exigindo `supportsCreationPage("vtm_v20") === true`**

- [ ] **Step 2: Rodar teste para confirmar falha**

Run: `npx vitest run src/components/character/wizard/ordemRouteCreation.test.ts`
Expected: FAIL.

- [ ] **Step 3: Criar `V20WizardSteps.tsx` + `v20-codex-wizard.css`, limpar branch V20 de `VampireWizardSteps.tsx` e ligar em `new/page.tsx`**

Cobrir: Natureza/Comportamento (25 arquétipos), 13 Clãs clássicos, prioridades `7/5/3` e `13/9/5`, Virtudes, Disciplinas, Antecedentes, Qualidades/Defeitos e modo rápido.

- [ ] **Step 4: Rodar testes + `npm run verify` + `npm run build`**

Run: `npx vitest run src/components/character/wizard/ordemRouteCreation.test.ts && npm run verify && npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/character/wizard/V20WizardSteps.tsx src/components/character/wizard/v20-codex-wizard.css src/components/character/wizard/VampireWizardSteps.tsx src/components/character/CharacterCreationWizard.tsx src/app/c/[campaignId]/characters/new/page.tsx src/components/character/wizard/ordemRouteCreation.test.ts
git commit -m "feat(v20): cria ritual Codice do Abraco V20 em pagina inteira"
```

---

### Task 4: Escudo do Narrador V20 (`V20Desk.tsx`)

**Files:**
- Create: `src/components/storyteller/V20Desk.tsx`
- Create: `src/components/storyteller/v20-desk.css`
- Modify: `src/components/storyteller/SessionDashboard.tsx`
- Modify: `src/components/storyteller/mini-sheets/V20MiniSheet.tsx`
- Modify: `src/components/storyteller/SystemRulesShield.tsx`

**Interfaces:**
- Consumes: `CharacterData[]`, `V20MiniSheet`, `applyV20HealthDelta`, `applyV20ResourceDelta`, `getV20WoundPenalty`.
- Produces: `export function V20Desk(...)` integrado no `SessionDashboard.tsx` para `campaignSystem === "vtm_v20"`.

- [ ] **Step 1: Implementar `V20Desk.tsx` e `v20-desk.css`**

Reunir parada de sangue do grupo por Geração, controle rápido da trilha de 7 níveis, testes de Frenesi/Rötschreck, tabelas de Geração/Dificuldade no `SystemRulesShield` e `V20MiniSheet` re-tematizada em esmeralda/ouro.

- [ ] **Step 2: Conectar `V20Desk` em `SessionDashboard.tsx` e rodar `npm run verify`**

Run: `npm run verify`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/components/storyteller/V20Desk.tsx src/components/storyteller/v20-desk.css src/components/storyteller/SessionDashboard.tsx src/components/storyteller/mini-sheets/V20MiniSheet.tsx src/components/storyteller/SystemRulesShield.tsx
git commit -m "feat(v20): adiciona Escudo do Narrador V20 em Marmore Esmeralda e Ouro"
```

---

### Task 5: Bandeja d10 V20 e skins de Compêndio, Wiki, Mapa, Diário e Coterie

**Files:**
- Create: `src/components/dice/v20/V20DicePanel.tsx`
- Create: `src/components/dice/v20/v20-dice-tray.css`
- Modify: `src/components/dice/DiceDrawerPanel.tsx`
- Modify: `src/styles/compendium-arsenal.css`, `src/components/diary/diary-timeline.css`, `src/styles/leaflet-map.css`, `src/components/group/VampireGroupSheet.tsx`
- Create: `src/components/wiki/v20-codex-world.css`
- Test: `src/lib/systems/v20Roll.test.ts` (ou teste no arquivo de rolagem V20 existente)

**Interfaces:**
- Consumes: motor de rolagem d10 V20 (dificuldade variável, falha crítica, especialização, Força de Vontade).
- Produces: `V20DicePanel` conectado em `DiceDrawerPanel.tsx` e skins Mármore Esmeralda & Ouro nas demais superfícies de `vtm_v20`.

- [ ] **Step 1: Escrever teste falhando para lógica pura de resultado/falha crítica/FdV de `V20DicePanel`**

- [ ] **Step 2: Rodar teste para confirmar falha**

Run: `npx vitest run src/lib/systems/v20Roll.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementar `V20DicePanel.tsx`, `v20-dice-tray.css` e skins de Compêndio/Wiki/Mapa/Diário/Coterie V20**

- [ ] **Step 4: Rodar testes + `designGuard.test.ts` + `npm run verify` + `npm run build`**

Run: `npx vitest run src/lib/systems/v20Roll.test.ts src/lib/designGuard.test.ts && npm run verify && npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/dice/v20/V20DicePanel.tsx src/components/dice/v20/v20-dice-tray.css src/components/dice/DiceDrawerPanel.tsx src/styles/compendium-arsenal.css src/components/wiki/v20-codex-world.css src/components/diary/diary-timeline.css src/styles/leaflet-map.css src/components/group/VampireGroupSheet.tsx src/lib/systems/v20Roll.test.ts
git commit -m "feat(v20): estiliza bandeja d10 e skins de Compendio, Wiki, Mapa, Diario e Coterie"
```
