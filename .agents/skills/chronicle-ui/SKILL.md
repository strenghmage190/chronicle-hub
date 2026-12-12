---
name: chronicle-ui
description: Implementar ou revisar interfaces do Chronicle Hub em TSX e CSS com variantes locais de controles, contraste, estados e temas de RPG no /devkit.
---

Antes de mudar TSX ou CSS de interface, leia o `DESIGN.md` na raiz do checkout.
Escolha um dos quatro shells e procure a peça no mapa de reuso. Consulte os módulos de `src/styles/` (importados por `src/app/globals.css`) e a folha dedicada do sistema (`v5-hunger-sheet.css`, `v20-codex-sheet.css`, `ordem-sheet.css`, `assim-sheet.css`, `generic-sheet.css`).
Use o [Atlas do Véu](../../../docs/veu/README.md) para decisões de composição e exemplos de CSS. Use o Asset Browser e Copiar spec de `/devkit` para localizar símbolos e contratos disponíveis. A aparência da galeria não limita a solução visual. Importe o componente de produção e mantenha dados de demonstração locais.

## Antes de criar ou redesenhar uma peça

1. **Acervo local.** Antes do CSS ou SVG, consulte [DESIGN.md](../../../DESIGN.md#identidade-em-jogo), [assets.ts](../../../src/app/devkit/assets.ts) e [Gestos de mesa](../../../docs/veu/botoes.html). Use o [mapa do acervo](../../../docs/veu/acervo.md) para localizar a textura ou símbolo no sistema ativo. Confira a prévia em `public/images/` ou no Asset Browser. Confira `--bg-base`, `--bg-surface`, `--accent` e `--border` em `src/styles/tokens-themes.css`. Não fixe cores de outro sistema.
2. **Pesquisa visual.** Compare a [edição da mesa](../../../docs/veu/livros.md) com uma referência da [lista de obras-irmãs por tarefa](../../../docs/veu/obras.md). Extraia uma decisão de composição e um gesto. Priorize fontes oficiais e confira termos das wikis no material adotado.
3. **Execução original.** Implemente em CSS e SVG próprios sobre os assets autorizados. Mantenha fanarts sem licença e textos de livros ou wikis fora do código. Para arquivos novos, siga a [verificação de origem](../../../docs/veu/acervo.md#3-implemente-e-confira-a-origem).

## Identidade, gesto e leitura

- Aplique o material, o gesto e as proibições da [linha do sistema](../../../DESIGN.md#identidade-em-jogo). Diferencie V5 e V20 pelo sistema ativo, mesmo quando compartilham o tema.
- Um gesto por interação e depois repouso. Só repita em estado crítico autorizado. Pare ao normalizar, fechar, ativar modo foco ou reduzir movimento.
- No máximo uma ação forte por bloco ou tela. Ajustes repetidos ficam neutros. Separe leitura de **Editar**, preserve ações de jogo e reorganize a grade antes de truncar dados. Mantenha diagnósticos técnicos fora da interface.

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

## Verificação

Para vistas reativas, compare repouso, intensidade alta e retorno ao repouso. Confira duas fichas lado a lado, troca de campanha e modo foco. Verifique se a projeção revela algum estado privado por cor, animação, áudio ou atributos do DOM.


Confira repouso, hover, foco por teclado, pressionado, selecionado e desabilitado quando aplicáveis. Mantenha ações descobríveis no toque. Verifique contraste de texto comum de pelo menos 4,5:1 e indicadores essenciais de 3:1 contra áreas adjacentes, inclusive nas extremidades de gradientes.
Confira a lista negra do `DESIGN.md`. Valide o componente a 375 px, com foco por teclado e nos estados relevantes da tela ou do seletor de estresse.
Se mudar o contrato compartilhado, atualize o exemplo vivo e a seção correspondente do `DESIGN.md`. Rode `npx vitest run src/lib/designGuard.test.ts` para verificar as sete regras automatizadas.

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
