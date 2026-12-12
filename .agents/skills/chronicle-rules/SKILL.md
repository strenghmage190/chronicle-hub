---
name: chronicle-rules
description: Verificar ou alterar mecânicas do Chronicle Hub em criação, ficha, escudo, combate, rolagens, reservas e progressão. Use para matemática, edições, opcionais e compatibilidade de dados de RPG. Para aparência isolada, use chronicle-ui.
---

# Regras da mesa

1. Identifique sistema em `src/lib/systems/catalog.ts`, edição, suplemento, opções e regra da casa. Consulte [Sistemas e extensões](../../../docs/sistemas-e-extensoes.md). Localize pelo grafo o motor, normalizador, testes e consumidores afetados.
2. Confira em `pdfs/livros/` o trecho pertinente. Anote livro, edição, página do PDF, condição, exceção e exemplo numérico original. O [atlas](../../../docs/veu/livros.md) orienta a leitura visual. Não publique páginas nem transcreva prosa do livro. Se faltar evidência, sinalize a dúvida e preserve o comportamento existente na parte incerta.
3. Escreva primeiro um caso determinístico. Centralize a fórmula em função pura do módulo em `src/lib/systems/`, `src/lib/v5/` ou `src/lib/dice/`. Injete `rng` só onde houver sorteio e receba tempo e opções como parâmetros quando relevantes. Mantenha I/O e persistência fora do cálculo.
4. Compare a mesma entrada na criação, ficha, minificha e combate. Reutilize a função em todos os consumidores, inclusive no pacote Beyonders quando aplicável. Distinga prévia, aplicação e reversão para evitar cobrar duas vezes.
5. Teste uma ficha antiga sem campos recentes, uma atual e uma com opção ligada e desligada. Preserve zeros, falsos e dados desconhecidos ao normalizar. Confira `favoriteRolls`, `anatomyBody`, `workers` e `optionalRules` conforme o caso. Não grave defaults sobre a ficha ao abrir. Para permissões, transações e escrita granular, aplique [chronicle-security](../chronicle-security/SKILL.md).

## Casos que exigem conferência

Use os itens como perguntas de regressão. Resolva a expectativa no material adotado antes de codificar.

| Sistema e ponto de partida em `src/lib/` | Casos a distinguir |
|---|---|
| V5 · `v5/rules.ts`, `dice/engine.ts` | Substituição de dados por Fome, limite da parada e rerrolagem de Vontade excluindo Fome. Compare um par de 10 normal com um contendo Fome, e falha com 1 de Fome contra sucesso com o mesmo 1. Confira Remorso no limite, Máculas excedentes, impedimento, arredondamento por tipo de dano e conversão das três marcas. Preserve os [atos de criação](../../../docs/veu/livros.md#v5-da-criação-à-ficha). |
| V20 · `systems/v20.ts`, `dice/engine.ts` | Compare nenhum sucesso inicial com 1 natural contra sucessos cancelados até zero. Confira especialidade com 10, sete níveis de Vitalidade, penalidades e gasto por turno conforme Geração. Não importe críticos da V5. |
| Ordem · `systems/ordem.ts`, `systems/ordemRitualParser.ts` | Teste atributo −1, 0 e +1, quantidade de d20 e maior ou menor face. Separe bônus fixo do multiplicador crítico. Confira DT, PE e SAN permanente no custo paranormal, carga com FOR zero e categoria por patente. Teste Sobrevivente por estágio e `determinationPoints` sem contar PE/SAN duas vezes. |
| Assimilação · `systems/assimilacao.ts`, `systems/refugeCycle.ts` | Confira símbolos de d6, d10 e d12, limite de Manter, seis faixas e seus tempos de recuperação. No cabo 6 × 4, gastar um ponto do primeiro lado mantém os níveis somando dez. Teste tetos, suscetibilidade, cartas e Pressões Inoportunas separadamente. Compare simulação e aplicação do ciclo. |
| Beyonders · `systems/beyondersCombatV2.ts`, `systems/beyondersArena.ts` | Confira Maestria e o primeiro dado excedente, Corrupção, extremos de Sequência e Digestão, Atuação e efeitos de Artefatos Selados. Separe os limites da [Balança](../../../docs/veu/componentes.md#balança-da-alma) dos pontos gastos. Respeite `BeyondersPermissions` por jogador. |
| Livre · `systems/generic.ts`, `dice/formula.ts` | Confira `validateDiceFormula`, entrada incompleta, limites de execução e resultado reproduzível. Preserve unidade e limites definidos pela mesa. |

## Evidência de entrega

Execute `npx vitest run` com o caminho do teste afetado, por exemplo `npx vitest run src/lib/dice/engine.test.ts` para rolagens ou `npx vitest run src/lib/systems/refugeCycle.test.ts` para o ciclo. Inclua limite, vizinhos, entrada inválida, exceção opcional e regressão. Rode `npm run typecheck`. Informe fonte, entrada, esperado, obtido e superfícies verificadas. Não declare coberto o que ficou sem teste.
