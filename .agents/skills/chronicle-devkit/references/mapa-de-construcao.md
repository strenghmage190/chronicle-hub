# Mapa da bancada de Ordem

Use como inventário e exemplo de dependências. Um sistema existente pode começar pelo escudo, por uma peça ou por uma revisão. Consulte o arquivo ligado apenas quando precisar daquele comportamento. Não importe componentes específicos de Ordem como base obrigatória de outro jogo.

Para executar o percurso inteiro, siga o [passo a passo da ficha](ficha-do-jogador.md) e o [guia do escudo](escudo-do-mestre.md). Ao revisar apenas uma parte, escolha o trecho correspondente.

## Como responder “o que falta?”

Marque cada percurso como **ausente**, **visual**, **jogável local**, **integrado e verificado** ou **inaplicável**. Dê um exemplo observável para cada afirmação. Registre também o que não foi ensaiado. Uma peça desenhada ainda pode não aceitar interação. Um protótipo com memória local perde dados ao recarregar.

Priorize a operação que impede concluir a cena. Exemplo — se o ataque rola mas não alcança o alvo, ligar o resultado à prévia de dano vem antes de ampliar o catálogo. Se o pedido for só direção visual, encerre no estudo comparativo.

## Sequência que funcionou em Ordem

Aplique o [passo a passo de CSS](css-da-bancada.md) em cada etapa visual. Comece pela raiz do estudo e confira o componente no tamanho da mesa.

| Etapa | Referência de implementação | Evidência para avançar |
|---|---|---|
| 1. Bancada e identidade | [Laboratório](../../../../src/components/devkit/OrdemLab.tsx), superfícies, tipografia, símbolos, botões, campos, cartões, seletores e fechamento | Uma interação completa mantém o tema em todas as camadas, inclusive janelas |
| 2. Recursos e estados | [Medidores](../../../../src/components/devkit/OrdemMeters.tsx), [defesas](../../../../src/components/devkit/OrdemGuard.tsx) e afinidade | Ajustar, chegar a zero, recuperar e ler o estado crítico sem aumentar o bloco |
| 3. Atributos, perícias e rolagem | [Perícias](../../../../src/components/devkit/OrdemSkills.tsx) e [rolador](../../../../src/components/devkit/OrdemRollModal.tsx) | Escolher, conferir a fórmula, rolar e identificar os dados mantidos e o resultado |
| 4. Equipamento e conflito | [Inventário](../../../../src/components/devkit/OrdemInventoryPanel.tsx) e [combate](../../../../src/components/devkit/OrdemCombat.tsx) | Equipar, atacar, verificar alvo, dano e consumo. Cancelar sem cobrar custos |
| 5. Poderes e consequências | [Grimório](../../../../src/components/devkit/OrdemGrimoire.tsx) e [condições](../../../../src/components/devkit/OrdemAfflictions.tsx) | Conferir custo, aplicar um efeito, consultar duração e retirar sem deixar modificador residual |
| 6. Pessoa e progressão | [Identidade](../../../../src/components/devkit/OrdemCredential.tsx) e [caderno](../../../../src/components/devkit/OrdemNotebook.tsx) | Ver retrato, origem, classe e trilha quando existirem. Editar história, aparência, personalidade, vínculos e notas sem perder rascunhos |
| 7. Intervalo entre cenas | [Interlúdio](../../../../src/components/devkit/OrdemInterlude.tsx) | Comparar antes e depois, confirmar recuperação e respeitar limites |
| 8. Montagem da ficha | [OrdemLab](../../../../src/components/devkit/OrdemLab.tsx) | Alternar páginas sem duplicar valores. Comparar leitura integral e minificha no mesmo estado |
| 9. Mesa do mestre | [Guia do escudo](escudo-do-mestre.md) | Conduzir uma cena com equipe, conflito, interrupção e informação privada |
| 10. Integração quando solicitada | [Sistemas e extensões](../../../../docs/sistemas-e-extensoes.md) | Conferir permissão, persistência e reabertura com dados antigos e atuais |

## Variantes com significado

Antes de criar uma variante, identifique o eixo. Tema, edição, regra opcional e estado de teste são independentes. Não multiplique telas para mudar só uma textura.

| Exemplo | Decisão de projeto |
|---|---|
| Papel manila e ardósia | Mesmo dado e ação, contraste e acabamento próprios |
| Básico e Renascimento Legado | Confira modificadores particulares no [motor da bancada](../../../../src/components/devkit/ordemRoll.ts). Não propague uma opção de uma edição para a outra |
| Vigília | O par atributo e perícia e as fases simultâneas mudam a interação. Veja [ameaças](../../../../src/components/devkit/ordemVigilia.ts) e [rodadas](../../../../src/components/devkit/ordemEncounter.ts) |
| Homebrew ainda em elaboração | Nomeie a hipótese, mantenha exemplos isolados e identifique decisões pendentes. Não publique especulação como regra oficial |

## Checagem de entrega

- Comece com um exemplo pequeno coerente e use a mesma pessoa nas superfícies relacionadas. Compare os estados Normal, Texto Longo, Vazio, Desabilitado e Alerta Crítico disponíveis.
- Na tela real, confira 1280 e 375 px. Reproduza também a largura relatada, coluna dividida e 320 px quando houver risco de corte. Verifique teclado, foco, toque, movimento reduzido, contraste e ausência de rolagem horizontal indesejada.
- Teste o caminho feliz, o cancelamento e a troca rápida de variantes. Para regras, use casos determinísticos cobrindo zero, limite e vizinhos. Para dados externos, verifique respostas fora de ordem e público autorizado.
- Siga o [QA comum](../../../../AGENTS.md#qa-comum) e rode a verificação com os testes diretamente afetados. Registre resultados, limitações, o que não se aplica e a próxima dependência real.
