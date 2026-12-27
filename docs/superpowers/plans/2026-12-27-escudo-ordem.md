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
