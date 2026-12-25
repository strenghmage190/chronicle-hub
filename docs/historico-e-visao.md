# Histórico e Visão do Jogador

## Ativação

- Use o mesmo projeto Firebase do site. Instale as dependências com `npm ci --prefix functions` em Node 22. O código de Functions em `firebase.json` tem o nome `history`.
- Em homologação, publique as regras e os índices versionados. Aguarde o índice composto de `historyEntries`. Confirme o TTL em `expiresAt` nas coleções `historyEntries`, `historyPayloads` e `historyPoints`. A listagem e a recuperação recusam registros expirados mesmo antes da limpeza física.
- Publique os gatilhos `captureRevision` e `captureSheetRevision` e as funções chamáveis `campaignHistory` e `campaignPerspective`. Verifique a entrega de eventos, limites de cobrança e acesso da identidade de serviço ao Firestore. As chamadas exigem autenticação. Para exigir App Check nas duas funções chamáveis, defina `FIREBASE_REQUIRE_APP_CHECK=true` no ambiente das Functions durante a publicação e valide o cliente configurado. A presença de `NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY` nesse ambiente também ativa a exigência.
- Valide a criação, alteração, comparação e recuperação com contas de teste. Confirme a recusa após remover o participante e a preservação de uma edição concorrente. Confira mídia, fichas vinculadas e os custos de uma campanha de tamanho representativo antes de ativar para outras mesas.
- A TV tem configuração independente em [Tela da mesa](tv.md).

## O que é guardado

Os gatilhos capturam alterações após o salvamento, de forma assíncrona. Uma falha no gatilho pode atrasar ou impedir o aparecimento de uma revisão. A primeira edição guarda o conteúdo anterior de um registro antigo. Eventos repetidos com o mesmo ID não duplicam a versão. O autor só aparece quando identificado como membro. A lista de coleções está em `functions/model.js`. Mensagens privadas e rolagens não fazem parte do arquivo.

Versões comuns e lixeira valem 30 dias. Pontos manuais valem 90 dias. O titular cria um ponto a partir de uma leitura consistente dos documentos e subfichas contemplados. Notas pessoais de V5 ficam fora desse ponto coletivo. Cada documento resulta em metadados e conteúdo separados, com duas gravações por cópia e uma marca final por ponto. O custo cresce com a campanha. Os arquivos de mídia continuam nos endereços de origem. Apagar o arquivo pode tornar o anexo irrecuperável.

## Recuperação

A seleção altera campos da versão atual. Listas são indivisíveis. O servidor compara a revisão e envia o lote com as credenciais do participante, sujeito às regras atuais. Em conflito, abra novamente a comparação. O titular pode selecionar até 12 registros por operação, sujeitos aos limites do Firestore. Recupere uma ficha excluída de cada vez por causa do contador da campanha.

Jogadores precisam continuar donos da ficha ou autores do documento ativo. Anotações V5 exigem o próprio autor. A subficha de Beyonders só fica disponível ao titular ou proprietário autorizado. O Mestre pode recuperar itens excluídos elegíveis. Roteiros, decisões, árvores, quadros, configuração do mapa e névoa não admitem recriação pela lixeira. O memorial de Assimilação é protegido. Uma ficha restaurada volta privada e um NPC volta oculto.

## Prévia

O Mestre e o Co-Mestre podem escolher um jogador ou inspecionar o público de um item. As duas consultas usam a mesma projeção no servidor, em páginas de 30 documentos antes do filtro. Uma página vazia pode ter continuação. A prévia mostra trechos de texto, dados públicos e territórios. Ela não assume a identidade do participante, não executa ações e não reproduz o mapa ou as fichas completas.
