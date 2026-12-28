# Como criar o escudo do próximo RPG

Comece por uma cena que o mestre conduziria com uma mão ocupada. Escolha uma decisão recorrente, uma interrupção e um segredo. Essa combinação revela se o escudo funciona enquanto a mesa conversa.

## 1. Descobrir o que merece espaço

Use o nome do papel no [glossário](../../../../docs/veu/glossario.md). Consulte o capítulo do mestre, uma cena de exemplo, um oponente ou desafio e a ficha do jogador. Observe quais valores o mestre precisa comparar sem interromper a narração. Confira as ferramentas reais do produto antes de planejar equivalentes.

Para cada ferramenta, preencha uma linha com **pergunta de mesa | quem pode saber | dado de origem | gesto | efeito | como voltar**. Priorize o que bloqueia o próximo evento. Exemplos de Ordem:

| Pergunta | Público | Dado | Gesto | Resultado e volta |
|---|---|---|---|---|
| Quem ainda age? | Mestre | Rodada, fase, marcações | Avançar ou recuar | Renovar ao virar a rodada e recuperar marcações ao voltar |
| A criatura acertou? | Mestre até decidir revelar | Ação, teste, alvo | Expandir e rolar | Mostrar dados e resultado. Cancelar a aplicação mantém os PV |
| O grupo pode ver a pista? | Mestre prepara, mesa recebe a seleção | Pista com anotação privada | Conferir prévia e revelar | Projeção contém só campos públicos. Retirar da tela não apaga o que já foi visto |

Para definir o que a minificha herda da pessoa criada e o que deve permanecer privado, confira a [ligação entre ficha e escudo](ficha-do-jogador.md#10-ligar-criação-evolução-minificha-e-escudo).

## 2. Compor o espaço

Use o [guia de CSS](css-da-bancada.md) para dimensionar as colunas e manter o tema nas expansões e janelas.

A referência é [OrdemShield](../../../../src/components/devkit/OrdemShield.tsx) e seu [CSS](../../../../src/components/devkit/ordem-shield.css). Reaproveite a divisão de responsabilidades onde ela ajudar.

- **Topo** — nome da cena, mudança de atividade e o estado coletivo que altera decisões. Mostre valor e consequência em poucas palavras. Só inclua um relógio se houver motivo na regra ou na condução. Uma crise individual não muda a atmosfera de todos por padrão.
- **Equipe** — uma linha por pessoa com nome, recurso decisivo e exceção importante. Abra a minificha quando precisar de detalhes. Se autorizado, ajustar ali deve atualizar a mesma leitura da ficha e do conflito.
- **Centro** — a tarefa em andamento ocupa o maior espaço. Em Ordem alterna investigação, combate e notas. Escolha os verbos do novo jogo. Conversar, negociar, atravessar ou preparar uma magia podem merecer o centro.
- **Apoio** — mantenha acessíveis a última rolagem, as mensagens, a improvisação e a regra em debate. Selecionar uma dessas ferramentas deve preservar a cena, a seleção e os rascunhos centrais.
- **Pouca largura** — preserve a ação atual primeiro, com acesso curto à equipe e ao apoio. Compare uma coluna com expansões e uma faixa de alternância com estado preservado. Meça a coluna real, inclusive com tela dividida.

Para dar unidade, use o mesmo símbolo, valor, nome e reação vistos na ficha. Mude a escala e a quantidade de informação. Um selo de missão pode localizar uma criatura no bestiário e reaparecer na leitura. Reserve contraste para quem age, quem corre perigo e a ação do momento.

## 3. Montar por cenas jogáveis

Trate as linhas como opções de construção. Faça o menor percurso que termina numa decisão real. Só acrescente uma ferramenta quando houver uma pergunta que ela resolva.

| Peça de Ordem | Percurso para experimentar | O que decidir de novo no próximo jogo |
|---|---|---|
| Estrutura, Membrana e urgência | Mudar a pressão, ler consequência, recuar e restaurar só o controle escolhido | Existe pressão coletiva, tempo, território ou apenas contexto narrativo? |
| [Equipe e minifichas](../../../../src/components/devkit/OrdemFieldTeam.tsx) | Abrir, ajustar, verificar zero, fechar e comparar | Quais recursos são públicos, privados ou editáveis pelo mestre? |
| [Pistas](../../../../src/components/devkit/OrdemClueBoard.tsx) | Criar, editar, buscar por cena, conferir e revelar | O material é evidência, rumor, mapa, dívida, relação ou descoberta? |
| [Rolagens](../../../../src/components/devkit/OrdemTableRolls.tsx) | Definir público antes de rolar, conferir resultado e consultar histórico | O que importa além do total? Faces, escolhas, custos, oposição? |
| [Bilhetes](../../../../src/components/devkit/OrdemLetterBox.tsx) | Escolher destinatário, enviar na simulação, ler, responder e voltar | Quem recebe cada resposta? Pode haver mestre auxiliar? |
| [Gerador](../../../../src/components/devkit/OrdemSceneGenerator.tsx) | Sortear, personalizar, preparar em privado e pré-visualizar a projeção | Quais detalhes fazem a cena pertencer a este universo? |
| [Manual](../../../../src/components/devkit/OrdemFieldManual.tsx) | Buscar pelo termo falado na mesa, fixar a regra e retornar à ação | Qual exceção gera discussão? Informar edição, referência e exemplo curto |
| [Conflito](../../../../src/components/devkit/OrdemInitiative.tsx) | Incluir, ordenar, agir, escolher alvo, conferir, aplicar, remover e recuar | Há fila, simultaneidade, disputa narrativa, perseguição ou outro procedimento? |
| [Notas](../../../../src/components/devkit/OrdemMasterNotes.tsx) | Escrever sem abrir janela, guardar, fixar, buscar, editar e cancelar | Separar rascunho, memória privada e texto destinado à mesa |

**Limite de privacidade.** Examine [cluePreview](../../../../src/components/devkit/ordemClues.ts) e [projection](../../../../src/components/devkit/ordemScenes.ts) como exemplos de seleção explícita de campos. Teste com um segredo sentinela em notas, tática e bilhete. Confira o objeto enviado, além do que aparece. Em produção, autorize leitura na origem, inclusive histórico, exportação e projeção. Dados simulados locais não comprovam permissões.

## 4. Projetar o equivalente ao bestiário

Descubra primeiro qual entidade o mestre reutiliza. Pode ser uma pessoa, facção, criatura, perigo ambiental ou desafio. Extraia uma ficha concreta do material adotado.

1. **Catálogo.** Nome, marca reconhecível, dado útil e origem. Se o modelo já é jogável, ofereça inclusão direta e personalização separadas. Instâncias têm identidades próprias. Ferir uma cópia não pode ferir a outra.
2. **Consulta.** Ao selecionar na lista, abra uma leitura compacta sem perder rodada e equipe. Mostre o que muda a escolha imediata. Expanda só a ação escolhida. [VigiliaSheet](../../../../src/components/devkit/OrdemVigilia.tsx) surgiu porque o mestre precisava agir sem atravessar o formulário.
3. **Resolução.** Selecione alvo e custo, role uma vez, explique as faces relevantes, permita conferir e aplicar uma vez. Trocar alvo ou ação invalida resultado anterior. Alterar a ordem preserva a identidade de quem age. Recuar uma fase não deve desfazer dano inadvertidamente.
4. **Autoria.** Separe criar e editar da leitura. Agrupe campos pela decisão. Mantenha rascunhos ao alternar seções e proteja alterações no cancelamento. O [editor do Básico](../../../../src/components/devkit/OrdemThreat.tsx) e a Vigília usam regras diferentes. Compartilhe apenas o que tem o mesmo significado.
5. **Exceções.** Se o livro resolve um monstro por perseguição, ofereça os marcos da fuga. Criar PV ou iniciativa para preencher o layout muda a regra. Identifique gatilhos que continuam manuais.

## 5. Transferir a experiência

São hipóteses de interface para conferir com cada edição, sem criar mecânicas.

| Sistema | Centro e equipe | Interrupção que precisa funcionar |
|---|---|---|
| Vampiro V5 | Narrador acompanha a coterie e uma relação em disputa. Exiba Fome autorizada e destaque faces de Fome pelo desenho | Consultar uma complicação sem expor o segredo do interlocutor nem perder a rolagem |
| Assimilação | Assimilador acompanha Grupo e Refúgio. A bandeja preserva a ordem dos dados e a seleção por símbolo | Conferir Determinação e voltar para desmarcar uma face sem refazer o teste |
| Etmos | Mestre acompanha a intenção, a frase em composição e o grau acordado. Mostre custo previsto e saldo | Consultar uma palavra e voltar à frase intacta. O grau depende da decisão em mesa |
| Beyonders | Mestre acompanha a organização e a investigação. Diferencie registros públicos de descobertas ocultas | Abrir a referência de um Caminho sem revelar a informação privada na projeção |

## 6. Ensaiar antes de dizer que está pronto

Simule três participantes, depois um grupo que precise rolar a lista. Interrompa a ação com um bilhete e uma consulta. Volte, resolva a ação, confira no resumo e troque A → B → A. Teste também zero participantes, um único alvo possível, nomes repetidos e textos extensos. Confira se o mestre ainda consegue responder **quem age, o que mudou e quem ficou sabendo** sem reconstruir a cena.
