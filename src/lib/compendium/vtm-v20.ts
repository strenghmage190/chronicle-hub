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
  page?: string;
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
  { id: "v20-rap-1", discipline: "Rapidez", level: 1, name: "Velocidade Nível 1", page: "142", summary: "Some 1 dado às rolagens de Destreza. No começo do turno, cada ponto convertido em ação física extra custa 1 de sangue e retira um dado desse bônus. O gasto pode exceder o limite de geração. Resolva as ações extras ao fim do turno, com parada completa e sem subdividi-las." },
  { id: "v20-rap-2", discipline: "Rapidez", level: 2, name: "Velocidade Nível 2", page: "142", summary: "Some 2 dados às rolagens de Destreza. No começo do turno, cada ponto convertido em ação física extra custa 1 de sangue e retira um dado desse bônus. O gasto pode exceder o limite de geração. Resolva as ações extras ao fim do turno, com parada completa e sem subdividi-las." },
  { id: "v20-rap-3", discipline: "Rapidez", level: 3, name: "Velocidade Nível 3", page: "142", summary: "Some 3 dados às rolagens de Destreza. No começo do turno, cada ponto convertido em ação física extra custa 1 de sangue e retira um dado desse bônus. O gasto pode exceder o limite de geração. Resolva as ações extras ao fim do turno, com parada completa e sem subdividi-las." },
  { id: "v20-rap-4", discipline: "Rapidez", level: 4, name: "Velocidade Nível 4", page: "142", summary: "Some 4 dados às rolagens de Destreza. No começo do turno, cada ponto convertido em ação física extra custa 1 de sangue e retira um dado desse bônus. O gasto pode exceder o limite de geração. Resolva as ações extras ao fim do turno, com parada completa e sem subdividi-las." },
  { id: "v20-rap-5", discipline: "Rapidez", level: 5, name: "Velocidade Nível 5", page: "142", summary: "Some 5 dados às rolagens de Destreza. No começo do turno, cada ponto convertido em ação física extra custa 1 de sangue e retira um dado desse bônus. O gasto pode exceder o limite de geração. Resolva as ações extras ao fim do turno, com parada completa e sem subdividi-las." },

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
  { id: "v20-for-1", discipline: "Fortitude", level: 1, name: "Resistência Nível 1", page: "158", summary: "Some 1 dado ao Vigor para absorver contusão ou dano letal. Contra agravado, inclusive fogo e sol, role apenas os dados de Fortitude. O nível indica o total, sem somar os níveis anteriores." },
  { id: "v20-for-2", discipline: "Fortitude", level: 2, name: "Resistência Nível 2", page: "158", summary: "Some 2 dados ao Vigor para absorver contusão ou dano letal. Contra agravado, inclusive fogo e sol, role apenas os dados de Fortitude. O nível indica o total, sem somar os níveis anteriores." },
  { id: "v20-for-3", discipline: "Fortitude", level: 3, name: "Resistência Nível 3", page: "158", summary: "Some 3 dados ao Vigor para absorver contusão ou dano letal. Contra agravado, inclusive fogo e sol, role apenas os dados de Fortitude. O nível indica o total, sem somar os níveis anteriores." },
  { id: "v20-for-4", discipline: "Fortitude", level: 4, name: "Resistência Nível 4", page: "158", summary: "Some 4 dados ao Vigor para absorver contusão ou dano letal. Contra agravado, inclusive fogo e sol, role apenas os dados de Fortitude. O nível indica o total, sem somar os níveis anteriores." },
  { id: "v20-for-5", discipline: "Fortitude", level: 5, name: "Resistência Nível 5", page: "158", summary: "Some 5 dados ao Vigor para absorver contusão ou dano letal. Contra agravado, inclusive fogo e sol, role apenas os dados de Fortitude. O nível indica o total, sem somar os níveis anteriores." },

  // Necromancia
  { id: "v20-nec-1", discipline: "Necromancia", level: 1, name: "Visão da Mortalha", page: "163", summary: "Na Trilha das Cinzas, role Percepção + Prontidão sobrenatural (Awareness), dificuldade 7. Durante a cena, veja através da Mortalha os fantasmas no mundo dos mortos. Isso não permite conversar com eles." },
  { id: "v20-nec-2", discipline: "Necromancia", level: 2, name: "Invocar Espírito", page: "161", summary: "Conheça o nome do fantasma e tenha um objeto que ele tocou em vida. Gaste 1 de sangue e role Manipulação + Ocultismo contra a maior dificuldade entre 7 e a Força de Vontade do espírito. O chamado não obriga o espírito a obedecer." },
  { id: "v20-nec-3", discipline: "Necromancia", level: 3, name: "Compelir Espírito", page: "161–162", summary: "Com o fantasma presente, conhecendo seu nome e com um objeto que ele manuseou em vida, gaste 1 de sangue. Dispute Manipulação + Ocultismo contra a Força de Vontade dele, ambos com dificuldade 6. Os sucessos líquidos determinam o grau de controle." },
  { id: "v20-nec-4", discipline: "Necromancia", level: 4, name: "Assombrar", page: "162", summary: "No local ou tocando o objeto, gaste 1 de sangue e traga o fantasma. Role Manipulação + Ocultismo, dificuldade 4 ou a Força de Vontade atual do espírito se resistir, mínimo 4. Para objetos, some 1 à dificuldade. Cada sucesso o prende por uma noite. Gaste 1 de Força de Vontade para estender a uma semana ou um ponto permanente para um ano e um dia." },
  { id: "v20-nec-5", discipline: "Necromancia", level: 5, name: "Tormento", page: "162–163", summary: "Ataque o fantasma sem sair do mundo dos vivos. Role Vigor + Empatia contra a Força de Vontade atual dele. Cada sucesso causa um nível de dano letal à forma espiritual." },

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
  { id: "v20-pot-1", discipline: "Potência", level: 1, name: "Força Sobre-Humana Nível 1", page: "192", summary: "Some 1 dado a todas as rolagens de Força. Gastar 1 ponto de sangue converte esses dados em igual número de sucessos automáticos durante o turno. Em Briga e Armas Brancas, aplique-os ao dano." },
  { id: "v20-pot-2", discipline: "Potência", level: 2, name: "Força Sobre-Humana Nível 2", page: "192", summary: "Some 2 dados a todas as rolagens de Força. Gastar 1 ponto de sangue converte esses dados em igual número de sucessos automáticos durante o turno. Em Briga e Armas Brancas, aplique-os ao dano." },
  { id: "v20-pot-3", discipline: "Potência", level: 3, name: "Força Sobre-Humana Nível 3", page: "192", summary: "Some 3 dados a todas as rolagens de Força. Gastar 1 ponto de sangue converte esses dados em igual número de sucessos automáticos durante o turno. Em Briga e Armas Brancas, aplique-os ao dano." },
  { id: "v20-pot-4", discipline: "Potência", level: 4, name: "Força Sobre-Humana Nível 4", page: "192", summary: "Some 4 dados a todas as rolagens de Força. Gastar 1 ponto de sangue converte esses dados em igual número de sucessos automáticos durante o turno. Em Briga e Armas Brancas, aplique-os ao dano." },
  { id: "v20-pot-5", discipline: "Potência", level: 5, name: "Força Sobre-Humana Nível 5", page: "192", summary: "Some 5 dados a todas as rolagens de Força. Gastar 1 ponto de sangue converte esses dados em igual número de sucessos automáticos durante o turno. Em Briga e Armas Brancas, aplique-os ao dano." },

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
  { id: "v20-qts-1", discipline: "Quietus", level: 1, name: "Silêncio da Morte", page: "203", summary: "Gaste 1 ponto de sangue para silenciar por uma hora os sons gerados num raio de 6 m ao seu redor. Sons vindos de fora continuam audíveis dentro da área." },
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
  page?: string;
  name: string;
  cost: number;
  summary: string;
}

export const V20_MERITS_CATALOG: V20MeritFlawEntry[] = [
  { name: "Sentidos Aguçados", cost: 1, page: "479–480", summary: "Escolha um sentido. Reduza em 2 a dificuldade de tarefas que dependam dele. O benefício pode ser combinado com Auspícios." },
  { name: "Rubor de Saúde", cost: 2, page: "480", summary: "Você conserva a cor de uma pessoa viva e a pele só é levemente fria ao toque, o que facilita passar por mortal." },
  { name: "Ingerir Alimentos", cost: 1, page: "480", summary: "Você consegue comer e apreciar o sabor, mas não digere nem obtém nutrição. Precisa regurgitar o alimento durante a noite." },
  { name: "Senso Comum", cost: 1, summary: "Recebe alertas do Mestre antes de decisões catastróficas." },
  { name: "Concentração", cost: 1, summary: "Não sofre penalidade por distrações menores." },
  { name: "Aptidão Linguística", cost: 1, page: "484", summary: "Aprenda um idioma além do nativo. Cada nova compra desta qualidade concede outro idioma." },
  { name: "Vontade de Ferro", cost: 3, page: "485", summary: "Exige Força de Vontade 8 ou mais. Eleva em 3 a dificuldade de Dominação, Demência e magia que altera a mente. Contra poderes de nível 6 e 7, o aumento cai para 2 e 1, respectivamente. Não protege contra níveis superiores, Presença ou manipulação emocional." },
  { name: "Laço de Sangue Quebrado", cost: 5, page: "494", summary: "Você é imune ao Laço de Sangue. Tremere não podem adquirir esta qualidade." },
  { name: "Ambidestro", cost: 1, summary: "Sem penalidade ao usar a mão não dominante." },
  { name: "Temerário", cost: 3, page: "480", summary: "Em ações excepcionalmente perigosas fora de combate, some 3 dados e ignore um dado de falha crítica. Em geral, exige dificuldade 8 ou mais e risco de perder pelo menos três níveis de vitalidade." },
  { name: "Código de Honra", cost: 2, page: "484", summary: "Defina seu código com o Narrador. Some 2 dados aos testes de Força de Vontade ou Virtude para seguir o código ou evitar violá-lo." },
  { name: "Dádiva da Sorte", cost: 3, page: "493", summary: "Repita até três rolagens malsucedidas por história, inclusive falhas críticas. Cada rolagem só pode ser repetida uma vez." },
];

export const V20_FLAWS_CATALOG: V20MeritFlawEntry[] = [
  { name: "Presa Exclusiva", cost: 1, page: "485", summary: "Escolha uma categoria de presa que você se recusa a caçar. Alimentar-se dela por acidente provoca frenesi automático e exige teste para evitar perda de Humanidade ou Trilha, dificuldade 7. Ver outro vampiro se alimentar dela também pode provocar frenesi. Indisponível para Ventrue." },
  { name: "Pesadelos", cost: 1, page: "485", summary: "Ao acordar, teste Força de Vontade com dificuldade 7. Na falha, perca um dado em todas as ações da noite. Em falha crítica, acredite estar preso no pesadelo mesmo depois de acordar." },
  { name: "Cura Lenta", cost: 3, page: "483", summary: "Curar um nível de contusão ou dano letal custa 2 de sangue. Recupere apenas um nível agravado a cada cinco dias, mantendo os custos normais de sangue e Força de Vontade." },
  { name: "Fobias (Leve / Grave)", cost: 2, page: "486", summary: "Diante do objeto de sua fobia, role Coragem na dificuldade indicada pelo Narrador. Se falhar, afaste-se do que provocou o medo." },
  { name: "Vício / Compulsão", cost: 3, page: "482", summary: "Escolha uma substância que prejudica seu personagem. Se o sangue ingerido não contiver essa substância, você entra em frenesi automaticamente." },
  { name: "Inimigo", cost: 2, page: "490", summary: "Uma pessoa ou grupo tenta prejudicá-lo. O valor varia de 1 a 5 pontos conforme a força do inimigo. No extremo, pode ser um Matusalém ou rival sobrenatural equivalente." },
  { name: "Segredo Sombrio", cost: 1, summary: "Fato comprometedor que arruinaria sua posição." },
  { name: "Aversão a Símbolos Sagrados", cost: 3, page: "495", summary: "Mesmo uma cruz comum exige Força de Vontade, dificuldade 9. Se falhar, fuja dela pelo resto da cena. Em falha crítica, o contato ainda causa um nível agravado por turno, sem absorção mesmo com Fortitude." },
  { name: "Maldição da Estaca / Imobilidade", cost: 2, summary: "Vulnerabilidade acentuada ou paralisia prolongada." },
  { name: "Aparência Monstruosa", cost: 3, page: "482", summary: "O Abraço reduziu sua Aparência a zero. O defeito não pode ser escolhido por Nosferatu nem por linhagens que já comecem com Aparência zero." },
  { name: "Sono Pesado", cost: 1, page: "485", summary: "A dificuldade de qualquer teste para despertar durante o dia aumenta em 2." },
  { name: "Marca da Caçada", cost: 4, page: "491", summary: "Um caçador fanático persegue você por considerá-lo uma ameaça à humanidade. Seus associados mortais e vampiros também podem virar alvos." },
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
