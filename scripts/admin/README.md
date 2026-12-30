# Manutenção manual do Chronicle Hub

Execute os comandos a partir da raiz do repositório, em uma máquina com credenciais de operador autorizadas para o projeto. Instale as dependências com `npm ci --prefix scripts/admin`. O SDK usa Application Default Credentials.

## Solicitações de exclusão

Consulte as solicitações pendentes em `accountDeletionRequests` no Firestore. Para verificar quantas mesas serão afetadas, execute `node scripts/admin/process-account.mjs vampiras-v5-hub UID inspect`, substituindo UID pelo identificador do documento. Para executar a exclusão solicitada, troque `inspect` por `apply`. Se houver uma interrupção, repita o comando para a mesma solicitação.

As mesas do titular ficam arquivadas para os membros. O processo desativa o login, remove dados privados das fichas tratadas e preserva as fichas públicas com o nome de ex-membro. Revise também texto livre e cópias exportadas se o pedido identificar dados pessoais nesses locais.

## Mídias do Cloudinary

Forneça as credenciais locais nas variáveis NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY e CLOUDINARY_API_SECRET. Execute `node scripts/admin/media-inventory.mjs vampiras-v5-hub`. O inventário lê as coleções do Firestore e os avatares do Auth. A saída lista arquivos da pasta chronicle-hub com mais de 30 dias sem referência encontrada. Verifique cópias exportadas e usos externos antes de decidir sobre a exclusão no painel do Cloudinary.

### Portais antigos

Execute `node scripts/admin/portal-inventory.mjs ID_DO_PROJETO` com credenciais de leitura.
A saída lista links inativos e campanhas com publicação ausente, sem alterar dados.
Confira o inventário antes de publicar as regras. Apenas o endereço ativo de cada
campanha continuará disponível. Publique as regras e o cliente na mesma janela.
