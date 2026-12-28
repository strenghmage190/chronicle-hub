# Plano para o resumo de rituais de Ordem

> Execute os passos em ordem com a skill `executing-plans`.

**Objetivo**

Deixar o efeito, o alcance e o custo da versão selecionada legíveis na primeira tela do modal do Grimório. Após conjurar, apresentar o resultado da rolagem e seus efeitos no mesmo espaço.

**Abordagem**

Usar a grade de duas colunas da ficha clássica como referência. O modal do Dossiê lê os dados da versão ativa para montar a grade. O elemento dá cor ao selo e ao contorno dos campos que mudaram.

**Tecnologia**

React, TypeScript, CSS e Vitest.

**Referência**

As capturas do card clássico de Corpo Adaptado e do modal de Translocação Sanguínea orientam o layout. O projeto concentra a leitura na versão ativa, distingue os tipos de dificuldade e usa apenas os dados disponíveis na entrada.

## Layout

1. Título do ritual, elemento e círculo. O selo reduzido e a ação de favoritar ficam ao lado, sem uma seção própria.
2. Seletor de versões com áreas de toque de 44 px. Mostrar o custo da versão no seletor quando houver espaço, com quebra de linha para nomes longos.
3. Grade de duas colunas logo abaixo da versão. Mostrar **Alcance** e **Custo** na primeira linha, seguidos de Execução, Alvo/Área, Duração e Resistência quando houver dados. Incluir Dano, Cura ou RD na grade se a entrada trouxer valores estruturados. Usar rótulos de 12–13 px e valores de 16–18 px. Quando o alcance muda de Curto para Médio, destacar a borda e o valor.
4. **Efeito** em texto de 15–16 px com entrelinha de 1,5. Mostrar a descrição inteira da versão, incluindo suas condições, com os destaques de custo, cura e RD já usados no Compêndio. Quando uma versão só descrever o que muda, deixar o efeito base adjacente. Revelar requisitos na mesma região.
5. Mostrar o teste de conjuração e as consequências da falha abaixo do efeito. Rotular a dificuldade desse teste como **DT de conjuração**. O botão **Conjurar** indica o custo e fica acessível enquanto o corpo rola.

## Depois da rolagem

1. O resultado entra logo abaixo do título, onde ficava a grade. O cabeçalho mantém a versão usada e o selo pequeno. A descrição e o alcance ficam na seção **Detalhes do ritual**, acessível abaixo do resultado.
2. Dar prioridade ao desfecho por extenso e ao total. Na captura, mostrar **Sucesso**, **Total 32** e **DT 23**. Em falhas, mostrar **Falha** ou **Falha crítica**, conforme a resolução. Em efeitos sem teste, enunciar a ação executada e mostrar seus dados quando houver.
3. Exibir os dados em uma faixa compacta. Na captura, destacar **17 usado**, manter **16** visível com menor ênfase e mostrar **+15 de Ocultismo** ao lado. Na Vigília, marcar ambos os dados como usados quando o teste soma os dois. Usar texto ou um marcador além da cor.
4. Mostrar custo e consequências em linhas legíveis abaixo da rolagem. Na captura, **Custo · 3 PE**. Mostrar alterações de SAN, PD e PV e os resultados de dano ou cura quando a conjuração os produzir. Manter **Fechar** no rodapé.
5. Reaproveitar a apresentação dos dados de `RollStage`, em `src/components/devkit/OrdemRollModal.tsx`, se couber na faixa compacta. O resultado permanece legível sem animação e é anunciado uma vez em `role="status"`.

## Passos

- [ ] Em `src/components/devkit/ordemCasting.ts`, acrescentar metadados de leitura opcionais ao ritual e à sua forma. Na Translocação Sanguínea, registrar execução de Movimento, alcance Curto na Base e Médio na Discente, e o aliado visível marcado no interlúdio como alvo. Reaproveitar os custos existentes de 3 e 6 PE. Nas Runas da Vigília, preservar custos zero e as formas de Vida, Determinação e Esconderijo.
- [ ] Em `src/components/character/ordemAcervo.ts`, usar os campos estruturados das entradas de catálogo e da ficha clássica quando disponíveis. Aceitar registros já salvos com descrição em texto livre. Nesses registros, exibir a descrição integral e preencher a grade somente com campos identificáveis com segurança. Mostrar Verdadeiro quando a fonte tiver essa versão.
- [ ] Em `src/components/devkit/OrdemGrimoire.tsx` e `ordem-grimoire.css`, mover o seletor, a grade e o efeito para cima e limitar o selo a 44–56 px. Resolver a leitura da grade a partir da mesma forma que o botão usa. Aplicar ao seletor a cor do elemento com contraste sobre Ardósia e Manila.
- [ ] Exercitar Base → Discente → Base com Translocação Sanguínea. Na Discente, a primeira leitura deve mostrar **Alcance Médio**, **Custo 6 PE**, o efeito e a condição do aliado marcado. Conferir a DT de conjuração 26 abaixo do efeito. Comparar com um ritual com Verdadeiro e com um registro antigo que só tem descrição.
- [ ] Em `src/components/devkit/OrdemGrimoire.tsx`, manter no recibo a saída de `resolve`, os dados, o bônus, a DT e as consequências devolvidas por `cast`. Derivar a aparência e o rótulo do resultado desses valores. Usar `keptIndex` para realçar o dado escolhido e tratar o par da Vigília pelo resultado do motor. Aplicar o gasto uma só vez.
- [ ] Testar com dados fixos a Translocação Sanguínea Base da captura. Os valores 17 e 16, com bônus +15, produzem 32 contra DT 23 e gastam 3 PE. Exercitar falha com perda de SAN, falha com custo adicional em PD, conjuração sem teste, par da Vigília e cura limitada pela vida máxima. Conferir que só aparecem consequências efetivamente aplicadas.
- [ ] Em 375 e 1280 px, conferir que alcance, custo e início do efeito ficam visíveis sem rolar, que textos longos quebram e que as ações de leitura e conjuração respondem aos papéis de Jogador e Mestre. Conferir modo foco e movimento reduzido. Rodar `npm run verify` com os testes afetados e registrar o resultado.
