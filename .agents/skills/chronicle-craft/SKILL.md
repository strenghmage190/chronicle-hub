---
name: chronicle-craft
description: Planejar direção de arte, composição, gestos e referências do Chronicle Hub em docs/veu/. Para implementar TSX ou CSS, consulte chronicle-ui.
---

# Chronicle Craft

Para uma composição nova, use `frontend-design`. Para crítica ou acabamento de uma tela existente, use `impeccable`. Consulte `ui-ux-pro-max` apenas quando faltar um padrão do design system, como escala tipográfica ou paleta. Evite carregar as três por padrão. Valide a escolha com a identidade do RPG e o modo de uso em mesa.

## Escolha o escopo

- **Modo Cirúrgico** · Para correção ou pedido pontual, mexa apenas no alvo e em dependências indispensáveis. Preserve layout, tema e comportamento adjacente. Pule a pesquisa e a exploração de alternativas.
- **Modo Estúdio** · Para tela nova ou redesenho solicitado, abra o Atlas, compare duas composições e valide a escolhida no laboratório ou /devkit. As etapas 1 e 2 abaixo pertencem a este modo.

Parta da [identidade em jogo](../../../DESIGN.md#identidade-em-jogo) e do [gesto e leitura](../../../DESIGN.md#gesto-único-e-leitura). Para tokens, TSX, acessibilidade e integração, use [chronicle-ui](../chronicle-ui/SKILL.md).

Para a criação e a ficha de Etmos, consulte [Brasil-Verso](references/brasil-verso.md) antes de propor a composição. A referência liga cada cena ao componente e à interação da mesa.

## 1. Acervo e referências

1. **Acervo local.** Antes do CSS ou SVG, consulte [DESIGN.md](../../../DESIGN.md#identidade-em-jogo), [assets.ts](../../../src/app/devkit/assets.ts) e [Gestos de mesa](../../../docs/veu/botoes.html). Use o [mapa do acervo](../../../docs/veu/acervo.md) para localizar a textura ou símbolo no sistema ativo. Confira a prévia em `public/images/` ou no Asset Browser.
2. **Pesquisa visual.** Compare a [edição da mesa](../../../docs/veu/livros.md) com uma referência da [lista de obras-irmãs por tarefa](../../../docs/veu/obras.md). Extraia uma decisão de composição e um gesto. Priorize fontes oficiais e confira termos das wikis no material adotado.
3. **Execução original.** Implemente em CSS e SVG próprios sobre os assets autorizados. Mantenha fanarts sem licença e textos de livros ou wikis fora do código. Para arquivos novos, siga a [verificação de origem](../../../docs/veu/acervo.md#3-implemente-e-confira-a-origem).

## 2. Direção de arte a partir da cena

Abra o [Atlas do Véu](../../../docs/veu/README.md) em criações e redesenhos. Veja a [prancha inicial](../../../docs/veu/estudos.png) ou as [variações de tarô, eco-horror e gravação encontrada](../../../docs/veu/inspiracoes.png) conforme a tarefa. Trate as obras como inspiração livre, sem impor uma paleta ou reproduzir uma tela existente. Escolha uma referência relevante e identifique uma decisão para experimentar, como recorte, escala ou gesto. Registre no atlas apenas referências úteis e duráveis com link direto e aplicação concreta.

Quando faltar uma fotografia, gravura ou textura importante, confira o acervo e gere arte original se necessário e disponível. Planeje o recorte móvel e o espaço para texto antes de gerar. Mantenha a interface interativa em HTML, CSS e SVG. Não use um mockup inteiro como fundo da tela.

Aplique a direção camaleônica do Véu em `DESIGN.md`, seção 3. No lobby, mantenha a base neutra e antecipe cada universo na própria capa. Dentro da mesa, parta de um gesto real. Se duas telas usam o mesmo grafo, por exemplo, V5 pode privilegiar o vínculo entre pessoas e Ordem pode privilegiar o exame de uma pista. Reuse o motor e desenhe a interação certa para cada caso.

Escolha a composição pela tarefa mais frequente e pelo conteúdo real.

- Defina o primeiro olhar, a próxima ação e o que pode ficar no Inspector ou no Modo Edição. Em uma lista densa, explore alinhamento, recuo e ritmo entre linhas antes de encaixotar cada item.
- Escolha uma característica do sistema que mude a organização da tela. Reaproveite essa linguagem da criação à ficha. Os exemplos abaixo são possibilidades.

Para uma cena nova, escolha o contexto nos [exemplos de composição](references/composicao.md).

Em mudanças amplas, comunique brevemente a escolha visual e o efeito esperado no uso. Esclareça dúvidas que mudem o fluxo ou as regras de jogo.

### Movimento da cena

Ao desenhar cards, campos, barras de vida, modais ou mudanças de tela, consulte a linha do sistema em [Cenas de mesa](../../../docs/veu/componentes.md#repertório-por-sistema). Experimente a [bancada interativa](../../../docs/veu/componentes.html) quando precisar comparar ritmos. As propostas podem variar por cena.

Para cards e campos, escolha o objeto e o jeito de escrever nele. Compare a amostra colada e sua pauta, a carta e sua régua celeste, o fotograma e sua ficha datilografada em [Cards e listas](../../../docs/veu/componentes.md#1-cards-e-listas). Varie enquadramento, posição do título, verbo da ação e resposta ao foco. Faça a luz responder à posição do ponteiro e preserve o objeto em foco ao abrir o detalhe. Reserve a fotografia para o card. No modal, desenhe um gesto próprio com CSS e SVG, como folhas surgindo ao longo de um caule ou um sigilo se formando em volta do eclipse. Preserve o plano de leitura imóvel.

Para cada [recurso da ficha](../../../docs/veu/componentes.md#outros-recursos-da-ficha), escolha um desenho que o distinga dos demais e preserve o vínculo entre trilhas dependentes. Para a vida, desenhe a silhueta conforme a mecânica. Compare o ramo, a constelação do tarô, o traçado e as duas trilhas de ferimentos em [Vida e dano](../../../docs/veu/componentes.md#3-vida-dano-e-recuperação). Evite trocar só a cor ou o raio das mesmas dez células. Em detalhes narrativos, componha ambiente, objeto e leitura. Use a [prancha de cenas](../../../docs/veu/visoes.png) para explorar materiais, luz e enquadramento. Em confirmações rotineiras, preserve a rapidez da decisão.

Escolha o que fica imóvel e qual objeto conduz o olhar. Na seleção de uma pista, a foto ganha definição, o laudo abre e o índice conserva a posição. Se o jogador recebe dano enquanto lê o laudo, atualize só o marcador. Diferencie o gesto local, a confirmação persistida e o evento vindo da mesa. Em ações frequentes, encurte o movimento e reduza ornamentos.

## 3. Composição e hierarquia

Em [telas de alta densidade](../../../docs/veu/componentes.md#telas-de-alta-densidade), compare duas entradas dos [recortes dos livros](../../../docs/veu/livros.md#listas-e-tabelas-densas) e escolha o alinhamento que permite comparar valores.

- **Material e profundidade.** Use luz localizada, recorte de imagem ou textura em pseudo-elemento com `pointer-events: none` onde ajude a separar planos. Mantenha texto e foco fora de máscaras. Evite repetir vidro, halos, cápsulas e molduras em toda seção.
- **Movimento com identidade.** Para botões expressivos, consulte [Botões vivos](../../../docs/veu/README.md#botões-vivos) e experimente [Gestos de mesa](../../../docs/veu/botoes.html). Escolha um gesto ligado ao objeto. Uma vinha pode abrir folhas em sequência, uma constelação pode se desenhar entre pontos. Dê resposta imediata, deixe a transformação terminar em repouso e recolha ao sair. Reserve a sequência longa para ações de destaque.
- **Ações.** Siga a seção 3 de `DESIGN.md`. Exemplo de combate com várias linhas de iniciativa — marque o turno atual por uma faixa e um símbolo, integre a rolagem à reserva de cada linha e dê destaque a “Encerrar turno” apenas para quem pode agir. Evite uma coluna de botões dourados repetidos.

- Identifique primeiro a regra, a unidade e o componente real. Qual objeto do universo mede esse recurso? Consulte [objetos e referências editoriais](../../../docs/veu/obras.md#objetos-reais-e-referências-editoriais). Em Beyonders 0.982S use a [Balança da Alma](../../../docs/veu/componentes.md#balança-da-alma) no lugar de Sanidade genérica. Agrupe Humanidade com Vontade e Divindade com Sussurros sob os respectivos pratos. Diferencie ajustes do limite e dos pontos disponíveis. Mantenha os dois lados visíveis juntos no celular.
- Reserve 1 a 1,5 rem entre grupos de dados e ao redor de títulos. Mantenha controles da mesma operação próximos. Em papel claro, confira contraste das legendas e do rodapé.

## Voz dos controles

Consulte o [glossário por universo](../../../docs/veu/glossario.md) ao escrever ações e estados vazios.

Escolha um verbo que descreva o resultado e uma ação possível no vazio. Use “Excluir definitivamente” quando houver perda irreversível. Mantenha Salvar, Cancelar e mensagens de erro inequívocos. Para V5, consulte [da criação à ficha](../../../docs/veu/livros.md#v5-da-criação-à-ficha).

## Regressões proibidas

- ❌ Título e botão dourado como única identidade → ✅ preservar o objeto do sistema e a hierarquia da tarefa.
- ❌ “Instintos (■)” → ✅ testar o glifo na fonte carregada e manter o nome legível sem o símbolo.

## 4. Revisão visual

Oculte mentalmente o título e os botões. O que ainda identifica a cena? Se a mesma grade servir para todos os sistemas trocando apenas a cor, reveja a composição. Em escala de cinza, confira se a seleção e a ação principal continuam reconhecíveis. Em cores, confira se a atmosfera chega ao conteúdo ou ficou restrita aos controles.

Conclua com o [QA comum](../../../AGENTS.md#qa-comum) e `npm run verify`.
