# Operação Névoa

Campanha fictícia local em [mesa.tsx](mesa.tsx). Os componentes do Chronicle recebem seis agentes, doze NPCs e rolagens determinísticas. Nomes de habilidades e descrições são dados de teste. A bancada não valida cálculos, autenticação nem permissões.

## Executar

Com as dependências do projeto instaladas, prepare o Chromium uma vez e rode a comparação.

```sh
npx playwright install chromium --only-shell
npm run test:visual
```

O comando cria uma cópia temporária do Next sem os arquivos de ambiente da aplicação e monta a bancada na raiz dessa cópia. Usa 127.0.0.1 na porta 43817, não reaproveita um servidor em execução e bloqueia requisições externas da página. O processo remove a cópia ao terminar.

O Playwright compara Escudo, Wiki, Rituais, Trilha e poderes e Rolagens em 1440 × 900 e 390 × 844. Também verifica a largura das cinco regiões em 1280 e 375 px. Os testes usam componentes isolados e não cobrem barras de navegação, overlays da campanha nem o fluxo completo de login.

## Revisar mudanças

Abra os arquivos de diferença em `test-results/`. Compare com [as referências](referencias/) antes de aprovar uma mudança. Confira nomes longos, a seção de pistas, os rótulos dos dados, os títulos dos rituais e os estágios de NEX. Use o mesmo Chromium do lockfile em Linux com as mesmas fontes para evitar diferenças de renderização.

Para uma mudança intencional já revisada, atualize apenas a largura afetada, confira os PNGs no diff e execute a comparação novamente.

```sh
npm run test:visual -- --project=390 --update-snapshots
npm run test:visual
```
