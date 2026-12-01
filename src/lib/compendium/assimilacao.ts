import type { AssimilacaoMutationCategory } from "@/lib/systems/assimilacao";

export interface AssimilacaoTraitCatalogEntry {
  id: string;
  name: string;
  cost: number;
  requirement: string;
  description: string;
}

export interface AssimilacaoMutationCatalogEntry {
  id: string;
  name: string;
  cardCode: string;
  category: AssimilacaoMutationCategory;
  description: string;
  levelOne: string;
}

export const ASSIMILACAO_TRAITS_CATALOG: AssimilacaoTraitCatalogEntry[] = [
  {
    "id": "agricultor",
    "name": "Agricultor",
    "cost": 1,
    "requirement": "Geografia 1+",
    "description": "Em todas as Jogadas do(a) Infectado(a) oriundas de questões agrárias ou biológicas acerca da vida vegetal comumente cultivadas pelo ser humano, como identificação de grãos, frutos, vegetais, mudas ou pragas agrícolas, o(a) Infectado(a) ganha um A adicional."
  },
  {
    "id": "cavaleiro",
    "name": "Cavaleiro",
    "cost": 1,
    "requirement": "",
    "description": "Todos os testes para conduzir animais de montaria podem transformar uma B em A em seu resultado."
  },
  {
    "id": "est-gio-avan-ado",
    "name": "Estágio Avançado",
    "cost": 1,
    "requirement": "",
    "description": "Esta Característica só pode ser selecionada na criação da Ficha inicial do(a) Infectado(a). Aumenta em 1 o E Nível de Assimilação inicial, reduzindo consequentemente em 1 o D Nível de Determinação. O(a) Assimilador(a) deve aprovar o uso desta Característica e, se o fizer, conduzir a rolagem de dados e a escolha de Assimilações adicionais (ver “Evoluindo e Assimilando” – pag. 124)."
  },
  {
    "id": "investigador-da-assimila-o",
    "name": "Investigador Da Assimilação",
    "cost": 1,
    "requirement": "Biologia 1+",
    "description": "Em todo teste relacionado ao entendimento sobre o funcionamento da Assimilação, o(a) Infectado(a) pode transformar uma B em um A."
  },
  {
    "id": "pegada-forte",
    "name": "Pegada Forte",
    "cost": 1,
    "requirement": "Potência 2+",
    "description": "Todos os testes do(a) Infectado(a) envolvendo firmeza para se segurar em algo ou não deixar que uma pessoa ou objeto escape das suas mãos permitem transformar uma B em um A em seu resultado."
  },
  {
    "id": "piloto",
    "name": "Piloto",
    "cost": 1,
    "requirement": "",
    "description": "Todos os testes para condução de veículos permitem transformar uma B em um A em seu resultado."
  },
  {
    "id": "punhos-de-ferro",
    "name": "Punhos De Ferro",
    "cost": 1,
    "requirement": "Potência 2+ e Resolução 2+",
    "description": "Quando usar um dPonto de Determinação para manter um dado adicional realizando ações relacionadas a combate desarmado, o(a) Infectado(a) adicionalmente pode transformar uma B em um A."
  },
  {
    "id": "saque-r-pido",
    "name": "Saque Rápido",
    "cost": 1,
    "requirement": "Reação 2+",
    "description": "O(a) Infectado(a) não gasta B para sacar ou guardar um Equipamento, mesmo quando em Conflito."
  },
  {
    "id": "sono-leve",
    "name": "Sono Leve",
    "cost": 1,
    "requirement": "",
    "description": "Esta característica permite ao(à) Infectado(a) fazer um teste de Percepção para não ser surpreendido(a) quando está dormindo."
  },
  {
    "id": "trato-com-animais",
    "name": "Trato Com Animais",
    "cost": 1,
    "requirement": "Influência 2+",
    "description": "Sempre que o(a) Infectado(a) fizer alguma jogada para influenciar amistosamente o comportamento de um ou mais animais pode transformar uma B em um A em seu resultado."
  },
  {
    "id": "viajado",
    "name": "Viajado",
    "cost": 1,
    "requirement": "",
    "description": "Todas as jogadas do(a) Infectado(a) que envolvem o contato com outras culturas e outros povos permitem anular uma C no resultado."
  },
  {
    "id": "antecedente-marcante",
    "name": "Antecedente Marcante",
    "cost": 2,
    "requirement": "",
    "description": "Quando o(a) Infectado(a) ativar o seu Evento Marcante adicione um 1 na rolagem, sem alterar a quantidade de dados mantidos."
  },
  {
    "id": "apar-ncia-inofensiva",
    "name": "Aparência Inofensiva",
    "cost": 2,
    "requirement": "Influência 2+",
    "description": "Em seu teste em Conflito, o(a) Infectado(a) pode gastar B ou A para aumentar o custo das ativações de Ameaças do(a) Assimilador(a) que o(a) tenham como alvo durante o próximo turno. Cada B e A usados, aumentam em uma B e uma C os custos das Ativações respectivamente."
  },
  {
    "id": "artes-marciais",
    "name": "Artes Marciais",
    "cost": 2,
    "requirement": "Atletismo 2+ e Reação 2+",
    "description": "Todo teste do(a) Infectado(a) que envolva diretamente práticas de artes marciais (seja aplicando golpes ou se defendendo deles) permite remover uma C no resultado das jogadas do(a) Infectado(a)."
  },
  {
    "id": "aten-o-redobrada",
    "name": "Atenção Redobrada",
    "cost": 2,
    "requirement": "Percepção 2+",
    "description": "Sempre que um(a) Infectado(a) precisa reagir a um perigo súbito, como uma pedra caindo sobre si, uma armadilha, um ataque surpresa ou outro tipo de emboscada, pode transformar um número de B em A equivalente até o seu valor em Reação."
  },
  {
    "id": "atirador-astuto",
    "name": "Atirador Astuto",
    "cost": 2,
    "requirement": "Furtividade 2+",
    "description": "Em ações que testem sua pontaria para fazer um ataque, desde que esteja protegido(a) por uma cobertura onde consiga se esconder, o(a) Infectado(a) pode transformar uma B em um A."
  },
  {
    "id": "batedor",
    "name": "Batedor",
    "cost": 2,
    "requirement": "Geografia 2+",
    "description": "O(a) Infectado(a) é capaz de explorar a Região na metade do tempo e consegue encontrar um marco geográfico arbitrado pelo(a) Assimilador(a) caso tenha êxito em teste de Geografia ou Sobrevivência."
  },
  {
    "id": "disciplinado",
    "name": "Disciplinado",
    "cost": 2,
    "requirement": "",
    "description": "Desde que não seja atacado(a) ou perturbado(a) por um elemento externo em uma ação fora de Conflito, pode ignorar uma C no resultado do teste contanto que a faça com calma e leve o dobro do tempo para realizá-lo."
  },
  {
    "id": "dissimulado",
    "name": "Dissimulado",
    "cost": 2,
    "requirement": "Influência 2+ e Expressão ou Furtividade 1+",
    "description": "O(a) Infectado(a) tem facilidade para se passar por um(a) residente de um outro Refúgio, desde que tenha acesso ao vestuário local, se obtiver êxito em um teste de Influência e Expressão ou Influência e Furtividade, a depender da situação. Quanto menor o Refúgio infiltrado, mais sucessos serão necessários no teste."
  },
  {
    "id": "escaldado",
    "name": "Escaldado",
    "cost": 2,
    "requirement": "Sagacidade 2+",
    "description": "Quando o(a) Infectado(a) realiza testes de Percepção para perceber segundas intenções, pode transformar uma B em um A por teste. Vale lembrar que quem pede esse tipo de teste é o(a) Assimilador(a) e não o(a) jogador(a)."
  },
  {
    "id": "frugal",
    "name": "Frugal",
    "cost": 2,
    "requirement": "",
    "description": "A não ser que possua uma Assimilação que diga o contrário, o(a) Infectado(a) necessita de menos água e alimento que o normal, podendo ficar o dobro do tempo sem os mesmos até sofrer alguma penalidade pela falta. Caso adquira alguma Assimilação que exija o dobro de consumo de recursos, o(a) Infectado(a) passa a necessitar do regular, equilibre essa Característica com outras desvantagens."
  },
  {
    "id": "intimidador",
    "name": "Intimidador",
    "cost": 2,
    "requirement": "",
    "description": "Em todos os testes para intimidar alguém, o(a) Infectado(a) pode gastar um Ponto de Determinação d para substituir a quantidade de dados de Expressão pelo valor de um Instinto que deve ser aprovado pelo(a) Assimilador(a) para a ação. Esta característica não muda o tipo de dado rolado, somente a quantidade."
  },
  {
    "id": "m-os-leves",
    "name": "Mãos-Leves",
    "cost": 2,
    "requirement": "Reação 2+ e Furtividade 2+",
    "description": "Sempre que o(a) Infectado(a) fizer alguma jogada para roubar ou ocultar objetos à vista das pessoas, pode adicionar uma B ao resultado."
  },
  {
    "id": "mem-ria-afiada",
    "name": "Memória Afiada",
    "cost": 2,
    "requirement": "Sagacidade 2+",
    "description": "Todos os testes do(a) Infectado(a) que tenham relação com a lembrança de alguma informação garantem a ele um A em seus resultados."
  },
  {
    "id": "presen-a-encantadora",
    "name": "Presença Encantadora",
    "cost": 2,
    "requirement": "Influência 3+",
    "description": "O(a) Infectado(a) pode gastar um Ponto de Determinação d antes de rolar os dados para anular todas as C do resultado do teste em interações sociais."
  },
  {
    "id": "rel-quia",
    "name": "Relíquia",
    "cost": 2,
    "requirement": "",
    "description": "O Artefato inicial do(a) Infectado(a) é um item valioso que ele sempre carrega consigo. Ele não é limitado pelo nível de Escassez arbitrado pelo(a) Assimilador(a) na construção do(a) Infectado(a) e pode ser consertado mesmo quando chega ao nível de qualidade Quebrado, porém guarda vínculo emocional com o(a) Infectado(a) e sua perda causaria perda de um dPonto de Determinação."
  },
  {
    "id": "sacrif-cio-heroico",
    "name": "Sacrifício Heroico",
    "cost": 2,
    "requirement": "",
    "description": "Ao(à) Infectado(a) é permitido sofrer todo o dano no lugar de um aliado próximo, uma vez por sessão de jogo."
  },
  {
    "id": "sentido-agu-ado",
    "name": "[Sentido] Aguçado",
    "cost": 2,
    "requirement": "Percepção 2+",
    "description": "O(a) jogador(a) deve escolher um dos sentidos visão, audição, tato, paladar e olfato - e todo teste de Percepção para identificar algo com o sentido escolhido permite adicionar um A ao resultado."
  },
  {
    "id": "companheiro-animal",
    "name": "Companheiro Animal",
    "cost": 3,
    "requirement": "Sobrevivência 1+",
    "description": "O(a) Infectado(a) é acompanhado por um animal de pequeno ou médio porte (como um cão, rato ou pássaro) que pode o auxiliá-la quando possível. Quando seu animal o ajuda a realizar uma ação, ele adiciona uma B ao resultado do teste."
  },
  {
    "id": "construtor",
    "name": "Construtor",
    "cost": 3,
    "requirement": "Engenharia 3+",
    "description": "O(a) Infectado(a) tem conhecimento para realizar Construções de forma mais eficiente, sem necessidade de testes de Engenharia semanais para obter pontos de obra (pag. 104)."
  },
  {
    "id": "contra-ataque",
    "name": "Contra-Ataque",
    "cost": 3,
    "requirement": "Reação 2+",
    "description": "Após sofrer um ataque em Conflito, o próximo teste do(a) Infectado(a) para Neutralizar aquela Ameaça adiciona um A ao resultado."
  },
  {
    "id": "corpo-grande",
    "name": "Corpo Grande",
    "cost": 3,
    "requirement": "Atletismo 2+",
    "description": "Todos os testes de Resolução do(a) Infectado(a) que estejam relacionados com resistência física podem ser realizados com Potência. Não afeta os testes mentais ou emocionais de Resolução."
  },
  {
    "id": "determina-o-inabal-vel",
    "name": "Determinação Inabalável",
    "cost": 3,
    "requirement": "Resolução 3+",
    "description": "Todos os testes relacionados ao Propósito do(a) Infectado(a) permitem transformar uma B em um A no resultado."
  },
  {
    "id": "esquiva-precisa",
    "name": "Esquiva Precisa",
    "cost": 3,
    "requirement": "Reação 2+",
    "description": "O(a) Infectado(a) pode investir um ou mais A do resultado de sua Ação para que ataques contra si sofram a mesma quantidade de P até seja paga ou que se encerre o Conflito."
  },
  {
    "id": "gambiarra",
    "name": "Gambiarra",
    "cost": 3,
    "requirement": "Sagacidade 2+",
    "description": "O(a) Infectado(a) pode mudar Características de Artefatos (pag. 97), o que não é possível fazer sem essa Característica."
  },
  {
    "id": "inabal-vel",
    "name": "Inabalável",
    "cost": 3,
    "requirement": "Resolução 3+",
    "description": "Todos os testes do(a) Infectado(a) de resistência mental e emocional que poderiam abalá-la garantem que as B em seu resultado possam ser transformadas em A uma quantidade de vezes até o seu valor de Resolução por sessão de jogo."
  },
  {
    "id": "olhar-minucioso",
    "name": "Olhar Minucioso",
    "cost": 3,
    "requirement": "Percepção 2+",
    "description": "Todas as jogadas de Percepção ou Sagacidade para encontrar algo novo que esteja escondido ou oculto pode adicionar um A em seus resultados para investigar."
  },
  {
    "id": "orienta-o",
    "name": "Orientação",
    "cost": 3,
    "requirement": "Geografia ou Sobrevivência 2+",
    "description": "O(a) Infectado(a) dificilmente se perde, portanto todo teste de Geografia ou Sobrevivência para recuperar um rastro ou ter ciência da sua localização permite adicionar uma B no seu resultado."
  },
  {
    "id": "parkour",
    "name": "Parkour",
    "cost": 3,
    "requirement": "Reação 2+",
    "description": "Sempre que o(a) Infectado(a) realizar testes de escalada, equilíbrio, saltos, corridas curtas, acrobacias ou passar por lugares apertados, permite adicionar uma B ao resultado."
  },
  {
    "id": "primeiros-socorros",
    "name": "Primeiros Socorros",
    "cost": 3,
    "requirement": "Medicina 2+",
    "description": "Sempre que o(a) Infectado(a) realizar jogadas que tenham como objetivo auxiliar nos cuidados de ferimentos e doenças, adiciona um A em seu resultado."
  },
  {
    "id": "racional",
    "name": "Racional",
    "cost": 3,
    "requirement": "Erudição 2+",
    "description": "Todos os testes de Resolução do(a) Infectado(a) que estejam relacionados com resistência mental podem ser realizados com Sagacidade. Não afeta os testes físicos de Resolução."
  },
  {
    "id": "recupera-o-r-pida",
    "name": "Recuperação Rápida",
    "cost": 3,
    "requirement": "Resolução 2+",
    "description": "Toda vez que o(a) Infectado(a) ativa a Recuperação (pag. 67) sua Saúde aumenta em dois pontos adicionais."
  },
  {
    "id": "resiliente",
    "name": "Resiliente",
    "cost": 3,
    "requirement": "Assimilação 2+",
    "description": "Uma vez por Conflito, ao sofrer dano, o(a) Infectado(a) pode gastar Pontos de Assimilaçãoe para reduzir o dano sofrido proporcionalmente ao número de Pontos gastos."
  },
  {
    "id": "vaso-ruim",
    "name": "Vaso Ruim",
    "cost": 3,
    "requirement": "Resolução 2+",
    "description": "O(a) Infectado(a) anula uma primeira ativação que levaria à sua morte. Esta característica só poderá ser usada novamente depois que o(a) Infectado(a) cumprir uma Clareza de Propósito (pag. 62)."
  },
  {
    "id": "her-i-local",
    "name": "Herói Local",
    "cost": 4,
    "requirement": "Influência 3+",
    "description": "O(a) Infectado(a) é conhecido por um ato heroico que mudou sua história e contribuiu com a comunidade. Uma vez por arco de história, pode gastar seu uso de Evento Marcante para evitar que o Refúgio sofra perda de um nível de Moral (pag. 103)."
  },
  {
    "id": "macgyver",
    "name": "MacGyver",
    "cost": 4,
    "requirement": "Sagacidade 2+ e Manufaturas 2+",
    "description": "Uma vez por sessão de jogo, o(a) Infectado(a) pode construir um Artefato com a característica Improvisado (pag. 97) e outra característica de equipamento de categoria 1 à sua escolha, usando apenas uma coleção de componentes materiais tirados de onde menos se espera. Este Artefato perdura até o final da cena."
  },
  {
    "id": "suporte",
    "name": "Suporte",
    "cost": 4,
    "requirement": "Influência 2+ e Reação 2+",
    "description": "Sempre que usar a ação Ajudar Aliado para transferir A a outros Infectados, adicione um A a mais."
  },
  {
    "id": "mira-fatal",
    "name": "Mira Fatal",
    "cost": 5,
    "requirement": "Armas 3+ e Percepção ou Reação 3+",
    "description": "Em testes de ataque que dependem de pontaria, o(a) Infectado(a) pode gastar 2 Pontos de Determinação d para dobrar o número de A investidos em Neutralização de Ameaça."
  },
  {
    "id": "motivar-aliado",
    "name": "Motivar Aliado",
    "cost": 5,
    "requirement": "Expressão 3+",
    "description": "Sempre que usar a ação Apoiar Aliado, cada B anula CC do mesmo aliado alvo. Esta característica pode ser ativada uma quantidade de vezes igual ao seu total de Influência por sessão de jogo."
  }
];

export const ASSIMILACAO_MUTATIONS_CATALOG: AssimilacaoMutationCatalogEntry[] = [
  {
    "id": "assimila-o-sensitiva",
    "name": "Assimilação Sensitiva",
    "cardCode": "A♥",
    "category": "evolutiva",
    "description": "O(a) Infectado(a) desenvolve uma percepção intuitiva para criaturas assimiladas e eventos futuros, navegando pelas tensões do ambiente usando o sexto sentido.",
    "levelOne": "Sensibilidade Gasta um d para sentir a presença de criaturas assimiladas em até 30 metros pelo restante da cena."
  },
  {
    "id": "assimila-o-reativa",
    "name": "Assimilação Reativa",
    "cardCode": "2♥",
    "category": "evolutiva",
    "description": "Os reflexos do(a) Infectado(a) se tornam cada vez mais precisos, reagindo de forma instintiva e assertiva a perigos ou situações inusitadas.",
    "levelOne": "Ligeiro Recebe um ponto em Reação – pode ultrapassar o limite máximo."
  },
  {
    "id": "assimila-o-sensorial",
    "name": "Assimilação Sensorial",
    "cardCode": "3♥",
    "category": "evolutiva",
    "description": "Os sentidos do(a) Infectado(a) atingem níveis extraordinários, captando detalhes sutis com precisão.",
    "levelOne": "Perceptivo Recebe um ponto em Percepção – pode ultrapassar o limite máximo."
  },
  {
    "id": "assimila-o-vigorosa",
    "name": "Assimilação Vigorosa",
    "cardCode": "4♥",
    "category": "evolutiva",
    "description": "A resiliência física e mental do(a) Infectado(a) é reforçada. Corpo e mente são capazes de resistir a pressões e traumas.",
    "levelOne": "Resoluto Recebe um ponto em Resolução – pode ultrapassar o limite máximo."
  },
  {
    "id": "assimila-o-persuasiva",
    "name": "Assimilação Persuasiva",
    "cardCode": "5♥",
    "category": "evolutiva",
    "description": "O carisma e a influência do(a) Infectado(a) se ampliam de forma sensível, facilitando a comunicação e o convencimento, além de ampliar seu magnetismo e sua autoridade.",
    "levelOne": "Influente Recebe um ponto em Influência – pode ultrapassar o limite máximo."
  },
  {
    "id": "assimila-o-brutal",
    "name": "Assimilação Brutal",
    "cardCode": "6♥",
    "category": "evolutiva",
    "description": "A capacidade do(a) Infectado(a) em empregar força bruta e gerar aceleração é aumentada, alcançando proeza física sobre-humana.",
    "levelOne": "Forte Recebe um ponto em Potência – pode ultrapassar o limite máximo. Licenciado para Lucas Nascimento, martinslucas1602@gmail.com --- PÁGINA 138 --"
  },
  {
    "id": "assimila-o-perspicaz",
    "name": "Assimilação Perspicaz",
    "cardCode": "7♥",
    "category": "evolutiva",
    "description": "O raciocínio e a cognição do(a) Infectado(a) são aprimorados, despertando sua genialidade, revelando conexões ocultas, padrões complexos e soluções brilhantes em meio ao caos.",
    "levelOne": "Sagaz Recebe um ponto em Sagacidade – pode ultrapassar o limite máximo."
  },
  {
    "id": "assimila-o-regenerativa",
    "name": "Assimilação Regenerativa",
    "cardCode": "8♥",
    "category": "evolutiva",
    "description": "A capacidade regenerativa do corpo do(a) Infectado(a) é ampliada além dos limites humanos.",
    "levelOne": "Resistente Ignora a penalidade do S 4 (Laceração)."
  },
  {
    "id": "assimila-o-silvestre",
    "name": "Assimilação Silvestre",
    "cardCode": "9♥",
    "category": "evolutiva",
    "description": "A conexão do(a) Infectado(a) com a natureza se aprofunda, concedendo habilidades extraordinárias que podem curar, comandar animais ou até modificar ambientes vivos. 130",
    "levelOne": "Sintonia Natural Recebe um ponto em Biologia – pode ultrapassar o limite máximo."
  },
  {
    "id": "assimila-o-opressora",
    "name": "Assimilação Opressora",
    "cardCode": "10♥",
    "category": "evolutiva",
    "description": "A presença do(a) Infectado(a) deixa seus rivais acuados, hesitantes e mais suscetíveis à dominância.",
    "levelOne": "Aproveitador Sempre que o(a) Infectado(a) realizar um teste que inclua Influência, adicione B ao resultado se o alvo estiver em posição de inferioridade ou dúvida."
  },
  {
    "id": "assimila-o-esguia",
    "name": "Assimilação Esguia",
    "cardCode": "J♥",
    "category": "evolutiva",
    "description": "A motricidade do(a) Infectado(a) é adaptada para interagir de forma mais eficiente com o ambiente à sua volta, auxiliando a ocultação.",
    "levelOne": "Infiltrador Sempre que o(a) Infectado(a) realizar um teste que inclua Furtividade em ambiente urbano ou construído, adicione A ao resultado."
  },
  {
    "id": "assimila-o-indom-vel",
    "name": "Assimilação Indomável",
    "cardCode": "Q♥",
    "category": "evolutiva",
    "description": "A perseverança do(a) Infectado(a) supera os seus limites, permitindo que continue lutando mesmo nas condições mais adversas.",
    "levelOne": "Fôlego Raro Adiciona A ao resultado em testes que incluam Atletismo com esforço contínuo – resistência, natação, escalada, etc."
  },
  {
    "id": "assimila-o-primordial",
    "name": "Assimilação Primordial",
    "cardCode": "K♥",
    "category": "evolutiva",
    "description": "O DNA do(a) Infectado(a) integra a mais pura essência da Assimilação, permitindo-o interagir com a própria força evolutiva e com a Assimilação presente nos seres à sua volta.",
    "levelOne": "Primal O primeiro e utilizado pelo(a) Infectado(a) em cada cena de Conflito é gratuito."
  },
  {
    "id": "assimila-o-anat-mica",
    "name": "Assimilação Anatômica",
    "cardCode": "A♦",
    "category": "adaptativa",
    "description": "O(a) Infectado(a) sofre transformações físicas profundas, moldando seu corpo para combate e deslocamento, porém distorce a alimentação e a motricidade fina. B – Presas Aumentadas Gasta um d para usar a característica Letal (pag. 98) ao morder. Depois de ingerir carne crua, ignora",
    "levelOne": ""
  },
  {
    "id": "assimila-o-cut-nea",
    "name": "Assimilação Cutânea",
    "cardCode": "2♦",
    "category": "adaptativa",
    "description": "A pele do(a) Infectado(a) ganha novas capacidades, auxiliando ao mesmo tempo que dificulta sua interação com o ambiente. B – Pele Aderente A pele do(a) Infectado(a) passa a transpirar com substâncias adesivas e mutáveis. Pode aderir a superfícies verticais e se mover por paredes ",
    "levelOne": ""
  },
  {
    "id": "assimila-o-camale-nica",
    "name": "Assimilação Camaleônica",
    "cardCode": "3♦",
    "category": "adaptativa",
    "description": "O(a) Infectado(a) desenvolve camuflagem natural, se ajusta ao ambiente e aos outros, mas perde controle sobre impulsos visuais e compromete suas sensibilidades. B – Camaleônico A pigmentação da pele do(a) Infectado(a) pode se fundir ao ambiente. Adicione A em testes que incluam F",
    "levelOne": ""
  },
  {
    "id": "assimila-o-escamosa",
    "name": "Assimilação Escamosa",
    "cardCode": "4♦",
    "category": "adaptativa",
    "description": "Escamas cobrem o corpo do(a) Infectado(a), fortalecendo sua resistência mas atrapalhando a maneira que reage aos seus arredores. B – Escamoso Escamas reduzem em um o dano cortante sofrido. Perde A em testes que incluam Expressão com pessoas não Assimiladas que desconhecem Assimil",
    "levelOne": ""
  },
  {
    "id": "assimila-o-ssea",
    "name": "Assimilação Óssea",
    "cardCode": "5♦",
    "category": "adaptativa",
    "description": "Mutações no sistema ósseo do(a) Infectado(a), alterando sua estrutura e composição para exceder os limites do ser humano comum, porém a peculiaridade de sua anatomia traz novos desafios. B – Ossos Reativos Espículos ósseos brotam da pele. Sempre que sofre dano de um golpe corpo a",
    "levelOne": ""
  },
  {
    "id": "assimila-o-gastrointestinal",
    "name": "Assimilação Gastrointestinal",
    "cardCode": "6♦",
    "category": "adaptativa",
    "description": "O sistema digestivo do(a) Infectado(a) pode consumir ampla variedade de nutrientes, mas exclui a dieta humana, o prazer na alimentação e pode gerar desconfortos. B – Saliva Ácida O sistema digestivo do(a) Infectado(a) pode consumir qualquer matéria orgânica. O odor de seus ácidos",
    "levelOne": ""
  },
  {
    "id": "assimila-o-respirat-ria",
    "name": "Assimilação Respiratória",
    "cardCode": "7♦",
    "category": "adaptativa",
    "description": "Aprimora o controle respiratório permitindo que o(a) Infectado(a) sobreviva em ambientes hostis, mas perturba a comunicação e amplifica reações sensoriais. B – Pulmão Grosso Respira ar rarefeito, fumaça ou detritos sem penalidades, mas adiciona C em testes que incluam Furtividade",
    "levelOne": ""
  },
  {
    "id": "assimila-o-termorreguladora",
    "name": "Assimilação Termorreguladora",
    "cardCode": "8♦",
    "category": "adaptativa",
    "description": "O corpo do(a) Infectado(a) regula calor com precisão letal, alterando o ambiente ao redor, mas exige cautela com toques, desgastes e equilíbrio térmico. B – Resistência Térmica Temperatura corporal controlada. Frio ou calor moderados não o afetam, mas sua sudorese é constante e á",
    "levelOne": ""
  },
  {
    "id": "assimila-o-neural",
    "name": "Assimilação Neural",
    "cardCode": "9♦",
    "category": "adaptativa",
    "description": "O(a) Infectado(a) gera sinapses hiperativas que decifram padrões e ameaças com precisão inumana, à custa do descanso, do afeto e da criatividade espontânea. B – Pulso Mental A resposta cognitiva do(a) Infectado(a) se aprimora. Ao gastar um e pode repetir um teste que inclua Conhe",
    "levelOne": ""
  },
  {
    "id": "assimila-o-cardiovascular",
    "name": "Assimilação Cardiovascular",
    "cardCode": "10♦",
    "category": "adaptativa",
    "description": "O(a) Infectado(a) consegue controlar seu coração ao extremo, melhorando sua resposta a crises, porém pode passar por instabilidades ao longo do dia. B – Sangue Frio A circulação se adapta a situações de risco extremo. Não sofre penalidades em situações de tensão, medo ou risco. S",
    "levelOne": ""
  },
  {
    "id": "assimila-o-fitom-rfica",
    "name": "Assimilação Fitomórfica",
    "cardCode": "J♦",
    "category": "adaptativa",
    "description": "Fusão com o mundo vegetal transforma o corpo do(a) Infectado(a) em raiz, escudo e fonte de cura, desde que jamais perca o contato com o solo. B – Sintonia Verde O(a) Infectado(a) sente a vida vegetal ao seu redor. Ao gastar um e sente a presença, tipo e condição de plantas num ra",
    "levelOne": ""
  },
  {
    "id": "assimila-o-quimiorreceptora",
    "name": "Assimilação Quimiorreceptora",
    "cardCode": "Q♦",
    "category": "adaptativa",
    "description": "O olfato do(a) Infectado(a) evolui, possibilitando que leia rastros, mentiras e histórias químicas, mas torna o mundo um tormento sensorial. B – Faro Apurado O olfato sofre mutações e se expandem por receptores epidérmicos. Identifica substâncias químicas simples e percebe odores",
    "levelOne": ""
  },
  {
    "id": "assimila-o-metab-lica",
    "name": "Assimilação Metabólica",
    "cardCode": "K♦",
    "category": "adaptativa",
    "description": "Um metabolismo fora de controle gera força, cura e resistência, mas cobra energia constante e consome o corpo do(a) Infectado(a) de dentro para fora. B – Metabolismo Acelerado O metabolismo opera de forma acelerada. Ao Regenerar Saúde s, Recupera um ponto adicional. Precisa consu",
    "levelOne": ""
  },
  {
    "id": "assimila-o-atrofiante",
    "name": "Assimilação Atrofiante",
    "cardCode": "A♠",
    "category": "inoportuna",
    "description": "Músculos e tendões definham; o corpo do(a) Infectado(a) se move em esforço contido, aprendendo a sobreviver com menos, sempre à beira de ruir. C – Rigidez Muscular Um processo degenerativo faz com que o(a) Infectado(a) sofra rigidez muscular que penaliza em B em testes que inclua",
    "levelOne": ""
  },
  {
    "id": "assimila-o-neurop-tica",
    "name": "Assimilação Neuropática",
    "cardCode": "2♠",
    "category": "inoportuna",
    "description": "Nervos disparam sinais confusos: dor fantasma, tremores e reflexos tardios tornam o corpo do(a) Infectado(a) uma marionete de si mesmo. C – Debilidade A Assimilação danifica o equilíbrio elétrico dos neurônios motores do(a) Infectado(a). Sempre que realizar testes que incluam Atl",
    "levelOne": ""
  },
  {
    "id": "assimila-o-devoradora",
    "name": "Assimilação Devoradora",
    "cardCode": "3♠",
    "category": "inoportuna",
    "description": "O metabolismo exige alimento constante; se negado, devora as reservas internas, corroendo a carne, a paciência e o foco do(a) Infectado(a). C – Coeficiente Calórico A Assimilação altera o metabolismo do(a) Infectado(a), exigindo constante ingestão de matéria orgânica. Sempre que ",
    "levelOne": ""
  },
  {
    "id": "assimila-o-secretora",
    "name": "Assimilação Secretora",
    "cardCode": "4♠",
    "category": "inoportuna",
    "description": "Glândulas hiperativas liberam fluidos e odores; funcionam como defesa instintiva, mas denunciam a presença do(a) Infectado(a) e afastam seus aliados. C – Mal Odor O corpo do(a) Infectado(a) passa a secretar constantemente uma substância pegajosa e de odor forte, mesmo em repouso.",
    "levelOne": ""
  },
  {
    "id": "assimila-o-calcificante",
    "name": "Assimilação Calcificante",
    "cardCode": "5♠",
    "category": "inoportuna",
    "description": "Placas endurecidas formam ossos rígidos; roubam mobilidade, impondo rigidez crescente, atrapalhando a agilidade do(a) Infectado(a). C – Endurecido A Assimilação endurece ligamentos e tendões de forma irregular. Sempre que o(a) Infectado(a) realizar testes que incluam Furtividade ",
    "levelOne": ""
  },
  {
    "id": "assimila-o-fotossens-vel",
    "name": "Assimilação Fotossensível",
    "cardCode": "6♠",
    "category": "inoportuna",
    "description": "Luz e claridade tornam-se agressivas; pele e olhos ardem, empurrando o(a) Infectado(a) para sombras e isolamento. C – Visão Sensível A Assimilação altera a pigmentação e sensibilidade dos olhos do(a) Infectado(a), tornando-os incapazes de se adaptar bem à claridade. Sempre que o(",
    "levelOne": ""
  },
  {
    "id": "assimila-o-litod-rmica",
    "name": "Assimilação Litodérmica",
    "cardCode": "7♠",
    "category": "inoportuna",
    "description": "A pele transforma-se em uma mistura metálica; enfraquece sua resistência, atrapalha sua interação e em última instância afeta até mesmo o sangue do(a) Infectado(a). C – Afasta Animais A infecção mineral se intensifica, alterando a bioquímica superficial da pele do(a) Infectado(a)",
    "levelOne": ""
  },
  {
    "id": "assimila-o-entorpecida",
    "name": "Assimilação Entorpecida",
    "cardCode": "8♠",
    "category": "inoportuna",
    "description": "Os sentidos se arrastam, amortecidos; proteção contra a dor que embota a reação do(a) Infectado(a) e distorce sua orientação. C – Agorafobia A Assimilação afeta as conexões entre os nervos ópticos e o cérebro. O(a) Infectado(a) sofre percepção distorcida de movimento e contraste ",
    "levelOne": ""
  },
  {
    "id": "assimila-o-aberrante",
    "name": "Assimilação Aberrante",
    "cardCode": "9♠",
    "category": "inoportuna",
    "description": "Tecidos e órgãos redundantes surgem sem harmonia; aumentam o consumo e reduzem a eficiência da fisiologia do(a) Infectado(a). C – Anomorfia O corpo do(a) Infectado(a) desenvolve órgãos e tecidos desnecessários em uma busca desesperada por evolução. A má formação afeta um de seus ",
    "levelOne": ""
  },
  {
    "id": "assimila-o-hipersens-vel",
    "name": "Assimilação Hipersensível",
    "cardCode": "10♠",
    "category": "inoportuna",
    "description": "O mundo é áspero e invasivo, especialmente ao(à) Infectado(a) que sofre de hipersensibilidade; dor ou ruídos intensos podem ser particularmente agressivos. C – Vulnerabilidade a Dor O sistema nervoso do(a) Infectado(a) se torna excesivamente responsivo a estímulos externos. Sempr",
    "levelOne": ""
  },
  {
    "id": "assimila-o-miocl-nica",
    "name": "Assimilação Mioclônica",
    "cardCode": "J♠",
    "category": "inoportuna",
    "description": "Espasmos e tiques rompem o controle; movimentos erráticos minam a sutileza e inviabilizam a precisão do(a) Infectado(a). C – Espasmos Involuntários O corpo do(a) Infectado(a) responde com movimentos bruscos a estímulos banais. Sempre que o(a) jogador(a) obtiver qualquer C em uma ",
    "levelOne": ""
  },
  {
    "id": "assimila-o-disf-sica",
    "name": "Assimilação Disfásica",
    "cardCode": "Q♠",
    "category": "inoportuna",
    "description": "A fala se rompe em falhas e sons truncados; pensamento rápido, mas voz irregular, distante da comunicação habitual. C – Desvio de Fala O(a) Infectado(a) passa a sofrer lapsos de linguagem em momentos de tensão. Sempre que rolar qualquer C em uma ação que envolva comunicação verba",
    "levelOne": ""
  },
  {
    "id": "assimila-o-terminal",
    "name": "Assimilação Terminal",
    "cardCode": "K♠",
    "category": "inoportuna",
    "description": "A vitalidade se esgota lentamente; capacidades desaparecem enquanto a Assimilação toma o corpo do(a) Infectado(a) por completo. C – Pressão Estendida O corpo do(a) Infectado(a) começa a exibir falhas de funcionamento. Sempre que sofrer uma penalidade por C, essa penalidade persis",
    "levelOne": ""
  },
  {
    "id": "assimila-o-do-bosque",
    "name": "Assimilação do Bosque",
    "cardCode": "A♣",
    "category": "singular",
    "description": "Tecidos lenhosos e raízes internas permitem ao(à) Infectado(a) regenerar-se em meio a árvores, mas longe de vegetação seu corpo definha, exigindo contato com solo fértil. BA — Embaúba A cada hora imóvel com os pés ou mãos em contato direto com vegetação viva ou solo úmido, entra ",
    "levelOne": ""
  },
  {
    "id": "assimila-o-da-campina",
    "name": "Assimilação da Campina",
    "cardCode": "2♣",
    "category": "singular",
    "description": "O corpo do(a) Infectado(a) se adapta ao campo aberto: postura baixa, movimentos ágeis e percepção aguçada pelo vento e vibrações do solo, garantindo vigilância constante em áreas planas. BA — Alecrim Durante o dia, enquanto estiver exposto à luz solar direta por pelo menos 1 hora",
    "levelOne": ""
  },
  {
    "id": "assimila-o-do-cerrado",
    "name": "Assimilação do Cerrado",
    "cardCode": "3♣",
    "category": "singular",
    "description": "Casca grossa protege o(a) Infectado(a) contra lesões e aridez; o organismo armazena água em reservas internas e consegue se recuperar após longos períodos de calor intenso e seca. BA — Tatu-canastra Enquanto estiver sob sol forte ou clima seco, você recebe um ponto de dano a meno",
    "levelOne": ""
  },
  {
    "id": "assimila-o-da-colina",
    "name": "Assimilação da Colina",
    "cardCode": "4♣",
    "category": "singular",
    "description": "Músculos e tendões do(a) Infectado(a) se avolumam para ganhar força; a resistência se prolonga em terrenos inclinados e o corpo aprende a economizar energia durante subidas íngremes. BA — Caxinguelê Ignora penalidades por terreno inclinado, escorregadio ou irregular durante deslo",
    "levelOne": ""
  },
  {
    "id": "assimila-o-des-rtica",
    "name": "Assimilação Desértica",
    "cardCode": "5♣",
    "category": "singular",
    "description": "Suor e metabolismo se adaptam à baixa umidade e a temperaturas extremas; o(a) Infectado(a) consome quantidades reduzidas de água e desenvolve outras maneiras de se proteger. BA — Suculenta Pode permanecer até 5 dias sem consumir água sem sofrer penalidades. AC — Diabo-espinhoso O",
    "levelOne": ""
  },
  {
    "id": "assimila-o-florestal",
    "name": "Assimilação Florestal",
    "cardCode": "6♣",
    "category": "singular",
    "description": "O corpo do(a) Infectado(a) aprimora seu equilíbrio e sua capacidade de se esgueirar em terrenos densos; visão e audição se adaptam à penumbra e a movimentação entre árvores é quase imperceptível aos predadores. BA — Morcego-narigudo Passa a ignorar penalidades por baixa luminosid",
    "levelOne": ""
  },
  {
    "id": "assimila-o-do-manguezal",
    "name": "Assimilação do Manguezal",
    "cardCode": "7♣",
    "category": "singular",
    "description": "Poros filtram sal e membros se adaptam ao lodo; o(a) Infectado(a) respira e se move em áreas encharcadas, resistindo a infecções típicas de ambientes lamacentos. BA — Mangue-vermelho Pode consumir água salobra ou salina sem qualquer prejuízo. AC — Caramujo-do-mangue Consegue resp",
    "levelOne": ""
  },
  {
    "id": "assimila-o-marinha",
    "name": "Assimilação Marinha",
    "cardCode": "8♣",
    "category": "singular",
    "description": "Pulmões e músculos se adaptam à pressão e correntes marinhas; o(a) Infectado(a) nada com eficiência e tolera longas imersões, explorando o oceano sem risco de colapso. BA — Toninha Você se move duas vezes mais rápido na água do que um humano comum, e não precisa testar Atletismo ",
    "levelOne": ""
  },
  {
    "id": "assimila-o-da-montanha",
    "name": "Assimilação da Montanha",
    "cardCode": "9♣",
    "category": "singular",
    "description": "O sangue engrossa e a circulação se ajusta; o(a) Infectado(a) suporta ar rarefeito e frio intenso, mantendo energia e estabilidade mesmo em grandes altitudes. BA — Urubu-Rei Não sofre qualquer penalidade por altitudes elevadas ou ar rarefeito, mesmo acima de 3000m. Pode manter es",
    "levelOne": ""
  },
  {
    "id": "assimila-o-do-p-ntano",
    "name": "Assimilação do Pântano",
    "cardCode": "10♣",
    "category": "singular",
    "description": "Pele e pulmões toleram gases e microrganismos da água estagnada; o(a) Infectado(a) detecta movimentos sutis no brejo, usando o terreno alagado como proteção natural. BA — Guaiamu Ignora penalidades de movimento em terrenos encharcados ou instáveis. Pode atravessar até 2 metros de",
    "levelOne": ""
  },
  {
    "id": "assimila-o-da-caatinga",
    "name": "Assimilação da Caatinga",
    "cardCode": "J♣",
    "category": "singular",
    "description": "O organismo do(a) Infectado(a) aprende a reduzir funções em longos períodos secos; desperta com chuvas ocasionais e protege-se de predadores com pele espessa e pontiaguda. BA — Rola-bosta Reduz em um ponto todo dano cortante ou perfurante sofrido por fontes naturais (espinhos, fa",
    "levelOne": ""
  },
  {
    "id": "assimila-o-subterr-nea",
    "name": "Assimilação Subterrânea",
    "cardCode": "Q♣",
    "category": "singular",
    "description": "Visão perde relevância entre os sentidos; pele e ouvido detectam vibrações e correntes de ar em túneis. O(a) Infectado(a) se orienta no escuro e resiste a confinamento e baixa oxigenação. BA — Tatu-canastra Detecta movimentos ou presenças num raio de 10 metros se estiver tocando ",
    "levelOne": ""
  },
  {
    "id": "assimila-o-da-tundra",
    "name": "Assimilação da Tundra",
    "cardCode": "K♣",
    "category": "singular",
    "description": "O metabolismo do(a) Infectado(a) regula calor em ambientes congelados; seu sangue não congela e seu corpo suporta longos períodos em torpor, reduzindo desgaste no frio extremo. BA — Líquen-de-mapa Não sofre penalidades por frio intenso ou neve, mesmo abaixo de –20°C. Pode dormir ",
    "levelOne": ""
  }
];
