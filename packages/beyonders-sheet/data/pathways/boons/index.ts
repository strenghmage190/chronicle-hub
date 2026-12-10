import type { PoderInato } from '../../../types';
import devorador from './devorador.json';
import patriarca from './patriarca.json';

interface BoonBookPower {
  id: string;
  label: string;
  tier: 'base' | 'support' | 'keystone';
  sequence: number;
  page: number;
  cost: number;
  description: string;
  parent?: string;
  requires?: string[];
  requiresAny?: string[][];
}

interface BoonBook {
  title: string;
  powers: BoonBookPower[];
  innates: { seq: string; nome: string; page: number; bonus: string; burden: string }[];
}

export const BOON_BOOKS: Readonly<Partial<Record<string, BoonBook>>> = {
  devorador: { title: 'Devorador', ...devorador } as BoonBook,
  patriarca: { title: 'Patriarca', ...patriarca } as BoonBook,
};

const constellationDetails: Readonly<Partial<Record<string, Record<string, Pick<PoderInato, 'bonus' | 'burden'>>>>> = {
  patriarca: {
    '9': { bonus: 'Furtos simples dispensam Manha. Objetos pequenos, valiosos e soltos a até 5 m deslizam em sua direção.', burden: 'Dar um bem valioso por altruísmo ou gastar uma quantia significativa causa 1d4 de dano psíquico. Para se recuperar, adquira outro item de valor igual ou superior. (Patriarca, p. 13.)' },
    '8': { bonus: 'Sua presença captura a atenção em um raio de 10 m. Ataques à distância e magias contra outros alvos sofrem −1 dado. A descrição geral também dispensa testes para seduzir nesse alcance. (Patriarca, pp. 9 e 18.)', burden: 'Se passar um dia sem ser o centro da atenção emocional de alguém, sofre 1d4 de dano psíquico constante e deixa de recuperar PE em descansos longos até saciar a necessidade.' },
    '7': { bonus: 'Crie identidades completas com feições, voz, história e memórias capazes de enganar leitura mental de baixo nível. Como ação livre, pode ajustar o corpo ou escapar de amarras sem teste. Com algumas horas de preparação, cria disfarces mundanos sem custo em PE. (Patriarca, pp. 9 e 26.)' },
  },
  devorador: {
    '8': { bonus: 'Esmague material não divino que caiba na boca sem teste de Força. A fornalha neutraliza quase todas as toxinas e contaminações ingeridas. Artefatos Selados, venenos de nível Semideus e sangue de Anjos ainda exigem um teste de Vigor potencialmente letal.', burden: 'Em tensão sem estar comendo, mastiga a própria boca e sofre 1 de dano letal por hora. NPCs que o virem salivar sangue impõem Desvantagem nos seus testes sociais. (Devorador, p. 17.)' },
    '7': { bonus: 'Provar um ingrediente revela, sem rolagem, sua Via de origem, propriedades, toxicidade e fraqueza biológica. Devorar um órgão vital de um ser recém-morto revela uma memória importante.', burden: 'Comida mundana deixa de sustentar você. A recuperação de PE exige matéria mística, monstros ou sangue Beyonder. (Devorador, p. 22.)' },
  },
};

export function getBoonInnates(id: 'devorador' | 'patriarca'): PoderInato[] {
  const book = BOON_BOOKS[id]!;
  return book.innates.map(({ seq, nome, page, bonus, burden }) => ({
    seq, nome, bookPage: page, bookTitle: book.title, bonus, burden,
    ...constellationDetails[id]?.[seq],
  }));
}
