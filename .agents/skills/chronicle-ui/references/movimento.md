# Interações e estados

## Componentes em movimento

Consulte a seção correspondente de [Cenas de mesa](../../../../docs/veu/componentes.md) e o [exemplo offline](../../../../docs/veu/componentes.html). Em produção preserve os componentes reais e os contratos de `DESIGN.md`.

- **Cards.** Confira as áreas de imagem, ação e título em [objetos.css](../../../../docs/veu/objetos.css). Separe seleção de hover. Anime a ilustração dentro de sua área, mantenha o foco visível e evite ações interativas aninhadas.
- **Inputs.** Use o entorno do campo para desenhar o foco. Em campos públicos, uma capitular ou um astro pode responder ao texto sem remontar o input. Reserve espaço para o ornamento e teste colagem e limpeza. Preserve rótulo, cursor, composição de texto e mensagens de erro. Diferencie edição local de gravação confirmada.
- **Vida e recursos.** Consulte [as trilhas por sistema](../../../../docs/veu/componentes.md#outros-recursos-da-ficha). Diferencie PE, Sanidade, Fome e demais reservas por forma e resposta. Alinhe Humanidade e Máculas em sentidos opostos e sinalize colisões. Escolha o tracker do sistema. Diferencie posição contínua, contagem discreta e estados por ferimento. Preserve o valor e a geometria funcional ao desligar efeitos. Exiba o valor autorizado imediatamente e anime só o trecho alterado. Distinga dano, cura, primeira carga e reversão de erro.
- **Modais.** Preserve foco inicial, Escape, retorno ao acionador e acesso às ações com teclado virtual. Use [traços SVG e efeitos CSS](../../../../docs/veu/ornamentos.js) para o fundo interno sem duplicar a capa. Em detalhes narrativos, separe a entrada do painel, o fundo ambiente e o objeto em movimento. Consulte [cenas.css](../../../../docs/veu/cenas.css). Limite o efeito à instância aberta, sem mover o texto. Confira o movimento dentro do painel durante a entrada e o repouso com ele ainda aberto. Teste pseudo-elementos e backdrop em modo foco e movimento reduzido.
- **Telas.** Mantenha o contexto de navegação. Anime a região nova sem remontar campos ou carregar conteúdo da mesa anterior durante a transição.

## Hover, foco e pressão

Para animar um controle, abra a [receita de botões vivos](../../../../docs/veu/README.md#botões-vivos) e consulte o [HTML com CSS e SVG](../../../../docs/veu/botoes.html). Aplique só o efeito adequado à tarefa.

- Separe o rótulo da camada de luz e do desenho. Anime a opacidade do degradê, o traço do caminho SVG e a escala das folhas. Mantenha a caixa estável e reserve espaço para nomes longos.
- Restrinja hover a `(hover: hover) and (pointer: fine)`. Ofereça `:focus-visible` com contorno próprio e `:active` imediato no toque. Evite timers de JavaScript e nunca aguarde o fim da animação para executar a ação.
- Confira contraste no meio da transição, saída rápida e reentrada. Teste primeiro toque, desabilitado, modo foco e movimento reduzido. Garanta que o ornamento não capture cliques ou continue crescendo após a saída.

## Estado visual do Véu

- Resolva o sistema pelo catálogo e use o `data-theme` efetivo. V5 e V20 compartilham `crimson-gothic`. Restrinja efeitos específicos à raiz da ficha ou ferramenta. Em componentes compartilhados, consuma tokens semânticos e deixe o tema fornecer as cores.
- Derive a reação de dados autorizados já presentes na vista. Reuse o seletor local existente ou exponha um estado discreto como `data-mood` no componente. Evite gravar estado visual derivado no Firebase ou colocar o humor de uma ficha no HTML global. Sem dados, use a aparência neutra.
- Mude uma propriedade localizada, como a opacidade de uma vinheta ou a extensão de uma nervura. Preserve dimensões, leitura e alvos. Em modo foco desligue a decoração. Com movimento reduzido mostre o estado final sem pulso ou transição.
