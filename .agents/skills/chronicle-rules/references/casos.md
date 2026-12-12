# Regressões por edição

## Casos que exigem conferência

Use os itens como perguntas de regressão. Resolva a expectativa no material adotado antes de codificar.

| Sistema e ponto de partida em `src/lib/` | Casos a distinguir |
|---|---|
| V5 · `v5/rules.ts`, `dice/engine.ts` | Substituição de dados por Fome, limite da parada e rerrolagem de Vontade excluindo Fome. Compare um par de 10 normal com um contendo Fome, e falha com 1 de Fome contra sucesso com o mesmo 1. Confira Remorso no limite, Máculas excedentes, impedimento, arredondamento por tipo de dano e conversão das três marcas. Preserve os [atos de criação](../../../../docs/veu/livros.md#v5-da-criação-à-ficha). |
| V20 · `systems/v20.ts`, `dice/engine.ts` | Compare nenhum sucesso inicial com 1 natural contra sucessos cancelados até zero. Confira especialidade com 10, sete níveis de Vitalidade, penalidades e gasto por turno conforme Geração. Não importe críticos da V5. |
| Ordem · `systems/ordem.ts`, `systems/ordemRitualParser.ts` | Teste atributo −1, 0 e +1, quantidade de d20 e maior ou menor face. Separe bônus fixo do multiplicador crítico. Confira DT, PE e SAN permanente no custo paranormal, carga com FOR zero e categoria por patente. Teste Sobrevivente por estágio e `determinationPoints` sem contar PE/SAN duas vezes. |
| Assimilação · `systems/assimilacao.ts`, `systems/refugeCycle.ts` | Confira símbolos de d6, d10 e d12, limite de Manter, seis faixas e seus tempos de recuperação. No cabo 6 × 4, gastar um ponto do primeiro lado mantém os níveis somando dez. Teste tetos, suscetibilidade, cartas e Pressões Inoportunas separadamente. Compare simulação e aplicação do ciclo. |
| Beyonders · `systems/beyondersCombatV2.ts`, `systems/beyondersArena.ts` | Confira Maestria e o primeiro dado excedente, Corrupção, extremos de Sequência e Digestão, Atuação e efeitos de Artefatos Selados. Separe os limites da [Balança](../../../../docs/veu/componentes.md#balança-da-alma) dos pontos gastos. Respeite `BeyondersPermissions` por jogador. |
| Livre · `systems/generic.ts`, `dice/formula.ts` | Confira `validateDiceFormula`, entrada incompleta, limites de execução e resultado reproduzível. Preserve unidade e limites definidos pela mesa. |
| [Etmos](../../../../docs/etmos.md) · `systems/etmos.ts`, `dice/etmos.ts` | Consulte a [oficina](../../../../docs/veu/livros.md#etmos--oficina-do-atlas). Compare o custo de dois efeitos da mesma frase com graus diferentes. |
