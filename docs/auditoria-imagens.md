# Operação Zero IA · 14 de dezembro de 2026

[Inventário antes da troca](auditoria-imagens.csv) com um caminho por linha. São 1.757 arquivos PNG, JPG/JPEG, WebP ou AVIF da main em `7d0ada7f` e 80 adicionais em `codex/landing-scroll` (79 arquivos locais de Etmos em `Partículas/` e a captura `06-assimilacao.webp`). Os caminhos incluem maiúsculas, espaços e acentos. A última coluna registra diferenças de referências literais no checkout da landing, incluindo alterações locais.

## Prioridade para substituição

- Os metadados C2PA de `public/images/auth-backdrop.jpg` e `public/images/campaign-banner.jpg` declaram Google Generative AI. Sem uso localizado no código das telas. Não foi verificada a assinatura digital.
- O commit `aeb14bde` descreve arte gerada em `public/landing/assets/`. Na main, `card-vampire.png`, `card-paranormal.png` e `card-worldbuilding.png` aparecem em UseCasesSection. Na landing em desenvolvimento, essa seção já usa as capas compartilhadas. Login e cadastro usam `hero-bg.png`.
- Os dois modelos de corpo indicados pelo usuário ficam em `public/images/assimilacao/corpo-anatomico{,-b}.webp`. A moldura de vinhas da fase alta é independente. Verificar também as capturas antes de reaproveitá-las.
- As demais 1.829 imagens precisam de comprovação individual de autoria e licença. Incluem fotografias potenciais, símbolos, texturas, cartas e capturas da interface. O formato e a aparência não comprovam autoria.

## Capas compartilhadas

A abertura da landing, o seletor em Nova campanha, a prévia e o lobby usam [Worlds.tsx](../src/components/worlds/Worlds.tsx). Uma capa personalizada pode substituí-las. Caminhos relativos a `public/images/`.

| Sistema | Arquivo |
| --- | --- |
| Vampiro V5 | wod/clans/toreador.webp |
| Vampiro V20 | wod/logos/vtm-ankh-white.webp |
| Ordem | ordem/op-thumb.png |
| Assimilação | assimilacao/artes/arte-03.webp |
| Beyonders | beyonders/art/arte-014.webp |
| Etmos | etmos/Cartas De Particulas/AER.png |
| Sistema Livre | Sem imagem padrão no seletor |

A ficha Etmos de exemplo também usa EV e ELI. O rodapé usa o logo Dark Pack. Os fundos padrão de tema são definidos em [catalog.ts](../src/lib/systems/catalog.ts).

## Bibliotecas e limites

[ImageUpload](../src/components/ui/ImageUpload.tsx) oferece as galerias de Assimilação (45 artes e 22 infectados) e Beyonders (106 artes, além do acervo de mapas, caminhos e tarô no sistema). Etmos usa 80 cartas do léxico. Ordem e Vampiro usam catálogos de símbolos e recursos de ficha, distintos da galeria de capas. O CSV indica o módulo que monta caminhos variáveis e os arquivos com referências literais. Uma pasta dinâmica indica o acervo potencial, sem comprovar que todo item é exibido.

A busca estática em src e no pacote de Beyonders não encontrou URL externa fixa de imagem nessas telas. URLs coladas, uploads, avatares e fundos salvos dependem dos dados de cada conta e campanha. Não houve acesso a dados privados. “Sem referência localizada” não exclui uso por uma URL salva ou montagem dinâmica. Os arquivos SVG ficam fora da contagem.

## Substituições instaladas

Gravuras de Bénard a partir de Albinus, fim do século XVIII. A Wellcome Collection identifica ambas com Public Domain Mark. Os JPGs vieram do serviço IIIF da instituição em largura solicitada de 900 px. A ficha aplica recorte e cor na exibição.

- [Frente · V0007834ER](https://wellcomecollection.org/works/zt4m2523) em `public/images/assimilacao/anatomia-frente.jpg`, valor salvo `a`.
- [Costas · V0007836](https://wellcomecollection.org/works/mpzk3nq7) em `public/images/assimilacao/anatomia-costas.jpg`, valor salvo `b`.
