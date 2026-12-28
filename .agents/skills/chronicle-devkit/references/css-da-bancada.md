# CSS da bancada, da primeira peça ao escudo

Use para planejar ou revisar a linguagem CSS de um RPG no DevKit. Para um defeito isolado, vá direto ao diagnóstico e siga [chronicle-ui](../../chronicle-ui/SKILL.md). Para uma superfície nova, comece pelo [processo criativo](processo-criativo.md), pelo [contrato visual](../../../../DESIGN.md) e pelo [acervo](../../../../docs/veu/acervo.md).

Os exemplos abaixo usam `.estudo` como raiz ilustrativa. Adote o escopo já existente no sistema. As medidas são hipóteses para testar na coluna, exceto quando o contrato do projeto definir um mínimo.

## 1. Descobrir quem controla a aparência

Antes de criar seletores, inspecione uma peça real na ficha e outra no escudo. No painel de estilos computados, percorra fundo, imagem, cor, fonte, borda, raio, sombra, tamanho mínimo e foco até a declaração vencedora. Confira a ordem de importação e os ancestrais que fornecem variáveis. Consulte [temas](../../../../src/styles/tokens-themes.css) e [controles e modais](../../../../src/styles/controls-modals.css).

**Saída** — liste o que vem do projeto, o que pertence ao RPG e o que é exclusivo da peça. Um gradiente herdado pode ser a origem de um botão dourado mesmo quando seu componente não define dourado.

## 2. Dividir os estilos por responsabilidade

| Onde mexer | O que pertence ali | Referência de Ordem |
|---|---|---|
| Raiz do estudo | Tintas, suporte, pares de contraste, identidade da edição e controles básicos | [ordem-lab.css](../../../../src/components/devkit/ordem-lab.css) |
| Composição da ficha | Páginas, posição do monitor e navegação | [ordem-preview.css](../../../../src/components/devkit/ordem-preview.css) |
| Peça reutilizada | Rótulo, valor, preenchimento e estado da própria peça | [ordem-meters.css](../../../../src/components/devkit/ordem-meters.css) |
| Composição do escudo | Equipe, área ativa, ferramentas e estado coletivo | [ordem-shield.css](../../../../src/components/devkit/ordem-shield.css) |
| Interação especializada | Seleção, revelação do resultado, leitura da ameaça e edição | [rolagem](../../../../src/components/devkit/ordem-roll.css), [iniciativa](../../../../src/components/devkit/ordem-initiative.css), [Vigília](../../../../src/components/devkit/ordem-vigilia.css) |

Comece na folha existente mais próxima. Separe quando houver responsabilidade própria. Evite criar um arquivo por botão, duplicar regras de um medidor na minificha ou alterar o tema global para resolver uma exceção local. Restrinja seletores de elemento e estado à raiz da peça. Teste uma tela vizinha depois da troca de tema.

## 3. Definir os tokens e a matriz de temas

Nomeie variáveis pela função. Separe base, texto, linha, ação, texto sobre ação, alerta, título, rótulo e números. Use os tokens de cor, geometria e fontes do projeto como ponto de partida. Defina os pares juntos para cada superfície.

```css
.estudo {
  --folha: var(--bg-surface);
  --tinta: var(--text-primary);
  --marca: var(--accent);
  --sobre-marca: var(--accent-foreground);
  --filete: color-mix(in srgb, var(--tinta) 32%, transparent);
}
.estudo .registro {
  color: var(--tinta);
  background: var(--folha);
  border: 1px solid var(--filete);
  border-radius: var(--radius-card);
}
```

Confira como [OrdemLab](../../../../src/components/devkit/OrdemLab.tsx) distribui atributos e variáveis. Mantenha independentes edição, superfície, estado de jogo e modo foco. Teste a combinação mais difícil, como Legado em ardósia com desgaste máximo. Não vincule visibilidade de um segredo nem regras de cálculo a um seletor de tema.

## 4. Montar a hierarquia sem textura

Comece com uma linha de nome, valor e ação. Use a fonte expressiva no destaque, a fonte de leitura em textos corridos e algarismos tabulares nos valores que mudam. Teste o salto de 9 para 10 e de 99 para 100. Deixe o nome quebrar antes de comprimir o alvo de toque.

```css
.estudo .linha {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 0.5rem;
}
.estudo .nome { min-inline-size: 0; overflow-wrap: anywhere; }
.estudo .valor { font-variant-numeric: tabular-nums; white-space: nowrap; }
.estudo .comando { min-inline-size: 44px; min-block-size: 44px; }
```

Compacte removendo moldura duplicada, cabeçalho repetido e campo de edição ocioso. Se faltar largura, mova o valor ou a legenda para outra linha. Compare uma linha, três participantes e uma lista cheia. Oculte um detalhe apenas se houver outro caminho claro para consultá-lo.

## 5. Aplicar uma superfície contínua

A superfície pertence ao conjunto. Use uma camada para a matéria, outra para marcas de estado e mantenha o conteúdo legível acima delas. A textura deve continuar debaixo do nome e ao redor da barra. Evite reiniciar a mesma imagem em cada célula. Mantenha um fundo sólido quando a arte falhar.

```css
.estudo .registro { position: relative; isolation: isolate; }
.estudo .registro::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
  background: var(--textura, none) center / cover no-repeat;
  opacity: clamp(0, calc(.08 + var(--desgaste, 0) * .16), .24);
  mask-image: linear-gradient(90deg, black, transparent 40% 60%, black);
}
.estudo[data-fx="off"] .registro::before { display: none; }
```

Forneça a imagem pelo catálogo autorizado e o desgaste normalizado de 0 a 1 pela camada de estado. A opacidade do exemplo é para avaliação visual. Confira contraste onde a imagem é mais clara e mais escura. Evite opacidade no ancestral do texto. Se precisar recortar uma gravura, recorte a camada decorativa, preservando o contorno de foco e os menus.

## 6. Diferenciar barras, SVGs e estados

- **Recursos contínuos** — reutilize [ResourceFill](../../../../src/components/ui/ResourceFill.tsx). Aplique grão ou máscara no preenchimento. Mostre saldo e máximo por escrito e mantenha a atualização imediata. Confira dano, recuperação e zero.
- **Trilhas discretas** — use o marcador próprio do sistema. Preserve posições e diferencie preenchido, disponível e bloqueado com forma ou rótulo. Um corte decorativo não deve parecer uma unidade de regra.
- **SVG** — componha em um `viewBox` coerente, com `currentColor` nas partes que herdam tinta. Inspecione a silhueta no botão pequeno e na gravura ampliada. Veja [selos do escudo](../../../../src/components/devkit/OrdemShieldSeal.tsx). Nomeie a ação no controle e marque ornamentos como decorativos.
- **Deterioração** — use sinais distintos para pressão individual e coletiva. Não faça a ficha inteira piscar a cada mudança. Compare o limiar, o extremo, a recuperação e o mesmo estado sem efeitos.

## 7. Desenhar controles e interação

Escolha uma ação dominante por bloco. Repetições como somar, subtrair e percorrer a lista usam tinta discreta em repouso. Para cada controle confira repouso, hover, foco de teclado, pressão, seleção persistente, ocupado, indisponível e erro quando existirem.

```css
.estudo .comando:focus-visible {
  outline: 2px solid var(--marca);
  outline-offset: 2px;
}
.estudo .comando[aria-pressed="true"] {
  color: var(--sobre-marca);
  background: var(--marca);
  text-decoration: underline;
}
@media (hover: hover) {
  .estudo .comando:enabled:hover { text-decoration: underline; }
}
```

Escolha o atributo semântico correspondente ao comportamento. Use `aria-pressed` para alternância e `aria-expanded` para revelar conteúdo. Não esconda ações essenciais em hover. Confirme que o foco continua visível sobre o material real e que o controle indisponível também bloqueia a ação.

## 8. Adaptar pela largura da peça

Use uma consulta de contêiner quando a mesma peça aparece na ficha, minificha e escudo. Dê nome ao contêiner quando houver vários níveis. Defina a largura de mudança no ponto em que o conteúdo começa a falhar.

```css
.estudo .painel { container: painel / inline-size; min-inline-size: 0; }
.estudo .corpo {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(8px, 2cqi, 16px);
}
@container painel (min-width: 48rem) {
  .estudo .corpo {
    grid-template-columns: minmax(15rem, 1fr) minmax(0, 2fr);
  }
}
```

Aqui `.corpo` é descendente de `.painel`. Teste um pixel de cada lado da mudança. Na ficha, compare monitor lateral e resumo acima da tarefa. No escudo, preserve a cena ao recolher equipe e apoio. Não use a ordem visual para contrariar a sequência de teclado. Investigue o filho que transborda antes de ocultar a rolagem.

## 9. Manter o tema em expansões, portais e movimento

A consulta frequente começa junto ao objeto. Compare [a ameaça em linha](../../../../src/components/devkit/OrdemVigilia.tsx) e [o editor de ameaça](../../../../src/components/devkit/OrdemThreat.tsx). Mantenha aparência de família e densidade própria para leitura e edição.

Para janelas, confira o ancestral real do portal. Reaplique escopo, atributos e variáveis da superfície ativa quando a herança for interrompida. Siga as [camadas do projeto](../../../../DESIGN.md#4-camadas-e-mobile). Verifique área rolável, cabeçalho, botão de fechar, rodapé e teclado virtual. Teste também opções de select, preenchimento automático e retorno de foco.

Deixe a apresentação estática completa como base. Ative animações decorativas só com efeitos ligados e `prefers-reduced-motion: no-preference`. Use um gesto por evento, com repouso e interrupção ao fechar. Confira [movimento e estados](../../chronicle-ui/references/movimento.md). Um controlador de animação não deve aplicar dano nem consumir recursos.

## 10. Diagnosticar e verificar

| Sintoma | Primeiro teste | Correção provável |
|---|---|---|
| Interior e exterior da barra parecem de livros diferentes | Desligar o fundo da trilha e comparar com o painel | Mover o papel para o ancestral e limitar a textura especial ao saldo |
| A janela mudou de tema | Comparar variáveis computadas no acionador e no portal | Corrigir a raiz que fornece o tema |
| Valor ou botão sai da coluna | Comparar largura disponível, conteúdo mínimo e espaços sem quebra | Dar espaço flexível ao nome, preservar o valor e quebrar a linha no limite real |
| Seleção só aparece com o mouse | Sair com o ponteiro e navegar pelo teclado | Estilizar o estado persistente e o foco separadamente |
| Efeito cobre número ou impede toque | Desligar pseudo-elementos e inspecionar empilhamento | Isolar a decoração e remover a captura de ponteiro |
| Correção de um RPG muda outro | Alternar A → B → A e identificar a regra vencedora | Restringir o seletor ou a variável ao componente responsável |

Em uma implementação, confira 1280 e 375 px, a coluna dividida e as larguras que provocaram o defeito. Use os estados do DevKit e o [checklist visual](../../../../DESIGN.md#checklist-visual-de-entrega). Registre tema, largura da coluna, estado e evidência antes e depois. Execute o QA do projeto. A análise sintática de CSS não comprova contraste, legibilidade, responsividade ou comportamento do foco.
