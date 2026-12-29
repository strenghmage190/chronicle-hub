# Design Doc Mestre — Roadmap Completo do Chronicle Hub (6 Sistemas & Site)

**Data:** 2026-12-29  
**Branch de planejamento:** `docs/roadmap-geral` (a partir de `main` em `6e3c6f63`)  
**Status:** Aprovado — planos executáveis gerados em `docs/superpowers/plans/`

---

## 1. Intenção e o Porquê

O **Chronicle Hub** já possui motores de regras sólidos, sincronização em tempo real no Firestore e referências visuais autorais fortes em partes específicas do produto — especialmente **Contos da Vigília** (`src/components/character/ordem-gamma-sheet.css`, 1.172 linhas, com texturas locais, espiral tripla, cor por perfil e selo), **O Abraço** de Vampiro V5, **Carta Viva** de Beyonders, **Refúgio e Prancha Anatômica** de Assimilação e **Mural/Grimório** de Etmos.

Porém, o site ainda apresenta **desigualdade visual e estrutural** entre sistemas, edições e superfícies secundárias:
- **Ordem Paranormal:** a edição **Vigília (Gamma)** é rica e tátil, mas **Arquivo (Ordem Normal)** e **Renascimento Legado** hoje mudam praticamente apenas a cor (`--accent: #ffcf42` em `src/components/character/ordem-live-dossier.css`) sem materialidade ou geometria própria. Na criação de personagem, `arquivo` abre em modal (`OrdemWizardSteps.tsx`), enquanto `vigilia` e `legado` caem em um formulário cru (`src/components/character/wizard/VariantWizard.tsx`, 155 linhas + `ordem-creation.css`, 45 linhas). A ficha coletiva usa `TeamGroupSheet.tsx` genérico.
- **Vampiro V20:** herda o tema `crimson-gothic` do V5 em vez de sua identidade prevista no `DESIGN.md` (Mármore Esmeralda & Ouro Antigo); embora `V20CharacterSheet.tsx` já use `SheetCockpitLayout`, seu CSS e layout ainda precisam de refinamento e re-tematização, o wizard ainda é compartilhado com V5, e faltam Escudo do Narrador dedicado e bandeja d10 estilizada.
- **Beyonders e Etmos:** ainda usam `TeamGroupSheet.tsx` genérico para **Organização / Clube de Tarô** e **Santuário**, e têm superfícies compartilhadas (Compêndio, Wiki, Mapa, Diário/Cronologia) ainda neutras. Etmos e Assimilação ainda abrem criação em modal em vez de página inteira (`/c/[campaignId]/characters/new`).
- **Infraestrutura e Produção:** `main` local está **103 commits** à frente de `origin/main` (com alterações pendentes em `firestore.rules` e `firestore.indexes.json`), há **7 worktrees/branches ativos** fora da `main`, ativos com metadados de IA pendentes na Operação Zero IA, cobertura de `npm run test:visual` restrita a Ordem Paranormal, rotas acima de 500 kB JS gzipped e extensões planejadas não implementadas.

O objetivo deste documento é alinhar o roadmap completo do site nos **6 sistemas temáticos** (`ordem_paranormal` nas 3 edições, `vtm_v5`, `vtm_v20`, `assimilacao`, `beyonders`, `etmos`) para executá-lo em ondas ordenadas, sem conflitos de merge e sem regressões.

**Diretriz estética central:** a **Ficha do Jogador** e o **Escudo do Mestre** são as âncoras visuais de cada sistema. Criação de personagem, ficha coletiva, bandeja de dados, compêndio, wiki, mapa e diário devem herdar diretamente a mesma linguagem material, tipográfica e tátil da ficha e do escudo daquele RPG.

---

## 2. Escopo: Metas, Não-Metas e Anti-Metas

### Metas
1. **Integrar e publicar o que já está pronto:** mesclar os 7 worktrees/branches ativos na `main`, corrigir a inconsistência `mapZones` vs `mapTerritories` e publicar `main` + `firestore.rules` + `firestore.indexes.json`.
2. **Ordem Paranormal no nível da Vigília nas 3 edições:** criação em página inteira para Arquivo, Vigília e Legado; identidade material/geométrica própria para Arquivo e Legado na ficha e no Escudo; fechamento das pendências de `SystemRulesShield`; ficha coletiva autoral (**Base & Equipe**) e skin própria no Mundo (`ordem-world.css`).
3. **Fechamento criativo de V5, Assimilação, Beyonders e Etmos:** fichas coletivas autorais (**Clube de Tarô / Organização** e **Santuário**), criação em página inteira para Assimilação e Etmos, e skins autorais nas superfícies ainda neutras (Compêndio, Wiki, Mapa, Diário/Cronologia e Minifichas).
4. **Vampiro V20 autoral:** tema/paleta Mármore Esmeralda & Ouro Antigo, refinamento e re-tematização de `V20CharacterSheet.tsx` no `SheetCockpitLayout`, ritual de criação próprio em página inteira, Escudo do Narrador dedicado (`V20Desk.tsx`), bandeja d10 estilizada e skins de Compêndio/Wiki/Mapa/Diário/Coterie.
5. **Produção, qualidade e extensões:** Operação Zero IA, `npm run test:visual` cobrindo os 6 sistemas, redução de bundle >500 kB, hardening de segurança/produção, Compêndio dinâmico no Firestore + `Ctrl+K`, e extensões opcionais priorizadas.

### Não-Metas (fora de escopo neste ciclo)
- **Sistema Livre (`generic`):** reservado explicitamente pelo usuário para um projeto próprio futuro. Não alterar o design, CSS (`generic-sheet.css`), wizard (`GenericWizardSteps.tsx`), Escudo ou ficha coletiva de `generic` — apenas preservar compatibilidade caso algum ajuste toque o núcleo compartilhado (`SystemCharacterSheet.tsx`, `SheetCockpitLayout.tsx`, `SessionDashboard.tsx`).
- **Reescrita de motores de regras já auditados:** não alterar fórmulas validadas de Etmos, Vigília Gamma, V5, Beyonders ou Assimilação; corrigir apenas divergências já catalogadas (tabelas de `SystemRulesShield.tsx` em Ordem e `mapZones` vs `mapTerritories`).

### Anti-Metas (critérios de reprovação)
- **"Só mudar cor":** variar `--accent` sem alterar materialidade, textura, geometria, ornamento SVG ou gesto (especialmente entre Arquivo / Vigília / Legado e entre V5 / V20).
- **Violação das proibições do `DESIGN.md`:**
  - Ordem Paranormal com estética de terminal CRT/Matrix ou controles escuros residuais no papel manila;
  - Vampiro V20 usando rosa ou carmesim de V5 (`#110b0d`, `#9f1239`) em abas e bordas;
  - Etmos com pergaminho europeu, ouro universal, retícula sobre texto ou grau automático por contagem de palavras;
  - Assimilação com azul elétrico, ciano sci-fi, `emerald-*` ou brilho neon;
  - Beyonders com verde Bootstrap `#28a745` ou botões vermelho-vivo fora de alertas.
- **Regressão de acessibilidade, foco ou privacidade:** quebrar modo foco (`data-fx="off"`), `prefers-reduced-motion`, responsividade a `320 px`/`375 px`, alvos de toque de `44 px`, compatibilidade com fichas/campanhas antigas sem novos campos, ou vazar dados privados (notas secretas, pistas ocultas, fichas privadas, bilhetes) em projeções, `/tv` ou exportações.
- **Imagens de IA:** adicionar ou manter novas artes geradas por IA em vez de acervo humano/domínio público verificado (Operação Zero IA).

---

## 3. Restrições Técnicas e de Processo

- **Stack:** Next.js 15 (`App Router`), React 19, TypeScript 5.9, Tailwind 4 + CSS dedicado por sistema, Firebase/Firestore, Leaflet 1.9.4, `@xyflow/react` 13, Vitest 3 e Playwright (`tests/visual/`).
- **Contrato visual e skills:** toda alteração de UI/CSS deve consultar `DESIGN.md`, `docs/veu/acervo.md`, `docs/veu/livros.md` e seguir as skills `chronicle-devkit`, `chronicle-ui`, `chronicle-craft`, `rpg-art-direction`, `rpg-motion-juice` e `rpg-media-pipeline`. Peças novas devem passar pela bancada `/devkit` (`src/components/devkit/ChronicleDevKit.tsx` / `OrdemLab.tsx`) nos estados Normal, Texto Longo, Vazio, Desabilitado e Alerta Crítico antes de integrar às telas de campanha.
- **QA comum obrigatório em cada entrega:**
  1. Troca rápida `A → B → A` com respostas fora de ordem (preservando rascunhos e limpando assinaturas);
  2. Contas distintas (Jogador, Mestre e Co-Mestre) verificando permissão e recusa no emulador Firestore;
  3. Compatibilidade com fichas e campanhas antigas (campos opcionais ausentes, zeros e opções desligadas);
  4. `npm run verify` (passando arquivos afetados explícitos quando aplicável), `npm run test:visual` para mudanças visuais e `npm run build` em mudanças de rota/bundle;
  5. Validação visual em `375 px` (`320 px` onde aplicável) e `1280 px` (`1440×900`).
- **Git:** sempre trabalhar em branches derivadas da `main`, com commits atômicos por etapa concluída.

---

## 4. Abordagens Consideradas e Decisão

| Abordagem | Descrição | Trade-off | Decisão |
|---|---|---|---|
| **A · Plano Mestre em 5 Ondas + planos executáveis por módulo** | Onda 0 (merges + deploy) → Onda 1 (Ordem 3 edições) → Onda 2 (fechamento V5/Assimilação/Beyonders/Etmos) → Onda 3 (V20 autoral) → Onda 4 (produção + extensões). | Cobre o site inteiro na ordem que evita conflito de merge entre worktrees e mantém cada plano pequeno e verificável. | **Escolhida** |
| **B · Só CSS criativo & criação dos 6 sistemas** | Pular Onda 0 e Onda 4 para atacar direto wizards e CSS. | Alto risco de conflito com as 7 branches abertas e mantém `origin/main` e `firestore.rules` defasados em 103+ commits. | Descartada |
| **C · Vertical 1 sistema por vez até 100%** | Fechar Ordem inteiro, depois V5 inteiro, depois Etmos, etc., deixando infra comum para o fim. | Entrega cada sistema isolado mais rápido, mas atrasa a base compartilhada de criação em página inteira e a publicação da `main`. | Descartada |

### Decisões Padrão Adotadas pelo Time (sujeitas à revisão do usuário)
- **Ordem das ondas:** Onda 0 antes de qualquer CSS novo para zerar conflitos de merge dos 7 worktrees; Ordem na Onda 1 por ser a maior lacuna apontada; V20 em onda própria (Onda 3) por exigir tema, cockpit, wizard e escudo próprios.
- **Divisão da Onda 4:** separada em **4A (Produção & Qualidade)** e **4B (Compêndio Dinâmico & Extensões)** para que melhorias de segurança, Zero IA, bundle e testes visuais não fiquem bloqueadas por features novas.
- **Prioridade das extensões na Onda 4B:** (1) Backlinks `[[Nome]]` na Wiki/Diário respeitando Névoa de Guerra; (2) Exportação editorial em PDF temático; (3) Overlay OBS + Ponte Discord. Os itens de segunda leva (Palco de cena 2,5D, Sussurros sensoriais, PWA offline-first e Copiloto do Mestre) ficam **fora dos planos executáveis deste ciclo** (sem antecipar hooks arquiteturais agora).
- **Arquitetura do PDF temático (Onda 4B):** adotar exportação editorial client-side via folhas `@media print` dedicadas por sistema (zero custo de servidor e zero impacto de bundle), em vez de geração server-side com headless Chromium.
- **Cobertura do Compêndio Firestore e `Ctrl+K` (Onda 4B):** normalizar e indexar os **6 sistemas temáticos** (`vtm_v5`, `vtm_v20`, `ordem_paranormal`, `assimilacao`, `beyonders`, `etmos`), deixando `generic` fora por ora para manter alinhamento com o escopo do roadmap.
- **Operação Zero IA (Onda 4A):** substituir imediatamente as ~6 imagens sinalizadas com IA (`public/images/auth-backdrop.jpg`, `public/images/campaign-banner.jpg`, `public/landing/assets/*`) usando domínio público/acervo próprio verificado, e manter trilha incremental de proveniência para `docs/auditoria-imagens.csv` sem bloquear a entrega.
- **Homologação & Segurança (Onda 0 / 4A):** validar regras no emulador local do Firestore; aplicar CSP primeiro em `Report-Only` e habilitar App Check enforcement somente com `NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY` e origens externas confirmadas no ambiente publicado.
- **Identificador de tema do V20:** adotar `emerald-codex` (ou escopo equivalente em `src/lib/systems/catalog.ts` e `src/styles/tokens-themes.css`) mantendo compatibilidade de leitura com campanhas V20 antigas salvas com `crimson-gothic` (migração visual automática para V20 ou preservação explícita de escolha manual do usuário — detalhe fechado no plano da Onda 3).

---

## 5. Mapa Completo das 5 Ondas

### Onda 0 — Integração dos Worktrees & Publicação da `main`
**Objetivo:** Unificar na `main` o trabalho pendente dos worktrees ativos, resolver o bug conhecido de mapa e sincronizar código + regras/índices do Firestore com produção.

- **Auditoria dos 7 worktrees:**
  - **Integrado na Onda 0:** `codex/desktop-auth` (`7d115d16`, merge limpo);
  - **Já integrados/superados na `main` (não mesclar para evitar regressão):** `codex/chronicle-svg` (`2bd0147e`), `codex/v5-compacta` (`6f7774bc`), `codex/controles-grade-hex` (`ae4b7882`), `codex/assim-cinco-ajustes` (`60dc01c2`) e `codex/beyonders-poderes-local` (`a52e9ca7`);
  - **Reservado para checagem pontual na Onda 2:** `codex/etmos-npcs` (`4ed738f8`, conflita em `etmos-desk.css`).
- **Correção de inconsistência catalogada:** alinhar `mapZones` vs `mapTerritories` no backup privado de `src/lib/firebase/campaigns.ts` via `mergeCampaignMapZones` (mantendo `sharedChronicle.ts` omitindo ambos pela política da Névoa de Guerra).
- **Publicação:** rodar `npm run verify`, testes no emulador Firestore e `npm run build`; publicar `firestore.rules` (+69 linhas desde `origin/main`) e `firestore.indexes.json` (+8 linhas, incluindo `gmLetters` e `playerWhispers`) e enviar `main` para `origin/main`.
- **Critério de aceite:** `main` e `origin/main` sincronizadas, zero worktrees pendentes com código não integrado, `verify` e `build` verdes.

---

### Onda 1 — Ordem Paranormal 100% (3 Edições no Nível da Vigília)
**Objetivo:** Equiparar **Arquivo (Ordem Normal)** e **Renascimento Legado** à riqueza tátil de **Contos da Vigília**, dar criação em página inteira às 3 edições e substituir o `TeamGroupSheet` genérico.

#### Sub-onda 1A — Criação de Personagem em Página Inteira (3 Edições)
- **Rota compartilhada (`src/app/c/[campaignId]/characters/new/page.tsx` e `src/components/character/CharacterCreationWizard.tsx`):** habilitar `ordem_paranormal` no fluxo em página inteira via `useCreationButton` (mantendo abertura compatível quando acionada por atalho com `?modo=rapida`).
- **Arquivo (`OrdemWizardSteps.tsx`):** adaptar para `presentation="page"` preservando o dossiê físico, `OrdemPentagramSvg` e `OrdemCredentialCutIn`.
- **Substituição do `VariantWizard.tsx` (155L / `ordem-creation.css` 45L):** criar experiências autorais separadas por edição usando `WizardShell`:
  - **Vigília (Playtest Gamma):** paleta preta/manila + `--gamma-brass` + cor reativa do Perfil (`Analista`, `Executor`, `Vigilante`), escolha visual das 10 vocações, distribuição de dados na espiral tripla, seleção de perícias/armas e credencial com retrato/câmera.
  - **Renascimento Legado:** identidade preto-fosco + amarelo-sinalização + cortes chanfrados/fita de contenção, fluxo guiado por Origem, Trilha Renascida, NEX, atributos/perícias e arsenal inicial do Legado.

#### Sub-onda 1B — Materialidade de Arquivo & Legado, Escudo, Base & Mundo
- **Ficha Arquivo (`ordem-arquivo-sheet.css` / `ordem-live-dossier.css`):** pasta física da Ordo Realitas (manila / ardósia investigativa com textura real, grampos, abas de dossiê, carimbo vermelho de protocolo e moldura reativa ao Elemento de afinidade — Sangue, Morte, Conhecimento, Energia, Medo — por símbolo, textura e forma, sem CRT).
- **Ficha Legado (`ordem-legado-sheet.css`):** geometria e ornamentos SVG próprios (cortes angulares de fita de contenção, selos de trilha/multi-trilha e pactos, cabeçalho e medidores com linguagem própria, eliminando a troca isolada de `--accent: #ffcf42`).
- **Escudo de Ordem (`OrdemLiveShield.tsx`, `OrdemDesk.tsx`, `ordem-desk.css`, `ordem-session.css`):**
  - Diferenciação material real entre Arquivo, Vigília e Legado na mesa do Mestre;
  - Fechar pendências abertas de `docs/superpowers/plans/2026-12-27-escudo-ordem-implementacao.md`: substituir tabelas fixas de `SystemRulesShield.tsx` por consultas dinâmicas da edição com teste de divergência (ex.: NEX 99% 19 vs 20 PE, Sangrando, DTs) e validar no emulador o fluxo de permissão de Membrana/bilhetes.
- **Ficha Coletiva (`src/components/group/OrdemGroupSheet.tsx`):** substituir `TeamGroupSheet` para `ordem_paranormal` com **Base da Ordo Realitas & Equipe** (patente da equipe, estoque/arsenal compartilhado, operações ativas e agentes vinculados).
- **Mundo (`src/components/wiki/ordem-world.css`):** expandir das atuais 78 linhas para estilizar Wiki (dossiês de NPCs/Facções/Locais com pasta e carimbo), Diário/Cronologia e Compêndio respeitando a edição ativa da campanha.

---

### Onda 2 — Fechamento Criativo de V5, Assimilação, Beyonders e Etmos
**Objetivo:** Eliminar as fichas coletivas genéricas restantes, levar a criação de todos os sistemas temáticos para página inteira e fechar skins nas superfícies compartilhadas ainda neutras.

#### Sub-onda 2A — Fichas Coletivas Autorais
- **Beyonders (`src/components/group/BeyondersGroupSheet.tsx` + CSS):** **Organização / Clube de Tarô** em estética vitoriana/latão/névoa cinza — assentos com codinomes e arcanos, sede, recursos/artefatos coletivos, registros de oração/reunião e membros com medalhões de Caminho.
- **Etmos (`src/components/group/EtmosGroupSheet.tsx` + CSS):** **Santuário** em estética lambe-lambe/cordel/estêncil — rank do Santuário, portais e encantamentos locais, reservas e oradores vinculados.

#### Sub-onda 2B — Criação em Página Inteira & Skins de Superfícies Neutras
- **Criação em página inteira (`/c/[campaignId]/characters/new`):** habilitar `assimilacao` (reaproveitando `AssimilacaoScenes`/bancada) e `etmos` (reaproveitando `BrasilVerso`, O Becão, Encruzilhada e Cartaz do Orador).
- **Skins de superfícies ainda neutras:**
  - **Etmos:** skin do Compêndio (cartas e receitas em cordel/mural), Mapa, Diário/Cronologia e enriquecimento visual de `EtmosMiniSheet.tsx` (hoje 87 linhas).
  - **Beyonders:** skins de Compêndio, Wiki (dossiês vitorianos com medalhões), Mapa e Diário/Cronologia.
  - **Vampiro V5:** skins de Wiki (dossiês SchreckNET), Diário de Sangue e acabamento integrado após merge de `codex/v5-compacta` e `codex/controles-grade-hex`.
  - **Assimilação:** skins de Wiki, Diário/Cronologia e Documentos (diário de campo, fita crepe, nanquim) integradas após merge de `codex/assim-cinco-ajustes`.

---

### Onda 3 — Vampiro V20 Autoral (Mármore Esmeralda & Ouro Antigo)
**Objetivo:** Transformar Vampiro V20 em um sistema visualmente completo e inconfundível, seguindo `DESIGN.md` (**mármore esmeralda, folha de ouro antigo, ankh, filigrana dourada, relevo de capa e rubi restrito às gotas de sangue**), sem herdar o carmesim do V5.

- **Tema e tokens:** criar tema/paleta dedicada `emerald-codex` em `src/lib/systems/catalog.ts` e `src/styles/tokens-themes.css` (fundo esmeralda profundo, superfície mármore escuro, ouro antigo para filigrana e rubi exclusivo para sangue).
- **Ficha no cockpit moderno:** refinar e re-tematizar `src/components/character/V20CharacterSheet.tsx` (que já utiliza `SheetCockpitLayout.tsx`), evoluindo `v20-codex-sheet.css` com trilha de 7 níveis de vitalidade, parada de sangue por Geração, Virtudes, 30 Habilidades, 13 Clãs clássicos e navegação mobile.
- **Criação em página inteira:** extrair o fluxo V20 de `VampireWizardSteps.tsx` para um ritual próprio em `/c/[campaignId]/characters/new` (**Códice do Abraço V20**: prioridades `7/5/3` e `13/9/5`, Natureza/Comportamento, Clã, Disciplinas, Antecedentes, Qualidades/Defeitos).
- **Escudo do Narrador V20 (`src/components/storyteller/V20Desk.tsx` + CSS):** substituir o fallback genérico em `SessionDashboard.tsx` por escudo próprio (parada de sangue, trilha de 7 níveis com penalidades, Frenesi/Rötschreck, tabelas clássicas por Geração e `V20MiniSheet.tsx` integrada).
- **Bandeja e superfícies:** estilizar bandeja d10 V20 (dificuldade variável, falha crítica, gasto de Força de Vontade) e aplicar a identidade Mármore Esmeralda & Ouro ao Compêndio, Wiki, Mapa, Diário e `VampireGroupSheet.tsx` (Coterie V20).

---

### Onda 4 — Produção, Qualidade & Extensões do Site

#### Sub-onda 4A — Produção & Qualidade
- **Operação Zero IA (`docs/auditoria-imagens.md`):** substituir `public/images/auth-backdrop.jpg`, `public/images/campaign-banner.jpg` e `public/landing/assets/*` por ativos humanos/domínio público verificados; consolidar registro de proveniência em `docs/auditoria-imagens.csv`.
- **Regressão visual (`tests/visual/`):** expandir a suíte Operação Névoa para cobrir os **6 sistemas** em `1440×900` (`1280`) e `390×844` (`375`), incluindo modo foco e texto longo.
- **Performance (`docs/performance-2026-12-12.md`):** reduzir JS inicial das rotas acima de 500 kB (`/c/[campaignId]`, `/map`, `/session`) via lazy loading por sistema e limitar escopo da busca global.
- **Hardening de produção (`docs/revisao-seguranca-2026-12-12.md`):** validar App Check em homologação/produção, fechar matriz ponta a ponta de visibilidade (TV, OBS, caches, exportações, Co-Mestre) e avançar CSP de relatório para enforcement.

#### Sub-onda 4B — Compêndio Dinâmico & Extensões Opcionais
- **Compêndio no Firestore (`docs/compendium-database-plan.md` Fases 2–3):** coleções `compendium_entries` e `campaigns/{id}/compendium`, hook `useCampaignCompendium` com fallback local, script idempotente de seed e busca rápida `Ctrl+K` unificada (compêndio + NPCs/Locais/Documentos).
- **Extensões opcionais por campanha (`docs/sistemas-e-extensoes.md`), em ordem de prioridade:**
  1. Backlinks `[[Nome]]` na Wiki e Diário respeitando a Névoa de Guerra;
  2. Exportação editorial em PDF temático por sistema (conferindo visibilidade pública vs privada);
  3. Overlay OBS dedicado (perspectiva de espectador) e Ponte Discord (webhook no servidor);
  4. Segunda leva (sob demanda): Palco de cena 2,5D, Sussurros sensoriais, PWA offline-first e Copiloto do Mestre com chave própria.

---

## 6. O que Fica a Cargo dos Planos Executáveis (`writing-plans`)

Após a aprovação deste Design Doc, cada onda (ou sub-onda) receberá um plano próprio em `docs/superpowers/plans/YYYY-MM-DD-<onda>.md` contendo:
- Caminhos exatos de criação/edição, assinaturas TypeScript e estrutura de CSS;
- Testes unitários/regras/visuais (TDD) e prévia no `/devkit` antes da integração;
- Passos de verificação (`npm run verify`, emulador Firestore, `test:visual`, `npm run build`) e commits atômicos.

Detalhes internos de implementação — como traçados específicos de SVG, nomes de classes CSS locais, organização interna de hooks e ordem de micro-tarefas dentro de cada sub-onda — ficam a cargo de cada plano executável e do implementador, respeitando as restrições e anti-metas acima.
