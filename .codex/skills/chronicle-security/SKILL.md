---
name: chronicle-security
description: Revisar defensivamente mudanças do Chronicle Hub em Firebase Auth, Firestore Rules, permissões de campanha, Névoa, projeções, exportações, APIs Next.js, uploads, conteúdo externo e abuso de custo. Use ao alterar acesso, persistência ou fronteiras de confiança.
---

# Segurança do Chronicle Hub

Delimite a mudança pelo grafo. Trace o caminho de um dado da entrada à gravação, leitura, cache e saída. Registre operação, campanha, ator, recurso, campos permitidos e resultado esperado. Distinga requisito, evidência observada e configuração externa ainda não verificada. Use dados sintéticos e ambiente local isolado. Nunca exponha segredos nos relatórios.

## Acesso e privacidade

Leia o trecho correspondente de `firestore.rules` e o helper em `src/lib/firebase/`. Compare anônimo, não membro, jogador dono, outro jogador, Co-Mestre e titular. Repita com campanha arquivada ou acesso revogado. Separe leitura individual, consulta, criação, atualização e exclusão. Confira a autorização também em código servidor privilegiado.

- **Titular e Co-Mestre**. Compare `isPrimaryStoryteller` e `isStoryteller` em gestão da campanha, ficha Beyonders e mapas. Confirme poderes delegados antes de ampliar uma permissão. Verifique `canWriteCampaign` e as exceções previstas para administração.
- **Segredos**. Isole `secrets`, `secretDiceLogs`, `familyTreeSecrets`, `npcStatblocks` e dados reservados de criaturas, homebrew, Atuação e combate. Confira o público de cada coleção. Para `npcDetails`, exija revelação e projeção segura sem estatísticas privadas, inclusive aninhadas. O Firestore entrega o documento inteiro. Separe campos privados conforme as [regras de campos](https://firebase.google.com/docs/firestore/security/rules-fields).
- **Cartografia**. Compare `main`, `sub_*`, `player_map` e `refuge_*` com `playerCartographyMode` ligado e desligado. Confira a projeção sanitizada em `playerMaps`, acesso a `mapConfig`, Névoa, pins, rotas, zonas, rótulos, hexágonos, esboços e setores. Teste isolamento por ficha e `allowPlayerEdit`. Confira visibilidade, segredo, vínculo a submapa e modo de Névoa nos pins de jogador.
- **Mensagens**. Valide `senderUid` na criação, leitura e exclusão de `playerWhispers`. Restrinja `whispers` ao destinatário autorizado e Mestre. Ao trocar de conta ou mesa, encerre assinaturas e remova dados anteriores, inclusive durante transições.
- **Saídas**. Em `/display`, OBS e `SpotlightOverlay`, use perspectiva de jogador e fonte já filtrada. Exporte por lista de campos permitidos. Exclua convites, notas privadas, fichas secretas, nós ocultos e mensagens individuais. Verifique também DOM, atributos, sons e prévias.

## Integridade e concorrência

- Valide IDs de rota como um único segmento permitido antes de construir referências. Confira pertença à campanha. Compare create e update com o tipo TS e o documento resultante. Restrinja chaves, campos alterados, tipos, tamanhos, objetos aninhados e imutáveis de autoria, campanha e criação. Omita `undefined` e use `null` apenas se permitido.
- Teste que o jogador não eleva XP, troca titular, concede pontos, altera `grants`, orçamento ou a própria permissão. Em `groupSheets` diferencie editar a ficha e administrar a mesa. Confira `advanceRefugeCycle` com e sem `advanceClock` e a autorização de `liveState/worldClock`.
- Faça patches granulares. Quando o novo valor depender da leitura anterior, use transação ou operação atômica apropriada. Simule duas edições e repetição de ciclo sem duplicar efeito. Valide as regras da edição com [chronicle-rules](../chronicle-rules/SKILL.md).

## APIs, conteúdo e consumo

- Em `src/app/api/`, classifique rotas públicas e protegidas. Verifique ID token, autorização do recurso e quota antes de trabalho caro. Em upload e geocode, siga `verifyFirebaseIdToken` e `consumeApiQuota` até o verificador. Repassar um cabeçalho não comprova [validação de App Check no backend](https://firebase.google.com/docs/app-check/custom-resource-backend). Confira enforcement por serviço no ambiente autorizado. Restrinja `src/pages/api/local-app-check.ts` ao desenvolvimento local.
- Limite tentativas de convite, cadastro, login, rolagens e APIs por conta e na borda por origem. Confira `inviteAttempts`, `rollLimits`, `apiQuotas`, restrição de listagem de convites e paginação de históricos. Registre se WAF, quotas e alertas de custo não puderam ser verificados.
- No upload, limite bytes na entrada mesmo sem Content-Length, antes de materializar o corpo. Confira formato real, dimensões, quadros, `limitInputPixels`, recodificação com Sharp e destino Cloudinary. No geocode, limite consulta, prazo e resposta. Use destino fixo no servidor e bloqueie redirecionamentos não autorizados.
- Para avatar, Markdown, Ecdise e trilha sonora, valide URL normalizada, HTTPS e origens permitidas por finalidade ou caminho local restrito a `/images/`. Confira `sanitizeSoundtrackUrl` e `extractYouTubeVideoId` antes de montar mídia. Em Leaflet, prefira `textContent`, escape texto interpolado em HTML e valide cores por formato. Confira nomes, pins e pings. Limite entrada e custo de regex em Markdown e menções.
- Revise CSP, nosniff, Referrer-Policy e HSTS no ambiente HTTPS. Confira scripts, imagens, frames e tiles autorizados. Rastreie imports client e variáveis públicas. Procure nomes de credenciais com `git grep -lE 'CLOUDINARY_API_SECRET|FIREBASE_LOCAL_APP_CHECK_DEBUG_TOKEN|PRIVATE_KEY' -- src` sem imprimir valores. Mantenha erros internos fora da UI.

## Verificação local

1. Rode `npm run typecheck` e o teste unitário afetado, por exemplo `npx vitest run src/lib/firebase/map.test.ts`. Crie regressão local se faltar cobertura.
2. Para permissões, confira o processo, serviço, projeto de demonstração e regras carregadas no [emulador Firestore](https://firebase.google.com/docs/firestore/security/test-rules-emulator). Siga AGENTS.md para isolamento e limpeza. Confirme `FIRESTORE_EMULATOR_HOST` local e execute apenas o arquivo pertinente, por exemplo `npx vitest run src/lib/firebase/mapRules.emulator.test.ts`. Há também `campaignSecurity`, `liveRules`, `npcStatblocks`, `groupSheet` e `refugeCycle` com sufixo `.emulator.test.ts` na mesma pasta.
3. Combine uma gravação legítima do helper com negações para outro jogador e outra campanha. Verifique a ausência dos dados na saída. Registre testes aprovados, falhos, pulados e configurações externas pendentes. Um teste pulado por falta de emulador não valida as regras.
