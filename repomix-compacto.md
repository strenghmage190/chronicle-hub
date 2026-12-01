This file is a merged representation of a subset of the codebase, containing files not matching ignore patterns, combined into a single document by Repomix.
The content has been processed where content has been compressed (code blocks are separated by ⋮---- delimiter).

# File Summary

## Purpose
This file contains a packed representation of a subset of the repository's contents that is considered the most important context.
It is designed to be easily consumable by AI systems for analysis, code review,
or other automated processes.

## File Format
The content is organized as follows:
1. This summary section
2. Repository information
3. Directory structure
4. Repository files (if enabled)
5. Multiple file entries, each consisting of:
  a. A header with the file path (## File: path/to/file)
  b. The full contents of the file in a code block

## Usage Guidelines
- This file should be treated as read-only. Any changes should be made to the
  original repository files, not this packed version.
- When processing this file, use the file path to distinguish
  between different files in the repository.
- Be aware that this file may contain sensitive information. Handle it with
  the same level of security as you would the original repository.

## Notes
- Some files may have been excluded based on .gitignore rules and Repomix's configuration
- Binary files are not included in this packed representation. Please refer to the Repository Structure section for a complete list of file paths, including binary files
- Files matching these patterns are excluded: .agents/**, repomix-output*
- Files matching patterns in .gitignore are excluded
- Files matching default ignore patterns are excluded
- Content has been compressed - code blocks are separated by ⋮---- delimiter
- Files are sorted by Git change count (files with more changes are at the bottom)

# Directory Structure
````
.codex/
  hooks.json
.impeccable/
  config.json
docs/
  compendium-database-plan.md
  world-anvil-ux-reference.md
public/
  images/
    themes/
      chronicle-obsidian.jpg
      crimson-gothic.jpg
      cyber-noir.jpg
      dark-fantasy.jpg
      terminal-ecdise.jpg
      victorian-occult.jpg
    auth-backdrop.jpg
    campaign-banner.jpg
    grain.jpg
scripts/
  sync-obsidian-inventory.sh
src/
  app/
    (auth)/
      login/
        layout.tsx
        page.tsx
      register/
        layout.tsx
        page.tsx
    api/
      geocode/
        route.ts
      upload/
        route.ts
    c/
      [campaignId]/
        board/
          page.tsx
        characters/
          [characterId]/
            page.tsx
          page.tsx
        diary/
          page.tsx
        documents/
          page.tsx
        factions/
          page.tsx
        locations/
          page.tsx
        map/
          page.tsx
        npcs/
          page.tsx
        relations/
          page.tsx
        session/
          page.tsx
        layout.tsx
        loading.tsx
        page.tsx
    campaigns/
      layout.tsx
      page.tsx
    apple-icon.png
    globals.css
    icon.svg
    layout.tsx
    manifest.ts
    page.tsx
  components/
    board/
      EcdiseBoardBridge.tsx
    character/
      CharacterList.tsx
      CharacterSheet.tsx
      GenericCharacterSheet.tsx
      OrdemCharacterSheet.tsx
      SecretNotesPanel.tsx
      SystemCharacterSheet.tsx
      V20CharacterSheet.tsx
      VampireCreationWizard.tsx
    chronicle/
      PlayerChronicleHome.tsx
    diary/
      DiaryHub.tsx
    dice/
      DiceDrawer.tsx
      DiceDrawerPanel.tsx
    documents/
      DocumentsHub.tsx
    layout/
      AppShell.tsx
      CampaignAppearanceModal.tsx
      CampaignBackdrop.tsx
      CampaignSwitcher.tsx
      QuickSearchModal.tsx
    live/
      InitiativeTracker.tsx
      SpotlightOverlay.tsx
    map/
      LeafletMapCanvas.tsx
      TerritoryMapHub.tsx
    providers/
      AuthProvider.tsx
      CampaignProvider.tsx
    rpg/
      index.tsx
    storyteller/
      SessionDashboard.tsx
    ui/
      DetailDrawer.tsx
      DotRating.tsx
      FirebaseSetupBanner.tsx
      HumanityTracker.tsx
      HungerTracker.tsx
      ImageCropModal.tsx
      ImageUpload.tsx
      Modal.tsx
      PageHeroHeader.tsx
      ThreeStateTracker.tsx
      ToastProvider.tsx
    wiki/
      FactionsHub.tsx
      LocationsHub.tsx
      MentionText.tsx
      MentionTextarea.tsx
      NpcsHub.tsx
      RelationsGraphCanvas.tsx
      RelationsHub.tsx
  lib/
    bridge/
      ecdise.test.ts
      ecdise.ts
    compendium/
      vtm-v20.ts
      vtm-v5.ts
      vtm.test.ts
    dice/
      dispatch.ts
      engine.test.ts
      engine.ts
    export/
      chronicle.test.ts
      chronicle.ts
    firebase/
      auth.ts
      campaigns.ts
      characters.ts
      config.ts
      diary.ts
      dice.ts
      documents.ts
      live.ts
      liveStore.test.ts
      liveStore.ts
      map.test.ts
      map.ts
      relations.ts
      timeline.ts
      wiki.ts
    systems/
      catalog.ts
      generic.ts
      ordem.ts
      permissions.ts
      systems.test.ts
      types.ts
      v20.ts
    upload/
      cloudinary.ts
    v5/
      constants.ts
      rules.test.ts
      rules.ts
      types.ts
    wiki/
      editorial.test.ts
      mentions.test.ts
      mentions.ts
    utils.ts
.antigravityignore
.gitattributes
.gitignore
.graphifyignore
.vercelignore
AGENTS.md
eslint.config.mjs
firebase.json
firestore.indexes.json
firestore.rules
next.config.ts
package.json
postcss.config.mjs
skills-lock.json
tsconfig.json
vitest.config.ts
````

# Files

## File: scripts/sync-obsidian-inventory.sh
````bash
#!/bin/sh
# Inventário de linhas dos arquivos regulares sob src/ -> Obsidian (0 tokens).
# Dependências externas: find, sort, wc, mkdir, date, git (resto: builtins do shell).
# Gerado automaticamente — não editar à mão.

cd "$(git rev-parse --show-toplevel)" || exit 1

DEST="/home/guaxinim/Meu-Cerebro/99-Graphify/vampiras/INVENTARIO_ARQUIVOS.md"
mkdir -p "${DEST%/*}"

DATA="$(date '+%Y-%m-%d %H:%M:%S')"
COMMIT="$(git rev-parse --short HEAD)"

TOTAL_ARQ=0
TOTAL_LINHAS=0
TOTAL_ACIMA=0
PASTA_ATUAL=""

{
  printf '# Inventário de Arquivos — Vampiras\n\n'
  printf '> Gerado automaticamente — não editar à mão.\n\n'
  printf -- '- Data: %s\n' "$DATA"
  printf -- '- Commit: %s\n' "$COMMIT"
  printf -- '- Base: `src/` (contagem via `wc -l < arquivo`)\n'

  while IFS= read -r ARQ; do
    [ -n "$ARQ" ] || continue

    PASTA=${ARQ%/*}
    if [ "$PASTA" != "$PASTA_ATUAL" ]; then
      printf '\n## %s\n\n' "$PASTA"
      PASTA_ATUAL=$PASTA
    fi

    LINHAS=$(wc -l < "$ARQ")
    LINHAS=$((LINHAS + 0))  # normaliza espaços à esquerda (wc BSD/macOS)

    BASE=${ARQ##*/}
    EXT=${BASE##*.}
    [ "$EXT" = "$BASE" ] && EXT=""

    case $EXT in
      css|scss|sass|less)           TIPO='🎨 CSS' ;;
      tsx|jsx|vue|svelte)           TIPO='componente' ;;
      ts|js|mjs|cjs)                TIPO='lib' ;;
      json|yaml|yml|toml)           TIPO='config' ;;
      md|mdx)                       TIPO='doc' ;;
      html|htm)                     TIPO='template' ;;
      svg|png|jpg|jpeg|gif|webp)    TIPO='asset' ;;
      *)                            TIPO='arquivo' ;;
    esac

    ALERTA=""
    if [ "$LINHAS" -gt 300 ]; then
      ALERTA=' ⚠️ >300 linhas'
      TOTAL_ACIMA=$((TOTAL_ACIMA + 1))
    fi

    printf -- '- `%s` — %s linhas — %s%s\n' "$ARQ" "$LINHAS" "$TIPO" "$ALERTA"

    TOTAL_ARQ=$((TOTAL_ARQ + 1))
    TOTAL_LINHAS=$((TOTAL_LINHAS + LINHAS))
  done <<EOF
$(find src -type f | sort)
EOF

  printf '\n---\n\n## Resumo\n\n'
  printf -- '- Total de arquivos: %s\n' "$TOTAL_ARQ"
  printf -- '- Total de linhas: %s\n' "$TOTAL_LINHAS"
  printf -- '- Arquivos com >300 linhas: %s\n' "$TOTAL_ACIMA"
} > "$DEST"
````

## File: .antigravityignore
````
node_modules/
.next/
dist/
build/
coverage/
.git/
.agents/
.opencode/
.claude/
graphify-out/graph.html
*.min.js
*.map
*.png
*.jpg
*.jpeg
*.webp
*.pdf
package-lock.json
pnpm-lock.yaml
````

## File: .gitattributes
````
graphify-out/graph.json merge=graphify
````

## File: .graphifyignore
````
.agents/
.opencode/
.claude/
.gemini/
.codex/
.impeccable/
*.min.js
*.umd.js
graphify-out/
````

## File: AGENTS.md
````markdown
# Memória e Navegação do Projeto

## 1. Economia de Tokens (Graphify)
- ANTES de usar `grep`, `glob` ou ler vários arquivos para entender o projeto, consulte `graphify-out/GRAPH_REPORT.md` e use o grafo do Graphify (`graphify-out/graph.json`) para identificar exatamente quais arquivos/funções são relevantes.
- Só abra os arquivos de código necessários após localizar os nós no grafo.

## 2. Segundo Cérebro (Obsidian)
- O Vault do projeto fica em: `/home/guaxinim/Meu-Cerebro/01-Projetos/vampiras/`
- **Início de tarefa complexa:** Leia `CONTEXTO.md` (índice curto) e, se precisar de histórico recente, as últimas entradas de `SESSOES.md`. Abra subnotas de `Arquitetura/` ou `Modulos/` somente se a tarefa envolver aquele assunto.
- **Fim de tarefa importante:** Quando tomarmos uma decisão de arquitetura, resolvermos um bug difícil ou mudarmos regras de negócio, sugira ou adicione um resumo objetivo (3 a 5 linhas com data) em `SESSOES.md` e atualize `CONTEXTO.md` se necessário.
- **Regra de ouro:** NUNCA edite nem crie arquivos dentro de `02-Notas-Pessoais/`.

## 3. Memória sob demanda (Obsidian)
- Por padrão, leia apenas `CONTEXTO.md` — ele é o índice curto com `[[wikilinks]]` para as demais notas.
- Abra `Arquitetura/Stack-e-Rotas.md` para stack, rotas, temas e ADR-001; `Arquitetura/Firebase-e-Dados.md` para Auth, Firestore, regras e uploads.
- Abra `Modulos/Fichas-RPG.md`, `Modulos/Mapa-Territorios.md`, `Modulos/Wiki-e-Relacoes.md` ou `Modulos/Sessao-e-Dados.md` somente quando a tarefa envolver aquele módulo. Use `Ideias-e-Roadmap.md` para bugs conhecidos e ideias futuras.
- NÃO carregue todas as notas de uma vez: isso gasta tokens à toa.
- Continue consultando `graphify-out/GRAPH_REPORT.md` e o grafo antes de `grep`/`glob`, e nunca edite nada em `02-Notas-Pessoais/`.

## Economia de Tokens (Antigravity)
- Consulte `graphify-out/GRAPH_REPORT.md` e `CONTEXTO.md` ANTES de usar grep/find.
- Leia apenas os arquivos e trechos (linhas) estritamente necessários; nunca varra o projeto inteiro.
- NÃO abra o Browser Subagent nem gere artefatos/walkthroughs longos a menos que eu peça explicitamente.
- Ao rodar testes, rode apenas o arquivo afetado (ex: `npx vitest run <arquivo>`), nunca a suíte inteira sem eu pedir.
- Responda de forma telegráfica (sem introduções, sem repetir código intacto, apenas resumo curto do que mudou).
````

## File: .codex/hooks.json
````json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write|apply_patch",
        "hooks": [
          {
            "type": "command",
            "command": "[ ! -f \".agents/skills/impeccable/scripts/impeccable\" ] || \".agents/skills/impeccable/scripts/impeccable\" hook",
            "commandWindows": "cmd /c if exist \".agents\\skills\\impeccable\\scripts\\impeccable.cmd\" \".agents\\skills\\impeccable\\scripts\\impeccable.cmd\" hook",
            "timeout": 5,
            "statusMessage": "Checking UI changes"
          }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "[ ! -f \".agents/skills/impeccable/scripts/impeccable\" ] || \".agents/skills/impeccable/scripts/impeccable\" hook",
            "commandWindows": "cmd /c if exist \".agents\\skills\\impeccable\\scripts\\impeccable.cmd\" \".agents\\skills\\impeccable\\scripts\\impeccable.cmd\" hook",
            "timeout": 30,
            "statusMessage": "Design deep pass"
          }
        ]
      }
    ]
  }
}
````

## File: .impeccable/config.json
````json
{
  "hook": {
    "enabled": true,
    "limits": {
      "maxFindings": 5,
      "maxChars": 8000
    }
  }
}
````

## File: docs/compendium-database-plan.md
````markdown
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
````

## File: docs/world-anvil-ux-reference.md
````markdown
# World Anvil UX & Architecture Reference (Clean-Room Study)

> Documento de referência criado a partir da inspeção **100% somente leitura** do workspace logado (`https://www.worldanvil.com/p/desktop`), mundos públicos e guias oficiais do World Anvil, visando reconstruir do zero no **Chronicle Hub** (Next.js 15 + Tailwind CSS v4 + Firebase Firestore) os melhores padrões de UX adaptados aos nossos temas (`obsidian`, `crimson-gothic`, `terminal-ecdise`, `victorian-occult`, `dark-fantasy`, `cyber-noir`) e múltiplos sistemas (`vtm_v5`, `vtm_v20`, `ordem_paranormal`, `generic`).
>
> **Nota:** Nenhum código-fonte proprietário ou asset visual do World Anvil foi copiado. Toda a implementação do Chronicle Hub é autoral.

---

## 1. Desktop / Workspace, Rails de Navegação e Árvore de Categorias

### O que observamos no World Anvil
- **Shell de 3 zonas no Desktop:**
  1. **Rail Primário Esquerdo** recolhível (ícones compactos ~48px ou barra expandida ~215px com legenda): busca global (`Ctrl+K`), conteúdo do mundo (`Articles & World`, `Maps`, `Timelines`, `Statblocks`, `Secrets`), ferramentas avançadas colapsáveis (`Chronicles`, `Historical Events`, `Content Trees`, `Calendars`, `Player Characters`) e atalhos de mesa (`Campaign`, `Storyteller Screen`).
  2. **Drawer Intermediário (Split-Pane Tree / Lista):** no workspace Athena, abrir conteúdo exibe uma coluna intermediária dedicada à **árvore de categorias/artigos** com:
     - Seletor de **modo de visualização / ordenação** (*Tree, List, Uncategorized, Stub, Template Type, Storyteller's Notes, Recently Updated, Untagged*).
     - Campo **Filter Tree** instantâneo com filtro por ícone/tipo/status.
     - Indicadores visuais sutis de **privacidade** (cadeado ao lado de rascunhos/privados) e ícones semânticos por tipo de entidade.
     - Ações rápidas de criação no rodapé (`+ Novo Item`, `+ Categoria`).
  3. **Área Principal + Busca Global (`Ctrl+K`):** paleta de comando modal para saltar instantaneamente entre fichas, NPCs, facções, locais, pistas e sessões sem perder o fluxo da mesa.

### Como aplicaremos no Chronicle Hub
- Manter e evoluir nossa barra lateral colapsável por grupos (`Mesa`, `Mundo`, `Investigação`) + busca rápida (`Ctrl+K` em `QuickSearchModal.tsx`).
- Na **Fase 2 (Etapa 4)**, transformar as telas de **NPCs**, **Facções/Organizações** e **Locais** em um **Workspace Split-View**:
  - **Esquerda (280px–340px no desktop / gaveta ou lista responsiva no mobile):** busca instantânea, filtros rápidos por status, relação, facção e estado da Névoa de Guerra (`Oculto`, `Parcial ???`, `Revelado`), e lista selecionável em clique único sem abrir modais pesados para leitura.
  - **Direita:** visualizador/editor completo da entidade selecionada em tempo real no Firestore.

---

## 2. Artigos (NPCs, Facções, Locais) — Layout em 2 Colunas, Infobox, `@Menções` e Segredos do Mestre

### O que observamos no World Anvil
- **Corpo em 2 Colunas (Desktop):**
  - **Coluna Principal (~65–70%):** Cabeçalho com trilha de categoria/pai, Título + Epíteto/Cargo, epígrafe ou citação temática em destaque, biografia pública organizada em seções e chamadas/caixas informativas.
  - **Infobox Lateral (~30–35%):** Cartão estruturado à direita contendo **Retrato / Brasão** em destaque acima de uma tabela chave-valor limpa:
    - *Personagem / NPC:* Espécie/Origem, Cargo/Título, Afiliação/Facção (linkada), Local habitual (linkado), Status, Relação com o grupo.
    - *Facção / Organização:* Brasão, Líder conhecido, Lema/Ideologia, Sede/Territórios, Vínculos automáticos (NPCs e Locais controlados).
    - *Local:* Imagem do local, Bairro/Região, Facção controladora (linkada), NPC responsável (linkado), Regras/Protocolos locais.
- **Sistema de `@Menções` e Backlinks:**
  - Durante a escrita, digitar `@` abre sugestões contextuais para vincular artigos existentes do mundo.
  - Na leitura, menções aparecem como links destacados clicáveis (`.article-link`) com cartão-resumo ou navegação direta para o alvo, eliminando cópia manual de contexto.
  - Rodapés/blocos exibem referências cruzadas automáticas (quais NPCs/Locais mencionam ou pertencem àquela Facção).
- **Separação Pública vs. Segredos do Mestre (GM Secrets):**
  - Cadeado de privacidade global por artigo + seções/abas dedicadas de **Segredos / Notas do Mestre** visualmente distintas (cor/borda diferenciada e ícone de cadeado) que nunca são renderizadas ou entregues para jogadores comuns.
  - Containers recolhíveis / estados parciais para revelar informações gradualmente conforme a investigação avança.

### Como aplicaremos no Chronicle Hub
- **Infobox lateral no painel direito** com retrato Cloudinary, badges semânticas e links clicáveis que navegam direto entre NPC ↔ Facção ↔ Local.
- **Névoa de Guerra em 3 Estados garantida nas `firestore.rules`:**
  - `hidden`: documento invisível para jogadores; apenas o Mestre enxerga na lista com borda tracejada.
  - `partial`: jogadores veem somente Foto, Nome e Status (`npcs` pública); o documento `npcDetails/{npcId}` fica **bloqueado no Firestore** para jogadores e a UI renderiza `[CONFIDENCIAL / ???]`.
  - `revealed`: conteúdo público completo liberado aos jogadores, mantendo a aba **Segredos do Mestre** isolada na subcoleção `secrets` (leitura/escrita exclusiva do Mestre).
- **Renderização e autocomplete de `@menções`:** parser e menu `@` no editor de bios, descrições e resumos de sessão conectando `@NPC`, `@Facção` e `@Local` respeitando a Névoa de Guerra (para jogadores, entidades ocultas continuam protegidas).
- **Terminologia dinâmica por sistema:**
  - `vtm_v5` / `vtm_v20`: Clã, Seita/Facção, Domínio/Elysium, Status (`Vivo / Morto / Desaparecido / Torpor`).
  - `ordem_paranormal`: Origem/Divisão, Organizações, Base/Local de Missão, Status (`Vivo / Morto / Desaparecido / Enlouquecido / Morrendo`).
  - `generic`: termos neutros configuráveis.

---

## 3. Árvore de Família / Relações & Rede Diplomática

### O que observamos no World Anvil
- **Family Trees & Bloodlines:**
  - Construtor visual de nós com **retratos circulares**, anel de destaque dourado para o nó selecionado e ícones distintos para diferenciar laços de sangue vs. vínculos adotivos/não biológicos.
  - Editor interativo ao lado do grafo ao vivo, ligando personagens existentes ou criando conexões diretamente.
  - Aba separada de **Relationships** para vínculos não familiares (*aliados, rivais, mestre/aprendiz*).
- **Diplomacy Webs (Facções):**
  - Grafo conectando organizações com **status diplomático rotulado** e direção de afinidade entre pares (*aliança, guerra fria, rivalidade, vassalagem*).

### Como aplicaremos no Chronicle Hub
- Nova aba dedicada `/c/[campaignId]/relations` com **Grafo Visual Interativo (`@xyflow/react`)** integrado ao Firestore (`campaigns/{id}/relationNodes` e `relations` ou subcoleções equivalentes):
  - Nós conectáveis de **Personagens dos Jogadores (PCs)**, **NPCs** e **Facções**.
  - Arestas coloridas e rotuladas por tipo (*Família / Linhagem / Senhor*, *Aliado*, *Rival / Hostil*, *Membro de*, *Investigando*, *Deve Favor*).
  - Persistência automática das posições `(x, y)` no Firestore quando o Mestre arrasta os nós.
  - Filtro de Névoa de Guerra: nós ou conexões marcadas como ocultas aparecem apenas para o Mestre; NPCs `partial` mostram apenas nome/foto sem expor segredos.

---

## 4. Timeline da Campanha & Resumo de Sessões

### O que observamos no World Anvil
- **Estrutura de Linha do Tempo Vertical:**
  - Eixo vertical central com nós geométricos conectando cartões alternados (ou empilhados em telas menores).
  - **Divisores de Era / Capítulo** cruzando o eixo para agrupar períodos (*Nome da Era + intervalo de datas + breve contexto*).
  - Cada cartão de evento exibe: **Título**, **Data In-Game** (início/fim), badge de **Tipo e Importância** (*Marco / Arco / Missão / Evento*), resumo narrativo e chips das **entidades envolvidas** (NPCs, Facções, Locais).
  - Barra de **Busca** e **Filtros por facetagem** (*Tags, Tipo de Evento, Importância, Reset*).

### Como aplicaremos no Chronicle Hub
- Evoluir `/c/[campaignId]/diary` para uma **Timeline Unificada da Campanha**:
  - Combina **Eventos Cronológicos In-Game** (agrupados por **Era / Capítulo / Arco**, com data no jogo e relevância) + **Resumos de Sessão** (`#01`, `#02`..., data real, data in-game, resumo com `@menções`, entidades ligadas e **checklist interativo de Pistas / Objetivos Atuais**).
  - Filtros combinados no topo: busca textual, filtro por **Era / Capítulo**, tipo (*Todos / Sessões / Eventos Históricos*), e botão **Apenas objetivos em aberto**, além de alternância de ordem cronológica.

---

## 5. Adaptação aos Temas Visuais & Regras de Design

Toda a interface reconstruída no Chronicle Hub deve usar exclusivamente variáveis CSS temáticas definidas em `src/app/globals.css` (`--bg-base`, `--bg-surface`, `--bg-surface-elevated`, `--border`, `--accent`, `--accent-soft`, `--text-primary`, `--text-secondary`, `--text-muted`) para preservar legibilidade, contraste e atmosfera em todos os temas:
- **Neutro / Tático:** `obsidian`, `terminal-ecdise`
- **Gótico / Vampiro:** `crimson-gothic`, `victorian-occult`, `dark-fantasy`
- **Futurista:** `cyber-noir`
````

## File: src/app/(auth)/login/layout.tsx
````typescript
import type { Metadata } from "next";
⋮----
export default function LoginLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>)
````

## File: src/app/(auth)/register/layout.tsx
````typescript
import type { Metadata } from "next";
⋮----
export default function RegisterLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>)
````

## File: src/app/api/geocode/route.ts
````typescript
import { NextResponse } from "next/server";
⋮----
export interface GeocodeResult {
  id: string;
  name: string;
  displayName: string;
  lat: number;
  lng: number;
  bounds: [number, number, number, number] | null;
  type: string;
}
⋮----
interface NominatimItem {
  place_id?: number | string;
  name?: string;
  display_name?: string;
  lat?: string;
  lon?: string;
  boundingbox?: [string, string, string, string];
  addresstype?: string;
  type?: string;
}
⋮----
export async function GET(req: Request)
````

## File: src/app/api/upload/route.ts
````typescript
import { createHash } from "crypto";
import { NextResponse } from "next/server";
⋮----
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB
⋮----
async function verifyFirebaseIdToken(
  idToken: string,
  firebaseApiKey: string
): Promise<string | null>
⋮----
export async function POST(request: Request)
````

## File: src/app/c/[campaignId]/board/page.tsx
````typescript
import { EcdiseBoardBridge } from "@/components/board/EcdiseBoardBridge";
⋮----
export default function BoardPage()
````

## File: src/app/c/[campaignId]/characters/page.tsx
````typescript
import { CharacterList } from "@/components/character/CharacterList";
⋮----
export default function CharactersPage()
````

## File: src/app/c/[campaignId]/documents/page.tsx
````typescript
import { DocumentsHub } from "@/components/documents/DocumentsHub";
⋮----
export default function DocumentsPage()
````

## File: src/app/c/[campaignId]/relations/page.tsx
````typescript
import { RelationsHub } from "@/components/wiki/RelationsHub";
⋮----
export default function RelationsPage()
````

## File: src/app/c/[campaignId]/session/page.tsx
````typescript
import { SessionDashboard } from "@/components/storyteller/SessionDashboard";
⋮----
export default function StorytellerSessionPage()
````

## File: src/app/c/[campaignId]/loading.tsx
````typescript

````

## File: src/app/campaigns/layout.tsx
````typescript
import type { Metadata } from "next";
⋮----
export default function CampaignsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>)
````

## File: src/app/icon.svg
````xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Chronicle Hub">
  <title>Chronicle Hub</title>
  <rect width="64" height="64" rx="14" fill="#111014"/>
  <g stroke="#d4a359" stroke-width="4.5" stroke-linejoin="round">
    <path d="M32 11 50.2 21.5 50.2 42.5 32 53 13.8 42.5 13.8 21.5Z" fill="none"/>
    <path d="M32 13.5 48.1 42.5 15.9 42.5Z" fill="#d4a359"/>
  </g>
  <path d="M32 26 37.5 34 32 42 26.5 34Z" fill="#111014"/>
</svg>
````

## File: src/app/manifest.ts
````typescript
import type { MetadataRoute } from "next";
⋮----
export default function manifest(): MetadataRoute.Manifest
````

## File: src/components/character/SecretNotesPanel.tsx
````typescript
import { EyeOff, Lock, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  saveStorytellerSecret,
  subscribeStorytellerSecret,
} from "@/lib/firebase/characters";
import type { SecretEntityType } from "@/lib/v5/types";
⋮----
interface SecretNotesPanelProps {
  campaignId: string;
  entityType: SecretEntityType;
  entityId: string;
  entityTitle?: string;
}
⋮----
const handleSave = async () =>
⋮----
onChange=
````

## File: src/components/character/VampireCreationWizard.tsx
````typescript
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Wand2,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { OrnamentDivider, RpgPanel } from "@/components/rpg";
import { DotRating } from "@/components/ui/DotRating";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import {
  getV20PowersByDiscipline,
  V20_ARCHETYPES,
  V20_BACKGROUND_CATALOG,
  V20_FLAWS_CATALOG,
  V20_MERITS_CATALOG,
  validateV20Priorities,
} from "@/lib/compendium/vtm-v20";
import {
  getV5PowersByDiscipline,
  V5_ADVANTAGES_CATALOG,
  V5_CLAN_COMPENDIUM,
  V5_FREE_SPECIALTY_SKILLS,
  V5_GENERATION_PRESETS,
  V5_PREDATOR_COMPENDIUM,
  V5_SKILL_SPREADS,
  validateV5AttributeSpread,
  validateV5SkillSpread,
  type V5DisciplinePowerEntry,
  type V5SkillSpreadId,
} from "@/lib/compendium/vtm-v5";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createCharacter } from "@/lib/firebase/characters";
import {
  createDefaultV20Data,
  getV20GenerationRules,
  V20_ABILITIES,
  V20_ATTRIBUTES,
  V20_CLANS,
  V20_DISCIPLINES,
  type V20AttributeKey,
  type V20NamedTrait,
  type V20SystemData,
} from "@/lib/systems/v20";
import { cn } from "@/lib/utils";
import {
  ATTRIBUTE_CATEGORY_LABELS,
  ATTRIBUTES,
  SKILLS,
  V5_CLANS,
  V5_DISCIPLINES,
} from "@/lib/v5/constants";
import {
  calcDerivedHealthMax,
  calcDerivedWillpowerMax,
  clamp,
  createDefaultAttributes,
  createDefaultSkills,
} from "@/lib/v5/rules";
import type {
  Advantage,
  AttributesMap,
  Discipline,
  SkillKey,
  SkillsMap,
  Specialty,
  Touchstone,
} from "@/lib/v5/types";
⋮----
interface VampireCreationWizardProps {
  open: boolean;
  onClose: () => void;
  campaignId: string;
  userId: string;
  defaultPlayerName: string;
  system: "vtm_v5" | "vtm_v20";
  onCreated: (characterId: string) => void;
  initialMode?: "guided" | "quick";
}
⋮----
function makeId(): string
⋮----
function buildSuggestedSkills(spreadId: V5SkillSpreadId): SkillsMap
⋮----
// Shared identity fields
⋮----
// V5 specific state
⋮----
// V20 specific state
⋮----
// Reset when opened
⋮----
// Derived V5 data
⋮----
// Derived V20 data
⋮----
const sumCat = (cat: "physical" | "social" | "mental") =>
⋮----
const handleSelectV5Clan = (nextClan: string) =>
⋮----
const handleSelectV20Clan = (nextClan: string) =>
⋮----
const toggleV5Power = (discId: string, power: V5DisciplinePowerEntry) =>
⋮----
const toggleV20Power = (discId: string, powerName: string, level: number, summary: string) =>
⋮----
const handleSubmit = async (e?: FormEvent) =>
⋮----
// V5 Guided build
⋮----
// V20 Guided build
⋮----
onChange=
⋮----
{/* Stepper navigation pills */}
⋮----
{/* ===================== V5 WIZARD STEPS ===================== */}
⋮----
setV5Skills((prev) => (
⋮----
{/* Specialties */}
⋮----
className=
⋮----
{/* Advantages / Flaws picker */}
⋮----
{/* Touchstones & Review */}
⋮----
{/* ===================== V20 WIZARD STEPS ===================== */}
````

## File: src/components/chronicle/PlayerChronicleHome.tsx
````typescript
import {
  ArrowRight,
  BookOpen,
  Compass,
  FileText,
  FolderArchive,
  Plus,
  ScrollText,
  Square,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { InitiativeTracker } from "@/components/live/InitiativeTracker";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { CampaignHero, RpgPanel } from "@/components/rpg";
import { MentionText } from "@/components/wiki/MentionText";
import { subscribeCampaignCharacters } from "@/lib/firebase/characters";
import { subscribeCampaignSessions } from "@/lib/firebase/diary";
import { subscribeCampaignDocuments } from "@/lib/firebase/documents";
import {
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
} from "@/lib/firebase/wiki";
import { getSystemMeta } from "@/lib/systems/catalog";
import { normalizeGenericData } from "@/lib/systems/generic";
import { normalizeOrdemData } from "@/lib/systems/ordem";
import { normalizeV20Data } from "@/lib/systems/v20";
import type {
  CampaignFaction,
  CampaignLocation,
  CharacterData,
  DiscoveredDocument,
  NpcComposite,
  SessionEntry,
} from "@/lib/v5/types";
import { buildCampaignMentionTargets } from "@/lib/wiki/mentions";
⋮----
{/* Live Initiative Banner when Storyteller activates a scene */}
⋮----
{/* Player's own characters */}
⋮----
{/* Latest Session Summary */}
⋮----
{/* Active Clues & Objectives */}
⋮----
{/* Latest Documents & World Shortcuts */}
````

## File: src/components/dice/DiceDrawerPanel.tsx
````typescript
import { Dices, Droplet, EyeOff, Flame, Lock, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import type { DiceRollRequest } from "@/lib/dice/dispatch";
import {
  rollGenericDice,
  rollOrdemCheck,
  rollV20Pool,
  rollV5Pool,
  rollV5RouseCheck,
} from "@/lib/dice/engine";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  deleteDiceLog,
  deleteSecretDiceLog,
  logDiceRoll,
  logSecretDiceRoll,
  subscribeSecretDiceLogs,
} from "@/lib/firebase/dice";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import { cn } from "@/lib/utils";
import type { Campaign, CampaignMember, DiceLogEntry } from "@/lib/v5/types";
⋮----
export interface QueuedDiceRollRequest {
  seq: number;
  detail: DiceRollRequest;
}
⋮----
interface DiceDrawerPanelProps {
  campaign: Campaign;
  member: CampaignMember;
  logs: DiceLogEntry[];
  rollRequest: QueuedDiceRollRequest | null;
  onClose: () => void;
}
⋮----
// V5 controls
⋮----
// V20 controls
⋮----
// Ordem Paranormal controls
⋮----
// Generic / Damage controls
⋮----
const stamp = (v: unknown) =>
⋮----
const saveRoll = (input: Parameters<typeof logDiceRoll>[1]) =>
⋮----
const handleRollV5 = async () =>
⋮----
const handleRouseCheck = async () =>
⋮----
const handleRollV20 = async () =>
⋮----
const handleRollOrdem = async () =>
⋮----
const handleRollGeneric = async (
    customCount?: number,
    customSides?: number,
    customMod?: number,
    customLabel?: string
  ) =>
⋮----
const handleDeleteLog = async (entry: DiceLogEntry) =>
⋮----
onChange=
⋮----
{/* Live Feed */}
````

## File: src/components/layout/CampaignSwitcher.tsx
````typescript
import { Check, ChevronsUpDown, Copy, Crown, Grid2X2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { subscribeUserCampaigns } from "@/lib/firebase/campaigns";
import { getSystemMeta, getThemeMeta } from "@/lib/systems/catalog";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import { cn } from "@/lib/utils";
import type { Campaign, CampaignMember } from "@/lib/v5/types";
⋮----
interface CampaignSwitcherProps {
  campaign: Campaign;
  member: CampaignMember;
  onNavigate?: () => void;
}
⋮----
const onKeyDown = (e: KeyboardEvent) =>
const onPointerDown = (e: MouseEvent) =>
⋮----
const handleCopyCode = async () =>
⋮----
const handleSwitchCampaign = (target: Campaign) =>
````

## File: src/components/layout/QuickSearchModal.tsx
````typescript
import {
  BookOpen,
  Building2,
  Copy,
  Dices,
  FileSearch,
  FileText,
  FolderArchive,
  Grid2X2,
  MapPin,
  Network,
  Palette,
  Search,
  Shield,
  Users,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { subscribeCampaignCharacters } from "@/lib/firebase/characters";
import { subscribeCampaignSessions } from "@/lib/firebase/diary";
import { subscribeCampaignDocuments } from "@/lib/firebase/documents";
import {
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
} from "@/lib/firebase/wiki";
import { getSystemMeta } from "@/lib/systems/catalog";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import { cn } from "@/lib/utils";
import type {
  Campaign,
  CampaignFaction,
  CampaignLocation,
  CampaignMember,
  CharacterData,
  DiscoveredDocument,
  NpcComposite,
  SessionEntry,
} from "@/lib/v5/types";
⋮----
interface SearchResultItem {
  id: string;
  label: string;
  category: string;
  subtitle?: string;
  icon: typeof Search;
  onSelect: () => void;
}
⋮----
interface QuickSearchModalProps {
  open: boolean;
  onClose: () => void;
  campaign: Campaign;
  member: CampaignMember;
  onOpenDice: () => void;
  onOpenAppearance: () => void;
}
⋮----
// Subscribe to live campaign entities only while search modal is open
⋮----
const go = (href: string) =>
⋮----
const onKeyDown = (e: KeyboardEvent) =>
⋮----
className=
````

## File: src/components/live/InitiativeTracker.tsx
````typescript
import {
  ArrowDownWideNarrow,
  ChevronLeft,
  ChevronRight,
  Plus,
  Swords,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { RpgPanel } from "@/components/rpg";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  DEFAULT_INITIATIVE_STATE,
  saveInitiativeState,
  subscribeInitiativeState,
} from "@/lib/firebase/live";
import { cn } from "@/lib/utils";
import type {
  CampaignInitiativeState,
  CharacterData,
  InitiativeEntry,
  NpcComposite,
} from "@/lib/v5/types";
⋮----
function makeId(): string
⋮----
const persist = async (next: Omit<CampaignInitiativeState, "updatedAt">) =>
⋮----
// Compact read-only banner for Player Chronicle Home
⋮----
onChange=
⋮----
const val = Number(e.target.value) || 0;
````

## File: src/components/live/SpotlightOverlay.tsx
````typescript
import { Building2, FileText, MapPin, Radio, Sparkles, Users, X } from "lucide-react";
import { memo, useEffect, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { OrnamentDivider, RpgPanel } from "@/components/rpg";
import { clearSpotlight, subscribeSpotlight } from "@/lib/firebase/live";
import type { CampaignSpotlight, SpotlightKind } from "@/lib/v5/types";
⋮----
function spotlightStamp(val: unknown): string
⋮----
{/* eslint-disable-next-line @next/next/no-img-element */}
````

## File: src/components/providers/CampaignProvider.tsx
````typescript
import { createContext, useContext } from "react";
import type { Campaign, CampaignMember } from "@/lib/v5/types";
⋮----
export interface CampaignContextValue {
  campaign: Campaign;
  member: CampaignMember;
  isStoryteller: boolean;
}
⋮----
export function useCampaign(): CampaignContextValue
````

## File: src/components/rpg/index.tsx
````typescript
import { Check, Copy, Crown, Eye, EyeOff, HelpCircle } from "lucide-react";
import { useContext, useState, type ReactNode } from "react";
import { CampaignContext } from "@/components/providers/CampaignProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { getThemeMeta, normalizeCampaignTheme } from "@/lib/systems/catalog";
import type { CampaignTheme } from "@/lib/systems/types";
import { cn } from "@/lib/utils";
⋮----
/** Theme of the current campaign (falls back to the studio default in the lobby). */
export function useThemeId(override?: string | null): CampaignTheme
⋮----
export type FogState = "hidden" | "partial" | "revealed";
⋮----
/** Fog of war seal: rubber stamp (Ordem), wax seal (Vampiro), roundel (Victorian), pill otherwise. */
export function FogSeal({ state, className }: { state: FogState; className?: string })
⋮----
className=
⋮----
/** Themed frame. Ordem gets corner brackets and a folder tab; Vampiro a double gold border. */
⋮----
/** Text shown in the dossier folder tab (Ordem Paranormal only), e.g. "ARQUIVO #01". */
⋮----
<Tag className=
⋮----
<span>DOSSIÊ // {dossierLabel}</span>
⋮----
<div className=
⋮----
/** 16:9 cover: uploaded image, or the theme's atmospheric art cropped differently per entity. */
⋮----
// eslint-disable-next-line @next/next/no-img-element
⋮----
{/* eslint-disable-next-line @next/next/no-img-element */}
⋮----
/** Framed portrait; without a photo, a monogram on a theme gradient. */
⋮----
// eslint-disable-next-line @next/next/no-img-element
⋮----
<span className=
⋮----
/** One-click copy of a short code. */
⋮----
const copy = async (e: React.MouseEvent) =>
⋮----
/**
 * World banner: theme art (or Storyteller's custom banner) fading into the page,
 * emblem, title, epigraph and a live status bar.
 */
⋮----
{/* eslint-disable-next-line @next/next/no-img-element */}
⋮----
/** Theme-aware hero that reads the current campaign. For wiki and storyteller pages. */
````

## File: src/components/ui/DotRating.tsx
````typescript
import { cn } from "@/lib/utils";
⋮----
interface DotRatingProps {
  value: number;
  max?: number;
  min?: number;
  disabled?: boolean;
  accent?: "blood" | "purple";
  onChange?: (next: number) => void;
  label?: string;
}
⋮----
const handleClick = () =>
````

## File: src/components/ui/FirebaseSetupBanner.tsx
````typescript
import { AlertTriangle } from "lucide-react";
````

## File: src/components/ui/HumanityTracker.tsx
````typescript
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
⋮----
interface HumanityTrackerProps {
  humanity: number;
  stains: number;
  disabled?: boolean;
  onChange?: (next: { humanity: number; stains: number }) => void;
}
⋮----
const adjustHumanity = (delta: number) =>
⋮----
const adjustStains = (delta: number) =>
⋮----
onClick={() =>
````

## File: src/components/ui/HungerTracker.tsx
````typescript
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";
⋮----
interface HungerTrackerProps {
  value: number;
  disabled?: boolean;
  onChange?: (next: number) => void;
  compact?: boolean;
}
⋮----
<div className=
````

## File: src/components/ui/ImageCropModal.tsx
````typescript
import { Loader2, Move, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { Modal } from "@/components/ui/Modal";
⋮----
export type CropAspect = number | "free";
⋮----
interface ImageCropModalProps {
  file: File;
  aspect: CropAspect;
  onClose: () => void;
  onConfirm: (file: File) => Promise<void>;
}
⋮----
interface Point {
  x: number;
  y: number;
}
⋮----
function clamp(value: number, min: number, max: number): number
⋮----
export function ImageCropModal({ file, aspect, onClose, onConfirm }: ImageCropModalProps)
⋮----
const update = () =>
⋮----
const handlePointerDown = (e: PointerEvent<HTMLDivElement>) =>
⋮----
const handlePointerMove = (e: PointerEvent<HTMLDivElement>) =>
⋮----
const handlePointerUp = () =>
⋮----
onClick={() =>
````

## File: src/components/ui/PageHeroHeader.tsx
````typescript
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
⋮----
export interface HeroStatItem {
  label: string;
  value: string | number;
  accent?: boolean;
}
⋮----
interface PageHeroHeaderProps {
  title: string;
  subtitle?: string;
  stats?: HeroStatItem[];
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
}
⋮----
className=
````

## File: src/components/ui/ThreeStateTracker.tsx
````typescript
import { AlertOctagon, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
⋮----
interface ThreeStateTrackerProps {
  label: string;
  max: number;
  superficial: number;
  aggravated: number;
  disabled?: boolean;
  onBoxClick?: (index: number, currentState: "empty" | "superficial" | "aggravated") => void;
  onQuickDelta?: (kind: "superficial" | "aggravated", delta: number) => void;
}
````

## File: src/components/wiki/RelationsGraphCanvas.tsx
````typescript
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  type Connection,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import { Building2, EyeOff, UserRound, Users } from "lucide-react";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import type { RelationNodeEntityType } from "@/lib/v5/types";
⋮----
export interface EntityNodeData extends Record<string, unknown> {
  entityType: RelationNodeEntityType;
  name: string;
  subtitle: string;
  avatarUrl: string | null;
  isVisible: boolean;
  isStoryteller: boolean;
  href: string;
}
⋮----
export type EntityFlowNode = Node<EntityNodeData, "entityNode">;
⋮----
export interface RelationGraphEdgeSpec {
  id: string;
  source: string;
  target: string;
  label: string;
  selected: boolean;
  animated: boolean;
  color: string;
  isVisible: boolean;
}
⋮----
function EntityGraphNode({ data, selected }: NodeProps<EntityFlowNode>)
⋮----
className=
⋮----
onNodeClick={(_, node) =>
onEdgeClick={(_, edge) =>
````

## File: src/lib/bridge/ecdise.test.ts
````typescript
import { describe, expect, it } from "vitest";
import {
  exportDocumentToEcdiseCard,
  isValidEcdiseUrl,
  parseEcdiseImportPayload,
} from "./ecdise";
````

## File: src/lib/bridge/ecdise.ts
````typescript
import type { DiscoveredDocument } from "@/lib/v5/types";
⋮----
export interface SanitizedEcdiseDocument {
  title: string;
  description: string;
  imageUrl: string | null;
  tags: string[];
  source: "ecdise";
  sourceCardId: string | null;
}
⋮----
export interface EcdiseExportCard {
  title: string;
  image_url: string | null;
  description_public: string;
  tags: string[];
  is_hidden: false;
  is_locked: false;
  metadata: {
    source: "chronicle-hub";
    documentId: string;
    submittedByName: string;
  };
}
⋮----
export function isValidEcdiseUrl(raw: string | null | undefined): boolean
⋮----
export function sanitizeImageUrl(raw: unknown): string | null
⋮----
function sanitizeCardObject(
  card: Record<string, unknown>,
  includeHidden: boolean
): SanitizedEcdiseDocument | null
⋮----
// NEVER extract description_hidden, image_uv_url, lock_password, or audio_hidden_url!
⋮----
/**
 * Parses either a single InvestigationCard JSON or a CaseBackupPayload ({ cards: [...] })
 * from Arquivo-Ecdise, stripping all hidden/UV/password secrets by design.
 */
export function parseEcdiseImportPayload(
  input: string | Record<string, unknown>,
  options: { includeHidden?: boolean } = {}
): SanitizedEcdiseDocument[]
⋮----
export function exportDocumentToEcdiseCard(doc: DiscoveredDocument): EcdiseExportCard
````

## File: src/lib/compendium/vtm-v20.ts
````typescript
import { V20_BACKGROUNDS, V20_DISCIPLINES } from "@/lib/systems/v20";
⋮----
export interface V20ArchetypeEntry {
  name: string;
  willpowerHook: string;
}
⋮----
export interface V20DisciplinePowerEntry {
  id: string;
  discipline: (typeof V20_DISCIPLINES)[number];
  level: number;
  name: string;
  summary: string;
}
⋮----
// Animalismo
⋮----
// Auspícios
⋮----
// Rapidez
⋮----
// Quimerismo
⋮----
// Demência
⋮----
// Dominação
⋮----
// Fortitude
⋮----
// Necromancia
⋮----
// Ofuscação
⋮----
// Tenebrosidade
⋮----
// Potência
⋮----
// Presença
⋮----
// Metamorfose
⋮----
// Quietus
⋮----
// Serpentis
⋮----
// Taumaturgia (Linha do Sangue)
⋮----
// Vicissitude
⋮----
export function getV20PowersByDiscipline(
  discipline: string,
  maxLevel?: number
): V20DisciplinePowerEntry[]
⋮----
export interface V20BackgroundEntry {
  name: (typeof V20_BACKGROUNDS)[number];
  summary: string;
}
⋮----
export interface V20MeritFlawEntry {
  name: string;
  cost: number;
  summary: string;
}
⋮----
export interface V20PriorityValidation {
  targets: { a: number; b: number; c: number };
  remaining: { a: number; b: number; c: number };
  isComplete: boolean;
}
⋮----
export function validateV20Priorities(
  spent: { a: number; b: number; c: number },
  priorityOrder: { a: 0 | 1 | 2; b: 0 | 1 | 2; c: 0 | 1 | 2 },
  targetsTuple: readonly [number, number, number]
): V20PriorityValidation
````

## File: src/lib/compendium/vtm-v5.ts
````typescript
import { ATTRIBUTES, PREDATOR_TYPES, SKILLS, V5_CLANS, V5_DISCIPLINES, type ClanDef } from "@/lib/v5/constants";
import type {
  AdvantageType,
  AttributesMap,
  SkillKey,
  SkillsMap,
} from "@/lib/v5/types";
⋮----
export interface V5ClanCompendiumEntry extends ClanDef {
  bane: string;
  compulsion: string;
  sampleConcepts: string[];
}
⋮----
export interface V5PredatorEntry {
  name: (typeof PREDATOR_TYPES)[number];
  summary: string;
  specialtyOptions: Array<{ skill: SkillKey; label: string }>;
  disciplineOptions: string[];
  humanityDelta: number;
  bloodPotencyDelta?: number;
  grantsAdvantages: Array<{
    name: string;
    type: AdvantageType;
    dots: number;
    description: string;
  }>;
}
⋮----
export interface V5DisciplinePowerEntry {
  id: string;
  discipline: (typeof V5_DISCIPLINES)[number];
  level: number;
  name: string;
  cost: string;
  dicePool: string;
  amalgam?: string;
  summary: string;
}
⋮----
// Animalismo
⋮----
// Auspícios
⋮----
// Feitiçaria de Sangue
⋮----
// Rapidez
⋮----
// Dominação
⋮----
// Fortitude
⋮----
// Ofuscação
⋮----
// Oblívio
⋮----
// Potência
⋮----
// Presença
⋮----
// Metamorfose
⋮----
// Alquimia Sangue-Ralo
⋮----
export function getV5PowersByDiscipline(
  discipline: string,
  maxLevel?: number
): V5DisciplinePowerEntry[]
⋮----
export interface V5AdvantageCatalogEntry {
  id: string;
  name: string;
  type: AdvantageType;
  minDots: number;
  maxDots: number;
  summary: string;
}
⋮----
// Antecedentes
⋮----
// Qualidades
⋮----
// Defeitos
⋮----
// Loresheets
⋮----
export interface V5GenerationPreset {
  generation: number;
  label: string;
  bloodPotency: number;
  note: string;
}
⋮----
export type V5SkillSpreadId = "jack_of_all_trades" | "balanced" | "specialist";
⋮----
export interface V5SkillSpreadDef {
  id: V5SkillSpreadId;
  label: string;
  description: string;
  targets: Record<1 | 2 | 3 | 4, number>;
}
⋮----
export interface V5SpreadValidation<TLevel extends number> {
  counts: Record<TLevel, number>;
  targets: Record<TLevel, number>;
  remaining: Record<TLevel, number>;
  isComplete: boolean;
}
⋮----
export function validateV5AttributeSpread(
  attrs: AttributesMap
): V5SpreadValidation<1 | 2 | 3 | 4>
⋮----
export function validateV5SkillSpread(
  skills: SkillsMap,
  spreadId: V5SkillSpreadId
): V5SpreadValidation<1 | 2 | 3 | 4>
````

## File: src/lib/compendium/vtm.test.ts
````typescript
import { describe, expect, it } from "vitest";
import { V20_CLANS, V20_DISCIPLINES } from "@/lib/systems/v20";
import { SKILLS, V5_CLANS } from "@/lib/v5/constants";
import { createDefaultAttributes, createDefaultSkills } from "@/lib/v5/rules";
import {
  getV20PowersByDiscipline,
  V20_ARCHETYPES,
  V20_BACKGROUND_CATALOG,
  V20_DISCIPLINE_POWERS,
  V20_FLAWS_CATALOG,
  V20_MERITS_CATALOG,
  validateV20Priorities,
} from "./vtm-v20";
import {
  getV5PowersByDiscipline,
  V5_ADVANTAGES_CATALOG,
  V5_CLAN_COMPENDIUM,
  V5_DISCIPLINE_POWERS,
  V5_PREDATOR_COMPENDIUM,
  validateV5AttributeSpread,
  validateV5SkillSpread,
} from "./vtm-v5";
⋮----
const defaults = createDefaultAttributes(); // all 2s
````

## File: src/lib/dice/dispatch.ts
````typescript
export interface DiceRollRequest {
  label: string;
  v5Pool?: number;
  v5Hunger?: number;
  v20Pool?: number;
  v20Diff?: number;
  ordemAttr?: number;
  ordemBonus?: number;
  genCount?: number;
  genSides?: number;
  genMod?: number;
}
⋮----
export function requestDiceRoll(req: DiceRollRequest): void
````

## File: src/lib/export/chronicle.test.ts
````typescript
import { describe, expect, it } from "vitest";
import { buildChronicleMarkdown, type CampaignExportPayload } from "./chronicle";
````

## File: src/lib/export/chronicle.ts
````typescript
import type {
  Campaign,
  CampaignFaction,
  CampaignLocation,
  CampaignMapPin,
  CampaignMapZone,
  CharacterData,
  DiscoveredDocument,
  NpcPublic,
  SessionEntry,
  TimelineEvent,
} from "@/lib/v5/types";
⋮----
export interface CampaignExportPayload {
  exportedAt: string;
  campaign: Campaign;
  characters: CharacterData[];
  npcs: NpcPublic[];
  factions: CampaignFaction[];
  locations: CampaignLocation[];
  sessions: SessionEntry[];
  timelineEvents: TimelineEvent[];
  documents: DiscoveredDocument[];
  mapPins: CampaignMapPin[];
  mapZones: CampaignMapZone[];
}
⋮----
export function buildChronicleMarkdown(payload: CampaignExportPayload): string
````

## File: src/lib/firebase/live.ts
````typescript
import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";
import type {
  CampaignInitiativeState,
  CampaignMapCameraSync,
  CampaignMapPing,
  CampaignSpotlight,
  SpotlightKind,
} from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
⋮----
export async function publishSpotlight(
  campaignId: string,
  input: {
    kind: SpotlightKind;
    title: string;
    subtitle?: string;
    imageUrl?: string | null;
    body?: string;
    triggeredBy: string;
  }
): Promise<void>
⋮----
export async function clearSpotlight(
  campaignId: string,
  triggeredBy: string
): Promise<void>
⋮----
export function subscribeSpotlight(
  campaignId: string,
  onData: (spotlight: CampaignSpotlight | null) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
export async function saveInitiativeState(
  campaignId: string,
  state: Omit<CampaignInitiativeState, "updatedAt">
): Promise<void>
⋮----
export function subscribeInitiativeState(
  campaignId: string,
  onData: (state: CampaignInitiativeState) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
function normalizeLiveMapId(value: unknown): string
⋮----
export async function publishMapPing(
  campaignId: string,
  input: Omit<CampaignMapPing, "updatedAt">
): Promise<void>
⋮----
export function subscribeMapPing(
  campaignId: string,
  onData: (ping: CampaignMapPing | null) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
export async function publishMapCamera(
  campaignId: string,
  input: Omit<CampaignMapCameraSync, "updatedAt">
): Promise<void>
⋮----
export function subscribeMapCamera(
  campaignId: string,
  onData: (camera: CampaignMapCameraSync | null) => void,
  onError?: (err: Error) => void
): Unsubscribe
````

## File: src/lib/firebase/liveStore.test.ts
````typescript
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearLiveStore, getLiveStoreSize, subscribeCached } from "./liveStore";
⋮----
// Second concurrent subscriber receives latest snapshot immediately without re-starting upstream
⋮----
// Re-subscribe before TTL expires: cancels teardown and replays synchronously
⋮----
// Unsubscribe again and let full TTL expire
⋮----
// Calling unsubscribe twice must be safe
````

## File: src/lib/firebase/liveStore.ts
````typescript
import type { Unsubscribe } from "firebase/firestore";
⋮----
interface CachedEntry<T> {
  hasValue: boolean;
  value: T | undefined;
  listeners: Set<(data: T) => void>;
  errorListeners: Set<(err: Error) => void>;
  unsub: Unsubscribe | null;
  cleanupTimer: ReturnType<typeof setTimeout> | null;
}
⋮----
/**
 * Shares a single upstream live subscription across components and keeps it
 * warm for `ttlMs` after the last consumer unsubscribes so route switches
 * replay the latest snapshot immediately without re-querying Firestore.
 */
export function subscribeCached<T>(
  key: string,
  start: (
    emit: (data: T) => void,
    emitError: (err: Error) => void
  ) => Unsubscribe,
  onData: (data: T) => void,
  onError?: (err: Error) => void,
  ttlMs = DEFAULT_TTL_MS
): Unsubscribe
⋮----
const emit = (data: T) =>
⋮----
const emitError = (err: Error) =>
⋮----
/** Immediately terminates all active and idle cached subscriptions. */
export function clearLiveStore(): void
⋮----
export function getLiveStoreSize(): number
````

## File: src/lib/firebase/map.test.ts
````typescript
import { describe, expect, it } from "vitest";
import {
  assertNoUndefinedPayload,
  buildMapConfigData,
  buildMapFogData,
  buildMapPinCreateData,
  buildMapZoneCreateData,
  normalizeMapPinCategory,
  sanitizeMapPoints,
} from "./map";
⋮----
// Legacy tuple shape must be normalized before it reaches Firestore.
````

## File: src/lib/systems/generic.ts
````typescript
export type GenericResourceColor = "red" | "blue" | "purple" | "emerald" | "amber";
⋮----
export interface GenericResourceBar {
  id: string;
  label: string;
  current: number;
  max: number;
  color: GenericResourceColor;
}
⋮----
export interface GenericAttribute {
  id: string;
  label: string;
  value: string;
}
⋮----
export interface GenericSkill {
  id: string;
  label: string;
  value: string;
  notes: string;
}
⋮----
export interface GenericAbility {
  id: string;
  name: string;
  cost: string;
  description: string;
}
⋮----
export interface GenericSystemData {
  archetype: string;
  levelLabel: string;
  resources: GenericResourceBar[];
  attributes: GenericAttribute[];
  skills: GenericSkill[];
  abilities: GenericAbility[];
}
⋮----
export function createDefaultGenericData(): GenericSystemData
⋮----
export function normalizeGenericData(raw?: Record<string, unknown>): GenericSystemData
⋮----
export function applyGenericResourceDelta(
  data: GenericSystemData,
  resourceId: string,
  delta: number
): GenericSystemData
````

## File: src/lib/systems/permissions.ts
````typescript
import type { Campaign, CampaignMember } from "@/lib/v5/types";
⋮----
/**
 * Canonical Storyteller check: trusts either the member's explicit 'storyteller'
 * role or the campaign document's immutable storytellerId creator field so that
 * a Storyteller is never locked out if membership metadata lags behind.
 */
export function isCampaignStoryteller(
  campaign: Pick<Campaign, "storytellerId"> | null | undefined,
  member: Pick<CampaignMember, "role"> | null | undefined,
  uid?: string | null
): boolean
````

## File: src/lib/systems/v20.ts
````typescript
// Vampire: The Masquerade 20th Anniversary Edition (V20) structured ruleset
// Extracted directly from Vampire The Masquerade - 20th Anniversary Edition_compressed.pdf
⋮----
export type V20AttributeKey =
  | "strength"
  | "dexterity"
  | "stamina"
  | "charisma"
  | "manipulation"
  | "appearance"
  | "perception"
  | "intelligence"
  | "wits";
⋮----
export interface V20AttributeDef {
  key: V20AttributeKey;
  label: string;
  category: "physical" | "social" | "mental";
}
⋮----
// Físicos
⋮----
// Sociais
⋮----
// Mentais
⋮----
export type V20AbilityCategory = "talents" | "skills" | "knowledges";
⋮----
export interface V20AbilityDef {
  key: string;
  label: string;
  category: V20AbilityCategory;
}
⋮----
// Talentos (10)
⋮----
// Perícias (10)
⋮----
// Conhecimentos (10)
⋮----
export interface V20ClanDef {
  name: string;
  nickname: string;
  disciplines: string[];
  weakness: string;
}
⋮----
export interface V20GenerationRule {
  generation: number;
  maxTrait: number;
  bloodPoolMax: number;
  bloodPerTurn: number;
}
⋮----
// V20 Corebook p. 270
⋮----
export function getV20GenerationRules(generation: number): V20GenerationRule
⋮----
export type V20HealthDamage = "none" | "bashing" | "lethal" | "aggravated";
⋮----
export interface V20HealthLevelDef {
  index: number;
  label: string;
  penalty: number | null; // null = Incapacitated
}
⋮----
penalty: number | null; // null = Incapacitated
⋮----
// V20 Corebook p. 122
⋮----
export function getV20WoundPenalty(boxes: V20HealthDamage[]): number | null
⋮----
export function cycleV20HealthBox(
  boxes: V20HealthDamage[],
  index: number
): V20HealthDamage[]
⋮----
export interface V20NamedTrait {
  id: string;
  name: string;
  rating: number;
  notes?: string;
}
⋮----
export interface V20SystemData {
  nature: string;
  demeanor: string;
  attributes: Record<V20AttributeKey, number>;
  abilities: Record<string, number>;
  bloodPoolCurrent: number;
  bloodPoolMax: number;
  willpowerPerm: number;
  willpowerTemp: number;
  virtues: {
    conscience: number;
    conscienceLabel: "Consciência" | "Convicção";
    selfControl: number;
    selfControlLabel: "Autocontrole" | "Instinto";
    courage: number;
  };
  pathName: string;
  pathRating: number;
  healthBoxes: V20HealthDamage[];
  backgrounds: V20NamedTrait[];
  merits: V20NamedTrait[];
  flaws: V20NamedTrait[];
  weakness: string;
}
⋮----
export function createDefaultV20Data(generation = 13): V20SystemData
⋮----
export function normalizeV20Data(
  raw?: Record<string, unknown>,
  generation = 13
): V20SystemData
⋮----
export type V20ResourceField = "blood" | "willpowerTemp" | "willpowerPerm" | "pathRating";
⋮----
export function applyV20ResourceDelta(
  data: V20SystemData,
  field: V20ResourceField,
  delta: number
): V20SystemData
````

## File: src/lib/v5/constants.ts
````typescript
import type { AttributeKey, SkillKey } from "./types";
⋮----
export interface AttributeDef {
  key: AttributeKey;
  label: string;
  category: "physical" | "social" | "mental";
}
⋮----
export interface SkillDef {
  key: SkillKey;
  label: string;
  category: "physical" | "social" | "mental";
}
⋮----
export interface ClanDef {
  name: string;
  disciplines: string[];
  summary: string;
}
⋮----
export interface BloodPotencyLevel {
  level: number;
  bloodSurge: string;
  mending: string;
  powerBonus: string;
  rouseReroll: string;
  baneSeverity: number;
  feedingPenalty: string;
}
⋮----
// Físicas
⋮----
// Sociais
⋮----
// Mentais
````

## File: src/lib/v5/rules.test.ts
````typescript
import { describe, expect, it } from "vitest";
import {
  applyCharacterTrackerField,
  applyTrackerDelta,
  calcDerivedHealthMax,
  calcDerivedWillpowerMax,
  createDefaultCharacterPayload,
  generateInviteCode,
  getBloodPotencyInfo,
  isTrackerImpaired,
} from "./rules";
⋮----
// Max 5, currently 0 sup / 0 agg -> +3 sup = 3 sup / 0 agg
⋮----
// Max 5, currently 4 sup / 0 agg -> +2 sup overflows 1 into aggravated:
// 1 free box filled (5 sup), 1 leftover upgrades 1 sup -> agg => 4 sup / 1 agg
⋮----
// Max 5, currently 5 sup / 0 agg -> +2 sup converts 2 into aggravated => 3 sup / 2 agg
⋮----
// Max 5, currently 0 sup / 4 agg -> +3 sup fills 1 free box then converts it -> 0 sup / 5 agg
````

## File: src/lib/v5/rules.ts
````typescript
import { ATTRIBUTES, BLOOD_POTENCY_TABLE, SKILLS, type BloodPotencyLevel } from "./constants";
import type { AttributesMap, CharacterData, SkillsMap, TrackerField } from "./types";
⋮----
export function clamp(value: number, min: number, max: number): number
⋮----
export function calcDerivedHealthMax(stamina: number): number
⋮----
export function calcDerivedWillpowerMax(composure: number, resolve: number): number
⋮----
export function isTrackerImpaired(superficial: number, aggravated: number, max: number): boolean
⋮----
/**
 * Applies a delta to a V5 3-state tracker (Health or Willpower) with official
 * superficial-to-aggravated overflow when superficial damage exceeds empty boxes.
 */
export function applyTrackerDelta(
  superficial: number,
  aggravated: number,
  max: number,
  delta: number,
  kind: "superficial" | "aggravated"
): { superficial: number; aggravated: number }
⋮----
// V5 rule: excess Superficial damage upgrades existing Superficial boxes into Aggravated
⋮----
export function applyCharacterTrackerField(
  character: Pick<
    CharacterData,
    | "healthMax"
    | "healthSuperficial"
    | "healthAggravated"
    | "willpowerMax"
    | "willpowerSuperficial"
    | "willpowerAggravated"
    | "hunger"
    | "humanity"
    | "stains"
    | "xpCurrent"
    | "xpTotal"
  >,
  field: TrackerField,
  delta: number
): Partial<CharacterData>
⋮----
export function getBloodPotencyInfo(bp: number): BloodPotencyLevel
⋮----
export function createDefaultAttributes(): AttributesMap
⋮----
export function createDefaultSkills(): SkillsMap
⋮----
export function createDefaultCharacterPayload(params: {
  campaignId: string;
  userId: string;
  name: string;
  playerName: string;
  clan?: string;
  concept?: string;
}): Omit<CharacterData, "id" | "createdAt" | "updatedAt">
⋮----
export function generateInviteCode(prefix = "NOITE"): string
````

## File: src/lib/wiki/editorial.test.ts
````typescript
import { describe, expect, it } from "vitest";
import { parseEditorialBlocks } from "@/components/wiki/MentionText";
````

## File: src/lib/wiki/mentions.test.ts
````typescript
import { describe, expect, it } from "vitest";
import {
  extractMentionedTargets,
  parseMentionSegments,
  type WikiMentionTarget,
} from "./mentions";
````

## File: src/lib/utils.ts
````typescript
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
⋮----
export function cn(...inputs: ClassValue[])
````

## File: .vercelignore
````
pdfs
/pdfs
node_modules
.next
.next-verify
.next-build
.git
.agents
.codex
.impeccable
.firebase
.env
.env.*
*.log
*.tsbuildinfo
````

## File: firebase.json
````json
{
  "auth": {
    "providers": {
      "emailPassword": true
    }
  },
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  }
}
````

## File: firestore.indexes.json
````json
{
  "indexes": [],
  "fieldOverrides": []
}
````

## File: postcss.config.mjs
````javascript

````

## File: vitest.config.ts
````typescript
import { defineConfig } from "vitest/config";
import path from "path";
````

## File: src/app/c/[campaignId]/characters/[characterId]/page.tsx
````typescript
import { useParams } from "next/navigation";
import { SystemCharacterSheet } from "@/components/character/SystemCharacterSheet";
⋮----
export default function CharacterDetailPage()
````

## File: src/app/c/[campaignId]/diary/page.tsx
````typescript
import { DiaryHub } from "@/components/diary/DiaryHub";
⋮----
export default function DiaryPage()
````

## File: src/app/page.tsx
````typescript
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
⋮----
export default function HomePage()
````

## File: src/components/board/EcdiseBoardBridge.tsx
````typescript
import { ExternalLink, FileSearch, Link2, Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { isValidEcdiseUrl, parseEcdiseImportPayload } from "@/lib/bridge/ecdise";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { updateCampaignSettings } from "@/lib/firebase/campaigns";
import { createCampaignDocument } from "@/lib/firebase/documents";
import { cn } from "@/lib/utils";
⋮----
// Listen for postMessage events from the embedded Arquivo-Ecdise origin
⋮----
const onMessage = async (event: MessageEvent) =>
⋮----
const handleSaveUrl = async (e: FormEvent) =>
⋮----
onChange=
⋮----
className=
````

## File: src/components/character/V20CharacterSheet.tsx
````typescript
import {
  ArrowLeft,
  Backpack,
  BookMarked,
  Check,
  Dices,
  Droplet,
  Flame,
  Heart,
  Loader2,
  Lock,
  Minus,
  Plus,
  Printer,
  Shield,
  Sparkles,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { DotRating } from "@/components/ui/DotRating";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import {
  deleteCharacter,
  subscribeCharacter,
  updateCharacter,
} from "@/lib/firebase/characters";
import {
  applyV20ResourceDelta,
  cycleV20HealthBox,
  getV20GenerationRules,
  getV20WoundPenalty,
  normalizeV20Data,
  V20_ABILITIES,
  V20_ATTRIBUTES,
  V20_BACKGROUNDS,
  V20_CLANS,
  V20_DISCIPLINES,
  V20_HEALTH_LEVELS,
  type V20HealthDamage,
  type V20NamedTrait,
  type V20SystemData,
} from "@/lib/systems/v20";
import {
  getV20PowersByDiscipline,
  V20_FLAWS_CATALOG,
  V20_MERITS_CATALOG,
} from "@/lib/compendium/vtm-v20";
import { cn } from "@/lib/utils";
import type { CampaignMember, CharacterData, Discipline } from "@/lib/v5/types";
⋮----
type V20Tab = "traits" | "disciplines" | "merits" | "secrets";
⋮----
function makeId(): string
⋮----
const flush = async () =>
⋮----
// Include not-yet-saved patches so rapid +/- clicks build on the latest values.
⋮----
const updateV20 = (patch: Partial<V20SystemData>, immediate = false) =>
⋮----
const handleGenerationChange = (rawGen: number) =>
⋮----
const handleAdjustV20 = (
    field: "blood" | "willpowerTemp" | "willpowerPerm" | "pathRating",
    delta: number
  ) =>
⋮----
const handleCycleHealth = (boxIndex: number) =>
⋮----
const handleDelete = async () =>
⋮----
className=
⋮----
{/* Header */}
⋮----
onChange=
⋮----
{/* Core V20 Trackers */}
⋮----
{/* Blood Pool */}
⋮----
{/* 7 Health Levels */}
⋮----
{/* Willpower, Humanity/Path, Virtues & XP */}
⋮----
{/* Tabs */}
⋮----
{/* Tab: Attributes, 30 Abilities & Virtues */}
⋮----
max=
⋮----
{/* Virtues */}
⋮----
{/* Tab: Disciplines & Backgrounds */}
⋮----
{/* Disciplines */}
⋮----
{/* Backgrounds */}
⋮----
{/* Tab: Merits, Flaws & Notes */}
⋮----
onChange={(items) =>
````

## File: src/components/layout/CampaignAppearanceModal.tsx
````typescript
import { Check, Copy, Crown, Download, Image as ImageIcon, Palette, RefreshCw, Sliders, Trash2, Users } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { isValidEcdiseUrl } from "@/lib/bridge/ecdise";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  exportCampaignSnapshot,
  regenerateCampaignInviteCode,
  removeCampaignMember,
  subscribeCampaignMembers,
  updateCampaignMemberRole,
  updateCampaignSettings,
} from "@/lib/firebase/campaigns";
import {
  CAMPAIGN_THEMES,
  getSystemMeta,
  normalizeCampaignTheme,
} from "@/lib/systems/catalog";
import type { CampaignTheme } from "@/lib/systems/types";
import { cn } from "@/lib/utils";
import type { Campaign, CampaignMember } from "@/lib/v5/types";
⋮----
export interface AppearancePreview {
  theme: CampaignTheme;
  wallpaperUrl: string | null;
  wallpaperOpacity: number;
  wallpaperBlur: number;
}
⋮----
interface CampaignAppearanceModalProps {
  open: boolean;
  onClose: () => void;
  campaign: Campaign;
  onPreviewChange: (preview: AppearancePreview | null) => void;
}
⋮----
// Sync draft state when modal opens
⋮----
// Broadcast live preview whenever appearance controls change
⋮----
const downloadTextFile = (filename: string, content: string, mime: string) =>
⋮----
const handleRegenerateCode = async () =>
⋮----
const handleExport = async (format: "json" | "md") =>
⋮----
const handleClose = () =>
⋮----
const handleCopyInvite = async () =>
⋮----
const handleSave = async (e: FormEvent) =>
⋮----
className=
⋮----
{/* 6 Theme Presets */}
⋮----
{/* Custom Wallpaper / Backdrop */}
````

## File: src/components/layout/CampaignBackdrop.tsx
````typescript
import { memo } from "react";
import { getThemeMeta } from "@/lib/systems/catalog";
import type { CampaignTheme } from "@/lib/systems/types";
⋮----
interface CampaignBackdropProps {
  theme?: CampaignTheme | string | null;
  wallpaperUrl?: string | null;
  wallpaperOpacity?: number;
  wallpaperBlur?: number;
}
⋮----
{/* Atmospheric vignette + vertical blend into base canvas for clean contrast */}
````

## File: src/components/map/LeafletMapCanvas.tsx
````typescript
import type LType from "leaflet";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type {
  CampaignMapBounds,
  CampaignMapConfig,
  CampaignMapFog,
  CampaignMapPin,
  CampaignMapPoint,
  CampaignMapZone,
  MapPinCategory,
} from "@/lib/v5/types";
⋮----
export type MapPlacingMode =
  | "none"
  | "pin"
  | "zone"
  | "polygon"
  | "party"
  | "fog-reveal"
  | "fog-hide";
⋮----
// Legacy ids still render correctly until their documents are edited.
⋮----
export interface MapFocusTarget {
  lat?: number;
  lng?: number;
  zoom?: number;
  bounds?: [[number, number], [number, number]];
  seq: number;
}
⋮----
export interface MapViewportSnapshot {
  lat: number;
  lng: number;
  zoom: number;
  bounds: CampaignMapBounds;
}
⋮----
interface LeafletMapCanvasProps {
  config: CampaignMapConfig;
  fog: CampaignMapFog;
  pins: CampaignMapPin[];
  zones: CampaignMapZone[];
  selectedPinId: string | null;
  focusTarget: MapFocusTarget | null;
  isStoryteller: boolean;
  currentUserId: string | null;
  placingMode: MapPlacingMode;
  brushRadius: number;
  draftPolygonPoints?: CampaignMapPoint[];
  onSelectPin: (pinId: string) => void;
  onSelectZone: (zoneId: string) => void;
  onPinMove: (pinId: string, lat: number, lng: number) => void;
  onPartyTokenMove?: (lat: number, lng: number) => void;
  onFogBrushStroke?: (lat: number, lng: number, mode: "reveal" | "hide") => void;
  onMapClick: (lat: number, lng: number) => void;
  onViewportChange?: (snapshot: MapViewportSnapshot) => void;
}
⋮----
function createFogPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null
⋮----
// Subtle deterministic mist grain (no randomness flicker across redraws)
⋮----
function radiusToPixels(
  map: LType.Map,
  lat: number,
  lng: number,
  radius: number,
  isImageMode: boolean
): number
⋮----
/**
 * Persisted territories use [{lat, lng}, ...]. Older documents may still hold
 * [lat, lng] tuples, so normalize at render time instead of trusting the shape.
 */
function toLeafletLatLngs(points: CampaignMapPoint[] | undefined): LType.LatLngTuple[]
⋮----
// Position the canvas aligned to the map viewport even during CSS pan transforms
⋮----
// Skip strokes far outside viewport for performance
⋮----
// Initialize / re-initialize Leaflet whenever mode, tileStyle, custom image, or terrain bounds change.
⋮----
async function init()
⋮----
// Dedicated pane for optional real-world labels & roads (above base tiles, below fogPane=450)
⋮----
// Dedicated Fog of War pane above territories (overlayPane=400) and below markers (markerPane=600)
⋮----
// Dedicated pane for pins marked "always_visible" above Fog of War
⋮----
const emitViewport = () =>
⋮----
const redrawFog = () =>
⋮----
// Sync optional real-world labels & roads overlay layers without rebuilding the map
⋮----
// Redraw Fog of War whenever fog state or storyteller role changes
⋮----
// Enable/disable map dragging when in Fog Brush mode
⋮----
// Render pins, zones (circle or polygon), party token, and live polygon draft cleanly.
⋮----
// Party Token (Exploradores)
⋮----
// Smooth flyTo / flyToBounds when navigating to city, pin, or zone.
⋮----
const emitBrushAtClientPoint = (clientX: number, clientY: number, force = false) =>
⋮----
onPointerLeave={() =>
````

## File: src/components/map/TerritoryMapHub.tsx
````typescript
import {
  AlertTriangle,
  Building2,
  Check,
  CloudFog,
  Compass,
  Crosshair,
  Droplets,
  Eraser,
  Eye,
  EyeOff,
  FileText,
  Landmark,
  Layers,
  Leaf,
  List,
  Lock,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Minimize2,
  Navigation,
  Paintbrush,
  PawPrint,
  Pencil,
  Radio,
  RotateCcw,
  Search,
  Settings2,
  Sparkles,
  Tent,
  Trash2,
  Undo2,
  Unlock,
  Users,
  X,
  ZoomIn,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ComponentType, type FormEvent } from "react";
import type { GeocodeResult } from "@/app/api/geocode/route";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { FogSeal } from "@/components/rpg";
import { DetailDrawer, InfoboxRow } from "@/components/ui/DetailDrawer";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionText } from "@/components/wiki/MentionText";
import { MentionTextarea } from "@/components/wiki/MentionTextarea";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { publishSpotlight } from "@/lib/firebase/live";
import {
  createMapPin,
  createMapZone,
  DEFAULT_MAP_CONFIG,
  DEFAULT_MAP_FOG,
  deleteMapPin,
  deleteMapZone,
  isPointRevealedByFog,
  saveMapConfig,
  saveMapFog,
  subscribeMapConfig,
  subscribeMapFog,
  subscribeMapPins,
  subscribeMapZones,
  updateMapPin,
  updateMapZone,
} from "@/lib/firebase/map";
import {
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
} from "@/lib/firebase/wiki";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  CampaignMapBounds,
  CampaignMapConfig,
  CampaignMapFog,
  CampaignMapFogStroke,
  CampaignMapPin,
  CampaignMapPoint,
  CampaignMapZone,
  MapLabelsVisibility,
  MapPinCategory,
  MapPinVisibilityMode,
  NpcComposite,
} from "@/lib/v5/types";
import { buildCampaignMentionTargets } from "@/lib/wiki/mentions";
import type { MapFocusTarget, MapPlacingMode, MapViewportSnapshot } from "./LeafletMapCanvas";
⋮----
interface PinCategoryMeta {
  label: string;
  shortLabel: string;
  emoji: string;
  defaultColor: string;
  icon: ComponentType<{ className?: string }>;
}
⋮----
// Legacy ids are normalized on read; keep their presentation for old data.
⋮----
function computePolygonSummary(
  points: CampaignMapPoint[],
  isImageMode: boolean
): { lat: number; lng: number; radius: number }
⋮----
function buildCityBounds(
  lat: number,
  lng: number,
  rawBounds?: [number, number, number, number] | null
): CampaignMapBounds
⋮----
function zoneFocusTarget(zone: CampaignMapZone, isImageMode: boolean): MapFocusTarget
⋮----
export function TerritoryMapHub()
⋮----
// Fog of War & Party Token UI controls
⋮----
// City Jump & Terrain Limit popover
⋮----
// Map Config modal
⋮----
// Pin creation popover + editor modal
⋮----
// Zone Editor modal
⋮----
const reportWriteError = (title: string, err: unknown) =>
⋮----
// Deep link: ?pin=<pinId>
⋮----
// Deep link: ?location=<locationId>
⋮----
// Deep link: ?placeLocation=<locationId>
⋮----
const onKeyDown = (e: KeyboardEvent) =>
⋮----
const openConfigModal = () =>
⋮----
const handleSaveConfig = async (e: FormEvent) =>
⋮----
const handleCitySearch = async (overrideQuery?: string) =>
⋮----
const handleChooseCityForCampaign = async (city: {
    name: string;
    lat: number;
    lng: number;
    zoom?: number;
    rawBounds?: [number, number, number, number] | null;
  }) =>
⋮----
const handleSaveCurrentViewAsDefault = async () =>
⋮----
const handleToggleTerrainLimit = async (removeOnly = false) =>
⋮----
const defaultCoords = () =>
⋮----
const scheduleFogSave = (nextFog: CampaignMapFog, immediate = false) =>
⋮----
const handleToggleFogEnabled = () =>
⋮----
const handleResetFog = () =>
⋮----
const handleFogBrushStroke = (lat: number, lng: number, mode: "reveal" | "hide") =>
⋮----
const handlePartyTokenMove = (lat: number, lng: number) =>
⋮----
const handleToggleCategoryChip = (cat: MapPinCategory) =>
⋮----
const applyWikiLocationToPinForm = (loc: CampaignLocation, overwriteAll: boolean) =>
⋮----
const openCreatePin = (
    lat?: number,
    lng?: number,
    prefillLocId?: string | null,
    presetCategory?: MapPinCategory
  ) =>
⋮----
const openEditPin = (pin: CampaignMapPin) =>
⋮----
const handleSavePin = async (e: FormEvent) =>
⋮----
const openCreateZone = (lat?: number, lng?: number) =>
⋮----
const openPolygonZoneModal = (points: CampaignMapPoint[]) =>
⋮----
const openEditZone = (z: CampaignMapZone) =>
⋮----
const handleSaveZone = async (e: FormEvent) =>
⋮----
className=
⋮----
onSelectPin={(id) =>
onSelectZone={(id) =>
onPinMove={(pinId, lat, lng) =>
⋮----
onMapClick={(lat, lng) =>
⋮----
// Jogadores podem marcar pontos de exploração em qualquer área;
// a névoa apenas controla a visibilidade, não a criação.
⋮----
{/* Top Floating HUD Bar */}
⋮----
onChange={(e) =>
⋮----
setPendingLocationId(null);
setEditingZone(null);
⋮----
{/* City Navigation & Terrain Limit Popover */}
⋮----
{/* Fog of War & Party Token Popover (GM only) */}
⋮----
{/* Party Token Section */}
⋮----
{/* Fog Brush Section */}
⋮----
setPlacingMode((m)
setFogPanelOpen(false);
⋮----
{/* Real-World Labels & Roads Controls (Geo mode) */}
⋮----
{/* Floating Category Filter Chips (SVG only, multi-select) */}
⋮----
{/* Placing / Polygon Drawing / Fog Brush Banner */}
⋮----
onClick=
⋮----
setDraftPolygonPoints([]);
setPlacingMode("zone");
⋮----
setPlacingMode("none");
⋮----
{/* Slide-Over Index Panel */}
⋮----
setZoneModalOpen(false);
⋮----
setPlacingMode("polygon");
⋮----
setZoneShape("circle");
setZonePoints([]);
````

## File: src/components/providers/AuthProvider.tsx
````typescript
import { onAuthStateChanged, type User } from "firebase/auth";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase/config";
import { clearLiveStore } from "@/lib/firebase/liveStore";
⋮----
interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isConfigured: boolean;
}
⋮----
export function AuthProvider({ children }: { children: ReactNode })
````

## File: src/components/ui/DetailDrawer.tsx
````typescript
import { Lock, X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { CoverArt, OrnamentDivider } from "@/components/rpg";
⋮----
interface DetailDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  /** Stable id used to vary the theme art crop when there is no uploaded cover. */
  seed?: string;
  coverUrl?: string | null;
  coverFallbackIcon?: ReactNode;
  /** Seal / badges floating over the cover. */
  badges?: ReactNode;
  headerActions?: ReactNode;
  /** Side infobox: pass `<InfoboxRow />` items (rendered in a <dl>). */
  infobox?: ReactNode;
  /** Optional block shown above the infobox rows (e.g. framed portrait). */
  infoboxHeader?: ReactNode;
  /** Storyteller-only content, rendered inside a sealed area. */
  secrets?: ReactNode;
  secretsTitle?: string;
  children: ReactNode;
}
⋮----
/** Stable id used to vary the theme art crop when there is no uploaded cover. */
⋮----
/** Seal / badges floating over the cover. */
⋮----
/** Side infobox: pass `<InfoboxRow />` items (rendered in a <dl>). */
⋮----
/** Optional block shown above the infobox rows (e.g. framed portrait). */
⋮----
/** Storyteller-only content, rendered inside a sealed area. */
⋮----
export function InfoboxRow({ label, children }: { label: string; children: ReactNode })
⋮----
/** Editorial encyclopedia page in a side drawer: cover, article, infobox, sealed secrets. */
⋮----
const onKeyDown = (e: KeyboardEvent) =>
````

## File: src/components/ui/Modal.tsx
````typescript
import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";
⋮----
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
}
⋮----
const onKeyDown = (e: KeyboardEvent) =>
⋮----
className=
````

## File: src/components/wiki/MentionText.tsx
````typescript
import { Building2, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { memo, type ReactNode } from "react";
import { parseMentionSegments, type WikiMentionTarget } from "@/lib/wiki/mentions";
import { cn } from "@/lib/utils";
⋮----
export type EditorialBlock =
  | { kind: "heading"; level: 2 | 3; text: string }
  | { kind: "quote"; lines: string[] }
  | { kind: "list"; items: string[] }
  | { kind: "paragraph"; lines: string[] };
⋮----
export function parseEditorialBlocks(raw: string): EditorialBlock[]
⋮----
function renderInlineFormatting(text: string, keyPrefix: string): ReactNode[]
⋮----
className=
⋮----
return <p className=
⋮----
<div className=
````

## File: src/components/wiki/MentionTextarea.tsx
````typescript
import { Building2, MapPin, Users } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type { WikiMentionTarget } from "@/lib/wiki/mentions";
import { cn } from "@/lib/utils";
⋮----
const insertTarget = (target: WikiMentionTarget) =>
⋮----
onChange(e.target.value);
setCursorPos(e.target.selectionStart ?? e.target.value.length);
setActiveIdx(0);
⋮----
onClick=
⋮----
e.preventDefault();
insertTarget(item);
⋮----
className=
````

## File: src/lib/dice/engine.test.ts
````typescript
import { describe, expect, it } from "vitest";
import {
  rollGenericDice,
  rollOrdemCheck,
  rollV20Pool,
  rollV5Pool,
  rollV5RouseCheck,
} from "./engine";
⋮----
function seqRng(values: number[])
⋮----
// Pool 4, Hunger 2 -> 2 normal + 2 hunger.
// Normal rolls: 10 (0.99), 6 (0.55) | Hunger rolls: 10 (0.99), 3 (0.25)
⋮----
expect(res.successes).toBe(5); // 3 base successes + 2 bonus from pair of 10s
⋮----
expect(rollV5RouseCheck(() => 0.55).passed).toBe(true); // 6
expect(rollV5RouseCheck(() => 0.45).passed).toBe(false); // 5
⋮----
const pos = rollOrdemCheck(3, 5, seqRng([0.1, 0.85, 0.4])); // 3, 18, 9 -> 18 + 5 = 23
⋮----
const zeroAttr = rollOrdemCheck(0, 10, seqRng([0.95, 0.15])); // 20, 4 -> min 4 + 10 = 14
⋮----
const res = rollGenericDice(2, 6, 3, seqRng([0.5, 0.85])); // 4 + 6 + 3 = 13
⋮----
// Pool 4, Diff 6, specialty=true: rolls [10, 6, 1, 4] -> base 2 + 1 (spec 10) - 1 (one) = 2 successes
⋮----
// Botch: 0 raw successes and at least one 1
````

## File: src/lib/dice/engine.ts
````typescript
export type RngFn = () => number;
⋮----
function rollDie(sides: number, rng: RngFn = Math.random): number
⋮----
export type V5Outcome =
  | "messy_critical"
  | "critical"
  | "success"
  | "failure"
  | "bestial_failure";
⋮----
export interface V5RollResult {
  normalDice: number[];
  hungerDice: number[];
  successes: number;
  difficulty: number;
  outcome: V5Outcome;
  summary: string;
}
⋮----
export function rollV5Pool(
  poolSize: number,
  hunger: number,
  difficulty = 1,
  rng: RngFn = Math.random
): V5RollResult
⋮----
export function rollV5RouseCheck(rng: RngFn = Math.random): {
  die: number;
  passed: boolean;
  summary: string;
}
⋮----
export type V20Outcome = "critical" | "success" | "failure" | "botch";
⋮----
export interface V20RollResult {
  dice: number[];
  rawSuccesses: number;
  ones: number;
  tens: number;
  successes: number;
  difficulty: number;
  specialty: boolean;
  outcome: V20Outcome;
  summary: string;
}
⋮----
export function rollV20Pool(
  poolSize: number,
  difficulty = 6,
  specialty = false,
  rng: RngFn = Math.random
): V20RollResult
⋮----
export interface OrdemRollResult {
  dice: number[];
  chosen: number;
  bonus: number;
  total: number;
  disadvantage: boolean;
  outcome: "critical" | "fumble" | "normal";
  summary: string;
}
⋮----
export function rollOrdemCheck(
  attributeDice: number,
  skillBonus = 0,
  rng: RngFn = Math.random
): OrdemRollResult
⋮----
export interface GenericRollResult {
  dice: number[];
  sides: number;
  modifier: number;
  total: number;
  summary: string;
}
⋮----
export function rollGenericDice(
  count: number,
  sides: number,
  modifier = 0,
  rng: RngFn = Math.random
): GenericRollResult
````

## File: src/lib/firebase/auth.ts
````typescript
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { requireFirebaseAuth, requireFirebaseDb } from "./config";
import { clearLiveStore } from "./liveStore";
⋮----
export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<User>
⋮----
export async function loginWithEmail(email: string, password: string): Promise<User>
⋮----
export async function logoutUser(): Promise<void>
⋮----
export function formatFirebaseError(error: unknown): string
````

## File: src/lib/firebase/config.ts
````typescript
import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";
⋮----
export function getFirebaseApp(): FirebaseApp | null
⋮----
export function getFirebaseAuth(): Auth | null
⋮----
export function getFirebaseDb(): Firestore | null
⋮----
// Fallback if Firestore was already initialized (e.g. HMR) or IndexedDB is unavailable
⋮----
export function requireFirebaseAuth(): Auth
⋮----
export function requireFirebaseDb(): Firestore
````

## File: src/lib/firebase/dice.ts
````typescript
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  type Unsubscribe,
} from "firebase/firestore";
import type { CampaignSystem } from "@/lib/systems/types";
import type { DiceLogEntry } from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
⋮----
export async function logDiceRoll(
  campaignId: string,
  input: {
    rollerUid: string;
    rollerName: string;
    system: CampaignSystem;
    rollType: string;
    label: string;
    summary: string;
    details: Record<string, unknown>;
    outcome: string;
  }
): Promise<string>
⋮----
export function subscribeDiceLogs(
  campaignId: string,
  onData: (logs: DiceLogEntry[]) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
export async function deleteDiceLog(campaignId: string, rollId: string): Promise<void>
⋮----
export async function logSecretDiceRoll(
  campaignId: string,
  input: {
    rollerUid: string;
    rollerName: string;
    system: CampaignSystem;
    rollType: string;
    label: string;
    summary: string;
    details: Record<string, unknown>;
    outcome: string;
  }
): Promise<string>
⋮----
export function subscribeSecretDiceLogs(
  campaignId: string,
  onData: (logs: DiceLogEntry[]) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
export async function deleteSecretDiceLog(campaignId: string, rollId: string): Promise<void>
````

## File: src/lib/firebase/map.ts
````typescript
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type Unsubscribe,
} from "firebase/firestore";
import type {
  CampaignMapBounds,
  CampaignMapConfig,
  CampaignMapFog,
  CampaignMapFogStroke,
  CampaignMapPartyToken,
  CampaignMapPin,
  CampaignMapPoint,
  CampaignMapRoute,
  CampaignMapZone,
  MapLayerId,
  MapPinCategory,
  MapPinVisibilityMode,
  MapRouteStyle,
} from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";
⋮----
/**
 * Firestore rejects `undefined` field values. Every payload sent to addDoc /
 * setDoc / updateDoc goes through this guard so a bad value never fails
 * silently in the console.
 */
export function assertNoUndefinedPayload(
  payload: Record<string, unknown>,
  context: string
): void
⋮----
const hasUndefined = (value: unknown, seen: WeakSet<object>): boolean =>
⋮----
// Firestore sentinels (serverTimestamp, deleteField, ...) are not plain data.
⋮----
function cleanString(value: unknown, fallback = "", max = 2000): string
⋮----
function cleanNullableString(value: unknown, max = 128): string | null
⋮----
function finiteNumber(value: unknown, fallback: number): number
⋮----
function sanitizeTileStyle(style: unknown): CampaignMapConfig["tileStyle"]
⋮----
export function normalizeMapPinCategory(value: unknown): MapPinCategory
⋮----
export function normalizeMapVisibilityMode(value: unknown): MapPinVisibilityMode
⋮----
export function normalizeMapLayer(value: unknown, fallback: MapLayerId = "general"): MapLayerId
⋮----
export function normalizeMapId(value: unknown): string
⋮----
export function normalizeSubMapId(value: unknown): string | null
⋮----
export function normalizeRouteStyle(value: unknown): MapRouteStyle
⋮----
/**
 * Accepts both the canonical Firestore shape ({ lat, lng }) and the legacy
 * array shape ([lat, lng]) so old documents never break Leaflet rendering.
 */
export function normalizeMapPoint(value: unknown): CampaignMapPoint | null
⋮----
/** Always returns objects, never tuples — this is the persisted Firestore format. */
export function sanitizeMapPoints(points: unknown, maxPoints = 100): CampaignMapPoint[]
⋮----
function sanitizeBounds(bounds: CampaignMapBounds | null | undefined): CampaignMapBounds | null
⋮----
function clampInt(value: number, min: number, max: number): number
⋮----
interface MapPinCreateInput {
  mapId?: string;
  layer?: MapLayerId;
  subMapId?: string | null;
  label: string;
  subtitle?: string;
  description?: string;
  lat: number;
  lng: number;
  category?: MapPinCategory;
  color?: string;
  locationId?: string | null;
  factionId?: string | null;
  npcId?: string | null;
  isVisible?: boolean;
  isSecret?: boolean;
  visibilityMode?: MapPinVisibilityMode;
  createdBy?: string | null;
  createdByName?: string;
  inGameDate?: string;
}
⋮----
export function buildMapPinCreateData(
  campaignId: string,
  input: MapPinCreateInput
): Record<string, unknown>
⋮----
interface MapZoneCreateInput {
  mapId?: string;
  layer?: MapLayerId;
  name: string;
  factionId?: string | null;
  color?: string;
  lat: number;
  lng: number;
  radius: number;
  shape?: "circle" | "polygon";
  points?: CampaignMapPoint[];
  notes?: string;
  isVisible?: boolean;
}
⋮----
export function buildMapZoneCreateData(
  campaignId: string,
  input: MapZoneCreateInput
): Record<string, unknown>
⋮----
// Canonical persisted format: [{ lat, lng }, ...] — never [lat, lng].
⋮----
export function buildMapConfigData(config: Partial<CampaignMapConfig>): Record<string, unknown>
⋮----
function sanitizeFogStrokes(strokes: CampaignMapFogStroke[] | undefined): CampaignMapFogStroke[]
⋮----
function sanitizePartyToken(token: CampaignMapPartyToken | null | undefined): CampaignMapPartyToken | null
⋮----
export function buildMapFogData(fog: Partial<CampaignMapFog>): Record<string, unknown>
⋮----
function normalizeMapFogData(fog: Partial<CampaignMapFog>): CampaignMapFog
⋮----
export async function saveMapConfig(
  campaignId: string,
  config: Partial<CampaignMapConfig>,
  mapId = "main"
): Promise<void>
⋮----
function normalizePinDocument(
  campaignId: string,
  id: string,
  data: DocumentData
): CampaignMapPin
⋮----
function normalizeZoneDocument(
  campaignId: string,
  id: string,
  data: DocumentData
): CampaignMapZone
⋮----
export async function createMapPin(campaignId: string, input: MapPinCreateInput): Promise<string>
⋮----
export async function updateMapPin(
  campaignId: string,
  pinId: string,
  patch: Partial<Omit<CampaignMapPin, "id" | "campaignId" | "createdAt">>
): Promise<void>
⋮----
export async function deleteMapPin(campaignId: string, pinId: string): Promise<void>
⋮----
export function subscribeMapConfig(
  campaignId: string,
  onData: (config: CampaignMapConfig) => void,
  onError?: (err: Error) => void,
  mapId = "main"
): Unsubscribe
⋮----
export function subscribeMapPins(
  campaignId: string,
  isStoryteller: boolean,
  onData: (pins: CampaignMapPin[]) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
export async function createMapZone(campaignId: string, input: MapZoneCreateInput): Promise<string>
⋮----
export async function updateMapZone(
  campaignId: string,
  zoneId: string,
  patch: Partial<Omit<CampaignMapZone, "id" | "campaignId" | "createdAt">>
): Promise<void>
⋮----
export async function deleteMapZone(campaignId: string, zoneId: string): Promise<void>
⋮----
export function subscribeMapZones(
  campaignId: string,
  isStoryteller: boolean,
  onData: (zones: CampaignMapZone[]) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
export async function saveMapFog(
  campaignId: string,
  fog: Partial<CampaignMapFog>,
  mapId = "main"
): Promise<void>
⋮----
export function subscribeMapFog(
  campaignId: string,
  onData: (fog: CampaignMapFog) => void,
  onError?: (err: Error) => void,
  mapId = "main"
): Unsubscribe
⋮----
// Keep the same sanitized shape used when persisting the document,
// but preserve the real stored timestamp (no server sentinel here).
⋮----
/**
 * Computes approximate distance in meters (geo mode) or pixels (image mode)
 * and checks whether a coordinate is currently revealed by Fog of War.
 */
export function isPointRevealedByFog(
  lat: number,
  lng: number,
  fog: CampaignMapFog,
  isImageMode: boolean
): boolean
````

## File: src/lib/firebase/relations.ts
````typescript
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import type {
  RelationEdgeRecord,
  RelationEdgeType,
  RelationNodeEntityType,
  RelationNodeRecord,
} from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";
⋮----
export function makeRelationNodeId(
  entityType: RelationNodeEntityType,
  entityId: string
): string
⋮----
export async function upsertRelationNode(
  campaignId: string,
  input: {
    entityType: RelationNodeEntityType;
    entityId: string;
    x: number;
    y: number;
    isVisible: boolean;
  }
): Promise<string>
⋮----
export async function deleteRelationNode(
  campaignId: string,
  nodeId: string
): Promise<void>
⋮----
export function subscribeRelationNodes(
  campaignId: string,
  isStoryteller: boolean,
  onData: (nodes: RelationNodeRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
export async function createRelationEdge(
  campaignId: string,
  input: {
    sourceNodeId: string;
    targetNodeId: string;
    relationType: RelationEdgeType;
    label: string;
    notes: string;
    isVisible: boolean;
  }
): Promise<string>
⋮----
export async function updateRelationEdge(
  campaignId: string,
  edgeId: string,
  patch: Partial<
    Pick<RelationEdgeRecord, "relationType" | "label" | "notes" | "isVisible">
  >
): Promise<void>
⋮----
export async function deleteRelationEdge(
  campaignId: string,
  edgeId: string
): Promise<void>
⋮----
export function subscribeRelations(
  campaignId: string,
  isStoryteller: boolean,
  onData: (edges: RelationEdgeRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe
````

## File: src/lib/firebase/timeline.ts
````typescript
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import type { TimelineEvent, TimelineEventType } from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";
⋮----
export async function createTimelineEvent(
  campaignId: string,
  input: {
    era: string;
    orderIndex: number;
    inGameDate: string;
    title: string;
    eventType: TimelineEventType;
    summary: string;
    linkedNpcIds: string[];
    linkedLocationIds: string[];
    linkedFactionIds: string[];
    isVisible: boolean;
  }
): Promise<string>
⋮----
export async function updateTimelineEvent(
  campaignId: string,
  eventId: string,
  patch: Partial<
    Pick<
      TimelineEvent,
      | "era"
      | "orderIndex"
      | "inGameDate"
      | "title"
      | "eventType"
      | "summary"
      | "linkedNpcIds"
      | "linkedLocationIds"
      | "linkedFactionIds"
      | "isVisible"
    >
  >
): Promise<void>
⋮----
export async function deleteTimelineEvent(
  campaignId: string,
  eventId: string
): Promise<void>
⋮----
export function subscribeTimelineEvents(
  campaignId: string,
  isStoryteller: boolean,
  onData: (events: TimelineEvent[]) => void,
  onError?: (err: Error) => void
): Unsubscribe
````

## File: src/lib/systems/ordem.ts
````typescript
export type OrdemClass = "Combatente" | "Especialista" | "Ocultista" | "Sobrevivente";
export type OrdemElement = "Sangue" | "Morte" | "Conhecimento" | "Energia" | "Medo" | "Nenhum";
export type OrdemAttributeKey = "agi" | "for" | "int" | "pre" | "vig";
export type OrdemItemCategory = "0" | "I" | "II" | "III" | "IV";
⋮----
export type OrdemSkillName = (typeof ORDEM_SKILLS)[number];
export type OrdemTrainingBonus = 0 | 5 | 10 | 15;
⋮----
export interface OrdemRitual {
  id: string;
  name: string;
  element: OrdemElement;
  circle: number;
  costPe: number;
  execution: string;
  range: string;
  description: string;
}
⋮----
export interface OrdemAbility {
  id: string;
  name: string;
  kind?: "habilidade" | "poder";
  element?: OrdemElement;
  costPe: string;
  description: string;
}
⋮----
export interface OrdemInventoryItem {
  id: string;
  name: string;
  prestigeCategory: OrdemItemCategory;
  spaces: number;
  quantity: number;
  notes: string;
}
⋮----
export interface OrdemSystemData {
  classe: OrdemClass;
  trilha: string;
  origem: string;
  patente: string;
  nex: number;
  defense: number;
  movement: string;
  pvCurrent: number;
  pvMax: number;
  sanCurrent: number;
  sanMax: number;
  peCurrent: number;
  peMax: number;
  maxLoadOverride?: number | null;
  attributes: Record<OrdemAttributeKey, number>;
  skills: Record<string, OrdemTrainingBonus>;
  rituals: OrdemRitual[];
  abilities: OrdemAbility[];
  ordemInventory: OrdemInventoryItem[];
}
⋮----
export function calcOrdemMaxLoad(forAttribute: number, override?: number | null): number
⋮----
export function calcOrdemUsedLoad(items: OrdemInventoryItem[]): number
⋮----
export function createDefaultOrdemData(): OrdemSystemData
⋮----
export function normalizeOrdemData(raw?: Record<string, unknown>): OrdemSystemData
⋮----
export type OrdemResourceField = "pv" | "san" | "pe" | "nex";
⋮----
export function applyOrdemResourceDelta(
  data: OrdemSystemData,
  field: OrdemResourceField,
  delta: number
): OrdemSystemData
````

## File: src/lib/systems/systems.test.ts
````typescript
import { describe, expect, it } from "vitest";
import {
  CAMPAIGN_SYSTEMS,
  CAMPAIGN_THEMES,
  getSystemMeta,
  getThemeMeta,
  normalizeCampaignTheme,
} from "./catalog";
import { applyGenericResourceDelta, createDefaultGenericData } from "./generic";
import {
  applyOrdemResourceDelta,
  calcOrdemMaxLoad,
  calcOrdemUsedLoad,
  createDefaultOrdemData,
} from "./ordem";
import { isCampaignStoryteller } from "./permissions";
import {
  applyV20ResourceDelta,
  createDefaultV20Data,
  cycleV20HealthBox,
  getV20GenerationRules,
  getV20WoundPenalty,
} from "./v20";
⋮----
boxes = cycleV20HealthBox(boxes, 3); // Ferido Gravemente -> bashing (-2)
⋮----
boxes = cycleV20HealthBox(boxes, 3); // lethal
⋮----
boxes = cycleV20HealthBox(boxes, 3); // aggravated
⋮----
boxes = cycleV20HealthBox(boxes, 3); // none
⋮----
boxes = cycleV20HealthBox(boxes, 6); // Incapacitado -> null
⋮----
const base = createDefaultV20Data(9); // max blood 14, wp 5/5
⋮----
const base = createDefaultOrdemData(); // pvMax 16, sanMax 16, peMax 4, nex 5
````

## File: src/lib/upload/cloudinary.ts
````typescript
import { getFirebaseAuth } from "@/lib/firebase/config";
⋮----
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB
⋮----
export async function uploadImageToCloudinary(file: File): Promise<string>
````

## File: src/lib/wiki/mentions.ts
````typescript
import type { CampaignFaction, CampaignLocation, NpcComposite } from "@/lib/v5/types";
⋮----
export interface WikiMentionTarget {
  id: string;
  type: "npc" | "faction" | "location";
  name: string;
  subtitle?: string;
  href: string;
}
⋮----
export type MentionSegment =
  | { kind: "text"; value: string }
  | { kind: "mention"; target: WikiMentionTarget; raw: string };
⋮----
interface PreparedTarget {
  target: WikiMentionTarget;
  trimmedLen: number;
  lowerName: string;
}
⋮----
function getPreparedTargets(targets: WikiMentionTarget[]): PreparedTarget[]
⋮----
export function buildCampaignMentionTargets(
  campaignId: string,
  npcs: NpcComposite[],
  factions: CampaignFaction[],
  locations: CampaignLocation[]
): WikiMentionTarget[]
⋮----
// Pre-warm sorted/lowercased lookup table once per target list
⋮----
function isBoundaryChar(ch: string | undefined): boolean
⋮----
/**
 * Splits plain text into literal text chunks and clickable @EntityName mention
 * segments, matching longest target names first (case-insensitive) without
 * producing raw HTML.
 */
export function parseMentionSegments(
  text: string,
  targets: WikiMentionTarget[]
): MentionSegment[]
⋮----
export function extractMentionedTargets(
  text: string,
  targets: WikiMentionTarget[]
): WikiMentionTarget[]
````

## File: skills-lock.json
````json
{
  "version": 2,
  "skills": {
    "frontend-design": {
      "source": "anthropics/skills",
      "commit": "e4bb5d960d87126ff3b3a8af1a104b7db67560ba",
      "sourceType": "github",
      "skillPath": "skills/frontend-design/SKILL.md",
      "computedHash": "83485963700bcf11d5bf78118facb301676b69d918fee2e45a95e7f1a2840f6c"
    },
    "impeccable": {
      "source": "pbakaus/impeccable",
      "commit": "2fc5e1459efbbf06d92c7306517c286bf12490cf",
      "sourceType": "github",
      "skillPath": ".agents/skills/impeccable/SKILL.md",
      "computedHash": "ba5494cb853df34dc3284176083f954829717c42474107d5d01934b2f43930b4"
    },
    "reverse-engineer-anything": {
      "source": "morluto/rea",
      "commit": "0d67095295c2704ef4d92929578e3c209e5b9f05",
      "sourceType": "github",
      "skillPath": ".agents/skills/reverse-engineer-anything/SKILL.md",
      "computedHash": "10fde0531dc46d67bfd76eac890ec31971a3b44386b91521efee5a43b75dcf82"
    },
    "reverse-engineering-saas": {
      "source": "alextnetto/res",
      "commit": "1d05d9c4a9f96d3cd94e9fa49609f98d7e4b4563",
      "sourceType": "github",
      "skillPath": "skills/reverse-engineering-saas/SKILL.md",
      "computedHash": "0aabbe3a42cf61be673e7304ad6e16e70635cf5d186118bef1c3743b7d9d6234"
    },
    "ui-ux-pro-max": {
      "source": "nextlevelbuilder/ui-ux-pro-max-skill",
      "commit": "b244c0448bff0a891f972672d47df9c47d61ac31",
      "sourceType": "github",
      "skillPath": ".claude/skills/ui-ux-pro-max/SKILL.md",
      "computedHash": "5481f0c38e5591029134f06418ce04754d8ee3b67d40cc986c5609d3dad5b1b6"
    }
  }
}
````

## File: tsconfig.json
````json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": [
    "next-env.d.ts",
    "**/*.ts",
    "**/*.tsx",
    ".next/types/**/*.ts",
    ".next-build/types/**/*.ts"
  ],
  "exclude": ["node_modules", "pdfs"]
}
````

## File: src/app/c/[campaignId]/map/page.tsx
````typescript
import { Suspense } from "react";
import { TerritoryMapHub } from "@/components/map/TerritoryMapHub";
````

## File: src/app/c/[campaignId]/page.tsx
````typescript
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PlayerChronicleHome } from "@/components/chronicle/PlayerChronicleHome";
import { useCampaign } from "@/components/providers/CampaignProvider";
⋮----
export default function CampaignIndexPage()
````

## File: src/components/character/GenericCharacterSheet.tsx
````typescript
import {
  ArrowLeft,
  Backpack,
  BookMarked,
  Check,
  Flame,
  Loader2,
  Lock,
  Minus,
  Plus,
  Printer,
  Sparkles,
  Swords,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import {
  deleteCharacter,
  subscribeCharacter,
  updateCharacter,
} from "@/lib/firebase/characters";
import {
  applyGenericResourceDelta,
  normalizeGenericData,
  type GenericResourceColor,
  type GenericSystemData,
} from "@/lib/systems/generic";
import { cn } from "@/lib/utils";
import type { CampaignMember, CharacterData } from "@/lib/v5/types";
⋮----
type GenericTab = "stats" | "abilities" | "inventory" | "secrets";
⋮----
function makeId(): string
⋮----
const flush = async () =>
⋮----
// Include not-yet-saved patches so rapid +/- clicks build on the latest values.
⋮----
const updateGeneric = (patch: Partial<GenericSystemData>, immediate = false) =>
⋮----
const handleAdjustResource = (resourceId: string, delta: number) =>
⋮----
const handleDelete = async () =>
⋮----
className=
⋮----
{/* Header */}
⋮----
{/* Custom Resource Bars */}
⋮----
updateGeneric({
resources: generic.resources.map((r)
⋮----
{/* XP */}
⋮----
{/* Tabs */}
⋮----
{/* Custom Attributes */}
⋮----
{/* Custom Skills */}
⋮----
updateGeneric({
abilities: generic.abilities.map((a)
````

## File: src/components/character/OrdemCharacterSheet.tsx
````typescript
import {
  AlertTriangle,
  ArrowLeft,
  Backpack,
  BookMarked,
  Brain,
  Check,
  Dices,
  Flame,
  Heart,
  Loader2,
  Lock,
  Plus,
  Printer,
  Sparkles,
  Swords,
  Trash2,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import {
  deleteCharacter,
  subscribeCharacter,
  updateCharacter,
} from "@/lib/firebase/characters";
import {
  applyOrdemResourceDelta,
  calcOrdemMaxLoad,
  calcOrdemUsedLoad,
  normalizeOrdemData,
  ORDEM_ATTRIBUTES,
  ORDEM_CLASSES,
  ORDEM_ELEMENTS,
  ORDEM_ITEM_CATEGORIES,
  ORDEM_ORIGENS,
  ORDEM_PATENTES,
  ORDEM_SKILLS,
  ORDEM_TRILHAS_BY_CLASS,
  type OrdemAttributeKey,
  type OrdemClass,
  type OrdemElement,
  type OrdemInventoryItem,
  type OrdemItemCategory,
  type OrdemSystemData,
  type OrdemTrainingBonus,
} from "@/lib/systems/ordem";
import { cn } from "@/lib/utils";
import type { CampaignMember, CharacterData } from "@/lib/v5/types";
⋮----
type OrdemTab = "skills" | "rituals" | "inventory" | "secrets";
⋮----
function makeId(): string
⋮----
const flush = async () =>
⋮----
// Include not-yet-saved patches so rapid +/- clicks build on the latest values.
⋮----
const updateOrdem = (patch: Partial<OrdemSystemData>, immediate = false) =>
⋮----
// Merge modern ordemInventory + any legacy basic inventory items seamlessly
⋮----
const handleAdjustResource = (field: "pv" | "san" | "pe" | "nex", delta: number) =>
⋮----
const handleDelete = async () =>
⋮----
className=
⋮----
{/* Header */}
⋮----
updateOrdem(
⋮----
{/* Resource Bars */}
⋮----
{/* Attributes + XP */}
⋮----
{/* Tabs */}
⋮----
onUpdate({
abilities: ordem.abilities.map((a)
````

## File: src/components/character/SystemCharacterSheet.tsx
````typescript
import dynamic from "next/dynamic";
import { useCampaign } from "@/components/providers/CampaignProvider";
⋮----
function SheetLoadingSkeleton()
````

## File: src/components/dice/DiceDrawer.tsx
````typescript
import { Dices } from "lucide-react";
import dynamic from "next/dynamic";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import type { QueuedDiceRollRequest } from "@/components/dice/DiceDrawerPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { DICE_REQUEST_EVENT, type DiceRollRequest } from "@/lib/dice/dispatch";
import { subscribeDiceLogs } from "@/lib/firebase/dice";
import type { Campaign, CampaignMember, DiceLogEntry } from "@/lib/v5/types";
⋮----
const onRollRequest = (ev: Event) =>
````

## File: src/components/ui/ToastProvider.tsx
````typescript
import { AlertTriangle, CheckCircle2, Droplet, Sparkles, X } from "lucide-react";
import {
  createContext,
  memo,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
⋮----
export type ToastVariant = "info" | "success" | "blood" | "xp" | "error";
⋮----
interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}
⋮----
interface ToastContextValue {
  pushToast: (toast: Omit<ToastItem, "id">) => void;
}
⋮----
function emitToasts()
⋮----
function subscribeToasts(listener: () => void)
⋮----
function getToastsSnapshot()
⋮----
function dismissToast(id: string)
⋮----
function pushToastItem(toast: Omit<ToastItem, "id">)
⋮----
export function ToastProvider({ children }: { children: ReactNode })
⋮----
export function useToast(): ToastContextValue
````

## File: src/components/wiki/RelationsHub.tsx
````typescript
import {
  Eye,
  EyeOff,
  GitBranchPlus,
  HeartHandshake,
  LayoutGrid,
  Network,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserRound,
  Users,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import type {
  EntityFlowNode,
  RelationGraphEdgeSpec,
} from "@/components/wiki/RelationsGraphCanvas";
⋮----
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignCharacters } from "@/lib/firebase/characters";
import {
  createRelationEdge,
  deleteRelationEdge,
  deleteRelationNode,
  makeRelationNodeId,
  subscribeRelationNodes,
  subscribeRelations,
  updateRelationEdge,
  upsertRelationNode,
} from "@/lib/firebase/relations";
import {
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
} from "@/lib/firebase/wiki";
import { getSystemMeta } from "@/lib/systems/catalog";
import { normalizeGenericData } from "@/lib/systems/generic";
import { normalizeOrdemData } from "@/lib/systems/ordem";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  CharacterData,
  NpcComposite,
  NpcRelationship,
  RelationEdgeRecord,
  RelationEdgeType,
  RelationNodeEntityType,
  RelationNodeRecord,
} from "@/lib/v5/types";
⋮----
interface ResolvedEntityMeta {
  nodeId: string;
  entityType: RelationNodeEntityType;
  entityId: string;
  name: string;
  subtitle: string;
  avatarUrl: string | null;
  href: string;
  isPartial?: boolean;
}
⋮----
// Add Node Modal
⋮----
// Add / Edit Edge Modal
⋮----
const handleAutoPopulate = async () =>
⋮----
const handleAddNodeSubmit = async (e: FormEvent) =>
⋮----
const openNewEdgeModal = () =>
⋮----
const handleSaveEdge = async (e: FormEvent) =>
⋮----
// List-view helpers
⋮----
className=
⋮----
onChange=
⋮----
{/* Graph Toolbar + Legend */}
⋮----
{/* React Flow Canvas */}
⋮----
onPaneClick={() =>
⋮----
{/* Selected Node / Edge Inspector */}
⋮----
await deleteRelationNode(campaign.id, selectedGraphNode.id);
setSelectedNodeId(null);
⋮----
setEditingEdge(selectedGraphEdge);
setEdgeSource(selectedGraphEdge.sourceNodeId);
setEdgeTarget(selectedGraphEdge.targetNodeId);
setEdgeType(selectedGraphEdge.relationType);
setEdgeLabel(selectedGraphEdge.label);
setEdgeNotes(selectedGraphEdge.notes);
setEdgeVisible(selectedGraphEdge.isVisible);
setEdgeModalOpen(true);
⋮----
{/* Player Characters Lineage & Touchstones */}
⋮----
{/* NPCs Summary List */}
⋮----
{/* Add Node Modal */}
⋮----
{/* Add / Edit Connection Modal */}
````

## File: src/lib/firebase/documents.ts
````typescript
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import type { DiscoveredDocument } from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";
⋮----
export interface CreateDocumentPayload {
  title: string;
  description: string;
  imageUrl: string | null;
  tags: string[];
  source: "hub" | "ecdise";
  sourceCardId?: string | null;
  submittedBy: string;
  submittedByName: string;
  isVisible?: boolean;
}
⋮----
export async function createCampaignDocument(
  campaignId: string,
  payload: CreateDocumentPayload
): Promise<string>
⋮----
export async function updateCampaignDocument(
  campaignId: string,
  documentId: string,
  partial: Partial<
    Pick<DiscoveredDocument, "title" | "description" | "imageUrl" | "tags" | "isVisible">
  >
): Promise<void>
⋮----
export async function deleteCampaignDocument(
  campaignId: string,
  documentId: string
): Promise<void>
⋮----
/**
 * Subscribes to campaign documents while respecting Firestore security rules:
 * - Storyteller reads the entire collection.
 * - Players subscribe to `isVisible == true` + their own `submittedBy == uid` and merge client-side.
 */
export function subscribeCampaignDocuments(
  campaignId: string,
  isStoryteller: boolean,
  uid: string,
  onData: (documents: DiscoveredDocument[]) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
const emitMerged = () =>
````

## File: src/lib/firebase/wiki.ts
````typescript
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import type {
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
  NpcDetail,
  NpcLifeStatus,
  NpcPublic,
  NpcRelationship,
  NpcVisibilityState,
} from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";
⋮----
export interface CreateNpcInput {
  name: string;
  avatarUrl: string | null;
  visibilityState: NpcVisibilityState;
  status: NpcLifeStatus;
  relationship: NpcRelationship;
  roleTitle: string;
  affiliation: string;
  factionId: string | null;
  locationId: string | null;
  publicBio: string;
}
⋮----
export async function createNpc(
  campaignId: string,
  input: CreateNpcInput
): Promise<string>
⋮----
export async function updateNpc(
  campaignId: string,
  npcId: string,
  publicPatch: Partial<
    Pick<NpcPublic, "name" | "avatarUrl" | "visibilityState" | "status" | "relationship">
  >,
  detailPatch?: Partial<
    Pick<NpcDetail, "roleTitle" | "affiliation" | "factionId" | "locationId" | "publicBio">
  >
): Promise<void>
⋮----
export async function setNpcVisibility(
  campaignId: string,
  npcId: string,
  visibilityState: NpcVisibilityState
): Promise<void>
⋮----
export async function deleteNpc(campaignId: string, npcId: string): Promise<void>
⋮----
export function subscribeCampaignNpcs(
  campaignId: string,
  isStoryteller: boolean,
  onData: (npcs: NpcComposite[]) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
const scheduleEmit = () =>
⋮----
// Player: query only partial/revealed NPCs, then attach per-doc detail listeners ONLY for revealed NPCs
⋮----
// --- FACTIONS ---
⋮----
export async function createFaction(
  campaignId: string,
  input: Omit<CampaignFaction, "id" | "campaignId" | "createdAt" | "updatedAt">
): Promise<string>
⋮----
export async function updateFaction(
  campaignId: string,
  factionId: string,
  patch: Partial<
    Pick<
      CampaignFaction,
      "name" | "crestUrl" | "philosophy" | "leaderName" | "territories" | "isVisible"
    >
  >
): Promise<void>
⋮----
export async function deleteFaction(campaignId: string, factionId: string): Promise<void>
⋮----
export function subscribeCampaignFactions(
  campaignId: string,
  isStoryteller: boolean,
  onData: (factions: CampaignFaction[]) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
// --- LOCATIONS ---
⋮----
export async function createLocation(
  campaignId: string,
  input: Omit<CampaignLocation, "id" | "campaignId" | "createdAt" | "updatedAt">
): Promise<string>
⋮----
export async function updateLocation(
  campaignId: string,
  locationId: string,
  patch: Partial<
    Pick<
      CampaignLocation,
      | "name"
      | "district"
      | "imageUrl"
      | "factionId"
      | "controllerNpcId"
      | "rules"
      | "description"
      | "isVisible"
    >
  >
): Promise<void>
⋮----
export async function deleteLocation(campaignId: string, locationId: string): Promise<void>
⋮----
export function subscribeCampaignLocations(
  campaignId: string,
  isStoryteller: boolean,
  onData: (locations: CampaignLocation[]) => void,
  onError?: (err: Error) => void
): Unsubscribe
````

## File: src/lib/systems/types.ts
````typescript
export type CampaignSystem = "vtm_v5" | "vtm_v20" | "ordem_paranormal" | "generic";
⋮----
export type CampaignTheme =
  | "obsidian"
  | "crimson-gothic"
  | "terminal-ecdise"
  | "victorian-occult"
  | "dark-fantasy"
  | "cyber-noir";
⋮----
export type LegacyCampaignTheme =
  | "obsidian_neutral"
  | "gothic_crimson"
  | "ecdise_terminal";
⋮----
export interface SystemCatalogEntry {
  id: CampaignSystem;
  name: string;
  shortName: string;
  tagline: string;
  defaultTheme: CampaignTheme;
  accentLabel: string;
  invitePrefix: string;
  campaignNoun: string;
  factionLabel: string;
  affiliationLabel: string;
  incapacitatedLabel: string;
}
⋮----
export interface ThemeCatalogEntry {
  id: CampaignTheme;
  name: string;
  category: string;
  description: string;
  swatchBg: string;
  swatchSurface: string;
  swatchPrimary: string;
  swatchSecondary: string;
  fontLabel: string;
  defaultBackdrop: string;
}
````

## File: .gitignore
````
# Dependencies
/node_modules
/.pnp
.pnp.*
.yarn/*

# Next.js
/.next/
/.next-build/
/out/

# Build & TypeScript
*.tsbuildinfo
next-env.d.ts

# Env files
.env
.env*.local

# Firebase
.firebase/
firebase-debug.log
firestore-debug.log

# Local PDF sourcebooks (never commit)
/pdfs/
pdfs/

# OS & Logs
.DS_Store
*.log
.vercel
.env*

# Graphify generated output
graphify-out/
````

## File: eslint.config.mjs
````javascript

````

## File: next.config.ts
````typescript
import type { NextConfig } from "next";
````

## File: src/app/(auth)/login/page.tsx
````typescript
import { Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { FirebaseSetupBanner } from "@/components/ui/FirebaseSetupBanner";
import { formatFirebaseError, loginWithEmail } from "@/lib/firebase/auth";
⋮----
export default function LoginPage()
⋮----
const handleSubmit = async (e: FormEvent) =>
⋮----
{/* eslint-disable-next-line @next/next/no-img-element */}
````

## File: src/app/(auth)/register/page.tsx
````typescript
import { Lock, Mail, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { FirebaseSetupBanner } from "@/components/ui/FirebaseSetupBanner";
import { formatFirebaseError, registerWithEmail } from "@/lib/firebase/auth";
⋮----
const handleSubmit = async (e: FormEvent) =>
⋮----
{/* eslint-disable-next-line @next/next/no-img-element */}
⋮----
{error ? (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-200"
              >
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting || !isConfigured}
              className="btn-accent h-11 w-full rounded-xl text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Criando conta..." : "Criar conta"}
            </button>
          </form>

          <p className="mt-5 border-t border-[var(--border)] pt-4 text-center text-xs text-[var(--text-secondary)]">
            Já possui conta?
````

## File: src/app/c/[campaignId]/factions/page.tsx
````typescript
import { Suspense } from "react";
import { FactionsHub } from "@/components/wiki/FactionsHub";
import CampaignLoading from "../loading";
````

## File: src/app/c/[campaignId]/locations/page.tsx
````typescript
import { Suspense } from "react";
import { LocationsHub } from "@/components/wiki/LocationsHub";
import CampaignLoading from "../loading";
````

## File: src/app/c/[campaignId]/npcs/page.tsx
````typescript
import { Suspense } from "react";
import { NpcsHub } from "@/components/wiki/NpcsHub";
import CampaignLoading from "../loading";
````

## File: src/app/c/[campaignId]/layout.tsx
````typescript
import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useAuth } from "@/components/providers/AuthProvider";
import { CampaignContext } from "@/components/providers/CampaignProvider";
import {
  subscribeCampaign,
  subscribeCampaignMembership,
} from "@/lib/firebase/campaigns";
import { getSystemMeta } from "@/lib/systems/catalog";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import type { Campaign, CampaignMember } from "@/lib/v5/types";
⋮----
function CampaignTitleSync({ campaign }: { campaign: Campaign })
⋮----
export default function CampaignLayout({ children }: { children: ReactNode })
⋮----
// Remember the last opened campaign for the lobby's "continue" spotlight.
⋮----
/* storage unavailable */
⋮----
// Idle-prefetch main sidebar routes once campaign context is ready
⋮----
const prefetchAll = () =>
````

## File: src/app/campaigns/page.tsx
````typescript
import {
  ArrowRight,
  BookOpenCheck,
  Check,
  Crown,
  Dices,
  KeyRound,
  Library,
  LogOut,
  Plus,
  ScrollText,
  Search,
  Shield,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { CopyCode, CoverArt, RpgPanel, WorldHero } from "@/components/rpg";
import { FirebaseSetupBanner } from "@/components/ui/FirebaseSetupBanner";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { isValidEcdiseUrl } from "@/lib/bridge/ecdise";
import { formatFirebaseError, logoutUser } from "@/lib/firebase/auth";
import {
  createCampaign,
  joinCampaignByCode,
  subscribeUserCampaigns,
} from "@/lib/firebase/campaigns";
import {
  CAMPAIGN_SYSTEMS,
  CAMPAIGN_THEMES,
  getSystemMeta,
  getThemeMeta,
  normalizeCampaignTheme,
} from "@/lib/systems/catalog";
import { getCampaignCharacterCount } from "@/lib/firebase/characters";
import type { CampaignSystem, CampaignTheme } from "@/lib/systems/types";
import { cn } from "@/lib/utils";
import type { Campaign } from "@/lib/v5/types";
⋮----
function tsMs(value: unknown): number
⋮----
function CharCount({ campaignId }: { campaignId: string })
⋮----
/* storage unavailable */
⋮----
const handleSystemChange = (nextSystem: CampaignSystem) =>
⋮----
const handleSelectTheme = (nextTheme: CampaignTheme) =>
⋮----
const openCreate = (preset?: { system: CampaignSystem; theme: CampaignTheme }) =>
⋮----
const resetCreateForm = () =>
⋮----
const handleCreateCampaign = async (e: FormEvent) =>
⋮----
const handleJoinCampaign = async (e: FormEvent) =>
⋮----
const handleLogout = async () =>
⋮----
const rememberCampaign = (id: string) =>
⋮----
/* storage unavailable */
⋮----
const roleBadge = (isGm: boolean) =>
⋮----
className=
⋮----
{/* eslint-disable-next-line @next/next/no-img-element */}
⋮----
{/* eslint-disable-next-line @next/next/no-img-element */}
⋮----
<button
                type="button"
                onClick={() =>
⋮----
{/* Spotlight: continue session */}
⋮----
{/* eslint-disable-next-line @next/next/no-img-element */}
⋮----

⋮----
onClick=
⋮----
{isGm ? <CopyCode code={spotlight.inviteCode} label="Código de convite" className="ml-auto h-11" /> : null}
                    </div>
                  </div>
                </div>
              );
⋮----
{/* Campaign library */}
⋮----
{/* Quick start */}
⋮----
onChange=
⋮----
{/* Join modal (hero shortcut) */}
⋮----
{/* Create Campaign Modal */}
⋮----
{/* 6 Independent Visual Theme Presets */}
⋮----
{/* Wallpaper / Capa de Fundo (Cloudinary) */}
````

## File: src/components/character/CharacterSheet.tsx
````typescript
import {
  AlertTriangle,
  ArrowLeft,
  Backpack,
  BookMarked,
  Check,
  Dices,
  Droplet,
  Flame,
  Info,
  Loader2,
  Lock,
  Plus,
  Printer,
  RefreshCw,
  Shield,
  Sparkles,
  Swords,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { DotRating } from "@/components/ui/DotRating";
import { HumanityTracker } from "@/components/ui/HumanityTracker";
import { HungerTracker } from "@/components/ui/HungerTracker";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { ThreeStateTracker } from "@/components/ui/ThreeStateTracker";
import { useToast } from "@/components/ui/ToastProvider";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import {
  deleteCharacter,
  subscribeCharacter,
  updateCharacter,
} from "@/lib/firebase/characters";
import {
  getV5PowersByDiscipline,
  V5_ADVANTAGES_CATALOG,
} from "@/lib/compendium/vtm-v5";
import { cn } from "@/lib/utils";
import {
  ATTRIBUTE_CATEGORY_LABELS,
  ATTRIBUTES,
  BLOOD_POTENCY_TABLE,
  PREDATOR_TYPES,
  SKILLS,
  V5_CLANS,
  V5_DISCIPLINES,
} from "@/lib/v5/constants";
import {
  applyCharacterTrackerField,
  applyTrackerDelta,
  calcDerivedHealthMax,
  calcDerivedWillpowerMax,
  getBloodPotencyInfo,
} from "@/lib/v5/rules";
import type {
  AdvantageType,
  AttributeKey,
  CampaignMember,
  CharacterData,
  Discipline,
  DisciplinePower,
  SkillKey,
} from "@/lib/v5/types";
⋮----
type SheetTab = "attributes" | "disciplines" | "advantages" | "inventory" | "secrets";
⋮----
function makeId(): string
⋮----
// Realtime visual feedback animations
⋮----
const flush = async () =>
⋮----
const handleDeleteCharacter = async () =>
⋮----
// Use the latest optimistic values so rapid +/- clicks never overwrite each other.
⋮----
const handleTrackerQuickDelta = (
    target: "health" | "willpower",
    kind: "superficial" | "aggravated",
    delta: number
  ) =>
⋮----
const handleTrackerBoxClick = (
    target: "health" | "willpower",
    currentState: "empty" | "superficial" | "aggravated"
  ) =>
⋮----
{/* Top Action Bar */}
⋮----
{/* Main Sheet Container with Hunger 5 Pulsing Border + Realtime Flash */}
⋮----
queuePatch(
⋮----
{/* 2. Dynamic V5 Trackers Bar */}
⋮----
{/* XP Summary Strip */}
⋮----
const nextMax = calcDerivedHealthMax(character.attributes.stamina);
const nextAgg = Math.min(character.healthAggravated, nextMax);
const nextSup = Math.min(character.healthSuperficial, nextMax - nextAgg);
queuePatch(
                    {
                      healthMax: nextMax,
                      healthAggravated: nextAgg,
                      healthSuperficial: nextSup,
                    },
                    true
                  );
⋮----
queuePatch(
                    {
                      willpowerMax: nextMax,
                      willpowerAggravated: nextAgg,
                      willpowerSuperficial: nextSup,
                    },
                    true
                  );
⋮----
{calcDerivedWillpowerMax(
                  character.attributes.composure,
                  character.attributes.resolve
                )}
                )
              </button>
            </div>
          ) : null}
        </section>

        {/* 3. Sheet Navigation Tabs */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-[#2a2a2e] pb-2">
          <TabButton
            active={activeTab === "attributes"}
            onClick={() => setActiveTab("attributes")}
            icon={Swords}
            label="Atributos & Perícias"
          />
          <TabButton
            active={activeTab === "disciplines"}
            onClick={() => setActiveTab("disciplines")}
            icon={Flame}
            label={`Disciplinas (${character.disciplines.length})`}
          />
          <TabButton
            active={activeTab === "advantages"}
            onClick=
⋮----
{/* 3. Sheet Navigation Tabs */}
⋮----
{/* 4. Tab Content */}
⋮----
onSpecialtiesChange={(specialties) =>
⋮----
onTouchstonesChange={(touchstones) =>
⋮----
onNotesChange={(personalNotes) =>
⋮----
{/* Blood Potency Table Modal */}
⋮----
className=
⋮----
{/* Attributes 3 columns */}
⋮----
{/* Skills 3 columns */}
⋮----
onChange={(e) =>
⋮----
{/* Pilares e Convicções */}
````

## File: src/components/diary/DiaryHub.tsx
````typescript
import {
  ArrowDownUp,
  BookOpen,
  Building2,
  Calendar,
  CheckSquare,
  Clock,
  Eye,
  EyeOff,
  Lock,
  MapPin,
  Plus,
  Search,
  Square,
  Trash2,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { CampaignHero, OrnamentDivider, RpgPanel, useThemeId } from "@/components/rpg";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionText } from "@/components/wiki/MentionText";
import { MentionTextarea } from "@/components/wiki/MentionTextarea";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  createSessionEntry,
  deleteSessionEntry,
  subscribeCampaignSessions,
  updateSessionEntry,
} from "@/lib/firebase/diary";
import {
  createTimelineEvent,
  deleteTimelineEvent,
  subscribeTimelineEvents,
  updateTimelineEvent,
} from "@/lib/firebase/timeline";
import {
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
} from "@/lib/firebase/wiki";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
  SessionEntry,
  SessionQuest,
  TimelineEvent,
  TimelineEventType,
} from "@/lib/v5/types";
import { buildCampaignMentionTargets } from "@/lib/wiki/mentions";
⋮----
function makeId(): string
⋮----
type TimelineItem =
  | { kind: "session"; sortKey: number; era: string; data: SessionEntry }
  | { kind: "event"; sortKey: number; era: string; data: TimelineEvent };
⋮----
// Session Editor Modal
⋮----
// Event Editor Modal
⋮----
const openCreateSession = () =>
⋮----
const openEditSession = (entry: SessionEntry) =>
⋮----
const addDraftQuest = () =>
⋮----
const handleSaveSession = async (e: FormEvent) =>
⋮----
const openCreateEvent = () =>
⋮----
const openEditEvent = (ev: TimelineEvent) =>
⋮----
const handleSaveEvent = async (e: FormEvent) =>
⋮----
const handleToggleQuestOnCard = async (entry: SessionEntry, questId: string) =>
⋮----
const toggleIdIn = (id: string, list: string[], setList: (next: string[]) => void) =>
⋮----
{/* Filters & Facets */}
⋮----
onChange=
⋮----
onClick={() =>
⋮----
className=
⋮----
// Timeline In-Game Event Card
⋮----
{/* Session Editor Modal */}
⋮----
{/* In-Game Timeline Event Modal */}
````

## File: src/components/documents/DocumentsHub.tsx
````typescript
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  FileDown,
  FilePlus2,
  FileText,
  FolderArchive,
  Radio,
  Search,
  Tag,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { CampaignHero } from "@/components/rpg";
import { useToast } from "@/components/ui/ToastProvider";
import {
  exportDocumentToEcdiseCard,
  parseEcdiseImportPayload,
  type SanitizedEcdiseDocument,
} from "@/lib/bridge/ecdise";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  createCampaignDocument,
  deleteCampaignDocument,
  subscribeCampaignDocuments,
  updateCampaignDocument,
} from "@/lib/firebase/documents";
import { publishSpotlight } from "@/lib/firebase/live";
import { cn } from "@/lib/utils";
import type { DiscoveredDocument } from "@/lib/v5/types";
⋮----
export function DocumentsHub()
⋮----
// Create Document Modal
⋮----
// Import from Arquivo-Ecdise Modal
⋮----
// Detail / Lightbox Modal
⋮----
const handleCreateDoc = async (e: FormEvent) =>
⋮----
const handlePreviewImport = () =>
⋮----
const handleConfirmImport = async () =>
⋮----
const handleCopyForEcdise = async (doc: DiscoveredDocument) =>
⋮----
const handleToggleVisibility = async (doc: DiscoveredDocument) =>
⋮----
const handleDeleteDoc = async (doc: DiscoveredDocument) =>
⋮----
{/* Filters */}
⋮----
onChange={(e) =>
⋮----
className=
⋮----
{/* Documents Gallery */}
⋮----
{/* Create Document Modal with Fixed Footer */}
⋮----
{/* Import from Arquivo-Ecdise Modal with Fixed Footer */}
⋮----
{/* Detail Lightbox Modal */}
⋮----
open=
````

## File: src/components/ui/ImageUpload.tsx
````typescript
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import dynamic from "next/dynamic";
import { useRef, useState, type ChangeEvent } from "react";
import type { CropAspect } from "@/components/ui/ImageCropModal";
import { useToast } from "@/components/ui/ToastProvider";
⋮----
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from "@/lib/upload/cloudinary";
⋮----
interface ImageUploadProps {
  value: string | null;
  onChange: (nextUrl: string | null) => void;
  disabled?: boolean;
  label?: string;
  placeholder?: string;
  showPreview?: boolean;
  aspect?: CropAspect;
}
⋮----
const handleFileChange = (e: ChangeEvent<HTMLInputElement>) =>
⋮----
const uploadFile = async (file: File) =>
⋮----
onConfirm=
await uploadFile(croppedFile);
setPendingFile(null);
````

## File: src/components/wiki/FactionsHub.tsx
````typescript
import { Building2, Crown, Eye, EyeOff, Link2, MapPin, Pencil, Plus, Radio, Search, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { CampaignHero, CoverArt, FogSeal, RpgPanel } from "@/components/rpg";
import { DetailDrawer, InfoboxRow } from "@/components/ui/DetailDrawer";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionText } from "@/components/wiki/MentionText";
import { MentionTextarea } from "@/components/wiki/MentionTextarea";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { publishSpotlight } from "@/lib/firebase/live";
import {
  createFaction,
  deleteFaction,
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
  updateFaction,
} from "@/lib/firebase/wiki";
import { getSystemMeta, getSystemWikiLabels } from "@/lib/systems/catalog";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
} from "@/lib/v5/types";
import {
  buildCampaignMentionTargets,
  extractMentionedTargets,
} from "@/lib/wiki/mentions";
⋮----
const openCreate = () =>
⋮----
const openEdit = (f: CampaignFaction) =>
⋮----
const handleSave = async (e: FormEvent) =>
⋮----
const handleDelete = async (f: CampaignFaction) =>
⋮----
onChange=
````

## File: src/components/wiki/LocationsHub.tsx
````typescript
import { Building2, Eye, EyeOff, Link2, MapPin, Pencil, Plus, Radio, Search, Trash2, User, Users } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { CampaignHero, CoverArt, FogSeal, RpgPanel } from "@/components/rpg";
import { DetailDrawer, InfoboxRow } from "@/components/ui/DetailDrawer";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionText } from "@/components/wiki/MentionText";
import { MentionTextarea } from "@/components/wiki/MentionTextarea";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { publishSpotlight } from "@/lib/firebase/live";
import { subscribeMapPins } from "@/lib/firebase/map";
import {
  createLocation,
  deleteLocation,
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
  updateLocation,
} from "@/lib/firebase/wiki";
import { getSystemWikiLabels } from "@/lib/systems/catalog";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  CampaignMapPin,
  NpcComposite,
} from "@/lib/v5/types";
import {
  buildCampaignMentionTargets,
  extractMentionedTargets,
} from "@/lib/wiki/mentions";
⋮----
const openCreate = () =>
⋮----
const openEdit = (loc: CampaignLocation) =>
⋮----
const handleSave = async (e: FormEvent) =>
⋮----
const handleDelete = async (loc: CampaignLocation) =>
⋮----
onChange=
````

## File: src/components/wiki/NpcsHub.tsx
````typescript
import {
  Building2,
  Eye,
  EyeOff,
  HelpCircle,
  Link2,
  Lock,
  MapPin,
  Plus,
  Radio,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { CampaignHero, FogSeal, Portrait, RpgPanel, type FogState } from "@/components/rpg";
import { DetailDrawer, InfoboxRow } from "@/components/ui/DetailDrawer";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionText } from "@/components/wiki/MentionText";
import { MentionTextarea } from "@/components/wiki/MentionTextarea";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { publishSpotlight } from "@/lib/firebase/live";
import {
  createNpc,
  deleteNpc,
  setNpcVisibility,
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
  updateNpc,
} from "@/lib/firebase/wiki";
import { getSystemWikiLabels } from "@/lib/systems/catalog";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
  NpcLifeStatus,
  NpcRelationship,
  NpcVisibilityState,
} from "@/lib/v5/types";
import {
  buildCampaignMentionTargets,
  extractMentionedTargets,
} from "@/lib/wiki/mentions";
⋮----
// Create / Edit Modal
⋮----
const openCreateModal = () =>
⋮----
const openEditModal = (npc: NpcComposite) =>
⋮----
const handleSave = async (e: FormEvent) =>
⋮----
const handleDelete = async (npc: NpcComposite) =>
⋮----
{/* Filter bar */}
⋮----
onChange=
⋮----
{/* Dossier card grid */}
````

## File: src/lib/firebase/characters.ts
````typescript
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  increment,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import {
  applyGenericResourceDelta,
  createDefaultGenericData,
  normalizeGenericData,
} from "@/lib/systems/generic";
import {
  applyOrdemResourceDelta,
  createDefaultOrdemData,
  normalizeOrdemData,
  type OrdemResourceField,
} from "@/lib/systems/ordem";
import type { CampaignSystem } from "@/lib/systems/types";
import {
  applyV20ResourceDelta,
  createDefaultV20Data,
  cycleV20HealthBox,
  normalizeV20Data,
  type V20ResourceField,
} from "@/lib/systems/v20";
import { applyCharacterTrackerField, createDefaultCharacterPayload } from "@/lib/v5/rules";
import type {
  CharacterData,
  SecretEntityType,
  StorytellerSecret,
  TrackerField,
} from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";
⋮----
export async function getCampaignCharacterCount(campaignId: string): Promise<number | null>
⋮----
export async function createCharacter(params: {
  campaignId: string;
  userId: string;
  name: string;
  playerName: string;
  clan?: string;
  concept?: string;
  generation?: number;
  system?: CampaignSystem;
  initialSystemData?: Record<string, unknown>;
  initialCharacter?: Partial<
    Omit<CharacterData, "id" | "campaignId" | "userId" | "createdAt" | "updatedAt">
  >;
}): Promise<string>
⋮----
function clampInt(value: number, min: number, max: number): number
⋮----
export async function updateCharacter(
  campaignId: string,
  characterId: string,
  partial: Partial<Omit<CharacterData, "id" | "campaignId" | "createdAt">>
): Promise<void>
⋮----
export async function deleteCharacter(
  campaignId: string,
  characterId: string
): Promise<void>
⋮----
export function subscribeCampaignCharacters(
  campaignId: string,
  onData: (characters: CharacterData[]) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
export function subscribeCharacter(
  campaignId: string,
  characterId: string,
  onData: (character: CharacterData | null) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
export async function adjustCharacterTracker(
  campaignId: string,
  characterId: string,
  field: TrackerField,
  delta: number
): Promise<void>
⋮----
export async function grantBulkXp(
  campaignId: string,
  characterIds: string[],
  amount: number
): Promise<number>
⋮----
export async function adjustOrdemResource(
  campaignId: string,
  characterId: string,
  field: OrdemResourceField,
  delta: number
): Promise<void>
⋮----
export async function adjustV20Resource(
  campaignId: string,
  characterId: string,
  field: V20ResourceField,
  delta: number
): Promise<void>
⋮----
export async function cycleV20Health(
  campaignId: string,
  characterId: string,
  boxIndex: number
): Promise<void>
⋮----
export async function adjustGenericResource(
  campaignId: string,
  characterId: string,
  resourceId: string,
  delta: number
): Promise<void>
⋮----
export function getSecretDocKey(entityType: SecretEntityType, entityId: string): string
⋮----
export function subscribeStorytellerSecret(
  campaignId: string,
  entityType: SecretEntityType,
  entityId: string,
  onData: (secret: StorytellerSecret | null) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
export async function saveStorytellerSecret(params: {
  campaignId: string;
  entityType: SecretEntityType;
  entityId: string;
  content: string;
  updatedBy: string;
}): Promise<void>
````

## File: src/lib/firebase/diary.ts
````typescript
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import type { SessionEntry } from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";
⋮----
export async function createSessionEntry(
  campaignId: string,
  input: Omit<SessionEntry, "id" | "campaignId" | "createdAt" | "updatedAt">
): Promise<string>
⋮----
export async function updateSessionEntry(
  campaignId: string,
  sessionId: string,
  patch: Partial<
    Pick<
      SessionEntry,
      | "sessionNumber"
      | "era"
      | "title"
      | "realDate"
      | "inGameDate"
      | "summary"
      | "activeQuests"
      | "linkedNpcIds"
      | "linkedLocationIds"
      | "isPublished"
    >
  >
): Promise<void>
⋮----
export async function deleteSessionEntry(
  campaignId: string,
  sessionId: string
): Promise<void>
⋮----
export function subscribeCampaignSessions(
  campaignId: string,
  isStoryteller: boolean,
  onData: (sessions: SessionEntry[]) => void,
  onError?: (err: Error) => void
): Unsubscribe
````

## File: src/app/layout.tsx
````typescript
import type { Metadata, Viewport } from "next";
import {
  Cinzel,
  Cormorant_Garamond,
  Fraunces,
  Inter,
  JetBrains_Mono,
  Newsreader,
  Space_Grotesk,
} from "next/font/google";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { ToastProvider } from "@/components/ui/ToastProvider";
⋮----
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>)
````

## File: src/components/character/CharacterList.tsx
````typescript
import { ArrowRight, Brain, Droplet, Heart, Plus, Shield, Sparkles, User, Users, Zap } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { Modal } from "@/components/ui/Modal";
import { CampaignHero } from "@/components/rpg";
import { useToast } from "@/components/ui/ToastProvider";
⋮----
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  createCharacter,
  subscribeCampaignCharacters,
} from "@/lib/firebase/characters";
import { getSystemMeta } from "@/lib/systems/catalog";
import { normalizeGenericData } from "@/lib/systems/generic";
import { normalizeOrdemData } from "@/lib/systems/ordem";
import { normalizeV20Data } from "@/lib/systems/v20";
import { cn } from "@/lib/utils";
import type { CharacterData } from "@/lib/v5/types";
⋮----
const handleCreate = async (e: FormEvent) =>
⋮----
className=
⋮----
onCreated=
````

## File: src/components/layout/AppShell.tsx
````typescript
import {
  BookOpen,
  Building2,
  ChevronDown,
  Dices,
  FileSearch,
  FileText,
  FolderArchive,
  LogOut,
  Map as MapIcon,
  MapPin,
  Menu,
  Network,
  Palette,
  Search,
  Shield,
  Users,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { DiceDrawer } from "@/components/dice/DiceDrawer";
import { SpotlightOverlay } from "@/components/live/SpotlightOverlay";
import type { AppearancePreview } from "@/components/layout/CampaignAppearanceModal";
import { CampaignBackdrop } from "@/components/layout/CampaignBackdrop";
import { CampaignSwitcher } from "@/components/layout/CampaignSwitcher";
import { OrnamentDivider } from "@/components/rpg";
⋮----
import { useAuth } from "@/components/providers/AuthProvider";
import { logoutUser } from "@/lib/firebase/auth";
import { getSystemMeta, normalizeCampaignTheme } from "@/lib/systems/catalog";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import { cn } from "@/lib/utils";
import type { Campaign, CampaignMember } from "@/lib/v5/types";
⋮----
interface AppShellProps {
  campaign: Campaign;
  member: CampaignMember;
  children: ReactNode;
}
⋮----
type GroupKey = "mesa" | "mundo" | "investigacao";
⋮----
interface NavLinkItem {
  type: "link";
  href: string;
  label: string;
  icon: typeof Shield;
  badge?: string;
}
⋮----
interface NavActionItem {
  type: "action";
  id: string;
  label: string;
  icon: typeof Dices;
  onClick: () => void;
  active?: boolean;
}
⋮----
type NavEntry = NavLinkItem | NavActionItem;
⋮----
interface NavGroup {
  key: GroupKey;
  title: string;
  items: NavEntry[];
}
⋮----
// Restore sidebar collapsible groups preference
⋮----
// ignore storage errors
⋮----
const toggleGroup = (key: GroupKey) =>
⋮----
// ignore
⋮----
// Global Ctrl+K / Cmd+K quick search & 'R' dice shortcut
⋮----
const onKeyDown = (e: KeyboardEvent) =>
⋮----
// Close mobile drawer and clear pending route indicator on route change
⋮----
const handleLogout = async () =>
⋮----
{/* Top: Campaign Switcher */}
⋮----
{/* Quick Search Trigger (Ctrl+K) */}
⋮----
{/* Collapsible Navigation Groups */}
⋮----
className=
⋮----
{/* Footer: Campaign Appearance (GM) + User Profile */}
⋮----
if (isMobileDrawer) setMobileMenuOpen(false);
setAppearanceOpen(true);
⋮----
{/* Desktop Sidebar */}
⋮----
{/* Mobile Top Header */}
⋮----
{/* Mobile Slide-Over Navigation Drawer */}
⋮----
{/* Main Content */}
⋮----
{/* Global Multi-System Realtime Dice Roller & Feed */}
⋮----
{/* Mobile Bottom Navigation (5 items, >=44px touch targets) */}
⋮----
{/* Quick Search Palette (Ctrl+K) — lazy mounted on open */}
⋮----
{/* Storyteller Appearance & Settings Modal — lazy mounted on open */}
⋮----
{/* Realtime Handout Spotlight */}
````

## File: src/components/storyteller/SessionDashboard.tsx
````typescript
import {
  AlertOctagon,
  BookOpen,
  Brain,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Crown,
  Droplet,
  ExternalLink,
  Flame,
  Heart,
  KeyRound,
  Lock,
  Minus,
  Plus,
  Shield,
  Sparkles,
  UserPlus,
  Users,
  Zap,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { InitiativeTracker } from "@/components/live/InitiativeTracker";
import { useAuth } from "@/components/providers/AuthProvider";
import { Modal } from "@/components/ui/Modal";
import { CampaignHero } from "@/components/rpg";
import { useToast } from "@/components/ui/ToastProvider";
⋮----
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import {
  createCharacter,
  grantBulkXp,
  subscribeCampaignCharacters,
  updateCharacter,
} from "@/lib/firebase/characters";
import {
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
} from "@/lib/firebase/wiki";
import { getSystemMeta } from "@/lib/systems/catalog";
import {
  applyGenericResourceDelta,
  normalizeGenericData,
} from "@/lib/systems/generic";
import {
  applyOrdemResourceDelta,
  normalizeOrdemData,
  type OrdemResourceField,
} from "@/lib/systems/ordem";
import { cn } from "@/lib/utils";
import { applyCharacterTrackerField, isTrackerImpaired } from "@/lib/v5/rules";
import type {
  CampaignLocation,
  CampaignMember,
  CharacterData,
  NpcComposite,
  TrackerField,
} from "@/lib/v5/types";
⋮----
// Bulk XP Modal
⋮----
// Quick Create Character Modal
⋮----
// Quick Secret Modal
⋮----
// Optimistic +/- controls: render immediately, persist in the background.
⋮----
const handleCopyInvite = async () =>
⋮----
const getMode = (charId: string) =>
⋮----
const setCharMode = (
    charId: string,
    tracker: "health" | "willpower",
    kind: "superficial" | "aggravated"
  ) =>
⋮----
const flushCharacterPatch = async (charId: string) =>
⋮----
// Keep the optimistic value until the local Firestore snapshot catches up.
⋮----
const stageCharacterPatch = (charId: string, patch: Partial<CharacterData>) =>
⋮----
const getOptimisticCharacter = (charId: string) =>
⋮----
const handleAdjustV5 = (charId: string, field: TrackerField, delta: number) =>
⋮----
const handleAdjustOrdem = (
    charId: string,
    field: OrdemResourceField,
    delta: number
  ) =>
⋮----
const handleAdjustGeneric = (charId: string, resourceId: string, delta: number) =>
⋮----
const handleCreateQuickChar = async (e: FormEvent) =>
⋮----
const openBulkXpModal = () =>
⋮----
const handleGrantBulkXp = async () =>
⋮----
{/* Cards Grid or Polished Welcome Empty State */}
⋮----
{/* 1-Click Copyable Invite Code Block */}
⋮----
{/* Quick Create Character Modal (or Vampire Wizard) */}
⋮----
onCreated=
⋮----
{/* Bulk XP Modal */}
⋮----
<button
                  type="button"
                  onClick={() =>
⋮----
{/* Quick Secret Modal */}
⋮----
open=
````

## File: src/lib/firebase/campaigns.ts
````typescript
import type { User } from "firebase/auth";
import {
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import { buildChronicleMarkdown, type CampaignExportPayload } from "@/lib/export/chronicle";
import { getSystemMeta, normalizeCampaignTheme } from "@/lib/systems/catalog";
import type { CampaignSystem, CampaignTheme } from "@/lib/systems/types";
import { generateInviteCode } from "@/lib/v5/rules";
import type {
  Campaign,
  CampaignFaction,
  CampaignLocation,
  CampaignMapPin,
  CampaignMapZone,
  CampaignMember,
  CampaignRole,
  CharacterData,
  DiscoveredDocument,
  NpcPublic,
  SessionEntry,
  TimelineEvent,
} from "@/lib/v5/types";
import { getFirebaseDb, requireFirebaseDb } from "./config";
import { subscribeCached } from "./liveStore";
⋮----
function clampInt(value: number, min: number, max: number): number
⋮----
function getDisplayNameFromUser(user: User): string
⋮----
export interface CreateCampaignOptions {
  name: string;
  description?: string;
  system?: CampaignSystem;
  theme?: CampaignTheme;
  wallpaperUrl?: string | null;
  wallpaperOpacity?: number;
  wallpaperBlur?: number;
  ecdiseCaseUrl?: string | null;
}
⋮----
export async function createCampaign(
  user: User,
  nameOrOptions: string | CreateCampaignOptions,
  legacyDescription = ""
): Promise<{ id: string; inviteCode: string }>
⋮----
// Pick an unused invite code using system-appropriate prefix
⋮----
export async function joinCampaignByCode(
  user: User,
  rawCode: string
): Promise<{ id: string; name: string }>
⋮----
// Check if user is already a member before writing
⋮----
// Non-members cannot read campaigns/{id}, so permission-denied is expected before joining.
⋮----
export function subscribeUserCampaigns(
  uid: string,
  onData: (campaigns: Campaign[]) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
export function subscribeCampaign(
  campaignId: string,
  onData: (campaign: Campaign | null) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
export function subscribeCampaignMembership(
  campaignId: string,
  uid: string,
  onData: (member: CampaignMember | null) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
export function subscribeCampaignMembers(
  campaignId: string,
  onData: (members: CampaignMember[]) => void,
  onError?: (err: Error) => void
): Unsubscribe
⋮----
export async function updateCampaignSettings(
  campaignId: string,
  patch: Partial<
    Pick<
      Campaign,
      | "name"
      | "description"
      | "system"
      | "theme"
      | "wallpaperUrl"
      | "wallpaperOpacity"
      | "wallpaperBlur"
      | "ecdiseCaseUrl"
    >
  >
): Promise<void>
⋮----
export async function regenerateCampaignInviteCode(campaign: Campaign): Promise<string>
⋮----
export async function updateCampaignMemberRole(
  campaignId: string,
  memberUid: string,
  role: CampaignRole
): Promise<void>
⋮----
export async function removeCampaignMember(
  campaignId: string,
  memberUid: string
): Promise<void>
⋮----
export async function exportCampaignSnapshot(
  campaign: Campaign
): Promise<{ json: CampaignExportPayload; markdown: string }>
````

## File: src/lib/systems/catalog.ts
````typescript
import type {
  CampaignSystem,
  CampaignTheme,
  SystemCatalogEntry,
  ThemeCatalogEntry,
} from "./types";
⋮----
export function normalizeCampaignTheme(raw?: string | null): CampaignTheme
⋮----
export function getSystemMeta(system?: CampaignSystem): SystemCatalogEntry
⋮----
export function getThemeMeta(theme?: string | null): ThemeCatalogEntry
⋮----
export interface SystemWikiLabels {
  affiliationLabel: string;
  groupLabel: string;
  locationLabel: string;
  rolePlaceholder: string;
  locationRulesLabel: string;
  incapacitatedLabel: string;
}
⋮----
export function getSystemWikiLabels(system?: CampaignSystem): SystemWikiLabels
````

## File: package.json
````json
{
  "name": "chronicle-hub",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev --turbopack",
    "dev:webpack": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  },
  "dependencies": {
    "@xyflow/react": "^13.0.3",
    "clsx": "^2.1.1",
    "firebase": "^11.4.0",
    "leaflet": "^1.9.4",
    "lucide-react": "^0.479.0",
    "next": "^15.2.3",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "tailwind-merge": "^3.0.2",
    "zod": "^3.24.2"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4.0.15",
    "@types/leaflet": "^1.9.23",
    "@types/node": "^22.13.10",
    "@types/react": "^19.0.10",
    "@types/react-dom": "^19.0.4",
    "eslint": "^9.22.0",
    "eslint-config-next": "^15.2.3",
    "tailwindcss": "^4.0.15",
    "typescript": "^5.8.2",
    "vitest": "^3.0.9"
  }
}
````

## File: src/app/globals.css
````css
@import "tailwindcss";
⋮----
:root {
⋮----
/* Core Theme Tokens — Estúdio do Cronista (Obsidian, Universal Default) */
⋮----
/* Compatibility aliases for internal modules */
⋮----
[data-theme="obsidian"],
⋮----
[data-theme="crimson-gothic"],
⋮----
[data-theme="terminal-ecdise"],
⋮----
[data-theme="victorian-occult"] {
⋮----
[data-theme="dark-fantasy"] {
⋮----
[data-theme="cyber-noir"] {
⋮----
/* Reading voice for encyclopedia articles */
:root,
[data-theme="terminal-ecdise"],
[data-theme="crimson-gothic"],
[data-theme="victorian-occult"] {
⋮----
@layer base {
⋮----
html,
⋮----
* {
⋮----
button:not(:disabled),
⋮----
:focus-visible {
⋮----
::selection {
⋮----
.font-display {
⋮----
.font-mono-num {
⋮----
.btn-accent {
⋮----
.btn-accent:hover:not(:disabled) {
⋮----
.btn-accent:active:not(:disabled) {
⋮----
.btn-ghost-glass {
⋮----
.btn-ghost-glass:hover:not(:disabled) {
⋮----
.surface-glass {
⋮----
.surface-glass-interactive {
⋮----
.surface-glass-interactive:hover {
⋮----
.cv-card {
⋮----
.input-dark {
⋮----
.input-dark::placeholder {
⋮----
.input-dark:focus {
⋮----
.app-canvas,
⋮----
@keyframes hungerPulse {
⋮----
@keyframes damageFlash {
⋮----
@keyframes xpGlow {
⋮----
.animate-hunger-pulse {
⋮----
.animate-damage-flash {
⋮----
.animate-xp-glow {
⋮----
@media (prefers-reduced-motion: reduce) {
⋮----
.animate-hunger-pulse,
⋮----
* {
⋮----
/* ==========================================================================
   RPG SKIN — atmosphere, panels, ornaments, seals (driven by data-theme)
   ========================================================================== */
⋮----
/* Atmosphere: fine organic grain + cinematic vignette */
.atmo-grain {
⋮----
.atmo-vignette {
⋮----
/* Panel — the shared frame. Each theme redraws the same element. */
.rpg-panel {
⋮----
.rpg-panel[data-interactive="true"]:hover {
⋮----
.rpg-corner {
⋮----
.rpg-corner[data-pos="tl"] { top: 4px; left: 6px; }
.rpg-corner[data-pos="tr"] { top: 4px; right: 6px; }
.rpg-corner[data-pos="bl"] { bottom: 4px; left: 6px; }
.rpg-corner[data-pos="br"] { bottom: 4px; right: 6px; }
⋮----
/* Lobby / Obsidian: bronze hairline on the crown of each panel */
[data-theme="obsidian"] .rpg-panel::before,
⋮----
/* Ordem Paranormal — confidential dossier */
[data-theme="terminal-ecdise"] .rpg-panel {
[data-theme="terminal-ecdise"] .rpg-corner {
[data-theme="terminal-ecdise"] .rpg-corner[data-pos="tl"]::before { content: "⌜"; }
[data-theme="terminal-ecdise"] .rpg-corner[data-pos="tr"]::before { content: "⌝"; }
[data-theme="terminal-ecdise"] .rpg-corner[data-pos="bl"]::before { content: "⌞"; }
[data-theme="terminal-ecdise"] .rpg-corner[data-pos="br"]::before { content: "⌟"; }
⋮----
/* Vampiro — gothic codex, thin double border in aged gold */
[data-theme="crimson-gothic"] .rpg-panel {
[data-theme="crimson-gothic"] .rpg-panel[data-interactive="true"]:hover {
⋮----
/* Oculto Vitoriano — astrolabe lines: inner hairline frame + diamond nodes */
[data-theme="victorian-occult"] .rpg-panel {
[data-theme="victorian-occult"] .rpg-panel::after {
[data-theme="victorian-occult"] .rpg-corner {
[data-theme="victorian-occult"] .rpg-corner[data-pos="tl"] { top: 2px; left: 2px; }
[data-theme="victorian-occult"] .rpg-corner[data-pos="tr"] { top: 2px; right: 2px; left: auto; }
[data-theme="victorian-occult"] .rpg-corner[data-pos="bl"] { bottom: 2px; left: 2px; top: auto; }
[data-theme="victorian-occult"] .rpg-corner[data-pos="br"] { bottom: 2px; right: 2px; top: auto; left: auto; }
⋮----
/* Dossier tab (Ordem) — folder header */
.dossier-tab {
[data-theme="terminal-ecdise"] .dossier-tab {
⋮----
/* Ornamental divider: lines + a center mark that changes with the theme */
.rpg-divider {
.rpg-divider::before,
.rpg-divider::after {
.rpg-divider > span::before { content: "◆"; }
[data-theme="terminal-ecdise"] .rpg-divider > span::before {
[data-theme="victorian-occult"] .rpg-divider > span::before { content: "◇"; font-size: 12px; }
[data-theme="dark-fantasy"] .rpg-divider > span::before { content: "❖"; }
⋮----
/* Fog-of-war seals */
.fog-seal {
.fog-seal[data-state="hidden"] { color: #a1a1aa; background: rgba(0, 0, 0, 0.45); }
.fog-seal[data-state="partial"] { color: #f0c36a; background: rgba(120, 80, 10, 0.35); }
.fog-seal[data-state="revealed"] { color: #6ee7a8; background: rgba(6, 78, 59, 0.4); }
⋮----
/* Ordem: rubber stamp */
[data-theme="terminal-ecdise"] .fog-seal {
[data-theme="terminal-ecdise"] .fog-seal[data-state="hidden"] { color: #f87171; }
[data-theme="terminal-ecdise"] .fog-seal[data-state="partial"] { color: #fbbf24; }
[data-theme="terminal-ecdise"] .fog-seal[data-state="revealed"] { color: #5eead4; }
⋮----
/* Vampiro: wax seal */
[data-theme="crimson-gothic"] .fog-seal {
[data-theme="crimson-gothic"] .fog-seal[data-state="hidden"] {
[data-theme="crimson-gothic"] .fog-seal[data-state="partial"] {
[data-theme="crimson-gothic"] .fog-seal .fog-seal-label { display: none; }
⋮----
/* Oculto Vitoriano: gold roundel */
[data-theme="victorian-occult"] .fog-seal {
[data-theme="victorian-occult"] .fog-seal[data-state="hidden"] { color: #94a3b8; }
⋮----
/* Portrait frame */
.rpg-portrait {
[data-theme="terminal-ecdise"] .rpg-portrait { border-radius: 2px; border-color: rgba(103, 232, 249, 0.35); }
[data-theme="crimson-gothic"] .rpg-portrait {
[data-theme="victorian-occult"] .rpg-portrait {
⋮----
/* Cover art */
.rpg-cover {
.rpg-cover > img {
.rpg-cover-shade {
⋮----
/* World hero: banner fading into the page */
.world-hero {
.world-hero-art {
.world-hero-art > img {
.world-hero::after {
[data-theme="terminal-ecdise"] .world-hero { border-radius: 4px; }
[data-theme="crimson-gothic"] .world-hero,
⋮----
/* Article (encyclopedia) reading voice */
.rpg-prose {
.rpg-prose a { color: var(--accent-muted); text-underline-offset: 3px; }
.rpg-prose h3,
⋮----
/* Infobox */
.infobox {
.infobox dt { color: var(--text-muted); font-size: 11px; }
.infobox dd { color: var(--text-primary); font-size: 13px; font-weight: 500; }
[data-theme="terminal-ecdise"] .infobox { border-radius: 2px; }
[data-theme="terminal-ecdise"] .infobox dt { font-family: var(--font-jetbrains), ui-monospace, monospace; text-transform: uppercase; letter-spacing: 0.06em; font-size: 10px; }
⋮----
/* Sealed Storyteller area */
.secret-seal {
⋮----
@media (prefers-reduced-motion: reduce) {
⋮----
.rpg-panel { transition: none; }
⋮----
@media print {
⋮----
.no-print {
⋮----
html,
⋮----
.app-canvas,
⋮----
* {
⋮----
/* ==========================================================================
   Leaflet Territory Map — dark nocturnal theme & custom controls
   ========================================================================== */
⋮----
.chronicle-map-dark .leaflet-tile-pane {
⋮----
.leaflet-container {
⋮----
.leaflet-control-zoom a {
⋮----
.leaflet-control-zoom a:hover {
⋮----
.leaflet-control-attribution {
⋮----
.leaflet-control-attribution a {
````

## File: src/lib/v5/types.ts
````typescript
import { z } from "zod";
import type { CampaignSystem, CampaignTheme } from "@/lib/systems/types";
⋮----
export type AttributeKey = z.infer<typeof AttributeKeySchema>;
⋮----
export type SkillKey = z.infer<typeof SkillKeySchema>;
⋮----
export type AttributesMap = Record<AttributeKey, number>;
export type SkillsMap = Record<SkillKey, number>;
⋮----
export type Specialty = z.infer<typeof SpecialtySchema>;
⋮----
export type DisciplinePower = z.infer<typeof DisciplinePowerSchema>;
⋮----
export type Discipline = z.infer<typeof DisciplineSchema>;
⋮----
export type AdvantageType = z.infer<typeof AdvantageTypeSchema>;
⋮----
export type Advantage = z.infer<typeof AdvantageSchema>;
⋮----
export type InventoryItem = z.infer<typeof InventoryItemSchema>;
⋮----
export type Touchstone = z.infer<typeof TouchstoneSchema>;
⋮----
export type TrackerField =
  | "hunger"
  | "health_superficial"
  | "health_aggravated"
  | "willpower_superficial"
  | "willpower_aggravated"
  | "humanity"
  | "stains"
  | "xp";
⋮----
export interface CharacterData {
  id: string;
  campaignId: string;
  userId: string;
  system?: CampaignSystem;
  systemData?: Record<string, unknown>;
  name: string;
  playerName: string;
  avatarUrl: string | null;
  concept: string;
  clan: string;
  generation: number;
  sire: string;
  predatorType: string;
  ambition: string;
  desire: string;
  bloodPotency: number;
  healthMax: number;
  healthSuperficial: number;
  healthAggravated: number;
  willpowerMax: number;
  willpowerSuperficial: number;
  willpowerAggravated: number;
  hunger: number;
  humanity: number;
  stains: number;
  xpCurrent: number;
  xpTotal: number;
  attributes: AttributesMap;
  skills: SkillsMap;
  specialties: Specialty[];
  disciplines: Discipline[];
  advantages: Advantage[];
  inventory: InventoryItem[];
  touchstones: Touchstone[];
  personalNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
⋮----
export type CampaignRole = "storyteller" | "player";
⋮----
export interface Campaign {
  id: string;
  name: string;
  description: string;
  inviteCode: string;
  storytellerId: string;
  memberIds: string[];
  chronicleTenets: string[];
  system?: CampaignSystem;
  theme?: CampaignTheme;
  wallpaperUrl?: string | null;
  wallpaperOpacity?: number;
  wallpaperBlur?: number;
  ecdiseCaseUrl?: string | null;
  createdAt?: unknown;
  updatedAt?: unknown;
}
⋮----
export interface DiscoveredDocument {
  id: string;
  campaignId: string;
  title: string;
  description: string;
  imageUrl: string | null;
  tags: string[];
  source: "hub" | "ecdise";
  sourceCardId: string | null;
  submittedBy: string;
  submittedByName: string;
  isVisible: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}
⋮----
export interface CampaignMember {
  uid: string;
  displayName: string;
  email: string;
  role: CampaignRole;
  inviteCodeUsed?: string;
  joinedAt?: unknown;
}
⋮----
export type SecretEntityType =
  | "campaign"
  | "character"
  | "npc"
  | "location"
  | "faction"
  | "session"
  | "timeline";
⋮----
export interface StorytellerSecret {
  id: string;
  entityType: SecretEntityType;
  entityId: string;
  content: string;
  updatedBy: string;
  updatedAt?: unknown;
}
⋮----
export type NpcVisibilityState = "hidden" | "partial" | "revealed";
export type NpcLifeStatus = "alive" | "dead" | "missing" | "torpor";
export type NpcRelationship = "ally" | "neutral" | "hostile" | "unknown";
⋮----
export interface NpcPublic {
  id: string;
  campaignId: string;
  name: string;
  avatarUrl: string | null;
  visibilityState: NpcVisibilityState;
  status: NpcLifeStatus;
  relationship: NpcRelationship;
  createdAt?: unknown;
  updatedAt?: unknown;
}
⋮----
export interface NpcDetail {
  campaignId: string;
  npcId: string;
  roleTitle: string;
  affiliation: string;
  factionId: string | null;
  locationId: string | null;
  publicBio: string;
  updatedAt?: unknown;
}
⋮----
export interface NpcComposite extends NpcPublic {
  details: NpcDetail | null;
}
⋮----
export interface CampaignFaction {
  id: string;
  campaignId: string;
  name: string;
  crestUrl: string | null;
  philosophy: string;
  leaderName: string;
  territories: string;
  isVisible: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}
⋮----
export interface CampaignLocation {
  id: string;
  campaignId: string;
  name: string;
  district: string;
  imageUrl: string | null;
  factionId: string | null;
  controllerNpcId: string | null;
  rules: string;
  description: string;
  isVisible: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}
⋮----
export interface SessionQuest {
  id: string;
  text: string;
  completed: boolean;
}
⋮----
export interface SessionEntry {
  id: string;
  campaignId: string;
  sessionNumber: number;
  era?: string;
  title: string;
  realDate: string;
  inGameDate: string;
  summary: string;
  activeQuests: SessionQuest[];
  linkedNpcIds?: string[];
  linkedLocationIds?: string[];
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}
⋮----
export type RelationNodeEntityType = "character" | "npc" | "faction";
export type RelationEdgeType =
  | "family"
  | "ally"
  | "rival"
  | "member"
  | "investigating"
  | "debt"
  | "custom";
⋮----
export interface RelationNodeRecord {
  id: string;
  campaignId: string;
  entityType: RelationNodeEntityType;
  entityId: string;
  x: number;
  y: number;
  isVisible: boolean;
  updatedAt?: unknown;
}
⋮----
export interface RelationEdgeRecord {
  id: string;
  campaignId: string;
  sourceNodeId: string;
  targetNodeId: string;
  relationType: RelationEdgeType;
  label: string;
  notes: string;
  isVisible: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}
⋮----
export type TimelineEventType =
  | "milestone"
  | "mystery"
  | "combat"
  | "political"
  | "lore";
⋮----
export interface TimelineEvent {
  id: string;
  campaignId: string;
  era: string;
  orderIndex: number;
  inGameDate: string;
  title: string;
  eventType: TimelineEventType;
  summary: string;
  linkedNpcIds: string[];
  linkedLocationIds: string[];
  linkedFactionIds: string[];
  isVisible: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}
⋮----
export interface DiceLogEntry {
  id: string;
  campaignId: string;
  rollerUid: string;
  rollerName: string;
  system: CampaignSystem;
  rollType: string;
  label: string;
  summary: string;
  details: Record<string, unknown>;
  outcome: string;
  isSecret?: boolean;
  createdAt?: unknown;
}
⋮----
export type SpotlightKind = "npc" | "location" | "faction" | "document" | "custom";
⋮----
export interface CampaignSpotlight {
  kind: SpotlightKind;
  title: string;
  subtitle: string;
  imageUrl: string | null;
  body: string;
  active: boolean;
  triggeredBy: string;
  updatedAt?: unknown;
}
⋮----
export interface InitiativeEntry {
  id: string;
  name: string;
  initiative: number;
  kind: "pc" | "npc" | "other";
  conditions: string[];
  notes: string;
}
⋮----
export interface CampaignInitiativeState {
  active: boolean;
  sceneName: string;
  round: number;
  turnIndex: number;
  entries: InitiativeEntry[];
  updatedAt?: unknown;
}
⋮----
/**
 * Canonical categories are the first nine values. The remaining values are
 * legacy ids kept so existing Firestore pins keep rendering; they are
 * normalized to their canonical equivalent on read.
 */
export type MapPinCategory =
  | "water"
  | "animals"
  | "resources"
  | "shelter"
  | "danger"
  | "city"
  | "faction"
  | "location"
  | "note"
  | "region"
  | "hunt"
  | "haven"
  | "custom"
  | "elysium"
  | "clue";
⋮----
export type MapLabelsVisibility = "off" | "gm_only" | "all";
export type MapPinVisibilityMode = "hidden" | "fog_dependent" | "always_visible";
export type MapLayerId =
  | "general"
  | "political"
  | "underground"
  | "paranormal"
  | "player_notes";
export type MapRouteStyle = "solid" | "dashed";
⋮----
export interface CampaignMapBounds {
  south: number;
  west: number;
  north: number;
  east: number;
}
⋮----
export interface CampaignMapPoint {
  lat: number;
  lng: number;
}
⋮----
export interface CampaignMapConfig {
  mode: "geo" | "image";
  imageUrl: string | null;
  imageWidth: number;
  imageHeight: number;
  centerLat: number;
  centerLng: number;
  zoom: number;
  tileStyle: "dark" | "satellite" | "topo" | "voyager" | "osm";
  labelsVisibility?: MapLabelsVisibility;
  showRoads?: boolean;
  bounds?: CampaignMapBounds | null;
  updatedAt?: unknown;
}
⋮----
export interface CampaignMapFogStroke {
  id: string;
  lat: number;
  lng: number;
  radius: number;
  mode: "reveal" | "hide";
}
⋮----
export interface CampaignMapPartyToken {
  enabled: boolean;
  lat: number;
  lng: number;
  radius: number;
}
⋮----
export interface CampaignMapFog {
  enabled: boolean;
  partyToken: CampaignMapPartyToken | null;
  strokes: CampaignMapFogStroke[];
  updatedAt?: unknown;
}
⋮----
export interface CampaignMapPin {
  id: string;
  campaignId: string;
  mapId?: string;
  layer?: MapLayerId;
  subMapId?: string | null;
  label: string;
  subtitle: string;
  description: string;
  lat: number;
  lng: number;
  category: MapPinCategory;
  color: string;
  locationId: string | null;
  factionId: string | null;
  npcId: string | null;
  isVisible: boolean;
  isSecret?: boolean;
  visibilityMode?: MapPinVisibilityMode;
  createdBy?: string | null;
  createdByName?: string;
  inGameDate?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
⋮----
export interface CampaignMapZone {
  id: string;
  campaignId: string;
  mapId?: string;
  layer?: MapLayerId;
  name: string;
  factionId: string | null;
  color: string;
  lat: number;
  lng: number;
  radius: number;
  shape?: "circle" | "polygon";
  points?: CampaignMapPoint[];
  notes: string;
  isVisible: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}
⋮----
export interface CampaignMapRoute {
  id: string;
  campaignId: string;
  mapId?: string;
  name: string;
  points: CampaignMapPoint[];
  color: string;
  style: MapRouteStyle;
  weight: number;
  layer?: MapLayerId;
  notes: string;
  isVisible: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}
⋮----
export interface CampaignMapPing {
  id: string;
  mapId: string;
  lat: number;
  lng: number;
  userId: string;
  userName: string;
  color: string;
  createdAtMs: number;
  updatedAt?: unknown;
}
⋮----
export interface CampaignMapCameraSync {
  mapId: string;
  lat: number;
  lng: number;
  zoom: number;
  seq: number;
  triggeredBy: string;
  triggeredByName: string;
  updatedAt?: unknown;
}
````

## File: firestore.rules
````
rules_version = '2';

// ===============================================================
// Assumed Data Model
// ===============================================================
//
// This security rules file assumes the following data structures for
// Chronicle Hub (multi-system RPG campaign manager supporting
// Vampire: The Masquerade V5, Vampire: The Masquerade V20, Ordem Paranormal, and Generic systems):
//
// Collection: users
// Document ID: {uid} (Firebase Auth UID)
// Fields:
//   - displayName: string (required, 1..80 chars)
//   - email: string (required, 3..254 chars)
//   - avatarUrl: string | null (optional, max 1000 chars)
//   - createdAt: timestamp (required, immutable on update)
//   - updatedAt: timestamp (required)
//
// Collection: inviteCodes
// Document ID: {code} (matches ^[A-Z0-9-]{4,24}$)
// Fields:
//   - campaignId: string (required, 1..128 chars)
//   - campaignName: string (required, 1..120 chars)
//   - storytellerId: string (required, must equal request.auth.uid on create)
//   - createdAt: timestamp (required)
// Note: `list` is explicitly denied to prevent invite code scraping.
//
// Collection: campaigns
// Document ID: {campaignId}
// Fields:
//   - name: string (required, 1..120 chars)
//   - description: string (required, 0..2000 chars)
//   - storytellerId: string (required, immutable on update)
//   - memberIds: list (required, 1..50 UIDs, must contain storytellerId)
//   - inviteCode: string (required, 4..24 chars, mutable by primary storyteller only)
//   - chronicleTenets: list (required, max 20 items)
//   - system: string (optional, 'vtm_v5' | 'vtm_v20' | 'ordem_paranormal' | 'generic')
//   - theme: string (optional, 'obsidian' | 'crimson-gothic' | 'terminal-ecdise' | 'victorian-occult' | 'dark-fantasy' | 'cyber-noir' | 'obsidian_neutral' | 'gothic_crimson' | 'ecdise_terminal')
//   - wallpaperUrl: string | null (optional, max 1500 chars if string)
//   - wallpaperOpacity: int (optional, 0..100)
//   - wallpaperBlur: int (optional, 0..24)
//   - ecdiseCaseUrl: string | null (optional, max 1000 chars)
//   - createdAt: timestamp (required, immutable on update)
//   - updatedAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/members
// Document ID: {uid} (Firebase Auth UID)
// Fields:
//   - uid: string (required, must match {uid}, immutable on update)
//   - displayName: string (required, 1..80 chars)
//   - email: string (required, 3..254 chars, immutable on update)
//   - role: string (required, 'storyteller' | 'player', mutable by primary campaign owner for other members only)
//   - inviteCodeUsed: string | null (optional for storyteller, required matching campaign inviteCode on player join, immutable on update)
//   - joinedAt: timestamp (required, immutable on update)
//
// Subcollection: campaigns/{campaignId}/characters
// Document ID: {characterId}
// Fields:
//   - campaignId: string (required, must match {campaignId}, immutable on update)
//   - userId: string (required, 1..128 chars, immutable on update for non-storyteller members; mutable for storyteller)
//   - system: string (optional, 'vtm_v5' | 'vtm_v20' | 'ordem_paranormal' | 'generic')
//   - systemData: map (optional, max 60 keys)
//   - name: string (required, 1..120 chars)
//   - playerName: string (required, 0..120 chars)
//   - clan: string (required, 1..80 chars)
//   - concept: string (required, 0..200 chars)
//   - sire: string (required, 0..120 chars)
//   - predatorType: string (required, 0..80 chars)
//   - ambition: string (required, 0..300 chars)
//   - desire: string (required, 0..300 chars)
//   - avatarUrl: string | null (optional, max 1000 chars)
//   - generation: int (required, 4..16)
//   - bloodPotency: int (required, 0..10)
//   - healthMax: int (required, 1..20)
//   - healthSuperficial: int (required, 0..20)
//   - healthAggravated: int (required, 0..20; superficial + aggravated <= healthMax)
//   - willpowerMax: int (required, 1..15)
//   - willpowerSuperficial: int (required, 0..15)
//   - willpowerAggravated: int (required, 0..15; superficial + aggravated <= willpowerMax)
//   - hunger: int (required, 0..5)
//   - humanity: int (required, 0..10)
//   - stains: int (required, 0..10; humanity + stains <= 10)
//   - xpCurrent: int (required, >= 0)
//   - xpTotal: int (required, >= 0)
//   - attributes: map (required, max 20 keys)
//   - skills: map (required, max 40 keys)
//   - specialties: list (required, max 100 items)
//   - disciplines: list (required, max 50 items)
//   - advantages: list (required, max 100 items)
//   - inventory: list (required, max 200 items)
//   - touchstones: list (required, max 30 items)
//   - personalNotes: string (required, 0..20000 chars)
//   - createdAt: timestamp (required, immutable on update)
//   - updatedAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/secrets
// Document ID: {secretKey}
// Fields:
//   - entityType: string (required, 'campaign' | 'character' | 'npc' | 'location' | 'faction' | 'session' | 'timeline')
//   - entityId: string (required, 1..128 chars)
//   - content: string (required, 0..20000 chars)
//   - updatedAt: timestamp (required)
//   - updatedBy: string (required, must equal request.auth.uid)
//
// Subcollection: campaigns/{campaignId}/documents
// Document ID: {docId}
// Fields:
//   - campaignId: string (required, must match {campaignId}, immutable on update)
//   - title: string (required, 1..160 chars)
//   - description: string (required, 0..10000 chars)
//   - imageUrl: string | null (optional, max 1500 chars if string)
//   - tags: list (required, max 20 items)
//   - source: string (required, 'hub' | 'ecdise')
//   - sourceCardId: string | null (optional, max 120 chars if string)
//   - submittedBy: string (required, 1..128 chars, must equal request.auth.uid on create for non-storyteller members, immutable on update for non-storyteller members)
//   - submittedByName: string (required, 1..80 chars)
//   - isVisible: bool (required)
//   - createdAt: timestamp (required, immutable on update)
//   - updatedAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/npcs
// Document ID: {npcId}
// Fields:
//   - campaignId: string (required, must match {campaignId}, immutable on update)
//   - name: string (required, 1..120 chars)
//   - avatarUrl: string | null (optional, max 1500 chars if string)
//   - visibilityState: string (required, 'hidden' | 'partial' | 'revealed')
//   - status: string (required, 'alive' | 'dead' | 'missing' | 'torpor')
//   - relationship: string (required, 'ally' | 'neutral' | 'hostile' | 'unknown')
//   - createdAt: timestamp (required, immutable on update)
//   - updatedAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/npcDetails
// Document ID: {npcId} (mirrors parent npcs/{npcId}; readable by players only when parent visibilityState == 'revealed')
// Fields:
//   - campaignId: string (required, must match {campaignId}, immutable on update)
//   - npcId: string (required, must match {npcId}, immutable on update)
//   - roleTitle: string (required, 0..120 chars)
//   - affiliation: string (required, 0..120 chars)
//   - factionId: string | null (optional, max 128 chars if string)
//   - locationId: string | null (optional, max 128 chars if string)
//   - publicBio: string (required, 0..10000 chars)
//   - updatedAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/factions
// Document ID: {factionId}
// Fields:
//   - campaignId: string (required, must match {campaignId}, immutable on update)
//   - name: string (required, 1..120 chars)
//   - crestUrl: string | null (optional, max 1500 chars if string)
//   - philosophy: string (required, 0..5000 chars)
//   - leaderName: string (required, 0..120 chars)
//   - territories: string (required, 0..1000 chars)
//   - isVisible: bool (required)
//   - createdAt: timestamp (required, immutable on update)
//   - updatedAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/locations
// Document ID: {locationId}
// Fields:
//   - campaignId: string (required, must match {campaignId}, immutable on update)
//   - name: string (required, 1..120 chars)
//   - district: string (required, 0..120 chars)
//   - imageUrl: string | null (optional, max 1500 chars if string)
//   - factionId: string | null (optional, max 128 chars if string)
//   - controllerNpcId: string | null (optional, max 128 chars if string)
//   - rules: string (required, 0..3000 chars)
//   - description: string (required, 0..10000 chars)
//   - isVisible: bool (required)
//   - createdAt: timestamp (required, immutable on update)
//   - updatedAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/sessions
// Document ID: {sessionId}
// Fields:
//   - campaignId: string (required, must match {campaignId}, immutable on update)
//   - sessionNumber: int (required, 1..9999)
//   - title: string (required, 1..160 chars)
//   - realDate: string (required, 0..32 chars)
//   - inGameDate: string (required, 0..120 chars)
//   - summary: string (required, 0..20000 chars)
//   - activeQuests: list (required, max 50 items)
//   - isPublished: bool (required)
//   - era: string (optional, 0..100 chars)
//   - linkedNpcIds: list (optional, max 30 items)
//   - linkedLocationIds: list (optional, max 30 items)
//   - createdAt: timestamp (required, immutable on update)
//   - updatedAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/relationNodes
// Document ID: {nodeId}
// Fields:
//   - campaignId: string (required, must match {campaignId}, immutable on update)
//   - entityType: string (required, 'character' | 'npc' | 'faction')
//   - entityId: string (required, 1..128 chars)
//   - x: number (required, int | float)
//   - y: number (required, int | float)
//   - isVisible: bool (required)
//   - updatedAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/relations
// Document ID: {edgeId}
// Fields:
//   - campaignId: string (required, must match {campaignId}, immutable on update)
//   - sourceNodeId: string (required, 1..128 chars)
//   - targetNodeId: string (required, 1..128 chars)
//   - relationType: string (required, 'family' | 'ally' | 'rival' | 'member' | 'investigating' | 'debt' | 'custom')
//   - label: string (required, 0..80 chars)
//   - notes: string (required, 0..1000 chars)
//   - isVisible: bool (required)
//   - createdAt: timestamp (required, immutable on update)
//   - updatedAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/timelineEvents
// Document ID: {eventId}
// Fields:
//   - campaignId: string (required, must match {campaignId}, immutable on update)
//   - era: string (required, 1..100 chars)
//   - orderIndex: int (required, 0..100000)
//   - inGameDate: string (required, 0..120 chars)
//   - title: string (required, 1..160 chars)
//   - eventType: string (required, 'milestone' | 'mystery' | 'combat' | 'political' | 'lore')
//   - summary: string (required, 0..10000 chars)
//   - linkedNpcIds: list (required, max 30 items)
//   - linkedLocationIds: list (required, max 30 items)
//   - linkedFactionIds: list (required, max 30 items)
//   - isVisible: bool (required)
//   - createdAt: timestamp (required, immutable on update)
//   - updatedAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/diceLogs
// Document ID: {rollId} (append-only for members; delete by storyteller only)
// Fields:
//   - campaignId: string (required, must match {campaignId})
//   - rollerUid: string (required, 1..128 chars, must equal request.auth.uid on create)
//   - rollerName: string (required, 1..80 chars)
//   - system: string (required, 'vtm_v5' | 'vtm_v20' | 'ordem_paranormal' | 'generic')
//   - rollType: string (required, 1..40 chars)
//   - label: string (required, 1..160 chars)
//   - summary: string (required, 1..300 chars)
//   - details: map (required, max 20 keys)
//   - outcome: string (required, 1..40 chars)
//   - createdAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/liveState
// Document ID: 'spotlight' | 'initiative' | 'mapCamera' | 'mapPing'
// Fields (spotlight):
//   - kind: string (required, 'npc' | 'location' | 'faction' | 'document' | 'custom')
//   - title: string (required, 0..160 chars)
//   - subtitle: string (required, 0..200 chars)
//   - imageUrl: string | null (required key, nullable, max 1500 chars if string)
//   - body: string (required, 0..5000 chars)
//   - active: bool (required)
//   - triggeredBy: string (required, 1..128 chars)
//   - updatedAt: timestamp (required)
// Fields (initiative):
//   - active: bool (required)
//   - sceneName: string (required, 0..160 chars)
//   - round: int (required, 1..999)
//   - turnIndex: int (required, 0..100)
//   - entries: list (required, max 60 items)
//   - updatedAt: timestamp (required)
// Fields (mapCamera):
//   - mapId: string (required, 1..80 chars, ^(main|sub_[a-zA-Z0-9_-]+)$)
//   - lat: number (required)
//   - lng: number (required)
//   - zoom: number (required, 0..20)
//   - seq: int (required, >= 1)
//   - triggeredBy: string (required, 1..128 chars)
//   - triggeredByName: string (required, 0..80 chars)
//   - updatedAt: timestamp (required)
// Fields (mapPing):
//   - id: string (required, 1..64 chars)
//   - mapId: string (required, 1..80 chars, ^(main|sub_[a-zA-Z0-9_-]+)$)
//   - lat: number (required)
//   - lng: number (required)
//   - userId: string (required, must equal request.auth.uid)
//   - userName: string (required, 1..80 chars)
//   - color: string (required, 1..32 chars)
//   - createdAtMs: number (required)
//   - updatedAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/mapConfig
// Document ID: 'main' | 'sub_{id}' (matches ^(main|sub_[a-zA-Z0-9_-]+)$)
// Fields:
//   - mode: string (required, 'geo' | 'image')
//   - imageUrl: string | null (required key, nullable, max 1500 chars if string)
//   - imageWidth: int (required, 100..20000)
//   - imageHeight: int (required, 100..20000)
//   - centerLat: number (required)
//   - centerLng: number (required)
//   - zoom: int (required, 0..20)
//   - tileStyle: string (required, 'dark' | 'satellite' | 'topo' | 'voyager' | 'osm')
//   - bounds: map | null (optional, { south, west, north, east } numbers with south < north && west < east)
//   - labelsVisibility: string (optional, 'off' | 'gm_only' | 'all')
//   - showRoads: bool (optional)
//   - updatedAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/mapFog
// Document ID: 'main' | 'sub_{id}' (matches ^(main|sub_[a-zA-Z0-9_-]+)$)
// Fields:
//   - enabled: bool (required)
//   - partyToken: map | null (required key, nullable; { enabled: bool, lat: number, lng: number, radius: number 20..200000 })
//   - strokes: list (required, max 800 items)
//   - updatedAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/mapPins
// Document ID: {pinId}
// Fields:
//   - campaignId: string (required, must match {campaignId}, immutable on update)
//   - label: string (required, 1..120 chars)
//   - subtitle: string (required, 0..160 chars)
//   - description: string (required, 0..4000 chars)
//   - lat: number (required)
//   - lng: number (required)
//   - category: string (required, 'water' | 'animals' | 'resources' | 'shelter' | 'danger' | 'city' | 'faction' | 'location' | 'note' | 'elysium' | 'clue' | 'region' | 'hunt' | 'haven' | 'custom')
//   - color: string (required, 1..32 chars)
//   - locationId: string | null (optional, max 128 chars if string)
//   - factionId: string | null (optional, max 128 chars if string)
//   - npcId: string | null (optional, max 128 chars if string)
//   - isVisible: bool (required)
//   - isSecret: bool (optional)
//   - visibilityMode: string (optional, 'hidden' | 'fog_dependent' | 'always_visible'; non-storyteller members may only set 'fog_dependent' if present)
//   - createdBy: string | null (optional, max 128 chars if string, immutable on update for non-storyteller members)
//   - createdByName: string (optional, 0..80 chars)
//   - inGameDate: string (optional, 0..80 chars)
//   - mapId: string (optional, 1..80 chars, ^(main|sub_[a-zA-Z0-9_-]+)$)
//   - layer: string (optional, 'general' | 'political' | 'underground' | 'paranormal' | 'player_notes')
//   - subMapId: string | null (optional, 1..80 chars, ^sub_[a-zA-Z0-9_-]+$; storyteller-only)
//   - createdAt: timestamp (required, immutable on update)
//   - updatedAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/mapZones
// Document ID: {zoneId}
// Fields:
//   - campaignId: string (required, must match {campaignId}, immutable on update)
//   - name: string (required, 1..120 chars)
//   - factionId: string | null (optional, max 128 chars if string)
//   - color: string (required, 1..32 chars)
//   - lat: number (required)
//   - lng: number (required)
//   - radius: number (required, > 0 and <= 10000000)
//   - shape: string (optional, 'circle' | 'polygon')
//   - points: list (optional, max 100 items; each item is a map { lat: number, lng: number })
//   - notes: string (required, 0..2000 chars)
//   - isVisible: bool (required)
//   - mapId: string (optional, 1..80 chars, ^(main|sub_[a-zA-Z0-9_-]+)$)
//   - layer: string (optional, 'general' | 'political' | 'underground' | 'paranormal' | 'player_notes')
//   - createdAt: timestamp (required, immutable on update)
//   - updatedAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/mapTerritories
// Document ID: {territoryId}
// Fields: same as mapZones
//
// Subcollection: campaigns/{campaignId}/mapRoutes
// Document ID: {routeId}
// Fields:
//   - campaignId: string (required, must match {campaignId}, immutable on update)
//   - name: string (required, 1..120 chars)
//   - points: list (required, 2..200 items)
//   - color: string (required, 1..32 chars)
//   - style: string (required, 'solid' | 'dashed')
//   - weight: number (required, 1..12)
//   - notes: string (required, 0..2000 chars)
//   - isVisible: bool (required)
//   - mapId: string (optional, 1..80 chars, ^(main|sub_[a-zA-Z0-9_-]+)$)
//   - layer: string (optional, 'general' | 'political' | 'underground' | 'paranormal' | 'player_notes')
//   - createdAt: timestamp (required, immutable on update)
//   - updatedAt: timestamp (required)
//
// Subcollection: campaigns/{campaignId}/secretDiceLogs
// Document ID: {rollId} (storyteller-only append-only; delete by storyteller only)
// Fields: same as diceLogs
//
// ===============================================================

service cloud.firestore {
  match /databases/{database}/documents {

    // ===============================================================
    // Helper Functions
    // ===============================================================

    function isAuthenticated() {
      return request.auth != null;
    }

    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }

    function hasRequiredFields(data, fields) {
      return data.keys().hasAll(fields);
    }

    function hasOnlyAllowedFields(data, fields) {
      return data.keys().hasOnly(fields);
    }

    function areImmutableFieldsUnchanged(fields) {
      return !request.resource.data.diff(resource.data).affectedKeys().hasAny(fields);
    }

    function isValidString(val, minLen, maxLen) {
      return val is string && val.size() >= minLen && val.size() <= maxLen;
    }

    function isValidOptionalNullableString(data, field, maxLen) {
      return !(field in data) ||
        data[field] == null ||
        (data[field] is string && data[field].size() <= maxLen);
    }

    function isValidIntRange(val, minVal, maxVal) {
      return val is int && val >= minVal && val <= maxVal;
    }

    function isValidSystemChoice(data) {
      return !('system' in data) ||
        (data.system is string && data.system in ['vtm_v5', 'vtm_v20', 'ordem_paranormal', 'generic']);
    }

    function isValidThemeChoice(data) {
      return !('theme' in data) ||
        (data.theme is string && data.theme in [
          'obsidian',
          'crimson-gothic',
          'terminal-ecdise',
          'victorian-occult',
          'dark-fantasy',
          'cyber-noir',
          'obsidian_neutral',
          'gothic_crimson',
          'ecdise_terminal'
        ]);
    }

    function isCampaignMember(campaignId) {
      return isAuthenticated() &&
        exists(/databases/$(database)/documents/campaigns/$(campaignId)) &&
        request.auth.uid in get(/databases/$(database)/documents/campaigns/$(campaignId)).data.memberIds;
    }

    function isStoryteller(campaignId) {
      return isAuthenticated() &&
        exists(/databases/$(database)/documents/campaigns/$(campaignId)) &&
        get(/databases/$(database)/documents/campaigns/$(campaignId)).data.storytellerId == request.auth.uid;
    }

    // ===============================================================
    // Domain Validators
    // ===============================================================

    function isValidUser(data) {
      let allowed = ['displayName', 'email', 'avatarUrl', 'createdAt', 'updatedAt'];
      let required = ['displayName', 'email', 'createdAt', 'updatedAt'];
      return hasOnlyAllowedFields(data, allowed) &&
        hasRequiredFields(data, required) &&
        isValidString(data.displayName, 1, 80) &&
        isValidString(data.email, 3, 254) &&
        isValidOptionalNullableString(data, 'avatarUrl', 1000) &&
        data.createdAt is timestamp &&
        data.updatedAt is timestamp;
    }

    function isValidInviteCode(data, code) {
      let fields = ['campaignId', 'campaignName', 'storytellerId', 'createdAt'];
      return code.matches('^[A-Z0-9-]{4,24}$') &&
        hasOnlyAllowedFields(data, fields) &&
        hasRequiredFields(data, fields) &&
        isValidString(data.campaignId, 1, 128) &&
        isValidString(data.campaignName, 1, 120) &&
        data.storytellerId is string &&
        data.storytellerId == request.auth.uid &&
        data.createdAt is timestamp;
    }

    function isValidCampaign(data) {
      let allowed = [
        'name',
        'description',
        'storytellerId',
        'memberIds',
        'inviteCode',
        'chronicleTenets',
        'system',
        'theme',
        'wallpaperUrl',
        'wallpaperOpacity',
        'wallpaperBlur',
        'ecdiseCaseUrl',
        'createdAt',
        'updatedAt'
      ];
      let required = [
        'name',
        'description',
        'storytellerId',
        'memberIds',
        'inviteCode',
        'chronicleTenets',
        'createdAt',
        'updatedAt'
      ];
      return hasOnlyAllowedFields(data, allowed) &&
        hasRequiredFields(data, required) &&
        isValidString(data.name, 1, 120) &&
        isValidString(data.description, 0, 2000) &&
        isValidString(data.storytellerId, 1, 128) &&
        data.memberIds is list &&
        data.memberIds.size() >= 1 &&
        data.memberIds.size() <= 50 &&
        data.storytellerId in data.memberIds &&
        isValidString(data.inviteCode, 4, 24) &&
        data.chronicleTenets is list &&
        data.chronicleTenets.size() <= 20 &&
        isValidSystemChoice(data) &&
        isValidThemeChoice(data) &&
        isValidOptionalNullableString(data, 'wallpaperUrl', 1500) &&
        (!('wallpaperOpacity' in data) || isValidIntRange(data.wallpaperOpacity, 0, 100)) &&
        (!('wallpaperBlur' in data) || isValidIntRange(data.wallpaperBlur, 0, 24)) &&
        isValidOptionalNullableString(data, 'ecdiseCaseUrl', 1000) &&
        data.createdAt is timestamp &&
        data.updatedAt is timestamp;
    }

    function isValidMember(data, uid) {
      let allowed = ['uid', 'displayName', 'email', 'role', 'inviteCodeUsed', 'joinedAt'];
      let required = ['uid', 'displayName', 'email', 'role', 'joinedAt'];
      return hasOnlyAllowedFields(data, allowed) &&
        hasRequiredFields(data, required) &&
        data.uid is string &&
        data.uid == uid &&
        isValidString(data.displayName, 1, 80) &&
        isValidString(data.email, 3, 254) &&
        data.role in ['storyteller', 'player'] &&
        isValidOptionalNullableString(data, 'inviteCodeUsed', 24) &&
        data.joinedAt is timestamp;
    }

    function isValidCharacter(data, expectedCampaignId) {
      let allowed = [
        'campaignId',
        'userId',
        'system',
        'systemData',
        'name',
        'playerName',
        'clan',
        'concept',
        'sire',
        'predatorType',
        'ambition',
        'desire',
        'avatarUrl',
        'generation',
        'bloodPotency',
        'healthMax',
        'healthSuperficial',
        'healthAggravated',
        'willpowerMax',
        'willpowerSuperficial',
        'willpowerAggravated',
        'hunger',
        'humanity',
        'stains',
        'xpCurrent',
        'xpTotal',
        'attributes',
        'skills',
        'specialties',
        'disciplines',
        'advantages',
        'inventory',
        'touchstones',
        'personalNotes',
        'createdAt',
        'updatedAt'
      ];
      let required = [
        'campaignId',
        'userId',
        'name',
        'playerName',
        'clan',
        'concept',
        'sire',
        'predatorType',
        'ambition',
        'desire',
        'generation',
        'bloodPotency',
        'healthMax',
        'healthSuperficial',
        'healthAggravated',
        'willpowerMax',
        'willpowerSuperficial',
        'willpowerAggravated',
        'hunger',
        'humanity',
        'stains',
        'xpCurrent',
        'xpTotal',
        'attributes',
        'skills',
        'specialties',
        'disciplines',
        'advantages',
        'inventory',
        'touchstones',
        'personalNotes',
        'createdAt',
        'updatedAt'
      ];
      return hasOnlyAllowedFields(data, allowed) &&
        hasRequiredFields(data, required) &&
        data.campaignId is string &&
        data.campaignId == expectedCampaignId &&
        isValidString(data.userId, 1, 128) &&
        isValidSystemChoice(data) &&
        (!('systemData' in data) || (data.systemData is map && data.systemData.keys().size() <= 60)) &&
        isValidString(data.name, 1, 120) &&
        isValidString(data.playerName, 0, 120) &&
        isValidString(data.clan, 1, 80) &&
        isValidString(data.concept, 0, 200) &&
        isValidString(data.sire, 0, 120) &&
        isValidString(data.predatorType, 0, 80) &&
        isValidString(data.ambition, 0, 300) &&
        isValidString(data.desire, 0, 300) &&
        isValidOptionalNullableString(data, 'avatarUrl', 1000) &&
        isValidIntRange(data.generation, 4, 16) &&
        isValidIntRange(data.bloodPotency, 0, 10) &&
        isValidIntRange(data.healthMax, 1, 20) &&
        isValidIntRange(data.healthSuperficial, 0, 20) &&
        isValidIntRange(data.healthAggravated, 0, 20) &&
        (data.healthSuperficial + data.healthAggravated <= data.healthMax) &&
        isValidIntRange(data.willpowerMax, 1, 15) &&
        isValidIntRange(data.willpowerSuperficial, 0, 15) &&
        isValidIntRange(data.willpowerAggravated, 0, 15) &&
        (data.willpowerSuperficial + data.willpowerAggravated <= data.willpowerMax) &&
        isValidIntRange(data.hunger, 0, 5) &&
        isValidIntRange(data.humanity, 0, 10) &&
        isValidIntRange(data.stains, 0, 10) &&
        (data.humanity + data.stains <= 10) &&
        data.xpCurrent is int && data.xpCurrent >= 0 &&
        data.xpTotal is int && data.xpTotal >= 0 &&
        data.attributes is map && data.attributes.keys().size() <= 20 &&
        data.skills is map && data.skills.keys().size() <= 40 &&
        data.specialties is list && data.specialties.size() <= 100 &&
        data.disciplines is list && data.disciplines.size() <= 50 &&
        data.advantages is list && data.advantages.size() <= 100 &&
        data.inventory is list && data.inventory.size() <= 200 &&
        data.touchstones is list && data.touchstones.size() <= 30 &&
        isValidString(data.personalNotes, 0, 20000) &&
        data.createdAt is timestamp &&
        data.updatedAt is timestamp;
    }

    function isValidSecret(data) {
      let fields = ['entityType', 'entityId', 'content', 'updatedAt', 'updatedBy'];
      return hasOnlyAllowedFields(data, fields) &&
        hasRequiredFields(data, fields) &&
        data.entityType is string &&
        data.entityType in ['campaign', 'character', 'npc', 'location', 'faction', 'session', 'timeline'] &&
        isValidString(data.entityId, 1, 128) &&
        isValidString(data.content, 0, 20000) &&
        data.updatedAt is timestamp &&
        data.updatedBy is string &&
        data.updatedBy == request.auth.uid;
    }

    function isValidDocument(data, expectedCampaignId) {
      let allowed = [
        'campaignId',
        'title',
        'description',
        'imageUrl',
        'tags',
        'source',
        'sourceCardId',
        'submittedBy',
        'submittedByName',
        'isVisible',
        'createdAt',
        'updatedAt'
      ];
      let required = [
        'campaignId',
        'title',
        'description',
        'tags',
        'source',
        'submittedBy',
        'submittedByName',
        'isVisible',
        'createdAt',
        'updatedAt'
      ];
      return hasOnlyAllowedFields(data, allowed) &&
        hasRequiredFields(data, required) &&
        data.campaignId is string &&
        data.campaignId == expectedCampaignId &&
        isValidString(data.title, 1, 160) &&
        isValidString(data.description, 0, 10000) &&
        isValidOptionalNullableString(data, 'imageUrl', 1500) &&
        data.tags is list &&
        data.tags.size() <= 20 &&
        data.source is string &&
        data.source in ['hub', 'ecdise'] &&
        isValidOptionalNullableString(data, 'sourceCardId', 120) &&
        isValidString(data.submittedBy, 1, 128) &&
        isValidString(data.submittedByName, 1, 80) &&
        data.isVisible is bool &&
        data.createdAt is timestamp &&
        data.updatedAt is timestamp;
    }

    function isValidNpc(data, expectedCampaignId) {
      let allowed = [
        'campaignId',
        'name',
        'avatarUrl',
        'visibilityState',
        'status',
        'relationship',
        'createdAt',
        'updatedAt'
      ];
      let required = [
        'campaignId',
        'name',
        'visibilityState',
        'status',
        'relationship',
        'createdAt',
        'updatedAt'
      ];
      return hasOnlyAllowedFields(data, allowed) &&
        hasRequiredFields(data, required) &&
        data.campaignId is string &&
        data.campaignId == expectedCampaignId &&
        isValidString(data.name, 1, 120) &&
        isValidOptionalNullableString(data, 'avatarUrl', 1500) &&
        data.visibilityState is string &&
        data.visibilityState in ['hidden', 'partial', 'revealed'] &&
        data.status is string &&
        data.status in ['alive', 'dead', 'missing', 'torpor'] &&
        data.relationship is string &&
        data.relationship in ['ally', 'neutral', 'hostile', 'unknown'] &&
        data.createdAt is timestamp &&
        data.updatedAt is timestamp;
    }

    function isValidNpcDetail(data, expectedCampaignId, expectedNpcId) {
      let allowed = [
        'campaignId',
        'npcId',
        'roleTitle',
        'affiliation',
        'factionId',
        'locationId',
        'publicBio',
        'updatedAt'
      ];
      let required = [
        'campaignId',
        'npcId',
        'roleTitle',
        'affiliation',
        'publicBio',
        'updatedAt'
      ];
      return hasOnlyAllowedFields(data, allowed) &&
        hasRequiredFields(data, required) &&
        data.campaignId is string &&
        data.campaignId == expectedCampaignId &&
        data.npcId is string &&
        data.npcId == expectedNpcId &&
        isValidString(data.roleTitle, 0, 120) &&
        isValidString(data.affiliation, 0, 120) &&
        isValidOptionalNullableString(data, 'factionId', 128) &&
        isValidOptionalNullableString(data, 'locationId', 128) &&
        isValidString(data.publicBio, 0, 10000) &&
        data.updatedAt is timestamp;
    }

    function isValidFaction(data, expectedCampaignId) {
      let allowed = [
        'campaignId',
        'name',
        'crestUrl',
        'philosophy',
        'leaderName',
        'territories',
        'isVisible',
        'createdAt',
        'updatedAt'
      ];
      let required = [
        'campaignId',
        'name',
        'philosophy',
        'leaderName',
        'territories',
        'isVisible',
        'createdAt',
        'updatedAt'
      ];
      return hasOnlyAllowedFields(data, allowed) &&
        hasRequiredFields(data, required) &&
        data.campaignId is string &&
        data.campaignId == expectedCampaignId &&
        isValidString(data.name, 1, 120) &&
        isValidOptionalNullableString(data, 'crestUrl', 1500) &&
        isValidString(data.philosophy, 0, 5000) &&
        isValidString(data.leaderName, 0, 120) &&
        isValidString(data.territories, 0, 1000) &&
        data.isVisible is bool &&
        data.createdAt is timestamp &&
        data.updatedAt is timestamp;
    }

    function isValidLocation(data, expectedCampaignId) {
      let allowed = [
        'campaignId',
        'name',
        'district',
        'imageUrl',
        'factionId',
        'controllerNpcId',
        'rules',
        'description',
        'isVisible',
        'createdAt',
        'updatedAt'
      ];
      let required = [
        'campaignId',
        'name',
        'district',
        'rules',
        'description',
        'isVisible',
        'createdAt',
        'updatedAt'
      ];
      return hasOnlyAllowedFields(data, allowed) &&
        hasRequiredFields(data, required) &&
        data.campaignId is string &&
        data.campaignId == expectedCampaignId &&
        isValidString(data.name, 1, 120) &&
        isValidString(data.district, 0, 120) &&
        isValidOptionalNullableString(data, 'imageUrl', 1500) &&
        isValidOptionalNullableString(data, 'factionId', 128) &&
        isValidOptionalNullableString(data, 'controllerNpcId', 128) &&
        isValidString(data.rules, 0, 3000) &&
        isValidString(data.description, 0, 10000) &&
        data.isVisible is bool &&
        data.createdAt is timestamp &&
        data.updatedAt is timestamp;
    }

    function isValidSessionEntry(data, expectedCampaignId) {
      let allowed = [
        'campaignId',
        'sessionNumber',
        'title',
        'realDate',
        'inGameDate',
        'summary',
        'activeQuests',
        'isPublished',
        'era',
        'linkedNpcIds',
        'linkedLocationIds',
        'createdAt',
        'updatedAt'
      ];
      let required = [
        'campaignId',
        'sessionNumber',
        'title',
        'realDate',
        'inGameDate',
        'summary',
        'activeQuests',
        'isPublished',
        'createdAt',
        'updatedAt'
      ];
      return hasOnlyAllowedFields(data, allowed) &&
        hasRequiredFields(data, required) &&
        data.campaignId is string &&
        data.campaignId == expectedCampaignId &&
        isValidIntRange(data.sessionNumber, 1, 9999) &&
        isValidString(data.title, 1, 160) &&
        isValidString(data.realDate, 0, 32) &&
        isValidString(data.inGameDate, 0, 120) &&
        isValidString(data.summary, 0, 20000) &&
        data.activeQuests is list &&
        data.activeQuests.size() <= 50 &&
        data.isPublished is bool &&
        (!('era' in data) || isValidString(data.era, 0, 100)) &&
        (!('linkedNpcIds' in data) || (data.linkedNpcIds is list && data.linkedNpcIds.size() <= 30)) &&
        (!('linkedLocationIds' in data) || (data.linkedLocationIds is list && data.linkedLocationIds.size() <= 30)) &&
        data.createdAt is timestamp &&
        data.updatedAt is timestamp;
    }

    function isValidRelationNode(data, expectedCampaignId) {
      let fields = [
        'campaignId',
        'entityType',
        'entityId',
        'x',
        'y',
        'isVisible',
        'updatedAt'
      ];
      return hasOnlyAllowedFields(data, fields) &&
        hasRequiredFields(data, fields) &&
        data.campaignId is string &&
        data.campaignId == expectedCampaignId &&
        data.entityType is string &&
        data.entityType in ['character', 'npc', 'faction'] &&
        isValidString(data.entityId, 1, 128) &&
        (data.x is int || data.x is float) &&
        (data.y is int || data.y is float) &&
        data.isVisible is bool &&
        data.updatedAt is timestamp;
    }

    function isValidRelationEdge(data, expectedCampaignId) {
      let fields = [
        'campaignId',
        'sourceNodeId',
        'targetNodeId',
        'relationType',
        'label',
        'notes',
        'isVisible',
        'createdAt',
        'updatedAt'
      ];
      return hasOnlyAllowedFields(data, fields) &&
        hasRequiredFields(data, fields) &&
        data.campaignId is string &&
        data.campaignId == expectedCampaignId &&
        isValidString(data.sourceNodeId, 1, 128) &&
        isValidString(data.targetNodeId, 1, 128) &&
        data.relationType is string &&
        data.relationType in ['family', 'ally', 'rival', 'member', 'investigating', 'debt', 'custom'] &&
        isValidString(data.label, 0, 80) &&
        isValidString(data.notes, 0, 1000) &&
        data.isVisible is bool &&
        data.createdAt is timestamp &&
        data.updatedAt is timestamp;
    }

    function isValidTimelineEvent(data, expectedCampaignId) {
      let fields = [
        'campaignId',
        'era',
        'orderIndex',
        'inGameDate',
        'title',
        'eventType',
        'summary',
        'linkedNpcIds',
        'linkedLocationIds',
        'linkedFactionIds',
        'isVisible',
        'createdAt',
        'updatedAt'
      ];
      return hasOnlyAllowedFields(data, fields) &&
        hasRequiredFields(data, fields) &&
        data.campaignId is string &&
        data.campaignId == expectedCampaignId &&
        isValidString(data.era, 1, 100) &&
        isValidIntRange(data.orderIndex, 0, 100000) &&
        isValidString(data.inGameDate, 0, 120) &&
        isValidString(data.title, 1, 160) &&
        data.eventType is string &&
        data.eventType in ['milestone', 'mystery', 'combat', 'political', 'lore'] &&
        isValidString(data.summary, 0, 10000) &&
        data.linkedNpcIds is list &&
        data.linkedNpcIds.size() <= 30 &&
        data.linkedLocationIds is list &&
        data.linkedLocationIds.size() <= 30 &&
        data.linkedFactionIds is list &&
        data.linkedFactionIds.size() <= 30 &&
        data.isVisible is bool &&
        data.createdAt is timestamp &&
        data.updatedAt is timestamp;
    }

    function isValidDiceLog(data, expectedCampaignId) {
      let fields = [
        'campaignId',
        'rollerUid',
        'rollerName',
        'system',
        'rollType',
        'label',
        'summary',
        'details',
        'outcome',
        'createdAt'
      ];
      return hasOnlyAllowedFields(data, fields) &&
        hasRequiredFields(data, fields) &&
        data.campaignId is string &&
        data.campaignId == expectedCampaignId &&
        isValidString(data.rollerUid, 1, 128) &&
        isValidString(data.rollerName, 1, 80) &&
        data.system is string &&
        data.system in ['vtm_v5', 'vtm_v20', 'ordem_paranormal', 'generic'] &&
        isValidString(data.rollType, 1, 40) &&
        isValidString(data.label, 1, 160) &&
        isValidString(data.summary, 1, 300) &&
        data.details is map &&
        data.details.keys().size() <= 20 &&
        isValidString(data.outcome, 1, 40) &&
        data.createdAt is timestamp;
    }

    function isValidLiveSpotlight(data) {
      let fields = [
        'kind',
        'title',
        'subtitle',
        'imageUrl',
        'body',
        'active',
        'triggeredBy',
        'updatedAt'
      ];
      return hasOnlyAllowedFields(data, fields) &&
        hasRequiredFields(data, fields) &&
        data.kind is string &&
        data.kind in ['npc', 'location', 'faction', 'document', 'custom'] &&
        isValidString(data.title, 0, 160) &&
        isValidString(data.subtitle, 0, 200) &&
        isValidOptionalNullableString(data, 'imageUrl', 1500) &&
        isValidString(data.body, 0, 5000) &&
        data.active is bool &&
        isValidString(data.triggeredBy, 1, 128) &&
        data.updatedAt is timestamp;
    }

    function isValidLiveInitiative(data) {
      let fields = [
        'active',
        'sceneName',
        'round',
        'turnIndex',
        'entries',
        'updatedAt'
      ];
      return hasOnlyAllowedFields(data, fields) &&
        hasRequiredFields(data, fields) &&
        data.active is bool &&
        isValidString(data.sceneName, 0, 160) &&
        isValidIntRange(data.round, 1, 999) &&
        isValidIntRange(data.turnIndex, 0, 100) &&
        data.entries is list &&
        data.entries.size() <= 60 &&
        data.updatedAt is timestamp;
    }

    function isValidMapConfig(data) {
      let allowed = [
        'mode',
        'imageUrl',
        'imageWidth',
        'imageHeight',
        'centerLat',
        'centerLng',
        'zoom',
        'tileStyle',
        'bounds',
        'labelsVisibility',
        'showRoads',
        'updatedAt'
      ];
      let required = [
        'mode',
        'imageUrl',
        'imageWidth',
        'imageHeight',
        'centerLat',
        'centerLng',
        'zoom',
        'tileStyle',
        'updatedAt'
      ];
      return hasOnlyAllowedFields(data, allowed) &&
        hasRequiredFields(data, required) &&
        data.mode is string &&
        data.mode in ['geo', 'image'] &&
        isValidOptionalNullableString(data, 'imageUrl', 1500) &&
        isValidIntRange(data.imageWidth, 100, 20000) &&
        isValidIntRange(data.imageHeight, 100, 20000) &&
        data.centerLat is number &&
        data.centerLng is number &&
        isValidIntRange(data.zoom, 0, 20) &&
        data.tileStyle is string &&
        data.tileStyle in ['dark', 'satellite', 'topo', 'voyager', 'osm'] &&
        (!('bounds' in data) || data.bounds == null || (
          data.bounds is map &&
          data.bounds.keys().hasOnly(['south', 'west', 'north', 'east']) &&
          data.bounds.keys().hasAll(['south', 'west', 'north', 'east']) &&
          data.bounds.south is number &&
          data.bounds.west is number &&
          data.bounds.north is number &&
          data.bounds.east is number &&
          data.bounds.south < data.bounds.north &&
          data.bounds.west < data.bounds.east
        )) &&
        (!('labelsVisibility' in data) || (data.labelsVisibility is string && data.labelsVisibility in ['off', 'gm_only', 'all'])) &&
        (!('showRoads' in data) || data.showRoads is bool) &&
        data.updatedAt is timestamp;
    }

    function isValidMapFog(data) {
      let fields = ['enabled', 'partyToken', 'strokes', 'updatedAt'];
      return hasOnlyAllowedFields(data, fields) &&
        hasRequiredFields(data, fields) &&
        data.enabled is bool &&
        (
          data.partyToken == null ||
          (
            data.partyToken is map &&
            data.partyToken.keys().hasOnly(['enabled', 'lat', 'lng', 'radius']) &&
            data.partyToken.keys().hasAll(['enabled', 'lat', 'lng', 'radius']) &&
            data.partyToken.enabled is bool &&
            data.partyToken.lat is number &&
            data.partyToken.lng is number &&
            data.partyToken.radius is number &&
            data.partyToken.radius >= 20 &&
            data.partyToken.radius <= 200000
          )
        ) &&
        data.strokes is list &&
        data.strokes.size() <= 800 &&
        data.updatedAt is timestamp;
    }

    function isValidMapPin(data, expectedCampaignId) {
      let allowed = [
        'campaignId',
        'label',
        'subtitle',
        'description',
        'lat',
        'lng',
        'category',
        'color',
        'locationId',
        'factionId',
        'npcId',
        'isVisible',
        'isSecret',
        'visibilityMode',
        'createdBy',
        'createdByName',
        'inGameDate',
        'createdAt',
        'updatedAt'
      ];
      let required = [
        'campaignId',
        'label',
        'subtitle',
        'description',
        'lat',
        'lng',
        'category',
        'color',
        'isVisible',
        'createdAt',
        'updatedAt'
      ];
      return hasOnlyAllowedFields(data, allowed) &&
        hasRequiredFields(data, required) &&
        data.campaignId is string &&
        data.campaignId == expectedCampaignId &&
        isValidString(data.label, 1, 120) &&
        isValidString(data.subtitle, 0, 160) &&
        isValidString(data.description, 0, 4000) &&
        data.lat is number &&
        data.lng is number &&
        data.category is string &&
        data.category in ['water', 'animals', 'resources', 'shelter', 'danger', 'city', 'faction', 'location', 'note', 'elysium', 'clue', 'region', 'hunt', 'haven', 'custom'] &&
        isValidString(data.color, 1, 32) &&
        isValidOptionalNullableString(data, 'locationId', 128) &&
        isValidOptionalNullableString(data, 'factionId', 128) &&
        isValidOptionalNullableString(data, 'npcId', 128) &&
        data.isVisible is bool &&
        (!('isSecret' in data) || data.isSecret is bool) &&
        (!('visibilityMode' in data) || (data.visibilityMode is string && data.visibilityMode in ['hidden', 'fog_dependent', 'always_visible'])) &&
        isValidOptionalNullableString(data, 'createdBy', 128) &&
        (!('createdByName' in data) || (data.createdByName is string && data.createdByName.size() <= 80)) &&
        (!('inGameDate' in data) || (data.inGameDate is string && data.inGameDate.size() <= 80)) &&
        data.createdAt is timestamp &&
        data.updatedAt is timestamp;
    }

    function isValidMapZone(data, expectedCampaignId) {
      let allowed = [
        'campaignId',
        'name',
        'factionId',
        'color',
        'lat',
        'lng',
        'radius',
        'shape',
        'points',
        'notes',
        'isVisible',
        'createdAt',
        'updatedAt'
      ];
      let required = [
        'campaignId',
        'name',
        'color',
        'lat',
        'lng',
        'radius',
        'notes',
        'isVisible',
        'createdAt',
        'updatedAt'
      ];
      return hasOnlyAllowedFields(data, allowed) &&
        hasRequiredFields(data, required) &&
        data.campaignId is string &&
        data.campaignId == expectedCampaignId &&
        isValidString(data.name, 1, 120) &&
        isValidOptionalNullableString(data, 'factionId', 128) &&
        isValidString(data.color, 1, 32) &&
        data.lat is number &&
        data.lng is number &&
        data.radius is number &&
        data.radius > 0 &&
        data.radius <= 10000000 &&
        (!('shape' in data) || (data.shape is string && data.shape in ['circle', 'polygon'])) &&
        (!('points' in data) || (data.points is list && data.points.size() <= 100)) &&
        isValidString(data.notes, 0, 2000) &&
        data.isVisible is bool &&
        data.createdAt is timestamp &&
        data.updatedAt is timestamp;
    }

    // ===============================================================
    // Collection Rules
    // ===============================================================

    // 1. User profiles (owner-only read and write due to PII)
    match /users/{uid} {
      allow read: if isOwner(uid);
      allow create: if isOwner(uid) && isValidUser(request.resource.data);
      allow update: if isOwner(uid) &&
        isValidUser(request.resource.data) &&
        areImmutableFieldsUnchanged(['createdAt']);
      allow delete: if isOwner(uid);
    }

    // 2. Invite codes (lookup by exact code only; list explicitly denied)
    match /inviteCodes/{code} {
      allow get: if isAuthenticated();
      allow list: if false;
      allow create: if isAuthenticated() && isValidInviteCode(request.resource.data, code);
      allow update: if false;
      allow delete: if isAuthenticated() && resource.data.storytellerId == request.auth.uid;
    }

    // 3. Campaigns
    match /campaigns/{campaignId} {
      allow read: if isAuthenticated() &&
        (request.auth.uid in resource.data.memberIds ||
         resource.data.storytellerId == request.auth.uid);

      allow create: if isAuthenticated() &&
        request.resource.data.storytellerId == request.auth.uid &&
        request.resource.data.memberIds == [request.auth.uid] &&
        isValidCampaign(request.resource.data);

      allow update: if isAuthenticated() &&
        isValidCampaign(request.resource.data) &&
        areImmutableFieldsUnchanged(['storytellerId', 'createdAt']) &&
        (
          // Storyteller updating campaign settings, regenerating invite code, or managing members
          (
            resource.data.storytellerId == request.auth.uid &&
            request.resource.data.diff(resource.data).affectedKeys().hasOnly([
              'name',
              'description',
              'chronicleTenets',
              'memberIds',
              'inviteCode',
              'system',
              'theme',
              'wallpaperUrl',
              'wallpaperOpacity',
              'wallpaperBlur',
              'ecdiseCaseUrl',
              'updatedAt'
            ])
          ) ||
          // Player joining via invite code in an atomic batch with members/{uid} creation
          (
            !(request.auth.uid in resource.data.memberIds) &&
            request.resource.data.diff(resource.data).affectedKeys().hasOnly(['memberIds', 'updatedAt']) &&
            request.resource.data.inviteCode == resource.data.inviteCode &&
            request.resource.data.memberIds.hasAll(resource.data.memberIds) &&
            request.resource.data.memberIds.size() == resource.data.memberIds.size() + 1 &&
            request.auth.uid in request.resource.data.memberIds &&
            existsAfter(/databases/$(database)/documents/campaigns/$(campaignId)/members/$(request.auth.uid)) &&
            getAfter(/databases/$(database)/documents/campaigns/$(campaignId)/members/$(request.auth.uid)).data.inviteCodeUsed == resource.data.inviteCode &&
            getAfter(/databases/$(database)/documents/campaigns/$(campaignId)/members/$(request.auth.uid)).data.role == 'player'
          )
        );

      allow delete: if isAuthenticated() && resource.data.storytellerId == request.auth.uid;

      // 4. Campaign Members
      match /members/{uid} {
        allow read: if isStoryteller(campaignId) || isCampaignMember(campaignId);

        allow create: if isAuthenticated() &&
          isValidMember(request.resource.data, uid) &&
          (
            // Storyteller can create/repair any valid member document in their campaign
            isStoryteller(campaignId) ||
            (
              uid == request.auth.uid &&
              request.resource.data.uid == request.auth.uid &&
              (
                // Storyteller creating their own initial member doc (supports same-batch campaign create)
                (
                  request.resource.data.role == 'storyteller' &&
                  existsAfter(/databases/$(database)/documents/campaigns/$(campaignId)) &&
                  getAfter(/databases/$(database)/documents/campaigns/$(campaignId)).data.storytellerId == request.auth.uid
                ) ||
                // Player joining via valid campaign invite code
                (
                  request.resource.data.role == 'player' &&
                  exists(/databases/$(database)/documents/campaigns/$(campaignId)) &&
                  ('inviteCodeUsed' in request.resource.data) &&
                  request.resource.data.inviteCodeUsed == get(/databases/$(database)/documents/campaigns/$(campaignId)).data.inviteCode
                )
              )
            )
          );

        allow update: if (isStoryteller(campaignId) || (isOwner(uid) && isCampaignMember(campaignId))) &&
          isValidMember(request.resource.data, uid) &&
          request.resource.data.diff(resource.data).affectedKeys().hasOnly(['displayName']) &&
          areImmutableFieldsUnchanged(['uid', 'email', 'role', 'inviteCodeUsed', 'joinedAt']);

        // Primary campaign owner updating another member's role
        allow update: if isAuthenticated() &&
          uid != request.auth.uid &&
          exists(/databases/$(database)/documents/campaigns/$(campaignId)) &&
          get(/databases/$(database)/documents/campaigns/$(campaignId)).data.storytellerId == request.auth.uid &&
          isValidMember(request.resource.data, uid) &&
          request.resource.data.role in ['player', 'storyteller'] &&
          request.resource.data.diff(resource.data).affectedKeys().hasOnly(['role']) &&
          areImmutableFieldsUnchanged(['uid', 'email', 'displayName', 'inviteCodeUsed', 'joinedAt']);

        allow delete: if (isStoryteller(campaignId) && uid != request.auth.uid) ||
          (isOwner(uid) && resource.data.role != 'storyteller');
      }

      // 5. Campaign Characters
      match /characters/{characterId} {
        allow read: if isStoryteller(campaignId) || isCampaignMember(campaignId);

        allow create: if (
            isStoryteller(campaignId) ||
            (isCampaignMember(campaignId) && request.resource.data.userId == request.auth.uid)
          ) &&
          isValidCharacter(request.resource.data, campaignId);

        allow update: if (
            (
              isStoryteller(campaignId) &&
              areImmutableFieldsUnchanged(['campaignId', 'createdAt']) &&
              request.resource.data.userId in get(/databases/$(database)/documents/campaigns/$(campaignId)).data.memberIds
            ) ||
            (
              isCampaignMember(campaignId) &&
              resource.data.userId == request.auth.uid &&
              areImmutableFieldsUnchanged(['campaignId', 'userId', 'createdAt'])
            )
          ) &&
          isValidCharacter(request.resource.data, campaignId);

        allow delete: if isStoryteller(campaignId) ||
          (isCampaignMember(campaignId) && resource.data.userId == request.auth.uid);
      }

      // 6. Storyteller-only Secrets (zero player access)
      match /secrets/{secretKey} {
        allow read: if isStoryteller(campaignId);
        allow create: if isStoryteller(campaignId) && isValidSecret(request.resource.data);
        allow update: if isStoryteller(campaignId) && isValidSecret(request.resource.data);
        allow delete: if isStoryteller(campaignId);
      }

      // 7. Discovered Documents & Evidence (shared clues + player/storyteller submissions)
      match /documents/{docId} {
        allow read: if isStoryteller(campaignId) ||
          (isCampaignMember(campaignId) &&
            (resource.data.isVisible == true || resource.data.submittedBy == request.auth.uid));

        allow create: if (
            isStoryteller(campaignId) ||
            (isCampaignMember(campaignId) && request.resource.data.submittedBy == request.auth.uid)
          ) &&
          isValidDocument(request.resource.data, campaignId);

        allow update: if (
            (
              isStoryteller(campaignId) &&
              areImmutableFieldsUnchanged(['campaignId', 'createdAt'])
            ) ||
            (
              isCampaignMember(campaignId) &&
              resource.data.submittedBy == request.auth.uid &&
              areImmutableFieldsUnchanged(['campaignId', 'submittedBy', 'createdAt'])
            )
          ) &&
          isValidDocument(request.resource.data, campaignId);

        allow delete: if isStoryteller(campaignId) ||
          (isCampaignMember(campaignId) && resource.data.submittedBy == request.auth.uid);
      }

      // 8. Campaign NPCs (Public/Partial Metadata - 3-state Fog of War)
      match /npcs/{npcId} {
        allow read: if isStoryteller(campaignId) ||
          (isCampaignMember(campaignId) &&
            resource.data.visibilityState in ['partial', 'revealed']);

        allow create: if isStoryteller(campaignId) &&
          request.resource.data.campaignId == campaignId &&
          isValidNpc(request.resource.data, campaignId);

        allow update: if isStoryteller(campaignId) &&
          areImmutableFieldsUnchanged(['campaignId', 'createdAt']) &&
          isValidNpc(request.resource.data, campaignId);

        allow delete: if isStoryteller(campaignId);
      }

      // 9. Campaign NPC Details (Database-enforced 3-state Fog of War)
      match /npcDetails/{npcId} {
        allow read: if isStoryteller(campaignId) ||
          (isCampaignMember(campaignId) &&
            exists(/databases/$(database)/documents/campaigns/$(campaignId)/npcs/$(npcId)) &&
            get(/databases/$(database)/documents/campaigns/$(campaignId)/npcs/$(npcId)).data.visibilityState == 'revealed');

        allow create: if isStoryteller(campaignId) &&
          isValidNpcDetail(request.resource.data, campaignId, npcId);

        allow update: if isStoryteller(campaignId) &&
          areImmutableFieldsUnchanged(['campaignId', 'npcId']) &&
          isValidNpcDetail(request.resource.data, campaignId, npcId);

        allow delete: if isStoryteller(campaignId);
      }

      // 10. Campaign Factions
      match /factions/{factionId} {
        allow read: if isStoryteller(campaignId) ||
          (isCampaignMember(campaignId) && resource.data.isVisible == true);

        allow create: if isStoryteller(campaignId) &&
          isValidFaction(request.resource.data, campaignId);

        allow update: if isStoryteller(campaignId) &&
          areImmutableFieldsUnchanged(['campaignId', 'createdAt']) &&
          isValidFaction(request.resource.data, campaignId);

        allow delete: if isStoryteller(campaignId);
      }

      // 11. Campaign Locations
      match /locations/{locationId} {
        allow read: if isStoryteller(campaignId) ||
          (isCampaignMember(campaignId) && resource.data.isVisible == true);

        allow create: if isStoryteller(campaignId) &&
          isValidLocation(request.resource.data, campaignId);

        allow update: if isStoryteller(campaignId) &&
          areImmutableFieldsUnchanged(['campaignId', 'createdAt']) &&
          isValidLocation(request.resource.data, campaignId);

        allow delete: if isStoryteller(campaignId);
      }

      // 12. Campaign Session Diary
      match /sessions/{sessionId} {
        allow read: if isStoryteller(campaignId) ||
          (isCampaignMember(campaignId) && resource.data.isPublished == true);

        allow create: if isStoryteller(campaignId) &&
          isValidSessionEntry(request.resource.data, campaignId);

        allow update: if isStoryteller(campaignId) &&
          areImmutableFieldsUnchanged(['campaignId', 'createdAt']) &&
          isValidSessionEntry(request.resource.data, campaignId);

        allow delete: if isStoryteller(campaignId);
      }

      // 13. Realtime Dice Logs (append-only for storyteller & campaign members; storyteller can delete)
      match /diceLogs/{rollId} {
        allow read: if isStoryteller(campaignId) || isCampaignMember(campaignId);

        allow create: if (isStoryteller(campaignId) || isCampaignMember(campaignId)) &&
          request.resource.data.campaignId == campaignId &&
          request.resource.data.rollerUid == request.auth.uid &&
          isValidDiceLog(request.resource.data, campaignId);

        allow update: if false;

        allow delete: if isStoryteller(campaignId);
      }

      // 14. Interactive Relations Graph Nodes
      match /relationNodes/{nodeId} {
        allow read: if isStoryteller(campaignId) ||
          (isCampaignMember(campaignId) && resource.data.isVisible == true);

        allow create: if isStoryteller(campaignId) &&
          isValidRelationNode(request.resource.data, campaignId);

        allow update: if isStoryteller(campaignId) &&
          areImmutableFieldsUnchanged(['campaignId']) &&
          isValidRelationNode(request.resource.data, campaignId);

        allow delete: if isStoryteller(campaignId);
      }

      // 15. Interactive Relations Graph Edges
      match /relations/{edgeId} {
        allow read: if isStoryteller(campaignId) ||
          (isCampaignMember(campaignId) && resource.data.isVisible == true);

        allow create: if isStoryteller(campaignId) &&
          isValidRelationEdge(request.resource.data, campaignId);

        allow update: if isStoryteller(campaignId) &&
          areImmutableFieldsUnchanged(['campaignId', 'createdAt']) &&
          isValidRelationEdge(request.resource.data, campaignId);

        allow delete: if isStoryteller(campaignId);
      }

      // 16. Unified Campaign Timeline Events
      match /timelineEvents/{eventId} {
        allow read: if isStoryteller(campaignId) ||
          (isCampaignMember(campaignId) && resource.data.isVisible == true);

        allow create: if isStoryteller(campaignId) &&
          isValidTimelineEvent(request.resource.data, campaignId);

        allow update: if isStoryteller(campaignId) &&
          areImmutableFieldsUnchanged(['campaignId', 'createdAt']) &&
          isValidTimelineEvent(request.resource.data, campaignId);

        allow delete: if isStoryteller(campaignId);
      }

      // 17. Live State (Spotlight & Initiative Tracker)
      match /liveState/{docId} {
        allow read: if isStoryteller(campaignId) || isCampaignMember(campaignId);

        allow create, update: if isStoryteller(campaignId) &&
          (
            (docId == 'spotlight' && isValidLiveSpotlight(request.resource.data)) ||
            (docId == 'initiative' && isValidLiveInitiative(request.resource.data))
          );

        allow delete: if isStoryteller(campaignId);
      }

      // 18. Campaign Tactical Map Config
      match /mapConfig/{configId} {
        allow read: if isStoryteller(campaignId) || isCampaignMember(campaignId);

        allow create, update: if isStoryteller(campaignId) &&
          configId == 'main' &&
          isValidMapConfig(request.resource.data);

        allow delete: if isStoryteller(campaignId);
      }

      // 18b. Campaign Tactical Map Fog of War
      match /mapFog/{fogId} {
        allow read: if isStoryteller(campaignId) || isCampaignMember(campaignId);

        allow create, update: if isStoryteller(campaignId) &&
          fogId == 'main' &&
          isValidMapFog(request.resource.data);

        allow delete: if isStoryteller(campaignId);
      }

      // 19. Campaign Tactical Map Pins
      match /mapPins/{pinId} {
        allow read: if isStoryteller(campaignId) ||
          (isCampaignMember(campaignId) &&
            resource.data.isVisible == true &&
            (!('isSecret' in resource.data) || resource.data.isSecret == false));

        allow create: if (isStoryteller(campaignId) && isValidMapPin(request.resource.data, campaignId)) ||
          (isCampaignMember(campaignId) &&
            isValidMapPin(request.resource.data, campaignId) &&
            request.resource.data.createdBy == request.auth.uid &&
            request.resource.data.isVisible == true &&
            (!('isSecret' in request.resource.data) || request.resource.data.isSecret == false) &&
            (!('visibilityMode' in request.resource.data) || request.resource.data.visibilityMode == 'fog_dependent'));

        allow update: if (isStoryteller(campaignId) &&
            areImmutableFieldsUnchanged(['campaignId', 'createdAt']) &&
            isValidMapPin(request.resource.data, campaignId)) ||
          (isCampaignMember(campaignId) &&
            resource.data.createdBy == request.auth.uid &&
            areImmutableFieldsUnchanged(['campaignId', 'createdAt', 'createdBy']) &&
            isValidMapPin(request.resource.data, campaignId) &&
            request.resource.data.isVisible == true &&
            (!('isSecret' in request.resource.data) || request.resource.data.isSecret == false) &&
            (!('visibilityMode' in request.resource.data) || request.resource.data.visibilityMode == 'fog_dependent'));

        allow delete: if isStoryteller(campaignId) ||
          (isCampaignMember(campaignId) && resource.data.createdBy == request.auth.uid);
      }

      // 20. Campaign Tactical Map Territory Zones
      match /mapZones/{zoneId} {
        allow read: if isStoryteller(campaignId) ||
          (isCampaignMember(campaignId) && resource.data.isVisible == true);

        allow create: if isStoryteller(campaignId) &&
          isValidMapZone(request.resource.data, campaignId);

        allow update: if isStoryteller(campaignId) &&
          areImmutableFieldsUnchanged(['campaignId', 'createdAt']) &&
          isValidMapZone(request.resource.data, campaignId);

        allow delete: if isStoryteller(campaignId);
      }

      // 20b. Campaign Tactical Map Territories
      match /mapTerritories/{territoryId} {
        allow read: if isStoryteller(campaignId) ||
          (isCampaignMember(campaignId) && resource.data.isVisible == true);

        allow create: if isStoryteller(campaignId) &&
          isValidMapZone(request.resource.data, campaignId);

        allow update: if isStoryteller(campaignId) &&
          areImmutableFieldsUnchanged(['campaignId', 'createdAt']) &&
          isValidMapZone(request.resource.data, campaignId);

        allow delete: if isStoryteller(campaignId);
      }

      // 21. Storyteller-only Secret Dice Logs (zero player access)
      match /secretDiceLogs/{rollId} {
        allow read, delete: if isStoryteller(campaignId);

        allow create: if isStoryteller(campaignId) &&
          request.resource.data.campaignId == campaignId &&
          request.resource.data.rollerUid == request.auth.uid &&
          isValidDiceLog(request.resource.data, campaignId);

        allow update: if false;
      }
    }

    // 22. Default deny all other paths
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
````
