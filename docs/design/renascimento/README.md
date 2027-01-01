# Ordem Paranormal · Renascimento Legado
## Design System · A Realidade Fragmentada

Revisão de 1º de janeiro de 2027. A referência visual é a ficha jogável do DevKit e a rolagem gravada publicada em `3d3429bd`. O CSS deste guia é uma base para adotar por superfície. A ficha da campanha e o criador ainda têm áreas com amarelo industrial e tipografia própria.

- **Abrir o estudo** em [`/devkit#renascimento-legado`](/devkit#renascimento-legado). A bancada inclui Ficha do agente e Escudo do Mestre.
- **Consultar** [tokens prontos](tokens.css), [índice exato do acervo](referencias.md) e [regras de Renascimento Legado](../../renascimento-legado.md).
- **Obsidian** em `01-Projetos/vampiras/Direção de arte/Design System de Renascimento Legado.md`.

## Direção de arte

**A Realidade Fragmentada** parte da Biblioteca do Tempo Perdido. A mesa de carvão guarda marcas de manuseio, papel, fita e gravuras recortadas. O relógio de 03h17 e a voz da perícia dão unidade à investigação. A ruptura aparece onde algo muda, como uma carta sacrificada ou o retrato ao revelar uma falha. Mantenha o texto corrido, a matemática e as ações alinhados.

- **Livro Proibido** orienta rituais, poderes e evolução. Use cartas escuras, filigrana, pranchas de gravura e um símbolo legível por elemento. A Origem tem ciano. Trilha e atributos têm ouro. Identifique cada tipo em texto.
- **Arquivo de Taurus** orienta ficha, perícias, inventário e registros. Use papel envelhecido nas áreas de consulta, letra datilografada em rótulos, fita sobre fotografias e carimbo para estado. Na lista, deixe detalhes e ornamentos secundários para a expansão.
- **Edição de Luxo** usa couro carmesim na moldura ou na mesa, ouro e miolo marfim. **Floresta Invertida** usa verde na cena com tinta clara. São propostas de aparência. A seleção visual independe das regras de afinidade, pacto e ambiente.
- **Comparação entre edições**. No Ordem 1, aproveite a sequência dado em movimento → dado mantido → conta. Na Vigília, aproveite a hierarquia do total no selo. No Legado, a assinatura vem da troca física por +3, da fala da perícia, da gravura e do astrolábio. Use o comparativo para avaliar legibilidade e tempo de leitura.

## Fundação

| Papel | Token ou valor | Uso |
|---|---|---|
| Carvão | `--ren-coal` `#100D0C`, superfície `#171511` | Mesa, intervalo entre cartões e verso do baralho |
| Marfim | `--ren-ivory` `#F0E5CF` | Texto principal nas áreas escuras |
| Ciano etéreo | `--ren-cyan` `#8AE1DD` | Origem e marca de seleção na ardósia |
| Ouro oculto | `--ren-gold` `#FFC977` | Trilha, atributos, esforço e dado mantido |
| Papel envelhecido | `--ren-paper` `#EEE3CC`, tinta `#2B2118` | Dossiês e área de consulta manila |
| Couro carmesim | `--ren-leather` `#411A22` | Fundo da Edição de Luxo |
| Verde fechado | `--ren-forest` `#172A21` | Fundo de Floresta Invertida |
| Estado | `--ren-vida`, `--ren-sanidade`, `--ren-esforco`, `--ren-failure` | Recurso e veredito acompanham número, ícone ou rótulo |

### Tipografia

| Camada | Direção | Aplicação |
|---|---|---|
| Display recortada | Composição de recortes tipográficos, com Fraunces como base local | Título de capa e transição de ato. Preserve um único nome acessível e marque os recortes como decorativos |
| Editorial ocultista | Cinzel em títulos cerimoniais. Special Elite em carimbos e rótulos. Fraunces nas falas e títulos da ficha | Cabeçalho de carta, capítulos do grimório e selo do total |
| Datilografia tabular | IBM Plex Mono ou Courier Prime. JetBrains Mono está instalada como fallback | Fórmulas, PA, DT, NEX e inventário. Use `font-variant-numeric: tabular-nums` |
| Corpo | Crimson Pro quando disponível, Georgia como fallback e Inter no modo foco | Texto de rituais e dossiês. Inter para formulários, navegação e tabelas densas |

Cinzel, Fraunces, Special Elite, JetBrains Mono e Inter vêm de [`src/app/layout.tsx`](../../../src/app/layout.tsx). Crimson Pro, IBM Plex Mono e Courier Prime são as escolhas de direção e têm fallback no CSS. A adoção dessas famílias em produção requer incluir os arquivos e suas licenças no fluxo de fontes locais do projeto.

### Escala, materiais e movimento

- Espaçamento em **4, 8, 12, 16, 24 e 32 px**. Use 8 px entre dados e controles relacionados, 12–16 px dentro de painéis e 24–32 px entre seções. Controle acionável com alvo de 44 px. Abra comprimentos excepcionais, mantendo a ficha compacta.
- Elevação em três níveis. Na mesa, use filete e contraste de superfície. Em carta acionável, use deslocamento curto e sombra de contato. Em modal, use sombra maior e preserve a hierarquia de foco.
- Rasgo e fita pertencem às bordas, abas de papel ou fotografia. Use uma moldura modular com centro livre. Em novos SVGs de interface, use `currentColor` para traço e ornamento reutilizável, inclusive em estado selecionado. A moldura pronta do acervo usa `border-image`. Sigilos decorativos recebem `aria-hidden="true"` e ignoram eventos de ponteiro.
- Reserve o grão às superfícies, com base sólida que funcione sem imagem. Use tokens de 80 ms para pressionar, 180 ms para transição e 230 ms para revelar uma carta. O lançamento do DevKit dura até 1,5 s e tem **Ver resultado**. Anime opacidade e transformação. O sorteio, o custo e o resultado pertencem à ação original.
- **Modo Foco** usa `data-fx="off"`. Nas peças novas, retire texturas, retratos decorativos, loops e sombras profundas e use Inter no corpo. Com `prefers-reduced-motion`, apresente o resultado imediatamente e evite vídeo de fundo. Quem revela resultados via JavaScript deve consultar também essas duas condições. Nomes, contraste e estados permanecem legíveis.

### Escopo de integração

O sistema gravado continua `ordem_paranormal`, com edição `legado`. Os IDs compartilhados estão em [`ordemEdition.ts`](../../../src/lib/systems/ordemEdition.ts). O DevKit usa `.legado-kit[data-edition-study="legado"]`, a ficha usa `.ordem-live-skin[data-edition-study="legado"]`, a criação usa `.legado-wizard-root[data-ordem-edition="legado"]` e o Escudo tem `.ordem-live-shield[data-ordem-edition="legado"]`.

Na adoção futura, aplique o marcador visual `data-system="renascimento"` somente nos shells da edição `legado` e no wrapper de cada portal pertencente a eles. Carregue [`tokens.css`](tokens.css) e leia as variáveis `--ren-*` dentro desse escopo. Use uma raiz isolada por edição quando montar variantes lado a lado. Temas e controle de foco ficam na raiz que contém os tokens. A aparência Luxo ou Floresta tem prioridade sobre manila quando os dois marcadores forem usados juntos. Preserve a preferência de papel na volta à aparência padrão.

```css
[data-system="renascimento"] .ren-ritual-card {
  color: var(--ren-text);
  background: var(--ren-panel);
  border: var(--ren-edge);
  border-radius: var(--ren-corner);
  box-shadow: var(--ren-raised-shadow);
  padding: var(--ren-space-3);
  font-family: var(--ren-font-body);
}

[data-system="renascimento"] .ren-ritual-card:focus-visible {
  outline: 2px solid var(--ren-focus);
  outline-offset: 3px;
}
```

O seletor visual e o prefixo delimitam o alcance dos novos tokens. Ao portar uma peça, confira o estilo computado nas outras edições, inclusive com os modais abertos.

## Mapa de componentes

**Ficha** · À largura de contêiner de 1024 px no DevKit, três colunas. À esquerda ficam identidade, PV, SAN, PE e a faixa de cinco atributos. No centro, a aba ativa, com PA no combate. À direita, busca, favoritos e perícias. Em telas estreitas, navegue entre painéis com a identidade compacta e mantenha a ação acessível. [OrdemLab](../../../src/components/devkit/OrdemLab.tsx) · [legado-ficha.css](../../../src/components/devkit/legado-ficha.css) · [OrdemDossier](../../../src/components/character/OrdemDossier.tsx).

| Componente | Comportamento e referência de implementação |
|---|---|
| Atributos e PA | Use a faixa compacta para leitura e a roda no detalhe ou na criação. A roda é uma composição proposta. O rastreador separa PA disponíveis, ação e reação. Diferencie **Novo turno** de **Nova rodada**. A reação renova pela rodada, com os custos definidos nas pp. 169–170. [LegadoPlaytest](../../../src/components/devkit/LegadoPlaytest.tsx) |
| PV, SAN e PE | Um medidor por reserva. Mostre PV temporários separadamente. SAN recebe retrato e estado textual. Na variante da p. 196, *Perturbado* ocorre abaixo da metade. *Enlouquecendo por Poder* pede escolha de atributo e confirmação do Medo. Mantenha visíveis a fobia, o efeito ativo e a condição de saída. [LegadoVitalMark](../../../src/components/devkit/LegadoVitalMark.tsx) · [LegadoPlaytest](../../../src/components/devkit/LegadoPlaytest.tsx) |
| Perícias e Ofícios | Retrato e fala na abertura. Treino, bônus fixo e ajuste temporário ficam identificados. Some o Ofício pertinente com aval do Mestre ao teste de perícia, conforme p. 196. Use um controle de seleção associado à ação. [OrdemSkills](../../../src/components/devkit/OrdemSkills.tsx) · [LegadoSkillFields](../../../src/components/devkit/LegadoSkillFields.tsx) |
| Teste, ataque e dano | Prepare DT, modificadores e cartas. Cada d20 adicional pode virar +3, preservando um dado. Ao revelar, mantenha a posição da troca, destaque o dado escolhido, mostre total, parcela e diferença para a DT. Críticos por margem ≥ +10 ou ≤ −10. Um 20 natural segue a comparação com a DT. Separe a rolagem de ataque da de dano. [LegadoRoll](../../../src/components/devkit/LegadoRoll.tsx) · [LegadoAstrolabe](../../../src/components/devkit/LegadoAstrolabe.tsx) · [OrdemCombat](../../../src/components/devkit/OrdemCombat.tsx) |
| Origem, Trilha e Multi-Trilha | Origem em ciano, Trilha em ouro, com tipo e nome escritos. Mostre ganho por nível e a Trilha com os dez marcos de 10% a 90%, mais 99%. Na Multi-Trilha, a consulta mantém os marcos originais e a ficha mostra a ordem de aquisição permitida pela mesa. Poderes abrem por seção própria. [LegadoPath](../../../src/components/devkit/LegadoPath.tsx) · [legadoCatalog](../../../src/components/devkit/legadoCatalog.ts) |

**Criação** · Quatro passos da implementação atual. Identidade e Origem → Trilha Renascida e NEX → Atributos e Perícias → Habilidades e Arsenal. Mantenha a prévia dos ganhos próxima à escolha e a credencial para o fechamento. O criador tem o próprio CSS legado e pode adotar os tokens por etapa. [LegadoWizard](../../../src/components/character/wizard/ordem/LegadoWizard.tsx) · [legado-wizard.css](../../../src/components/character/wizard/ordem/legado-wizard.css).

**Compêndio** · Use o acervo lateral com busca, filtros e detalhes sem sair da ficha. Para rituais, use cartas com símbolo, nome e leitura de custo separados. Mantenha poderes de origem e trilha em seção própria. Na mochila, uma linha acionável por item, com quantidade, espaço e estado de equipamento. Mostre na carta de proteção a **Discrição 0–3** como valor rotulado. Preserve o fluxo de Forja e suas distinções de item e arma. Para **Veículos**, proponha uma ficha curta com identificação, piloto, Pilotagem aplicável, defesa e estado. Confirme a regra de cada veículo nas pp. 210–218 antes de automatizar. [OrdemAcervoPanel](../../../src/components/character/OrdemAcervoPanel.tsx) · [OrdemForgeDialog](../../../src/components/character/OrdemForgeDialog.tsx) · [legado-acervo.css](../../../src/components/devkit/legado-acervo.css).

**Escudo do Mestre** · A bancada e o Escudo de campanha são as superfícies para testar cartões de ameaça. A direção abaixo é proposta para o Legado. Confira a criatura e as exceções antes de aplicar ou revelar efeitos.

| Ação | Interface proposta | PDF |
|---|---|---|
| Renascer | Marque o estado inicial e os quatro retornos num trilho. Mostre a prévia do estágio seguinte, com confirmação separada | pp. 203–205 |
| Degolificar | Mostre elemento atual e mudança proposta. Separe a modalidade fixa da ocasional. A ocasional tem o 1d4 do Mestre e segue a tabela do livro | p. 206 |
| Efeito Regional | Mostre elemento, VD e faixa do efeito. Confirme a manifestação e a visibilidade para a mesa | pp. 248–250 e entradas de criaturas pp. 251–265 |

[OrdemShield no DevKit](../../../src/components/devkit/OrdemShield.tsx) · [OrdemLiveShield na campanha](../../../src/components/storyteller/OrdemLiveShield.tsx).

## Como procurar novas referências depois

Comece pela ação da tela. Se for “sacrificar um dado”, procure o estado antes do gesto, a troca e a revelação. Use o atlas para localizar uma comparação existente. Para imagens novas, pesquise em Google Imagens e siga o link até o autor, o acervo ou o estúdio para identificar a procedência. Para interação, pesquise o gesto em Interface In Game, Game UI Database e nos diários dos estúdios.

| Categoria | Busca em português | Busca em inglês |
|---|---|---|
| Gravura e retrato | `retrato água-forte século XVII claro-escuro` | `engraved portrait etching chiaroscuro Wellcome public domain` |
| Ornamento editorial ocultista | `frontispício alquímico filigrana moldura` | `alchemical frontispiece engraving bookplate border open access` |
| Dossiê analógico | `ficha de arquivo datilografada carimbo manila` | `analog dossier inventory cards typewritten index museum` |
| Tipografia | `fotomontagem tipográfica letras recortadas dadaísmo` | `cutout lettering photomontage editorial typography` |
| Cartas e rolagem | `cartas gravadas mesa escura troca de dados` | `Inscryption sacrifice table UI dice reveal engraved cards` |
| Escudo e bestiário | `prancha de bestiário gravura inventário de campo` | `historical bestiary woodcut field notes annotated creature plate` |
| Veículos e floresta | `manual de painel antigo floresta gravura` | `analog vehicle dashboard manual engraved woodland plate` |

1. **Compare no tamanho final.** Veja a miniatura a 44–80 px, o painel a 320/375 px e a mesa larga. Priorize imagens com recorte de luz, contorno distinto, espaço para texto e leitura no carvão e no papel.
2. **Identifique o que aproveitar.** Anote uma contribuição em termos de gesto, tipo, composição ou material. Superfície física, marcas de uso e hierarquia de papel combinam. Brilho de HUD sci-fi, vidro em todo painel e cartões genéricos de SaaS enfraquecem a identidade.
3. **Registre no atlas.** Para cada referência, use `id`, `title`, `label`, `credit`, `file`, `w`, `h`, `source`, `image`, `license` e `parts` em `fontes.json`. Use `sites.json` para links de pesquisa. Guarde imagens de jogos e obras de estudo no vault. Para publicar arte, verifique os direitos da imagem no registro do item original, atribua crédito quando aplicável e liste o derivado em `public/assets/legado/creditos.md`. Confira Wellcome Collection, Wikimedia Commons e The Met Open Access para alternativas.
4. **Teste uma peça no DevKit.** Compare a peça com a interação de referência, seu estado de foco e o mesmo fluxo em outra edição. Registre a decisão na nota do Obsidian e atualize o índice quando incorporar material.

## Checklist de entrega

- [ ] A tela segue o gesto e a materialidade documentados, com títulos sem recorte sobre valores e ações.
- [ ] Testar a peça dentro da coluna a 1024 px e nas larguras 320, 375 e 1366 px. Testar textos longos, seis dados, zero, falha, crítico e modais.
- [ ] Testar Ardósia, Manila, foco, movimento reduzido, teclado, toque, zoom e retorno de foco após fechar. A mensagem comunica o estado por texto.
- [ ] Conferir transição rápida Legado → outra edição → Legado. Validar Ordem 1, Ordem 2 e Vigília no host e no portal.
- [ ] Conferir jogador e Mestre em fluxos com permissões. Testar ficha antiga e atual, preservando os dados e opções desligadas.
- [ ] Conferir regra e edição no PDF antes de automatizar. Exemplos, opções visuais e valores de demonstração têm identificação própria.
- [ ] Conferir origem, crédito e licença de novos assets. Verificar a alternativa de leitura sem imagens ou efeitos.
- [ ] Rodar `npm run verify` com os testes afetados, `npm run test:visual` nos fluxos cobertos e build isolado quando a integração tocar código de produção ou carregamento de CSS.
