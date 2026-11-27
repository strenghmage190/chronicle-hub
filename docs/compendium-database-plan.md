# Plano de Evolução do Compêndio & Banco de Dados do Chronicle Hub

Hoje o Chronicle Hub entrega um **Compêndio Integrado em Código** (`src/lib/compendium/vtm-v5.ts` e `src/lib/compendium/vtm-v20.ts`) com zero latência para criação guiada de personagens (V5 e V20) e preenchimento rápido dentro das fichas.

Este documento registra a arquitetura planejada para evoluir esse compêndio para **banco de dados dinâmico no Firestore**, mantendo compatibilidade com homebrew do Mestre e outros sistemas da mesa.

---

## Fase 1 — Estado Atual (Implementado)
- Catálogo tipado no repositório (`src/lib/compendium/`):
  - **V5:** 16 Clãs (Perdição, Compulsão, Disciplinas, sugestões de Conceito), 10 Tipos de Predador (com especialidades, disciplinas, ajustes de Humanidade/BP e Vantagens concedidas), poderes de nível 1–5 para todas as 12 Disciplinas, 27 Antecedentes/Qualidades/Defeitos/Loresheets e validadores de distribuição (`1×4, 3×3, 4×2, 1×1` e spreads de perícias).
  - **V20:** 25 Arquétipos (Natureza/Comportamento), poderes 1–5 para todas as 17 Disciplinas, 12 Antecedentes, 12 Qualidades, 12 Defeitos e validadores de prioridade (`7/5/3` e `13/9/5`).
- Integração direta no wizard de criação (`VampireCreationWizard.tsx`) e nas abas de Disciplinas / Vantagens das fichas (`CharacterSheet.tsx` e `V20CharacterSheet.tsx`).

---

## Fase 2 — Compêndio Global + Homebrew por Campanha no Firestore

### Estrutura de Coleções Sugerida
```text
compendium_entries/{entryId}                   # Catálogo global (leitura pública p/ autenticados, escrita via Admin SDK)
  - system: "vtm_v5" | "vtm_v20" | "ordem_paranormal" | "generic"
  - category: "clan" | "discipline_power" | "predator" | "advantage" | "ritual" | "ritual_ordem" | "origin" | "weapon"
  - name: string
  - slug: string
  - level?: number
  - tags: string[]
  - payload: map (dados específicos da categoria)
  - source: string (ex.: "V5 Core", "Cults of the Blood Gods", "Ordem Core")

campaigns/{campaignId}/compendium/{entryId}    # Itens customizados (homebrew) criados pelo Mestre da mesa
  - mesmos campos acima + createdBy, isVisibleToPlayers, updatedAt
```

### Estratégia de Merge (Fallback Seguro)
1. Criar um hook `useCampaignCompendium(campaignId, system)` que combina:
   - Base estática local (`src/lib/compendium/*`) — funciona mesmo offline ou sem seed prévio;
   - `compendium_entries` (global do Firestore, se populado);
   - `campaigns/{campaignId}/compendium` (homebrew do Mestre, sobrescrevendo por `slug` ou adicionando novas opções).
2. Atualizar `firestore.rules`:
   - `match /compendium_entries/{entryId}`: `allow read: if isSignedIn(); allow write: if false;` (gerenciado apenas por script Admin/CI).
   - `match /campaigns/{campaignId}/compendium/{entryId}`: `allow read: if isStoryteller(campaignId) || (isCampaignMember(campaignId) && resource.data.isVisibleToPlayers == true); allow write: if isStoryteller(campaignId);`.

---

## Fase 3 — Expansão para Ordem Paranormal & Busca Global
- **Compêndio Ordem Paranormal (`src/lib/compendium/ordem.ts`):**
  - Origens (com perícias treinadas e poderes de origem automáticos);
  - Trilhas de Combatente, Especialista e Ocultista (NEX 10%, 40%, 65%, 99%);
  - Poderes Paranormais & Rituais por Elemento (Sangue, Morte, Conhecimento, Energia, Medo) com custo em PE e efeitos normal/discente/verdadeiro;
  - Armas, Proteções e Itens Amaldiçoados com categoria e espaços de inventário.
- **Wizard de Criação de Agente (Ordem):** mesmo fluxo guiado de `VampireCreationWizard` para NEX inicial, atributos (`9` pts base 1), origem e classe.
- **Busca Rápida (`Ctrl+K`) unificada:** indexar o compêndio junto de NPCs/Locais/Documentos para o jogador consultar uma Disciplina, Ritual ou Qualidade no meio da sessão sem sair da ficha.
- **Script de Seed (`scripts/seed-compendium.ts`):** script idempotente usando `firebase-admin` para subir os arquivos de `src/lib/compendium/` para `compendium_entries`.
