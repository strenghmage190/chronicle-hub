import { ATTRIBUTES, PREDATOR_TYPES, SKILLS, V5_CLANS, V5_DISCIPLINES, type ClanDef } from "@/lib/v5/constants";
import type {
  AdvantageType,
  AttributesMap,
  SkillKey,
  SkillsMap,
} from "@/lib/v5/types";

export interface V5ClanCompendiumEntry extends ClanDef {
  bane: string;
  compulsion: string;
  sampleConcepts: string[];
}

const V5_CLAN_EXTRAS: Record<
  string,
  { bane: string; compulsion: string; sampleConcepts: string[] }
> = {
  Brujah: {
    bane: "Fúria Violenta: soma a Severidade da Perdição à dificuldade para resistir ao Frenesi de Fúria.",
    compulsion: "Rebelião: sofre -2 dados até desafiar autoridade ou quebrar uma regra vigente.",
    sampleConcepts: ["Ativista de rua", "Ex-lutador de clube clandestino", "Jornalista sindical"],
  },
  Gangrel: {
    bane: "Traço Bestial: adquire um traço físico ou comportamental animal por noites após o Frenesi.",
    compulsion: "Impulsos Ferais: retorna a instintos primitivos e evita fala complexa por uma cena.",
    sampleConcepts: ["Batedor urbano", "Veterinário noturno", "Mensageiro de rodovia"],
  },
  Malkavian: {
    bane: "Maldição Fraturada: sofre penalidade igual à Severidade da Perdição em paradas sociais/mentais sob compulsão.",
    compulsion: "Delírio: visões da Teia da Loucura impõem -2 dados até agir sobre um presságio.",
    sampleConcepts: ["Psiquiatra forense", "Curador de rádio pirata", "Detetive de padrões"],
  },
  Nosferatu: {
    bane: "Repugnância: recebe penalidade igual à Severidade da Perdição em testes baseados em aparência e disfarce.",
    compulsion: "Criptofilia: obcecado por extrair ou guardar um segredo antes de seguir adiante.",
    sampleConcepts: ["Hacker de infraestrutura", "Arquivista de necrotério", "Corretor de favores"],
  },
  Toreador: {
    bane: "Fixação Estética: perde dados iguais à Severidade da Perdição em ambientes sem beleza ou estímulo.",
    compulsion: "Obsessão: fixado em algo belo ou único; -2 dados em outras ações até contemplá-lo.",
    sampleConcepts: ["Curador de galeria", "Violinista decadente", "Estilista de elite"],
  },
  Tremere: {
    bane: "Sangue Estilhaçado: não cria Laços de Sangue facilmente e precisa de mais goles para vincular ghouls.",
    compulsion: "Perfeccionismo: -2 dados até executar uma tarefa de forma impecável ou metódica.",
    sampleConcepts: ["Ocultista acadêmico", "Químico forense", "Bibliotecário de grimórios"],
  },
  Ventrue: {
    bane: "Paladar Restrito: só se alimenta de um tipo específico de vítima mortal; outros exigem Força de Vontade.",
    compulsion: "Arrogância: precisa assumir liderança ou dar ordens; -2 dados se obedecer a outrem.",
    sampleConcepts: ["Executivo de incorporadora", "Conselheiro político", "Banqueiro privado"],
  },
  Caitiff: {
    bane: "Estigma do Pária: sem Perdição de Clã fixa, mas sofre desconfiança da sociedade vampírica e XP extra em Disciplinas.",
    compulsion: "Sem Compulsão exclusiva; sujeito às Compulsões gerais da Besta.",
    sampleConcepts: ["Sobrevivente sem Senhor", "Mercenário independente", "Desgarrado da rua"],
  },
  "Sangue-Ralo": {
    bane: "Sangue Ralo: não aprende Disciplinas tradicionais permanentemente fora da Alquimia, mas tolera melhor o sol.",
    compulsion: "Desejo Mortal: anseia provar vida humana ou calor em meio à maldição.",
    sampleConcepts: ["Recém-Abraçado confuso", "Alquimista de laboratório caseiro", "Vigia diurno"],
  },
  "Banu Haqim": {
    bane: "Sede de Julgamento: ao provar sangue de outro Membro, precisa resistir ao Frenesi de Fome.",
    compulsion: "Julgamento: precisa punir ou corrigir uma transgressão percebida antes de descansar.",
    sampleConcepts: ["Promotor incorruptível", "Auditor de segurança", "Executor de sentenças"],
  },
  Ministério: {
    bane: "Aversão à Luz: sofre dano/penalidade agravada sob luz direta intensa proporcional à Severidade da Perdição.",
    compulsion: "Transgressão: tenta induzir um aliado ou alvo a ceder a um desejo proibido.",
    sampleConcepts: ["Dono de clube noturno", "Líder de culto urbano", "Negociador de vícios"],
  },
  Lasombra: {
    bane: "Reflexo Distorcido: imagem falha em espelhos e câmeras digitais; eletrônica por toque sofre interferência.",
    compulsion: "Impiedade: precisa vencer ou dominar um obstáculo sem pedir auxílio.",
    sampleConcepts: ["Padre secularizado", "Estrategista corporativo", "Mediador do submundo"],
  },
  Hecata: {
    bane: "Beijo Doloroso: a mordida não causa êxtase e sim agonia severa, dificultando alimentação discreta.",
    compulsion: "Morbidez: obcecado por prever ou investigar a morte ou ruína iminente.",
    sampleConcepts: ["Médico legista", "Agente funerário", "Herdeiro de família mercantil"],
  },
  Ravnos: {
    bane: "Destino em Cinzas: dormir repetidamente no mesmo local traz queimaduras de ruína ligadas ao sol.",
    compulsion: "Tentação do Risco: escolhe o caminho mais ousado ou improvável por uma cena.",
    sampleConcepts: ["Ilusionista itinerante", "Contrabandista de fronteira", "Golpista carismático"],
  },
  Salubri: {
    bane: "Terceiro Olho & Sangue Precioso: terceiro olho visível sangra ao usar Disciplinas e atrai diableristas.",
    compulsion: "Compaixão Aflita: precisa tentar aliviar um sofrimento próximo mesmo com risco próprio.",
    sampleConcepts: ["Médico clandestino", "Monge errante", "Confessor noturno"],
  },
  Tzimisce: {
    bane: "Apego Territorial: precisa dormir cercado por solo ou posses ligadas à sua terra natal ou domínio.",
    compulsion: "Cobiça: exige reivindicar posse absoluta sobre algo ou alguém importante na cena.",
    sampleConcepts: ["Cirurgião plástico", "Aristocrata recluso", "Restaurador de mansões"],
  },
};

export const V5_CLAN_COMPENDIUM: V5ClanCompendiumEntry[] = V5_CLANS.map((clan) => {
  const extra = V5_CLAN_EXTRAS[clan.name] ?? {
    bane: "Consulte o livro básico para a Perdição específica.",
    compulsion: "Compulsão característica da linhagem.",
    sampleConcepts: ["Sobrevivente noturno"],
  };
  return {
    ...clan,
    ...extra,
  };
});

export interface V5PredatorEntry {
  name: (typeof PREDATOR_TYPES)[number];
  summary: string;
  specialtyOptions: Array<{ skill: SkillKey; label: string }>;
  disciplineOptions: string[];
  humanityDelta: number;
  bloodPotencyDelta?: number;
  grantsAdvantages: Array<{
    name: string;
    type: AdvantageType;
    dots: number;
    description: string;
  }>;
}

export const V5_PREDATOR_COMPENDIUM: V5PredatorEntry[] = [
  {
    name: "Beco (Alleycat)",
    summary: "Caça violenta e direta em becos, emboscadas e assaltos rápidos sob a noite.",
    specialtyOptions: [
      { skill: "intimidation", label: "Intimidação (Assalto)" },
      { skill: "brawl", label: "Briga (Agarrar)" },
    ],
    disciplineOptions: ["Rapidez", "Potência"],
    humanityDelta: -1,
    grantsAdvantages: [
      { name: "Contatos (Submundo)", type: "background", dots: 3, description: "Rede criminal ligada ao território de caça." },
    ],
  },
  {
    name: "Bolsista (Bagger)",
    summary: "Sobrevive de bolsas de sangue roubadas, compradas ou desviadas de hospitais.",
    specialtyOptions: [
      { skill: "larceny", label: "Furto (Arrombamento)" },
      { skill: "streetwise", label: "Manha (Mercado Negro)" },
    ],
    disciplineOptions: ["Feitiçaria de Sangue", "Ofuscação"],
    humanityDelta: 0,
    grantsAdvantages: [
      { name: "Estômago de Ferro", type: "merit", dots: 3, description: "Consegue digerir sangue frio, coagulado ou de bolsas médicas." },
      { name: "Inimigo (Segurança / Polícia)", type: "flaw", dots: 2, description: "Alvo de investigação por desvios de bancos de sangue." },
    ],
  },
  {
    name: "Sanguessuga (Blood Leech)",
    summary: "Alimenta-se do sangue de outros vampiros por força, coerção ou pacto perigoso.",
    specialtyOptions: [
      { skill: "brawl", label: "Briga (Membros)" },
      { skill: "stealth", label: "Furtividade (Contra Membros)" },
    ],
    disciplineOptions: ["Rapidez", "Metamorfose"],
    humanityDelta: -1,
    bloodPotencyDelta: 1,
    grantsAdvantages: [
      { name: "Segredo Sombrio (Diablerie / Caça a Membros)", type: "flaw", dots: 2, description: "Se descoberto, atrai Caçada de Sangue." },
      { name: "Presa Excluída (Mortais)", type: "flaw", dots: 2, description: "Rejeição ao alimentar-se de humanos comuns." },
    ],
  },
  {
    name: "Cortador (Cleaver)",
    summary: "Caça em segredo dentro da própria família mortal ou círculo íntimo.",
    specialtyOptions: [
      { skill: "persuasion", label: "Persuasão (Manipulação Familiar)" },
      { skill: "subterfuge", label: "Subterfúgio (Encobrimento)" },
    ],
    disciplineOptions: ["Animalismo", "Dominação"],
    humanityDelta: 0,
    grantsAdvantages: [
      { name: "Rebanho (Família)", type: "background", dots: 2, description: "Familiares que fornecem sangue sem saber da maldição." },
      { name: "Segredo Sombrio (Cortador)", type: "flaw", dots: 1, description: "Vínculo mortal perigoso diante da Máscara." },
    ],
  },
  {
    name: "Consensualista (Consensualist)",
    summary: "Nunca toma sangue sem consentimento da vítima, usando pretextos médicos ou pactos.",
    specialtyOptions: [
      { skill: "medicine", label: "Medicina (Flebotomia)" },
      { skill: "persuasion", label: "Persuasão (Vítimas)" },
    ],
    disciplineOptions: ["Auspícios", "Fortitude"],
    humanityDelta: 1,
    grantsAdvantages: [
      { name: "Quebra da Máscara (Consentimento)", type: "flaw", dots: 1, description: "Vítimas conscientes elevam o risco à Máscara." },
      { name: "Presa Excluída (Não-Consensual)", type: "flaw", dots: 1, description: "Recusa alimentar-se à força." },
    ],
  },
  {
    name: "Fazendeiro (Farmer)",
    summary: "Recusa sangue humano sempre que possível e caça animais em parques, matas ou abrigos.",
    specialtyOptions: [
      { skill: "animal_ken", label: "Empatia com Animais (Tipo específico)" },
      { skill: "survival", label: "Sobrevivência (Caça)" },
    ],
    disciplineOptions: ["Animalismo", "Metamorfose"],
    humanityDelta: 1,
    grantsAdvantages: [
      { name: "Vegano", type: "flaw", dots: 2, description: "Exige Força de Vontade para beber sangue humano." },
    ],
  },
  {
    name: "Osíris (Osiris)",
    summary: "Cultuado por um séquito, fã-clube ou igreja que oferece sangue voluntariamente.",
    specialtyOptions: [
      { skill: "occult", label: "Ocultismo (Tradição específica)" },
      { skill: "performance", label: "Performance (Campo artístico)" },
    ],
    disciplineOptions: ["Feitiçaria de Sangue", "Presença"],
    humanityDelta: 0,
    grantsAdvantages: [
      { name: "Fama ou Rebanho", type: "background", dots: 3, description: "Seguidores devotos que sustentam o personagem." },
      { name: "Inimigos", type: "flaw", dots: 2, description: "Rivais ou ex-seguidores hostis." },
    ],
  },
  {
    name: "Sandman",
    summary: "Invade quartos e alimenta-se de pessoas adormecidas sem deixar lembrança.",
    specialtyOptions: [
      { skill: "medicine", label: "Medicina (Anestésicos)" },
      { skill: "stealth", label: "Furtividade (Invasão)" },
    ],
    disciplineOptions: ["Auspícios", "Ofuscação"],
    humanityDelta: 0,
    grantsAdvantages: [
      { name: "Recursos", type: "background", dots: 1, description: "Pequena reserva obtida nas invasões noturnas." },
    ],
  },
  {
    name: "Rainha da Cena (Scene Queen)",
    summary: "Domina uma subcultura urbana específica (clubes, academia, cena punk) para caçar.",
    specialtyOptions: [
      { skill: "etiquette", label: "Etiqueta (Cena específica)" },
      { skill: "leadership", label: "Liderança (Cena específica)" },
      { skill: "streetwise", label: "Manha (Cena específica)" },
    ],
    disciplineOptions: ["Dominação", "Potência"],
    humanityDelta: 0,
    grantsAdvantages: [
      { name: "Fama (Subcultura)", type: "background", dots: 1, description: "Reconhecimento imediato no círculo escolhido." },
      { name: "Contatos", type: "background", dots: 1, description: "Informantes dentro da cena." },
      { name: "Antipatia / Presa Excluída (Forasteiros)", type: "flaw", dots: 1, description: "Dificuldade com alvos fora da subcultura." },
    ],
  },
  {name:"Extorsionário",summary:"Cobra proteção em sangue.",disciplineOptions:["Dominação","Potência"],specialtyOptions:[{skill:"intimidation",label:"Coerção"},{skill:"larceny",label:"Segurança"}],humanityDelta:0,grantsAdvantages:[{name:"Inimigo",type:"flaw",dots:2,description:"Uma vítima ou a polícia segue sua pista."}]},
  {
    name: "Sereia (Siren)",
    summary: "Seduz vítimas em encontros íntimos de uma noite para beber durante o êxtase.",
    specialtyOptions: [
      { skill: "persuasion", label: "Persuasão (Sedução)" },
      { skill: "subterfuge", label: "Subterfúgio (Sedução)" },
    ],
    disciplineOptions: ["Fortitude", "Presença"],
    humanityDelta: 0,
    grantsAdvantages: [
      { name: "Belo", type: "merit", dots: 2, description: "+1 dado em paradas sociais apropriadas." },
      { name: "Inimigo (Ex-amante / Caçador)", type: "flaw", dots: 1, description: "Alguém do passado investiga seu rastro." },
    ],
  },
];

export interface V5DisciplinePowerEntry {
  id: string;
  discipline: (typeof V5_DISCIPLINES)[number];
  level: number;
  name: string;
  cost: string;
  dicePool: string;
  amalgam?: string;
  summary: string;
}

export const V5_DISCIPLINE_POWERS: V5DisciplinePowerEntry[] = [
  // Animalismo
  { id: "ani-1-vinculo", discipline: "Animalismo", level: 1, name: "Vínculo Familiar", cost: "Grátis", dicePool: "Carisma + Empatia c/ Animais", summary: "Cria laço duradouro com um animal companheiro." },
  { id: "ani-1-sentir", discipline: "Animalismo", level: 1, name: "Sentir a Besta", cost: "Grátis", dicePool: "Raciocínio + Empatia c/ Animais", summary: "Percebe hostilidade, Fome e natureza sobrenatural." },
  { id: "ani-2-sussurros", discipline: "Animalismo", level: 2, name: "Sussurros Selvagens", cost: "1 Teste de Sangue", dicePool: "Manipulação + Empatia c/ Animais", summary: "Comunica-se e dá comandos simples a animais." },
  { id: "ani-3-aplacar", discipline: "Animalismo", level: 3, name: "Aplacar a Besta", cost: "1 Teste de Sangue", dicePool: "Carisma + Empatia c/ Animais", summary: "Acalma emoções intensas ou encerra Frenesi em um alvo." },
  { id: "ani-4-comunhao", discipline: "Animalismo", level: 4, name: "Comunhão de Espíritos", cost: "1 Teste de Sangue", dicePool: "Manipulação + Empatia c/ Animais", summary: "Possui os sentidos e o corpo de um animal." },
  { id: "ani-5-enxame", discipline: "Animalismo", level: 5, name: "Domínio Animal", cost: "2 Testes de Sangue", dicePool: "Carisma + Empatia c/ Animais", summary: "Convoca e comanda bandos ou enxames na área." },

  // Auspícios
  { id: "aus-1-sentidos", discipline: "Auspícios", level: 1, name: "Sentidos Aguçados", cost: "Grátis", dicePool: "Raciocínio + Perseverança", summary: "Amplia visão, audição e olfato muito além do humano." },
  { id: "aus-1-sentir-invisivel", discipline: "Auspícios", level: 1, name: "Sentir o Invisível", cost: "Grátis", dicePool: "Raciocínio + Auspícios", summary: "Detecta presenças ocultas, fantasmas e Ofuscação." },
  { id: "aus-2-premonicao", discipline: "Auspícios", level: 2, name: "Premonição", cost: "Grátis ou 1 Teste de Sangue", dicePool: "Perseverança + Auspícios", summary: "Recebe vislumbres repentinos de perigo ou pistas." },
  { id: "aus-3-ler-alma", discipline: "Auspícios", level: 3, name: "Ler a Alma", cost: "1 Teste de Sangue", dicePool: "Inteligência + Auspícios", summary: "Lê a aura emocional e natureza sobrenatural de um alvo." },
  { id: "aus-3-tocar-espirito", discipline: "Auspícios", level: 3, name: "Tocar o Espírito", cost: "1 Teste de Sangue", dicePool: "Inteligência + Auspícios", summary: "Extrai impressões psíquicas de objetos e locais." },
  { id: "aus-4-telepatia", discipline: "Auspícios", level: 4, name: "Telepatia", cost: "1 Teste de Sangue", dicePool: "Perseverança + Auspícios", summary: "Lê pensamentos superficiais ou projeta mensagens mentais." },
  { id: "aus-5-clarividencia", discipline: "Auspícios", level: 5, name: "Clarividência", cost: "1 Teste de Sangue", dicePool: "Inteligência + Auspícios", summary: "Observa à distância qualquer lugar familiar." },

  // Feitiçaria de Sangue
  { id: "fsg-1-corrosivo", discipline: "Feitiçaria de Sangue", level: 1, name: "Toque Corrosivo", cost: "1 Teste de Sangue", dicePool: "Perseverança + Feitiçaria", summary: "Torna o próprio sangue ácido para corroer objetos." },
  { id: "fsg-1-gosto", discipline: "Feitiçaria de Sangue", level: 1, name: "Um Gosto pelo Sangue", cost: "Grátis", dicePool: "Perseverança + Feitiçaria", summary: "Identifica geração, clã e ressonância por uma gota." },
  { id: "fsg-2-extinguir", discipline: "Feitiçaria de Sangue", level: 2, name: "Extinguir Vitae", cost: "1 Teste de Sangue", dicePool: "Inteligência + Feitiçaria", summary: "Aumenta a Fome de outro vampiro à distância." },
  { id: "fsg-3-potencia", discipline: "Feitiçaria de Sangue", level: 3, name: "Sangue de Potência", cost: "1 Teste de Sangue", dicePool: "Perseverança + Feitiçaria", summary: "Eleva temporariamente a Potência do Sangue." },
  { id: "fsg-4-roubo", discipline: "Feitiçaria de Sangue", level: 4, name: "Roubo de Vitae", cost: "1 Teste de Sangue", dicePool: "Raciocínio + Feitiçaria", summary: "Suga sangue de vítimas mortais à distância." },
  { id: "fsg-5-caldeirao", discipline: "Feitiçaria de Sangue", level: 5, name: "Caldeirão de Sangue", cost: "1 Teste de Sangue", dicePool: "Perseverança + Feitiçaria", summary: "Ferve o sangue nas veias da vítima com dano massivo." },

  // Rapidez
  { id: "rap-1-graca", discipline: "Rapidez", level: 1, name: "Graça Felina", cost: "Grátis", dicePool: "Passivo", summary: "Equilíbrio perfeito em beiradas, cordas e superfícies estreitas." },
  { id: "rap-1-reflexos", discipline: "Rapidez", level: 1, name: "Reflexos Rápidos", cost: "Grátis", dicePool: "Passivo", summary: "Reações instantâneas e ações menores extras sem penalidade." },
  { id: "rap-2-agilidade", discipline: "Rapidez", level: 2, name: "Agilidade", cost: "1 Teste de Sangue", dicePool: "Passivo", summary: "Soma o nível de Rapidez a testes de Atletismo e esquiva." },
  { id: "rap-3-pisar-vento", discipline: "Rapidez", level: 3, name: "Piscar de Olhos", cost: "1 Teste de Sangue", dicePool: "Destreza + Atletismo", summary: "Cruza até 50 metros em um instante para alcançar alvos." },
  { id: "rap-4-tiro-relampago", discipline: "Rapidez", level: 4, name: "Saque Infalível", cost: "1 Teste de Sangue", dicePool: "Passivo", summary: "Embainha e ataca com velocidade impossível de rastrear." },
  { id: "rap-5-golpe-relampago", discipline: "Rapidez", level: 5, name: "Golpe Relâmpago", cost: "1 Teste de Sangue", dicePool: "Ataque sem reação", summary: "Desfere ataque tão rápido que impede defesa ou esquiva." },

  // Dominação
  { id: "dom-1-nublar", discipline: "Dominação", level: 1, name: "Nublar Memória", cost: "Grátis", dicePool: "Carisma + Dominação", summary: "Apaga os últimos minutos da memória de um mortal." },
  { id: "dom-1-compelir", discipline: "Dominação", level: 1, name: "Compelir", cost: "Grátis", dicePool: "Carisma + Dominação", summary: "Impõe um comando simples e imediato por contato visual." },
  { id: "dom-2-mesmerizar", discipline: "Dominação", level: 2, name: "Mesmerizar", cost: "1 Teste de Sangue", dicePool: "Manipulação + Dominação", summary: "Implanta comandos complexos ou condicionados na mente." },
  { id: "dom-3-mente-esquecida", discipline: "Dominação", level: 3, name: "Mente Esquecida", cost: "1 Teste de Sangue", dicePool: "Manipulação + Dominação", summary: "Reescreve ou apaga memórias inteiras de uma vítima." },
  { id: "dom-4-decreto", discipline: "Dominação", level: 4, name: "Racionalizar", cost: "Grátis (passivo)", dicePool: "Passivo", summary: "Vítimas inventam desculpas lógicas para obedecer." },
  { id: "dom-5-manipulacao-massas", discipline: "Dominação", level: 5, name: "Manipulação em Massa", cost: "1 Teste de Sangue", dicePool: "Manipulação + Dominação", summary: "Aplica Dominação a um grupo inteiro de uma só vez." },

  // Fortitude
  { id: "for-1-resiliencia", discipline: "Fortitude", level: 1, name: "Resiliência", cost: "Grátis", dicePool: "Passivo", summary: "Soma o nível de Fortitude à Vitalidade máxima." },
  { id: "for-1-mente-inabalavel", discipline: "Fortitude", level: 1, name: "Mente Inabalável", cost: "Grátis", dicePool: "Passivo", summary: "Soma Fortitude para resistir a poderes mentais e coerção." },
  { id: "for-2-resistencia", discipline: "Fortitude", level: 2, name: "Resistência", cost: "1 Teste de Sangue", dicePool: "Passivo", summary: "Reduz dano Superficial sofrido pelo nível de Fortitude." },
  { id: "for-3-desafiar-bane", discipline: "Fortitude", level: 3, name: "Desafiar a Perdição", cost: "1 Teste de Sangue", dicePool: "Raciocínio + Sobrevivência", summary: "Converte temporariamente dano Agravado em Superficial." },
  { id: "for-4-pele-marmore", discipline: "Fortitude", level: 4, name: "Armadura do Desespero", cost: "1 Teste de Sangue", dicePool: "Passivo", summary: "Pele endurece como pedra e quebra armas comuns." },
  { id: "for-5-prowess", discipline: "Fortitude", level: 5, name: "Proeza da Carne", cost: "1 Teste de Sangue", dicePool: "Passivo", summary: "Torna-se praticamente imune a danos físicos por um turno." },

  // Ofuscação
  { id: "ofu-1-manto", discipline: "Ofuscação", level: 1, name: "Manto de Sombras", cost: "Grátis", dicePool: "Passivo", summary: "Fica invisível enquanto permanecer imóvel na penumbra." },
  { id: "ofu-1-silencio", discipline: "Ofuscação", level: 1, name: "Silêncio da Morte", cost: "Grátis", dicePool: "Passivo", summary: "Anula passos e ruídos corporais ao se mover." },
  { id: "ofu-2-passagem", discipline: "Ofuscação", level: 2, name: "Passagem Invisível", cost: "1 Teste de Sangue", dicePool: "Passivo", summary: "Permite caminhar e agir fora da percepção alheia." },
  { id: "ofu-3-fantasma", discipline: "Ofuscação", level: 3, name: "Fantasma na Máquina", cost: "Passivo", dicePool: "Passivo", summary: "Ofuscação passa a enganar câmeras e gravações." },
  { id: "ofu-3-mil-faces", discipline: "Ofuscação", level: 3, name: "Máscara de Mil Faces", cost: "1 Teste de Sangue", dicePool: "Passivo", summary: "Projeta a aparência de um estranho comum." },
  { id: "ofu-4-desaparecer", discipline: "Ofuscação", level: 4, name: "Desaparecer", cost: "1 Teste de Sangue", dicePool: "Raciocínio + Ofuscação", summary: "Some mesmo diante de observadores atentos." },
  { id: "ofu-5-impostor", discipline: "Ofuscação", level: 5, name: "Disfarce do Impostor", cost: "1 Teste de Sangue", dicePool: "Raciocínio + Ofuscação", summary: "Assume com precisão a voz e aparência de alguém real." },

  // Oblívio
  { id: "obl-1-olhos", discipline: "Oblívio", level: 1, name: "Olhos da Sombra", cost: "Grátis", dicePool: "Passivo", summary: "Enxerga perfeitamente na escuridão absoluta e vê espectros." },
  { id: "obl-2-mortalha", discipline: "Oblívio", level: 2, name: "Mortalha da Noite", cost: "1 Teste de Sangue", dicePool: "Passivo", summary: "Projeta trevas densas que cegam e sufocam mortais." },
  { id: "obl-3-bracos", discipline: "Oblívio", level: 3, name: "Braços do Abismo", cost: "1 Teste de Sangue", dicePool: "Perseverança + Oblívio", summary: "Conjura tentáculos de sombra capazes de agarrar e golpear." },
  { id: "obl-4-passo-estigio", discipline: "Oblívio", level: 4, name: "Mortalha Estígia", cost: "1 Teste de Sangue", dicePool: "Passivo", summary: "Silencia e apaga fontes de luz ao redor." },
  { id: "obl-5-passo-sombra", discipline: "Oblívio", level: 5, name: "Passo nas Sombras", cost: "1 Teste de Sangue", dicePool: "Passivo", summary: "Teleporta-se de uma sombra para outra à vista." },

  // Potência
  { id: "pot-1-salto", discipline: "Potência", level: 1, name: "Salto Poderoso", cost: "Grátis", dicePool: "Passivo", summary: "Salta distâncias e alturas sobre-humanas." },
  { id: "pot-1-letal", discipline: "Potência", level: 1, name: "Corpo Letal", cost: "Grátis", dicePool: "Passivo", summary: "Ataques desarmados causam dano Agravado a mortais." },
  { id: "pot-2-proeza", discipline: "Potência", level: 2, name: "Proeza", cost: "1 Teste de Sangue", dicePool: "Passivo", summary: "Soma o nível de Potência a dano corpo a corpo e feitos de Força." },
  { id: "pot-3-agarrao", discipline: "Potência", level: 3, name: "Agarrão Brutal", cost: "1 Teste de Sangue", dicePool: "Passivo", summary: "Imobiliza e esmaga alvos com força imparável." },
  { id: "pot-4-furia-terra", discipline: "Potência", level: 4, name: "Punho de Caim", cost: "1 Teste de Sangue", dicePool: "Passivo", summary: "Mãos causam dano Agravado até contra outros vampiros." },
  { id: "pot-5-terremoto", discipline: "Potência", level: 5, name: "Impacto Sísmico", cost: "2 Testes de Sangue", dicePool: "Força + Potência", summary: "Golpeia o chão gerando onda de choque que derruba inimigos." },

  // Presença
  { id: "pre-1-fascinio", discipline: "Presença", level: 1, name: "Fascínio", cost: "Grátis", dicePool: "Passivo", summary: "Soma Presença a testes sociais de atração e charme." },
  { id: "pre-1-amedrontar", discipline: "Presença", level: 1, name: "Amedrontar", cost: "Grátis", dicePool: "Força + Intimidação / Presença", summary: "Irradia ameaça sobrenatural capaz de paralisar mortais." },
  { id: "pre-2-beijo", discipline: "Presença", level: 2, name: "Beijo Persistente", cost: "Grátis", dicePool: "Passivo", summary: "Vítimas mordidas desenvolvem dependência emocional." },
  { id: "pre-3-olhar", discipline: "Presença", level: 3, name: "Olhar Aterrorizante", cost: "1 Teste de Sangue", dicePool: "Carisma + Presença", summary: "Induz pânico e fuga imediata pelo olhar." },
  { id: "pre-4-convocacao", discipline: "Presença", level: 4, name: "Convocação", cost: "1 Teste de Sangue", dicePool: "Manipulação + Presença", summary: "Atrai alguém conhecido até sua presença à distância." },
  { id: "pre-5-majestade", discipline: "Presença", level: 5, name: "Majestade", cost: "2 Testes de Sangue", dicePool: "Carisma + Presença", summary: "Torna quase impossível atacar ou contrariar o vampiro." },

  // Metamorfose
  { id: "met-1-olhos", discipline: "Metamorfose", level: 1, name: "Olhos da Besta", cost: "Grátis", dicePool: "Passivo", summary: "Brilho carmesim que enxerga na escuridão total." },
  { id: "met-1-peso", discipline: "Metamorfose", level: 1, name: "Peso da Pena", cost: "Grátis", dicePool: "Passivo", summary: "Altera massa corporal para cair sem dano." },
  { id: "met-2-armas", discipline: "Metamorfose", level: 2, name: "Armas Selvagens", cost: "1 Teste de Sangue", dicePool: "Passivo", summary: "Manifesta garras que causam dano letal e bônus de combate." },
  { id: "met-3-fusao", discipline: "Metamorfose", level: 3, name: "Fusão com a Terra", cost: "1 Teste de Sangue", dicePool: "Passivo", summary: "Afunda no solo natural para dormir protegido do sol." },
  { id: "met-4-forma", discipline: "Metamorfose", level: 4, name: "Mudança de Forma", cost: "1 Teste de Sangue", dicePool: "Passivo", summary: "Transforma-se em lobo ou outro predador." },
  { id: "met-5-nevoa", discipline: "Metamorfose", level: 5, name: "Forma de Névoa", cost: "1 a 3 Testes de Sangue", dicePool: "Passivo", summary: "Dissolve o corpo em bruma impenetrável a ataques físicos." },

  // Alquimia Sangue-Ralo
  { id: "alq-1-neblina", discipline: "Alquimia Sangue-Ralo", level: 1, name: "Falsa Vida", cost: "Destilação", dicePool: "Raciocínio + Alquimia", summary: "Permite respirar, aquecer a pele e comer como mortal." },
  { id: "alq-2-envelopar", discipline: "Alquimia Sangue-Ralo", level: 2, name: "Envolver em Névoa", cost: "Destilação", dicePool: "Destreza + Alquimia", summary: "Cria cortina de neblina alquímica densa." },
  { id: "alq-3-falso-sol", discipline: "Alquimia Sangue-Ralo", level: 3, name: "Desfigurar / Falsificar Disciplina", cost: "Destilação", dicePool: "Inteligência + Alquimia", summary: "Reproduz temporariamente um poder de Disciplina nível 2." },
];

export function getV5PowersByDiscipline(
  discipline: string,
  maxLevel?: number
): V5DisciplinePowerEntry[] {
  const target = discipline.trim().toLowerCase();
  return V5_DISCIPLINE_POWERS.filter(
    (p) =>
      p.discipline.toLowerCase() === target &&
      (maxLevel === undefined || p.level <= maxLevel)
  );
}

export interface V5AdvantageCatalogEntry {
  id: string;
  name: string;
  type: AdvantageType;
  minDots: number;
  maxDots: number;
  summary: string;
}

export const V5_ADVANTAGES_CATALOG: V5AdvantageCatalogEntry[] = [
  // Antecedentes
  { id: "bg-aliados", name: "Aliados", type: "background", minDots: 1, maxDots: 5, summary: "Contatos humanos leais que ajudam em tarefas práticas." },
  { id: "bg-contatos", name: "Contatos", type: "background", minDots: 1, maxDots: 5, summary: "Informantes espalhados pela cidade que fornecem rumores e dados." },
  { id: "bg-fama", name: "Fama", type: "background", minDots: 1, maxDots: 5, summary: "Reconhecimento público que abre portas mas facilita exposição." },
  { id: "bg-rebanho", name: "Rebanho", type: "background", minDots: 1, maxDots: 5, summary: "Grupo de mortais de onde se alimentar com segurança." },
  { id: "bg-influencia", name: "Influência", type: "background", minDots: 1, maxDots: 5, summary: "Peso político, policial, financeiro ou midiático na cidade." },
  { id: "bg-mascara", name: "Máscara", type: "background", minDots: 1, maxDots: 2, summary: "Documentos, histórico financeiro e identidade falsa crível." },
  { id: "bg-mawla", name: "Mawla", type: "background", minDots: 1, maxDots: 5, summary: "Um mentor entre os Membros oferece orientação e proteção." },
  { id: "bg-lacaio", name: "Lacaio", type: "background", minDots: 1, maxDots: 5, summary: "Servo dedicado (mortal ou ghoul) leal ao vampiro." },
  { id: "bg-recursos", name: "Recursos", type: "background", minDots: 1, maxDots: 5, summary: "Renda, patrimônio e liquidez para compras e subornos." },
  { id: "bg-refugio", name: "Refúgio", type: "background", minDots: 1, maxDots: 3, summary: "Abrigo seguro para dormir durante o dia." },
  { id: "bg-status", name: "Status", type: "background", minDots: 1, maxDots: 5, summary: "Reputação e respeito junto à Camarilla, Anarquistas ou Seita local." },
  // Qualidades
  { id: "mer-belo", name: "Belo", type: "merit", minDots: 2, maxDots: 2, summary: "+1 dado em paradas sociais adequadas." },
  { id: "mer-deslumbrante", name: "Deslumbrante", type: "merit", minDots: 4, maxDots: 4, summary: "+2 dados em paradas sociais adequadas." },
  { id: "mer-estomago", name: "Estômago de Ferro", type: "merit", minDots: 3, maxDots: 3, summary: "Permite ingerir sangue frio, coagulado ou de bolsas." },
  { id: "mer-comer", name: "Comer Comida", type: "merit", minDots: 2, maxDots: 2, summary: "Consegue engolir comida e bebida sem vomitar imediatamente." },
  { id: "mer-linguista", name: "Linguista", type: "merit", minDots: 1, maxDots: 5, summary: "Fluência em idiomas adicionais." },
  { id: "mer-voz", name: "Voz Encantadora", type: "merit", minDots: 2, maxDots: 2, summary: "+2 dados em Performance, Persuasão ou Liderança usando a voz." },
  { id: "mer-tolerancia", name: "Tolerância a Sangue (Elo)", type: "merit", minDots: 3, maxDots: 3, summary: "Resiste mais facilmente a Laços de Sangue." },
  // Defeitos
  { id: "flw-inimigo", name: "Inimigo", type: "flaw", minDots: 1, maxDots: 2, summary: "Alguém ativo tenta prejudicar seus planos." },
  { id: "flw-infamia", name: "Infâmia", type: "flaw", minDots: 1, maxDots: 5, summary: "Má reputação conhecida entre mortais ou Membros." },
  { id: "flw-presa-excluida", name: "Presa Excluída", type: "flaw", minDots: 1, maxDots: 1, summary: "Recusa beber de um grupo específico de vítimas." },
  { id: "flw-sem-refugio", name: "Sem Refúgio", type: "flaw", minDots: 1, maxDots: 1, summary: "Precisa improvisar abrigo seguro a cada amanhecer." },
  { id: "flw-segredo", name: "Segredo Sombrio", type: "flaw", minDots: 1, maxDots: 2, summary: "Informação comprometedora que destruiria sua posição social." },
  { id: "flw-repulsivo", name: "Aparência Repulsiva", type: "flaw", minDots: 1, maxDots: 2, summary: "Penalidade de -1 ou -2 dados em interações sociais." },
  { id: "flw-sem-mascara", name: "Sem Máscara", type: "flaw", minDots: 2, maxDots: 2, summary: "Sem documentos válidos na era digital." },
  { id: "flw-perseguidor", name: "Perseguidor", type: "flaw", minDots: 1, maxDots: 2, summary: "Caçador, investigador ou ex-aliado segue seu rastro." },
  // Loresheets
  { id: "lor-helena", name: "Descendente de Helena", type: "loresheet", minDots: 1, maxDots: 5, summary: "Influência sedutora e raízes antigas na noite." },
  { id: "lor-hardestadt", name: "Descendente de Hardestadt", type: "loresheet", minDots: 1, maxDots: 5, summary: "Tradição e prestígio ligados à fundação da Camarilla." },
];

export interface V5GenerationPreset {
  generation: number;
  label: string;
  bloodPotency: number;
  note: string;
}

export const V5_GENERATION_PRESETS: V5GenerationPreset[] = [
  { generation: 13, label: "13ª Geração — Neófito (Padrão)", bloodPotency: 1, note: "Criação padrão de Neófito (BP 1)." },
  { generation: 12, label: "12ª Geração — Neófito", bloodPotency: 1, note: "Neófito clássico (BP 1)." },
  { generation: 11, label: "11ª Geração — Ancilla", bloodPotency: 2, note: "Ancilla mais antigo (+BP 2)." },
  { generation: 10, label: "10ª Geração — Ancilla", bloodPotency: 2, note: "Sangue denso de Ancilla (BP 2)." },
  { generation: 14, label: "14ª Geração — Sangue-Ralo", bloodPotency: 0, note: "Geração crepuscular (BP 0)." },
  { generation: 15, label: "15ª Geração — Sangue-Ralo", bloodPotency: 0, note: "Geração crepuscular (BP 0)." },
  { generation: 16, label: "16ª Geração — Sangue-Ralo", bloodPotency: 0, note: "Geração crepuscular (BP 0)." },
];

export type V5SkillSpreadId = "jack_of_all_trades" | "balanced" | "specialist";

export interface V5SkillSpreadDef {
  id: V5SkillSpreadId;
  label: string;
  description: string;
  targets: Record<1 | 2 | 3 | 4, number>;
}

export const V5_SKILL_SPREADS: V5SkillSpreadDef[] = [
  {
    id: "jack_of_all_trades",
    label: "Faz-Tudo",
    description: "1×3, 8×2, 10×1 (versátil em quase tudo)",
    targets: { 4: 0, 3: 1, 2: 8, 1: 10 },
  },
  {
    id: "balanced",
    label: "Equilibrado",
    description: "3×3, 5×2, 7×1 (bom balanço de grupo)",
    targets: { 4: 0, 3: 3, 2: 5, 1: 7 },
  },
  {
    id: "specialist",
    label: "Especialista",
    description: "1×4, 3×3, 3×2, 3×1 (muito forte no foco)",
    targets: { 4: 1, 3: 3, 2: 3, 1: 3 },
  },
];

export const V5_FREE_SPECIALTY_SKILLS: SkillKey[] = [
  "academics",
  "craft",
  "performance",
  "science",
];

export interface V5SpreadValidation<TLevel extends number> {
  counts: Record<TLevel, number>;
  targets: Record<TLevel, number>;
  remaining: Record<TLevel, number>;
  isComplete: boolean;
}

export const V5_ATTRIBUTE_TARGETS = { 4: 1, 3: 3, 2: 4, 1: 1 } as const;

export function validateV5AttributeSpread(
  attrs: AttributesMap
): V5SpreadValidation<1 | 2 | 3 | 4> {
  const targets = V5_ATTRIBUTE_TARGETS;
  const counts: Record<1 | 2 | 3 | 4, number> = { 4: 0, 3: 0, 2: 0, 1: 0 };
  let hasInvalid = false;

  for (const attr of ATTRIBUTES) {
    const val = attrs[attr.key] ?? 1;
    if (val === 1 || val === 2 || val === 3 || val === 4) {
      counts[val] += 1;
    } else {
      hasInvalid = true;
    }
  }

  const remaining: Record<1 | 2 | 3 | 4, number> = {
    4: targets[4] - counts[4],
    3: targets[3] - counts[3],
    2: targets[2] - counts[2],
    1: targets[1] - counts[1],
  };

  const isComplete =
    !hasInvalid &&
    remaining[4] === 0 &&
    remaining[3] === 0 &&
    remaining[2] === 0 &&
    remaining[1] === 0;

  return { counts, targets, remaining, isComplete };
}

export function validateV5SkillSpread(
  skills: SkillsMap,
  spreadId: V5SkillSpreadId
): V5SpreadValidation<1 | 2 | 3 | 4> {
  const spread = V5_SKILL_SPREADS.find((s) => s.id === spreadId) ?? V5_SKILL_SPREADS[1];
  const targets = spread.targets;
  const counts: Record<1 | 2 | 3 | 4, number> = { 4: 0, 3: 0, 2: 0, 1: 0 };
  let hasInvalid = false;

  for (const sk of SKILLS) {
    const val = skills[sk.key] ?? 0;
    if (val === 0) continue;
    if (val === 1 || val === 2 || val === 3 || val === 4) {
      counts[val] += 1;
    } else {
      hasInvalid = true;
    }
  }

  const remaining: Record<1 | 2 | 3 | 4, number> = {
    4: targets[4] - counts[4],
    3: targets[3] - counts[3],
    2: targets[2] - counts[2],
    1: targets[1] - counts[1],
  };

  const isComplete =
    !hasInvalid &&
    remaining[4] === 0 &&
    remaining[3] === 0 &&
    remaining[2] === 0 &&
    remaining[1] === 0;

  return { counts, targets, remaining, isComplete };
}
