# Memória e Navegação do Projeto

## Roteador de skills

Antes da primeira resposta, use sempre `superpowers:using-superpowers` do plugin `superpowers@openai-curated` e `ponytail:ponytail` do plugin `ponytail@ponytail` no modo `full`. Mantenha os dois ativos durante a conversa. Para essas famílias, use exclusivamente as skills `superpowers:*` e `ponytail:*` dos plugins, mesmo quando houver cópias antigas.

Escolha até dois complementos por etapa, além das regras obrigatórias do projeto. Para ajustes simples, dispense plano formal e delegação.

| Pedido | Comece por | Valide com |
|---|---|---|
| Revisão de interface | `$impeccable critique` para UX ou `$impeccable audit` para acessibilidade, desempenho e responsividade | `playwright-cli` nas larguras afetadas |
| Correção visual | `$impeccable polish` para acabamento ou `break-ui` para conteúdo extremo | `playwright-cli` nas larguras afetadas |
| Tela ou componente novo | `frontend-design` para composição e `emil-design-eng` para interação | `vercel-react-best-practices` para desempenho |
| Regras de jogo | `chronicle-rules` e exemplos da edição | `superpowers:test-driven-development` |
| Dados e permissões | `chronicle-data` e `chronicle-security` | Skill Firebase pertinente e testes no emulador |
| Revisão de alterações | `find-bugs` para regressões e `ponytail:ponytail-review` para o diff | `superpowers:verification-before-completion` e QA comum |

### Projeto (Chronicle Hub)
- Novo RPG ou revisão da integração inteira → [chronicle-new-system](.agents/skills/chronicle-new-system/SKILL.md) coordena as fases abaixo.
- Bancada visual jogável e planejamento do CSS de um RPG no DevKit, dos componentes à ficha do jogador, minificha e Escudo do Mestre → [chronicle-devkit](.agents/skills/chronicle-devkit/SKILL.md).
- UI, arte, TSX ou CSS → leia [DESIGN.md](DESIGN.md), [chronicle-craft](.agents/skills/chronicle-craft/SKILL.md) para composição e [chronicle-ui](.agents/skills/chronicle-ui/SKILL.md) para implementação antes de editar.
  - Para a direção de arte de Etmos e Vampiro V5, leia também [rpg-art-direction](.agents/skills/rpg-art-direction/SKILL.md).
- SVG autoral, ícones, ornamentos, traçados e indicadores animados → [chronicle-svg](.agents/skills/chronicle-svg/SKILL.md).
- Ao adicionar vídeos, loops, cutscenes pré-renderizadas, gravuras, texturas, sons, animações Rive ou modelos GLB, siga [rpg-media-pipeline](.agents/skills/rpg-media-pipeline/SKILL.md).
- Animações táteis de Etmos e V5 (12fps, wipes, cut-ins, modais CRT) → [rpg-motion-juice](.agents/skills/rpg-motion-juice/SKILL.md).
- Renascimento Legado → antes de alterar o DevKit, a ficha ou as regras, leia [Regras de Renascimento Legado](docs/renascimento-legado.md) e confira no PDF a página da mecânica afetada. Para UI, consulte também [A Realidade Fragmentada](docs/design/renascimento/README.md), o Design System exclusivo da edição, com tokens e índice de referências.
- Mecânicas, fichas e cálculos → [chronicle-rules](.agents/skills/chronicle-rules/SKILL.md).
- Firebase e APIs → [chronicle-security](.agents/skills/chronicle-security/SKILL.md) para acesso e privacidade + [chronicle-data](.agents/skills/chronicle-data/SKILL.md) para sincronização e custo.
- Bundle, carregamento e modularização → [chronicle-data](.agents/skills/chronicle-data/SKILL.md).

### Apoio às skills do projeto
- Ao usar [Impeccable](.agents/skills/impeccable/SKILL.md), execute `.agents/skills/impeccable/scripts/impeccable context` uma vez por sessão na raiz. Se vier só o índice, consulte no [DESIGN.md](DESIGN.md) as seções 2 (tipografia), 3 (paletas) e 5 (componentes).
- Sem `PRODUCT.md`, ajustes pontuais podem seguir o código existente. Para planejar, criar ou redesenhar uma tela com Impeccable, faça `$impeccable init` com o usuário primeiro.
- Para mudanças visuais nos componentes cobertos pela [Operação Névoa](tests/visual/README.md), rode `npm run test:visual` além do QA comum. Confira as diferenças antes de atualizar referências.
- Consulte `ui-ux-pro-max` sob demanda para padrões do design system e `modern-web-guidance` para dúvidas de implementação web.
- Em interfaces temáticas, aplique Ponytail à complexidade do código. Preserve a identidade, a densidade visual e o movimento previstos no DESIGN.md e nas regras do RPG.
- Para diagnóstico escolha `chrome-devtools` via MCP ou `chrome-devtools-cli` no terminal. Respeite o isolamento de sessões e use dados locais. Se faltar uma ferramenta, informe a limitação e faça as verificações disponíveis.

### Movimento & UI (Emil Kowalski)
- Para refinar interações na web, escolha só a skill pertinente em `.agents/skills/<nome>/SKILL.md`. Preserve a identidade do RPG, o modo foco e o movimento reduzido definidos em DESIGN.md.
  - Use `emil-design-eng` para acabamento e novas transições, `choreograph` para sequências e `gestures` para arraste ou deslize.
  - Para movimento existente, escolha o modo de `improve-animations` conforme o pedido.
    - `review` revisa uma interação, `audit` avalia o conjunto e `find` identifica onde animar.
    - `performance` investiga quedas de quadros, `interrupt` trata interrupções por cliques ou gestos e `remove` elimina movimento desnecessário.

### Fluxo de engenharia (Superpowers)
- Ideia nova ou design → `superpowers:brainstorming` → `superpowers:writing-plans`.
- Execução → `superpowers:executing-plans` (linear) ou `superpowers:subagent-driven-development` / `superpowers:dispatching-parallel-agents` (paralela); isolamento com `superpowers:using-git-worktrees`.
- Código, bug e validação → `superpowers:test-driven-development`, `superpowers:systematic-debugging`, `superpowers:verification-before-completion`.
- Revisão e encerramento → `superpowers:requesting-code-review`, `superpowers:receiving-code-review`, `superpowers:finishing-a-development-branch`.
- Meta → `superpowers:using-superpowers`, `superpowers:diagnosing-superpowers`, `superpowers:writing-skills`.

### Código enxuto e revisão (Ponytail)
- Implementação mínima (YAGNI, zero bloat) → `ponytail:ponytail` (modo `full`).
- Revisão de diff/commit/PR → `ponytail:ponytail-review`.
- Auditoria do repositório inteiro → `ponytail:ponytail-audit`.
- Dívida técnica de atalhos (`shortcut:`) → `ponytail:ponytail-debt`.
- Referência rápida / impacto → `ponytail:ponytail-help`, `ponytail:ponytail-gain`.
- Fluxo ticket → PR (somente quando pedido explicitamente) → `ponytail:ponytail-task-to-pr`.

### Regras gerais
- Combine apenas as áreas afetadas. Edite a fonte em `.agents/skills/`. As entradas em `.codex/skills/` apontam para ela.
- Antes de concluir qualquer tarefa, aplique o [QA comum](#qa-comum).

## 1. Economia de Tokens (Graphify)
- ANTES de usar `grep`, `glob` ou ler vários arquivos para entender o projeto, consulte `graphify-out/GRAPH_REPORT.md` e use o grafo do Graphify (`graphify-out/graph.json`) para identificar exatamente quais arquivos/funções são relevantes.
- Só abra os arquivos de código necessários após localizar os nós no grafo.

## 2. Segundo Cérebro (Obsidian)
- O Vault do projeto fica em: `/home/guaxinim/Meu-Cerebro/01-Projetos/vampiras/`
- **Início de tarefa complexa:** Leia `CONTEXTO.md` (índice curto) e, se precisar de histórico recente, as últimas entradas de `SESSOES.md`. Abra subnotas de `Arquitetura/` ou `Modulos/` somente se a tarefa envolver aquele assunto.
- **Fim de tarefa importante:** Quando tomarmos uma decisão de arquitetura, resolvermos um bug difícil ou mudarmos regras de negócio, sugira ou adicione um resumo objetivo (3 a 5 linhas com data) em `SESSOES.md` e atualize `CONTEXTO.md` se necessário.
- **Regra de ouro:** NUNCA edite nem crie arquivos dentro de `02-Notas-Pessoais/`.

## 3. Memória sob demanda (Obsidian)
- Por padrão, leia apenas `CONTEXTO.md` — ele é o índice curto com `[[wikilinks]]` para as demais notas.
- Abra `Arquitetura/Stack-e-Rotas.md` para stack, rotas, temas e ADR-001; `Arquitetura/Firebase-e-Dados.md` para Auth, Firestore, regras e uploads.
- Abra `Modulos/Fichas-RPG.md`, `Modulos/Mapa-Territorios.md`, `Modulos/Wiki-e-Relacoes.md` ou `Modulos/Sessao-e-Dados.md` somente quando a tarefa envolver aquele módulo. Use `Ideias-e-Roadmap.md` para bugs conhecidos e ideias futuras.
- NÃO carregue todas as notas de uma vez: isso gasta tokens à toa.
- Continue consultando `graphify-out/GRAPH_REPORT.md` e o grafo antes de `grep`/`glob`, e nunca edite nada em `02-Notas-Pessoais/`.

## Economia de Tokens (Antigravity)
- Consulte `graphify-out/GRAPH_REPORT.md` e `CONTEXTO.md` ANTES de usar grep/find.
- Leia apenas os arquivos e trechos (linhas) estritamente necessários; nunca varra o projeto inteiro.
- NÃO abra o Browser Subagent nem gere artefatos/walkthroughs longos a menos que eu peça explicitamente.
- Ao rodar testes, rode apenas o arquivo afetado (ex: `npx vitest run <arquivo>`), nunca a suíte inteira sem eu pedir.
- Responda de forma telegráfica (sem introduções, sem repetir código intacto, apenas resumo curto do que mudou).

## Git e Controle de Versão
- **Sempre crie uma branch:** Antes de iniciar qualquer mudança no código, crie e mude para uma nova branch a partir da `main` (ex: `git checkout -b feat/nome-da-mudanca` ou `fix/nome-do-bug`). Nunca trabalhe diretamente na `main`.
- **Commit a cada atualização:** Toda atualização ou etapa concluída deve ser commitada com mensagem clara e descritiva (`git add ... && git commit -m "..."`).

## QA comum

Avalie os quatro cenários no fluxo afetado. Registre o que foi exercitado, o que não se aplica e o que ficou sem validação. Use dados locais de teste. Grave vídeo quando solicitado.

1. **Troca rápida.** Alterne A → B → A com respostas fora de ordem. Verifique conteúdo, tema, rascunhos, inscrições e ausência de dados da campanha anterior. Para UI, aplique o [checklist visual](DESIGN.md#checklist-visual-de-entrega).
2. **Jogador e Mestre.** Em contas distintas, confirme a ação autorizada e a recusa esperada. Confira a saída visível e os dados recebidos. Inclua Co-Mestre quando a delegação mudar.
3. **Compatibilidade.** Compare uma ficha ou campanha antiga sem os novos campos com uma atual. Abra, edite um campo e reabra. Preserve zeros, opções desligadas e dados de outros sistemas.
4. **Verificação automatizada.** Só conclua após `npm run verify` passar. Ele verifica os CSS com PostCSS, executa o Design Guard e os testes de integridade das skills, gera tipos de rotas e roda o typecheck em cópia temporária. Inclui testes homônimos dos módulos alterados desde HEAD, exceto emuladores. Passe arquivos afetados adicionais ou já commitados explicitamente, por exemplo `npm run verify -- src/lib/firebase/liveStore.test.ts`. Para testes do Firestore, antes confira o emulador local conforme a skill de segurança. Teste pulado não comprova comportamento.
5. **Evidências complementares.** Para mudanças de bundle, rotas ou configuração do Next.js, valide também `npm run build` em ambiente isolado. Para instruções, valide o frontmatter e exercite o roteamento. Se houver falha ou bloqueio, informe a etapa e o que ficou pendente.

## Arquitetura multissistema

- Parta de `src/lib/systems/catalog.ts` para IDs, nomes em pt-BR e temas. Preserve as fichas salvas e os fluxos de V20 e Sistema Livre ao alterar o núcleo compartilhado.
- Compartilhe autenticação, permissões, sincronização, histórico e shells. Mantenha validação de ficha, resolução de dados, recursos e ferramentas do Mestre junto ao módulo do RPG. Confira as regras da edição nos materiais adotados pelo projeto antes de automatizar custos ou progressão.
- Ao ampliar um sistema ou planejar uma extensão, consulte [Sistemas e extensões](docs/sistemas-e-extensoes.md). Use a infraestrutura Firebase existente e carregue recursos opcionais pesados sob demanda.
- Delimite o público na leitura dos dados. Rolagens secretas, nós ocultos e mensagens individuais exigem autorização também em projeções, exportações e integrações externas.

## Skills de UI, Animação e Mídia (Etmos & Vampiro V5)
Sempre que criar, redesenhar ou polir telas, fichas, modais, roladores de dados, escudos do mestre ou mídia visual para **Etmos** e **Vampiro: A Máscara V5**, leia e siga estas 3 skills do repositório:
- `.agents/skills/rpg-art-direction/SKILL.md` (direção de arte V2, Regra 40/40/20, arte humana/zero IA, tipografia e checklist anti-slop)
- `.agents/skills/rpg-motion-juice/SKILL.md` (animações táteis, 12fps, modais CRT, wipes, paralaxe, `[Rua Viva]` / `[Muro Vivo]` e `prefers-reduced-motion`)
- `.agents/skills/rpg-media-pipeline/SKILL.md` (WebM/MP4 via FFmpeg, WebP, Rive `.riv`, GLB 3D, SFX leves e fallbacks sem 404)
