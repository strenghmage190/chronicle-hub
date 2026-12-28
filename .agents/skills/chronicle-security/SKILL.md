---
name: chronicle-security
description: Revisar permissões e privacidade em firestore.rules, src/lib/firebase/, src/app/api/, autenticação, uploads e URLs do Chronicle Hub.
---

# Segurança do Chronicle Hub

Na revisão de permissões, use `ponytail:ponytail-review` para conferir o diff. Para regressões de acesso, aplique `superpowers:systematic-debugging` com identidades locais distintas. Confirme o resultado nas regras e nos dados recebidos.

Delimite a mudança pelo grafo. Trace o caminho de um dado da entrada à gravação, leitura, cache e saída. Registre operação, campanha, ator, recurso, campos permitidos e resultado esperado. Distinga requisito, evidência observada e configuração externa ainda não verificada. Use dados sintéticos e ambiente local isolado. Nunca exponha segredos nos relatórios.

Para banco, papéis, mensagens ou projeções, siga a [lista de acesso e gravação](references/firestore.md).

- Para concorrência, cache e sanitização do payload, aplique [chronicle-data](../chronicle-data/SKILL.md#gravações-concorrentes). Para a regra da edição, aplique [chronicle-rules](../chronicle-rules/SKILL.md).

Para endpoints, uploads ou conteúdo externo, confira [entrada e consumo](references/api.md).

## Ferramentas de verificação

- Consulte `firebase-auth-basics` para autenticação e `firebase-firestore` para consultas, índices e integração do SDK. Use `firestore-rules-creation` para escrever regras e `firebase-security-rules-auditor` para revisar os controles de acesso. Confirme permissões e recusas no emulador local.
- Em auditorias, escolha os controles aplicáveis do [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/). Registre o escopo e a evidência por controle. Para dependências, execute `npm audit` no pacote afetado. Para segredos no conteúdo versionado, use `gitleaks git --redact=100` com o intervalo Git da revisão em `--log-opts`. Relate apenas caminho, categoria e situação da triagem.

## Regressões proibidas

- ❌ Campo persistido só em `map.ts` → ✅ revisar `src/lib/v5/types.ts`, helper e `firestore.rules` no mesmo commit. Testar o contrato alterado.
- ❌ Exibir `.env.local` ou detalhes internos na ficha → ✅ mensagem de ação segura e diagnóstico sem segredos no servidor.

## Verificação local

1. Crie uma regressão local para o controle afetado se faltar cobertura.
2. Para permissões, confira o processo, serviço, projeto de demonstração e regras carregadas no [emulador Firestore](https://firebase.google.com/docs/firestore/security/test-rules-emulator). Siga AGENTS.md para isolamento e limpeza. Confirme `FIRESTORE_EMULATOR_HOST` local e execute apenas o arquivo pertinente, por exemplo `npx vitest run src/lib/firebase/mapRules.emulator.test.ts`. Há também `campaignSecurity`, `liveRules`, `npcStatblocks`, `groupSheet` e `refugeCycle` com sufixo `.emulator.test.ts` na mesma pasta.
3. Para segredos individuais, use contas locais distintas de Mestre, Jogador A e Jogador B. Separe o conteúdo privado do documento público. Confirme que Mestre e A leem o segredo destinado a A, que B não o recebe por leitura, consulta, projeção ou exportação e que A perde o acesso após revogação. Ocultar no React deixa o conteúdo recebido disponível no cliente.
4. Combine uma gravação legítima do helper com negações para outro jogador e outra campanha. Verifique a ausência dos dados na saída. Registre testes aprovados, falhos, pulados e configurações externas pendentes. Um teste pulado por falta de emulador não valida as regras.

Conclua com o [QA comum](../../../AGENTS.md#qa-comum) e `npm run verify`.
