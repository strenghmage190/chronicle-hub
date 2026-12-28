---
name: chronicle-ui
description: Escrever ou revisar TSX e CSS do Chronicle Hub, tokens, acessibilidade, responsividade a 375 px e componentes no /devkit.
---

# Implementação de interface

Para padrões de HTML e CSS, consulte `modern-web-guidance` com termos genéricos, sem dados da campanha. Para revisão de interface use `web-design-guidelines`. Investigue foco e teclado com `a11y-debugging` e deslocamentos durante o carregamento com `fix-layout-shift`.

- **Modo Cirúrgico** · Corrija o alvo, valide a interação afetada e preserve o restante. Não aproveite para refatorar ou trocar o shell.
- **Modo Estúdio** · Siga a [escolha de escopo](../chronicle-craft/SKILL.md#escolha-o-escopo) e teste a composição selecionada com o componente real.

Antes de mudar TSX ou CSS de interface, leia o `DESIGN.md` na raiz do checkout.
Para telas novas, escolha um dos quatro shells e procure a peça no mapa de reuso. Consulte os módulos de `src/styles/` (importados por `src/app/globals.css`) e a folha dedicada do sistema (`v5-hunger-sheet.css`, `v20-codex-sheet.css`, `ordem-sheet.css`, `assim-sheet.css`, `generic-sheet.css`).
No Estúdio, use o [Atlas do Véu](../../../docs/veu/README.md) para decisões de composição e exemplos de CSS. Use o Asset Browser e Copiar spec de `/devkit` para localizar símbolos e contratos disponíveis. A aparência da galeria não limita a solução visual. Importe o componente de produção e mantenha dados de demonstração locais.

Ao levar uma peça do Atlas à produção, consulte o [mapa de integração](references/integracao.md).

## Implementação

- Aplique a seção 3 de [DESIGN.md](../../../DESIGN.md) e a direção de arte de [chronicle-craft](../chronicle-craft/SKILL.md). Inspecione o tema efetivo e a cascata em `src/styles/tokens-themes.css` e `src/styles/controls-modals.css`. O acento de Obsidian e o gradiente fixo de `.lotm-btn-gold` podem produzir dourado mesmo sem um hexadecimal no TSX.
- Para mudar apenas a tinta de `.btn-accent`, verifique `--btn-top`, `--btn-bottom`, `--btn-ink` e `--btn-rim` no elemento. Para um comando plano, use uma variante local de botão sem o gradiente e o brilho herdados. Evite disputar a cascata com `!important` ou alterar o tema global por causa de uma tela.
- Exemplo de índice de capítulos em uma Wiki com capa azul. A aba atual pode usar uma barra azul na margem, título em peso maior e `aria-current="page"` no link da página. Reserve o preenchimento forte para uma decisão como publicar. Confira o contraste do marcador nos fundos reais.
- Preserve `--radius-card`, `--radius-control`, `--radius-badge`, `.chronicle-scroll`, `.chronicle-progress` e `[data-fx="off"]`. Use `text-[var(--accent-foreground)]` sobre `bg-[var(--accent)]`.

Para gestos, modais ou reações a recursos, abra [interações e estados](references/movimento.md). Preserve foco, teclado, movimento reduzido e modo foco.

## Contratos de layout

- **Composição responsiva.** Explore `grid-template-areas` para aproximar ações de seus objetos, `clamp()` para escala tipográfica e `@container` quando a mesma peça vive na ficha e no Inspector. Em uma coluna, mantenha ação e valor juntos e preserve a ordem de leitura e de foco.
- **Geometria dirigida por tema:** use `rounded-[var(--radius-card)]`, `rounded-[var(--radius-control)]` e `rounded-[var(--radius-badge)]` (definidos por `[data-theme]` em `src/styles/tokens-themes.css`). **Proibido `rounded-2xl` genérico** em Ordem, Vampiro, Assimilação e Cyber-Noir.
- **Tipografia estrita:** `.font-display` em títulos/nomes, `font-sans` em controles, `.font-mono-num` em números/frações/dados (usando `var(--font-jetbrains)` — **proibido `var(--font-mono)`**) e `.rpg-prose` em textos narrativos. **Proibido `font-serif` genérico.**
- **Controles RPG reais e contratos globais:** importe as barras e trackers reais da seção 5 (`StatusBar`, `ResourceBar`, `TugOfWar`, `HealthBands`, `ThreeStateTracker`, `HungerTracker`, `HumanityTracker`). Use `.chronicle-scroll` em painéis roláveis e `.chronicle-progress` (`role="progressbar"`) para barras de progresso. **Proibido `<input type="range">` em recursos RPG, `<progress>` nativo, `background-attachment: fixed`, `crypto.randomUUID()` (use `safeUuid` de `@/lib/utils`) e dados fake hardcoded no `value` (use `placeholder`).**
- **Ergonomia de layout:** agrupe ações por finalidade, preserve rótulos inteiros e mantenha um título por bloco e uma única instância de cada ação na barra. Em modais, use `Modal.tsx` com `max-h-[90vh] flex flex-col` e corpo `flex-1 min-h-0 overflow-y-auto` para não cortar em telas `720px`.
- **Mobile (`375px`) e Modo Foco:** `min-w-0` em filhos flex/grid com texto variável, alvos `>= 44×44px`, `pb-24` onde FAB/nav fixa cobrir o rodapé, `loading="lazy"` + dimensões reservadas em galerias com 20+ imagens, transições funcionais curtas (até 300 ms) e ornamentos opcionais mais lentos respeitando `prefers-reduced-motion` e o contrato global `[data-fx="off"]`.

- Em cards e modais, desenhe o traço SVG de 1 a 1,5 px com `stroke-dashoffset` em 450–700 ms uma vez por entrada. Preserve o desenho estático com modo foco ou movimento reduzido. Faça o botão Fechar acompanhar a geometria do tema.
- Antes de conectar um gesto, tracker ou modal novo ao Firestore ou ao `SheetCockpitLayout`, exercite a peça isolada com dados locais no DevKit ou no [laboratório](../../../docs/veu/componentes.html). Teste texto longo, celular, modo foco, limites e edição direta por teclado e toque.

Para assinaturas e carregamento sob demanda, siga [chronicle-data](../chronicle-data/SKILL.md).

## Listas e dados de jogo

- Aplique o [orçamento de GPU para listas de 10 ou mais linhas](../../../docs/veu/componentes.md#orçamento-de-gpu-e-leitura-em-preto-e-branco) antes de adicionar filtros ou animar SVGs.
- Faça o [teste da fotocópia](../../../docs/veu/componentes.md#teste-da-fotocópia). Exija sinal, forma e rótulo para que nenhum estado dependa só de cor ou movimento.
- Use `.font-mono-num` e `white-space: nowrap` nas [fórmulas e custos](../../../docs/veu/componentes.md#tipografia-de-dados-e-fórmulas). Limite cada linha de perícia a dois tamanhos de fonte.
- Para V5, aplique [da criação à ficha](../../../docs/veu/livros.md#v5-da-criação-à-ficha). Consulte [chronicle-rules](../chronicle-rules/SKILL.md) ao mudar cálculos e [chronicle-security](../chronicle-security/SKILL.md) ao mudar permissões ou dados expostos.

## Regressões proibidas

- ❌ Mapa com `bg-[#b83f55]` → ✅ `bg-[var(--accent)] text-[var(--accent-foreground)]`.
- ❌ URL ou nome em campo aberto na leitura → ✅ mostrar texto e renderizar o campo em `isEditMode`.
- ❌ `grid-cols-4` corta “DANO 1d6 + 3” → ✅ reduzir para `grid-cols-2` ou empilhar antes do corte.
- ❌ Modal com `z-[10000]` → ✅ usar `Modal` e `z-[var(--z-modal)]`.
- ❌ Relógio sobre a ação no celular → ✅ reservar espaço e testar o último botão a 375 px.
- ❌ `@media` sem fechamento → ✅ conferir o arquivo com PostCSS no verify.

## Verificação

Para vistas reativas, compare repouso, intensidade alta e retorno ao repouso. Confira duas fichas lado a lado, troca de campanha e modo foco. Verifique se a projeção revela algum estado privado por cor, animação, áudio ou atributos do DOM.

Confira repouso, hover, foco por teclado, pressionado, selecionado e desabilitado quando aplicáveis. Mantenha ações descobríveis no toque. Verifique contraste de texto comum de pelo menos 4,5:1 e indicadores essenciais de 3:1 contra áreas adjacentes, inclusive nas extremidades de gradientes.

Confira a lista negra do DESIGN.md na tela real. No DevKit, exercite também Desabilitado e Alerta Crítico. Em modais, alcance a última ação a 1280×720 e 1366×768. Se mudar o contrato compartilhado, atualize o exemplo vivo e o DESIGN.md.

Conclua com o [QA comum](../../../AGENTS.md#qa-comum) e `npm run verify`.
