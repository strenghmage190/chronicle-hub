---
name: chronicle-devkit
description: Criar ou continuar a bancada visual jogável de um RPG no DevKit do Chronicle Hub pelo processo de Ordem. Use para planejar o CSS de um sistema e projetar controles, ficha do jogador, minificha e Escudo do Mestre de outros sistemas, adaptar variantes ou repensar densidade e modais em mesa. Para ajustes CSS isolados use chronicle-ui.
---

# Do livro à mesa

Para testar limites, use `break-ui` com dados fictícios na bancada. Compare nomes longos, listas vazias e valores extremos a 375 px e em desktop com `playwright-cli`. Mantenha os controles de teste fora da mesa real.

Aplique o método à parte pedida. “Vamos continuar” pede retomar a última interação funcional. “Planeje” pede decisões, exemplos e critérios de teste. “Antes da ficha” mantém o trabalho nos componentes. Quando o pedido for implementar, entregue o fluxo funcionando e verificado no escopo solicitado.

Para mudanças no Escudo de Ordem, Wiki, rituais, trilhas, poderes ou rolagens, execute `npm run test:visual` e revise as diferenças da [Operação Névoa](../../../tests/visual/README.md). Só atualize referências para mudanças intencionais após inspeção.

## Onde começar

- Identifique RPG, edição, público, superfície e o que precisa continuar visível durante a ação. Consulte [catálogo](../../../src/lib/systems/catalog.ts), [contrato visual](../../../DESIGN.md), a bancada e o trecho do livro pertinentes. Confira o que já existe no produto e no DevKit separadamente.
- Para identidade nova, “falta carisma”, “está grande” ou “precisa de modal?”, siga o [processo criativo](references/processo-criativo.md). Há exemplos de transferência para outros jogos.
- Para planejar ou revisar o CSS de um sistema, siga o [passo a passo de CSS](references/css-da-bancada.md). Ele liga temas, controles, texturas, SVGs, estados e responsividade à ficha e ao escudo.
- Para criar, montar ou revisar a ficha do jogador, leia o [passo a passo da ficha](references/ficha-do-jogador.md). Inclui criação, progressão, uso em sessão, minificha e a passagem ao escudo. Para uma ficha de ameaça, use o guia do escudo.
- Para criar ou melhorar um escudo, inclusive quando só pedirem “faz como em Ordem”, leia o [guia do Escudo do Mestre](references/escudo-do-mestre.md). Parta das decisões do narrador, do público e das interrupções da cena.
- Para escolher a próxima peça, planejar a sequência completa ou localizar exemplos reais de Ordem, consulte o [mapa de construção](references/mapa-de-construcao.md). Marque só as peças aplicáveis ao sistema. Para “veja tudo”, percorra o mapa, o processo criativo, o CSS, a ficha e o escudo, registre lacunas entre as superfícies e diferencie protótipo de produção.
- Para integração de um RPG novo, [chronicle-new-system](../chronicle-new-system/SKILL.md) coordena a entrega. Use esta skill no estudo jogável. Respeite [craft](../chronicle-craft/SKILL.md) e [UI](../chronicle-ui/SKILL.md) ao desenhar e implementar. Para cálculos e exceções siga [regras](../chronicle-rules/SKILL.md). Preserve as orientações específicas do RPG no [roteador](../../../AGENTS.md#roteador-de-skills).

## Como conduzir cada etapa

1. **Escolha uma cena de teste.** Descreva quem faz o quê, o que enxerga antes, o que muda e como conferir ou desfazer. Exemplo de Ordem — o mestre vê a rodada, expande a ameaça, escolhe um alvo, rola, confere o dano e só então altera os PV.
2. **Extraia uma decisão visual da regra.** Separe fato verificado, interpretação artística e sugestão de bancada. Registre edição e página para cálculos. Se a regra faltar, mantenha o controle manual e identifique a lacuna. Não invente uma tabela oficial.
3. **Teste o gesto no tamanho real.** Compare duas alternativas quando houver redesenho. Reutilize componentes e recursos do projeto. Faça uma peça interativa com estados normal, crítico e de recuperação antes de multiplicá-la. Confira a largura disponível dentro da coluna.
4. **Separe consulta e alteração.** Preserve o contexto da rodada, mostre o resultado antes do efeito e mantenha uma fonte de dados para todas as leituras do mesmo valor. Faça a versão compacta funcionar com teclado e toque.
5. **Confira variantes.** Mapeie o que é comum, o que muda de regra e o que é exclusivo. Teste A → B → A com valores diferentes, inclusive zero. Evite atribuir regras a variantes puramente visuais ou compartilhar um rascunho entre edições.
6. **Feche o recorte.** Aplique o [QA comum](../../../AGENTS.md#qa-comum). Use dados locais no DevKit. Só declare integração quando houver evidência no produto. Para trabalho de produção envolvendo dados ou acesso, siga [dados](../chronicle-data/SKILL.md) e [segurança](../chronicle-security/SKILL.md).

Em uma entrega curta, mostre o caminho até a peça, a decisão que muda o uso em mesa, evidência visual quando disponível e o que ainda é local, manual ou não verificado. Quando perguntarem “o que falta?”, compare o pedido com os fluxos exercitados e priorize a próxima lacuna que impede jogar.
