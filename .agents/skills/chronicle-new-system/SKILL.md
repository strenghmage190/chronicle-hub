---
name: chronicle-new-system
description: Integrar um RPG novo ao Chronicle Hub, do livro à produção, ou planejar as fases de um novo sistema como Etmos. Para ajustes em RPG existente use a skill da área.
---

# Adicionar um sistema ao Chronicle Hub

Para uma integração nova, use `superpowers:brainstorming` para definir a experiência de mesa e `superpowers:writing-plans` para separar regras, dados e interface. Aplique `ponytail:ponytail` em modo `full` ao reaproveitar os módulos existentes.

Leia [Sistemas e extensões](../../../docs/sistemas-e-extensoes.md). Identifique edição, idioma, materiais autorizados, ID pretendido e escopo. Para um estudo visual, entregue a fase 1 e as verificações aplicáveis da fase 5. Para integração, percorra as cinco fases na mesma tarefa. Mantenha uma lista de superfícies verificadas, lacunas e motivos para itens inaplicáveis. Preserve Sistema Livre, V20 e campanhas existentes.

## 1. Livro e identidade

- Siga [craft](../chronicle-craft/SKILL.md). Confira capa, ficha e página de regra. Com PDF disponível, registre três recortes locais em [capturas.py](../../../docs/veu/capturas.py) e confira o resultado em `pdfs/atlas/`. Mantenha páginas e textos protegidos fora da distribuição.
- Em [DESIGN.md](../../../DESIGN.md), separe material observado e direção autoral. Defina paleta, tipografia, gesto, proibições e voz. Registre três ou mais referências por tarefa em [obras.md](../../../docs/veu/obras.md).
- Demonstre em [botões](../../../docs/veu/botoes.html) e [componentes](../../../docs/veu/componentes.html) um gesto, carta, campo, modal, recursos e a decisão central da mesa. Identifique dados simulados. Um protótipo não libera o sistema no catálogo.

## 2. Contrato e regras

- Siga [rules](../chronicle-rules/SKILL.md). Relacione regra, página, entrada, saída e decisões do narrador. Separe suplementos opcionais. Teste valores de fronteira, ficha antiga e opção desligada.
- Confira [tipos](../../../src/lib/systems/types.ts) e [catálogo](../../../src/lib/systems/catalog.ts). Implemente defaults, normalização e fórmulas puras junto ao módulo. Integre a [rolagem](../../../src/lib/dice/engine.ts) com RNG injetável e Vitest determinístico. Procure listas fechadas e caminhos padrão que tratariam o ID como outro RPG. Não ofereça criação de campanha incompleta.

## 3. Banco e privacidade

- Aplique [security](../chronicle-security/SKILL.md) e [data](../chronicle-data/SKILL.md). Em [firestore.rules](../../../firestore.rules), confira isValidSystemChoice, isValidThemeChoice, isValidDiceLog, isValidHomebrewItem, validEnemy e liveState. Altere só contratos aplicáveis. Teste no emulador ID válido, inválido, jogador, Mestre e externo.
- Confira segredos nas projeções e exportações, payload sem undefined, atualização concorrente, cancelamento de assinaturas, índices e cache ao trocar de mesa.

## 4. Superfícies

- Siga [ui](../chronicle-ui/SKILL.md). Ligue tema em [tokens](../../../src/styles/tokens-themes.css) e folha dedicada. Percorra seletor, WizardShell, SheetCockpitLayout, DiceDrawerPanel, SessionDashboard, GroupSheetHub, compêndio e exportação. Confira também histórico e minificha. Carregue recursos pesados na primeira abertura.
- Registre no /devkit exemplos de recursos, ficha e minificha. Compare criação, leitura, edição, gravação e reabertura com a mesma personagem.

## Regressões proibidas

- ❌ Liberar ID apenas no seletor → ✅ validar criação, persistência, log de dados e reabertura antes de disponibilizar a campanha.

## 5. Evidências

Aplique o [QA comum](../../../AGENTS.md#qa-comum). Execute `npm run verify` com os testes afetados. Confira 375 e 1280 px, foco, movimento reduzido, teclado, texto longo e vazio. Para produção, compare o build com a base via [medidor](../../../scripts/measure-route-js.mjs). Informe o que funciona no Atlas, o que está integrado e o que depende de implantação ou de decisão de regra.
