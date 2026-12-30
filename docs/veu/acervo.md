# Do acervo à interface

## 1. Inspecione o material local

Antes do CSS de uma peça nova ou redesenhada, identifique o sistema em [DESIGN.md](../../DESIGN.md#identidade-em-jogo), veja o gesto em [Gestos de mesa](botoes.html) e confira a [leitura do livro](livros.md). Abra [getAssets](../../src/app/devkit/assets.ts) e examine a prévia relevante no Asset Browser de `/devkit` ou diretamente no arquivo local.

Confira os tokens de superfície, texto e borda em [tokens-themes.css](../../src/styles/tokens-themes.css) antes de definir as cores locais. O DevKit percorre `public/images/` e associa uma expressão de acesso aos itens catalogados. Use o helper do sistema quando disponível. Para arquivos sem helper, confirme a existência e use o caminho público iniciado em `/images/`. Mantenha `getAssets()` no servidor. A tabela traz caminhos relativos a `public/images/`.

| Contexto | Arquivos conferidos | Aplicação possível |
|---|---|---|
| Assimilação | `assimilacao/scenes/field-journal-paper.webp`, `assimilacao/scenes/overgrown-desk.webp`, `assimilacao/scenes/vines-frame-overlay.png` | Papel na nota, mesa ao redor da ficha e vinhas nas margens. Deixe os pares de triângulos do cabo de guerra livres. |
| Beyonders | `beyonders/ui/mist-grain.webp` | Grão sob a carta. Desenhe a constelação interativa acima da textura. |
| Ordem | `ordem/scenes/manila-dossier-paper.webp`, `ordem/scenes/ordo-desk.webp` | Use `ORDEM_SCENES.manilaPaper` na folha e `ORDEM_SCENES.desk` na mesa. |
| Ordem · atmosfera | `ordem/overlays/blood-mist.webp`, `ordem/overlays/tabletop-scene.webp` | Use `ORDEM_OVERLAYS.bloodMist` ou `ORDEM_OVERLAYS.tabletopScene` conforme a cena autorizada. |
| V5 | `v5/papers/camarilla-paper.webp`, `v5/papers/anarch-paper.webp` | Escolha o papel conforme a facção do documento. Preserve uma alternativa neutra quando ela for desconhecida. |
| V20 | [Capa e moldura](livros.md#vampiro-v20) | Construa mármore e filetes em camadas locais. Confira a edição antes de reutilizar símbolos. |

- [Assimilação](../../src/lib/systems/assimilacaoArt.ts) reúne `ASSIMILACAO_ART_GALLERY` e `ASSIMILACAO_ANATOMY_SCANS`.
- [Beyonders](../../src/lib/systems/beyondersAssets.ts) oferece `getPathwaySymbolSrc` e `getPathwayTarotCard`.
- [Ordem](../../src/lib/systems/ordemAssets.ts) oferece `getOrdemElementSymbolSrc` e `getOrdemElementCutoutSrc`.
- [Mundo das Trevas](../../src/lib/v5/wodAssets.ts) oferece `getClanSymbolSrc` e `getDisciplineSymbolSrc`. Preserve o nome em texto se o símbolo faltar.

## 2. Pesquise uma decisão visual

Para uma criação ou redesenho, parta de uma pergunta concreta. Use a [lista de obras-irmãs por tarefa](obras.md) e os exemplos do [Atlas](README.md#repertório-por-tarefa). Prefira a editora, o autor ou um acervo institucional para a edição. Use wikis para localizar termos e confirme a tradução e as mecânicas nos materiais da mesa. Portfólios e jogos ajudam a estudar composição e movimento. Registre uma observação e sua aplicação, com link direto para a obra.

## 3. Implemente e confira a origem

Escreva o layout, os estados e os gestos em HTML, CSS e SVG próprios. Reaproveite a arte autorizada do projeto. Mantenha o texto editável e o foco acima das camadas decorativas. Teste contraste, ausência de imagem e modo foco. Em um dossiê, por exemplo, reutilize o papel manila, estude a hierarquia de um documento de arquivo e desenhe o carimbo em CSS com o estado real em texto.

Confirme a autoria humana antes de escolher uma referência. Descarte imagens geradas por IA. Evite copiar trechos de livros, reproduzir interfaces ou incorporar fanarts e imagens remotas sem autorização. Se faltar uma peça, desenhe um SVG ou selecione um arquivo com permissão compatível. Antes de importar, confira a página do item e registre junto ao acervo o autor, o link de origem, a licença, o crédito exigido e as alterações. Se a licença estiver incerta, mantenha apenas o link de referência.

- [Poly Haven](https://polyhaven.com/license) e [ambientCG](https://docs.ambientcg.com/license/) oferecem assets CC0. Confira se o arquivo escolhido faz parte do acervo coberto.
- No [Wikimedia Commons](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia), verifique a licença e os créditos na página de cada arquivo.
- O [Unsplash](https://unsplash.com/license) tem licença própria. Confira os termos da foto selecionada antes de usar.
