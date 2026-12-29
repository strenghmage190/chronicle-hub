# Escudo do Mestre · Ordem Paranormal
27/12/2026 · Proposta para a versão web do Chronicle Hub

O Mestre escolhe **Investigação** ou **Combate** no topo. A equipe permanece à esquerda. O centro responde à pergunta mais urgente da cena. À direita ficam os detalhes do item selecionado. Trocar de modo nunca inicia uma rodada, revela uma pista ou encerra um encontro.

Hoje a Central exibe quatro blocos em duas colunas. O seletor só altera a presença do contador de urgência. Há ainda abas separadas para o mural e a iniciativa. A proposta mantém os dois destinos no menu de Ordem e transforma a Central na estrutura comum. Mesa e jogadores e Notas continuam acessíveis. Dados, notas e consulta rápida ficam a um toque, em um único lugar cada.

## 1 · Investigação — o que os agentes já sabem?

    [Investigação]  Combate         Urgência 2 de 4   Dados   Consulta   Notas
    EQUIPE           CASO · Estação desativada         EXAMINAR PISTA
    Lia  PV SAN PE   Todas / Ocultas / Reveladas       Fita da portaria
    Rui  PV SAN PE   ▸ Fita da portaria     Oculta     [prévia para os agentes]
    Ana  PV SAN PE     Foto do túnel        Revelada   Local · Guarita
    + condição         Relatório médico     Oculta     [Revelar aos agentes]
                     + Nova pista                      Anotação privada ↗

- **Preparar.** Filtrar por cena e buscar por título. Criar polaroid, recorte ou fita. Associar local e NPC pelo mural existente. Toda pista nova nasce oculta. No vazio, oferecer “Criar primeira pista”. Distinguir lista vazia, filtro sem resultado e erro de leitura.
- **Conduzir.** Selecionar uma evidência abre a prévia sem mudar a visibilidade. A tarja “Oculta” fica na margem. A prévia contém apenas campos autorizados. Notas privadas abrem o bloco do Escudo fora da prévia. Para fitas com mídia disponível, prever pausa e transcrição em etapa posterior.
- **Revelar.** A ação indica o público e fica indisponível enquanto salva. Confirmar o resultado após a gravação. Em erro, manter seleção e oferecer nova tentativa. “Ocultar dos agentes” retira o acesso futuro, sem prometer apagar o que já foi visto.
- **Pressão.** Contador manual com valor e limite separados, avanço e recuo. Ao atingir o limite, indicar “Urgência esgotada” e deixar a consequência com o Mestre. Manter a pista aberta ao consultar DT ou condições.

## 2 · Combate — de quem é a vez e o que mudou?

    Investigação  [Combate]        Rodada 3          Dados   Consulta   Notas
    EQUIPE           INICIATIVA                        AMEAÇA SELECIONADA
    Lia  PV SAN PE   19 Lia           Agiu             Vulto · Morte
    Rui  PV SAN PE   16 Vulto         ► Em turno       PV 32/45   Defesa 17
    Ana  PV SAN PE   12 Rui           A seguir         Resistências · Presença
    + condição       08 Ana                            [Dano] [Cura]
                     + Ameaça  [Próximo turno]         Enigma de Medo · Privado

- **Preparar.** Com a fila vazia, adicionar agentes e abrir a Forja de Ameaça. Ao retornar, selecionar a criatura criada. Evitar duplicar agentes. Identificar criaturas homônimas por instância.
- **Conduzir.** Distinguir a seta de turno da borda de seleção. Examinar Rui enquanto o Vulto age mantém o turno do Vulto. O próximo turno segue a fila compartilhada. Preservar o ator ativo por ID quando a iniciativa mudar. Mostrar a próxima posição antes de avançar.
- **Resolver.** No agente, abrir recursos, defesa, condições e reação. Na ameaça, oferecer dano e cura com prévia do valor final, resistências, DT de presença e dano de Sanidade. Acompanhar o Enigma em área privada. Marcar como resolvido não publica seu conteúdo. Manter controle manual onde o motor não prevê automação.
- **Consultar.** Abrir condições, DTs, interlúdio ou paranormal em painel recolhível com busca. Voltar ao mesmo combatente e foco. Exibir PD conforme opções da campanha. Não inferir custos, penalidades ou efeitos de regras novas.

## CSS e comportamento responsivo

Usar o tema terminal-ecdise e a superfície de dossiê da ficha. No modo Investigação, deixar papel e retícula nas margens do documento selecionado e uma tarja para o sigilo. No Combate, usar linhas compactas, números alinhados e uma marca lateral forte no turno atual. Reservar o acento preenchido para a ação principal da cena. Evitar texturas atrás de valores, brilho contínuo e uma moldura por atributo.

| Largura útil do Escudo | Composição proposta |
| --- | --- |
| A partir de 1120 px | Grid com equipe de 256 px, centro flexível e inspetor de 320 px. Intervalos de 16 px. |
| 760 a 1119 px | Equipe de 224 px e centro flexível. Detalhe abre junto à seleção, sem empurrar a barra de ações para fora da tela. |
| Abaixo de 760 px | Uma coluna. Resumo da equipe expansível, lista, detalhe em Modal e ação junto ao objeto. Em 375 px, manter os dois modos visíveis e agrupar utilitários em “Ferramentas”. |

- Em src/components/storyteller/ordem-desk.css, aproveitar o container de .ordem-desk e aplicar @container ao grid filho. Usar data-scene para variações locais, minmax(0, 1fr) no centro, min-width zero nos filhos e quebra em nomes longos. Remover a grade lg:grid-cols-2 e tamanhos conflitantes do JSX.
- Aplicar tokens de superfície, borda, texto, acento e raios do tema. Space Grotesk nos títulos, sans nos controles, .font-mono-num nos valores. Corpo de 14 a 16 px e rótulos a partir de 12 px. Substituir controles de 32 px por alvos de pelo menos 44 × 44 px.
- Ativo, selecionado, oculto e crítico têm rótulo e marca visual. Contraste mínimo de 4,5 para texto comum e 3 para indicadores. Teclado percorre a ordem visual. Escape fecha o detalhe e devolve o foco. Respeitar modo foco e movimento reduzido. Garantir espaço para navegação fixa no celular.

## Entrega em quatro commits

Arquivos relativos a src/components/. Primeiro escrever o teste de regressão da etapa, confirmar a falha, implementar e repetir o teste.

- [ ] **Navegação e equipe.** Em storyteller/SessionDashboard.tsx, usar a aba ativa como única fonte do modo para Ordem. Compor storyteller/OrdemDesk.tsx com o conteúdo da cena e manter os demais sistemas intactos. Reutilizar recursos de storyteller/mini-sheets/OrdemMiniSheet.tsx e o ajuste existente. Prototipar os dois estados no DevKit com dados locais. Testar alternância, rascunho, foco e retorno à seleção.
- [ ] **Investigação.** Adaptar session/InvestigationBoard.tsx para lista e detalhe com os eventos existentes. Manter uma instância do mural, suspender assinaturas inativas e preservar o filtro. As pistas de ordem-desk-v1 são locais à aba. Manter em “Rascunhos locais”, inclusive as marcadas como reveladas. Permitir copiar uma por vez para o formulário de nova pista oculta. Testar que abrir, copiar ou alternar modo não publica nada.
- [ ] **Combate.** Compor live/InitiativeTracker.tsx no centro e reaproveitar o inspetor de recursos e a Forja. Manter uma fila ativa. Preservar a fila local antiga para consulta privada, sem inclusão automática na iniciativa pública. Validar quais campos da ameaça podem ser compartilhados antes de transferir qualquer dado. Testar empate, remoção do ator, virada de rodada, PV zero e dois cliques rápidos.
- [ ] **Acabamento e regressão.** Consolidar ordem-desk.css no escopo de Ordem. Testar 375 px, 1280×720 e 1366×768, lista longa, nomes extensos, falha de gravação, foco, toque e contraste. Rodar npm run verify com os testes afetados explícitos. Validar build isolado se mudar o carregamento dos módulos.

## Critérios de aceite

1. Começar uma pista, abrir combate, inspecionar outro agente e voltar. Recuperar texto, seleção e urgência sem alterar a vez nem a visibilidade.
2. Trocar campanha A → B → A com respostas atrasadas. Isolar estado por usuário e campanha, inclusive ao remontar a Central. Nenhum rascunho de A pode ser gravado em B.
3. Com Mestre e jogador em contas distintas, conferir dados recebidos, DOM e projeção antes e depois da revelação. Jogador não recebe pistas ocultas, anotações ou Enigma privado e não consegue alterar a visibilidade. Validar permissões delegadas se aplicáveis.
4. Reabrir ficha antiga e atual após editar um recurso. Preservar zero, opções desligadas e campos de outros sistemas. Nenhuma gravação na abertura.

Ficam para uma segunda entrega o Vidro da Membrana, reprodução de gravações e cartas de ritual. A primeira entrega prioriza conduzir as duas cenas com os dados e permissões existentes.

## Continuação · três colunas nos dois modos

- [x] Em SessionDashboard.tsx, manter uma única instância do painel lateral. Alinhar o histórico à direita e oferecer atalhos para preparar testes públicos e secretos no rolador existente.
- [x] Em OrdemDesk.tsx, colocar ações de cena no centro, manter as minifichas à esquerda e distinguir iniciativa de investigação por rótulos acessíveis. Conferir as duas composições em OrdemDesk.test.ts.
- [x] Em ordem-desk.css, usar a largura disponível para exibir três colunas, duas com lateral alternável ou um painel por vez. Empilhar fila e inspetor no centro.
- [x] Cobrir renderização nos dois modos, ficha antiga, recursos zerados, PD e filtragem de personagens de outro sistema.
- [ ] Conferir no navegador os limites da área útil em 720 e 1000 px, legibilidade das pistas, teclado e troca rápida de modo com filtro e rascunho abertos. Usar contas de teste para validar o destino de um teste secreto.

## Revisão dos controles · 27/12/2026

O [exemplo de barra de ferramentas da W3C](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/examples/toolbar/) agrupa comandos relacionados e identifica botões de ícone por nome. No Escudo, ajustes de recursos e ordenação usam SVG e nome acessível. Mantemos os rótulos visíveis para publicar uma pista, preparar testes com públicos diferentes e encerrar a cena.
