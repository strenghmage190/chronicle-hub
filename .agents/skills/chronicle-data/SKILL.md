---
name: chronicle-data
description: Planejar, implementar ou revisar assinaturas Firestore, cache, patches concorrentes, custos de leitura, índices, carregamento sob demanda e tamanho do bundle no Chronicle Hub. Use também para modularizar páginas pesadas. Permissões pertencem a chronicle-security e matemática de RPG a chronicle-rules.
---

# Dados e carregamento

Consulte pelo grafo apenas o caminho da mudança, da tela ao helper e ao teste. Aplique as seções pertinentes. Para Firebase ou APIs, combine com [chronicle-security](../chronicle-security/SKILL.md).

## Assinaturas, custo e navegação

- Comece por [liveStore.ts](../../../src/lib/firebase/liveStore.ts). Prefira `subscribeCached` para a mesma consulta reutilizável. A chave deve distinguir campanha, conta, perspectiva, entidade, filtros, ordenação, cursor e limite conforme a consulta. Duas vistas equivalentes compartilham uma assinatura. Dados de públicos diferentes nunca compartilham a chave.
- Devolva o cancelamento do listener em `start` e o da inscrição no `useEffect`. Passe o erro do Firestore a `emitError` e trate `onError` na vista com [formatFirebaseError](../../../src/lib/firebase/auth.ts). Diferencie vazio autorizado de falha. Preserve o shell e ofereça uma nova tentativa.
- Na mesma consulta, reutilize o último valor autorizado para evitar o flash de carregamento. Ao mudar de conta, papel ou campanha, descarte a vista anterior imediatamente e ignore respostas atrasadas. Reserve `clearLiveStore()` para a invalidação global de sessão. Não o dispare em toda troca de aba.
- **Exceção de privacidade.** Quando o valor exigir confirmação atual, use leitura do servidor ou listener direto com limpeza e erro explícitos. Em [subscribeSpotlight](../../../src/lib/firebase/live.ts), preserve o tratamento de metadados, cache e gravações pendentes. Uma cena privada aguarda confirmação mesmo se os dados locais parecerem atuais.
- O cache mantém a assinatura ativa durante o TTL. Meça assinaturas simultâneas, documentos iniciais e alterações recebidas durante a inatividade. Não prometa economia pela presença do cache. Evite uma assinatura por linha, pagine históricos com ordenação estável e cursor e encerre observadores fora de uso.
- Para cada mudança de filtros, `where` com `orderBy` ou paginação, confira [firestore.indexes.json](../../../firestore.indexes.json). Versione o índice composto necessário na mesma mudança ou indique qual índice existente atende. Não duplique índices automáticos. Registre se a disponibilidade no ambiente de destino ficou pendente.

## Gravações concorrentes

| Operação | Estratégia e evidência |
|---|---|
| Campo independente | Envie apenas caminhos alterados com [changedSheetFields](../../../src/lib/systems/sheetPatch.ts) ou [diffAssimilacaoFields](../../../src/lib/systems/assimilacaoPatch.ts). Um debounce nunca deve regravar todo o documento ou `systemData`. |
| Valor que depende do saldo, teto ou outra leitura | Releia e recalcule em `runTransaction`. Use operação atômica simples apenas quando ela preservar a regra. Mantenha sorteios, avisos e efeitos externos fora de callbacks repetíveis. |
| Lista editada por dois clientes | Arrays são gravados como campo inteiro. Compare a versão inicial, a edição e a versão atual por ID estável com `mergeSheetRows` quando aplicável. Verifique inclusão, edição e remoção simultâneas. |
| Rajada de cliques no Escudo | Em [SessionResources](../../../src/lib/firebase/sessionResources.ts), reaplique as operações em ordem. Com saldo 9 de 10, +5 e depois −1 termina em 9. Somar os cliques antes do limite daria 10. |

Valide recursivamente o payload antes de gravar. Omita campos opcionais ausentes. Use `null` só para limpeza permitida pelo contrato. Rejeite `undefined` em arrays sem deslocar posições. Preserve zero, falso, timestamps, referências e sentinelas do Firestore. Se uma gravação falhar, reverta apenas sua parte, preserve alterações posteriores e informe o usuário.

## Bundle e modularização

- Evite importar Leaflet, a ficha Beyonders, compêndios grandes e modais pesados no caminho inicial comum. Use `next/dynamic` para componentes opcionais, `import()` para dados e bibliotecas e `import type` para tipos. Reserve `ssr: false` a componentes cliente dependentes do navegador. Confira reexportações e preloads que antecipem a dependência.
- Compare a rota fria, a abertura do recurso e a reabertura. Registre bytes de JavaScript transferidos e requisições antes e depois com a mesma configuração. O lobby não deve buscar os recursos de todos os sistemas. Reserve a geometria da região pendente e preserve os rascunhos.
- Ao aproximar-se de 400–500 linhas, revise responsabilidades em páginas como `TerritoryMapHub` e `SessionDashboard`. Extraia consultas, operações puras e painéis com ciclo próprio quando isso reduzir acoplamento. Não divida por contagem de linhas nem replique listeners nos filhos. Para custo de pintura, siga o [orçamento de GPU](../../../docs/veu/componentes.md#orçamento-de-gpu-e-leitura-em-preto-e-branco).

## Evidência específica

Escolha apenas o teste afetado entre `src/lib/firebase/liveStore.test.ts`, `src/lib/firebase/sessionResources.test.ts`, `src/lib/systems/sheetPatch.test.ts` e `src/lib/systems/assimilacaoPatch.test.ts`. Conforme a mudança, simule duas inscrições, saída e retorno no TTL, expiração, falha e reconexão ou edições simultâneas. Conclua com o [QA comum](../../../AGENTS.md#qa-comum).
