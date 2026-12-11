import deck from "../../../compendio/json/assimilacao/cartas.json";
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
  levels?: typeof deck[number]["levels"];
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

const categories: Record<string, AssimilacaoMutationCategory> = {
  "♥": "evolutiva", "♦": "adaptativa", "♠": "inoportuna", "♣": "singular",
};

export const ASSIMILACAO_MUTATIONS_CATALOG = deck.map(card => ({
  ...card,
  id: card.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, ""),
  category: categories[card.cardCode.slice(-1)],
  levelOne: card.levels[0].name + " · " + card.levels[0].effect,
}));

export const mutationByCode = new Map(ASSIMILACAO_MUTATIONS_CATALOG.map(card => [card.cardCode, card]));
