// BEYONDERS - Lógica de Agonia e Morte (O Limiar da Agonia)

export interface MutilationData {
  id: string;
  name: string;
  price: string;
  weight: string;
  description: string;
}

export const MUTILATIONS: MutilationData[] = [
  {
    id: 'ruina_do_braco',
    name: 'A Ruína do Braço',
    price: 'O Preço da Manipulação',
    weight: 'Qualquer item ou arma que segurava cai no chão. Impedido de empunhar armas de Duas Mãos, Pesadas ou Versáteis. Não pode usar Escudo. Testes de Atletismo para escalar/agarrar falham automaticamente. Carregar itens Médios exige teste de Vigor.',
    description: 'Seu braço é amputado no ombro, ou se retorce em uma anomalia mutante que não responde aos seus comandos.'
  },
  {
    id: 'colapso_da_perna',
    name: 'O Colapso da Perna',
    price: 'O Preço da Mobilidade',
    weight: 'Deslocamento Base cortado pela metade permanentemente. Perde a capacidade de Correr/Disparada. Não pode usar Postura de Esquiva na Guarda Dinâmica (apenas Aparo ou Muralha). Testes de salto acrobático falham automaticamente.',
    description: 'Sua perna é decepada, esmaga-se sob o próprio peso ou transmuta-se em uma massa inútil de raízes ou carne morta.'
  },
  {
    id: 'oferenda_sensorial',
    name: 'A Oferenda Sensorial',
    price: 'O Preço da Identidade',
    weight: 'Perda de 2 dados em ataques com Armas de Disparo, magias de mira direta e na Iniciativa (Prontidão). -3 dados em Diplomacia, Sedução ou Lábia. +3 dados em Intimação.',
    description: 'Perda de um olho, audição ou metade do rosto (desfigurado por garras, luz ardente ou carne derretida).'
  },
  {
    id: 'falencia_interna',
    name: 'A Falência Interna',
    price: 'O Preço da Vitalidade',
    weight: 'Atributo Vigor reduzido em 1 ponto permanentemente (afeta Absorção e PV Máximo). -2 dados em testes de resistência a veneno, doença e asfixia. Exige o dobro de comida e sono para se sustentar.',
    description: 'A poção devora parte de seus órgãos internos (estômago, pulmões ou fígado) para mantê-lo vivo.'
  },
  {
    id: 'voz_silenciada',
    name: 'A Voz Silenciada',
    price: 'O Preço da Palavra',
    weight: 'Mudez absoluta. Rituais e magias que exigem comandos verbais falham automaticamente (ou custam o dobro de PE se sussurrar). Falha automática em Diplomacia, Liderança ou Lábia. Impossível falar no combate.',
    description: 'A poção consome o tecido de sua laringe e suas cordas vocais, deixando um rasgo sangrento ou carne fundida.'
  },
  {
    id: 'esfola_arcana',
    name: 'A Esfola Arcana',
    price: 'O Preço da Proteção',
    weight: 'Incapaz de usar Armadura Pesada ou Média. Absorção (Vigor) rola com -2 dados permanentemente. Qualquer dano recebido por Fogo ou Ácido/Corrosão tem sua potência aumentada em +1 contra você.',
    description: 'A magia descasca vastas áreas de pele para usar de curativo, deixando a carne viva exposta e hipersensível.'
  },
  {
    id: 'medula_corrompida',
    name: 'A Medula Corrompida',
    price: 'O Preço da Restauração',
    weight: 'Toda cura (magias, poções, descanso) recupera apenas METADE do valor (arredondado para baixo). Se sofrer a condição Sangrando, sofre o dobro do dano por rodada.',
    description: 'A poção suga a medula óssea, drenando a capacidade natural de fabricar sangue e coagular feridas.'
  },
  {
    id: 'cegueira_astral',
    name: 'A Cegueira Astral',
    price: 'O Preço da Percepção Mística',
    weight: 'Perda definitiva da Visão Espiritual. Incapaz de ver auras, ler a saúde de inimigos, detectar espíritos invisíveis ou perceber resíduos mágicos em investigações.',
    description: 'A poção devora o "Olho da Mente", retrocedendo sua percepção mística à de um civil comum e indefeso.'
  }
];

/**
 * Calcula o número máximo de ticks do Relógio da Morte
 * total = 2 + Vigor / 2 (Arredondado para baixo, mínimo 1)
 */
export function calcMaxDeathClockTicks(vigor: number): number {
  const calculated = 2 + Math.floor(vigor / 2);
  return Math.max(1, calculated);
}
