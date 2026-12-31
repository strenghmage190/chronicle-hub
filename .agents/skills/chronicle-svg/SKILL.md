---
name: chronicle-svg
description: Use ao desenhar ou animar SVG no Chronicle Hub, incluindo ícones, botões, dados, indicadores, máscaras, ornamentos, diagramas e traçados interativos em React, CSS ou HTML.
---

# SVG do Chronicle Hub

Comece pelo [sistema ativo](../../../DESIGN.md#identidade-em-jogo), pela [composição](../chronicle-craft/SKILL.md) e pelos [contratos de interface](../chronicle-ui/SKILL.md). Para Etmos e V5 aplique [arte](../rpg-art-direction/SKILL.md) e [movimento](../rpg-motion-juice/SKILL.md). Use `svg-animations` da Supermemory apenas para consultar sintaxe. A referência é opcional, instalada localmente com `npx skills add supermemoryai/skills --skill svg-animations -a codex`. O projeto registra a versão em `skills-lock.json`.

## Escolha o desenho pelo gesto

Confira o [acervo](../../../docs/veu/acervo.md) antes de redesenhar um símbolo. Abra a [galeria offline](../../../docs/veu/botoes.html) e procure o seletor da linha desejada. Teste a entrada, a saída rápida e “Mostrar efeitos”.

| Sistema | Seletor | Construção |
|---|---|---|
| Assimilação | `.forest` | Trace uma nervura Bézier e abra as folhas na junção com o caule. |
| Beyonders | `.sky` | Mantenha os astros fixos e gire a agulha do astrolábio em torno do centro. |
| Ordem Paranormal | `.tape-case` | Desloque a cabeça de leitura sobre a forma de onda sem iniciar áudio. |
| Vampiro V5 | `.night` | Recorte o menisco pela gota. Desenhe o d10 com facetas, sem sombra de gibi. |
| Vampiro V20 | `.codex` | Faça a voluta dourada chegar ao ankh sobre mármore esmeralda. |
| Etmos | `#etmos` | Aplique a tinta em passos e assente o carimbo sobre a margem livre. |
| Sistema Livre | `.free` | Use a graduação do recurso e as cores do tema escolhido. |

## Construção e integração

- Desenhe primeiro em tamanho real. Em ícones de 24 px, use `viewBox="0 0 24 24"`, reserve margem para metade do traço e alinhe as junções. Para curvas suaves, mantenha as alças adjacentes na mesma tangente. Confira o resultado a 16, 24 e 44 px.
- Separe contorno, preenchimento e reflexo em grupos. Use `currentColor` e tokens locais. Em React, gere IDs de gradientes, máscaras e recortes com `useId()` por instância e referencie com `url(#...)`. Teste duas fichas lado a lado. Não duplique IDs ao espelhar ornamentos.
- Reaproveite o componente real do recurso. Passe o valor autorizado como prop, preserve zero e mostre o número sem depender de cor ou movimento. Para um máximo positivo, limite a fração ao intervalo de 0 a 1. Trate o máximo zero antes de dividir.
- Mantenha a ação em um botão nativo com nome específico, como “Rolar Atletismo”. Marque o SVG decorativo com `aria-hidden="true"` e `pointer-events: none`. Em gráfico informativo, ofereça título associado e equivalente textual dos dados.

## Receita de traço reversível

No caminho JSX, use `<path className="fio" pathLength="1" d="M2 20 Q12 20 12 12 T22 4" />`. Aplique o estilo no módulo do controle.

```css
.fio {
  fill: none;
  stroke: currentColor;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  transition: stroke-dashoffset 220ms ease-out;
}
button:enabled:is(:focus-visible, :active) .fio { stroke-dashoffset: 0; }
@media (hover: hover) and (pointer: fine) {
  button:enabled:hover .fio { stroke-dashoffset: 0; }
}
[data-fx="off"] .fio { display: none; }
@media (prefers-reduced-motion: reduce) {
  .fio { transition: none; }
}
```

- Para um líquido, translade a superfície dentro de um `clipPath` fixo. Para mudar de forma durante cliques rápidos, sobreponha dois desenhos e inverta a opacidade. Preserve o contorno que identifica o comando.
- Restrinja o gesto a `transform`, `opacity`, `clip-path` e `stroke-dashoffset`. Use `transform-box: fill-box` para girar em torno da própria peça e `view-box` para um ponteiro com eixo no mostrador. Remova atrasos na saída.
- Verifique foco, toque, desabilitado, movimento reduzido, Rua Viva ou Muro Vivo desligado, 375 px e reentrada antes do fim. Em listas densas, anime só o alvo. Confira a [receita do Atlas](../../../docs/veu/README.md) e execute o [QA comum](../../../AGENTS.md#qa-comum).
