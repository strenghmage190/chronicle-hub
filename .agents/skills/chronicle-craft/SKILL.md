---
name: chronicle-craft
description: Planeja, projeta e implementa telas, fichas, Escudo do Mestre, modais, barras de recurso, temas e CSS do Chronicle Hub com composição, paleta e controles próprios de cada RPG, reutilizando os componentes e assets oficiais de DESIGN.md e /devkit.
---

# Chronicle Craft

Use este fluxo sempre que criar ou refatorar UI ou CSS do Chronicle Hub. [DESIGN.md](../../../DESIGN.md) é a fonte única da verdade para o contrato visual, `src/styles/` define os tokens reais importados por `src/app/globals.css`, as fichas têm folhas dedicadas (`v5-hunger-sheet.css`, `v20-codex-sheet.css`, `ordem-sheet.css`, `assim-sheet.css`, `generic-sheet.css`) e `/devkit` mostra o contrato aplicado ao vivo.

## Antes de criar ou redesenhar uma peça

1. **Acervo local.** Antes do CSS ou SVG, consulte [DESIGN.md](../../../DESIGN.md#identidade-em-jogo), [assets.ts](../../../src/app/devkit/assets.ts) e [Gestos de mesa](../../../docs/veu/botoes.html). Use o [mapa do acervo](../../../docs/veu/acervo.md) para localizar a textura ou símbolo no sistema ativo. Confira a prévia em `public/images/` ou no Asset Browser. Confira `--bg-base`, `--bg-surface`, `--accent` e `--border` em `src/styles/tokens-themes.css`. Não fixe cores de outro sistema.
2. **Pesquisa visual.** Compare a [edição da mesa](../../../docs/veu/livros.md) com uma referência da [lista de obras-irmãs por tarefa](../../../docs/veu/obras.md). Extraia uma decisão de composição e um gesto. Priorize fontes oficiais e confira termos das wikis no material adotado.
3. **Execução original.** Implemente em CSS e SVG próprios sobre os assets autorizados. Mantenha fanarts sem licença e textos de livros ou wikis fora do código. Para arquivos novos, siga a [verificação de origem](../../../docs/veu/acervo.md#3-implemente-e-confira-a-origem).

## Identidade, gesto e leitura

- Aplique o material, o gesto e as proibições da [linha do sistema](../../../DESIGN.md#identidade-em-jogo). Diferencie V5 e V20 pelo sistema ativo, mesmo quando compartilham o tema.
- Um gesto por interação e depois repouso. Só repita em estado crítico autorizado. Pare ao normalizar, fechar, ativar modo foco ou reduzir movimento.
- No máximo uma ação forte por bloco ou tela. Ajustes repetidos ficam neutros. Separe leitura de **Editar**, preserve ações de jogo e reorganize a grade antes de truncar dados. Mantenha diagnósticos técnicos fora da interface.

## 1. Inventário rápido (antes de inventar)

1. Siga o [AGENTS.md](../../../AGENTS.md): crie uma branch a partir da `main` antes de editar e consulte `CONTEXTO.md`.
2. Consulte a seção 5 de `DESIGN.md` (Mapa de reuso) e localize as peças em `graphify-out/GRAPH_REPORT.md` / `graphify-out/graph.json`. Abra apenas os arquivos relevantes.
3. Cheque riscos de dados/segurança do módulo: updates granulares (nunca sobrescrever `systemData` inteiro), isolamento de `secrets` / `npcStatblocks` / `npcDetails` e `isStoryteller = false` em telas de projeção/TV (`/display`).

## 2. Direção de arte a partir da cena

Abra o [Atlas do Véu](../../../docs/veu/README.md) em criações e redesenhos. Veja a [prancha inicial](../../../docs/veu/estudos.png) ou as [variações de tarô, eco-horror e gravação encontrada](../../../docs/veu/inspiracoes.png) conforme a tarefa. Trate as obras como inspiração livre, sem impor uma paleta ou reproduzir uma tela existente. Escolha uma referência relevante e identifique uma decisão para experimentar, como recorte, escala ou gesto. Registre no atlas apenas referências úteis e duráveis com link direto e aplicação concreta.

Quando faltar uma fotografia, gravura ou textura importante, confira o acervo e gere arte original se necessário e disponível. Planeje o recorte móvel e o espaço para texto antes de gerar. Mantenha a interface interativa em HTML, CSS e SVG. Não use um mockup inteiro como fundo da tela.

Aplique a direção camaleônica do Véu em `DESIGN.md`, seção 3. No lobby, mantenha a base neutra e antecipe cada universo na própria capa. Dentro da mesa, parta de um gesto real. Se duas telas usam o mesmo grafo, por exemplo, V5 pode privilegiar o vínculo entre pessoas e Ordem pode privilegiar o exame de uma pista. Reuse o motor e desenhe a interação certa para cada caso.

Em criações e redesenhos, compare mentalmente duas composições com hierarquias diferentes. Escolha pela tarefa mais frequente e pelo conteúdo real. Em ajustes pontuais, preserve a composição que já funciona.

- Defina o primeiro olhar, a próxima ação e o que pode ficar no Inspector ou no Modo Edição. Em uma lista densa, explore alinhamento, recuo e ritmo entre linhas antes de encaixotar cada item.
- Escolha uma característica do sistema que mude a organização da tela. Reaproveite essa linguagem da criação à ficha. Os exemplos abaixo são possibilidades.

| Contexto | Experimento de composição e cor |
|---|---|
| Hub e Wiki | Deixe a imagem do capítulo ocupar a margem do verbete. Traga uma cor da capa para o índice ativo. Sem imagem, componha uma abertura tipográfica com data e título em escalas distintas. |
| V5 | Corte o retrato junto à lombada escura da página, alinhe o nome em osso ao olhar e concentre o carmesim na Fome. Trate Pilares como fotos anotadas. |
| V20 | Faça uma página de códice com colunas de perícias e gotas de sangue rubi. Use o Ankh em marca d’água no espaço livre. |
| Ordem | Faça as abas do dossiê organizarem as seções. Use tinta azul-petróleo na indexação e um carimbo para o estado da missão. Confira Ardósia e Papel Manila. |
| Assimilação | Ancore as anotações na prancha anatômica. Diferencie terreno em musgo e marcas de desgaste em ferrugem. |
| Beyonders | Ponha a carta em primeiro plano sobre azul profundo. Ligue etapas por uma constelação prateada. O latão pode aparecer só na gravação do arcano. |
| Livre | Deixe o recurso prioritário da mesa definir a escala. Compare uma régua ciano em Cyber-Noir com uma inscrição em argila em Dark Fantasy. |

Em mudanças amplas, comunique brevemente a escolha visual e o efeito esperado no uso. Esclareça dúvidas que mudem o fluxo ou as regras de jogo.

### Movimento da cena

Ao desenhar cards, campos, barras de vida, modais ou mudanças de tela, consulte a linha do sistema em [Cenas de mesa](../../../docs/veu/componentes.md#repertório-por-sistema). Experimente a [bancada interativa](../../../docs/veu/componentes.html) quando precisar comparar ritmos. As propostas podem variar por cena.

Para cards e campos, escolha o objeto e o jeito de escrever nele. Compare a amostra colada e sua pauta, a carta e sua régua celeste, o fotograma e sua ficha datilografada em [Cards e listas](../../../docs/veu/componentes.md#1-cards-e-listas). Varie enquadramento, posição do título, verbo da ação e resposta ao foco. Faça a luz responder à posição do ponteiro e preserve o objeto em foco ao abrir o detalhe. Reserve a fotografia para o card. No modal, desenhe um gesto próprio com CSS e SVG, como folhas surgindo ao longo de um caule ou um sigilo se formando em volta do eclipse. Preserve o plano de leitura imóvel.

Para cada [recurso da ficha](../../../docs/veu/componentes.md#outros-recursos-da-ficha), escolha um desenho que o distinga dos demais e preserve o vínculo entre trilhas dependentes. Para a vida, desenhe a silhueta conforme a mecânica. Compare o ramo, a constelação do tarô, o traçado e as duas trilhas de ferimentos em [Vida e dano](../../../docs/veu/componentes.md#3-vida-dano-e-recuperação). Evite trocar só a cor ou o raio das mesmas dez células. Em detalhes narrativos, componha ambiente, objeto e leitura. Use a [prancha de cenas](../../../docs/veu/visoes.png) para explorar materiais, luz e enquadramento. Em confirmações rotineiras, preserve a rapidez da decisão.

Escolha o que fica imóvel e qual objeto conduz o olhar. Na seleção de uma pista, a foto ganha definição, o laudo abre e o índice conserva a posição. Se o jogador recebe dano enquanto lê o laudo, atualize só o marcador. Diferencie o gesto local, a confirmação persistida e o evento vindo da mesa. Em ações frequentes, encurte o movimento e reduza ornamentos.

## 3. Execução em CSS

- **Composição responsiva.** Explore `grid-template-areas` para aproximar ações de seus objetos, `clamp()` para escala tipográfica e `@container` quando a mesma peça vive na ficha e no Inspector. Em uma coluna, mantenha ação e valor juntos e preserve a ordem de leitura e de foco.
- **Material e profundidade.** Use luz localizada, recorte de imagem ou textura em pseudo-elemento com `pointer-events: none` onde ajude a separar planos. Mantenha texto e foco fora de máscaras. Evite repetir vidro, halos, cápsulas e molduras em toda seção.
- **Movimento com identidade.** Para botões expressivos, consulte [Botões vivos](../../../docs/veu/README.md#botões-vivos) e experimente [Gestos de mesa](../../../docs/veu/botoes.html). Escolha um gesto ligado ao objeto. Uma vinha pode abrir folhas em sequência, uma constelação pode se desenhar entre pontos. Dê resposta imediata, deixe a transformação terminar em repouso e recolha ao sair. Reserve a sequência longa para ações de destaque.
- **Ações.** Siga a seção 3 de `DESIGN.md`. Exemplo de combate com várias linhas de iniciativa — marque o turno atual por uma faixa e um símbolo, integre a rolagem à reserva de cada linha e dê destaque a “Encerrar turno” apenas para quem pode agir. Evite uma coluna de botões dourados repetidos.

- **Geometria dirigida por tema:** use `rounded-[var(--radius-card)]`, `rounded-[var(--radius-control)]` e `rounded-[var(--radius-badge)]` (definidos por `[data-theme]` em `src/styles/tokens-themes.css`). **Proibido `rounded-2xl` genérico** em Ordem, Vampiro, Assimilação e Cyber-Noir.
- **Tipografia estrita:** `.font-display` em títulos/nomes, `font-sans` em controles, `.font-mono-num` em números/frações/dados (usando `var(--font-jetbrains)` — **proibido `var(--font-mono)`**) e `.rpg-prose` em textos narrativos. **Proibido `font-serif` genérico.**
- **Controles RPG reais e contratos globais:** importe as barras e trackers reais da seção 5 (`StatusBar`, `ResourceBar`, `TugOfWar`, `HealthBands`, `ThreeStateTracker`, `HungerTracker`, `HumanityTracker`). Use `.chronicle-scroll` em painéis roláveis e `.chronicle-progress` (`role="progressbar"`) para barras de progresso. **Proibido `<input type="range">` em recursos RPG, `<progress>` nativo, `background-attachment: fixed`, `crypto.randomUUID()` (use `safeUuid` de `@/lib/utils`) e dados fake hardcoded no `value` (use `placeholder`).**
- **Ergonomia de layout:** agrupe ações por finalidade, preserve rótulos inteiros e mantenha um título por bloco e uma única instância de cada ação na barra. Em modais, use `Modal.tsx` com `max-h-[90vh] flex flex-col` e corpo `flex-1 min-h-0 overflow-y-auto` para não cortar em telas `720px`.
- **Mobile (`375px`) e Modo Foco:** `min-w-0` em filhos flex/grid com texto variável, alvos `>= 44×44px`, `pb-24` onde FAB/nav fixa cobrir o rodapé, `loading="lazy"` + dimensões reservadas em galerias com 20+ imagens, transições funcionais curtas (até 300 ms) e ornamentos opcionais mais lentos respeitando `prefers-reduced-motion` e o contrato global `[data-fx="off"]`.

## 4. Revisão visual

Oculte mentalmente o título e os botões. O que ainda identifica a cena? Se a mesma grade servir para todos os sistemas trocando apenas a cor, reveja a composição. Em escala de cinza, confira se a seleção e a ação principal continuam reconhecíveis. Em cores, confira se a atmosfera chega ao conteúdo ou ficou restrita aos controles.

Valide na tela real e, quando houver preview, exercite **Normal**, **Texto Longo**, **Vazio**, **Desabilitado** e **Alerta Crítico** a `1280px` e `375px` em `/devkit`. Para modais, confira também se a última ação continua acessível em 1280×720 e 1366×768. Revise contra a Lista Negra da seção 6 de `DESIGN.md` e rode na raiz:

```sh
npx vitest run src/lib/designGuard.test.ts
npm run typecheck
```

O `designGuard.test.ts` valida automaticamente as **7 regras** (UUID, `font-serif`, `emerald-*` em Assimilação, `var(--font-mono)`, `<progress>`, `background-attachment: fixed` e `bg-[var(--accent)]` + `text-white`). Quando alterar a lógica ou a atualização de dados de um sistema, execute também `npx vitest run <teste-do-modulo>` com o caminho do teste afetado.

## Referências do Projeto

Caminhos relativos à raiz do repositório.

- Tokens, módulos CSS e folhas por ficha — `src/styles/*`, `src/components/character/ordem-sheet.css`, `v5-hunger-sheet.css`, `v20-codex-sheet.css`, `assim-sheet.css`, `generic-sheet.css`.
- Galeria e previews interativos — `src/app/devkit/page.tsx` e `src/components/devkit/*`.
- Diálogos, tokens e classes canônicas — `src/components/ui/Modal.tsx` e `src/styles/controls-modals.css`.
- Criação de personagem Beyonders — em `packages/beyonders-sheet/components/characterCreation/`, consulte `LiveCardSummary.tsx`, `steps/Step5Bloodline.tsx`, `TotemTable.tsx` e `steps/Step9Anchors.tsx`.
- Combate e barras de recurso — `src/components/storyteller/beyonders/BeyondersCombatArena.tsx` e `src/components/live/CombatRoster.tsx`.
- Trackers de Assimilação e composição de ficha — `src/components/character/shared/AssimilationTrackers.tsx` e `src/components/character/shared/SheetCockpitLayout.tsx`.

## Instrumentos e laboratório

- Identifique primeiro a regra, a unidade e o componente real. Qual objeto do universo mede esse recurso? Consulte [objetos e referências editoriais](../../../docs/veu/obras.md#objetos-reais-e-referências-editoriais). Em Beyonders 0.982S use a [Balança da Alma](../../../docs/veu/componentes.md#balança-da-alma) no lugar de Sanidade genérica. Agrupe Humanidade com Vontade e Divindade com Sussurros sob os respectivos pratos. Diferencie ajustes do limite e dos pontos disponíveis. Mantenha os dois lados visíveis juntos no celular.
- Em cards e modais, desenhe o traço SVG de 1 a 1,5 px com `stroke-dashoffset` em 450–700 ms uma vez por entrada. Preserve o desenho estático com modo foco ou movimento reduzido. Faça o botão Fechar acompanhar a geometria do tema.
- Reserve 1 a 1,5 rem entre grupos de dados e ao redor de títulos. Mantenha controles da mesma operação próximos. Em papel claro, confira contraste das legendas e do rodapé.
- Antes de conectar um gesto, tracker ou modal novo ao Firestore ou ao `SheetCockpitLayout`, exercite a peça isolada com dados locais no DevKit ou no [laboratório](../../../docs/veu/componentes.html). Teste texto longo, celular, modo foco, limites e edição direta por teclado e toque.

## Checklist final obrigatório

Aplique os [cinco testes visuais](../../../DESIGN.md#checklist-visual-de-entrega) nas vistas afetadas.

1. 1280 e 375 px sem colisões ou cortes.
2. Ordem em Ardósia e Manila, incluindo autofill, popovers e modais.
3. V20 sem carmesim de V5 nas abas e bordas.
4. Assimilação sem `emerald-*`, neon ou azul elétrico.
5. Vazio, texto longo, foco, movimento reduzido, repouso e alvos móveis de 44 × 44 px ou mais.
