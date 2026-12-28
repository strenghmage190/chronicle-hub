---
name: chronicle-rules
description: Criar ou alterar fórmulas, rolagens, criação de personagens, combate e ciclos em src/lib/systems/ e src/lib/dice/.
---

# Regras da mesa

Use `superpowers:test-driven-development` para transformar os exemplos do livro em testes. Para divergências numa ficha salva, reproduza a falha com `superpowers:systematic-debugging` antes de alterar a fórmula.

1. Identifique sistema em `src/lib/systems/catalog.ts`, edição, suplemento, opções e regra da casa. Consulte [Sistemas e extensões](../../../docs/sistemas-e-extensoes.md). Localize pelo grafo o motor, normalizador, testes e consumidores afetados.
2. Confira em `pdfs/livros/` o trecho pertinente. Anote livro, edição, página do PDF, condição, exceção e exemplo numérico original. O [atlas](../../../docs/veu/livros.md) orienta a leitura visual. Não publique páginas nem transcreva prosa do livro. Se faltar evidência, sinalize a dúvida e preserve o comportamento existente na parte incerta.
3. Escreva primeiro um caso determinístico. Centralize a fórmula em função pura do módulo em `src/lib/systems/`, `src/lib/v5/` ou `src/lib/dice/`. Injete `rng` só onde houver sorteio e receba tempo e opções como parâmetros quando relevantes. Mantenha I/O e persistência fora do cálculo.
4. Compare a mesma entrada na criação, ficha, minificha e combate. Reutilize a função em todos os consumidores, inclusive no pacote Beyonders quando aplicável. Distinga prévia, aplicação e reversão para evitar cobrar duas vezes.
5. Teste uma ficha antiga sem campos recentes, uma atual e uma com opção ligada e desligada. Preserve zeros, falsos e dados desconhecidos ao normalizar. Confira `favoriteRolls`, `anatomyBody`, `workers` e `optionalRules` conforme o caso. Não grave defaults sobre a ficha ao abrir. Para persistência, siga o [roteador](../../../AGENTS.md#roteador-de-skills).

Antes de definir o teste, confira os [casos por edição](references/casos.md) e o [vocabulário](../../../docs/veu/glossario.md).

## Regressões proibidas

- ❌ “Conjurar · undefined PE” → ✅ distinguir custo ausente de zero e testar o valor na ficha e no Escudo.

## Evidência de entrega

Para rolagens consulte `src/lib/dice/engine.test.ts` e para o ciclo `src/lib/systems/refugeCycle.test.ts`. Inclua limite, vizinhos, entrada inválida, exceção opcional e regressão. Informe fonte, entrada, esperado e obtido. Conclua com o [QA comum](../../../AGENTS.md#qa-comum) e `npm run verify`.
