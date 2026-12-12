# Revisão defensiva local · 12 de dezembro de 2026

Base `main` em `3aa0d89`. Alterações na branch `codex/seguranca-chronicle`. Nenhum deploy. A revisão cobre controles específicos e testes de regressão. Não certifica a aplicação completa nem o ambiente publicado.

## Mudanças e impacto operacional

- **Acesso às APIs**. Upload e geocodificação compartilham validação de identidade, App Check e quota. Antes, essas rotas encaminhavam o cabeçalho de App Check à gravação da quota. Agora verificam assinatura, tipo, validade, emissor, audiência e aplicativo antes da quota, conforme a [documentação do Firebase](https://firebase.google.com/docs/app-check/custom-resource-backend). O servidor trata indisponibilidade separadamente de limite atingido.
- **Configuração**. Com `NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY` configurada ou `FIREBASE_REQUIRE_APP_CHECK=true`, a ausência de comprovante impede o acesso. Sem ambos, os ambientes sem provedor continuam aceitando sessões autenticadas sujeitas à quota. Um comprovante enviado sempre passa por validação. Antes da implantação, confirme que o ID do app e a chave pública correspondem ao mesmo ambiente e que o cliente recebe o token. Em desenvolvimento, a rota de depuração exige ambiente de desenvolvimento e origem local.
- **Provedores**. As chamadas de quota, pesquisa e upload recusam redirecionamentos e têm prazos de 5, 6 e 20 segundos por chamada. A leitura de JSON fica limitada a 128 KiB para pesquisa e 64 KiB para upload. O retorno da imagem exige HTTPS e o caminho da conta configurada em `res.cloudinary.com`. Domínios personalizados exigiriam uma lista explícita e testes antes da ativação.
- **Navegador**. CSP restringe base, objetos embutidos e enquadramento. Não inclui lista de scripts, estilos ou conexões. HSTS é enviado na configuração de produção por um ano, sem incluir subdomínios. Confirme HTTPS permanente antes da publicação e valide o cabeçalho efetivo no proxy. Ver [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy) e [HSTS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security).

## Evidências

| Área | Resultado local | Limite |
|---|---|---|
| Firestore | 30 testes passaram nos 15 arquivos de emulador da branch. Incluem gestão de campanha, mapa, NPCs, mensagens, refúgio, recursos, sessões e rolagens. | Dados sintéticos e regras locais. Sem comparação com regras implantadas. |
| APIs | 11 testes passaram em `src/lib/server/`. Assinatura local, cotas simuladas, recodificação de imagem e respostas externas simuladas. | Sem chamadas aos provedores reais. |
| Mapas, Ecdise, Markdown e exportação | 25 testes existentes passaram. | Os testes de formatação de backup não demonstram isolamento por destinatário. |
| Credenciais | Busca pelos nomes de três classes de segredos em `src` localizou referências nas rotas de servidor de upload e depuração. | Sem inspeção do histórico, bundles publicados ou valores de produção. |
| TypeScript | `next typegen` seguido de `npm run typecheck` passou em cópia limpa com as dependências locais. | No checkout compartilhado, caches antigos de `.next` e `.next-build` referem rotas de facções, locais e NPCs ausentes nesta branch. |

## Pendências de verificação

1. Comparar regras implantadas, enforcement de App Check por serviço e configuração de provedores com o ambiente pretendido. Validar login, pesquisa e upload com um cliente autorizado em homologação.
2. Conferir limites de tráfego na borda, alertas de faturamento, retenção de logs, rotação de credenciais e políticas do Cloudinary.
3. Completar a matriz de visibilidade ponta a ponta em TV, OBS, caches, exportações e troca de papéis. Verificar separadamente as permissões de Co-Mestre e o isolamento entre campanhas em cada superfície.
4. Validar scripts, imagens, frames e conexões autorizadas em modo de relatório antes de ampliar a CSP. Revisar dependências, pipeline e artefatos de implantação separadamente.

## Continuação em 12 de dezembro de 2026

### Exportação

O fluxo de exportação requer conexão. O servidor confirma o acesso no início e no fim da coleta. O arquivo JSON privado exige a identidade atual do titular. JSON compartilhado e Markdown usam a mesma seleção de campos, inclusive em objetivos de sessão e famílias. Não incluem dados internos das fichas, convites, rascunhos, uniões secretas ou registros sem indicação explícita de publicação nas coleções com visibilidade.

Para preservar a Névoa em arquivos estáticos, só entram marcadores explicitamente sempre visíveis, públicos e do mapa permitido. Camadas, rotas, submapas, rótulos, territórios e zonas ficam no backup privado. NPCs parciais e itens caseiros sem publicação explícita também ficam fora da versão compartilhada. Um texto publicado pode conter informação que seu autor escreveu livremente. O filtro não interpreta esse conteúdo nem revoga arquivos já baixados.

### Projeção e cache

O painel da campanha remonta a cena ao trocar de conta, papel ou campanha. A assinatura limpa a cena quando recebe erro ou dados em cache, aguarda confirmação de gravações e acompanha [mudanças de metadados do Firestore](https://firebase.google.com/docs/firestore/manage-data/enable-offline). Cenas compartilhadas e individuais ficam indisponíveis durante o uso offline após a indicação de cache.

### Verificação incremental

Passaram cinco testes de exportação, o DesignGuard e três testes em emulador, incluindo revogação, arquivo do titular, entrega individual, desconexão e reconexão. O TypeScript passou na cópia limpa. Esses totais incluem testes repetidos da primeira rodada. O emulador foi encerrado. Permanecem pendentes as verificações externas anteriores, a experiência visual de TV/OBS e a troca de conta ponta a ponta no navegador.
