# Escudo do Mestre de Ordem Paranormal — plano de implementação

> Execução em etapas com a skill executing-plans. Cada etapa deve produzir uma entrega verificável.

**Objetivo** — Permitir que o Mestre conduza uma cena, monitore a equipe e consulte informações privadas sem perder a pista ou o turno em foco.

**Arquitetura** — Manter o escudo compartilhado em SessionDashboard e compor a área de Ordem com módulos existentes. Prototipar no DevKit com dados locais. Separar a identidade gráfica da edição das regras que ela habilita.

**Tecnologias** — Next.js, React, TypeScript, CSS com consultas de contêiner, Vitest e emulador local do Firestore para testes de autorização.

**Referência** — Quatro capturas do Escudo enviadas em 27/12/2026, DESIGN.md e prévia da ficha em src/components/devkit/OrdemLab.tsx.

## Composição proposta

Uma mesa de investigação vista de cima. O fundo escuro cria espaço entre documentos de papel, sem contornos luminosos em todas as caixas. Usar os recortes, carimbos, símbolos e papéis locais do livro. Reservar a letra manuscrita para uma observação curta. Usar números tabulares para PV, DT e resultados.

| Faixa | Conteúdo e comportamento |
|---|---|
| Cabeçalho | Nome da missão e cena, Investigação, Combate, Equipe, Notas, Dados e Ações. Manter Dividir tela no shell. |
| Estado da cena | Membrana com cinco marcas e nome do estado selecionado. Urgência em trilha independente com valor atual e total. Um toque abre a explicação. |
| Esquerda | Retrato, nome, defesa e recursos por agente. Só o agente selecionado expõe ajustes. Crises ficam visíveis mesmo recolhidas. |
| Centro | Cena atual e pistas. Ao entrar em combate, trocar o centro por iniciativa, ameaça e turno. Equipe e Notas ampliam os respectivos conteúdos. |
| Direita | Rolagens, Bilhetes, Gerador e Regras compartilham a mesma largura. Manter filtro, seleção e rolagem ao alternar dentro da campanha. |

Com 1.190 px úteis, testar 236 px para equipe, 642 px para o centro e 288 px para ferramentas, com dois intervalos de 12 px. Abaixo de 1.100 px úteis, recolher ferramentas em gaveta. Abaixo de 760 px, deixar o centro em primeiro plano e abrir equipe e ferramentas em painéis individuais. Medir o contêiner real, inclusive na tela dividida. Preservar alvos de 44 px e foco por teclado.

## Linguagem das três versões

- Ordem — pasta manila, ficha de agente, fotografia grampeada e carimbo vermelho.
- Vigília — diário em ardósia, símbolos de mata, nível, PV, PD e armadura. Usar somente os controles de cena que a mesa habilitar.
- Legado — cópia em preto e amarelo, trilhas, pactos e regras próprias. Evitar pressupor classe.
- A Membrana altera a mesa. Intacta mantém o papel limpo, Estável introduz marcas de pressão, Danificada traz a primeira fissura, Arruinada revela símbolos nas margens e Rompida expõe o elemento atrás dos documentos. O desgaste individual permanece na minificha. Preservar texto, resultados, foco e controles em todos os estados. Modo foco remove interferências e movimento reduzido elimina transições.

## 0 · Conferir a tela e isolar o aviso de permissão

- [ ] Comparar a revisão carregada nas capturas com src/components/storyteller/SessionDashboard.tsx e OrdemDesk.tsx. A bancada possui Central da Ordem. Mapear suas ações antes de decidir o destino da aba.
- [ ] Reproduzir o aviso com campanha local, anotar operação, caminho e papel. Não inferir pelo print que a falha é da Membrana ou dos bilhetes.
- [ ] Se reproduzido, criar teste de autorização específico no emulador antes da correção. Validar sucesso autorizado e recusa esperada. Preservar pendências e impedir que dados privados entrem em projeções. Entregar a correção em commit próprio.

## 1 · Primeira entrega visual no DevKit

- [ ] Criar OrdemShieldPreview.tsx e ordem-shield-preview.css junto de OrdemLab.tsx. Reutilizar controles de variante, superfície, foco e desgaste, com um seletor próprio para a Membrana.
- [ ] Montar Investigação com uma cena fictícia, três agentes, três evidências e uma última rolagem. Exemplo de cena — Estação de Santa Clara, 03h17. Foto da porta, recorte sobre o apagão, fita com uma voz duplicada.
- [ ] Sem pistas, mostrar uma única ação Criar primeira pista, com escolha de formato. Ocultar filtros inúteis. Diferenciar busca sem resultados, lista vazia e falha de leitura.
- [ ] Comparar os cinco estados da Membrana com 0, 1 e 6 agentes, nomes longos e 30 pistas. Verificar 320, 375 e 1.290 px e tela dividida. Registrar capturas e fazer commit do protótipo.

## 2 · Equipe e condução da cena

- [ ] Testar a seleção independente de Membrana, urgência e agente. Validar que mudar a Membrana não altera PV ou SAN e que nova cena não restaura usos de missão.
- [ ] Adaptar SessionTension.tsx, OrdemDesk.tsx e ordem-desk.css. Compartilhar a representação compacta de medidores com a ficha. Distinguir condição local de atualização persistente.
- [ ] Em src/components/session/InvestigationBoard.tsx, preservar os formatos polaroid, recorte e cassete. Abrir a pista com conteúdo público e nota privada separados. Permitir conferir a visão do jogador antes de revelar.
- [ ] Verificar criação, edição, cancelamento, revelação e retorno ao mesmo filtro. Validar com duas contas e fazer commit.

## 3 · Ferramentas e modais

- [ ] Rolagens — destacar apenas o último resultado. Mostrar autor, teste, total, DT, desfecho e visibilidade. Expandir para dados individuais e minificha. Preservar SessionRollFeed.
- [ ] Bilhetes — adaptar PlayerWhispersPanel.tsx com remetente, hora, não lidos e resposta privada. No vazio, manter o espaço compacto, sem moldura de formulário.
- [ ] Gerador — em QuickSceneGenerator.tsx separar descrição pública de teste, consequência e notas. Sortear gera rascunho privado. Projetar exige prévia com o conteúdo público exato.
- [ ] Regras — trocar tabelas duplicadas de SystemRulesShield.tsx por consultas da edição. Criar teste para divergências antes de alterar valores. O texto atual indica 19 PE no NEX 99%, enquanto getOrdemExposureSteps retorna 20. Conferir também Sangrando e as DTs no livro.
- [ ] Padronizar modais de ação, minificha, pista, bilhete e projeção com fechamento por Escape, retorno de foco e confirmação de descarte quando houver rascunho. Fazer commit por fluxo verificado.

## 4 · Integração e aceite

- [ ] Conectar o protótipo ao SessionDashboard reutilizando as inscrições atuais. Preservar as ferramentas existentes, o histórico, a iniciativa e os demais sistemas. Nenhuma dependência de dados fictícios no escudo real.
- [ ] Testar A → B → A com respostas atrasadas, campanha antiga sem variante, zeros e opções desligadas. Validar Mestre, Jogador e Co-Mestre quando delegado, incluindo dados recebidos, buscas, projeções e bilhetes.
- [ ] Rodar apenas os testes afetados e npm run verify com os arquivos adicionais explícitos. Repetir as capturas e registrar pendências antes do commit de integração.

## 5 · Direção visual compartilhada com a ficha

[Prancha estática de investigação](ordem/escudo-estudo.png) · [Fonte SVG editável](ordem/escudo-estudo.svg). Abrir a fonte como documento no navegador para carregar as fontes e os papéis relativos ao repositório. A faixa inferior compara símbolos e não integra a tela. A posição das evidências e os fios são exemplos com dados fictícios.

### O que manter da ficha

O Mestre deve reconhecer o agente pelo retrato, pelo desenho dos medidores e pelo selo que já encontra no acervo. Sob a credencial, exibir vida com pulso, sanidade com recorte irregular e esforço com segmentos. Na Vigília usar a dupla PV e PD. O selo de classe ocupa o lugar de um retrato ausente somente se a edição tiver classe. Nos demais casos usar iniciais. Mostrar nome e número mesmo sem textura ou cor. Abrir a mesma minificha a partir de uma rolagem ou do agente.

**Base de integração** — A revisão 4a39f10b do Escudo já organiza três colunas e conserva rolagens à direita. A revisão 83a658a8 da ficha tem OrdemSigil e OrdemCombatSeal. Conferir os dois trabalhos antes de integrar. Reaproveitar as implementações e consolidar as definições compartilhadas no módulo de Ordem. A prancha inclui cópias estáticas para estudo, não deve ser embutida como imagem de interface. Manter o histórico e as ferramentas à direita. Abrir a inspeção de pista ou ameaça no centro, preservando o item e a posição de leitura.

### Desenhos e tamanhos

| Lugar | Desenho | Comportamento |
|---|---|---|
| Investigação, Combate, Equipe | Lupa com olho, lâminas e credencial de OrdemSigil | Aba selecionada inverte papel e tinta. Sem animação em repouso |
| Membrana | Olho partido e fissura vetorial em cinco grupos | Cada estado acrescenta um ramo no vidro. A área de toque continua retangular e os rótulos ficam fora do desenho |
| Urgência | Ampulheta temporal da ficha e segmentos inclinados | Preencher apenas o segmento avançado. No limite, mostrar texto e aguardar decisão do Mestre |
| Rolagens | Dado com aro de OrdemSigil | Mostrar a face do dado real. Para dois dados na Vigília, mostrar ambos. No resultado, carimbar uma única vez |
| Bilhetes | Envelope com lacre em losango | Lacre cheio indica não lido, aba aberta indica lido. Contagem e destinatário em texto |
| Gerador | Cubo com faísca | Carimbo de rascunho privado ao sortear. Prévia de projeção separada |
| Regras | Manual com marcador | Índice por edição. Manter a última consulta ao voltar |
| Notas e evidências | Lápis, polaroid, recorte e cassete | Reutilizar a fita de OrdemLab. Os carretéis só giram durante reprodução real |
| Iniciativa | Selo de iniciativa de OrdemCombatSeal | Ponteiro indica quem age, borda identifica quem o Mestre inspeciona |

Usar o desenho interno em 16–20 px para comandos repetidos. Aro completo em 32–40 px nas abas e até 72 px no resultado ou modal. Manter o desenho central no mesmo lugar. Ordem tem órbita de tinta interrompida, Vigília tem dois triângulos inscritos e Legado tem pentágono cortado. Usar o mesmo viewBox de OrdemSigil, de −26 a 26, traço de 2,2 unidades e currentColor. Conservar Lucide para somar, subtrair, buscar, voltar, fechar e expandir. Ícones decorativos não recebem foco. Controles sem texto precisam de nome acessível e indicação ao focar.

### Estados e movimento

1. **Intacta → Estável** — uma linha de tensão chega ao primeiro nó. Não alterar o corpo do documento.
2. **Danificada** — a fissura nasce na marca ativa. Manter o nome e a posição numérica legíveis.
3. **Arruinada** — surgem riscos secundários e uma impressão do elemento escolhido na borda. Preservar a cor própria dos recursos.
4. **Rompida** — o símbolo atravessa o vão entre papéis. Nunca sobre os números, a identidade do destinatário ou a ação de revelar. Recuar o estado desfaz as camadas correspondentes.
5. **Eventos** — 140 ms para seleção, 180 ms para o carimbo e até 320 ms para desenhar a fissura uma vez. Aplicar o estado final imediatamente em movimento reduzido. Modo foco elimina a textura adicional e conserva as indicações de estado. Nunca animar outra vez ao reabrir uma aba.

### Sequência de protótipos e aceite

- [ ] Comparar os selos novos com os da ficha em manila e ardósia. Testar 16, 32 e 52 px antes de substituir ícones existentes. Garantir que cada comando continue reconhecível sem o aro.
- [ ] Montar Membrana e urgência com SVG independente de cada texto. Testar ida e volta pelos cinco estados, mudança rápida e foco. A Membrana não ativa automaticamente uma regra de outra edição.
- [ ] Montar a coluna de agentes com o mesmo cálculo e formato da ficha. Testar perda de PV, dano mental, gasto de esforço e recuperação separadamente. Deteriorar somente a credencial afetada.
- [ ] Montar uma cena com três evidências. O fio liga pontos de ancoragem fora da escrita, sem interceptar cliques. Mostrar somente conexões registradas pelo Mestre. No celular oferecer uma lista de relações. Nunca expor título, fio ou contagem de pista privada na visão do jogador.
- [ ] Conferir as quatro ferramentas das capturas com estado vazio e cheio, em 720 e 1000 px úteis e em janela dividida. Testar a 320 px, com zoom de 200%, teclado e movimento reduzido. Não duplicar painéis ou assinaturas para mudar o layout.
