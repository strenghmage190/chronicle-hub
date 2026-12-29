# Onda 4A — Produção, Operação Zero IA, Visual & Performance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fechar a prontidão de produção do Chronicle Hub substituindo as artes sinalizadas com IA (Operação Zero IA), expandindo `tests/visual/` (Operação Névoa) para todos os **6 sistemas**, reduzindo o JS inicial abaixo de 500 kB nas rotas pesadas e concluindo o hardening de segurança/visibilidade.

**Architecture:** Executar em 4 frentes independentes: (1) substituição de ativos C2PA/IA por domínio público verificado e limpeza de órfãos; (2) ampliação da bancada `tests/visual/mesa.tsx` e `mesa.spec.ts` para os 6 sistemas em `1440×900` e `390×844`; (3) code-splitting estrito e paginação/limite na busca medidos por `scripts/measure-route-js.mjs`; (4) matriz de visibilidade TV/OBS/Co-Mestre no emulador + `Content-Security-Policy-Report-Only`.

**Tech Stack:** Next.js 15, Playwright (`tests/visual`), Vitest 3, Firebase Firestore Emulator, `scripts/measure-route-js.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-29-chronicle-hub-roadmap-design.md`

## Global Constraints

- Sistema Livre (`generic`) permanece fora de escopo das capturas visuais de sistema temático.
- Operação Zero IA: proibido adicionar imagens geradas por IA; registrar fonte e licença de cada substituição em `docs/auditoria-imagens.md` e `docs/auditoria-imagens.csv`.
- Em `tests/visual/`, bloquear requisições externas e validar `1440×900` (`1280`) e `390×844` (`375`) incluindo `data-fx="off"` e texto longo.
- CSP deve entrar primeiro como `Content-Security-Policy-Report-Only`; App Check enforcement só deve ser ativado quando `NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY` e origens externas estiverem confirmadas no ambiente publicado.
- `npm run verify` e `npm run build` obrigatórios.

## Review Focus

- Referência quebrada (404) após remover `public/images/auth-backdrop.jpg`, `campaign-banner.jpg` ou `public/landing/assets/*`: grep completo no código e teste de carregamento sem 404 (coberto na Task 1).
- Diferença de fontes ou requisições externas nos snapshots Playwright dos 6 sistemas: `tests/visual/mesa.spec.ts` deve rodar isolado contra build local com rede externa bloqueada (coberto na Task 2).
- Regressão funcional ao mover imports estáticos para `dynamic()` para baixar JS <500 kB: validar reabertura de Mapa, Escudo e entrada de campanha em troca rápida A → B → A (coberto na Task 3).
- Vazamento de registro oculto/individual em projeção `/tv`, cache ou visão de Co-Mestre: matriz automatizada no emulador local do Firestore cobrindo todos os papéis (coberto na Task 4).
- CSP bloqueando Cloudinary ou Firebase Auth/Firestore em produção caso ativado cedo demais: configurar exclusivamente `Content-Security-Policy-Report-Only` nesta onda com lista explícita de origens (coberto na Task 4).

---

### Task 1: Operação Zero IA nas imagens sinalizadas

**Files:**
- Replace/Remove: `public/images/auth-backdrop.jpg`, `public/images/campaign-banner.jpg`, `public/landing/assets/card-vampire.png`, `public/landing/assets/card-paranormal.png`, `public/landing/assets/card-worldbuilding.png`, `public/landing/assets/hero-bg.png` (e demais arquivos órfãos sinalizados no inventário)
- Modify: `src/components/landing/*`, `src/app/(auth)/login/page.tsx`, `src/app/(auth)/register/page.tsx`
- Modify: `docs/auditoria-imagens.md`, `docs/auditoria-imagens.csv`

**Interfaces:**
- Consumes: inventário em `docs/auditoria-imagens.md` e `src/components/worlds/Worlds.tsx` (capas compartilhadas).
- Produces: ativos locais em domínio público/acervo próprio verificado sem metadados C2PA de IA e zero referências a arquivos removidos.

- [ ] **Step 1: Mapear todas as referências literais às imagens sinalizadas com `grep`**

Run: `grep -rnE "auth-backdrop|campaign-banner|landing/assets" src/`

- [ ] **Step 2: Substituir por ativos verificados (domínio público / gravuras / fotos locais auditadas), remover órfãos e atualizar `docs/auditoria-imagens.md` + `docs/auditoria-imagens.csv`**

- [ ] **Step 3: Validar build e ausência de referências quebradas**

Run: `npm run verify && npm run build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add public/ src/components/landing/ src/app/\(auth\)/ docs/auditoria-imagens.md docs/auditoria-imagens.csv
git commit -m "chore(assets): substitui imagens sinalizadas com IA na Operacao Zero IA"
```

---

### Task 2: Expandir Operação Névoa (`tests/visual/`) para os 6 sistemas

**Files:**
- Modify: `tests/visual/mesa.tsx`
- Modify: `tests/visual/mesa.spec.ts`
- Create: snapshots de referência em `tests/visual/referencias/` (revisados manualmente)

**Interfaces:**
- Consumes: componentes de ficha, escudo e mundo de `ordem_paranormal` (3 edições), `vtm_v5`, `vtm_v20`, `assimilacao`, `beyonders` e `etmos`.
- Produces: cobertura visual determinística dos **6 sistemas** em `1440×900` e `390×844` (incluindo `data-fx="off"` e texto longo).

- [ ] **Step 1: Adicionar cenários determinísticos locais para V5, V20, Assimilação, Beyonders e Etmos em `tests/visual/mesa.tsx`**

- [ ] **Step 2: Adicionar casos de teste em `tests/visual/mesa.spec.ts` (incluindo verificação de largura das regiões e zero overflow horizontal)**

- [ ] **Step 3: Gerar e inspecionar snapshots em `test-results/` e aprovar em `tests/visual/referencias/`**

Run: `npm run test:visual -- --update-snapshots && npm run test:visual`
Expected: PASS em ambos os projetos (`1440` e `390`).

- [ ] **Step 4: Commit**

```bash
git add tests/visual/
git commit -m "test(visual): expande Operacao Nevoa para todos os 6 sistemas tematicos"
```

---

### Task 3: Redução de JS inicial (<500 kB) e limites na busca global

**Files:**
- Modify: `src/app/c/[campaignId]/page.tsx`, `src/components/map/CampaignMapView.tsx`, `src/components/storyteller/SessionDashboard.tsx`
- Modify: `src/components/layout/QuickSearchModal.tsx`
- Modify: `docs/performance-2026-12-12.md` (registrar nova medição comparativa)

**Interfaces:**
- Consumes: `scripts/measure-route-js.mjs`.
- Produces: JS inicial `< 500 kB` gzipped nas rotas `/c/[campaignId]/page`, `/c/[campaignId]/map/page` e `/c/[campaignId]/session/page`, com limite explícito de leitura na busca.

- [ ] **Step 1: Medir baseline atual**

Run: `npm run build && node scripts/measure-route-js.mjs`

- [ ] **Step 2: Mover painéis/bibliotecas pesados (Leaflet helpers, `@xyflow`, editores de escudo não ativos) para `dynamic()` sob demanda e limitar leituras de `QuickSearchModal.tsx`**

- [ ] **Step 3: Re-medir e confirmar `< 500 kB` nas 3 rotas + rodar `npm run verify`**

Run: `npm run verify && npm run build && node scripts/measure-route-js.mjs`
Expected: PASS e todas as rotas `< 500 kB`.

- [ ] **Step 4: Commit**

```bash
git add src/app/c/\[campaignId\]/page.tsx src/components/map/CampaignMapView.tsx src/components/storyteller/SessionDashboard.tsx src/components/layout/QuickSearchModal.tsx docs/performance-2026-12-12.md
git commit -m "perf(bundle): reduz JS inicial de mapa, escudo e entrada abaixo de 500 kB"
```

---

### Task 4: Hardening de segurança, matriz de visibilidade e CSP Report-Only

**Files:**
- Modify: `next.config.ts` (ou `next.config.mjs`)
- Create/Modify: testes de emulador Firestore para matriz Jogador / Mestre / Co-Mestre / TV / Exportação (ex.: `src/lib/firebase/visibilityMatrix.emulator.test.ts`)
- Modify: `docs/revisao-seguranca-2026-12-12.md`

**Interfaces:**
- Consumes: `firestore.rules`, `/tv` e projeções de campanha.
- Produces: suíte de matriz de visibilidade no emulador + cabeçalho `Content-Security-Policy-Report-Only` seguro em produção.

- [ ] **Step 1: Escrever testes no emulador cobrindo isolamento entre campanhas, Co-Mestre, `/tv` e exportação compartilhada**

- [ ] **Step 2: Configurar `Content-Security-Policy-Report-Only` em `next.config.*` permitindo explicitamente Firebase e `res.cloudinary.com`**

- [ ] **Step 3: Rodar testes no emulador + `npm run verify` + `npm run build`**

Run: `npm run verify && npm run build` (e comando de emulador do projeto para `visibilityMatrix.emulator.test.ts`)
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add next.config.* src/lib/firebase/visibilityMatrix.emulator.test.ts docs/revisao-seguranca-2026-12-12.md
git commit -m "security: adiciona matriz de visibilidade no emulador e CSP Report-Only"
```
