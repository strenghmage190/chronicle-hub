import { V20_BACKGROUNDS, V20_DISCIPLINES } from "@/lib/systems/v20";

export interface V20ArchetypeEntry {
  name: string;
  willpowerHook: string;
}

export const V20_ARCHETYPES: V20ArchetypeEntry[] = [
  { name: "Arquiteto", willpowerHook: "Construir algo duradouro ou de grande valor." },
  { name: "Autocrata", willpowerHook: "Assumir controle incontestado de um grupo ou situação." },
  { name: "Bon Vivant", willpowerHook: "Celebrar prazeres intensos com outros envolvidos." },
  { name: "Bravo", willpowerHook: "Conseguir o que deseja por intimidação ou força." },
  { name: "Cuidador", willpowerHook: "Proteger ou confortar alguém vulnerável." },
  { name: "Celebrante", willpowerHook: "Converter outros à própria paixão ou causa." },
  { name: "Criança", willpowerHook: "Convencer outros a cuidar de seus desejos." },
  { name: "Competidor", willpowerHook: "Superar um rival em disputa clara." },
  { name: "Conformista", willpowerHook: "Contribuir para a coesão do grupo dominante." },
  { name: "Conivente", willpowerHook: "Enganar ou explorar outro para obter vantagem." },
  { name: "Ranzinza", willpowerHook: "Apontar falhas que os demais ignoraram." },
  { name: "Desviante", willpowerHook: "Chocar ou romper normas sociais estabelecidas." },
  { name: "Diretor", willpowerHook: "Organizar um grupo para cumprir uma meta." },
  { name: "Fanático", willpowerHook: "Cumprir um objetivo maior da própria devoção." },
  { name: "Galante", willpowerHook: "Deslumbrar e conquistar admiração em cena." },
  { name: "Juiz", willpowerHook: "Resolver conflito com veredito equilibrado e justo." },
  { name: "Solitário", willpowerHook: "Completar tarefa difícil totalmente sozinho." },
  { name: "Mártir", willpowerHook: "Sacrificar-se pelo bem de um protegido ou causa." },
  { name: "Monstro", willpowerHook: "Entregar-se à crueldade ou a impulsos bestiais." },
  { name: "Pedagogo", willpowerHook: "Transmitir conhecimento decisivo a outro." },
  { name: "Penitente", willpowerHook: "Buscar perdão ou reparação por um erro real." },
  { name: "Perfeccionista", willpowerHook: "Realizar um feito sem falhas." },
  { name: "Rebelde", willpowerHook: "Derrubar ou desafiar uma autoridade opressora." },
  { name: "Sobrevivente", willpowerHook: "Escapar vivo de situação aparentemente fatal." },
  { name: "Visionário", willpowerHook: "Inspirar outros a seguir uma visão nova." },
];

export interface V20DisciplinePowerEntry {
  id: string;
  discipline: (typeof V20_DISCIPLINES)[number];
  level: number;
  name: string;
  summary: string;
}

export const V20_DISCIPLINE_POWERS: V20DisciplinePowerEntry[] = [
  // Animalismo
  { id: "v20-ani-1", discipline: "Animalismo", level: 1, name: "Sussurros Selvagens", summary: "Fala e comanda animais pelo contato visual." },
  { id: "v20-ani-2", discipline: "Animalismo", level: 2, name: "O Chamado", summary: "Convoca animais de uma espécie próxima." },
  { id: "v20-ani-3", discipline: "Animalismo", level: 3, name: "Acalmar a Besta", summary: "Silencia a Besta em mortais ou outros Membros." },
  { id: "v20-ani-4", discipline: "Animalismo", level: 4, name: "Subjugação do Espírito", summary: "Transfere a mente para o corpo de um animal." },
  { id: "v20-ani-5", discipline: "Animalismo", level: 5, name: "Liberar a Besta", summary: "Projeta a própria Besta para provocar Frenesi em outrem." },

  // Auspícios
  { id: "v20-aus-1", discipline: "Auspícios", level: 1, name: "Sentidos Aguçados", summary: "Multiplica acuidade de todos os sentidos." },
  { id: "v20-aus-2", discipline: "Auspícios", level: 2, name: "Percepção da Aura", summary: "Enxerga cores emocionais e traços sobrenaturais." },
  { id: "v20-aus-3", discipline: "Auspícios", level: 3, name: "Toque do Espírito", summary: "Lê memórias residuais impregnadas em objetos." },
  { id: "v20-aus-4", discipline: "Auspícios", level: 4, name: "Telepatia", summary: "Comunica-se e lê pensamentos à distância." },
  { id: "v20-aus-5", discipline: "Auspícios", level: 5, name: "Projeção Psíquica", summary: "Deixa o corpo em forma astral pelo mundo." },

  // Rapidez
  { id: "v20-rap-1", discipline: "Rapidez", level: 1, name: "Velocidade Nível 1", summary: "+1 dado em Destreza ou 1 ação física extra por turno (1 sangue)." },
  { id: "v20-rap-2", discipline: "Rapidez", level: 2, name: "Velocidade Nível 2", summary: "+2 dados em Destreza ou até 2 ações extras por turno." },
  { id: "v20-rap-3", discipline: "Rapidez", level: 3, name: "Velocidade Nível 3", summary: "+3 dados em Destreza ou até 3 ações extras por turno." },
  { id: "v20-rap-4", discipline: "Rapidez", level: 4, name: "Velocidade Nível 4", summary: "+4 dados em Destreza ou até 4 ações extras por turno." },
  { id: "v20-rap-5", discipline: "Rapidez", level: 5, name: "Velocidade Nível 5", summary: "+5 dados em Destreza ou até 5 ações extras por turno." },

  // Quimerismo
  { id: "v20-qui-1", discipline: "Quimerismo", level: 1, name: "Fogo-Fátuo", summary: "Cria ilusão estática para um único sentido." },
  { id: "v20-qui-2", discipline: "Quimerismo", level: 2, name: "Fata Morgana", summary: "Cria ilusão completa que afeta todos os sentidos." },
  { id: "v20-qui-3", discipline: "Quimerismo", level: 3, name: "Aparição", summary: "Faz a ilusão mover-se de forma independente." },
  { id: "v20-qui-4", discipline: "Quimerismo", level: 4, name: "Permanência", summary: "Mantém a ilusão ativa mesmo sem atenção contínua." },
  { id: "v20-qui-5", discipline: "Quimerismo", level: 5, name: "Realidade Horrenda", summary: "Ilusão causa dano psicológico ou físico real ao alvo." },

  // Demência
  { id: "v20-dem-1", discipline: "Demência", level: 1, name: "Paixão", summary: "Amplifica ou entorpece emoções já presentes no alvo." },
  { id: "v20-dem-2", discipline: "Demência", level: 2, name: "Assombração da Alma", summary: "Provoca alucinações sensoriais perturbadoras." },
  { id: "v20-dem-3", discipline: "Demência", level: 3, name: "Olhos do Caos", summary: "Enxerga verdades ocultas e perturbações nos padrões." },
  { id: "v20-dem-4", discipline: "Demência", level: 4, name: "Voz da Loucura", summary: "Induz Frenesi ou histeria em ouvintes." },
  { id: "v20-dem-5", discipline: "Demência", level: 5, name: "Insanidade Total", summary: "Despertar imediato de perturbações severas no alvo." },

  // Dominação
  { id: "v20-dom-1", discipline: "Dominação", level: 1, name: "Comando", summary: "Uma única palavra imposta com obediência imediata." },
  { id: "v20-dom-2", discipline: "Dominação", level: 2, name: "Mesmerismo", summary: "Ordens complexas ou sugestões pós-hipnóticas." },
  { id: "v20-dom-3", discipline: "Dominação", level: 3, name: "Mente Esquecida", summary: "Apaga e reescreve memórias específicas." },
  { id: "v20-dom-4", discipline: "Dominação", level: 4, name: "Condicionamento", summary: "Torna a vítima gradualmente submissa à vontade do mestre." },
  { id: "v20-dom-5", discipline: "Dominação", level: 5, name: "Possessão", summary: "Assume controle integral do corpo de um mortal." },

  // Fortitude
  { id: "v20-for-1", discipline: "Fortitude", level: 1, name: "Resistência Nível 1", summary: "+1 dado automático de absorção contra todo dano (inclui agravado)." },
  { id: "v20-for-2", discipline: "Fortitude", level: 2, name: "Resistência Nível 2", summary: "+2 dados extras de absorção contra contusão, letal e agravado." },
  { id: "v20-for-3", discipline: "Fortitude", level: 3, name: "Resistência Nível 3", summary: "+3 dados extras de absorção contra qualquer fonte de dano." },
  { id: "v20-for-4", discipline: "Fortitude", level: 4, name: "Resistência Nível 4", summary: "+4 dados extras de absorção, mesmo contra sol e fogo." },
  { id: "v20-for-5", discipline: "Fortitude", level: 5, name: "Resistência Nível 5", summary: "+5 dados extras de absorção contra ferimentos extremos." },

  // Necromancia
  { id: "v20-nec-1", discipline: "Necromancia", level: 1, name: "Visão da Mortalha", summary: "Vê fantasmas e a aura da morte." },
  { id: "v20-nec-2", discipline: "Necromancia", level: 2, name: "Invocar Espírito", summary: "Chama um fantasma específico pelo nome ou relíquia." },
  { id: "v20-nec-3", discipline: "Necromancia", level: 3, name: "Compelir Espírito", summary: "Submete o fantasma a obedecer ordens diretas." },
  { id: "v20-nec-4", discipline: "Necromancia", level: 4, name: "Assombrar", summary: "Prende um espírito a um lugar ou vítima." },
  { id: "v20-nec-5", discipline: "Necromancia", level: 5, name: "Tormento", summary: "Atinge diretamente fantasmas no mundo espiritual." },

  // Ofuscação
  { id: "v20-ofu-1", discipline: "Ofuscação", level: 1, name: "Manto de Sombras", summary: "Oculta-se enquanto permanecer parado na sombra." },
  { id: "v20-ofu-2", discipline: "Ofuscação", level: 2, name: "Presença Invisível", summary: "Move-se sem ser notado por observadores." },
  { id: "v20-ofu-3", discipline: "Ofuscação", level: 3, name: "Máscara das Mil Faces", summary: "Altera a percepção de aparência e voz." },
  { id: "v20-ofu-4", discipline: "Ofuscação", level: 4, name: "Desaparecimento do Olho da Mente", summary: "Some diante de quem já o observava." },
  { id: "v20-ofu-5", discipline: "Ofuscação", level: 5, name: "Manto da Reunião", summary: "Estende a invisibilidade a um grupo de aliados." },

  // Tenebrosidade
  { id: "v20-ten-1", discipline: "Tenebrosidade", level: 1, name: "Jogo de Sombras", summary: "Molda sombras próximas para intimidar ou ocultar." },
  { id: "v20-ten-2", discipline: "Tenebrosidade", level: 2, name: "Mortalha da Noite", summary: "Cria esfera de escuridão total que apaga luzes." },
  { id: "v20-ten-3", discipline: "Tenebrosidade", level: 3, name: "Braços do Abismo", summary: "Invoca tentáculos de sombra com Força e Destreza próprias." },
  { id: "v20-ten-4", discipline: "Tenebrosidade", level: 4, name: "Metamorfose Sombria", summary: "Assume forma híbrida envolta em trevas cortantes." },
  { id: "v20-ten-5", discipline: "Tenebrosidade", level: 5, name: "Corpo de Sombras", summary: "Torna-se sombra viva imune a armas mundanas." },

  // Potência
  { id: "v20-pot-1", discipline: "Potência", level: 1, name: "Força Sobre-Humana Nível 1", summary: "+1 dado ou 1 sucesso automático (1 sangue) em Força." },
  { id: "v20-pot-2", discipline: "Potência", level: 2, name: "Força Sobre-Humana Nível 2", summary: "+2 dados ou 2 sucessos automáticos (1 sangue) em Força." },
  { id: "v20-pot-3", discipline: "Potência", level: 3, name: "Força Sobre-Humana Nível 3", summary: "+3 dados ou 3 sucessos automáticos em golpes e feitos." },
  { id: "v20-pot-4", discipline: "Potência", level: 4, name: "Força Sobre-Humana Nível 4", summary: "+4 dados ou 4 sucessos automáticos em Força." },
  { id: "v20-pot-5", discipline: "Potência", level: 5, name: "Força Sobre-Humana Nível 5", summary: "+5 dados ou 5 sucessos automáticos devastadores." },

  // Presença
  { id: "v20-pre-1", discipline: "Presença", level: 1, name: "Fascínio", summary: "Atrai olhares e atenção completa dos presentes." },
  { id: "v20-pre-2", discipline: "Presença", level: 2, name: "Olhar Aterrorizante", summary: "Impõe terror primordial ao revelar a natureza predadora." },
  { id: "v20-pre-3", discipline: "Presença", level: 3, name: "Transe", summary: "Torna ouvintes devotos e ansiosos por agradar." },
  { id: "v20-pre-4", discipline: "Presença", level: 4, name: "Convocação", summary: "Atrai alguém conhecido através da cidade até si." },
  { id: "v20-pre-5", discipline: "Presença", level: 5, name: "Majestade", summary: "Aura quase absoluta impede ataques e desacato." },

  // Metamorfose
  { id: "v20-met-1", discipline: "Metamorfose", level: 1, name: "Olhos da Besta", summary: "Brilho vermelho permite enxergar na escuridão total." },
  { id: "v20-met-2", discipline: "Metamorfose", level: 2, name: "Garras da Besta", summary: "Garras causam dano Agravado letal em combate." },
  { id: "v20-met-3", discipline: "Metamorfose", level: 3, name: "Fusão com a Terra", summary: "Entra no solo para escapar do sol diurno." },
  { id: "v20-met-4", discipline: "Metamorfose", level: 4, name: "Forma da Besta", summary: "Transforma-se em lobo ou morcego." },
  { id: "v20-met-5", discipline: "Metamorfose", level: 5, name: "Forma de Névoa", summary: "Dissolve o corpo em neblina quase invulnerável." },

  // Quietus
  { id: "v20-qts-1", discipline: "Quietus", level: 1, name: "Silêncio da Morte", summary: "Anula todo som em pequena área ao redor." },
  { id: "v20-qts-2", discipline: "Quietus", level: 2, name: "Toque do Escorpião", summary: "Transforma sangue em veneno debilitante." },
  { id: "v20-qts-3", discipline: "Quietus", level: 3, name: "Chamado de Dagon", summary: "Racha vasos internos da vítima à distância." },
  { id: "v20-qts-4", discipline: "Quietus", level: 4, name: "Carícia de Baal", summary: "Lâminas banhadas em Vitae causam dano Agravado." },
  { id: "v20-qts-5", discipline: "Quietus", level: 5, name: "Sabor da Morte", summary: "Cospe ácido mortal de Vitae corrompida." },

  // Serpentis
  { id: "v20-ser-1", discipline: "Serpentis", level: 1, name: "Olhos da Serpente", summary: "Hipnotiza mortais mantendo contato visual." },
  { id: "v20-ser-2", discipline: "Serpentis", level: 2, name: "Língua da Áspide", summary: "Língua bifurcada suga sangue e causa dano agravado." },
  { id: "v20-ser-3", discipline: "Serpentis", level: 3, name: "Pele da Víbora", summary: "Escamas flexíveis absorvem até dano agravado." },
  { id: "v20-ser-4", discipline: "Serpentis", level: 4, name: "Forma da Cobra", summary: "Assume forma de grande serpente venenosa." },
  { id: "v20-ser-5", discipline: "Serpentis", level: 5, name: "Coração das Trevas", summary: "Remove e esconde o próprio coração fora do corpo." },

  // Taumaturgia (Linha do Sangue)
  { id: "v20-tau-1", discipline: "Taumaturgia", level: 1, name: "Um Gosto pelo Sangue", summary: "Lê geração, clã e idade por uma gota de Vitae." },
  { id: "v20-tau-2", discipline: "Taumaturgia", level: 2, name: "Fúria do Sangue", summary: "Força outro Membro a gastar pontos de sangue." },
  { id: "v20-tau-3", discipline: "Taumaturgia", level: 3, name: "Sangue de Potência", summary: "Reduz efetivamente a geração por uma cena." },
  { id: "v20-tau-4", discipline: "Taumaturgia", level: 4, name: "Roubo de Vitae", summary: "Atrai sangue de alvos vivos pelo ar." },
  { id: "v20-tau-5", discipline: "Taumaturgia", level: 5, name: "Caldeirão de Sangue", summary: "Ferve o sangue da vítima causando dano letal/agravado." },

  // Vicissitude
  { id: "v20-vic-1", discipline: "Vicissitude", level: 1, name: "Aspecto Maleável", summary: "Altera feições, voz e estatura livremente." },
  { id: "v20-vic-2", discipline: "Vicissitude", level: 2, name: "Moldar Carne", summary: "Esculpe carne própria ou de terceiros com as mãos." },
  { id: "v20-vic-3", discipline: "Vicissitude", level: 3, name: "Moldar Ossos", summary: "Reestrutura ossos para criar esporões ou deformidades." },
  { id: "v20-vic-4", discipline: "Vicissitude", level: 4, name: "Forma Horrenda", summary: "Assume forma monstruosa Zulo de combate." },
  { id: "v20-vic-5", discipline: "Vicissitude", level: 5, name: "Forma de Sangue", summary: "Converte o próprio corpo em Vitae consciente." },
];

export function getV20PowersByDiscipline(
  discipline: string,
  maxLevel?: number
): V20DisciplinePowerEntry[] {
  const target = discipline.trim().toLowerCase();
  return V20_DISCIPLINE_POWERS.filter(
    (p) =>
      p.discipline.toLowerCase() === target &&
      (maxLevel === undefined || p.level <= maxLevel)
  );
}

export interface V20BackgroundEntry {
  name: (typeof V20_BACKGROUNDS)[number];
  summary: string;
}

const V20_BG_SUMMARIES: Record<(typeof V20_BACKGROUNDS)[number], string> = {
  Aliados: "Mortais confiáveis que ajudam por amizade ou interesse.",
  "Identidade Alternativa": "Identidade documentada paralela para disfarce.",
  Contatos: "Fontes de informação em setores da cidade.",
  Domínio: "Área geográfica reconhecida como seu território de caça.",
  Fama: "Notoriedade pública entre mortais.",
  Geração: "Aproxima o vampiro de Caim (cada ponto reduz 1 da 13ª Geração).",
  Rebanho: "Recipientes regulares que permitem alimentação segura.",
  Influência: "Controle sobre instituições civis, políticas ou policiais.",
  Mentor: "Ancião ou patrono que orienta e protege.",
  Recursos: "Capital financeiro, imóveis e renda mensal.",
  Lacaios: "Ghouls ou servos leais sob seu comando.",
  Status: "Posição e respeito dentro da Seita.",
};

export const V20_BACKGROUND_CATALOG: V20BackgroundEntry[] = V20_BACKGROUNDS.map((name) => ({
  name,
  summary: V20_BG_SUMMARIES[name],
}));

export interface V20MeritFlawEntry {
  name: string;
  cost: number;
  summary: string;
}

export const V20_MERITS_CATALOG: V20MeritFlawEntry[] = [
  { name: "Sentidos Aguçados", cost: 1, summary: "-2 na dificuldade de testes de Percepção." },
  { name: "Rubor de Saúde", cost: 2, summary: "Aparência naturalmente rosada e quente." },
  { name: "Ingerir Alimentos", cost: 1, summary: "Pode comer e beber normalmente antes de regurgitar." },
  { name: "Senso Comum", cost: 1, summary: "Recebe alertas do Mestre antes de decisões catastróficas." },
  { name: "Concentração", cost: 1, summary: "Não sofre penalidade por distrações menores." },
  { name: "Aptidão Linguística", cost: 1, summary: "Fala idiomas adicionais fluentemente." },
  { name: "Vontade de Ferro", cost: 3, summary: "Resistência extrema (+3 na dificuldade contra Dominação)." },
  { name: "Laço de Sangue Quebrado", cost: 4, summary: "Imune a novos Laços de Sangue." },
  { name: "Ambidestro", cost: 1, summary: "Sem penalidade ao usar a mão não dominante." },
  { name: "Temerário", cost: 3, summary: "+3 dados em manobras arriscadas e físicas." },
  { name: "Código de Honra", cost: 2, summary: "+2 dados para resistir a tentações que violem o código." },
  { name: "Dádiva da Sorte", cost: 3, summary: "Permite re-rolar três testes falhos por história." },
];

export const V20_FLAWS_CATALOG: V20MeritFlawEntry[] = [
  { name: "Presa Exclusiva", cost: 3, summary: "Só se alimenta de um tipo bem específico de vítima." },
  { name: "Pesadelos", cost: 1, summary: "Acorda abalado (-1 dado por toda a noite em falhas)." },
  { name: "Cura Lenta", cost: 3, summary: "Exige 2 pontos de sangue para curar cada nível de dano." },
  { name: "Fobias (Leve / Grave)", cost: 2, summary: "Medo irracional capaz de disparar Rötschreck." },
  { name: "Vício / Compulsão", cost: 2, summary: "Exige Teste de Autocontrole diante do gatilho." },
  { name: "Inimigo", cost: 2, summary: "Adversário ativo busca sua destruição." },
  { name: "Segredo Sombrio", cost: 1, summary: "Fato comprometedor que arruinaria sua posição." },
  { name: "Aversão a Símbolos Sagrados", cost: 2, summary: "Recua diante de símbolos de fé verdadeira." },
  { name: "Maldição da Estaca / Imobilidade", cost: 2, summary: "Vulnerabilidade acentuada ou paralisia prolongada." },
  { name: "Aparência Monstruosa", cost: 2, summary: "Reduz Aparência e dificulta interações humanas." },
  { name: "Sono Pesado", cost: 2, summary: "Dificuldade extrema para despertar durante o dia." },
  { name: "Marca da Caçada", cost: 3, summary: "Alvo conhecido de caçadores ou seita rival." },
];

export interface V20PriorityValidation {
  targets: { a: number; b: number; c: number };
  remaining: { a: number; b: number; c: number };
  isComplete: boolean;
}

export function validateV20Priorities(
  spent: { a: number; b: number; c: number },
  priorityOrder: { a: 0 | 1 | 2; b: 0 | 1 | 2; c: 0 | 1 | 2 },
  targetsTuple: readonly [number, number, number]
): V20PriorityValidation {
  const targets = {
    a: targetsTuple[priorityOrder.a],
    b: targetsTuple[priorityOrder.b],
    c: targetsTuple[priorityOrder.c],
  };
  const remaining = {
    a: targets.a - spent.a,
    b: targets.b - spent.b,
    c: targets.c - spent.c,
  };
  const isComplete = remaining.a === 0 && remaining.b === 0 && remaining.c === 0;
  return { targets, remaining, isComplete };
}
