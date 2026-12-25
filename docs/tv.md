# Tela da mesa

Em **Tela da mesa**, o Mestre ou Co-Mestre abre uma janela local ou emite um código para um aparelho independente. Em ambos os casos a TV mostra a cena pública, a ordem de iniciativa, a última rolagem pública e um controle de áudio local. Feche o destaque na TV para acessar a ordem e a trilha. O áudio começa parado e exige uma URL HTTPS reproduzível no navegador. Links de páginas, como YouTube, não tocam no controle nativo.

## Segunda janela

A janela local usa BroadcastChannel na mesma origem e dispensa credenciais de servidor. Se o bloqueador impedir a abertura, use o link do diálogo. O emissor mantém seis inscrições enquanto transmite, incluindo campanha e papel para conferir o acesso. Somente dados confirmados pelo servidor entram na projeção. A rota /tv ignora a autenticação da conta.

## Aparelho independente

- No servidor Next, configure TV_PAIRING_ENABLED=true e NEXT_PUBLIC_FIREBASE_PROJECT_ID. Dê à identidade do servidor acesso ao Firestore por Application Default Credentials. Para desenvolvimento, GOOGLE_APPLICATION_CREDENTIALS pode apontar para um arquivo protegido fora do projeto. Nunca coloque uma chave em variáveis públicas.
- Sirva em HTTPS. Limite /api/tv na borda. Opcionalmente, indique em TV_CLIENT_IP_HEADER um cabeçalho de IP que o proxy confiável sempre sobrescreva. Sem essa configuração as trocas compartilham um limite global de dez tentativas por minuto. Cada emissor pode gerar dez códigos por minuto. O servidor valida o ID token Firebase e a política de App Check do projeto nas operações de gestão.
- Exclua Authorization, X-TV-* e X-Firebase-AppCheck dos logs. O código do QR viaja no fragmento, removido no carregamento. O aparelho guarda o token de leitura só em memória. Para voltar após recarregar é preciso novo código.
- Mantenha o bloqueio padrão do cliente nas coleções tvAttempts e tvDevices. Configure a política TTL de ambas no campo expires para remover documentos vencidos. A API rejeita acesso expirado independentemente da limpeza. As leituras usam IDs ou a ordem simples por createdAt em diceLogs.
- Em /tv digite o código de uso único em até dois minutos ou leia o QR. Compare os seis dígitos nas duas telas antes de aprovar. Revogue individualmente pelo número. A TV consulta a API a cada 3,5 s após cada resposta, com cerca de seis leituras de documento por consulta ativa e uma a mais para Co-Mestre. O emissor renova a sessão a cada dez segundos, com uma escrita por aparelho. Feche a projeção ao terminar.
- Cada sessão dura até quatro horas. Ao sair da mesa o emissor solicita revogação imediata. Se essa chamada falhar, o servidor recusa novas leituras após 30 s sem renovação. A TV apaga a apresentação ao perceber perda de conexão, recusa de acesso ou oito segundos sem resposta válida.

Use src/lib/server/tv.emulator.test.ts com o emulador local demo-vampiras e src/lib/tv/local.test.ts e src/lib/tv/projection.test.ts para validar o isolamento com dados sintéticos.
