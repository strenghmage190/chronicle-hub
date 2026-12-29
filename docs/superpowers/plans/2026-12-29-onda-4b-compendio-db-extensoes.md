# Onda 4B — Compêndio Dinâmico no Firestore & Extensões Opcionais Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Evoluir o Compêndio para banco dinâmico no Firestore (`compendium_entries` + homebrew) com busca rápida `Ctrl+K` unificada nos **6 sistemas temáticos**, e entregar as 3 extensões prioritárias de mesa: **Backlinks `[[Nome]]`**, **Exportação editorial PDF (`@media print`)** e **Overlay OBS + Ponte Discord**.

**Architecture:** Manter fallback estático offline-safe combinando `src/lib/compendium/*` com Firestore via `useCampaignCompendium`; resolver backlinks `[[Nome]]` no cliente respeitando estritamente os documentos já autorizados para o participante (Névoa de Guerra); estilizar impressão por sistema via `@media print` sem dependências pesadas de servidor; e isolar webhook do Discord em Route Handler autenticado com validação de URL.

**Tech Stack:** Next.js 15 App Router/Route Handlers, React 19, TypeScript 5.9, Firebase Firestore + Rules, `@media print` CSS, Vitest 3.

**Spec:** `docs/superpowers/specs/2026-12-29-chronicle-hub-roadmap-design.md`

## Global Constraints

- Sistema Livre (`generic`) fora de escopo do Compêndio dinâmico e das folhas `@media print` temáticas.
- **Segunda leva** (`Palco 2,5D`, `Sussurros sensoriais`, `PWA offline-first`, `Copiloto do Mestre`) **fora de escopo** deste plano; não adicionar hooks arquiteturais especulativos para ela.
- PDF editorial deve ser 100% client-side (`@media print`), nunca incluindo notas secretas do Mestre ou campos privados na impressão de jogador.
- Overlay OBS deve usar estritamente perspectiva de espectador (zero dados privados de ficha/Mestre).
- Ponte Discord: URL de webhook nunca pode ser exposta a jogadores nem aceitar hosts arbitrários (prevenção de SSRF restrita a `discord.com` / `discordapp.com`).
- `npm run verify` e testes no emulador Firestore obrigatórios.

## Review Focus

- Campanha sem seed no Firestore ou usuário offline: `useCampaignCompendium` deve continuar servindo o catálogo estático local dos 6 sistemas sem erro nem lista vazia (coberto na Task 1).
- Busca `Ctrl+K` e Backlinks `[[Nome]]` em verbetes da Wiki: NPC oculto ou nota privada que cita `[[Nome]]` não pode aparecer nos backlinks nem na busca de um jogador comum (coberto nas Tasks 2 e 3).
- Impressão PDF de ficha/pista por um jogador vs pelo Mestre: campos `[data-print-private]` / notas secretas ficam ocultos quando o usuário atual não é o Mestre/dono autorizado (coberto na Task 4).
- Webhook do Discord manipulado com URL interna/local (`http://127.0.0.1` ou domínio externo arbitrário): Route Handler deve rejeitar qualquer host fora de `https://discord.com/api/webhooks/` ou `https://discordapp.com/api/webhooks/` (coberto na Task 5).
- Overlay OBS aberto durante troca de cena ou rolagem secreta do Mestre: rolagens secretas e nós ocultos não podem ser emitidos na rota/estado público de OBS (coberto na Task 5).

---

### Task 1: Compêndio dinâmico no Firestore (`compendium_entries`) & Seed dos 6 sistemas

**Files:**
- Modify: `firestore.rules`
- Modify: `src/lib/compendium/schema.ts`
- Create: `src/lib/firebase/compendiumDb.ts`
- Create: `scripts/seed-compendium.ts`
- Test: `src/lib/compendium/compendiumDb.test.ts` (+ teste de regras no emulador)

**Interfaces:**
- Consumes: `CompendiumItem` / schemas de `src/lib/compendium/`, `useOfficialCompendiumItems`.
- Produces: `useCampaignCompendium(campaignId: string, system: CampaignSystem)` combinando base local + `compendium_entries` + `campaigns/{id}/compendium`, com override por `slug` e suporte aos 6 sistemas temáticos.

- [ ] **Step 1: Escrever teste falhando em `src/lib/compendium/compendiumDb.test.ts` para merge e fallback local**

Testar que quando `remoteEntries` está vazio, retorna os itens locais do sistema, e quando há homebrew com mesmo `slug`, o homebrew prevalece respeitando `isVisibleToPlayers`.

- [ ] **Step 2: Rodar teste para confirmar falha**

Run: `npx vitest run src/lib/compendium/compendiumDb.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementar `compendiumDb.ts`, `scripts/seed-compendium.ts`, atualizar `schema.ts` e regras em `firestore.rules`**

- [ ] **Step 4: Rodar testes unitários + emulador Firestore + `npm run verify`**

Run: `npx vitest run src/lib/compendium/compendiumDb.test.ts && npm run verify -- src/lib/compendium/compendiumDb.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add firestore.rules src/lib/compendium/schema.ts src/lib/firebase/compendiumDb.ts scripts/seed-compendium.ts src/lib/compendium/compendiumDb.test.ts
git commit -m "feat(compendium): adiciona colecao dinamica no Firestore e fallback local"
```

---

### Task 2: Busca Rápida `Ctrl+K` unificada (Compêndio + Mundo)

**Files:**
- Modify: `src/components/layout/QuickSearchModal.tsx`
- Modify: `src/lib/compendium/merge.ts`
- Test: `src/lib/compendium/catalogFilters.test.ts`

**Interfaces:**
- Consumes: `useCampaignCompendium` (Task 1), resultados de Wiki/Locais/Documentos já filtrados por papel em `QuickSearchModal.tsx`.
- Produces: busca `Ctrl+K` retornando entradas visíveis do compêndio junto aos registros da campanha, sem vazar homebrew privado para jogadores.

- [ ] **Step 1: Escrever teste falhando em `catalogFilters.test.ts` garantindo filtragem de homebrew privado na busca unificada**

- [ ] **Step 2: Rodar teste para confirmar falha**

Run: `npx vitest run src/lib/compendium/catalogFilters.test.ts`
Expected: FAIL.

- [ ] **Step 3: Integrar índice do compêndio em `QuickSearchModal.tsx` respeitando `isStoryteller` e limite de resultados**

- [ ] **Step 4: Rodar testes e `npm run verify`**

Run: `npx vitest run src/lib/compendium/catalogFilters.test.ts && npm run verify -- src/lib/compendium/catalogFilters.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/layout/QuickSearchModal.tsx src/lib/compendium/merge.ts src/lib/compendium/catalogFilters.test.ts
git commit -m "feat(search): integra compendio dos 6 sistemas na busca rapida Ctrl+K"
```

---

### Task 3: Backlinks `[[Nome]]` na Wiki e Diário respeitando Névoa de Guerra

**Files:**
- Create: `src/lib/wiki/backlinks.ts`
- Test: `src/lib/wiki/backlinks.test.ts`
- Modify: `src/components/wiki/MentionText.tsx`
- Modify: hubs da Wiki (`src/components/wiki/NpcsHub.tsx`, `LocationsHub.tsx`, `FactionsHub.tsx`)

**Interfaces:**
- Consumes: registros autorizados de NPCs, Locais, Facções e Diário já recebidos pelo participante.
- Produces: `collectAuthorizedBacklinks(targetName: string, authorizedDocs: AuthorizedMentionSource[]): BacklinkEntry[]`.

- [ ] **Step 1: Escrever teste falhando em `src/lib/wiki/backlinks.test.ts`**

Testar resolução case-insensitive de `[[Nome]]` e exclusão garantida de documentos ocultos/não autorizados.

- [ ] **Step 2: Rodar teste para confirmar falha**

Run: `npx vitest run src/lib/wiki/backlinks.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementar `backlinks.ts` e exibir painel discreto de referências nos verbetes da Wiki**

- [ ] **Step 4: Rodar testes e `npm run verify`**

Run: `npx vitest run src/lib/wiki/backlinks.test.ts && npm run verify -- src/lib/wiki/backlinks.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/wiki/backlinks.ts src/lib/wiki/backlinks.test.ts src/components/wiki/MentionText.tsx src/components/wiki/NpcsHub.tsx src/components/wiki/LocationsHub.tsx src/components/wiki/FactionsHub.tsx
git commit -m "feat(wiki): resolve backlinks [[Nome]] respeitando Nevoa de Guerra"
```

---

### Task 4: Exportação editorial em PDF temático (`@media print`)

**Files:**
- Modify: `src/styles/print.css`
- Create: `src/styles/print-systems.css` (ou regras `@media print` por `data-system` / `data-edition`)
- Modify: `src/components/character/shared/SheetCockpitLayout.tsx` (botão Imprimir / PDF editorial)

**Interfaces:**
- Consumes: estado autorizado da ficha/pista atual em tela.
- Produces: impressão editorial paginada por sistema (Ordem 3 edições, V5, V20, Assimilação, Beyonders, Etmos) ocultando elementos interativos, botões e notas privadas não autorizadas.

- [ ] **Step 1: Implementar `src/styles/print-systems.css` e importar em `src/styles/print.css`**

- [ ] **Step 2: Conectar ação de impressão editorial e rodar `designGuard.test.ts` + `npm run verify`**

Run: `npx vitest run src/lib/designGuard.test.ts && npm run verify`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/styles/print.css src/styles/print-systems.css src/components/character/shared/SheetCockpitLayout.tsx
git commit -m "feat(print): adiciona folhas editoriais PDF por sistema via media print"
```

---

### Task 5: Overlay OBS (espectador) & Ponte Discord (webhook server-side)

**Files:**
- Modify: `src/app/tv/page.tsx`, `src/app/tv/tv.css` (suporte a modo transparente `?overlay=obs`)
- Create: `src/app/api/discord/webhook/route.ts`
- Create: `src/lib/server/discordWebhook.ts`
- Test: `src/lib/server/discordWebhook.test.ts`

**Interfaces:**
- Consumes: token de autenticação do Mestre + evento público da sessão/rolagem.
- Produces: `validateDiscordWebhookUrl(raw: string): URL` e `POST /api/discord/webhook` enviando apenas eventos públicos quando habilitado pelo Mestre.

- [ ] **Step 1: Escrever teste falhando em `src/lib/server/discordWebhook.test.ts`**

Testar rejeição de URLs não-HTTPS, IPs locais e domínios fora de `discord.com`/`discordapp.com`, e rejeição de payloads marcados como secretos.

- [ ] **Step 2: Rodar teste para confirmar falha**

Run: `npx vitest run src/lib/server/discordWebhook.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementar `discordWebhook.ts`, `src/app/api/discord/webhook/route.ts` e modo `?overlay=obs` em `src/app/tv/page.tsx`**

- [ ] **Step 4: Rodar testes + `npm run verify` + `npm run build`**

Run: `npx vitest run src/lib/server/discordWebhook.test.ts && npm run verify && npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/tv/page.tsx src/app/tv/tv.css src/app/api/discord/webhook/route.ts src/lib/server/discordWebhook.ts src/lib/server/discordWebhook.test.ts
git commit -m "feat(integrations): adiciona modo overlay OBS e ponte Discord server-side"
```
