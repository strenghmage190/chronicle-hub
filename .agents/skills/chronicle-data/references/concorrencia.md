# Patches e transações

## Gravações concorrentes

| Operação | Estratégia e evidência |
|---|---|
| Campo independente | Envie apenas caminhos alterados com [changedSheetFields](../../../../src/lib/systems/sheetPatch.ts) ou [diffAssimilacaoFields](../../../../src/lib/systems/assimilacaoPatch.ts). Um debounce nunca deve regravar todo o documento ou `systemData`. |
| Valor que depende do saldo, teto ou outra leitura | Releia e recalcule em `runTransaction`. Use operação atômica simples apenas quando ela preservar a regra. Mantenha sorteios, avisos e efeitos externos fora de callbacks repetíveis. |
| Lista editada por dois clientes | Arrays são gravados como campo inteiro. Compare a versão inicial, a edição e a versão atual por ID estável com `mergeSheetRows` quando aplicável. Verifique inclusão, edição e remoção simultâneas. |
| Rajada de cliques no Escudo | Em [SessionResources](../../../../src/lib/firebase/sessionResources.ts), reaplique as operações em ordem. Com saldo 9 de 10, +5 e depois −1 termina em 9. Somar os cliques antes do limite daria 10. |
