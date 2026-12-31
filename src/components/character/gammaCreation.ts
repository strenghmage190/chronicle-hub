import { aptitudeFields, attributes, budget, limits, skillCap, skills, vocations } from "./gamma";

// Playtest Gamma v1.0, pp. 88–101. O modo rápido já incorpora os passos de Mente.
function occupation(name: string, fis: number, men: number, emo: number, nature: string, trained: string) {
  return { name, attributes: [fis, men, emo], nature, trained: trained.split(", ") };
}
export const occupations = [
  occupation(
    "Artista",
    6,
    6,
    10,
    "Equilibrada",
    "Aptidão (Artes), Carisma, Enganação, Intuição, Ocultismo, Percepção",
  ),
  occupation("Atleta", 8, 6, 8, "Física", "Acrobacia, Atletismo, Disciplina, Luta, Percepção, Vigor"),
  occupation(
    "Cientista",
    6,
    10,
    6,
    "Emocional",
    "Aptidão (Exatas), Aptidão (Humanas), Aptidão (Burocracia), Disciplina, Inspecionar, Intimidar, Intuição, Medicina",
  ),
  occupation(
    "Criminoso",
    8,
    8,
    6,
    "Equilibrada",
    "Atletismo, Crime, Enganação, Furtividade, Intimidar, Máquinas, Tecnologia",
  ),
  occupation(
    "Desgarrado",
    8,
    6,
    8,
    "Equilibrada",
    "Atletismo, Disciplina, Inspecionar, Percepção, Sobrevivência, Vigor",
  ),
  occupation(
    "Espiritualista",
    6,
    6,
    10,
    "Emocional",
    "Carisma, Disciplina, Enganação, Intuição, Medicina, Ocultismo",
  ),
  occupation(
    "Estudante",
    6,
    8,
    8,
    "Equilibrada",
    "Acrobacia, Aptidão (Atualidades), Carisma, Disciplina, Inspecionar, Intuição, Vigor",
  ),
  occupation("Lutador", 10, 6, 6, "Equilibrada", "Atletismo, Disciplina, Intimidar, Luta, Percepção, Vigor"),
  occupation(
    "Médico",
    6,
    10,
    6,
    "Equilibrada",
    "Aptidão (Burocracia), Aptidão (Exatas), Carisma, Disciplina, Inspecionar, Intuição, Medicina, Tecnologia",
  ),
  occupation(
    "Militar",
    8,
    8,
    6,
    "Física",
    "Aptidão (Tática), Atletismo, Intimidar, Máquinas, Percepção, Pontaria, Vigor",
  ),
  occupation("Operário", 10, 6, 6, "Física", "Atletismo, Inspecionar, Intimidar, Luta, Máquinas, Vigor"),
  occupation(
    "Profissional de escritório",
    6,
    8,
    8,
    "Emocional",
    "Aptidão (Atualidades), Aptidão (Burocracia), Carisma, Disciplina, Inspecionar, Máquinas, Tecnologia",
  ),
];

const fields = skills.flatMap(({ name }) =>
  name === "Aptidão" ? aptitudeFields.map((field) => `Aptidão (${field})`) : [name],
);
export const specialties: Record<string, string[]> = {
  Focado: Object.values(attributes),
  Marcial: ["Históricas", "Táticas"],
  Perito: fields,
};

// Talentoso usa um único poder da mesa. O playtest não contém o catálogo (p. 110).
export function createBeginner(name: string, vocation: string, choice = "") {
  const job = occupations.find((o) => o.name === name);
  if (!job || !vocations.includes(vocation)) throw Error("Confira a ocupação e a vocação.");
  const specialty = choice.trim();
  const choices = specialties[vocation];
  if (choices ? !choices.includes(specialty) : vocation === "Talentoso" ? !specialty : !!specialty)
    throw Error("Confira a escolha da vocação.");
  const [fis, , emo] = job.attributes;
  const [pv, pd] = limits(1, fis, emo, job.nature, vocation);
  const dice = Object.fromEntries(
    fields.map((skill) => [
      skill,
      vocation === "Perito" && specialty === skill
        ? skillCap(0, true)
        : job.trained.includes(skill)
          ? skillCap(0, false)
          : 4,
    ]),
  );
  return { ...job, vocation, specialty, pv, pd, skills: dice, relations: budget(emo, vocation, 0) };
}

// Arsenal da Van, pp. 1–10. O custo aqui é em espaços de carga, não de compra.
function shelf(name: string, cost: number, names: string) {
  return { name, items: names.split(", ").map((item) => ({ name: item, cost })) };
}
export const van = [
  shelf("Simples", 1, "Soco-inglês, Soqueira com Espinhos, Soqueira com Lâminas, Martelo, Pistola, Revólver, Arco"),
  shelf("Armas de dois espaços", 2, "Besta, Machado de bombeiro, Marreta, Taser, Espingarda"),
  shelf("Táticas e históricas", 1, "Faca Militar, Submetralhadora, Espada, Lança"),
  shelf("Munição", 0.5, "Balas curtas (10), Balas longas (10), Cartuchos (10), Flechas (10)"),
  shelf("Mochila", 0, "Mochila"),
  shelf("Acessórios", 0.5, "Amuleto, Óculos Escuros"),
  shelf("Vestuário", 1, "Bandoleira, Coturno, Jaleco, Jaqueta de Couro, Roupa de Ginástica, Traje Social"),
  shelf(
    "Proteções",
    1,
    "Proteção Antichama, Proteção Anticorte, Proteção Antiperfuração, Proteção Balística, Proteção de Choque, Proteção Isolante, Proteção Química, Proteção Radiológica, Proteção Térmica",
  ),
  shelf("Medicamentos", 0.5, "Anti-Hemorrágico, Betabloqueador, Cicatrizante, Coagulante, Estimulante"),
  shelf(
    "Itens gerais",
    1,
    "Binóculos, Celular, Corda, Decodificador Eletrônico, Estojo de Disfarces, Gazua, Kit de Primeiros Socorros, Lanterna, Maleta de Medicamentos, Notebook",
  ),
  shelf("Paranormal", 1, "Armadilha de Presas Rubras, Bola de PEM, Fio Espiralado, Máscara Espelhada"),
  shelf(
    "Investigação",
    1,
    "Câmera Modificada, Compêndio da Ordem, Lanterna de Estouro Ultravioleta, Leitor Infravermelho, Medidor EMF, Pó Revelador, Rádio Modificado, Termômetro Diferencial",
  ),
  shelf("Instrumentos pesados", 2, "Laboratório Portátil, Laser de Varredura"),
];

const costs = new Map(van.flatMap((group) => group.items.map((item) => [item.name, item.cost] as const)));

// Gamma pp. 83–84. A mochila é vestida. As demais peças ficam guardadas.
export function loadout(fis: number, bag: Record<string, number | undefined>) {
  let used = 0;
  let valid = [6, 8, 10].includes(fis) && (bag.Mochila ?? 0) <= 1;
  for (const [name, count] of Object.entries(bag)) {
    const cost = costs.get(name);
    if (cost === undefined || count === undefined || !Number.isSafeInteger(count) || count < 0) valid = false;
    else used += count * cost;
  }
  const extra = bag.Mochila === 1 ? 2 : 0;
  const normal = fis + extra;
  const max = 2 * fis + extra;
  return { used, normal, max, slow: used > normal, valid: valid && used <= max };
}
