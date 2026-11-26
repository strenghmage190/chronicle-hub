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
