# Firestore e projeções

## Acesso e privacidade

Leia o trecho correspondente de `firestore.rules` e o helper em `src/lib/firebase/`. Compare anônimo, não membro, jogador dono, outro jogador, Co-Mestre e titular. Repita com campanha arquivada ou acesso revogado. Separe leitura individual, consulta, criação, atualização e exclusão. Confira a autorização também em código servidor privilegiado.

- **Titular e Co-Mestre**. Compare `isPrimaryStoryteller` e `isStoryteller` em gestão da campanha, ficha Beyonders e mapas. Confirme poderes delegados antes de ampliar uma permissão. Verifique `canWriteCampaign` e as exceções previstas para administração.
- **Segredos**. Isole `secrets`, `secretDiceLogs`, `familyTreeSecrets`, `npcStatblocks` e dados reservados de criaturas, homebrew, Atuação e combate. Confira o público de cada coleção. Para `npcDetails`, exija revelação e projeção segura sem estatísticas privadas, inclusive aninhadas. O Firestore entrega o documento inteiro. Separe campos privados conforme as [regras de campos](https://firebase.google.com/docs/firestore/security/rules-fields).
- **Cartografia**. Compare `main`, `sub_*`, `player_map` e `refuge_*` com `playerCartographyMode` ligado e desligado. Confira a projeção sanitizada em `playerMaps`, acesso a `mapConfig`, Névoa, pins, rotas, zonas, rótulos, hexágonos, esboços e setores. Teste isolamento por ficha e `allowPlayerEdit`. Confira visibilidade, segredo, vínculo a submapa e modo de Névoa nos pins de jogador.
- **Mensagens**. Valide `senderUid` na criação, leitura e exclusão de `playerWhispers`. Restrinja `whispers` ao destinatário autorizado e Mestre. Ao trocar de conta ou mesa, encerre assinaturas e remova dados anteriores, inclusive durante transições.
- **Saídas**. Em `/display`, OBS e `SpotlightOverlay`, use perspectiva de jogador e fonte já filtrada. Exporte por lista de campos permitidos. Exclua convites, notas privadas, fichas secretas, nós ocultos e mensagens individuais. Verifique também DOM, atributos, sons e prévias.

## Autorização de gravações

- Valide IDs de rota como um único segmento permitido antes de construir referências. Confira pertença à campanha. Compare create e update com o tipo TS e o documento resultante. Restrinja chaves, campos alterados, tipos, tamanhos, objetos aninhados e imutáveis de autoria, campanha e criação. Omita `undefined` e use `null` apenas se permitido.
- Teste que o jogador não eleva XP, troca titular, concede pontos, altera `grants`, orçamento ou a própria permissão. Em `groupSheets` diferencie editar a ficha e administrar a mesa. Confira `advanceRefugeCycle` com e sem `advanceClock` e a autorização de `liveState/worldClock`.
