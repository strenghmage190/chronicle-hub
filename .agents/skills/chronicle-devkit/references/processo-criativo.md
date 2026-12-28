# Como encontrar a identidade jogável

Use estas etapas para uma linguagem visual nova ou para diagnosticar uma peça que perdeu personalidade. Em ajustes pequenos, comece na decisão que está falhando.

## 1. Ler o livro com uma cena em mente

Consulte uma capa ou abertura, uma página de regra, a ficha e uma situação de jogo. Registre onde a leitura começa, o que é manuscrito, repetido, recortado ou marcado e qual gesto o jogador faz com a informação. Diferencie o material observado da sua interpretação. Procure primeiro o [acervo](../../../../src/app/devkit/assets.ts) e siga o [fluxo de referências](../../../../docs/veu/acervo.md). Trabalhe com os recursos autorizados e mantenha páginas protegidas fora da distribuição.

Escolha uma tensão concreta. Em Ordem, o registro oficial tenta manter uma ocorrência sob controle enquanto a Membrana cede. Isso sugere campos alinhados e sinais de desgaste nas bordas. Se uma referência só contribuir com uma cor, procure o que ela ensina sobre leitura, ritmo ou gesto.

## 2. Definir o objeto e o gesto

Complete em uma frase “Quando ___ acontece, ___ faz ___ e percebe ___”. Derive as decisões abaixo. Registre-as no plano ou no próprio estudo, conforme o pedido.

| Decisão | Exemplo observado na bancada de Ordem | Pergunta para outro universo |
|---|---|---|
| Suporte | Dossiê, papel manila, ardósia | O que estaria sobre a mesa desse personagem? |
| Hierarquia | Nome de leitura imediata, rótulo de arquivo, números alinhados | O que o jogador lê em voz alta e o que só consulta? |
| Evidência de ação | Carimbo ao incluir, dado escolhido no ritual | Que marca confirma que o gesto terminou? |
| Símbolo | Selos próprios distinguem missão, ferramenta ou criatura | O desenho ainda é reconhecível pequeno e sem cor? |
| Estado | Desgaste físico, mental e fadiga na ficha. Membrana no escudo | De quem é a mudança e o que a faz recuar? |

Teste a hipótese antes de desenhar a página inteira. Um bom primeiro conjunto inclui ação principal, controle de valor, item selecionado e resultado. Esses quatro elementos revelam contraste, hierarquia, identidade e feedback.

## 3. Comparar composições com a mesma tarefa

Use os mesmos dados, largura, tema e estado crítico. Compare visão do contexto, ações até o resultado, espaço em repouso e facilidade de voltar atrás. Registre por que uma opção venceu. Se o pedido for por duas variantes visuais, preserve a mesma mecânica. Se forem duas edições, valide o procedimento de cada uma separadamente.

**Exemplo de Assimilação.** Experimente A com a bandeja na pauta e B com uma folha lateral. Em ambas mantenha uma face, consulte outro recurso, volte e desfaça a escolha. Confira a ordem, os símbolos, os totais e o foco. Prefira a que sustenta a decisão com menos interrupções dentro da largura disponível. Não avance para a ficha quando o pedido terminar na bandeja.

## 4. Construir a matéria em camadas

Para transformar a direção escolhida em estilos, siga o [guia de CSS](css-da-bancada.md).

- **Base** — escolha uma superfície contínua para o conjunto. Compartilhe textura e iluminação entre quadro, barra e entorno. Se o interior de cada medidor parecer pertencer a outro livro, remova o segundo fundo e use máscara só no preenchimento.
- **Informação** — estabilize alinhamento, contraste e tamanho dos números antes da ornamentação. Separe título, corpo, rótulo e valor pela função. Teste nomes portugueses compridos e fonte de reserva.
- **Marca** — desenhe SVGs com espessura e silhueta aparentadas. Use cor herdada, texto acessível para o significado e esconda ornamento da árvore de acessibilidade. Teste o desenho no tamanho final. Um emblema maior na consulta pode substituir vários ícones repetidos.
- **Ação** — faça o botão principal parecer uma ação daquele universo. Defina repouso, foco, pressionado, indisponível, erro e conclusão. Fechar deve ter nome, área confortável, Escape quando aplicável e devolver o foco ao ponto de partida.
- **Transformação** — ligue a reação ao evento real. O ritual reage à rolagem aceita e repousa com o resultado ainda legível. O efeito visual nunca decide a regra, duplica gasto ou exige esperar para ler.

Use tokens e superfícies do sistema. Ao criar mídia nova siga [mídia](../../rpg-media-pipeline/SKILL.md). Confira também as regras específicas para Etmos e V5 no projeto.

## 5. Deixar a tensão aparecer sem perder a leitura

Mapeie **origem → limiar → região afetada → sinal estático → recuperação**. Em Ordem, compare os controles de desgaste de [OrdemLab](../../../../src/components/devkit/OrdemLab.tsx) e a pressão coletiva em [OrdemShield](../../../../src/components/devkit/OrdemShield.tsx). O controle manual do estudo serve para testar extremos. O automático deve derivar da fonte real.

Teste antes do limiar, no limiar, no extremo e após recuperar. Preserve números, ações e alvo clicável. Não obrigue todo RPG a deteriorar. Um sistema pode expressar progresso por acúmulo, revelação ou transformação. Com foco ou movimento reduzido, conserve texto, seleção e resultado.

## 6. Escolher entre linha, expansão, painel e modal

| Situação | Primeira solução a testar |
|---|---|
| Repetição rápida, como ajustar PV | Controle junto ao valor, com limite e retorno visível |
| Comparar e agir mantendo o turno visível | Linha expansível, lista de ações e detalhes recolhidos |
| Consultar uma referência enquanto se faz outra coisa | Painel de apoio independente da cena |
| Editar muitos campos | Modo de edição separado, agrupado por tarefa, com Salvar e Cancelar |
| Decisão curta que exige concentração, como confirmar alvo e consequência | Prévia contextual ou modal focado, conforme o custo do erro |

Na Vigília a consulta de uma criatura passou do formulário para a coluna de combate. A consulta ganhou ações diretas e o editor continuou completo. O ganho é mensurável se o mestre consegue escolher um ataque sem percorrer campos de cadastro.

## 7. Transformar críticas em testes

- **“Está grande.”** Compare uma linha, três participantes e uma lista cheia. Retire cabeçalhos duplicados e detalhes ociosos. Preserve alvos de toque. Teste a coluna estreita dentro do desktop.
- **“Está sem carisma.”** Oculte o título. Que detalhe do desenho ou do gesto ainda identifica o RPG? Troque um detalhe genérico por algo ligado à cena e compare de novo.
- **“Está desconexo.”** Compare barra, cartão, aba e janela lado a lado. Confira herança do tema inclusive em portais, posição da textura, borda e estado ativo.
- **“Precisa ser modal?”** Repita a mesma tarefa com e sem a janela. Conte interrupções, verifique o que deixa de ser visível e teste o retorno pelo teclado.
- **“Ficou bonito, mas atrapalha.”** Desligue os efeitos. Se desaparecer o significado, acrescente uma indicação textual ou de forma. Se a tarefa ficar mais rápida, reduza ou retire a animação.
