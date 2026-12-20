import { buildStaticCompendiumItem } from "../officialShared";
import { grades, costs } from "../../systems/etmos";
import { manuscripts } from "../../systems/etmosManuscripts";

type Entry = [nome: string, descricao: string];

const section = fromBook("Etmos RPG");
const moduleSection = fromBook("Etmos RPG · Módulos (PDF)");

function fromBook(livro_fonte: string) {
  return function entriesFor(categoria: string, page: number, entries: Entry[], subcategoria = "") {
    return entries.map(([nome, descricao]) =>
      buildStaticCompendiumItem({
        id:
          "etmos-" +
          [categoria, nome]
            .join("-")
            .normalize("NFD")
            .replace(/\p{M}/gu, "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-"),
        sistema: "etmos",
        categoria,
        subcategoria,
        nome,
        descricao,
        pagina: String(page),
        livro_fonte,
      }),
    );
  };
}

const creatures: [string, number, string, number, number, string, number, boolean][] = [
  // Nome, página, Corpo/Mente/Alma, Ferimentos, Estresse, Complexidade, metros, comunicação
  ["Morto vivo simples", 158, "1/0/0", 5, 4, "Regular", 6, false],
  ["Morto vivo intermediário", 202, "3/1/0", 7, 4, "Regular", 7, false],
  ["Morto vivo avançado", 202, "5/2/0", 9, 4, "Difícil", 8, true],
  ["Planta predatória simples", 158, "2/0/0", 6, 4, "Regular", 0, false],
  ["Planta predatória intermediária", 202, "4/0/0", 8, 4, "Regular", 0, false],
  ["Planta predatória avançada", 202, "6/0/0", 10, 4, "Regular", 0, false],
  ["Fera simples", 202, "2/1/1", 6, 5, "Regular", 8, false],
  ["Fera intermediária", 159, "3/2/2", 7, 6, "Difícil", 9, false],
  ["Fera avançada", 202, "4/2/3", 8, 7, "Difícil", 10, false],
  ["Elemental simples", 202, "2/2/2", 6, 6, "Difícil", 8, true],
  ["Elemental intermediário", 159, "4/3/4", 8, 8, "Difícil", 9, true],
  ["Elemental avançado", 202, "4/4/6", 8, 10, "Complexa", 10, true],
  ["Humanoide fantástico simples", 202, "1/3/2", 5, 6, "Difícil", 6, true],
  ["Humanoide fantástico intermediário", 202, "2/5/4", 6, 8, "Complexa", 6, true],
  ["Humanoide fantástico avançado", 159, "2/6/4", 6, 8, "Milagre", 6, true],
];

export function etmosReference() {
  return [
    ...section("Atributo", 71, [
      [
        "Corpo",
        "Use em testes físicos e de resistência à fadiga. O limite básico de Ferimentos começa em 4 e aumenta 1 para cada dois pontos de Corpo.",
      ],
      [
        "Mente",
        "Use nos testes intelectuais. Com 2 pontos, alcança magias Difíceis. Com 4, Complexas. Com 6, Milagres.",
      ],
      [
        "Alma",
        "Some aos testes contestados de conjuração para influenciar o alvo. No jogo básico, o limite de Estresse é 4 + Alma.",
      ],
    ]),
    ...(
      [
        [188, "Aluna Mul", "Distinguir sussurros", 0, "Alterar + Sentido + Som", "O alvo passa a ouvir com clareza o que é dito em sussurros."],
        [188, "Aluna Mul", "Inverter a direção percebida dos sons", 1, "Alterar + Sentido + Som", "O alvo ouve à esquerda os sons vindos da direita e vice-versa. Muda a percepção, sem deslocar a fonte."],
        [188, "Arexa Sag", "Travar a munição no cano", 1, "Aprisionar + Inanimado + Munição", "A munição fica presa no cano da arma de fogo."],
        [188, "Imeli adaQuan", "Transformar água próxima em uma rajada de gelo", 1, "Atacar + Elemento + Variação de Água", "A água disponível no ambiente se transforma em uma rajada de gelo."],
        [188, "Irayu Quan", "Interromper a chuva", 2, "Repelir + Clima + Água", "A conjuração interrompe a chuva em curso."],
        [188, "Enivi Rat", "Enviar alguém a uma dimensão de bolso", 3, "Banir + Pessoa + Dimensão", "O alvo é enviado para uma dimensão de bolso."],
        [189, "Asomu", "Desmontar uma barraca", 1, "Destruir + Construção", "Uma barraca já montada se desmonta. A intenção é desfazer a estrutura."],
        [189, "Iniro Ym", "Reduzir a gravidade em locais visíveis", 2, "Enfraquecer + Aura + Gravidade", "O conjurador escolhe pontos que consegue ver e reduz a gravidade nesses locais."],
        [189, "Evali Ig", "Criar uma ave de fogo", 2, "Invocar + Animal + Fogo", "Uma ave feita de fogo surge mediante a invocação."],
        [189, "Unimu", "Ligar duas mentes para conversar", 1, "Conectar + Mente", "Duas pessoas passam a conversar pelo pensamento."],
        [190, "Esexa Ocul", "Ver por uma marca ao se concentrar", 2, "Marcar + Inanimado + Visão", "O conjurador deixa uma marca num objeto. Ao se concentrar, pode enxergar através dela."],
        [190, "Amivi Ocul", "Ocultar uma pessoa da visão dos outros", 2, "Proteger + Pessoa + Visão", "O conjurador fica praticamente invisível para as outras pessoas. A proteção é visual."],
        [190, "Anivi Phys Min", "Recuperar 1 Ferimento", 1, "Restaurar + Pessoa + Corpo + Menor", "A restauração menor recupera 1 Ferimento da pessoa escolhida."],
        [190, "Orimu Ocul", "Olhar além de uma parede", 0, "Transmitir + Mente + Visão", "A visão atravessa uma parede, permitindo enxergar o outro lado."],
        [191, "Itivi", "Transportar alguém a um ponto visível a até 10 m", 1, "Transportar + Pessoa", "A pessoa surge num destino visível a no máximo 10 m."],
        [191, "Oranu Mutala PhysAgImpe", "Reproduzir no presente ferimentos antigos do alvo", 4, "Transmitir + Tempo + Abstrato + Corpo e Arma (Ferimento)", "Um momento passado em que o alvo estava gravemente ferido é reproduzido agora, causando vários Ferimentos."],
        [193, "Eveli Roc Sar", "Erguer uma barreira de pedra contra projéteis", 0, "Criar + Elemento + Pedra + Parede", "Uma parede de pedra se ergue para bloquear projéteis que vêm na direção do conjurador."],
      ] as const
    ).flatMap(([page, phrase, effect, grade, parts, description]) =>
      section(
        "Magia",
        page,
        [
          [
            `${phrase} · ${effect}`,
            `${description}\n\n**${phrase}** — ${parts}.\n\nComplexidade ${grades[grade]} para esta intenção. Custo base de ${costs[grade]} de Estresse (p. 120).`,
          ],
        ],
        grades[grade],
      ),
    ),
    ...manuscripts.flatMap(([name, path, actions, objects, traits], i) =>
      section("Manuscrito", 90 + i * 2, [
        [
          name,
          `Sugestão inicial de ${path}. Funções ${actions}, Objetos ${objects} e Características ${traits}. As escolhas podem variar dentro do manuscrito.`,
        ],
      ]),
    ),
    ...moduleSection("Familiar", 8, [
      [
        "Pacto",
        "Mantenha um único Familiar. Os dois se localizam e se comunicam mentalmente. Conjurar por ele soma 1 de Estresse. Atingir um através do outro soma 2.",
      ],
      [
        "Ficha do Familiar",
        "Começa com Corpo, Mente e Alma 1, limites de 2 Ferimentos e 2 de Estresse e Complexidade até Regular. Ao morrer, a alma retorna ao Pactário.",
      ],
    ]),
    ...moduleSection("Familiar", 11, [
      [
        "Força do Pacto",
        "Comece com 3 aptidões na Força 1. Cada avanço narrativo concede mais uma, até 6 na Força 4.",
      ],
    ]),
    ...moduleSection("Familiar", 9, [
      [
        "Comando",
        "Em combate, use Interagir com o Ambiente para que o Familiar se mova ou execute uma ação imediatamente.",
      ],
    ]),
    ...moduleSection(
      "Familiar",
      9,
      [
        [
          "Grimório compartilhado",
          "Ensine ao Familiar uma Função, um Objeto e uma Característica que você conhece. Ele pode conjurar com essas partículas.",
        ],
        ["Golpe simples", "Ataque desarmado a até 1 m com Corpo como bônus extraordinário. Causa 1 Ferimento."],
        [
          "Corpo fechado",
          "Magias e outros efeitos mágicos dirigidos ao Familiar não alcançam o Pactário por meio do vínculo.",
        ],
        ["Presença calmante", "Uma vez por dia, o Familiar alivia 3 pontos de Estresse do Pactário."],
        [
          "Extensão de sentidos",
          "Concentrem-se para compartilhar percepções. Ultrapassar 10 minutos por dia gera 1 de Estresse.",
        ],
        [
          "Reinvocação espontânea",
          "O Familiar recupera o corpo 3 dias depois de morrer e retornar à alma do Pactário.",
        ],
      ],
      "Aptidão",
    ),
    ...moduleSection(
      "Familiar",
      10,
      [
        ["Familiar totêmico", "Com Força do Pacto 3 ou 4, o Familiar serve ao Pactário como Totem de Rank 2."],
        ["Fala", "O Familiar se expressa sozinho em todos os idiomas conhecidos pelo Pactário."],
        ["Voo", "O Familiar pode se manter suspenso ou se deslocar pelo ar."],
        ["Fôlego sem fim", "O Familiar consegue sobreviver sem respirar."],
        [
          "Resistência elemental",
          "Escolha fogo, gelo, veneno, ácido ou eletricidade. O Familiar ignora Ferimentos da fonte escolhida.",
        ],
        ["Robustez", "Some 2 ao limite de Ferimentos do Familiar, passando de 2 para 4."],
        [
          "Treinado",
          "Aumente Corpo, Mente ou Alma do Familiar em 2. Repita se desejar, respeitando o teto de 5 por atributo.",
        ],
      ],
      "Aptidão",
    ),
    ...moduleSection("Proeza", 41, [
      [
        "Proeza física",
        "Use Corpo para uma tarefa motora. Se houver teste, escolha os Rudimentos treinados e role 2d6 + Corpo.",
      ],
      [
        "Proeza mental",
        "Use Mente para interpretar pistas, persuadir ou investigar. Quando necessário, teste 2d6 + Mente.",
      ],
      [
        "Proeza mágica",
        "Use Alma em ações sobrenaturais. Conjurar sempre conta como Proeza mágica e segue as regras próprias de magia.",
      ],
    ]),
    ...moduleSection("Proeza", 47, [
      [
        "Proeza composta",
        "Combine tipos em uma ação e escolha um atributo pertinente. Use a maior Complexidade uma vez e some 1 de Estresse. Uma ação Regular com outra Difícil gera 3 no total.",
      ],
      [
        "Aprender Rudimentos",
        "Comece com dois. Troque uma Função ou um Objeto junto com uma Característica por mais um. Na progressão, pode abrir mão das novas partículas ou habilidades para aprender um Rudimento.",
      ],
    ]),
    ...moduleSection(
      "Prática",
      47,
      [
        [
          "Proezas Práticas",
          "No módulo de Proezas, pode usar Corpo para definir a Complexidade máxima das Proezas físicas no lugar de Mente.",
        ],
      ],
      "Módulos",
    ),
    ...moduleSection("Rudimento", 42, [
      ["Expressão", "Use voz, postura ou gestos para convencer, provocar, distrair ou acalmar alguém."],
      ["Furtividade", "Controle passos, presença e ruídos ao se deslocar ou manipular algo sem chamar atenção."],
      ["Improviso", "Tire proveito de algo à mão, como uma cortina para bloquear a visão de um perseguidor."],
      ["Instinto", "Perceba perigo por reflexos e sinais físicos, como vibrações ou movimentos inesperados."],
      [
        "Mobilidade",
        "Controle o deslocamento do corpo ao correr, escalar, desviar ou atravessar uma passagem estreita.",
      ],
      ["Potência", "Aplique força direta para romper uma barreira, erguer peso ou empurrar um adversário."],
      ["Precisão", "Coordene movimentos finos ao ajustar um mecanismo ou atingir um ponto exato."],
      ["Raciocínio", "Organize pistas e deduza relações para resolver problemas sem depender de estudo formal."],
      ["Técnica", "Aplique um método aprendido, como usar uma alavanca ou ajustar a postura de luta."],
      ["Vigor", "Resista à dor, ao clima hostil ou ao desgaste de esforços prolongados."],
    ]),
    ...creatures.flatMap(([name, page, stats, wounds, stress, grade, meters, speech]) =>
      section(
        "Criatura",
        page,
        [
          [
            name,
            `${name} tem Corpo/Mente/Alma ${stats}. Limites de ${wounds} Ferimentos e ${stress} de Estresse. Complexidade até ${grade}. Movimento de ${meters} m. ${speech ? "Consegue se comunicar." : "Sem comunicação."}`,
          ],
        ],
        "Ficha base",
      ),
    ),
    ...section(
      "Criatura",
      160,
      [
        [
          "Corpo Seco",
          "Morto vivo avançado com resistência fantástica e imunidade a veneno. Espalha sua maldição pelo toque e usa Pancada Pesada, Grito Fúnebre e Toque Arrepiante.",
        ],
        [
          "Curupira",
          "Fera intermediária das florestas. Escala, confunde rastreadores com Pés Virados e possui imunidade ígnea. Usa Pancada Pesada, Constringir e Explosão Elemental.",
        ],
      ],
      "Exemplo",
    ),
    ...section("Orador", 203, [
      [
        "Elementalista",
        "Humanoide fantástico simples. Invoca elementos e flora com as Características Água, Fogo e Pedra.",
      ],
      [
        "Guerreiro mágico",
        "Humanoide fantástico simples. Empodera pessoas ou objetos inanimados com Armas, Força e Corpo.",
      ],
      [
        "Necromante",
        "Humanoide fantástico simples. Enfraquece pessoas e cadáveres com Corpo, Emoção e Necrótico.",
      ],
      [
        "Encantriz",
        "Humanoide fantástico simples. Controla o abstrato e a informação com pensamento, emoção e visão.",
      ],
    ]),
    ...creatureAbilities(),
  ];
}

function creatureAbilities() {
  return [
    ...section("Aptidão", 161, [
      [
        "Ser Fantástico",
        "Sem Totem ou Santuário, permanece no Mundano por Corpo minutos. Ao retornar, sofre 2 Ferimentos até o limite e eleva o Estresse ao limite se estiver abaixo.",
      ],
      [
        "Comunicação de intenção",
        "Entende Mundanos de qualquer idioma pela intenção, mas eles não a compreendem de volta.",
      ],
      ["Bruto", "Reduz em 1 os Ferimentos recebidos de qualquer fonte."],
      ["Escalador", "Escala qualquer superfície com seu deslocamento normal."],
      ["Nado", "Nada com a mesma velocidade que usa em terra."],
      [
        "Habitat natural",
        "Escolha floresta, montanha, água, deserto ou caverna. Nesse ambiente, ganhe +1 em todos os testes.",
      ],
      ["Pés virados", "Seguir as pegadas invertidas exige Sobrevivência contra dificuldade 12."],
      ["Resistência fantástica", "Some +2 em testes contestados contra efeitos mágicos."],
      ["Combatente", "Ao montar a ficha, escolha Corpo, Mente ou Alma para somar às rolagens de ataque."],
      ["Orador", "Conjura com 1 a 3 Funções, 2 a 4 Objetos, 3 a 5 Características e todos os Complementos."],
      ["Estudioso", "Conhece a linguagem dos Mundanos e consegue conversar com eles nos dois mundos."],
      [
        "Ninho",
        "Escolha um refúgio isolado de até 200 m². Dentro dele, some +1 aos testes e trate todo descanso como Completo.",
      ],
    ]),
    ...section("Aptidão", 162, [
      [
        "Imunidade elemental",
        "Ignore efeitos e Ferimentos do elemento escolhido entre fogo, gelo, eletricidade, ácido e veneno.",
      ],
      [
        "Suscetibilidade elemental",
        "Escolha fogo, gelo, eletricidade, ácido ou veneno. Essa fonte causa 1 Ferimento extra.",
      ],
      ["Flutuante", "Mantém-se suspensa e pode se deslocar flutuando."],
      [
        "Manifestação amigável",
        "No fim do turno, cada outro aliado a até 2 m recupera 1 Ferimento. A criatura sofre 1 por ponto recuperado.",
      ],
      ["Instável", "Ao atingir o limite de Ferimentos, explode e causa 1 Ferimento a todos a até 2 m."],
      ["Frágil", "Sofre 1 Ferimento extra de qualquer fonte externa."],
      [
        "Morto vivo",
        "Sobrevive acima do limite de Ferimentos com −1 nas rolagens, salvo se queimar por completo ou perder a cabeça.",
      ],
      [
        "Toque amaldiçoado",
        "O contato com a pele pode transmitir doenças, maldições e condições sobrenaturais da criatura.",
      ],
      ["Mordida infecciosa", "A mordida pode passar à vítima doenças ou maldições da criatura."],
      [
        "Presença contaminante",
        "Quem chegar a até 10 m pode contrair doenças ou condições sobrenaturais da criatura.",
      ],
      [
        "Maldição do morto vivo",
        "Uma hora após morrer, o alvo retorna como morto vivo simples e conserva a maldição.",
      ],
      [
        "Horda",
        "Pelo menos 15 mortos vivos a até 50 m entre si formam uma horda. Com 50, surge um Santuário Espontâneo de Rank 5.",
      ],
      [
        "Licantropia",
        "Na lua cheia, transforma-se em lobisomem, uma fera intermediária sem controle que ataca até aliados. Volta ao normal ao amanhecer.",
      ],
      [
        "Rompante emocional",
        "Um licantropo também pode se transformar sob forte tensão emocional. A forma dura até o amanhecer.",
      ],
      [
        "Devoto lunar",
        "Sob a luz da lua cheia, receba +1 em testes e os efeitos de um Santuário Espontâneo de Rank 1.",
      ],
    ]),
    ...section("Aptidão", 163, [
      ["Predador ágil", "Uma vez por rodada, emende outro ataque desarmado após o primeiro."],
      [
        "Atrás do espelho",
        "Vive em um plano isolado. Ao aparecer em um espelho pode afetar o que ele reflete. Só fica vulnerável nessa manifestação e apenas a efeitos mentais ou espirituais.",
      ],
      [
        "Possessão espelhada",
        "Após olhar o espelho por mais de 5 minutos, quem falhar em Mente contra Alma fica sob controle da entidade, inclusive para conjurar. Um alvo por vez, até quebrar o espelho ou a entidade desistir.",
      ],
      [
        "Presença aterradora",
        "Oponentes acumulam 1 de Estresse extra ao tentar atingir diretamente a criatura com magia.",
      ],
      ["Invisibilidade sutil", "Enquanto ficar imóvel, pode se ocultar da visão a olho nu."],
      [
        "Telepatia",
        "Converse mentalmente a até 30 m com seres capazes de comunicação e Mente 1 ou mais, mesmo sem idioma comum.",
      ],
      ["Metamorfo", "Muda ossos, pele e altura em até 1 m, preservando a quantidade de membros."],
      [
        "Alimento psíquico",
        "Após 1 hora de alimentação, a vítima incapacitada perde 1 de Mente ou morre se já tiver zero. Descanso Completo com Tratamento Médico recupera 1 ponto.",
      ],
    ]),
    ...section("Aptidão", 164, [
      ["Feito de fogo", "O contato corporal causa 1 Ferimento, inclusive em ataques desarmados de qualquer lado."],
      [
        "Fogo intenso",
        "Incendeia objetos pequenos e secos em 1 minuto. Quem iniciar o turno a até 5 m sofre 1 Ferimento.",
      ],
      [
        "Feito de água",
        "Após ataque desarmado com Defesa Ineficaz, Interagir com o Ambiente prende o alvo. Ele acumula 1 de Estresse por fim de turno e pode interagir para escapar em disputa de Corpo.",
      ],
      ["Borrasca", "Cria e controla gelo. Criaturas a até 10 m perdem 3 m de movimento."],
      ["Feito de terra", "Aumente o limite de Ferimentos em 1 e reduza cada dano recebido em 1 Ferimento."],
      [
        "Tremores",
        "Ao se mover, derruba quem falhar em Corpo contra dificuldade 10 a até 5 m. Levantar exige Interagir com o Ambiente.",
      ],
      [
        "Feita de ar",
        "Ganha 5 m de deslocamento, voa na mesma velocidade, atravessa frestas e escapa de restrições físicas.",
      ],
      ["Tempestuoso", "Produz e controla eletricidade. Acrescenta 1 Ferimento aos ataques desarmados."],
      [
        "Criado por encantamento",
        "No Mundano, só age ou se move em Santuário ou tocando um Totem ou seu portador.",
      ],
      [
        "Apenas corpo",
        "Exige Mente e Alma zero. Efeitos dirigidos a qualquer uma delas falham contra essa criatura.",
      ],
    ]),
    ...section("Aptidão", 165, [
      [
        "Desígnios",
        "Segue a última ordem do criador ou de quem ele autorizar até ser destruída ou receber nova ordem.",
      ],
      ["Voo", "A criatura voa usando a distância de seu movimento natural."],
      [
        "Intangível",
        "Atravessa matéria sem encantamento e evita dano por contato. Interagir exige se tornar tangível. Atacar sem arma suspende a proteção até o próximo turno.",
      ],
      [
        "Intangibilidade momentânea",
        "Atravesse matéria por instantes. Atravessar outra criatura causa a ela 1 Ferimento e 1 de Estresse, uma vez por turno por alvo.",
      ],
      ["Aparar", "Eleve em 2 a dificuldade de acertar a criatura com ataques sem magia."],
      ["Venenosa", "O veneno na pele causa 1 Ferimento por contato ou ataque desarmado."],
      [
        "Veneno incapacitante",
        "Quem sofrer Ferimentos pelo veneno testa Corpo contra 8. Se falhar, no próximo turno só pode se mover e interagir com o ambiente.",
      ],
      [
        "Aroma inebriante",
        "Com o odor intensificado, quem respira a até 15 m acumula 1 de Estresse no início de cada turno.",
      ],
      ["Brotamento", "Ao se mover, pode murchar e brotar novamente a até 10 m do ponto inicial."],
      [
        "Telecinesia",
        "Fora de combate, mova uma pessoa ou objeto visível de até 300 kg a até 30 m. Use Mente nos testes.",
      ],
    ]),
    ...section("Ataque", 167, [
      ["Pancada", "Golpe desarmado a até 1 m. Defesa Ineficaz causa 1 Ferimento."],
      ["Pancada pesada", "Golpe desarmado a até 1 m. Defesa Ineficaz causa 2 Ferimentos."],
      ["Mordida", "Morda sem arma a até 1 m. Defesa Ineficaz causa 2 Ferimentos."],
      ["Mordida pesada", "Morda sem arma a até 1 m. Defesa Ineficaz causa 3 Ferimentos."],
      ["Arma branca", "Ataque com arma branca a até 2 m. Defesa Ineficaz causa 3 Ferimentos."],
      ["Arma de fogo", "Dispare a até 10 m. Defesa Ineficaz causa 3 Ferimentos."],
      ["Arma de fogo pesada", "Dispare a até 10 m. Defesa Ineficaz causa 4 Ferimentos."],
      [
        "Constringir",
        "Ataque desarmado a até 1 m. Defesa Ineficaz causa 2 Ferimentos. Prenda um único alvo, que sofre mais 1 no início dos turnos do agressor e só pode interagir para escapar em disputa de Corpo.",
      ],
    ]),
    ...section("Ataque", 168, [
      [
        "Grito fúnebre",
        "Atinge ouvintes a até 30 m. Defesa Ineficaz causa 2 Ferimentos. Até o fim do próximo turno, ficam surdos e acumulam 1 de Estresse extra por magia.",
      ],
      [
        "Telecinesia",
        "Como ataque ou interação, arremesse um objeto de até 300 kg contra alvo visível. Defesa Ineficaz causa 3 Ferimentos.",
      ],
      [
        "Explosão mental",
        "Ataque a até 15 m. Defesa Ineficaz causa 2 Ferimentos, mais 2 se o alvo excedeu o limite de Estresse.",
      ],
      [
        "Incitar",
        "Como ataque ou interação, force alvo visível a testar Mente contra 11. Sucesso gera 1 de Estresse. Falha gera 2 e impede interações até o fim do próximo turno. Dormindo ou incapacitado, falha automaticamente.",
      ],
      [
        "Abduzir",
        "Acumule 2 de Estresse para levar ao ninho uma criatura tocada, incapacitada e acima do limite de Estresse.",
      ],
      [
        "Possessão",
        "Toque um ser vivo. Se ele falhar em Corpo contra Alma, controle seus movimentos e habilidades, exceto conjuração. Ele pode interagir para repetir a disputa.",
      ],
      [
        "Toque arrepiante",
        "Ataque desarmado a até 1 m. Defesa Ineficaz causa 1 Ferimento. O alvo também acumula 3 de Estresse.",
      ],
      [
        "Enervar",
        "Ataque desarmado a até 10 m. Defesa Ineficaz causa 2 Ferimentos. O alvo acumula Estresse igual à Alma do atacante mais 1.",
      ],
      [
        "Golpe de raízes",
        "Ataque desarmado a até 15 m com raízes próximas. Defesa Ineficaz causa 2 Ferimentos. O alvo imobilizado pode interagir e vencer uma disputa de Corpo para escapar.",
      ],
      [
        "Explosão elemental",
        "Em 5 m ao redor, teste Corpo contra 13. Defesa Ineficaz causa 3 Ferimentos por fogo, gelo, ácido, eletricidade ou veneno.",
      ],
    ]),
  ];
}
