# Cenas de mesa · componentes em movimento

Abra [o estudo interativo](componentes.html) no navegador. Troque o sistema, examine a gravura, use **Editar** para mudar o nome, ajuste a vida e passe de Ficha para Diário. Compare com o Modo foco. Os desenhos SVG, dados e controles são locais. Os valores e os limites são ilustrativos. A demonstração usa seis desenhos diferentes para explorar a leitura do recurso. Em produção consulte o [mapa de reuso](../../DESIGN.md#5-mapa-de-reuso) e as regras do módulo.

## Comece pela mudança que importa

Imagine o Narrador aplicando dano enquanto alguém edita um nome. O valor de vida muda imediatamente e a última marca esvazia. O nome conserva o cursor, a carta fica quieta e o restante da ficha continua no lugar. Se cinco jogadores recebem uma atualização juntos, limite o efeito às linhas alteradas. Nunca revele a existência de conteúdo privado por som, brilho ou movimento.

Os tempos abaixo são pontos de partida. Uma mesa de combate pede respostas mais curtas que a revelação de uma carta. Para o gesto de uma ação, veja também [Botões vivos](README.md#botões-vivos).

## Repertório por sistema

| Sistema | Card e campo | Vida ou recurso | Modal e troca de vista |
|---|---|---|---|
| Assimilação | A nervura percorre a amostra e uma folha abre na margem. No campo, um traço de lápis acompanha a pauta sob o valor. | A folha cheia ganha volume a partir do pecíolo. Na perda, a tinta seca no lugar. No cabo de guerra, mova a divisa compartilhada uma vez. | Abra a nota como folha presa pela lateral. No diário, a próxima página sobe alguns pixels e a etiqueta da amostra continua visível. |
| Beyonders | Ligue estrelas da carta por um traço. O foco abre uma linha fina do centro para as pontas como as réguas de um astrolábio. | Para a vida, acenda estrelas da mesma gravura do arcano. Reserve o círculo para um valor focal, como digestão, e deixe o percentual imóvel. | Apresente o detalhe como uma lâmina de tarô com filete duplo. A nova vista se abre a partir do centro. Preserve o Caminho na margem. |
| Ordem | No fotograma, faça aparecer o traço do áudio. Um sublinhado descontínuo e o número da evidência remetem ao formulário de arquivo. | Marque a nova faixa com tinta de carimbo. Separe os recursos pelos nomes e pelos símbolos adotados na ficha. | O laudo entra pela lateral da pasta. Um carimbo se assenta uma única vez. Ao trocar de pista, segure o índice no lugar. |
| V5 | Revele a borda da fotografia em luz vermelha. Uma linha de laca cresce sob o campo de nome. | Preserve caixa vazia, risco e cruz. Anime somente o risco acrescentado ou retirado. Reserve a vinheta para Fome autorizada. | Uma faixa carmesim anuncia o detalhe. Dissolva o texto novo sobre o fundo escuro, mantendo o retrato e a Fome estáveis. |
| V20 | Destaque a inicial no fólio e trace um segundo filete no campo ativo. | Mantenha as sete linhas e os estados reais. Um traço de tinta marca a linha alterada sem deslocar as penalidades. | Abra uma glosa na margem do códice. Uma inclinação sutil a partir da lombada sugere a troca de página. |
| Livre | Acompanhe a forma e o tema da mesa. Um ponto de rota ou uma régua pode marcar o foco. | Escolha o tracker configurado e mantenha unidade, limites e nome. Interpole apenas a representação gráfica. | Alinhe o painel ao objeto selecionado. Use um deslocamento curto na direção da navegação ou uma troca direta em telas densas. |

## 1. Cards e listas

Confira o [CSS de objetos e campos](objetos.css) com o [estudo aberto](componentes.html). Mude a forma de examinar o objeto junto com a composição. Escolha uma ação que descreva o que vai acontecer. Deixe a fotografia no card. No detalhe, interprete o assunto com um gesto novo em CSS ou SVG.

| Sistema | Card em repouso e interação | Campo em foco e durante a escrita |
|---|---|---|
| Assimilação | Amostra presa por fita em papel pautado. Aproxime levemente a imagem e solte pólen. | Uma nervura avança da direita e a folha cresce com a escrita. |
| Beyonders | Carta vertical com janela em arco. Incline o papel e atravesse a gravura com luz. | Um pequeno astro gira com a digitação entre duas réguas de tinta. |
| Ordem | Fotograma com hora impressa e ação em carimbo. Passe a luz pela emulsão. | Um lápis aparece sobre a ficha datilografada e a linha avança com o texto. |
| V5 | Cartaz com título sobre a fotografia. Revele a cor do eclipse. | Uma linha de laca se abre e forma uma gota abaixo do nome. |
| V20 | Fólio com lacre circular. Desloque o brilho na cera. | A primeira letra do valor vira uma capitular no espaço reservado junto ao campo. |
| Livre | Mostre uma janela do mapa. Desloque a mira até a rota. | A mira contrai no foco e a régua indica a fração do limite preenchida. |

- Para uma luz que acompanha o ponteiro, normalize a posição no card entre −0,5 e 0,5. Use o resultado para deslocar o reflexo sobre a cera ou inclinar o tarô em poucos graus. Ao sair, recoloque a luz no centro. O teclado recebe o realce central e um toque abre o detalhe imediatamente.
- Em repouso, mostre o nome, o estado atual e a ação possível. Escolha uma parte expressiva, como o fio que liga duas estrelas. Deixe as demais em repouso.
- Em hover com ponteiro fino ou foco de teclado, dê sinal em 120 ms e deixe o detalhe terminar em 350–650 ms. Em SVG, normalize o caminho com `pathLength="1"` e transicione `stroke-dashoffset`. Recorte a arte dentro de uma camada própria, preservando o contorno de foco.
- Em seleção persistente, mantenha marca e texto após a saída. No toque, abra o detalhe no primeiro gesto. Para uma única ação use link ou botão. Para uma ficha com editar, favoritar e excluir, use um contêiner com controles irmãos e foco individual.
- Reserve proporção para a arte ausente. Teste a lista com o nome mais longo e uma miniatura quebrada. Em celular, diminua a arte antes de cortar o nome.

## 2. Campos, busca e validação

Na bancada, `markField()` ajusta propriedades CSS no invólucro sem substituir o input. Experimente digitar, apagar, colar e voltar do Diário. Não derive ornamentos de senhas, segredos ou valores que o público não pode ver. Para uma capitular, use uma cópia decorativa marcada com `aria-hidden` e preserve o texto completo no campo. Garanta que o rótulo seja independente do nome do recurso de vida.

Mantenha o rótulo fora do valor. O sinal de foco pode nascer no material da tela sem alterar o tamanho do campo. Este exemplo complementa o estilo do input e preserva o contorno nativo.

```css
.linha-campo { position: relative; display: block; }
.linha-campo::after {
  content: "";
  position: absolute;
  inset: auto 0 0;
  height: 2px;
  pointer-events: none;
  background: var(--accent);
  transform: scaleX(0);
  transform-origin: left;
}
.linha-campo:focus-within::after { transform: scaleX(1); }
@media (prefers-reduced-motion: no-preference) {
  [data-fx="on"] .linha-campo::after { transition: transform 180ms ease-out; }
}
```

Na validação, explique como corrigir o valor com texto associado por `aria-describedby` e marque `aria-invalid`. Evite tremer a caixa, apagar o conteúdo ou anunciar erro a cada tecla. Em busca, mantenha a seleção e o cursor durante resultados assíncronos. Para autosave, diferencie “Salvando”, “Salvo” e “Falha ao salvar” pelo retorno da gravação. Nunca dispare um efeito de sucesso só porque o campo perdeu foco.

## 3. Vida, dano e recuperação

Faça um teste de silhueta. Sem a cor ou o título, ainda dá para distinguir os recursos? A escolha começa na informação. Escalas contínuas pedem posição ou extensão. Ferimentos pedem marcas discretas que preservem o tipo do dano. Um recurso configurável pode precisar dos dois formatos.

| Estudo em Cenas de mesa | Onde olhar | Como responde |
|---|---|---|
| Ramo de Assimilação | Folhas em lados alternados da nervura | A folha abre pela base ou encolhe deixando um vestígio. |
| Constelação de Beyonders | Estrelas iluminadas sobre a órbita | Cada estrela representa uma unidade. A perda deixa o círculo vazio e mantém o total visível. |
| Monitor de Ordem | Traçado e régua inferior | A extensão disponível avança ou recua. O pulso é uma ilustração fictícia. |
| Vitalidade V5 | Caixas com risco e cruz | Preserve a marca existente e desenhe só o risco novo. A cruz inicial da demo é um exemplo. |
| Códice V20 | Linha nomeada | O losango preenchido identifica cada nível ocupado. |
| Reserva livre | Posição do cursor na régua | A tinta muda de extensão e o número exato permanece visível. |

Consulte o desenho em `designs` e a atualização em `meter()` no [HTML](componentes.html). Os controles de soma e subtração servem à comparação visual. Não transporte esses cálculos para a ficha real.

1. Identifique o tracker real. V5 usa `ThreeStateTracker` para dano, V20 usa `V20HealthTrack`, Assimilação tem `HealthBands` e `TugOfWar`. Uma barra contínua serve apenas quando a mecânica é contínua.
2. Compare dois valores autorizados da mesma entidade. Na primeira carga ou mudança de personagem, desenhe o estado final sem simular cura. Atualize texto e semântica imediatamente. Para indicadores somente de leitura, exponha nome, valor e limites. Em caixas interativas, dê nome e estado a cada controle.
3. Em perda, mantenha a cor antiga só no trecho perdido e apague em 240–360 ms. Em cura, abra o trecho novo pela base em 180–280 ms. Evite piscar a tela. Preserve o valor legível em zero, máximo e valores desconhecidos.
4. Se uma segunda atualização chegar antes do fim, redirecione a transição ao último valor. Mantenha as chaves estáveis. Não enfileire pulsos nem reproduza o efeito quando o servidor confirmar o mesmo valor. No rollback, mostre a falha e restaure o estado confirmado.
5. Em barras horizontais, derive a fração visual entre 0 e 1 somente com máximo válido. Use `transform: scaleX(var(--fracao))` na tinta com origem à esquerda. Mantenha o texto fora dessa camada. Para mostrar o trecho perdido, sobreponha uma segunda tinta atrás da atual com a fração anterior e transicione até a nova.

### Outros recursos da ficha

Experimente os [controles de ensaio](recursos.js) lado a lado. Cada recurso precisa ter sua própria leitura mesmo sem cor, com valor e unidade visíveis. A bancada mostra variantes juntas para comparar linguagens. No app, respeite as opções da mesa, inclusive ao escolher entre PE, Sanidade e PD. Confira os nomes e limites no módulo.

| Sistema | Recursos e gesto |
|---|---|
| V5 | Gotas de Fome, traços de vontade, janelas de Humanidade e Máculas de tinta. Alinhe as dez posições nas duas últimas trilhas. Preencha Humanidade da esquerda e Máculas da direita, marcando sobreposições com cruz e texto. |
| V20 | Frascos de sangue, traços de vontade e losangos de Humanidade. Use a trilha moral da personagem quando aplicável. |
| Ordem | Medidor de PE inspirado em gravadores, uma fratura que avança na Sanidade e grupos de marcas de contagem para PD. |
| Beyonders | Balança da Alma com Vontade e Sussurros, onda de cristais para Espiritualidade e frasco graduado para Digestão. Reserve as estrelas para a vida. |
| Assimilação | No [cabo de guerra](livros.md#assimilação), dez pares de triângulos indicam os pontos disponíveis. Os círculos mostram níveis complementares. Ajustar os pontos não move o limite comum. Marque desgaste com elos que perdem o contorno interno. |
| Livre | Use a forma escolhida para a reserva da mesa. Energia e progresso são exemplos configuráveis. |

### Balança da Alma

Abra [Beyonders](componentes.html#beyonders). A edição 0.982S, páginas 86–89, 91 e 93–95 do PDF, substitui a barra genérica de Sanidade pela relação entre Humanidade e Divindade. A soma permanece dez. O exemplo começa em 9 e 1, como na Sequência 9. O estágio acompanha a Divindade. A balança é pequena para deixar as reservas e os ajustes ao alcance.

Cada prato reúne um valor e a sua reserva. À esquerda, Humanidade e Vontade. À direita, Divindade e Sussurros. Use + ou − na linha superior para mover a balança. Na linha inferior ajuste só os pontos. Para ir direto a outro par, toque no número superior. A grade aceita teclado e fecha com Escape. Vontade e Sussurros têm controles próprios. Na simulação, baixar o limite descarta o excedente e elevar o limite não preenche os pontos. O ensaio usa valores base. Em produção preserve os modificadores, as condições de luto, a autoridade do Narrador e as ações de [HumanityBar](../../packages/beyonders-sheet/styles/css/novo/app/components/HumanityBar.tsx). Nunca aplique automaticamente os ajustes livres do ensaio a uma ficha.

## 4. Modais e painéis

Para um detalhe narrativo, desenhe três planos. O [estudo em CSS](cenas.css) usa a [prancha de seis cenas](visoes.png) como exemplo.

1. **Ambiente.** Enquanto o detalhe está aberto, um degradê de luz ocupa o interior do painel. Um deslocamento lento entre dois enquadramentos dá profundidade. Para fundos sem arte, experimente luz lateral na cor da cena.
2. **Objeto.** Escolha uma ação própria do material. Esporos sobem diante da amostra, a escala astronômica gira, uma faixa atravessa a fita, a coroa do eclipse respira, o lacre reflete uma vela ou o radar varre o mapa. Preserve um ponto de atenção de cada vez.
3. **Leitura.** Título, texto e saída ficam imóveis e contrastados. Em celular, diminua a área da imagem e confira o acesso a Fechar. Para confirmações rápidas e ações destrutivas, priorize a decisão com um fundo discreto.

No exemplo, `dialog[open] .scene::after` ocupa a superfície interna. A camada externa só escurece a página. No Eclipse, o traço do sigilo envolve um disco incandescente e as brasas sobem com velocidades e fases distintas. Veja os [ornamentos SVG](ornamentos.js). Em Assimilação, cada folha abre a partir do caule conforme o traço chega ao seu ponto de inserção. O degradê fixa o contraste sob o texto. Cada sistema executa uma sequência por abertura e repousa. Pólen passa pela estufa, anéis giram no céu, uma lanterna vasculha a mata, a coroa do eclipse pulsa, a vela ilumina as margens do fólio ou uma faixa percorre o mapa. Compare a entrada e o repouso com o painel aberto. No produto, limite esse plano ao portal certo e impeça que intercepte cliques.

Reserve repetições para estados críticos autorizados. Interrompa ao normalizar ou fechar. Ofereça Modo foco antes de abrir e respeite movimento reduzido desde o primeiro quadro. Use somente arte autorizada para o público atual. Evite animações de tela inteira em vários diálogos empilhados.

Use o `Modal.tsx` compartilhado no app. A bancada offline usa `dialog` nativo para demonstrar o gesto isoladamente.

- Abra a partir do objeto escolhido. O fundo escurece em 120 ms e a superfície percorre 8–16 px em cerca de 200 ms. Evite escalar texto longo ou aplicar blur à página inteira.
- Ao abrir, identifique o título, leve o foco ao conteúdo adequado e mantenha a navegação dentro do diálogo. Numa confirmação destrutiva, dê preferência à opção segura. Preserve Escape e devolva o foco ao acionador, ou à próxima linha válida se ele sumir.
- Em telas baixas, limite a altura, permita rolagem interna e preserve as ações com o teclado virtual aberto. Na saída, dispense o ornamento imediatamente se ele atrasar o fechamento. O bloqueio de fundo acompanha o estado real do modal.

## 5. Transições de tela

Deixe shell, navegação e contexto persistentes. Anime só a região que chega. Experimente 180–260 ms com desaceleração. Na navegação inversa, restaure posição e seleção da lista. Em troca de rota, posicione o foco no novo título quando adequado. Em abas, mantenha o foco no controle de navegação.

- Evite remontar formulários para reiniciar CSS. Preserve rascunhos por entidade e respeite a política de salvamento. Em trocas rápidas A → B → C, ignore respostas atrasadas de B.
- Em troca de campanha ou permissão, retire os dados anteriores imediatamente, inclusive em capturas de transição. Exiba uma base neutra até a nova autorização. Não use sobreposição entre públicos.
- Com movimento reduzido, aplique o estado final sem deslocamento. Em modo foco, retire ornamentos mantendo foco, mensagem de erro, valor e seleção. Nada funcional depende de `animationend`.

## Telas de alta densidade

Use os [recortes de listas e tabelas](livros.md#listas-e-tabelas-densas) para escolher margens, hierarquia e ritmo. Teste a maior combinação de rótulos e ações permitida ao mesmo usuário.

- **Mapa e refúgio** (`TerritoryMapHub`, `RefugeMapView`). No máximo uma barra por borda do canvas. Produção, Moradores e Névoa começam recolhidos em cantos com espaço reservado. Abra um painel por vez, devolva o foco ao fechar e deixe a área de arraste livre. A 1280 e 375 px, confira os quatro cantos com zoom, seleção e painel aberto. Se faltar espaço, reúna os acionadores antes que as pílulas se toquem.
- **Escudo e minifichas** (`SessionDashboard`). Mantenha valor e ajuste juntos. Use botões neutros escuros para −3, −1, +1 e +3, com tinta de papel no modo Manila. Acima de três botões na barra, deixe −1 e +1 visíveis e mova os saltos maiores para **Ações ▾**. Identifique o recurso e o personagem no nome acessível de cada comando.
- **Perícias, Arsenal e Compêndios**. Simule o nome mais longo e dano com modificador. Quando o conteúdo não couber, passe de quatro colunas para duas ou ponha a métrica na segunda linha. Preserve nome, custo e dano sem reticências, inclusive com o Inspector aberto.
- **Leitura e edição**. Mostre nome, conceito e retrato em leitura. Em **Editar**, revele os campos e a URL, com Salvar e Cancelar próximos. Preserve rolagem e foco ao voltar. Gastar pontos e rolar dados continuam disponíveis na leitura conforme as permissões.

## Orçamento de GPU e leitura em preto e branco

Em listas com **10 ou mais linhas**, inclusive virtualizadas, proíba `backdrop-filter` e `filter: drop-shadow(...)` nos itens, filhos, SVGs e pseudo-elementos. Reserve esses filtros a cabeçalhos únicos, popovers e modais. Use borda, fundo sólido ou um gradiente simples. Anime `stroke-dashoffset` uma única vez no item em foco ou aberto. Não promova cada linha com `will-change`.

Ensaie 30 cards ou 28 perícias a 375 px. Role, expanda o item do meio e volte ao início. Inspecione estilos computados e a gravação de desempenho para confirmar que irmãos inativos não repintam a cada quadro. Valide em celular quando disponível e identifique simulações no relatório.

### Teste da fotocópia

Retire cor e movimento. Leia os estados lado a lado, com texto, forma e nome acessível. Oculte ícones redundantes com `aria-hidden="true"`. Nunca dependa de verde contra vermelho.

| Estado | Marcas que sobrevivem à fotocópia |
|---|---|
| Confirmado / Rumor | ✓ com linha contínua / ? com linha tracejada |
| Disponível / Escasso / Esgotado | Segmento cheio / hachurado / vazio com corte, sempre com quantidade |
| Dano / Cura | −3 e corte oblíquo / +3 e cruz, com o nome da operação |
| Treinado / Destreinado | Losango cheio / vazado junto ao rótulo, inclusive em Manila |

## Tipografia de dados e fórmulas

Aplique `.font-mono-num` com `white-space: nowrap` a cada fórmula, custo ou medida. Mantenha juntos `2d6 + 3d10`, `DT 20`, `16 / 24`, `+10 Vet.` e `15 m`. Use até dois tamanhos de fonte por linha de perícia. Deixe o nome quebrar e mova o valor inteiro para baixo antes de reduzir a fonte.

```html
<div class="flex min-w-0 flex-wrap items-baseline gap-x-3">
  <span>Ocultismo</span>
  <span class="font-mono-num whitespace-nowrap">+10 Vet.</span>
  <span class="font-mono-num whitespace-nowrap">DT 20</span>
</div>
```

Para uma fórmula livre maior que a própria coluna, ofereça rolagem horizontal local com acesso por teclado e nome acessível. Não corte o valor nem aplique `nowrap` à linha inteira.

## Carregamento, vazio e avisos

Mantenha navegação e barra lateral no lugar. Reserve o espaço da região pendente com `aria-busy` e linhas estáticas de tamanho plausível. Execute o gesto uma vez e deixe o símbolo imóvel enquanto aguarda. Só declare vazio após uma resposta autorizada. Se falhar, preserve o rascunho e ofereça **Tentar novamente** junto ao erro.

| Sistema | Gesto de carga | Vazio e ação quando permitida | Aviso após confirmação |
|---|---|---|---|
| Assimilação | Broto abre na margem | Nenhuma amostra · Registrar amostra | Etiqueta de campo · Amostra salva |
| Beyonders | Estrela completa um arco | Nenhuma âncora · Adicionar âncora | Filete de latão · Âncora salva |
| Ordem | Carretel avança um trecho | Nenhuma pista · Anexar pista | Carimbo · Pista anexada |
| V5 | Lacre ganha um corte de luz | Nenhum vínculo · Criar vínculo | Tarja diagonal · Vínculo criado |
| V20 | Filigrana fecha o canto | Nenhuma disciplina · Adicionar disciplina | Margem do códice · Disciplina adicionada |
| Livre | Traço do tema marca a régua | Nenhum recurso · Criar recurso | Marca do tema · Recurso criado |

Escolha os verbos no [dicionário de voz](../../.agents/skills/chronicle-craft/SKILL.md#voz-dos-controles). Adapte o exemplo ao fluxo existente. Anuncie uma confirmação com `role="status"` sem roubar foco. Erro que exige correção fica junto ao campo, associado por `aria-describedby`, mesmo após o aviso temporário sumir. Guarde nomes de serviços, variáveis e rastros de erro no diagnóstico interno. Sem efeitos, preserve texto e símbolo.

## Do papel à mesa

- **Assimilação**. Na bancada, tinta escura sobre papel `#e5e5ca`. Sobre a mesa `#090e0b`, clareie texto e nervuras, preserve ferrugem na marca de desgaste e use tinta escura apenas em recortes claros. Os valores identificam superfícies de referência. Use os tokens efetivos no componente.
- **Ordem**. O verde de estudo `#cdd7ce` não define a ficha. Em Ardósia, use texto claro e marca de treino clara. Em `[data-paper="manila"]`, use tinta escura e carimbo de contorno. Preserve o símbolo e a indicação “Treinada” nos dois modos. Confira foco, seleção, autofill e o tema herdado por popovers e modais em portais.
- **Livre**. Em `generic`, alterne o seletor da bancada mantendo o mesmo recurso. Para `data-theme="obsidian"`, experimente hierarquia editorial e bronze discreto. Para `dark-fantasy`, pergaminho e filetes de ferro. Para `cyber-noir`, radar ciano e marcas de HUD. Travessia é um exemplo. Em produção, derive cor e geometria do tema da mesa e preserve unidade, valor e edição na troca.

## Ensaio antes de entregar

Teste a 375 e 1280 px, com teclado e toque. Interrompa uma troca de vista, altere a vida duas vezes, abra e feche o detalhe por Escape, volte ao campo e confira o rascunho. Repita com movimento reduzido e modo foco. Examine também ausência de arte, dados lentos, erro de gravação e estado crítico quando o fluxo real permitir. A bancada serve para experimentar o movimento. Valide a integração na tela de produção alterada.
