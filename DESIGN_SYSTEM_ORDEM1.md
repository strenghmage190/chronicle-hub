# Ordem Paranormal 1 · Os cinco elementos competindo

A ficha jogável define escala, cor e composição. Abra o [DevKit](src/components/devkit/OrdemLab.tsx) em `/devkit#ordem-1` e compare com o [dossiê da campanha](src/components/character/OrdemDossier.tsx). Ambos usam [OrdemCover e OrdemDesk](src/components/devkit/OrdemDesk.tsx) e [ordem-agente.css](src/components/devkit/ordem-agente.css). Ao mudar uma peça, confira os dois contextos.

## Onde editar

- [ordem1.css](public/travessia/ordem1.css) contém as cores, sigilos e tintas. [tokens-themes.css](src/styles/tokens-themes.css) importa o arquivo para o Hub. [atos.css](public/travessia/atos.css) importa a mesma fonte no iframe. O canvas lê as variáveis computadas em [atos.js](public/travessia/atos.js).
- Use o identificador real do shell, `[data-campaign-shell][data-system="ordem"][data-ordem-edition="arquivo"]`. O card e o Escudo consultam a edição própria. A ficha e a bancada usam `.dk.op1`. A Travessia usa `html[data-travessia="ordem1"]`. Mantenha as variáveis fora de `:root` global e de seletores genéricos de Ordem. Vigília, Ordem 2 e Renascimento seguem seus temas próprios.
- As escolhas visuais são locais. [OrdemAffinity](src/components/devkit/OrdemAffinity.tsx) resolve a aparência automática. Sem afinidade válida ou abaixo de 50% de NEX, use Medo. Com afinidade válida a partir de 50%, use o elemento registrado. O seletor de aparência permite prévia e retorno ao automático. Nenhuma troca visual concede afinidade, NEX ou poderes.

## Arquivo Secreto

| Papel | Token | Valor ou aplicação |
|---|---|---|
| Obsidiana, café e elevação | `--op1-obsidiana`, `--op1-cafe`, `--op1-elevado` | #13110E, #1C1814, #27211B |
| Sidebar | `--bg-sidebar` | #120F0C a 96% |
| Latão, lacre e ação | `--op1-latao`, `--op1-lacre`, `--op1-acao` | #D4B886, #8A211B, #E0655C |
| Botão | `--accent-hover`, `--accent-foreground`, `--accent-soft`, `--accent-muted` | #F07B72, #240908, ação a 18%, #F0C9B0 |
| Bordas decorativas | `--border`, `--border-strong`, `--hub-border` | Latão a 16%, #BC9866 a 44% e 38%. Use traço contínuo no contorno e tracejado entre registros. |
| Papel claro | `--npc-stock`, `--npc-ink`, `--npc-on-seal` | #EADBBD, #28221D, #FFF6E1. Texto escuro sobre papel e claro no carimbo. |
| Ardósia | `--chalk`, `--ink-soft`, `--brush` | #F4EEE2, #D3CED1 e [pincel](public/images/ordem/papers/lab-marker.webp) |
| Geometria | `--radius-card`, `--radius-control` | 2px. Cortes retos de 0px em abas, selos e folhas. |
| Tipografia | `--file-title`, `--font-space-grotesk`, `--font-typewriter`, `--font-jetbrains` | [Staatliches](public/fonts/staatliches/staatliches-latin-400-normal.woff2) para títulos, Space Grotesk para leitura, `// AGENTE` em máquina e valores tabulares com `.font-mono-num`. |

A [Sidebar](src/components/layout/AppShell.tsx) usa [navegação da campanha](src/styles/campaign-navigation.css). Em [Fichas da Mesa](src/components/character/OrdemAgentRoster.tsx), preserve a foto, código, nome e recursos no [papel de arquivo](src/styles/ordem-stock.css). O filete identifica a afinidade. O texto e as ações continuam em tinta de arquivo. Veja [ordem-roster.css](src/components/character/ordem-roster.css).

## Cinco assinaturas

Para cada nome em minúsculas use `--op1-<nome>` como primária. Os sufixos são `-campo` para o fundo, `-sigilo` para a máscara, `-brilho` para o halo a 32%, `-borda` para 60% da cor sobre o campo e `-sutil` para 6% sobre o campo. Na ficha correspondem a `--trace`, `--op1-field`, `--op1-glow`, `--op1-edge` e `--op1-soft`. Para a variante clara ou escura de um símbolo use [ordemAssets](src/lib/systems/ordemAssets.ts).

| Elemento e sigilo | Primária | Campo | Contraste texto / botão | Textura |
|---|---|---|---|---|
| [Sangue](public/images/ordem/elements/sangue-symbol.webp) | #FF7663 | #20090A | 7,26 / 7,34 | [Pulso](public/images/ordem/papers/lab-pulso.webp) |
| [Morte](public/images/ordem/elements/morte-symbol.webp) | #DFD7C7 | #1F1E1B | 11,65 / 13,42 | [Espiral](public/images/ordem/papers/lab-morte.webp) |
| [Conhecimento](public/images/ordem/elements/conhecimento-symbol.webp) | #FFCE54 | #191208 | 12,56 / 12,99 | [Sigilos](public/images/ordem/papers/lab-conhecimento.webp) |
| [Energia](public/images/ordem/elements/energia-symbol.webp) | #FA88CD | #160E23 | 8,44 / 8,66 | [Descarga](public/images/ordem/papers/lab-energia.webp) |
| [Medo](public/images/ordem/elements/medo-symbol.webp) | #F7F9FE | #0D1216 | 17,88 / 18,23 | [Mata](public/images/ordem/papers/lab-mata.webp) |

Razões WCAG em relação a 1, respectivamente primária sobre campo e #120E0C sobre primária sólida. O [teste](src/styles/ordem1.test.ts) exige 4,5 para texto normal. Em fotos, grão e transparência, meça novamente no pixel final. Mantenha foco e controles a pelo menos 3 para 1. Nome, sigilo e estado pressionado acompanham a cor.

### Disputa de foco

1. A afinidade ocupa a moldura e o ambiente. As cinco opções têm sigilos com o mesmo tamanho óptico. Só a selecionada recebe a pincelada cheia.
2. O ritual aberto assume título, selo, custo e ação no painel. Uma criatura selecionada assume apenas o cabeçalho e a moldura da minificha. Ao fechar, o contexto anterior volta. Considere um agente de Sangue usando um ritual de Energia contra um alvo de Morte. A ficha permanece vermelha, o ritual recebe rosa e a ameaça conserva a espiral marfim.
3. Em confronto explícito, marque a vantagem com sigilo, texto “oprime” e borda forte. O outro elemento mantém o nome legível sobre o fundo sutil. [Ciclo do livro](compendio/docs/ordem_paranormal/06_Cenario_e_Ordem.md) — Sangue → Conhecimento → Energia → Morte → Sangue. Medo fica fora do ciclo. Sem confronto, nenhum elemento apaga outro. A hierarquia visual não calcula dano.
4. Foco de teclado, perigo e erro de salvamento têm prioridade sobre o brilho. Evite um segundo destaque cheio na mesma região. Desligar efeitos remove movimento e halos sem esconder valores.

### Recursos invariáveis

| Recurso | Rótulo e ícone | Tinta da barra | Forma |
|---|---|---|---|
| Vida | `--op1-pv` #FF796F | `--op1-pv-tinta` #DB3238 | Pincel |
| Sanidade | `--op1-san` #C2ABFF | `--op1-san-tinta` #9473E1 | Faixa |
| Esforço | `--op1-pe` #FFC767 | `--op1-pe-tinta` #E49629 | Segmentos |
| Determinação | `--op1-pd` #7CDBDF | `--op1-pd-tinta` #22B5B9 | Segmentos com rótulo PD |

Mostre PV e SAN/PE ou PV e PD. Preserve zero e exiba atual/máximo fora da tinta. As cores claras servem à ardósia. No papel, use texto escuro e a tinta só na barra. Em [OrdemMeters](src/components/devkit/OrdemMeters.tsx), preserve os ajustes por teclado e os botões de diminuir e aumentar.

## Travessia da Membrana

Os cinco estados medem a pressão da Membrana. **Contida** encerra a sequência depois de Rompida. As seis etapas abaixo organizam a direção visual. O índice salvo identifica uma tela, por isso a tabela também registra os valores reais de `data-s`. O fluxo conserva os atos jogáveis, inclusive Trilha antes de Perícias.

| Etapa | Estado e token `--haze` | Tela e tratamento |
|---|---|---|
| 0 | Intacta · 0 | Regras (0). Realidade limpa, sem partículas. NEX ou NEX + Nível, SAN + PE ou PD, pacotes ou munição individual. |
| 1 | Estável · 0,16 | Identidade e origem (1). Retrato e nome precedem o catálogo de origens. |
| 2 | Danificada · 0,22 | Atributos (2) e Perícias (9). Névoa e pequenas anomalias. Distinguir aumento e redução pelo gesto, sinal e valor. |
| 3 | Danificada → Arruinada · 0,33 | Primeiro Contato e Classe (3). Olho do Medo ao fundo. Destaque de Ocultista orienta a passagem aos rituais. Trilha (10) mantém a pressão. |
| 4 | Arruinada · 0,33 | Confirmar efeitos de NEX ou Nível, rituais aplicáveis (8) e equipamento (4). Progressão definida em Regras. Cinco sigilos de igual peso em torno do símbolo de Transcender. |
| 5 | Rompida · 0,40 → Contida · 0 | Revisão (5), recorte quadrado e emissão da credencial (6). A assinatura e o carimbo concluem a ação após confirmação da gravação. |

Atributos e Perícias compartilham linguagem visual mesmo separados pela escolha de classe. O valor de névoa afeta a camada de fundo onde ela está presente. Nunca grave esse estado visual na pressão da mesa. As regras do Mestre ficam em [ordemRules](src/lib/systems/ordemRules.ts).

- Mantenha **Criação rápida** e **Efeitos da Membrana** acessíveis em cada ato editável. Em telas estreitas use o ícone de avanço com nome acessível. Depois da emissão, o agente já foi criado. A tela de saída oferece a ficha e protege contra duplicação.
- `prefers-reduced-motion: reduce` tem prioridade sobre a preferência local. A classe `.clean` interrompe o movimento. Na ficha use Modo foco e `data-fx="off"`. Preserve o conteúdo final mesmo sem efeitos.
- O [host React](src/components/character/wizard/ordem/Travessia.tsx) controla conta, campanha e gravação. [campanha.js](public/travessia/campanha.js) faz a ponte e [travessia.ts](src/components/character/wizard/ordem/travessia.ts) prepara os dados. Veja a [decisão de integração](docs/superpowers/specs/2027-01-01-travessia-design.md).

## Componentes e hierarquia

| Superfície | Contrato de uso |
|---|---|
| Cabeçalho | Retrato, identificação e seletor dos cinco elementos. Modo foco sempre acessível. Agente de teste e restauração de exemplo pertencem à bancada. |
| Ficha | No desktop largo, estado à esquerda, área ativa no centro e perícias à direita. Em largura reduzida, recursos recolhíveis acima das abas. Use [OrdemSkills](src/components/devkit/OrdemSkills.tsx) e [OrdemCombat](src/components/devkit/OrdemCombat.tsx). Uma única instância de combate por ficha. |
| Grimório, inventário e caso | [Grimório](src/components/devkit/OrdemGrimoire.tsx) destaca o ritual consultado. [Inventário](src/components/devkit/OrdemInventoryPanel.tsx) expõe carga, busca e itens em conjunto. Caso preserva as anotações e separa segredos do Mestre. |
| Modais e gavetas | Use [Modal](src/components/ui/Modal.tsx) e [estilo dos diálogos](src/components/devkit/ordem-modais-agente.css). Repasse edição, papel, elemento e efeitos ao portal. Uma ação primária, saída visível, foco inicial e retorno ao controle que abriu. Em altura baixa, role o conteúdo e mantenha o rodapé alcançável. |
| Escudo | [OrdemLiveShield](src/components/storyteller/OrdemLiveShield.tsx) e [ArquivoDesk](src/components/storyteller/ArquivoDesk.tsx). Priorize a iniciativa, a minificha e Próximo turno. Ferramentas auxiliares ficam em abas ou menus. A cor da ameaça não muda o estado dos agentes. Consulte [ordem-shield.css](src/components/devkit/ordem-shield.css). |

## Referências e proveniência

Os vínculos indicam o material disponível ou a aplicação local da referência. Uma referência de direção visual não comprova a presença de arquivos da obra no repositório.

| Referência | O que consultar e onde |
|---|---|
| Livro de Regras | [Índice do compêndio](compendio/docs/ordem_paranormal/00_Indice_Geral.md), [elementos e relações](compendio/docs/ordem_paranormal/06_Cenario_e_Ordem.md), [símbolos de rituais](public/images/ordem/icons/rituals/). Conferir a edição antes de alterar mecânicas. |
| Sobrevivendo ao Horror | [Regras e opções](compendio/docs/ordem_paranormal/01_Regras_e_Mecanicas.md), [dados](compendio/json/ordem_paranormal/) e [medidores](src/components/devkit/ordemVitals.ts). Referência para PD, progressão separada e sobreviventes. |
| Enigma do Medo | Tensão do primeiro contato e leitura do olho. Aplicação em `#iris` e `#conclave` na [Travessia](public/travessia/atos.css), com [mídia local](public/travessia/midia/). |
| Control | Escala de títulos e contraste entre instituição e anomalia. Aplicação no [cabeçalho](src/components/devkit/OrdemDesk.tsx) e [carimbo](public/images/ordem/papers/lab-stamp.webp). |
| Alan Wake 2 | Memória espacial ao alternar seleção. [Nota de referência](docs/veu/obras.md) e painel Caso da ficha. |
| Fundação SCP | Código do documento, protocolo e hierarquia do sigilo. Aplicação em [Fichas da Mesa](src/components/character/OrdemAgentRoster.tsx) e [papel](public/images/ordem/scenes/manila-dossier-paper.webp). |
| Signalis | Inventário compacto e controle físico. [Nota de referência](docs/veu/obras.md) e [estilo de inventário](src/components/devkit/ordem-inventario-elemental.css). |
| Local 58 | Interferência breve e controlável. Aplicação em `#cut`, `#ash` e `syncMotion` na [Travessia](public/travessia/atos.js). |

### Pesquisa e validação

1. Comece pelo problema concreto. Para distinguir Morte de Medo, compare espiral em marfim e mata em branco frio. Para um seletor, procure capturas oficiais com estados normal, selecionado e desabilitado.
2. Consulte primeiro o [índice de assets](src/lib/systems/ordemAssets.ts), as [cenas locais](public/images/ordem/scenes/) e a [biblioteca de papéis](public/images/ordem/papers/). Para novas fontes, registre título, autor, página ou URL, licença, data e finalidade. Use arte humana autorizada. Evite importar telas inteiras ou imagens geradas por IA.
3. Compare no DevKit e na campanha com os cinco elementos. Teste teclado, foco, movimento reduzido, largura de 375 e 1366 px, valores zerados, PD, nome longo, troca A → B → A e acesso somente leitura. Rode `npm run verify -- src/styles/ordem1.test.ts src/components/character/wizard/ordem/travessia.test.ts`.
