# Do Atlas à aplicação

## Do laboratório à produção

Antes do CSS, confira a [identidade do sistema](../../../../DESIGN.md#identidade-em-jogo), o [acervo local](../../../../src/app/devkit/assets.ts) e os tokens `--bg-base`, `--bg-surface`, `--accent` e `--border`. Localize o consumidor real pelo grafo e confira as props. Os estudos em `docs/veu/` demonstram gestos. Não importe seus estilos ou dados na aplicação.

| Estudo | Ponto de integração a verificar na raiz do projeto |
|---|---|
| `botoes.html` | Variantes de `src/styles/controls-modals.css` |
| `cenas.css` e `ornamentos.js` | `src/components/ui/Modal.tsx` e `src/styles/controls-modals.css`. Coloque o ornamento no conteúdo da instância. |
| `objetos.css` | `src/components/character/shared/PowerAccordionRow.tsx` e `.input-dark` em `src/styles/tokens-themes.css` |
| `componentes.html`, `reservas.css` e `recursos.js` | Em `src/components/character/shared/`, use `AssimilationTrackers.tsx`, `OrdemBar.tsx` ou `V20HealthTrack.tsx` conforme a ficha. |
| Fome, Humanidade e Máculas de V5 | Em `src/components/ui/`, confira `HungerTracker.tsx` e `HumanityTracker.tsx`. |
| `alma.js` e recursos de Beyonders | Em `packages/beyonders-sheet/styles/css/novo/app/components/`, confira `HumanityBar.tsx` e `StatusBar.tsx`. Valide a edição antes de ligar limites e pontos. |

Aplique [Do papel à mesa](../../../../docs/veu/componentes.md#do-papel-à-mesa) ao adaptar Assimilação à mesa escura, Ordem a Ardósia e Manila e Livre a Obsidian, Dark Fantasy e Cyber-Noir. Confira [telas densas](../../../../docs/veu/componentes.md#telas-de-alta-densidade) e [estados assíncronos](../../../../docs/veu/componentes.md#carregamento-vazio-e-avisos) conforme a vista.
