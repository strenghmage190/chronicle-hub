import { ATTRIBUTES, PREDATOR_TYPES, SKILLS, V5_CLANS, V5_DISCIPLINES, type ClanDef } from "@/lib/v5/constants";
import disciplineEntries from "../../../compendio/json/vtm_v5/disciplinas.json";
import type {
  AdvantageType,
  AttributesMap,
  Discipline,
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
  prerequisite?: string;
  aliases?: readonly string[];
  summary: string;
}

// The book catalog includes base powers and the supplements already used by the compendium.
const POWER_CORRECTIONS: Record<string, Partial<V5DisciplinePowerEntry>> = {
  "diretiva-submersa-submerged-directive": { prerequisite: "Hipnotismo" },
  "beijo-persistente-lingering-kiss": {
    summary: "A vítima da alimentação ganha um bônus temporário em um Atributo Social e pode sofrer abstinência quando o efeito termina.",
  },
  "nivel-2-valeren": { level: 3 },
  "nivel-2-obeah": { name: "Panaceia (Obeah)", cost: "1 Checagem de Sangue", summary: "Acalma o alvo e ajuda a recuperar Força de Vontade. Curar outro alvo na mesma noite também tem custo em Força de Vontade." },
  "nivel-5-aliviar-a-alma-bestial-unburdening-the-bestial-soul": { prerequisite: "Panaceia (Obeah)" },
  "onde-a-mortalha-afina-where-the-shroud-thins": {
    dicePool: "Inteligência + Oblívio",
    summary: "Avalia a densidade da Mortalha para estimar a dificuldade das Cerimônias no local.",
  },
  "centelha-de-furia-spark-of-rage": {
    dicePool: "",
    summary: "Aumenta a agressividade de uma multidão; pode provocar frenesi de fúria em vampiros.",
  },
  "amedrontar-daunt": { dicePool: "", cost: "Gratuito" },
};

const LEGACY_POWER_NAMES: Record<string, string[]> = {
  "vincular-famulo-bond-famulus": ["Vínculo Familiar"],
  "sussurros-ferais-feral-whispers": ["Sussurros Selvagens"],
  "subsumir-o-espirito-subsume-the-spirit": ["Comunhão de Espíritos"],
  "sentir-o-oculto-sense-the-unseen": ["Sentir o Invisível"],
  "toque-do-espirito-spirit-s-touch": ["Tocar o Espírito"],
  "vitae-corrosiva-corrosive-vitae": ["Toque Corrosivo"],
  "gosto-pelo-sangue-a-taste-for-blood": ["Um Gosto pelo Sangue"],
  "velocidade-fleetness": ["Agilidade"],
  "piscar-blink": ["Piscar de Olhos"],
  "mira-infalivel-unerring-aim": ["Saque Infalível"],
  "hipnotismo-mesmerize": ["Mesmerizar"],
  "a-mente-esquecida-the-forgetful-mind": ["Mente Esquecida"],
  "tenacidade-toughness": ["Resistência"],
  "desafiar-perdicao-defy-bane": ["Desafiar a Perdição"],
  "manto-das-sombras-cloak-of-shadows": ["Manto de Sombras"],
  "mascara-das-mil-faces-mask-of-a-thousand-faces": ["Máscara de Mil Faces"],
  "visao-do-oblivio-oblivion-s-sight": ["Olhos da Sombra"],
  "bracos-de-ahriman-arms-of-ahriman": ["Braços do Abismo"],
  "passo-das-sombras-shadow-step": ["Passo nas Sombras"],
  "salto-imponente-soaring-leap": ["Salto Poderoso"],
  "punho-de-caine-fist-of-caine": ["Punho de Caim"],
  "abalo-sismico-earthshock": ["Impacto Sísmico"],
  "convocar-summon": ["Convocação"],
  "armas-ferais-feral-weapons": ["Armas Selvagens"],
  "mudar-de-forma-shapechange": ["Mudança de Forma"],
};

export function normalizeV5Terminology(text: string): string {
  return text
    .replace(/\bDeterminação\b/g, "Perseverança")
    .replace(/\bPercepção\b/g, "Prontidão")
    .replace(/\bErudição\b/g, "Acadêmicos")
    .replace(/\bLadroagem\b/g, "Furto")
    .replace(/\bLábia\b/g, "Subterfúgio")
    .replace(/\bCompostura\b/g, "Autocontrole");
}

function powerField(description: string, label: string): string {
  const marked = description.match(new RegExp(String.raw`\*\*(?:${label}):\*\*\s*([\s\S]*?)(?=\s*\||\s*-\s*\*\*|$)`, "i"))?.[1];
  const plain = description.match(new RegExp(String.raw`(?:^|[.]\s+)(?:${label}):\s*(.*?)(?=\.\s+(?:[A-ZÀ-Ú]|$)|$)`, "i"))?.[1];
  return (marked ?? plain ?? "").replace(/[*_]/g, "").trim();
}

const bookPowers: V5DisciplinePowerEntry[] = disciplineEntries.flatMap((entry) => {
  const discipline = V5_DISCIPLINES.find((name) => entry.categoria.includes(`${name} (*`));
  const level = Number(`${entry.categoria} ${entry.nome}`.match(/Nível ([1-5])\b/)?.[1]);
  if (!discipline || !level || entry.id === "nivel-2-beijo-persistente-lingering-kiss-errata") return [];

  const name = entry.nome.replace(/^Nível [1-5] — /, "").split(" (*")[0].replace(/\*/g, "").trim();
  const amalgam = `${entry.nome} ${entry.descricao}`.match(/Amálgama:(?:\*\*)?\s*([\p{L} ]+ [1-5])/u)?.[1];
  const prerequisite = powerField(entry.descricao, "Pré-requisito").replace(/\.$/, "");
  return [{
    id: entry.id,
    discipline,
    level,
    name,
    cost: powerField(entry.descricao, "Custo"),
    dicePool: normalizeV5Terminology(powerField(entry.descricao, "Parada(?: de Dados)?")),
    aliases: [
      ...(LEGACY_POWER_NAMES[entry.id] ?? []),
      ...(entry.nome.match(/\(\*([^*]+)\*\)/)?.slice(1) ?? []),
    ],
    amalgam,
    prerequisite: prerequisite || undefined,
    summary: powerField(entry.descricao, "Sistema") || entry.descricao.replace(/^\*\([^)]*\)\* ?/, "").split(/ (?:Custo|Parada|Duração):/)[0],
    ...POWER_CORRECTIONS[entry.id],
  }];
});

// References: Paradox VTM Wiki / Animalism, Auspex, Dominate, Oblivion and Thin-blood Alchemy.
const additionalPowers: V5DisciplinePowerEntry[] = [
  { id: "ani-mensageiro-animal", discipline: "Animalismo", level: 2, name: "Mensageiro Animal", cost: "1 Checagem de Sangue por noite", dicePool: "", amalgam: "Auspícios 1", summary: "Envia o fâmulo para entregar uma mensagem." },
  { id: "aus-revelar-temperamento", discipline: "Auspícios", level: 2, name: "Revelar Temperamento", cost: "1 Checagem de Sangue", dicePool: "Inteligência + Auspícios", summary: "Identifica a Ressonância do alvo ou de sua alimentação recente." },
  { id: "dom-devocao-servil", discipline: "Dominação", level: 1, name: "Devoção Servil", cost: "Gratuito", dicePool: "", amalgam: "Fortitude 1", summary: "Protege os servos sujeitos ao Vínculo de Sangue da Dominação de outros vampiros." },
  { id: "obl-escuridao-interior", discipline: "Oblívio", level: 5, name: "A Escuridão Interior", cost: "2 Checagens de Sangue", dicePool: "Manipulação + Oblívio", summary: "Invoca uma entidade sombria que persegue e tenta destruir o hospedeiro." },
  { id: "alq-alcance-distante", discipline: "Alquimia Sangue-Ralo", level: 1, name: "Alcance Distante", cost: "1 Checagem de Sangue", dicePool: "Perseverança + Alquimia", summary: "Atrai ou empurra objetos ou pessoas à distância." },
  { id: "alq-bruma", discipline: "Alquimia Sangue-Ralo", level: 1, name: "Bruma", aliases: ["Névoa"], cost: "1 Checagem de Sangue", dicePool: "", summary: "Produz uma névoa que dificulta enxergar o alquimista." },
  { id: "alq-2-envelopar", discipline: "Alquimia Sangue-Ralo", level: 2, name: "Envolver em Névoa", aliases: ["Envolver"], cost: "1 Checagem de Sangue", dicePool: "Raciocínio + Alquimia", summary: "Gera uma névoa densa ao redor de um alvo." },
  { id: "alq-defracionar", discipline: "Alquimia Sangue-Ralo", level: 3, name: "Desfracionar", aliases: ["Defracionar"], cost: "Gratuito", dicePool: "", summary: "Processa sangue armazenado para que possa saciar a Fome de outros vampiros." },
  { id: "alq-hieros-gamos", discipline: "Alquimia Sangue-Ralo", level: 3, name: "Profane Hieros Gamos", cost: "1 Checagem de Sangue ou 1 dano Agravado para mortais", dicePool: "", summary: "Altera a forma humana do alvo para corresponder à sua forma desejada." },
  { id: "alq-impulso-aereo", discipline: "Alquimia Sangue-Ralo", level: 4, name: "Impulso Aéreo", cost: "1 Checagem de Sangue", dicePool: "Força + Alquimia", summary: "Permite ao alquimista se deslocar pelo ar." },
  { id: "alq-despertar-adormecido", discipline: "Alquimia Sangue-Ralo", level: 5, name: "Despertar o Adormecido", cost: "1 Checagem de Sangue", dicePool: "", summary: "Ajuda a trazer um vampiro de volta do torpor." },
  ...([2, 3, 4, 5].map((level): V5DisciplinePowerEntry => ({
    id: `alq-imitar-${level}`,
    discipline: "Alquimia Sangue-Ralo",
    level,
    name: `Imitar Disciplina (poder de nível ${level - 1})`,
    cost: "Custo do poder imitado",
    dicePool: "Parada do poder imitado",
    summary: "Reproduz um poder específico de uma Disciplina que foi usado na destilação da fórmula.",
  }))),
];

export const V5_DISCIPLINE_POWERS = [...bookPowers, ...additionalPowers].sort((a, b) => a.level - b.level);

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

export function getV5PowerRequirementIssues(
  power: Pick<V5DisciplinePowerEntry, "amalgam" | "prerequisite"> & { discipline: string },
  disciplines: readonly Pick<Discipline, "name" | "level" | "powers">[],
): string[] {
  const issues: string[] = [];
  const amalgam = power.amalgam?.match(/^(.+) ([1-5])$/);
  if (amalgam) {
    const supporting = disciplines.find((discipline) => discipline.name === amalgam[1]);
    if ((supporting?.level ?? 0) < Number(amalgam[2])) {
      issues.push(`Amálgama: exige ${amalgam[1]} ${amalgam[2]}●`);
    }
  }
  if (power.prerequisite) {
    const catalogPower = getV5PowersByDiscipline(power.discipline).find((entry) => entry.name === power.prerequisite);
    const names = [power.prerequisite, ...(catalogPower?.aliases ?? [])];
    const discipline = disciplines.find((entry) => entry.name === power.discipline && entry.level > 0);
    if (!discipline?.powers.some((entry) => names.includes(entry.name))) {
      issues.push(`Pré-requisito: exige ${power.prerequisite}`);
    }
  }
  return issues;
}

export const V5_THIN_BLOOD_ALCHEMIST = "Alquimista Sangue-Ralo";
export const V5_DISCIPLINE_AFFINITY = "Afinidade por Disciplina";

export interface V5AdvantageCatalogEntry {
  id: string;
  name: string;
  type: AdvantageType;
  minDots: number;
  maxDots: number;
  thinBloodOnly?: boolean;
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
  { id: "mer-thin-blood-alchemist", name: V5_THIN_BLOOD_ALCHEMIST, type: "merit", minDots: 1, maxDots: 1, thinBloodOnly: true, summary: "Inicia com Alquimia Sangue-Ralo 1 e uma fórmula de nível 1." },
  { id: "mer-discipline-affinity", name: V5_DISCIPLINE_AFFINITY, type: "merit", minDots: 1, maxDots: 1, thinBloodOnly: true, summary: "Inicia com 1 ponto em uma Disciplina comum e pode aprender outros poderes dela com XP." },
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
