# Onda 1A — Ordem Paranormal Criação em Página Inteira (3 Edições) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Habilitar criação de personagem em página inteira (`/c/[campaignId]/characters/new`) para **Ordem Paranormal** e substituir o formulário cru `VariantWizard.tsx` por dois rituais autorais completos para **Contos da Vigília (Gamma)** e **Renascimento Legado**, além do dossiê em página inteira para **Arquivo**.

**Architecture:** Reutilizar `WizardShell` com `presentation="page"` e `useRitualDraft` para persistência de rascunho; separar regras puras de validação/derivação em `ordemCreation.ts` testáveis em Vitest; construir `VigiliaWizard.tsx` (paleta preta/manila, `--gamma-brass`, cor por perfil, espiral tripla) e `LegadoWizard.tsx` (carvão fosco, amarelo-sinalização, fita de contenção, cortes chanfrados) com prévia no `/devkit` antes da ativação em rota.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript 5.9, CSS dedicado com tokens e container queries, Vitest 3.

**Spec:** `docs/superpowers/specs/2026-12-29-chronicle-hub-roadmap-design.md`

## Global Constraints

- **Âncora estética:** a criação em página inteira de cada edição de Ordem (Arquivo, Vigília e Legado) deve herdar diretamente a materialidade, tipografia e controles da respectiva ficha e do escudo do mestre.
- Sistema Livre (`generic`) fora de escopo; não alterar `GenericWizardSteps.tsx`.
- Proibições do `DESIGN.md`: nunca usar estética de terminal CRT/Matrix em Ordem nem controles escuros residuais sobre papel manila.
- Proibido "só mudar cor": cada edição precisa de materialidade, geometria e ornamentos próprios.
- Respeitar `data-fx="off"`, `prefers-reduced-motion`, larguras `320 px` / `375 px` / `1280 px` e alvos mínimos de `44 px`.
- Preservar compatibilidade de rascunhos salvos no `localStorage` e criação de fichas no formato esperado por `OrdemDossier.tsx`.
- Sempre rodar `npm run verify` ao final e trabalhar em branch derivada da `main`.

## Review Focus

- Rascunho salvo no formato antigo de `VariantWizard.tsx` carregado após a troca: `useRitualDraft` deve hidratar campos ausentes com defaults seguros de `newAgent` sem lançar erro (coberto na Task 3).
- Troca de campanha A (Vigília) → B (Legado) → A na rota `/characters/new`: a chave de escopo do wizard e `creationDraftKey` incluem `campaign.id` e `edition` para impedir vazamento de rascunho entre edições (coberto na Task 1).
- Modo rápido (`?modo=rapida`) para Arquivo, Vigília e Legado: deve pré-preencher valores válidos e permitir arquivar sem passar pelos passos guiados (coberto nas Tasks 2, 4 e 5).
- Campos longos de nome/vocação/origem em `375 px`: texto quebra dentro do contêiner sem overflow horizontal e mantendo botão de avanço >= 44 px (coberto nas Tasks 4 e 5).
- Jogador comum tentando ativar regras da casa (`allowHouseRules`): controle deve permanecer restrito a `isStoryteller` (coberto na Task 2 e validado nas Tasks 4 e 5).

---

### Task 1: Habilitar `/characters/new` em página inteira para `ordem_paranormal`

**Files:**
- Modify: `src/components/character/CharacterCreationWizard.tsx:24-52`
- Modify: `src/app/c/[campaignId]/characters/new/page.tsx:13-60`
- Test: `src/components/character/wizard/ordemRouteCreation.test.ts`

**Interfaces:**
- Consumes: `OrdemWizardSteps` em `src/components/character/wizard/OrdemWizardSteps.tsx`, `useCreationButton` em `CharacterCreationWizard.tsx`.
- Produces: export `OrdemWizard` em `CharacterCreationWizard.tsx` e `supportsCreationPage(system: CampaignSystem): boolean` permitindo `"vtm_v5" | "beyonders" | "ordem_paranormal"`.

- [ ] **Step 1: Escrever teste falhando para roteamento de criação em página inteira**

```ts
import { describe, expect, it } from "vitest";
import { supportsCreationPage } from "../CharacterCreationWizard";

describe("supportsCreationPage", () => {
  it("habilita página inteira para vtm_v5, beyonders e ordem_paranormal", () => {
    expect(supportsCreationPage("ordem_paranormal")).toBe(true);
    expect(supportsCreationPage("vtm_v5")).toBe(true);
    expect(supportsCreationPage("beyonders")).toBe(true);
    expect(supportsCreationPage("generic")).toBe(false);
  });
});
```

- [ ] **Step 2: Rodar teste para verificar falha**

Run: `npx vitest run src/components/character/wizard/ordemRouteCreation.test.ts`
Expected: FAIL com `supportsCreationPage is not a function`.

- [ ] **Step 3: Atualizar `CharacterCreationWizard.tsx` e `src/app/c/[campaignId]/characters/new/page.tsx`**

Exportar `supportsCreationPage` e `OrdemWizard = lazy(ordem)` em `CharacterCreationWizard.tsx`; atualizar `useCreationButton` para usar `supportsCreationPage(system)` e atualizar `NewCharacterPage` para renderizar `<OrdemWizard presentation="page" initialMode={fast ? "quick" : "guided"} ... />` quando `system === "ordem_paranormal"`.

- [ ] **Step 4: Rodar teste e `npm run verify`**

Run: `npx vitest run src/components/character/wizard/ordemRouteCreation.test.ts && npm run verify -- src/components/character/wizard/ordemRouteCreation.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/character/CharacterCreationWizard.tsx src/app/c/[campaignId]/characters/new/page.tsx src/components/character/wizard/ordemRouteCreation.test.ts
git commit -m "feat(ordem): habilita criacao de personagem em pagina inteira"
```

---

### Task 2: Adaptar `ClassicWizard` (Arquivo) para `presentation="page"`

**Files:**
- Modify: `src/components/character/wizard/OrdemWizardSteps.tsx:58-200` (e passagem de `presentation` ao `WizardShell`)
- Modify: `src/components/character/wizard/ordem-dossier.css`
- Test: `src/components/character/wizard/ordem/ordemWizardMotion.test.ts`

**Interfaces:**
- Consumes: `OrdemWizardStepsProps` (adicionar `presentation?: "page" | "dialog"`), `WizardShell`.
- Produces: `OrdemWizardSteps` aceitando `presentation` e repassando ao `ClassicWizard` e aos wizards de variante.

- [ ] **Step 1: Escrever teste falhando validando estado de `presentation` e modo rápido**

Adicionar asserção em `ordemWizardMotion.test.ts` garantindo que o mapeamento de etapas e tiers de NEX funciona para `presentation="page"` e `mode="quick"` sem exigir modal aberto.

- [ ] **Step 2: Rodar teste para confirmar falha**

Run: `npx vitest run src/components/character/wizard/ordem/ordemWizardMotion.test.ts`
Expected: FAIL na nova asserção.

- [ ] **Step 3: Atualizar `OrdemWizardSteps.tsx` e `ordem-dossier.css`**

Adicionar `presentation?: "page" | "dialog"` em `OrdemWizardStepsProps` (padrão `"dialog"`), repassar ao `WizardShell` do `ClassicWizard` garantindo altura/scroll em tela cheia (`min-h-dvh`), preservando `OrdemPentagramSvg`, `OrdemCredentialCutIn` e trava de `allowHouseRules` exclusiva para `isStoryteller`.

- [ ] **Step 4: Rodar testes e `npm run verify`**

Run: `npx vitest run src/components/character/wizard/ordem/ordemWizardMotion.test.ts && npm run verify -- src/components/character/wizard/ordem/ordemWizardMotion.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/character/wizard/OrdemWizardSteps.tsx src/components/character/wizard/ordem-dossier.css src/components/character/wizard/ordem/ordemWizardMotion.test.ts
git commit -m "feat(ordem): adapta dossie de criacao Arquivo para pagina inteira"
```

---

### Task 3: Expandir lógica pura e validação de criação (`ordemCreation.ts`)

**Files:**
- Modify: `src/components/character/wizard/ordemCreation.ts`
- Modify: `src/components/character/wizard/ordemCreation.test.ts`

**Interfaces:**
- Consumes: `AgentDraft`, `Variant`, `newAgent`, `prepareAgent` em `ordemCreation.ts`.
- Produces: suporte explícito às 10 vocações do Gamma (`VIGILIA_VOCATIONS`), validação de perfil (`Analista` | `Executor` | `Vigilante`), hidratação segura `hydrateAgentDraft(edition: Variant, raw: unknown): AgentDraft` e preenchimento rápido `quickAgent(edition: Variant): AgentDraft`.

- [ ] **Step 1: Escrever testes falhando em `ordemCreation.test.ts`**

Testar:
1. `hydrateAgentDraft("vigilia", { name: "Agente X" })` preenche campos ausentes sem lançar erro;
2. `quickAgent("vigilia")` e `quickAgent("legado")` produzem `prepareAgent(edition, draft).errors` vazio;
3. Seleção de vocação do Gamma e trilha do Legado reflete nos campos iniciais de `systemData`.

- [ ] **Step 2: Rodar teste para confirmar falha**

Run: `npx vitest run src/components/character/wizard/ordemCreation.test.ts`
Expected: FAIL com funções não definidas.

- [ ] **Step 3: Implementar `hydrateAgentDraft`, `quickAgent` e regras de vocação/trilha em `ordemCreation.ts`**

Reutilizar catálogos de `src/components/character/gammaVocations.ts` e `src/components/devkit/ordemIdentity.ts` sem duplicar listas.

- [ ] **Step 4: Rodar testes e `npm run verify`**

Run: `npx vitest run src/components/character/wizard/ordemCreation.test.ts && npm run verify -- src/components/character/wizard/ordemCreation.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/character/wizard/ordemCreation.ts src/components/character/wizard/ordemCreation.test.ts
git commit -m "feat(ordem): expande validacao e hidratacao de rascunho para Vigilia e Legado"
```

---

### Task 4: Criar `VigiliaWizard.tsx` e `vigilia-wizard.css` (Contos da Vigília)

**Files:**
- Create: `src/components/character/wizard/ordem/VigiliaWizard.tsx`
- Create: `src/components/character/wizard/ordem/vigilia-wizard.css`
- Modify: `src/components/devkit/OrdemLab.tsx` (adicionar preview opcional de criação ou validar tokens compartilhados)
- Test: `src/lib/designGuard.test.ts`

**Interfaces:**
- Consumes: `OrdemWizardStepsProps`, `WizardShell`, `hydrateAgentDraft`, `quickAgent`, `prepareAgent` (`ordemCreation.ts`), `gammaVocations.ts`.
- Produces: `export function VigiliaWizard(props: OrdemWizardStepsProps & { presentation?: "page" | "dialog" })`.

- [ ] **Step 1: Escrever teste de fumaça/estrutura e garantir que `designGuard` não acusa violações**

Testar em `ordemCreation.test.ts` que o preset de modo rápido da Vigília casa com os perfis `Analista`/`Executor`/`Vigilante` e que as classes de `vigilia-wizard.css` respeitam tokens e `data-fx="off"`.

- [ ] **Step 2: Implementar `vigilia-wizard.css` e `VigiliaWizard.tsx`**

Implementar em `WizardShell` (`presentation="page"`):
- Estética preta/manila (`--stock: #050505` / `#110e09`), `--gamma-brass: #ba8845`, cor reativa ao Perfil (`Analista` azul, `Executor` carmesim, `Vigilante` verde);
- Passo 1 (Perfil & Vocação): cards táteis para os 3 perfis e as 10 vocações do Gamma;
- Passo 2 (Espiral Tripla & Atributos): seletor de dados `d4`–`d12` disposto sobre a espiral tripla SVG (`public/images/ordem/gamma-*.svg`);
- Passo 3 (Perícias & Arsenal): busca de perícias com indicador de treino e equipamento inicial;
- Passo 4 (Credencial & Retrato): preview ao vivo com carimbo, selo e upload de retrato; alvos >= 44 px em 375 px e 1280 px.

- [ ] **Step 3: Validar `designGuard`, `verify` e visualização no DevKit / navegador em 375 e 1280 px**

Run: `npx vitest run src/lib/designGuard.test.ts src/components/character/wizard/ordemCreation.test.ts && npm run verify -- src/components/character/wizard/ordemCreation.test.ts`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/components/character/wizard/ordem/VigiliaWizard.tsx src/components/character/wizard/ordem/vigilia-wizard.css src/components/character/wizard/ordemCreation.test.ts
git commit -m "feat(ordem): cria ritual de criacao autoral para Contos da Vigilia"
```

---

### Task 5: Criar `LegadoWizard.tsx`, conectar em `OrdemWizardSteps` e remover `VariantWizard.tsx`

**Files:**
- Create: `src/components/character/wizard/ordem/LegadoWizard.tsx`
- Create: `src/components/character/wizard/ordem/legado-wizard.css`
- Modify: `src/components/character/wizard/OrdemWizardSteps.tsx:81-86`
- Delete or Deprecate: `src/components/character/wizard/VariantWizard.tsx` e `src/components/character/wizard/ordem-creation.css` (após confirmar zero importações restantes)

**Interfaces:**
- Consumes: `OrdemWizardStepsProps`, `WizardShell`, `prepareAgent`, `legacyOrigins`, `trailOptions` (`ordemIdentity.ts`).
- Produces: `export function LegadoWizard(props: OrdemWizardStepsProps & { presentation?: "page" | "dialog" })` conectado no switch de edição de `OrdemWizardSteps.tsx`.

- [ ] **Step 1: Verificar com `grep` que `VariantWizard` só é importado por `OrdemWizardSteps.tsx`**

Run: `grep -rn "VariantWizard\|ordem-creation.css" src/`
Expected: apenas `OrdemWizardSteps.tsx` e `VariantWizard.tsx`.

- [ ] **Step 2: Implementar `legado-wizard.css` e `LegadoWizard.tsx`**

Implementar em `WizardShell`:
- Identidade própria do Legado: carvão industrial fosco, amarelo-sinalização, fita de contenção e cantos chanfrados (`clip-path`), sem herdar o visual de `Arquivo` nem `Vigília`;
- Etapas: Identidade & Origem → Trilha Renascida & NEX → Atributos & Perícias → Equipamento & Credencial Chanfrada;
- Modo rápido funcional via `quickAgent("legado")`.

- [ ] **Step 3: Conectar `VigiliaWizard` e `LegadoWizard` em `OrdemWizardSteps.tsx` e remover `VariantWizard.tsx` / `ordem-creation.css`**

- [ ] **Step 4: Rodar `npm run verify` e `npm run build`**

Run: `npm run verify && npm run build`
Expected: PASS sem imports quebrados ou erros de tipo.

- [ ] **Step 5: Commit**

```bash
git add src/components/character/wizard/ordem/LegadoWizard.tsx src/components/character/wizard/ordem/legado-wizard.css src/components/character/wizard/OrdemWizardSteps.tsx
git rm src/components/character/wizard/VariantWizard.tsx src/components/character/wizard/ordem-creation.css
git commit -m "feat(ordem): cria ritual Renascimento Legado e substitui VariantWizard"
```
