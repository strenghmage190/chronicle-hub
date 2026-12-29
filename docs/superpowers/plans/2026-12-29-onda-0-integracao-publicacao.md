# Onda 0 — Integração dos Worktrees & Publicação Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Alinhar a inconsistência `mapZones` vs `mapTerritories` no backup privado de campanha, integrar o worktree pendente `codex/desktop-auth` (evitando reverter os 5 worktrees já superados na `main` e reservando `codex/etmos-npcs` para checagem na Onda 2) e preparar a publicação de `main`, `firestore.rules` e `firestore.indexes.json`.

**Architecture:** Executar a correção de exportação com TDD primeiro (`mergeCampaignMapZones` unificando `mapTerritories` + `mapZones` legadas no backup privado enquanto `sharedChronicle.ts:91` continua zerando ambos pela Névoa de Guerra), mesclar `codex/desktop-auth` (único worktree limpo ainda fora da `main`), validar com `npm run verify` e `npm run build`, e encerrar pronto para deploy não-interativo após confirmação explícita do usuário.

**Tech Stack:** Git worktrees, TypeScript 5.9, Vitest 3, Firebase Firestore Rules/Indexes, Next.js 15 (`npm run verify`, `npm run build`, `npm run test:visual`).

**Spec:** `docs/superpowers/specs/2026-12-29-chronicle-hub-roadmap-design.md`

## Global Constraints

- Sistema Livre (`generic`) permanece fora de escopo de redesign; preservar compatibilidade caso algum merge toque núcleo compartilhado.
- Nunca trabalhar diretamente na `main` para editar código; criar branch de integração a partir da `main` e fazer fast-forward/merge apenas após verificação.
- Preservar dados privados da Névoa de Guerra em projeções e exportações públicas.
- Manter compatibilidade com fichas e campanhas antigas (campos opcionais ausentes, zeros e opções desligadas).
- `npm run verify` é obrigatório antes de concluir cada lote.

## Review Focus

- Campanha antiga gravada apenas em `mapZones` e campanha atual gravada em `mapTerritories`: exportação privada deve preservar ambas sem duplicar IDs e exportação compartilhada deve excluir zonas/marcadores privados da Névoa (coberto na Task 1).
- Conflitos de CSS/layout ao mesclar `codex/v5-compacta` com `codex/controles-grade-hex` e `codex/assim-cinco-ajustes`: validar `designGuard.test.ts` e `npm run test:visual` após o lote (coberto na Task 3).
- Quebra de import/tipo entre `codex/chronicle-svg` e os demais sistemas no `/devkit` e no `CampaignShell`: validar `npm run verify` e `npm run build` no lote 1 (coberto na Task 2).
- Índices `gmLetters` e `playerWhispers` ainda não prontos no Firestore antes do push da `main`: publicar `firestore.rules` e `firestore.indexes.json` e aguardar estado ativo antes de liberar em produção (coberto na Task 5).
- Regressão em regras de permissão após mesclar worktrees: executar suíte do emulador local do Firestore antes do deploy (coberto nas Tasks 3 e 5).

---

### Task 1: Alinhar exportação `mapZones` vs `mapTerritories` no backup privado

**Files:**
- Modify: `src/lib/firebase/campaigns.ts:596-628`
- Inspect: `src/lib/export/sharedChronicle.ts:91`
- Test: `src/lib/firebase/mapExport.test.ts`

**Interfaces:**
- Consumes: `CampaignMapZone` em `src/lib/v5/types.ts`, `sharedChronicle` em `src/lib/export/sharedChronicle.ts`.
- Produces: `mergeCampaignMapZones(legacyZones: CampaignMapZone[], territories: CampaignMapZone[]): CampaignMapZone[]` exportado de `src/lib/firebase/campaigns.ts`.

- [ ] **Step 1: Escrever teste falhando em `src/lib/firebase/mapExport.test.ts`**

Testar:
1. `mergeCampaignMapZones` prioriza `mapTerritories` em ID repetido e preserva zonas legadas exclusivas;
2. `mergeCampaignMapZones` lida com arrays vazios sem mutar entradas;
3. `sharedChronicle` continua retornando `mapZones: []` e `mapTerritories: []` mesmo quando há zonas/territórios na entrada.

- [ ] **Step 2: Rodar o teste para confirmar falha**

Run: `npx vitest run src/lib/firebase/mapExport.test.ts`
Expected: FAIL com `mergeCampaignMapZones is not a function`.

- [ ] **Step 3: Implementar `mergeCampaignMapZones` em `src/lib/firebase/campaigns.ts`**

Usar `mergeCampaignMapZones(legacyZones, territories)` ao montar `json.mapTerritories` no backup privado em `exportCampaignSnapshot`, mantendo `json.mapZones` intacto e preservando `sharedChronicle` inalterado.

- [ ] **Step 4: Rodar testes e `npm run verify`**

Run: `npx vitest run src/lib/firebase/mapExport.test.ts && npm run verify -- src/lib/firebase/mapExport.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/firebase/campaigns.ts src/lib/firebase/mapExport.test.ts
git commit -m "fix(export): unifica mapZones legadas em mapTerritories no backup privado"
```

---

### Task 2: Integrar `codex/desktop-auth` (único worktree pendente limpo)

**Files:**
- Merge branch: `codex/desktop-auth` (`7d115d16` — `src/app/api/desktop/route.ts`, `src/app/desktop/page.tsx`, `src/lib/server/desktopGrant.ts`, `src/lib/server/desktopGrant.test.ts`, `src/lib/server/apiAccess.ts`)

**Interfaces:**
- Consumes: branch `feat/onda-0-integracao` após Task 1.
- Produces: autenticação do Chronicle Desktop integrada e verificada.

- [ ] **Step 1: Mesclar `codex/desktop-auth`**

```bash
git merge --no-edit codex/desktop-auth
```

- [ ] **Step 2: Rodar testes do Desktop Grant, `npm run verify` e `npm run build`**

Run: `npx vitest run src/lib/server/desktopGrant.test.ts && npm run verify -- src/lib/server/desktopGrant.test.ts src/lib/firebase/mapExport.test.ts && npm run build`
Expected: PASS completo sem erros.

---

### Task 3: Publicação (mediante confirmação explícita do usuário)

- Publicar `firestore.rules` e `firestore.indexes.json` via `npx -y firebase-tools@latest deploy --only firestore:rules,firestore:indexes --non-interactive` e enviar `main` para `origin/main` após autorização do usuário.
