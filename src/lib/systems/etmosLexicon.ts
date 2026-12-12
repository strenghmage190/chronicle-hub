// Índice de termos, sem transcrição das descrições do livro. PDF 58–79, 188–201.
import type { Etmos, Partition } from "./etmos";
export const labels: Record<Partition, string> = {
  origins: "Origem",
  practice: "Prática",
  theory: "Teórica",
  actions: "Função",
  objects: "Objeto",
  traits: "Característica",
};
export const vocabulary = {
  actions:
    "Al Alterar|Ar Aprisionar|Im Ferir|Ir Repelir|En Banir|Et Controlar|As Destruir|Em Empoderar|In Enfraquecer|Ev Invocar|Un Conectar|Es Marcar|Am Proteger|An Restaurar|Il Revelar|Or Transmitir|It Transportar".split(
      "|",
    ),
  objects:
    "Ala Abstrato|Ani Alma|Ali Animais|Iro Aura|Eva Cadáver|Ayu Clima|Ibo Comida|Omu Construção|Eli Elemento|Epi Explosão|Exa Inanimado|Azi Informação|Imu Pensamento|Ivi Pessoa|Una Sentido|Ina Tecnologia|Anu Tempo|Era Terreno|Ora Flora".split(
      "|",
    ),
  traits:
    "Dum Ácido|Quan Água|Aer Ar|Impe Armas|Kar Cheiro|Phys Corpo|Rat Dimensional|Triz Elétrico|Bhas Emoção|Ten Escuridão|Ig Fogo|Vib Força|Ym Gravidade|Hin Idioma|Alui Ilusão|Mok Loucura|Lum Luz|Mag Magia|Tum Movimento|Sag Munição|Necro Necrótico|Apu Secreção|Gus Paladar|Roc Pedra|Cand Radiação|Kan Espelho|Hem Sangue|Mul Som|Cysg Sono|Tuni Tecido|Mun Terra|Ast Velocidade|Tox Veneno|Ocul Visão".split(
      "|",
    ),
  practice:
    "Aparar|Aperfeiçoamento corporal|Armas brancas|Armas de longo alcance|Artesão|Artista|Conjuração silenciosa|Diplomacia|Direção e montaria|Enganar|Exceder os limites|Expert à distância|Expert corpo a corpo|Expert em oratória|Ladinagem|Performance|Perspicácia|Protetor|Pronto para ação|Reflexos mágicos|Rituais de adivinhação|Sobrevivência".split(
      "|",
    ),
  theory:
    "Acuidade mágica|Agilidade mental|Artes de combate|História|Geografia|Herbologia|Computação|Comunicação de intenção|Culinária|Dedicado|Fanático por Fantásticos|Fanático por Mundanos|Inspirador|Linguista|Magia entre nós|Medicina|Mecânica e engenharia|Pesquisador|Reconhecer sinais|Técnicas de apoio|Treinamento mágico|Zoologia".split(
      "|",
    ),
  origins: ["Viajado", "Memória fotográfica", "Criado em dois mundos"],
};
export const origins = [
  [
    "Aluno modelo",
    "Atleta",
    "Berço de ouro",
    "Ensino formal mundano",
    "Inteligência das ruas",
    "Treinamento formal em combate",
    "Piloto",
  ],
  [
    "Afinidade natural",
    "Audição sensível",
    "Charme fantástico",
    "Criado no Fantástico",
    "Espírito forte",
    "Metamorfo",
    "Sortudo",
    "Visão no escuro",
    "Voo",
    "Mão na massa",
    "Meio humano",
    "Orador prodígio",
  ],
];
export const rudiments =
  "Expressão Furtividade Improviso Instinto Mobilidade Potência Precisão Raciocínio Técnica Vigor".split(
    " ",
  );
export const complements = [
  ["San Círculo", "Sin Forma de objeto", "Sar Parede", "Mor Maior", "Min Menor"],
  ["Ag Adição"],
  ["Ada Variação", "No Negação", "Mut Derivação"],
  ["Itam Inerte"],
];
export function skills(d: Etmos) {
  const all = [
    ...d.practice,
    ...d.theory,
    ...d.extras.filter((x, i) => gifted[d.origins[i]]?.includes(x)),
  ];
  if (d.origins.includes("Piloto")) all.push("Direção e montaria");
  if (d.origins.includes("Mão na massa")) all.push("Artesão");
  if (
    d.origins.includes("Aluno modelo") &&
    !subjects.includes(d.extras[d.origins.indexOf("Aluno modelo")])
  )
    all.push("Conhecimento em…");
  return all;
}
// p. 76. O bônus de Expert aumenta os Ferimentos, nunca o teste de acerto.
export function expertDamage(d: Etmos, k: string) {
  const expert =
    k === "Armas brancas"
      ? "Expert corpo a corpo"
      : k === "Armas de longo alcance"
        ? "Expert à distância"
        : null;
  return skills(d).filter((x) => x === expert).length;
}
export function skillBonus(d: Etmos, name: string) {
  return [
    "Armas brancas",
    "Armas de longo alcance",
    ...subjects,
    "Medicina",
    "Mecânica e engenharia",
    "Magia entre nós",
    "Zoologia",
    "Diplomacia",
    "Enganar",
    "Direção e montaria",
    "Perspicácia",
    "Sobrevivência",
    "Ladinagem",
    "Performance",
  ].includes(name)
    ? 2 * skills(d).filter((s) => s === name).length
    : 0;
}
export const sampleEtmos = {
  origins: ["Atleta", "Viajado"],
  practice: ["Diplomacia", "Perspicácia"],
  theory: ["Dedicado", "Linguista"],
  actions: ["Ev Invocar", "Et Controlar"],
  objects: ["Eli Elemento", "Ivi Pessoa", "Ora Flora"],
  traits: ["Ig Fogo", "Quan Água", "Lum Luz", "Aer Ar"],
};
const particleCodes = new Set(
  [...vocabulary.actions, ...vocabulary.objects, ...vocabulary.traits, ...complements.flat()].map(codeOf),
);
export function codeOf(term: string) {
  return term.split(" ")[0].toUpperCase();
}
export function cardArt(term: string) {
  const code = codeOf(term);
  if (!particleCodes.has(code)) return "";
  // Os arquivos do baralho usam ERO para Aura e OL para Transmitir.
  return (
    "/images/etmos/Cartas%20De%20Particulas/" +
    (code === "IRO" ? "ERO" : code === "OR" ? "OL" : code) +
    ".png"
  );
}
export const subjects = ["História", "Geografia", "Herbologia", "Computação"];
export const elements = ["Fogo", "Eletricidade", "Água", "Terra", "Venenoso"];
export const gifted: Record<string, string[]> = {
  "Aluno modelo": subjects,
  "Treinamento formal em combate": ["Armas brancas", "Armas de longo alcance"],
  "Inteligência das ruas": ["Ladinagem", "Enganar", "Aparar"],
  Viajado: ["Linguista", "Sobrevivência", "Culinária"],
};

// Livro-base pp. 110–115. Criadores ligam termos, modificadores encerram a frase.
export function composeWords(action: string, object: string, parts: string[], derived: string) {
  const traits = parts.filter((t) => vocabulary.traits.includes(t)).map((t) => t.split(" ")[0]);
  const codes = parts.map(codeOf);
  const prefix = codes.includes("ADA") ? "ada" : codes.includes("NO") ? "no" : "";
  const modifiers = parts.filter((t) => ["SAN", "SAR", "SIN", "MOR", "MIN", "ITAM"].includes(codeOf(t)));
  let error = "";
  if (prefix && !traits.length) error = "Escolha uma característica para o prefixo.";
  if (codes.includes("ADA") && codes.includes("NO"))
    error = "Escolha um prefixo para a primeira característica.";
  if (codes.includes("AG") && traits.length < 2) error = "Adição requer duas características.";
  if (codes.includes("MUT") && !derived) error = "Escolha o objeto de derivação.";
  if (traits.length) traits[0] = prefix + traits[0];
  if (codes.includes("AG") && traits.length >= 2) traits.splice(0, 2, traits[0] + "Ag" + traits[1]);
  if (codes.includes("MUT") && derived) traits.push("Mut" + codeOf(derived).toLowerCase());
  const verb = action.split(" ")[0] + codeOf(object).toLowerCase();
  return { error, words: [verb, ...traits, ...modifiers.map((t) => t.split(" ")[0])].join(" ") };
}

export function trainingErrors(d: Etmos) {
  const errors: string[] = [];
  for (const [i, name] of d.origins.entries()) {
    if (gifted[name] && !gifted[name].includes(d.extras[i]))
      errors.push("Complete a escolha de " + name + ".");
    if (name === "Afinidade natural" && !elements.includes(d.extras[i]))
      errors.push("Escolha o elemento da afinidade.");
  }
  for (const [name, max] of Object.entries({
    "Direção e montaria": 2,
    Artesão: 3,
    "Expert em oratória": 3,

    "Expert corpo a corpo": 2,
    "Treinamento mágico": 3,
  })) {
    if (skills(d).filter((s) => s === name).length > max)
      errors.push(name + " admite até " + max + " escolhas, incluindo a origem.");
  }
  if (skills(d).includes("Artesão") && !["Alquimista", "Artífice"].includes(d.specialty))
    errors.push("Escolha a especialização de Artesão.");
  const count = skills(d).filter((x) => x === "Expert em oratória").length;
  if (count && new Set(d.oral.filter((x) => d.actions.includes(x))).size !== count)
    errors.push("Escolha uma função diferente para cada Expert em oratória.");
  return errors;
}
