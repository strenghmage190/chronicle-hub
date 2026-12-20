import deck from "../../../compendio/json/assimilacao/cartas.json";
import type { AssimilacaoMutationCategory } from "@/lib/systems/assimilacao";

export interface AssimilacaoTraitCatalogEntry {
  id: string;
  name: string;
  cost: number;
  page?: number;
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
    "page": 84,
    "description": "Ganhe um Sucesso adicional em testes sobre cultivo e biologia de plantas agrícolas, como identificar grãos, mudas ou pragas."
  },
  {
    "id": "cavaleiro",
    "name": "Cavaleiro",
    "cost": 1,
    "requirement": "",
    "page": 84,
    "description": "Ao conduzir uma montaria, você pode converter uma Adaptação em um Sucesso por teste."
  },
  {
    "id": "est-gio-avan-ado",
    "name": "Estágio Avançado",
    "cost": 1,
    "requirement": "",
    "page": 84,
    "description": "Somente na criação da ficha e com aprovação do Assimilador. Comece com um nível adicional de Assimilação e um a menos de Determinação. Resolva as mutações adicionais conforme a página 124."
  },
  {
    "id": "investigador-da-assimila-o",
    "name": "Investigador Da Assimilação",
    "cost": 1,
    "requirement": "Biologia 1+",
    "page": 84,
    "description": "Ao investigar como a Assimilação funciona, você pode trocar uma Adaptação por um Sucesso."
  },
  {
    "id": "pegada-forte",
    "name": "Pegada Forte",
    "cost": 1,
    "requirement": "Potência 2+",
    "page": 84,
    "description": "Ao se segurar ou impedir que alguém ou algo escape de suas mãos, você pode converter uma Adaptação em um Sucesso."
  },
  {
    "id": "piloto",
    "name": "Piloto",
    "cost": 1,
    "requirement": "",
    "page": 84,
    "description": "Nos testes para conduzir veículos, você pode trocar uma Adaptação por um Sucesso."
  },
  {
    "id": "punhos-de-ferro",
    "name": "Punhos De Ferro",
    "cost": 1,
    "requirement": "Potência 2+ e Resolução 2+",
    "page": 84,
    "description": "Ao gastar um ponto de Determinação para manter um dado extra em combate desarmado, você também pode trocar uma Adaptação por um Sucesso."
  },
  {
    "id": "saque-r-pido",
    "name": "Saque Rápido",
    "cost": 1,
    "requirement": "Reação 2+",
    "page": 84,
    "description": "Sacar ou guardar equipamento dispensa o gasto de Adaptação, mesmo durante um Conflito."
  },
  {
    "id": "sono-leve",
    "name": "Sono Leve",
    "cost": 1,
    "requirement": "",
    "page": 84,
    "description": "Mesmo dormindo, você pode testar Percepção para evitar ser surpreendido."
  },
  {
    "id": "trato-com-animais",
    "name": "Trato Com Animais",
    "cost": 1,
    "requirement": "Influência 2+",
    "page": 84,
    "description": "Ao tentar influenciar animais de forma amistosa, você pode trocar uma Adaptação por um Sucesso."
  },
  {
    "id": "viajado",
    "name": "Viajado",
    "cost": 1,
    "requirement": "",
    "page": 84,
    "description": "Em contato com outros povos e culturas, você pode anular uma Pressão no resultado."
  },
  {
    "id": "antecedente-marcante",
    "name": "Antecedente Marcante",
    "cost": 2,
    "requirement": "",
    "page": 85,
    "description": "Ao ativar seu Evento Marcante, role mais um d10. A quantidade de dados que você mantém não muda."
  },
  {
    "id": "apar-ncia-inofensiva",
    "name": "Aparência Inofensiva",
    "cost": 2,
    "requirement": "Influência 2+",
    "page": 85,
    "description": "Em Conflito, aumente o custo das ativações de Ameaças contra você no turno seguinte. Cada Adaptação investida acrescenta uma Adaptação ao custo, e cada Sucesso investido acrescenta uma Pressão."
  },
  {
    "id": "artes-marciais",
    "name": "Artes Marciais",
    "cost": 2,
    "requirement": "Atletismo 2+ e Reação 2+",
    "page": 85,
    "description": "Ao aplicar golpes de artes marciais ou se defender deles, você pode remover uma Pressão."
  },
  {
    "id": "aten-o-redobrada",
    "name": "Atenção Redobrada",
    "cost": 2,
    "requirement": "Percepção 2+",
    "page": 85,
    "description": "Ao reagir a uma emboscada, armadilha ou outro perigo repentino, converta Adaptações em Sucessos até o limite da sua Reação."
  },
  {
    "id": "atirador-astuto",
    "name": "Atirador Astuto",
    "cost": 2,
    "requirement": "Furtividade 2+",
    "page": 85,
    "description": "Em um ataque de pontaria, se estiver atrás de cobertura que permita se esconder, você pode converter uma Adaptação em um Sucesso."
  },
  {
    "id": "batedor",
    "name": "Batedor",
    "cost": 2,
    "requirement": "Geografia 2+",
    "page": 85,
    "description": "Explore uma Região na metade do tempo. Passe em Geografia ou Sobrevivência para encontrar um marco escolhido pelo Assimilador."
  },
  {
    "id": "disciplinado",
    "name": "Disciplinado",
    "cost": 2,
    "requirement": "",
    "page": 85,
    "description": "Fora de Conflito, ignore uma Pressão se puder agir com calma, sem ataques ou interrupções, e gastar o dobro do tempo."
  },
  {
    "id": "dissimulado",
    "name": "Dissimulado",
    "cost": 2,
    "requirement": "Influência 2+ e Expressão ou Furtividade 1+",
    "page": 85,
    "description": "Com roupas locais, passe por residente de outro Refúgio usando Influência com Expressão ou Furtividade. Refúgios menores exigem mais Sucessos."
  },
  {
    "id": "escaldado",
    "name": "Escaldado",
    "cost": 2,
    "requirement": "Sagacidade 2+",
    "page": 85,
    "description": "Quando o Assimilador pedir Percepção para notar segundas intenções, você pode trocar uma Adaptação por um Sucesso por teste."
  },
  {
    "id": "frugal",
    "name": "Frugal",
    "cost": 2,
    "requirement": "",
    "page": 85,
    "description": "Leve o dobro do tempo para sofrer penalidades por falta de água e comida. Se uma Assimilação exigir consumo dobrado, volte ao consumo normal."
  },
  {
    "id": "intimidador",
    "name": "Intimidador",
    "cost": 2,
    "requirement": "",
    "page": 85,
    "description": "Para intimidar, gaste um ponto de Determinação e use o valor de um Instinto aprovado pelo Assimilador no lugar da quantidade de dados de Expressão. Mantenha o tipo dos dados."
  },
  {
    "id": "m-os-leves",
    "name": "Mãos-Leves",
    "cost": 2,
    "requirement": "Reação 2+ e Furtividade 2+",
    "page": 86,
    "description": "Ganhe uma Adaptação ao roubar ou esconder objetos à vista de outras pessoas."
  },
  {
    "id": "mem-ria-afiada",
    "name": "Memória Afiada",
    "cost": 2,
    "requirement": "Sagacidade 2+",
    "page": 86,
    "description": "Ganhe um Sucesso em testes para recordar informações."
  },
  {
    "id": "presen-a-encantadora",
    "name": "Presença Encantadora",
    "cost": 2,
    "requirement": "Influência 3+",
    "page": 86,
    "description": "Antes de rolar uma interação social, gaste um ponto de Determinação para cancelar todas as Pressões do teste."
  },
  {
    "id": "rel-quia",
    "name": "Relíquia",
    "cost": 2,
    "requirement": "",
    "page": 86,
    "description": "Seu Artefato inicial ignora o limite de Escassez e aceita conserto mesmo quando Quebrado. Perdê-lo custa um ponto de Determinação."
  },
  {
    "id": "sacrif-cio-heroico",
    "name": "Sacrifício Heroico",
    "cost": 2,
    "requirement": "",
    "page": 86,
    "description": "Uma vez por sessão, receba no lugar de um aliado próximo todo o dano que ele sofreria."
  },
  {
    "id": "sentido-agu-ado",
    "name": "[Sentido] Aguçado",
    "cost": 2,
    "requirement": "Percepção 2+",
    "page": 86,
    "description": "Escolha um sentido. Ao usá-lo para identificar algo com Percepção, você pode acrescentar um Sucesso."
  },
  {
    "id": "companheiro-animal",
    "name": "Companheiro Animal",
    "cost": 3,
    "requirement": "Sobrevivência 1+",
    "page": 87,
    "description": "Um animal pequeno ou médio acompanha você. Quando puder ajudar na ação, ele acrescenta uma Adaptação ao resultado."
  },
  {
    "id": "construtor",
    "name": "Construtor",
    "cost": 3,
    "requirement": "Engenharia 3+",
    "page": 87,
    "description": "Nas Construções, obtenha pontos de obra sem fazer os testes semanais de Engenharia da página 104."
  },
  {
    "id": "contra-ataque",
    "name": "Contra-Ataque",
    "cost": 3,
    "requirement": "Reação 2+",
    "page": 87,
    "description": "Após sofrer um ataque em Conflito, ganhe um Sucesso no próximo teste para Neutralizar a mesma Ameaça."
  },
  {
    "id": "corpo-grande",
    "name": "Corpo Grande",
    "cost": 3,
    "requirement": "Atletismo 2+",
    "page": 87,
    "description": "Use Potência em vez de Resolução para resistência física. Testes mentais e emocionais continuam usando Resolução."
  },
  {
    "id": "determina-o-inabal-vel",
    "name": "Determinação Inabalável",
    "cost": 3,
    "requirement": "Resolução 3+",
    "page": 87,
    "description": "Em testes ligados ao seu Propósito, você pode transformar uma Adaptação em um Sucesso."
  },
  {
    "id": "esquiva-precisa",
    "name": "Esquiva Precisa",
    "cost": 3,
    "requirement": "Reação 2+",
    "page": 87,
    "description": "Em sua Ação, invista um ou mais Sucessos para impor um custo equivalente aos ataques contra você. A proteção dura até esse custo ser pago ou até o fim do Conflito."
  },
  {
    "id": "gambiarra",
    "name": "Gambiarra",
    "cost": 3,
    "requirement": "Sagacidade 2+",
    "page": 87,
    "description": "Permite alterar as Características de Artefatos conforme as regras da página 97."
  },
  {
    "id": "inabal-vel",
    "name": "Inabalável",
    "cost": 3,
    "requirement": "Resolução 3+",
    "page": 87,
    "description": "Ao resistir a abalos mentais ou emocionais, converta Adaptações em Sucessos. O limite de conversões por sessão é sua Resolução."
  },
  {
    "id": "olhar-minucioso",
    "name": "Olhar Minucioso",
    "cost": 3,
    "requirement": "Percepção 2+",
    "page": 87,
    "description": "Ao investigar algo oculto com Percepção ou Sagacidade, você pode acrescentar um Sucesso ao resultado."
  },
  {
    "id": "orienta-o",
    "name": "Orientação",
    "cost": 3,
    "requirement": "Geografia ou Sobrevivência 2+",
    "page": 88,
    "description": "Para recuperar um rastro ou se localizar com Geografia ou Sobrevivência, você pode somar uma Adaptação."
  },
  {
    "id": "parkour",
    "name": "Parkour",
    "cost": 3,
    "requirement": "Reação 2+",
    "page": 88,
    "description": "Ganhe uma Adaptação ao escalar, se equilibrar, saltar, correr distâncias curtas, fazer acrobacias ou atravessar passagens apertadas."
  },
  {
    "id": "primeiros-socorros",
    "name": "Primeiros Socorros",
    "cost": 3,
    "requirement": "Medicina 2+",
    "page": 88,
    "description": "Ao auxiliar no tratamento de doenças ou ferimentos, some um Sucesso ao teste."
  },
  {
    "id": "racional",
    "name": "Racional",
    "cost": 3,
    "requirement": "Erudição 2+",
    "page": 88,
    "description": "Use Sagacidade em vez de Resolução para resistir mentalmente. A troca não se aplica à resistência física."
  },
  {
    "id": "recupera-o-r-pida",
    "name": "Recuperação Rápida",
    "cost": 3,
    "requirement": "Resolução 2+",
    "page": 88,
    "description": "Cada ativação de Recuperação concede dois pontos de Saúde adicionais."
  },
  {
    "id": "resiliente",
    "name": "Resiliente",
    "cost": 3,
    "requirement": "Assimilação 2+",
    "page": 88,
    "description": "Uma vez por Conflito, reduza o dano recebido em um para cada ponto de Assimilação gasto."
  },
  {
    "id": "vaso-ruim",
    "name": "Vaso Ruim",
    "cost": 3,
    "requirement": "Resolução 2+",
    "page": 88,
    "description": "Anule a primeira ativação que causaria sua morte. Para recuperar esse uso, cumpra uma Clareza de Propósito."
  },
  {
    "id": "her-i-local",
    "name": "Herói Local",
    "cost": 4,
    "requirement": "Influência 3+",
    "page": 89,
    "description": "Uma vez por história, use seu Evento Marcante para impedir que o Refúgio perca um nível de Moral."
  },
  {
    "id": "macgyver",
    "name": "MacGyver",
    "cost": 4,
    "requirement": "Sagacidade 2+ e Manufaturas 2+",
    "page": 89,
    "description": "Uma vez por sessão, use componentes disponíveis para criar um Artefato Improvisado com mais uma característica de equipamento de categoria 1 à sua escolha. Ele dura até o fim da cena."
  },
  {
    "id": "suporte",
    "name": "Suporte",
    "cost": 4,
    "requirement": "Influência 2+ e Reação 2+",
    "page": 89,
    "description": "Ao transferir Sucessos com Ajudar Aliado, acrescente um Sucesso à transferência."
  },
  {
    "id": "mira-fatal",
    "name": "Mira Fatal",
    "cost": 5,
    "requirement": "Armas 3+ e Percepção ou Reação 3+",
    "page": 89,
    "description": "Em ataques de pontaria, gaste dois pontos de Determinação para dobrar os Sucessos investidos na Neutralização de Ameaça."
  },
  {
    "id": "motivar-aliado",
    "name": "Motivar Aliado",
    "cost": 5,
    "requirement": "Expressão 3+",
    "page": 89,
    "description": "Ao usar Apoiar Aliado, cada Adaptação cancela duas Pressões do mesmo alvo. Use por sessão um número de vezes igual à sua Influência."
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
