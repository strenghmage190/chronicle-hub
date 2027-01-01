# Chronicle Hub · Contrato de interface

**Workflow obrigatório de UI**

1. Leia este contrato antes de alterar TSX ou CSS.
2. Consulte a seção 5 antes de criar um componente. Antes de escrever CSS para uma peça nova ou redesenhada, siga [Do acervo à interface](docs/veu/acervo.md). Confira primeiro [assets.ts](src/app/devkit/assets.ts), depois estude uma referência externa e implemente o gesto em CSS ou SVG próprio.
3. Para criar ou redesenhar uma tela, consulte o [Atlas do Véu](docs/veu/README.md) e as [obras de referência](docs/veu/obras.md). Use apenas referências de autoria humana verificável. Exclua imagens geradas por IA também dos estudos e protótipos. Valide a composição na tela real a 1280 e 375 px. Use o DevKit como bancada técnica para testar componentes em Normal, Texto Longo, Vazio, Desabilitado e Alerta Crítico quando houver preview.
4. Rode `npx vitest run src/lib/designGuard.test.ts` e `npm run typecheck`.

## 1. Quatro shells oficiais

| Tarefa | Shell | Composição |
|---|---|---|
| Editar uma ficha | `src/components/character/shared/SheetCockpitLayout.tsx` | Distribua vitais, área central e perícias pelas três regiões. |
| Consultar o acervo | `src/components/wiki/studio/WorldSplitWorkspace.tsx` | Mantenha a seleção na lista enquanto o leitor examina o verbete. |
| Conduzir um combate | Master-detail C.R.I.S.; consulte `src/components/storyteller/beyonders/BeyondersCombatArena.tsx` | Separe ordem de iniciativa, inspetor do combatente e feed da cena. |
| Criar um personagem | `src/components/character/wizard/WizardShell.tsx` ou `packages/beyonders-sheet/components/pages/CharacterCreationWizard.tsx` | Mostre o ato atual, o resumo e as ações de avanço em tela cheia. |

Use a seção Camadas e shells de `/devkit` para conferir as regiões. A ficha V5 usa o espaço de estado do cabeçalho do `SheetCockpitLayout` para manter a Fome visível em todas as abas móveis.
Na ficha V5, apresente cada poder com `PowerAccordionRow` em uma coluna. Mantenha nível, custo e rolagem na linha fechada. Abra a descrição, a parada e o amálgama pelo nome.
Modele edições e ações no componente que já atende a ficha.
Na galeria, forneça valores e callbacks locais para o mesmo componente.

## 2. Tipografia obrigatória

| Papel | Use | Aplicação |
|---|---|---|
| Título e nome próprio | `.font-display` | Herde a voz do tema. Use Cinzel na inscrição ritual e Fraunces na voz editorial. |
| Controles e instruções | `font-sans` | Inter, carregada pelo layout raiz. |
| Rolagens, reservas e frações | `.font-mono-num` | JetBrains Mono e algarismos tabulares. |
| Texto de verbete ou handout | `.rpg-prose` | Use a fonte de leitura do sistema. |
| Dossiê de Ordem | `var(--font-space-grotesk)` | Combine rótulos táticos com valores monoespaçados. |

Proíba `font-serif` genérico e Times New Roman nas interfaces.
Use as fontes locais de `src/app/layout.tsx`. Resolva as variáveis no escopo do tema.
Deixe nomes longos quebrarem dentro de áreas de conteúdo; preserve o valor e o foco dos controles.

## 3. Sistemas, paletas e assets

As amostras abaixo são fundo/acento do catálogo de campanhas. Leia as cores efetivas nos módulos de `src/styles/` importados por `src/app/globals.css` (e nas folhas dedicadas por sistema: `v5-hunger-sheet.css`, `v20-codex-sheet.css`, `ordem-sheet.css`, `assim-sheet.css`, `generic-sheet.css`).
Use `src/lib/systems/catalog.ts` para selecionar o tema padrão de cada mesa.

| Sistema | data-theme | Amostras de catálogo | Acervo e assinatura |
|---|---|---|---|
| Beyonders | victorian-occult | #070a12 / #c89b3c | `beyondersAssets.ts`, `getPathwaySymbolSrc`, tarô e Osot. Use `.lotm-arena-scope` no combate. |
| Vampiro V5 | crimson-gothic | #0b0809 / #9f1239 | `src/lib/v5/wodAssets.ts`, `WodSymbol`, `PredatorEmblem`, faces normais e de Fome. |
| Vampiro V20 | emerald-codex | #06130f / #c9a66b | Consulte o catálogo V20 para linhagens e disciplinas. Use sangue e trilha de sete níveis. |
| Assimilação | assimilacao-overgrown | #10130f / #b86b3a | `assimilacaoArt.ts`, `AssimilationGlyph`. Use `--assim-moss`, `--assim-rust`, `--assim-blood` e `--assim-teal`. |
| Ordem Paranormal | terminal-ecdise | #070b0d / #0e7490 | `ordemAssets.ts`, `OrdemElementSymbol`, papéis e `.ordem-dossier-surface`. |
| Sistema Livre | obsidian | #111014 / #d4a359 | Recursos configuráveis com `GenericResources` e `GenericGauge`. |
| Livre · fantasia | dark-fantasy | #0d0b09 / #b45309 | Mantenha a geometria da ficha livre; aplique superfícies e inscrições do tema. |
| Livre · noir | cyber-noir | #06070c / #22d3ee | Use ciano para destaque e contraste no grafite. |

Use caminhos reais sob `/images/`. O Asset Browser oferece o caminho e a expressão de acesso quando há catálogo.
Use `--bg-base`, `--bg-surface`, `--border`, `--accent`, `--accent-foreground`, `--text-primary`, `--text-secondary` e os tokens de geometria (`--radius-card`, `--radius-control`, `--radius-badge`) para que a silhueta acompanhe o tema. Na [ficha de Ordem 1 · Os cinco elementos competindo](DESIGN_SYSTEM_ORDEM1.md), a ardósia recebe a afinidade. O papel manila permanece nas superfícies de arquivo.
Ao transportar uma peça, confira a spec disponível para preservar comportamento e acessibilidade. Adapte a composição ao destino.

[Renascimento Legado · A Realidade Fragmentada](docs/design/renascimento/README.md) registra os tokens, componentes e acervo específicos da edição.

### Cor, composição e ações

Escolha o que merece o primeiro olhar. Na ficha pode ser o valor que mudou, na Wiki uma ilustração, no combate quem age agora. Dê espaço e cor a esse conteúdo antes de destacar a barra de ações. Em uma tela de leitura, todas as ações podem ser discretas.

- **Cor com função.** Combine um campo de cor perceptível (papel, mapa, retrato ou faixa de iniciativa) com uma tinta contrastante para seleção ou mudança. Preserve as cores de perigo e dos recursos. Identifique estados também por forma, símbolo ou texto. Use a arte da campanha para orientar a paleta quando disponível.
- **Dourado é opcional.** Em Obsidian até as bordas herdam tons de ouro. Evite empilhar borda, ícone, título e botão no mesmo tom. Reserve o metal para detalhes que tenham sentido na cena, como a gravação de um arcano. Uma tela inteira pode dispensá-lo.
- **Ações por importância.** Destaque no máximo uma ação por bloco ou tela, contando juntos `.btn-accent`, `.lotm-btn-gold` e variantes de mesmo peso. Ajustes repetidos como −3, −1, +1 e +3 usam superfície neutra do tema com cor no hover e foco visível. Use controles integrados à linha para editar, texto para voltar e abas com marcador para navegar. Preserve a área clicável e dê nome acessível aos ícones. Ações equivalentes podem compartilhar o mesmo peso visual.
- **Variantes locais são bem-vindas.** Reutilize comportamento e semântica. Escolha entre classes existentes, como `.btn-accent`, `.btn-ghost-glass`, `.btn-danger`, `.ordem-tactical-btn` e `.v5-ritual-btn`, ou uma variante CSS do módulo. Reserve `.lotm-btn-gold` para um destaque intencional de Beyonders. Defina cores novas em propriedades locais com pares de fundo e texto testados nos temas suportados. Sobre `--accent`, use `--accent-foreground`.

### Véu · um núcleo, vários universos

**No lobby**, use obsidiana e prata como base neutra. Deixe cada campanha anunciar seu mundo pela capa, símbolo e nome do sistema. Ao passar o ponteiro ou focar pelo teclado, revele a cor da mesa na margem da capa. No toque, mantenha a identificação visível em repouso. Limite essa prévia ao item para que campanhas vizinhas conservem suas cores.

**Dentro da campanha**, compartilhe navegação, permissões e comportamento dos shells. Deixe o RPG decidir qual objeto o jogador manipula, como o resultado aparece e que parte da composição reage. Consulte [Sistemas e extensões](docs/sistemas-e-extensoes.md) para distinguir propostas de ferramentas disponíveis. Exemplos para orientar a criação quando o fluxo estiver no escopo da tarefa:

| Universo | Gesto e retorno visível |
|---|---|
| V5 | Na Teia de Sangue, selecionar um vínculo destaca o fio e abre a relação na margem. A Fome pertence à ficha de quem a vê. |
| Ordem | Na mesa de investigação, reproduzir uma fita move os carretéis junto ao tempo decorrido. Mantenha pausa e transcrição acessíveis no dossiê. Evite transformar a mesa em um terminal CRT. |
| Beyonders | No astrolábio, acompanhe a digestão pelo arco graduado e pelo percentual escrito. A seleção de um marco revela o registro de atuação correspondente. |
| Assimilação | Ao manter um dado, marque a face na bandeja e atualize os totais por símbolo e nome. Mantenha a ordem dos dados para facilitar desfazer a escolha. |
| V20 | Ao marcar dano, atualize a trilha de sete níveis e destaque a linha afetada no códice. |
| Livre | Deixe a configuração da mesa decidir entre contador, escala ou segmentos. Preserve nome, unidade e valor durante a troca de tema. |

### Identidade em jogo

A campanha seleciona o tema pelo catálogo. A ficha pode variar a apresentação conforme o estado do personagem ou da cena. Derive esse estado dos dados já autorizados para a vista atual. Mantenha os controles na mesma posição durante a transição.

| Sistema | Material e composição | Como comunicar uma mudança | Gesto e objeto físico | Proibições |
|---|---|---| --- | --- |
| Vampiro V5 | Horror editorial neo-noir. Use superfícies de obsidiana, texto de osso e laca carmesim. | Na Fome 4–5, concentre a vinheta nas margens. Deixe o valor da Fome e as faces dos dados de Fome identificáveis mesmo sem cor. | Laca carmesim · editorial neo-noir, lacre e corte chanfrado | Cantos excessivamente arredondados. |
| Etmos | Asfalto anil, lambe-lambe de cordel, tinta de ipê e urucum. Títulos de cartaz em caixa alta, texto sem serifa. | Encaixe palavras, declare a intenção e escolha o grau com o narrador. Separe custo previsto e saldo. | Estêncil & Tinta · passada de marcador e duas chamas | Pergaminho europeu, ouro universal, retícula sobre texto ou grau automático por quantidade de palavras. |
| Vampiro V20 | Mármore esmeralda, folha de ouro antigo e ankh. Reserve o rubi às gotas de sangue. | Acompanhe a linha de dano do códice sem deslocar as penalidades. Restrinja essa paleta ao V20. | Filigrana dourada · códice e relevo de capa | Rosa ou carmesim de V5 nas abas e bordas, inclusive `#110b0d` e `#9f1239`. |
| Ordem Paranormal | Dossiê físico sobre ardósia, com papel de arquivo, carimbos e grampos. | Expresse a afinidade ou a aura da cena na moldura. Sangue usa verniz carmesim, Morte usa espirais carbonizadas, Conhecimento usa sigilos dourados, Energia usa vidro refratado e Medo usa branco sobre vazio. Identifique o elemento por nome e símbolo. | Cabeça de leitura · pasta manila, fita K7 e carimbo | Terminal CRT ou Matrix e controles escuros residuais no papel manila. |
| Beyonders | Grimório astronômico vitoriano, com tarô, latão, constelações e névoa prateada. | Em cenas de corrupção ou perda de controle, reserve glifos e lua carmesim às margens. Mantenha legíveis o Caminho, a Sequência e o efeito negativo do artefato equipado. | Traçado celeste · astrolábio e carta de tarô em latão | Verde Bootstrap `#28a745` e botões vermelho-vivo fora de alertas. |
| Assimilação | Diário de campo pós-colapso, com papel reciclado, musgo, ferrugem e âmbar. | Conforme avança a Assimilação, aumente raízes e nervuras na moldura. Preserve os dois valores do cabo de guerra e a leitura imediata dos símbolos na bandeja. | Brotamento · caderno de campo, fita crepe e nanquim | Azul elétrico, ciano de ficção científica, `emerald-*` e brilho neon. |
| Sistema Livre | Material configurado pela mesa. | Preserve o valor e a unidade ao trocar de tema. | Exemplo do atlas · mira e mapa topográfico | Seletor RGB, lixeira ou URL de imagem em modo leitura. |

Consulte a [leitura visual dos livros](docs/veu/livros.md) antes de criar abas, cards de habilidades ou modais de um sistema. O [laboratório de botões](docs/veu/botoes.html) mostra os gestos em movimento.

Em modo foco (`data-fx="off"`), mantenha o valor, o rótulo e as ações de jogo com a ornamentação e animações contínuas desligadas. Respeite `prefers-reduced-motion` e ofereça controle de volume para som ambiente e efeitos. Uma mudança de Fome, Membrana ou Assimilação deve continuar compreensível com movimento e áudio desligados. Use `.chronicle-scroll` em painéis roláveis e `.chronicle-progress` com `role="progressbar"` no lugar de `<progress>` nativo.

Barras de recursos contínuos usam `ResourceFill` para mostrar o saldo de imediato e dissipar a faixa perdida em 600 ms após 180 ms. O rastro é decorativo e fica desligado no modo foco e com movimento reduzido. No DevKit, teste dano e recuperação na Ficha de Bolso.

### Gesto único e leitura

Execute o gesto de uma aba, card, botão, campo ou modal uma vez por interação. A sequência termina em repouso mesmo se o ponteiro permanecer sobre a peça. Só um estado crítico real e autorizado, como Fome 4–5, Assimilação crítica ou Membrana rompida, pode manter um efeito repetido. Interrompa ao sair do estado, fechar a vista ou ativar `[data-fx="off"]` ou `prefers-reduced-motion: reduce`. Preserve a indicação estática.

Em leitura, mostre nome e conceito como texto e o retrato como imagem. Revele campos de configuração e URL somente com **Editar**. Mantenha as ações de jogo disponíveis. Quando Arsenal ou Perícias perderem informação, mude quatro colunas para duas ou quebre a linha antes de cortar nomes ou valores úteis. Mostre a ação de recuperação em pt-BR e deixe nomes de serviço, variáveis e `.env.local` nos diagnósticos internos.

### Checklist visual de entrega

Confira os cinco pontos nas vistas afetadas. Registre o que foi verificado e qualquer caso que não pôde ser exercitado.

1. A 1280 e 375 px, confira barras fixas, FAB, rodapé, última ação e dados completos sem colisão.
2. Em Ordem 1, percorra os cinco elementos e confira o Modo foco. Nas telas com seletor de papel, alterne Ardósia e `[data-paper="manila"]`. Examine campos, `input:-webkit-autofill`, popovers e modais, inclusive em portais.
3. Compare V20 e V5. Confira o estilo computado das abas e bordas após trocar de sistema.
4. Em Assimilação, confira a ausência de `emerald-*`, azul elétrico e neon também em hover e foco.
5. Verifique vazio, texto longo, modo foco, movimento reduzido e alvos móveis de pelo menos 44 × 44 px. Aguarde o fim do gesto e confirme o repouso.

## 4. Camadas e mobile

Aplique os tokens `--z-*` declarados em `src/app/globals.css` aos novos elementos sobrepostos.

| Camada | Token | z-index |
|---|---|---:|
| Base | --z-base | 0 |
| Sticky | --z-sticky | 20 |
| Nav mobile | --z-nav | 30 |
| FAB | --z-fab | 40 |
| Modal | --z-modal | 50 |
| Sub-modal | --z-submodal | 60 |
| Popover / dropdown | --z-popover | 70 |
| Spotlight | --z-spotlight | 80 |
| Toast | --z-toast | 90 |

Compare valores dentro do mesmo contexto de empilhamento. Um diálogo nativo modal ocupa a camada superior do navegador.
Em overlays personalizados, posicione o portal junto ao shell que deve contê-lo.
Em 375 px, reserve alvos interativos de pelo menos 44 × 44 px.
Aplique `min-w-0` aos filhos de grids e flexbox que recebem texto variável.
Reserve `pb-24` onde o FAB ou a navegação fixa cobriria o final do conteúdo.
Estruture o modal com `max-h-[90vh] flex flex-col`; dê `min-h-0 overflow-y-auto` ao corpo.
Verifique a última ação com o teclado virtual aberto e devolva o foco ao fechar.
Use o simulador A4 para inspecionar hierarquia e contraste sobre papel.

## 5. Mapa de reuso

| Precisa de | Use | Local |
|---|---|---|
| IDs seguros em HTTP e LAN | safeUuid | src/lib/utils.ts |
| Upload e biblioteca do sistema | ImageUpload | src/components/ui/ImageUpload.tsx |
| Barra de combate C.R.I.S. | ResourceBar usada pela BeyondersCombatArena | src/components/live/CombatRoster.tsx |
| Ficha coletiva de coterie, refúgio ou base | GroupSheetHub e ficha específica | src/components/group/ |
| Planta do Refúgio, reservas e botões SVG | RefugeHexBlueprint, RefugeReserveIcon, `.refuge-btn` | src/components/group/ e src/styles/leaflet-map.css |
| Painel, cantoneiras e divisor | RpgPanel, OrnamentDivider | src/components/rpg/index.tsx |
| Selo de visibilidade | FogSeal | src/components/rpg/index.tsx |
| Carta Viva | LiveCardSummary | packages/beyonders-sheet/components/characterCreation |
| Linhagem e preço | Step5Bloodline | packages/beyonders-sheet/components/characterCreation/steps |
| Totens e âncoras | TotemTable, Step9Anchors | packages/beyonders-sheet/components/characterCreation |
| Símbolos narrativos | NarrativeSymbol | packages/beyonders-sheet/src/features/narrative-dice/components |
| Recurso da ficha Beyonders | StatusBar | packages/beyonders-sheet/styles/css/novo/app/components |
| Clã, disciplina ou predador | WodSymbol, PredatorEmblem | src/components/rpg |
| Fome e dano V5 | HungerTracker, ThreeStateTracker | src/components/ui |
| Humanidade e manchas | HumanityTracker | src/components/ui |
| Sete níveis de dano V20 | V20HealthTrack | src/components/character/shared |
| Ritual ou recurso de Ordem | OrdemElementSymbol, OrdemBar | src/components/rpg e src/components/character/shared |
| Cabo de guerra e faixas de saúde | TugOfWar, HealthBands | src/components/character/shared/AssimilationTrackers.tsx |
| Prancha anatômica das mutações | MutationMap em Trackers e recursos do DevKit | src/components/rpg/MutationSpecimen.tsx |
| Favoritas e Ficha de Bolso de Assimilação | AssimilacaoFavoriteRolls e AssimilacaoPocket | src/components/character/AssimilacaoPocket.tsx |
| Regra com símbolos animais | AssimilationRuleText, AssimilationGlyph | src/components/dice/AssimilationGlyph.tsx |
| Face de dado | DiceFace | src/components/dice |
| Recurso configurável | GenericGauge | src/components/character/shared |
| Escolha em compêndio | CompendiumDrawer ou drawer do sistema | src/components/character |
| Diálogo ou confirmação visual | Modal, ToastProvider | src/components/ui |

| Mesa e lista de fichas | Mini-fichas de cada sistema, BeyondersMiniSheetView, CharacterListCard | `src/components/storyteller/mini-sheets` e `src/components/character/CharacterList.tsx` |
| Rolagens e missões | RollFeed, BeyondersMissionBoard | `src/components/storyteller/SessionRollFeed.tsx` e `src/components/storyteller/BeyondersMissions.tsx` |
| Projeção | SceneProjectionDialog, SpotlightView | `src/components/storyteller/SceneProjectionDialog.tsx` e `src/components/live/SpotlightOverlay.tsx` |
| Momentos por sessão | DiaryMoments, SessionMomentsView | src/components/diary/DiaryMoments.tsx |
| Wiki e organização | WorldInfobox, MentionText, GroupHero, SecretNotesView | `src/components/wiki`, `src/components/group` e `src/components/character/SecretNotesPanel.tsx` |

O DevKit monta as mesmas vistas com dados locais de demonstração. As telas de campanha conectam essas vistas às assinaturas e ações autorizadas. O preview de Spotlight usa o papel de jogador.

Exercite Normal, Texto Longo, Vazio, Desabilitado e Alerta Crítico antes de reutilizar um preview.
Use a aba Código para identificar o arquivo importado e a aba Tokens para inspecionar o tema efetivo.

## 6. Lista negra

1. Proíba chamadas diretas a `crypto.randomUUID()`. Importe `safeUuid` de `@/lib/utils`.
2. Siga a hierarquia da seção 3. Preserve foco visível, contraste e estados de interação nas variantes. Mantenha `.input-dark` nos campos e seletores e `.lotm-arena-scope` na Arena Beyonders.
3. Use barras gravadas, segmentos ou trackers de ficha para recursos RPG. Proíba o slider nativo de intervalo nesse papel.
4. Use `placeholder` para exemplos de entrada; reserve `value` aos dados reais e fixtures explícitas do DevKit.
5. Aplique patches por campo e transações para recursos compartilhados. Proíba substituir todo o `systemData` em debounce.
6. Preserve contorno, texto legível e semântica disabled quando uma ação estiver indisponível.
7. Proíba classes `emerald-*` nos componentes exclusivos de Assimilação; use os tokens orgânicos.
8. Use drawer ou cards pesquisáveis para catálogos extensos. Reserve select a listas pequenas.
9. Guarde segredos e estatísticas privadas nas áreas protegidas `secrets` / `npcStatblocks`; verifique as regras de leitura. Em projeções e TV (`/display`), force `isStoryteller = false` e preserve a Névoa de Guerra, os `npcDetails` ocultos e os `npcStatblocks` privados.
10. Use `loading="lazy"` e dimensões previsíveis nas imagens de galerias com 20 ou mais peças.

Rode `npx vitest run src/lib/designGuard.test.ts` para UUID, tipografia, contraste, `<progress>`, `background-attachment: fixed` e cor de Assimilação.
