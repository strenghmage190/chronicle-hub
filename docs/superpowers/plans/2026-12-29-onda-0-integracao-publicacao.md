# Onda 0 — Integração dos Worktrees & Publicação Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrar na `main` os 7 worktrees ativos em ordem controlada, alinhar a inconsistência `mapZones` vs `mapTerritories` na exportação de campanha e publicar `main`, `firestore.rules` e `firestore.indexes.json` em produção.

**Architecture:** Executar a correção de exportação com TDD primeiro, mesclar os 7 worktrees em 3 lotes (infra/shared, V5/Assimilação, Etmos/Beyonders) através de branches derivadas da `main` validando `npm run verify`, emulador Firestore e `npm run build` após cada lote, e encerrar com deploy não-interativo das regras/índices antes do `git push origin main`.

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

### Task 1: Alinhar exportação `mapZones` vs `mapTerritories`

**Files:**
- Modify: `src/lib/firebase/campaigns.ts:580-630`
- Inspect: `src/lib/firebase/map.ts:880-960`
- Test: `src/lib/firebase/mapExport.test.ts`

**Interfaces:**
- Consumes: `CampaignMapZone` em `src/lib/v5/types.ts`, leitura de `mapZones` e `mapTerritories` em `src/lib/firebase/campaigns.ts`.
- Produces: `mergeCampaignMapZones(legacyZones: CampaignMapZone[], territories: CampaignMapZone[]): CampaignMapZone[]` e `filterPublicMapZones(zones: CampaignMapZone[]): CampaignMapZone[]` exportados de `src/lib/firebase/campaigns.ts` (ou helper puro importado por `campaigns.ts`).

- [ ] **Step 1: Escrever teste falhando para mescla e filtro de privacidade**

```ts
import { describe, expect, it } from "vitest";
import { mergeCampaignMapZones, filterPublicMapZones } from "./campaigns";

describe("exportação mapZones vs mapTerritories", () => {
  it("prioriza mapTerritories em caso de ID repetido e preserva zonas legadas únicas", () => {
    const legacy = [{ id: "z1", name: "Antiga" }, { id: "z2", name: "Só Legado" }] as any[];
    const current = [{ id: "z1", name: "Atualizada" }] as any[];
    expect(mergeCampaignMapZones(legacy, current).map((z) => [z.id, z.name])).toEqual([
      ["z1", "Atualizada"],
      ["z2", "Só Legado"],
    ]);
  });

  it("exclui zonas privadas ou ocultas da Névoa no export compartilhado", () => {
    const zones = [
      { id: "z1", isVisibleToPlayers: true },
      { id: "z2", isVisibleToPlayers: false },
      { id: "z3" },
    ] as any[];
    expect(filterPublicMapZones(zones).map((z) => z.id)).toEqual(["z1"]);
  });
});
```

- [ ] **Step 2: Rodar o teste para confirmar falha**

Run: `npx vitest run src/lib/firebase/mapExport.test.ts`
Expected: FAIL com `mergeCampaignMapZones is not a function` / export ausente.

- [ ] **Step 3: Implementar `mergeCampaignMapZones` e `filterPublicMapZones` em `src/lib/firebase/campaigns.ts`**

Unificar `zonesSnap` (`mapZones`) e `mapTerritoriesSnap` (`mapTerritories`) no payload de exportação privada usando `mergeCampaignMapZones` (território atual vence por `id`), e aplicar `filterPublicMapZones` na exportação compartilhada exigindo `isVisibleToPlayers === true`.

- [ ] **Step 4: Rodar testes e `npm run verify`**

Run: `npx vitest run src/lib/firebase/mapExport.test.ts && npm run verify -- src/lib/firebase/mapExport.test.ts`
Expected: PASS em ambos sem erros de tipo ou lint.

- [ ] **Step 5: Commit**

```bash
git add src/lib/firebase/campaigns.ts src/lib/firebase/mapExport.test.ts
git commit -m "fix(export): unifica mapZones e mapTerritories respeitando visibilidade"
```

---

### Task 2: Mesclar lote infra/shared (`chronicle-svg` e `desktop-auth`)

**Files:**
- Merge branches: `codex/chronicle-svg` (`2bd0147e`), `codex/desktop-auth` (`7d115d16`)

**Interfaces:**
- Consumes: commits `2bd0147e` e `7d115d16` em uma branch `chore/onda-0-integracao` criada a partir de `main`.
- Produces: branch integrada validada com `npm run verify` e `npm run build`.

- [ ] **Step 1: Criar branch de integração e mesclar `codex/chronicle-svg`**

```bash
git checkout -b chore/onda-0-integracao main
git merge --no-edit codex/chronicle-svg
```

- [ ] **Step 2: Mesclar `codex/desktop-auth` resolvendo eventuais conflitos preservando ambas as entregas**

```bash
git merge --no-edit codex/desktop-auth
```

- [ ] **Step 3: Validar `verify` e `build` do lote 1**

Run: `npm run verify && npm run build`
Expected: PASS em CSS/PostCSS, Design Guard, integridade de skills, typecheck e build de produção Next.js.

- [ ] **Step 4: Commit (se houve resolução de conflito)**

```bash
git status -sb
```
Expected: árvore limpa na branch `chore/onda-0-integracao`.

---

### Task 3: Mesclar lote V5 e Assimilação (`v5-compacta`, `controles-grade-hex`, `assim-cinco-ajustes`)

**Files:**
- Merge branches: `codex/v5-compacta` (`6f7774bc`), `codex/controles-grade-hex` (`ae4b7882`), `codex/assim-cinco-ajustes` (`60dc01c2`)

**Interfaces:**
- Consumes: `chore/onda-0-integracao` após Task 2.
- Produces: V5 e Assimilação integrados e validados no emulador e Playwright visual.

- [ ] **Step 1: Mesclar as três branches em sequência**

```bash
git merge --no-edit codex/v5-compacta
git merge --no-edit codex/controles-grade-hex
git merge --no-edit codex/assim-cinco-ajustes
```

- [ ] **Step 2: Rodar `npm run verify`, testes do emulador Firestore e `npm run test:visual`**

Run: `npm run verify && npm run test:visual`
Expected: PASS sem regressões de layout em 1440×900 e 390×844 nem falhas de `designGuard`. (Rodar testes de emulador Firestore caso existam regras alteradas nos merges.)

- [ ] **Step 3: Confirmar estado limpo da branch**

Run: `git status -sb`
Expected: sem conflitos ou arquivos soltos.

---

### Task 4: Mesclar lote Etmos e Beyonders (`etmos-npcs`, `beyonders-poderes-local`)

**Files:**
- Merge branches: `codex/etmos-npcs` (`4ed738f8`), `codex/beyonders-poderes-local` (`a52e9ca7`)

**Interfaces:**
- Consumes: `chore/onda-0-integracao` após Task 3.
- Produces: todos os 7 worktrees integrados com `verify` e `build` verdes.

- [ ] **Step 1: Mesclar `codex/etmos-npcs` e `codex/beyonders-poderes-local`**

```bash
git merge --no-edit codex/etmos-npcs
git merge --no-edit codex/beyonders-poderes-local
```

- [ ] **Step 2: Executar verificação completa e build isolado**

Run: `npm run verify && npm run build`
Expected: PASS completo em typecheck, designGuard, PostCSS, testes homônimos e build de produção.

---

### Task 5: Publicar `firestore.rules`, `firestore.indexes.json` e enviar `main`

**Files:**
- Deploy: `firestore.rules`, `firestore.indexes.json`
- Branch target: `main` → `origin/main`

**Interfaces:**
- Consumes: `chore/onda-0-integracao` aprovada na Task 4.
- Produces: `main` e `origin/main` sincronizadas com regras e índices publicados.

- [ ] **Step 1: Verificar autenticação não-interativa e testar regras no emulador**

Run: `npx -y firebase-tools@latest projects:list --non-interactive`
Expected: saída listando o projeto Firebase configurado sem prompt interativo.

- [ ] **Step 2: Publicar regras e índices do Firestore**

Run: `npx -y firebase-tools@latest deploy --only firestore:rules,firestore:indexes --non-interactive`
Expected: `Deploy complete!` com índices `gmLetters` e `playerWhispers` criados/atualizados.

- [ ] **Step 3: Integrar na `main` e enviar ao remoto**

```bash
git checkout main
git merge --ff-only chore/onda-0-integracao
git push origin main
```

- [ ] **Step 4: Confirmar sincronia `main` === `origin/main`**

Run: `git rev-list --left-right --count main...origin/main`
Expected: `0	0`.
