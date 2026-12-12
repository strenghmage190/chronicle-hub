# Desempenho em 12/12/2026

## Carregamento inicial

Comparação local de builds de produção a partir de `488429a`. Para repetir, execute `npm run build` e depois `node scripts/measure-route-js.mjs`. O script aceita o diretório do build como argumento.

Para cada entrada do App Router, somamos o JS da página e dos layouts ancestrais no `app-build-manifest.json`, uma vez por arquivo, com gzip individual em kB decimais. As rotas compartilham arquivos, então os totais não devem ser somados. A medida exclui CSS, imagens, prefetch e módulos carregados sob demanda. A primeira abertura de uma ferramenta pode exigir uma requisição adicional. Tempo de carregamento e tráfego real dependem da rede, do cache e do uso.

O pré-carregamento global de fontes caiu de 9 arquivos (373.712 bytes) para 2 (74.160 bytes). As demais fontes continuam disponíveis sob demanda.

| Entrada | Arquivos antes → depois | Antes (kB) | Depois (kB) | Variação |
|---|---:|---:|---:|---:|
| `/(auth)/login/page` | 14 → 12 | 309,8 | 169,4 | -45,3% |
| `/(auth)/register/page` | 14 → 12 | 309,5 | 169,1 | -45,4% |
| `/_not-found/page` | 11 → 9 | 301,3 | 160,8 | -46,6% |
| `/c/[campaignId]/(wiki)/factions/page` | 36 → 33 | 518,7 | 448,6 | -13,5% |
| `/c/[campaignId]/(wiki)/locations/page` | 36 → 33 | 518,7 | 448,6 | -13,5% |
| `/c/[campaignId]/(wiki)/npcs/page` | 36 → 33 | 518,7 | 448,6 | -13,5% |
| `/c/[campaignId]/board/page` | 23 → 23 | 393,9 | 374,5 | -4,9% |
| `/c/[campaignId]/characters/[characterId]/page` | 28 → 28 | 466,1 | 441,5 | -5,3% |
| `/c/[campaignId]/characters/new/page` | 29 → 28 | 462,6 | 444,4 | -3,9% |
| `/c/[campaignId]/characters/page` | 32 → 31 | 485,3 | 470,4 | -3,1% |
| `/c/[campaignId]/compendium/page` | 34 → 34 | 499,1 | 497,1 | -0,4% |
| `/c/[campaignId]/diary/page` | 30 → 30 | 480,1 | 468,9 | -2,3% |
| `/c/[campaignId]/documents/page` | 24 → 25 | 401,2 | 385,4 | -3,9% |
| `/c/[campaignId]/group/page` | 32 → 34 | 507,0 | 495,7 | -2,2% |
| `/c/[campaignId]/map/page` | 32 → 33 | 526,3 | 510,7 | -3,0% |
| `/c/[campaignId]/page` | 36 → 37 | 532,0 | 533,3 | +0,2% |
| `/c/[campaignId]/relations/page` | 29 → 30 | 492,0 | 471,6 | -4,1% |
| `/c/[campaignId]/session/page` | 38 → 33 | 610,9 | 506,7 | -17,1% |
| `/campaigns/page` | 23 → 20 | 425,6 | 340,8 | -19,9% |
| `/devkit/page` | 34 → 33 | 652,4 | 638,6 | -2,1% |
| `/page` | 14 → 12 | 371,3 | 230,9 | -37,8% |

A entrada da campanha foi a única a crescer (+1.280 bytes). Mapa, Escudo e entrada da campanha ainda passam de 500 kB. Priorize essas páginas ao medir uma sessão autenticada com cache frio e na reabertura.

## Firestore e interação

- No lobby, 10 pedidos simultâneos da mesma contagem geraram uma consulta no teste unitário. Em 30 cartões sintéticos espaçados, o carregamento inicial começou com 1 contagem em 375 px e 3 em 1280 px. O restante entrou com a rolagem. O resultado depende da disposição dos cartões.
- A busca vazia iniciou zero assinaturas de pesquisa. Ao digitar, iniciou oito e reutilizou as mesmas ao continuar digitando. A pesquisa ainda pode trazer coleções extensas.
- O histórico do jogador abre com até oito bilhetes. O Mestre mantém a consulta completa para contar pendências. Documentos e linhagens usam uma consulta por coleção para combinar conteúdo visível e próprio. Seletores de NPC reutilizam o diretório público.
- O índice da Wiki inicia três assinaturas. Abrir um verbete acessível ativa outras seis para referências. Um NPC parcialmente revelado não as ativou. Ao fechar, a tela libera as inscrições, mas o cache compartilhado pode manter listeners por até 120 segundos.
- O Escudo monta cada painel na primeira visita e preserva rascunhos nas trocas de aba.

As verificações de interface usaram componentes isolados em Chromium com dados simulados em 375 e 1280 px. Passaram 43 testes locais e 7 com o emulador do Firestore, além do build e da verificação de tipos. Assinaturas iniciadas não equivalem a documentos faturados. Não houve medição da conta de produção.

## Antes de publicar

Disponibilize o índice de `playerWhispers` em `firestore.indexes.json` (senderUid crescente e createdAt decrescente) e espere ficar pronto antes de liberar a nova consulta. Em uma campanha representativa, compare leituras, bytes de rede e tempo até interação com os mesmos dados e papéis. Separe entrada, primeira abertura e reabertura de busca, bilhetes, Wiki e Escudo.
