---
name: chronicle-ui
description: Implementar ou revisar interfaces do Chronicle Hub em TSX e CSS com variantes locais de controles, contraste, estados e temas de RPG no /devkit.
---

Antes de mudar TSX ou CSS de interface, leia o `DESIGN.md` na raiz do checkout.
Escolha um dos quatro shells e procure a peça no mapa de reuso. Consulte os módulos de `src/styles/` (importados por `src/app/globals.css`) e a folha dedicada do sistema (`v5-hunger-sheet.css`, `v20-codex-sheet.css`, `ordem-sheet.css`, `assim-sheet.css`, `generic-sheet.css`).
Use o [Atlas do Véu](../../../docs/veu/README.md) para decisões de composição e exemplos de CSS. Use o Asset Browser e Copiar spec de `/devkit` para localizar símbolos e contratos disponíveis. A aparência da galeria não limita a solução visual. Importe o componente de produção e mantenha dados de demonstração locais.

## Do laboratório à produção

Antes do CSS, confira a [identidade do sistema](../../../DESIGN.md#identidade-em-jogo), o [acervo local](../../../src/app/devkit/assets.ts) e os tokens `--bg-base`, `--bg-surface`, `--accent` e `--border`. Localize o consumidor real pelo grafo e confira as props. Os estudos em `docs/veu/` demonstram gestos. Não importe seus estilos ou dados na aplicação.

| Estudo | Ponto de integração a verificar na raiz do projeto |
|---|---|
| `botoes.html` | Variantes de `src/styles/controls-modals.css` |
| `cenas.css` e `ornamentos.js` | `src/components/ui/Modal.tsx` e `src/styles/controls-modals.css`. Coloque o ornamento no conteúdo da instância. |
| `objetos.css` | `src/components/character/shared/PowerAccordionRow.tsx` e `.input-dark` em `src/styles/tokens-themes.css` |
| `componentes.html`, `reservas.css` e `recursos.js` | Em `src/components/character/shared/`, use `AssimilationTrackers.tsx`, `OrdemBar.tsx` ou `V20HealthTrack.tsx` conforme a ficha. |
| Fome, Humanidade e Máculas de V5 | Em `src/components/ui/`, confira `HungerTracker.tsx` e `HumanityTracker.tsx`. |
| `alma.js` e recursos de Beyonders | Em `packages/beyonders-sheet/styles/css/novo/app/components/`, confira `HumanityBar.tsx` e `StatusBar.tsx`. Valide a edição antes de ligar limites e pontos. |

Aplique [Do papel à mesa](../../../docs/veu/componentes.md#do-papel-à-mesa) ao adaptar Assimilação à mesa escura, Ordem a Ardósia e Manila e Livre a Obsidian, Dark Fantasy e Cyber-Noir. Confira [telas densas](../../../docs/veu/componentes.md#telas-de-alta-densidade) e [estados assíncronos](../../../docs/veu/componentes.md#carregamento-vazio-e-avisos) conforme a vista.

## Implementação

- Aplique a seção 3 de [DESIGN.md](../../../DESIGN.md) e a direção de arte de [chronicle-craft](../chronicle-craft/SKILL.md). Inspecione o tema efetivo e a cascata em `src/styles/tokens-themes.css` e `src/styles/controls-modals.css`. O acento de Obsidian e o gradiente fixo de `.lotm-btn-gold` podem produzir dourado mesmo sem um hexadecimal no TSX.
- Para mudar apenas a tinta de `.btn-accent`, verifique `--btn-top`, `--btn-bottom`, `--btn-ink` e `--btn-rim` no elemento. Para um comando plano, use uma variante local de botão sem o gradiente e o brilho herdados. Evite disputar a cascata com `!important` ou alterar o tema global por causa de uma tela.
- Exemplo de índice de capítulos em uma Wiki com capa azul. A aba atual pode usar uma barra azul na margem, título em peso maior e `aria-current="page"` no link da página. Reserve o preenchimento forte para uma decisão como publicar. Confira o contraste do marcador nos fundos reais.
- Preserve `--radius-card`, `--radius-control`, `--radius-badge`, `.chronicle-scroll`, `.chronicle-progress` e `[data-fx="off"]`. Use `text-[var(--accent-foreground)]` sobre `bg-[var(--accent)]`.

## Componentes em movimento

Consulte a seção correspondente de [Cenas de mesa](../../../docs/veu/componentes.md) e o [exemplo offline](../../../docs/veu/componentes.html). Em produção preserve os componentes reais e os contratos de `DESIGN.md`.

- **Cards.** Confira as áreas de imagem, ação e título em [objetos.css](../../../docs/veu/objetos.css). Separe seleção de hover. Anime a ilustração dentro de sua área, mantenha o foco visível e evite ações interativas aninhadas.
- **Inputs.** Use o entorno do campo para desenhar o foco. Em campos públicos, uma capitular ou um astro pode responder ao texto sem remontar o input. Reserve espaço para o ornamento e teste colagem e limpeza. Preserve rótulo, cursor, composição de texto e mensagens de erro. Diferencie edição local de gravação confirmada.
- **Vida e recursos.** Consulte [as trilhas por sistema](../../../docs/veu/componentes.md#outros-recursos-da-ficha). Diferencie PE, Sanidade, Fome e demais reservas por forma e resposta. Alinhe Humanidade e Máculas em sentidos opostos e sinalize colisões. Escolha o tracker do sistema. Diferencie posição contínua, contagem discreta e estados por ferimento. Preserve o valor e a geometria funcional ao desligar efeitos. Exiba o valor autorizado imediatamente e anime só o trecho alterado. Distinga dano, cura, primeira carga e reversão de erro.
- **Modais.** Preserve foco inicial, Escape, retorno ao acionador e acesso às ações com teclado virtual. Use [traços SVG e efeitos CSS](../../../docs/veu/ornamentos.js) para o fundo interno sem duplicar a capa. Em detalhes narrativos, separe a entrada do painel, o fundo ambiente e o objeto em movimento. Consulte [cenas.css](../../../docs/veu/cenas.css). Limite o efeito à instância aberta, sem mover o texto. Confira o movimento dentro do painel durante a entrada e o repouso com ele ainda aberto. Teste pseudo-elementos e backdrop em modo foco e movimento reduzido.
- **Telas.** Mantenha o contexto de navegação. Anime a região nova sem remontar campos ou carregar conteúdo da mesa anterior durante a transição.

## Hover, foco e pressão

Para animar um controle, abra a [receita de botões vivos](../../../docs/veu/README.md#botões-vivos) e consulte o [HTML com CSS e SVG](../../../docs/veu/botoes.html). Aplique só o efeito adequado à tarefa.

- Separe o rótulo da camada de luz e do desenho. Anime a opacidade do degradê, o traço do caminho SVG e a escala das folhas. Mantenha a caixa estável e reserve espaço para nomes longos.
- Restrinja hover a `(hover: hover) and (pointer: fine)`. Ofereça `:focus-visible` com contorno próprio e `:active` imediato no toque. Evite timers de JavaScript e nunca aguarde o fim da animação para executar a ação.
- Confira contraste no meio da transição, saída rápida e reentrada. Teste primeiro toque, desabilitado, modo foco e movimento reduzido. Garanta que o ornamento não capture cliques ou continue crescendo após a saída.

## Estado visual do Véu

- Resolva o sistema pelo catálogo e use o `data-theme` efetivo. V5 e V20 compartilham `crimson-gothic`. Restrinja efeitos específicos à raiz da ficha ou ferramenta. Em componentes compartilhados, consuma tokens semânticos e deixe o tema fornecer as cores.
- Derive a reação de dados autorizados já presentes na vista. Reuse o seletor local existente ou exponha um estado discreto como `data-mood` no componente. Evite gravar estado visual derivado no Firebase ou colocar o humor de uma ficha no HTML global. Sem dados, use a aparência neutra.
- Mude uma propriedade localizada, como a opacidade de uma vinheta ou a extensão de uma nervura. Preserve dimensões, leitura e alvos. Em modo foco desligue a decoração. Com movimento reduzido mostre o estado final sem pulso ou transição.

## Contratos de layout e dados

- **Composição responsiva.** Explore `grid-template-areas` para aproximar ações de seus objetos, `clamp()` para escala tipográfica e `@container` quando a mesma peça vive na ficha e no Inspector. Em uma coluna, mantenha ação e valor juntos e preserve a ordem de leitura e de foco.
- **Geometria dirigida por tema:** use `rounded-[var(--radius-card)]`, `rounded-[var(--radius-control)]` e `rounded-[var(--radius-badge)]` (definidos por `[data-theme]` em `src/styles/tokens-themes.css`). **Proibido `rounded-2xl` genérico** em Ordem, Vampiro, Assimilação e Cyber-Noir.
- **Tipografia estrita:** `.font-display` em títulos/nomes, `font-sans` em controles, `.font-mono-num` em números/frações/dados (usando `var(--font-jetbrains)` — **proibido `var(--font-mono)`**) e `.rpg-prose` em textos narrativos. **Proibido `font-serif` genérico.**
- **Controles RPG reais e contratos globais:** importe as barras e trackers reais da seção 5 (`StatusBar`, `ResourceBar`, `TugOfWar`, `HealthBands`, `ThreeStateTracker`, `HungerTracker`, `HumanityTracker`). Use `.chronicle-scroll` em painéis roláveis e `.chronicle-progress` (`role="progressbar"`) para barras de progresso. **Proibido `<input type="range">` em recursos RPG, `<progress>` nativo, `background-attachment: fixed`, `crypto.randomUUID()` (use `safeUuid` de `@/lib/utils`) e dados fake hardcoded no `value` (use `placeholder`).**
- **Ergonomia de layout:** agrupe ações por finalidade, preserve rótulos inteiros e mantenha um título por bloco e uma única instância de cada ação na barra. Em modais, use `Modal.tsx` com `max-h-[90vh] flex flex-col` e corpo `flex-1 min-h-0 overflow-y-auto` para não cortar em telas `720px`.
- **Mobile (`375px`) e Modo Foco:** `min-w-0` em filhos flex/grid com texto variável, alvos `>= 44×44px`, `pb-24` onde FAB/nav fixa cobrir o rodapé, `loading="lazy"` + dimensões reservadas em galerias com 20+ imagens, transições funcionais curtas (até 300 ms) e ornamentos opcionais mais lentos respeitando `prefers-reduced-motion` e o contrato global `[data-fx="off"]`.

- Em cards e modais, desenhe o traço SVG de 1 a 1,5 px com `stroke-dashoffset` em 450–700 ms uma vez por entrada. Preserve o desenho estático com modo foco ou movimento reduzido. Faça o botão Fechar acompanhar a geometria do tema.
- Antes de conectar um gesto, tracker ou modal novo ao Firestore ou ao `SheetCockpitLayout`, exercite a peça isolada com dados locais no DevKit ou no [laboratório](../../../docs/veu/componentes.html). Teste texto longo, celular, modo foco, limites e edição direta por teclado e toque.

Preserve atualizações granulares de `systemData`. Isole `secrets`, `npcStatblocks` e `npcDetails`. Use `isStoryteller = false` em projeções de TV.

## Listas e dados de jogo

- A partir de 10 linhas, proíba `backdrop-filter` e `filter: drop-shadow()` nos itens e seus descendentes. Reserve-os a cabeçalhos únicos, popovers e modais. Prefira borda ou fundo simples e anime `stroke-dashoffset` só na linha em foco ou aberta.
- Faça o [teste da fotocópia](../../../docs/veu/componentes.md#teste-da-fotocópia). Exija sinal, forma e rótulo para que nenhum estado dependa só de cor ou movimento.
- Use `.font-mono-num` e `white-space: nowrap` nas [fórmulas e custos](../../../docs/veu/componentes.md#tipografia-de-dados-e-fórmulas). Limite cada linha de perícia a dois tamanhos de fonte.
- Para V5, aplique [da criação à ficha](../../../docs/veu/livros.md#v5-da-criação-à-ficha). Consulte [chronicle-rules](../chronicle-rules/SKILL.md) ao mudar cálculos e [chronicle-security](../chronicle-security/SKILL.md) ao mudar permissões ou dados expostos.

## Verificação

Para vistas reativas, compare repouso, intensidade alta e retorno ao repouso. Confira duas fichas lado a lado, troca de campanha e modo foco. Verifique se a projeção revela algum estado privado por cor, animação, áudio ou atributos do DOM.

Confira repouso, hover, foco por teclado, pressionado, selecionado e desabilitado quando aplicáveis. Mantenha ações descobríveis no toque. Verifique contraste de texto comum de pelo menos 4,5:1 e indicadores essenciais de 3:1 contra áreas adjacentes, inclusive nas extremidades de gradientes.

Aplique o [checklist visual obrigatório](../../../DESIGN.md#checklist-visual-de-entrega) e a lista negra na tela real. No DevKit, exercite também Desabilitado e Alerta Crítico. Em modais, alcance a última ação a 1280×720 e 1366×768. Se mudar o contrato compartilhado, atualize o exemplo vivo e o DESIGN.md.

Rode `npx vitest run src/lib/designGuard.test.ts` e `npm run typecheck`. Para lógica ou dados, rode também o teste Vitest do módulo alterado.
