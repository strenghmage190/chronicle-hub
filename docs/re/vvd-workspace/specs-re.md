# Reverse Engineering Spec — `vvd.world` Studio Workspace (Editor, Timeline, Quill, Wiki & Map)

**Escopo analisado (sessão autenticada, somente leitura):**
- **Editor / Sidebar / Tools:** `https://vvd.world/worlds/87528c/editor?t=...`
- **Timeline:** `https://vvd.world/worlds/87528c/editor?doc=...&t=...`
- **Quill (Lista + Editor 3 Painéis):** `https://vvd.world/worlds/87528c/quill` e `/quill/5c3113`
- **Wiki Portal & Map Editor:** capturados nos prints enviados da sessão ativa (`aasdasd`).

---

## 1. Shell Global ("App-OS" Espacial)

O workspace logado do `vvd.world` abandona o padrão de dashboard SaaS tradicional e adota uma metáfora de **sistema operacional de criação**:

- **Fundo Atmosférico + Molduras Translúcidas:**
  - Fundo base em gradiente espresso/âmbar escuro desfocado (`#140e09` → `#241a11`), criando profundidade quente sem competir com o conteúdo.
  - Painéis e canvas ficam dentro de molduras arredondadas (`border-radius: 16px`, `padding: 6px` de respiro da viewport) com bordas hairline (`rgb(255 245 232 / 0.11)`).
- **Top Tab Bar Ultra-Fina (`--tab-bar-height: 1.875rem` a `2.25rem`):**
  - Esquerda: logo `vvd`, seletor de mundo (`aasdasd v`), ícones de modo (`Mundo`, `Quill`, `Wiki`), abas de documentos abertos (`Timeline`, `Map`, `+ Nova aba`).
  - Direita: ações utilitárias compactas (`Instalar aplicativo` / `Feedback`, `Rádio` ambiente, relógio ao vivo).
- **Left Rail Colapsável (`40px` ↔ `264px`):**
  - **Estado recolhido:** rail vertical de `40px` com ícones dos documentos abertos e `+` (`Ferramentas`) na base.
  - **Estado expandido:** drawer flutuante com barra de busca + filtro embutida (`Pesquisar documentos...`), `Nova pasta`, `Fechar barra lateral`, árvore limpa de documentos (`New Map`, `New Timeline`, `+ Novo documento`) e **Quick-Create Dock** fixo no rodapé (`Cartão/NPC`, `Mapa`, `Tela`, `Linha do tempo`, `Árvore de relações`, `Mais`).

---

## 2. Timeline (`New Timeline`)

- **Canvas Dot-Grid:** Fundo escuro translúcido com grade de pontos sutil e header mínimo flutuante:
  - Topo-esquerdo: seletor/renomeação do documento (`New Timeline v`).
  - Topo-direito: `Tutorial`, menu `...`, pop-out para nova aba e fechar (`×`).
- **Eixo Horizontal & Zoom:**
  - Linha temporal horizontal (`1500`–`1900`, marcas principais a cada 50 anos e subdivisões menores).
  - Pílula vertical flutuante à direita (`Mais zoom`, `Menos zoom`, `Ajustar`).
- **Dock Inferior Centralizado:**
  - Barra de vidro flutuante com toggle de cursor (`Selecionar` / `Mover`), `+ Adicionar`, `Filtrar`, `Configurações` e seletor segmentado `Linha do tempo` vs `Visualização em calendário`.

---

## 3. Quill (Lista de Histórias & Editor em 3 Painéis)

- **Lista (`Minhas Histórias`):**
  - Título serifado (`Eczar`) centralizado, barra de busca em pílula (`Encontrar uma história`) ao lado do CTA ocre/dourado (`+ Nova História`), linha de filtro/ordenação (`Todas 1` · `Edição mais recente primeiro`) e cards em proporção de capa de livro.
- **Editor de Capítulos (3 Painéis Colapsáveis):**
  1. **Sidebar Esquerda (Capítulos):** Botão voltar (`Minhas histórias`), capa + título da obra (`1 capítulo`), lista numerada em algarismos romanos (`I Chapter 1`) e `+ Novo capítulo` fixo na base. Recolhe para um rail estreito com `I` e `+`.
  2. **Canvas Central (Manuscrito):**
     - Barra superior discreta: seletor de rascunho (`Draft 1 v`) à esquerda; `...`, `Focar` (recolhe ambas as sidebars) e `×` à direita.
     - Cabeçalho editorial em serifa com divisor ornamental curvo em SVG e slot tracejado `Adicionar uma imagem de cabeçalho`.
     - Barra flutuante de formatação (`Parágrafo`, `B I U`, listas, citação, alinhamento, quebra de cena, imagem, timer de foco).
     - Dock inferior flutuante `Controles do capítulo` (`Editando v | Editar | Som | Estilo | Publicar`).
  3. **Inspetor Direito (Contexto Vivo):**
     - Abas superiores por ícone (`Início`, `Rascunhos`, `Planejador`) + `+` (`Abrir outra coisa`).
     - 3 cartões empilhados: **`Neste capítulo`** (lista automaticamente as cartas/entidades citadas no texto), **`Mood board`** (área dot-grid para referências visuais) e **`Notas do capítulo`**.

---

## 4. Wiki Portal & Map Editor

- **Wiki Portal (Separação Modo Editor vs Modo Leitor):**
  - Dentro do mesmo shell escuro, a Wiki renderiza um **cartão de pergaminho claro (`#f4efe2`)** com tinta escura (`#221b14`), simulando um portal público de enciclopédia.
  - Layout assimétrico em 2 colunas: carrossel `Featured Cards` (`<` `>` + `Change Featured Cards`) à esquerda; banner, título serifado, busca, `Edit Layout` e grade de cards à direita.
  - Barra flutuante inferior: `Customize | Desktop / Tablet / Mobile | Publish`, permitindo testar responsividade na hora.
- **Map Editor:**
  - ~95% da área útil para o canvas do mapa, com dock inferior flutuante em 2 níveis (seletor de biomas/terrenos em cima, ferramentas `Select`, `Pan`, `Eraser`, `Biome`, `Elevation`, `Rivers`, `Path`, `Place`, `Zone`, `Label`, `Pencil`, `Layers` embaixo) e slider vertical `3D / Zoom` à direita.

---

## 5. Plano de Inspiração para o Chronicle Hub

Adaptações diretas que elevam a organização do **Chronicle Hub** preservando a identidade visual de **Vampiro V5 (Noir-Punk)** e **Etmos (Lambe-lambe)** descrita em `DESIGN.md`:

1. **`src/components/diary/DiaryHub.tsx` + `src/lib/wiki/mentions.ts` ← Quill 3-Pane Studio + `"Neste capítulo"`:**
   - Adicionar modo **Estúdio de Sessão/Diário** em 3 painéis colapsáveis: lista de sessões/capítulos à esquerda, canvas editorial limpo com botão **Focar** no centro, e painel direito **"Nesta sessão"** usando `mentions.ts` (que já existe no projeto) para listar em tempo real todos os `@NPC`, `@Facção` e `@Local` citados no texto, junto de notas rápidas do Narrador.
2. **`src/components/diary/DiaryHub.tsx` (Eventos) ← Timeline Flutuante:**
   - Além da lista vertical, oferecer visualização em **eixo horizontal com zoom** e dock flutuante inferior alternando `Linha do tempo` ↔ `Lista/Calendário`, útil para crônicas longas de V5 e arcos de Etmos.
3. **`src/components/wiki/{NpcsHub,FactionsHub,LocationsHub,RelationsHub}.tsx` + `DocumentsHub.tsx` ← Rail Colapsável + Quick-Create Dock + Preview do Jogador:**
   - Unificar a navegação da Wiki num rail esquerdo colapsável com busca instantânea + dock de criação rápida no rodapé (`NPC`, `Facção`, `Local`, `Documento`, `Grafo`).
   - Adotar o padrão de **Preview do Portal (Desktop/Mobile)** para o Mestre validar rapidamente o que a **Névoa de Guerra** revela ou oculta aos jogadores.
4. **`src/components/map/TerritoryMapHub.tsx` ← Dock Flutuante em 2 Níveis + Rail Vertical:**
   - Maximizar a área útil do Leaflet (>90% da tela), agrupando ferramentas de desenho/território/pins em pílulas inferiores translúcidas e deixando zoom/camadas de névoa em uma pílula vertical compacta à direita.
