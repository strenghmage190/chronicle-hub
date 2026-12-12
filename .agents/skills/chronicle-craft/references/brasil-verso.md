# Brasil-Verso · Etmos

Use na criação guiada e na evolução visual da ficha de Etmos. Confira primeiro o que já existe em [Wizard](../../../../src/components/character/etmos/Wizard.tsx). O número da cena é narrativo. O índice do [Editor](../../../../src/components/character/etmos/Editor.tsx) também atende à edição de fichas e segue outra sequência. Ao dividir um ato, confira navegação direta, Voltar, revisão e criação rápida.

## Rua e encantaria

Na criação, preserve a composição aprovada de sete etapas, o nome grafitado, a diagonal da Encruzilhada, a fita do cartaz e a prévia lateral com o tucano. Acrescente folclore em detalhes de margem, como olhos entre folhas, um redemoinho ou uma marca na fita. Mantenha o foco no gesto do jogador e evite trocar o layout a cada aparição.

- Combine um lugar brasileiro e uma aparição ligada à ação. No Becão o vento do Saci atravessa os fios. Na parede de origens a cobra de fogo acompanha os cartazes. Para novas cenas, procure gestos próprios, como as pegadas invertidas do Curupira conduzindo uma escolha de trilha. Evite transformar uma figura folclórica em bônus, linhagem ou escolha de regra sem respaldo na edição.
- Reuse [BrasilVerso](../../../../src/components/character/etmos/BrasilVerso.tsx), as gravuras autorais de [Cordel](../../../../src/components/character/etmos/Cordel.tsx) e os [tokens locais](../../../../src/components/character/etmos/brasil-verso.css). No Mundano, papel pardo, sol de ipê e asfalto. No Fantástico, noite violeta, tinta verde e fogo rosado. Preserve o recorte de xilogravura em miniatura. Retícula e ruído nas margens, texto e foco limpos.
- Use Staatliches nos títulos, Permanent Marker no grafite e Space Grotesk nas instruções. Reserve o traço a 12 quadros por segundo para um gesto breve. Mesa Leve, modo foco e movimento reduzido preservam a cena estática com o mesmo conteúdo e ações.

## Continuidade da criação

- Cenas 0 e 1 · Nome no muro, Encruzilhada e Cartaz. Escolher o mesmo mundo preserva os traços. Mudar de mundo limpa origens e extras juntos. Preserve nome, retrato e conceito.
- Cena 2 · [PrintChoices e Poster](../../../../src/components/character/etmos/Mural.tsx) compartilham a ordem das escolhas. Os carimbos acompanham remoções. Preserve linhagens da campanha, extras associados a cada traço e Regras da Casa. O entalhe repete o texto do Totem sem gravar uma cópia.
- Cena 3 · Na etapa Formação, as pegadas invertidas do Curupira acompanham o contador de pontos. Na criação guiada, associe onça, coruja e Boitatá aos comandos de diminuir e aumentar Corpo, Mente e Alma. Preserve o total por escrito e a edição da ficha salva. Use o orçamento calculado por quotas e mantenha o zero selecionável.
- Cena 4 · O Ofício fica nas abas manuais de Formação. Ao alternar perícias ou tipos de partículas, preserve a posição de leitura no painel. O boi-bumbá marca as placas de Prática e o uirapuru acompanha o varal de Teórica. O selo ×N conta escolhas, sem inferir bônus. Mostre + apenas quando outra cópia couber. Teste busca sem acentos, repetição, limite, remoção, especialização e habilidades concedidas.
- Cena 5 · Preserve a arte das cartas, a busca por sílaba e a ordem Função, Objeto e Característica. O Boitatá acompanha a prévia das últimas cartas de cada grupo. Use codeOf para as sílabas e composeWords para a leitura conjunta. A prévia não registra uma frase, não sugere grau e não consome Estresse. Preserve as cotas variáveis e as trocas por Rudimentos.
- Cena 6 · A revisão reúne cartaz, atalhos de edição e caderno de campo. Preserve equipamentos e notas públicas no rascunho. O carimbo só aparece depois de createCharacter confirmar a criação guiada. Permita pular por clique ou teclado e abrir a ficha uma única vez. Mantenha o acesso imediato nos modos rápido, leve, foco e movimento reduzido.
- Ficha jogável · Use a mesma árvore de seis blocos para Mural e Abas. Preserve o rascunho do Grimório ao alternar. Mantenha uma alternativa de teclado e toque para reorganizar. Trate ordem e recolhimento como preferências visuais e respeite o público de cada bloco.
- Barra da ficha · Preserve ícones e nomes visíveis em Relações, Compêndio, Dados e PDF, inclusive no celular. Use as mesmas chapas inclinadas, sombra preta e cores do mundo do Orador. Mantenha Dados em destaque e o foco de teclado visível.
- Arte e diálogos · Preserve cartas, cacos, dados amarelos e fundo da oficina. Use CSS ou texturas humanas documentadas em public/assets/etmos. Não gere arte por IA. Reutilize EtmosModal e respeite Mesa Leve, movimento reduzido e o acesso às notas privadas.

Estas direções orientam as próximas partes conforme o pedido. Atualize a referência ao consolidar cada cena. Confira o [motor do Etmos](../../../../src/lib/systems/etmos.ts) e a [edição adotada](../../../../docs/veu/livros.md#etmos--oficina-do-atlas) antes de apresentar valores.
