# Leitura visual dos livros

Use o número da **página do PDF** para abrir o trecho, pois a paginação impressa pode diferir. Os arquivos originais estão em `pdfs/livros/`. Consulte apenas os recortes locais da campanha em `pdfs/atlas/`. Se faltarem, `python docs/veu/capturas.py` usa Poppler para gerar os exemplos dos livros presentes. Os recortes servem à consulta interna e ficam fora do Git, do vídeo e dos arquivos públicos da aplicação.

## Assimilação

**Livro Base, PDF 67, 90 e 322.** Veja `assim-disputa.png`, `assim-cabo.png` e `assim-ficha.png`. A mesma escala aparece sobre um recorte claro na abertura escura do capítulo, entre fibras em disputa e no rodapé da ficha. Há círculos nas extremidades e dez pares de triângulos opostos, ferrugem e azul-petróleo. O papel aceita marcas irregulares. As posições do recurso mantêm espaçamento preciso.

**Aplicação.** Botão Brotamento, guia de caderno com borda descontínua, fita no alto do modal e nervuras a nanquim. Numa habilidade, use a etiqueta de amostra para nome e categoria. Reserve os traços botânicos às margens e evite luz azul elétrica.

**Cabo de guerra.** Nas páginas 67–68 e 90, os níveis de Determinação e Assimilação somam dez. Os pontos disponíveis têm limites próprios. Na bancada, preencha a metade correspondente a cada ponto disponível. Ao baixar um ponto de Determinação de 6 para 5, os níveis 6 × 4 continuam iguais. Mudar os níveis para 5 × 5 pelo controle separado altera os limites. Esse controle de ensaio não simula as regras de perda, recuperação ou mutação. Antes de alterar o jogo, confira também as condições de suscetibilidade e a ficha persistida.

## Beyonders

**Beyonders 0.982S, PDF 24, e Livro II, PDF 12.** Veja `bey-cantos.png` e `bey-grimorio.png`. O azul quase preto concentra a leitura no centro. Volutas azul-acinzentadas ocupam os cantos e estrelas pontuam os intervalos.

**Aplicação.** Traçado celeste. Use dois filetes de latão, quatro losangos e a estrela de quatro pontas na aba ativa. No card de habilidade, destaque o Caminho, depois a Sequência e o custo. Um arco pode unir a ação ao valor selecionado. Deixe o carmesim e o roxo para corrupção ou poderes que peçam essa cor.

## Ordem Paranormal

**Livro Básico 1.3, PDF 35 e 330, e Sobrevivendo ao Horror, PDF 39.** Veja `ordem-recorte.png`, `ordem-ficha.png` e `ordem-reticula.png`. Observe a quebra irregular entre a coluna clara e a tarja preta, o contraste das linhas de formulário e a retícula na passagem entre materiais.

**Aplicação.** Cabeça de leitura. Use aba manila, cantoneiras e classificação carimbada no memorando. Em rituais, identifique o elemento por nome e símbolo. Experimente verniz para Sangue, espiral para Morte, inscrição para Conhecimento, refração para Energia e vazio para Medo. Preserve a leitura da forma e do custo.

## Vampiro V5

**Vampire the Masquerade, PDF 54 e 149.** Veja `v5-mancha.png` e `v5-colagem.png`. As colunas têm grande respiro. Uma mancha irregular, uma figura recortada e títulos vermelhos quebram a grade em lugares específicos.

**Aplicação.** Laca carmesim. Na aba ativa, faça um corte diagonal sobre a faixa arterial. No card de poder, conserve nível, custo e rolagem na linha fechada. No detalhe, deixe o sigilo surgir sobre o fundo escuro sem repetir a fotografia do card.

### V5 da criação à ficha

- Inicie Clã e Predador em “A definir”. Preserve a combinação livre de Atributo e Perícia. Separe os benefícios do Predador no Ato III do cálculo de Clã no Ato II. Confira a edição adotada com [chronicle-rules](../../.agents/skills/chronicle-rules/SKILL.md).
- Consulte Helena no [Atlas](README.md). Reserve o lacre `.v5-ritual-btn` para concluir a criação. Use retrato em arco, Pilares e Convicções como fotos anotadas, ícones SVG de `WodSymbol` ou `PredatorEmblem` e a tipografia do [contrato](../../DESIGN.md). Evite repetir sugestões em colunas vizinhas.
- Use seletor nativo rotulado para escolhas simples. Quando a comparação pedir símbolos e descrições, ofereça opções navegáveis por teclado. Em `PowerAccordionRow`, mantenha custo, reserva e rolagem na linha.
- Preserve o tracker de Fome e diferencie suas faces por forma. Em Fome 4–5, limite a vinheta às margens da ficha V5 autorizada. Remova-a ao normalizar, desativar efeitos da Besta (`data-beast-effects="off"`) ou entrar em modo foco. Respeite movimento reduzido. Nunca derive a Besta do tema compartilhado com V20.

## Vampiro V20

**20th Anniversary Edition, PDF 1 e 99.** Veja `v20-capa.png` e `v20-grade.png`. A capa combina pedra verde escura e ankh central em relevo. A página interna usa moldura de ferro, pontas verticais e duas colunas serifadas.

**Aplicação.** Filigrana dourada. O ouro antigo é uma escolha do atlas para interpretar o relevo. Use mármore esmeralda em painéis e abas, folha de ouro em linhas finas e rubi nas gotas de sangue. Para disciplinas, alinhe o nível à margem e abra o texto como uma glosa. Limite as variantes ao sistema V20, pois o tema padrão é compartilhado com V5.

## Listas e tabelas densas

Compare o início de duas entradas consecutivas. Identifique o que se repete, o que distingue cada opção e o que precisa ficar visível com o detalhe fechado. Os nomes abaixo são relativos a `pdfs/atlas/`.

| Livro e página do PDF | Recorte privado | Decisão para a interface |
|---|---|---|
| Assimilação · 155 | `assim-lista.png` | A coluna começa com símbolo e título em negrito. Alinhe o nome da mutação à marca e recue a descrição para deixar a margem livre. |
| Beyonders 0.982S · 92 | `bey-tabela.png` | A moldura envolve a tabela inteira. Alinhe valores comparáveis em colunas e, no celular, repita o rótulo de cada valor ao quebrar a linha. |
| Grimório dos 22 Caminhos · 25 | `grimorio-lista.png` | Os recuos distinguem ramos e requisitos. Mantenha a habilidade sob o ramo correspondente, com custo e pré-requisito legíveis sem abrir o texto. |
| Ordem Básico · 135 | `ordem-rituais.png` | Um filete inicia cada ritual. Reserve uma margem para o símbolo e alinhe os atributos curtos abaixo do nome, em vez de dar uma moldura a cada atributo. |
| Sobrevivendo ao Horror · 40 | `horror-itens.png` | Nomes em destaque iniciam parágrafos compactos. Reserve a tarja de contraste para a exceção que afeta o grupo de itens. |
| V20 · 138 | `v20-disciplinas.png` | Pontos antecedem o título e uma pequena tabela alinha resultados. Preserve a escala à esquerda do poder e abra a referência sob a mesma linha. |
| V5 · 256 | `v5-disciplinas.png` | Nível e poder em tinta vermelha organizam colunas estreitas. Agrupe por nível e use marcadores discretos nos detalhes de custo e duração. |

## Etmos · oficina do Atlas

No livro-base, compare a mochila recortada sobre a cidade (PDF 70), a atividade com campos de resposta (112) e a ilustração na lateral da coluna (120). Recortes locais em `etmos-ficha.png`, `etmos-frase.png` e `etmos-estresse.png`. No [estudo de rua](componentes.html#etmos), a mochila dá lugar ao Boitatá entalhado, o exercício vira uma intenção editável e a margem recebe o portal.

- **Frase** (110–111, 118–120). O exemplo fixa a invocação de elemento e permite trocar a característica. O narrador avalia efeito, alcance e duração. De Trivial até Milagre, os custos são 0, 1, 2, 4 e 7. Difícil, Complexa e Milagre exigem Mente mínima 2, 4 e 6. Uma frase pode ficar no grimório mesmo sem Mente para usá-la.
- **Recursos** (71, 120, 146, 181). Estresse admite excesso sobre 4 + Alma. Ferimentos usam 4 + um por par completo de Corpo. Cada selo de Empenho representa um dado para repetir um d6 antes do veredito e conservar o melhor resultado. Expira no começo do dia seguinte.
- **Escopo**. A oficina mantém dados na aba até recarregar. Não resolve testes, efeitos de fadiga nem passagem de dia. Trate Proezas como opção separada do suplemento Módulos (p. 37 em diante).
