# Ficha do jogador, da primeira peça à mesa

Use esta sequência para construir ou revisar a ficha de outro RPG. Comece pelo primeiro passo ausente no escopo pedido. Se pedirem apenas uma peça, teste a ligação com as vizinhas sem reconstruir tudo. As referências de Ordem são exemplos de projeto. Confira as regras no material adotado para o RPG de destino.

## 1. Escolher a cena que a ficha precisa sustentar

Escreva uma situação de um turno na voz de quem joga. Por exemplo, “Estou ferida, preciso escolher entre investigar e usar um recurso. Quero saber minha chance, o custo e o que aconteceu depois”. Identifique a informação que precisa ficar visível antes, durante e depois da escolha.

**Saída** — um percurso de consulta, decisão, resolução e consequência. Se o jogo for narrativo, a resolução pode ser uma escolha em conjunto. Não crie dados ou combate só para preencher a sequência.

## 2. Ler o livro e separar as variantes

Compare a ficha em branco, uma personagem pronta, a criação, um exemplo de teste e um trecho de recuperação. Para cada dado relevante, registre nome usado na mesa, origem, quem pode vê-lo, quando muda e qual regra o limita. Anote a edição e a página das exceções. Separe valores escolhidos, derivados, temporários e de apresentação.

| Exemplo de Ordem | O que precisa continuar distinto |
|---|---|
| Básico com e sem Determinação | Uma opção muda quais recursos estão em uso. Desligá-la não deve apagar os valores guardados |
| Renascimento Legado | A opção de converter dados em bônus pertence à variante. Confira o limite e a prévia da troca |
| Contos da Vigília | Atributo e perícia têm dados próprios. Use a rolagem alta ou baixa do teste quando a ação pedir |
| Papel manila e ardósia | A superfície altera leitura, contraste e acabamento. A mesma ação com os mesmos dados mantém o resultado |

**Teste** — explique por que um campo aparece, fica indisponível ou desaparece em cada caso. Se um dado não estiver documentado, mantenha o exemplo identificado como hipótese.

## 3. Extrair a linguagem da personagem

Use o [processo criativo](processo-criativo.md). Escolha uma peça que dê identidade à pessoa, uma que revele seu estado e uma que responda a uma decisão. Em Ordem são a credencial, o monitor e o ritual de dados. Desenhe as três juntas, com dados locais coerentes e uma ação real.

**Teste** — esconda o nome do sistema e desligue os efeitos. Ainda deve ser possível identificar o universo, a pessoa, o risco e a próxima ação. Se todas as partes competirem, reduza o contraste das molduras antes de diminuir o texto.

## 4. Ensaiar os controles antes de montar a página

Confira o [guia de CSS](css-da-bancada.md) para controles, medidores, composição e estados no contêiner real.

Monte uma amostra com ação principal, alternativa, ação destrutiva, seletor, busca, valor ajustável, cartão com detalhe e fechamento. Teste ativo, indisponível, vazio, foco, erro e retorno. Faça o mesmo verbo ter o mesmo efeito no cartão, no detalhe e na minificha.

- Ajustar um valor recorrente pode acontecer na linha. Mantenha nome, atual, máximo, unidade e limites próximos.
- Selecionar uma perícia pede busca e retorno à escolha. Trocar o filtro não deve rolar dados.
- Ler uma habilidade pede custo, condição e efeito. Editar a descrição é outra tarefa.
- Para um modal necessário, verifique tema no portal, título, foco inicial, Escape, retorno ao acionador e descarte de rascunho. Preserve o contexto nos fluxos em que a comparação é essencial.

**Teste** — faça uma operação inteira com teclado e outra com toque. Verifique se a marca de fechamento continua visível sobre a textura no estado crítico.

## 5. Montar a identidade e o monitor compacto

Comece com retrato ou substituto, nome, identidade mecânica curta e os recursos que mudam durante uma ação. Separe consultas raras, como evolução, de comandos frequentes. No exemplo de Ordem, nível ou NEX, carga e testes de lesão ocupam uma faixa de atalhos. Expanda o registro ao tocar, sem deixar todo o formulário aberto.

Use [OrdemMeters](../../../../src/components/devkit/OrdemMeters.tsx) para estudar a escolha dos medidores e [OrdemCredential](../../../../src/components/devkit/OrdemCredential.tsx) para estudar edição de identidade. Trate o conjunto como uma única superfície. Varie o preenchimento da barra, sem acrescentar uma moldura e um fundo a cada valor.

**Teste** — experimente nome longo, ausência de retrato, recurso cheio, um ponto, zero e recuperação. A largura dos números não deve deslocar os botões. Compare também uma personagem com poucos recursos e outra com todos os opcionais.

## 6. Transformar estado em evidência visual

Mapeie o que muda no corpo, na mente, no equipamento e na cena, se esses conceitos existirem. Em Ordem, `meterWear` combina sinais individuais. A pressão do escudo tem outra origem. O vínculo ou a cicatriz pode deixar um traço quando o perigo passa, se a narrativa justificar.

**Teste** — force o extremo na bancada, retorne ao automático e altere o recurso de verdade. Confira se a marca avança e recua conforme esperado e se o modo foco mantém a informação. Nunca derive uma penalidade mecânica do efeito CSS.

## 7. Fazer uma rolagem completa

Ligue atributo, perícia, modificadores, dificuldade ou oposição, público, fórmula, dados, resultado e histórico quando aplicáveis. Mantenha os valores de base separados dos efeitos atuais. Identifique por forma ou texto quais dados contaram. Se a escolha anterior mudar, invalide resultados dependentes dela.

**Ensaio determinístico da bancada** — confira [pool e resolve](../../../../src/components/devkit/ordemRoll.ts) antes de animar o [rolador](../../../../src/components/devkit/OrdemRollModal.tsx).

| Variante | Entrada fixa | Leitura esperada |
|---|---|---|
| Básico | Atributo 2, bônus 5, faces 3 e 17 | Mantém 17 e mostra 22 |
| Básico | Atributo 0, mesmo bônus e faces | Mantém 3 e mostra 8 |
| Legado | Atributo 3, bônus 5, uma conversão, faces 3 e 17 | Restam dois dados e o bônus passa a 8. Total 25 |
| Vigília | d8 e d6, faces 5 e 4 | Total 9, alta 5 e baixa 4. Uma ação RA+1 causa 6 se acertar |

Repita com exemplos do livro de destino. A animação pode revelar os dados já resolvidos. Ela não deve gerar uma segunda rolagem.

## 8. Ligar os módulos pelas consequências

Percorra as linhas que existem no sistema. Confira o efeito em outro ponto da ficha depois de cada ação.

| Sequência de trabalho | Primeiro percurso verificável | Caso que costuma quebrar |
|---|---|---|
| Defesa, reações e sobrevivência | Consultar defesa, escolher reação e conferir disponibilidade | Reabrir a tela devolve uma reação já usada |
| Equipamentos e inventário | Buscar, adicionar, equipar, consumir, remover e conferir carga ou proteção | Quantidade zero reaparece como uma unidade |
| Armas, ataques e dano | Escolher arma e alvo, resolver ataque, conferir redução e PV, aplicar | Um clique repetido debita munição ou dano duas vezes |
| Habilidades, poderes e rituais | Conferir requisitos, variante, custo e saldo. Resolver e registrar uso | Cancelar a prévia cobra custo ou altera duração |
| Condições, ferimentos e traumas | Aplicar, ler a origem do modificador, remover ou expirar | Editar a base com o efeito ativo incorpora a penalidade para sempre |
| Afinidade, pacto e progressão | Comparar requisito, escolha, marco e consequência | Alterar classe deixa uma trilha incompatível sem aviso |
| História, aparência, personalidade e vínculos | Escrever, trocar de seção, voltar e salvar ou descartar | Um rascunho substitui outro ou informação privada chega à mesa |
| Repouso e mudança de cena | Planejar ações, conferir recuperação e iniciar outra cena | O reset apaga condições duradouras ou restaura recursos indevidos |

Use o [mapa de construção](mapa-de-construcao.md) para abrir os exemplos correspondentes. Quando uma operação tiver várias consequências, mostre o que será aplicado junto. Na bancada, identifique claramente qualquer parcela simulada ou manual.

## 9. Montar a ficha para consulta durante o jogo

Agrupe por perguntas do jogador. Em Ordem, [a prévia](../../../../src/components/devkit/OrdemLab.tsx) mantém o monitor ao lado de Perícias, Combate, Grimório, Inventário ou Caso. O [CSS da prévia](../../../../src/components/devkit/ordem-preview.css) reorganiza o mesmo conteúdo pela largura do contêiner. Use o exemplo para estudar hierarquia, sem impor essas abas a outro jogo.

- **Desktop** — compare monitor lateral mais área ativa com uma faixa superior mais conteúdo amplo. Conte ações para encontrar um teste e verificar o recurso depois dele.
- **Tela dividida** — confira a ficha dentro da coluna real. Preserve nome, risco e retorno à ação. Recolha descrições longas antes de comprimir valores.
- **Celular** — mantenha atalhos curtos para vitais, tarefa atual e dados. O jogador deve alcançar a ação sem atravessar a ficha inteira. Trocar de seção preserva a pessoa e a seleção.
- **Edição** — use campos extensos só quando solicitados. Salvar, cancelar, corrigir erro e voltar precisam de destinos previsíveis.

**Teste** — selecione uma perícia, consulte um item e volte. Depois abra uma anotação, altere um recurso e compare o resumo. Confira se só a seção visível recebe foco.

## 10. Ligar criação, evolução, minificha e escudo

Use uma pessoa de teste do início ao fim. No DevKit, simule localmente apenas os trechos solicitados. Para a integração real, confira os pontos existentes antes de criar telas paralelas.

| Superfície | O que precisa atravessar a fronteira |
|---|---|
| [Criação](../../../../src/components/character/CharacterCreationWizard.tsx) e [estrutura guiada](../../../../src/components/character/wizard/WizardShell.tsx) | Rascunho, escolhas dependentes, limites, privacidade, resumo e validação. Compare os modos rápido e guiado onde existirem |
| [Ficha do sistema](../../../../src/components/character/SystemCharacterSheet.tsx) e [layout compartilhado](../../../../src/components/character/shared/SheetCockpitLayout.tsx) | A pessoa criada abre com os mesmos valores e opções. Respeite leitura, edição, estado de gravação e recuperação de falha |
| [Gaveta de dados](../../../../src/components/dice/DiceDrawerPanel.tsx) | Mesma fórmula, personagem, público e efeitos. Confira favoritos e histórico sem duplicar o evento |
| [Minificha de Ordem](../../../../src/components/storyteller/mini-sheets/OrdemMiniSheet.tsx) e [equipe local](../../../../src/components/devkit/OrdemFieldTeam.tsx) | Identidade curta, sinais necessários e controles autorizados. Não replique todas as abas. Confira uma mudança nos dois sentidos |
| [Escudo do Mestre](escudo-do-mestre.md) | A mesma pessoa deve ser reconhecível na equipe, no conflito e nas rolagens. Separe o que a pessoa vê, o que o mestre sabe e o que se projeta |

**Teste** — compare criação, leitura, evolução e reabertura com zero, opção desligada e cadastro antigo. Quando houver persistência, confirme autorização com contas distintas e verifique os dados recebidos. Na bancada local, registre que a autorização e a gravação remota estão fora da evidência.

## 11. Adaptar a outro sistema

As propostas abaixo são hipóteses visuais. Valide regras, termos e permissões na edição adotada.

| RPG | O que experimentar na ficha | Como reconhecer a mesma pessoa no escudo |
|---|---|---|
| Vampiro V5 | Retrato editorial, Fome e dano próximos à reserva de dados. Diferencie faces pela forma | A coterie mantém o sinal de Fome permitido e a leitura de complicações |
| Assimilação | Diário de campo com Determinação, Assimilação e bandeja de símbolos. Preservar a ordem ao manter uma face | O Assimilador acompanha o Grupo sem remontar a bandeja a cada consulta |
| Etmos | Compor a frase sobre o cartaz, declarar intenção e ver custo previsto junto do saldo | O mestre consulta a frase e o grau negociado sem automatizar a decisão |
| Beyonders | Símbolo do Caminho e progresso da digestão no arco, com valor escrito e registro de atuação | O mestre reconhece a pessoa pelo símbolo autorizado. Detalhes ocultos exigem outra leitura |

## 12. Ensaiar a entrega

Faça um percurso normal e um com interrupção. Alterne A → B → A, troque o tema, abra um detalhe, cancele a alteração e retome a ação. Confirme nome, estado, fórmula, custo, alvo e público. Use a [checagem de entrega](mapa-de-construcao.md#checagem-de-entrega).

Ao revisar tudo, preencha uma linha por percurso com **superfície | tarefa | evidência | estado | próxima lacuna**. Uma captura demonstra aparência. Um teste de cálculo demonstra o resultado para aquela entrada. Para declarar a ficha pronta para uma campanha, ainda é preciso verificar o percurso real com gravação, reabertura e privacidade.
