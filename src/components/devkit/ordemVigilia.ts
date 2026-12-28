import { pool, resolve } from "./ordemRoll";
import { fighter, type Fighter } from "./ordemEncounter";

export const vigiliaAttributes = [
  { key: "fis", label: "Físico", short: "FÍS" },
  { key: "men", label: "Mente", short: "MEN" },
  { key: "emo", label: "Emoção", short: "EMO" },
];
const vigiliaSkills = {
  fis: ["Acrobacia", "Atletismo", "Crime", "Furtividade", "Luta", "Pontaria", "Vigor"],
  men: ["Aptidão", "Bruxaria", "Inspecionar", "Medicina", "Metalurgia", "Percepção", "Sobrevivência"],
  emo: ["Animais", "Disciplina", "Enganação", "Intimidar", "Intuição", "Persuasão"],
};
export const betaList = Object.entries(vigiliaSkills)
  .flatMap(([attr, names]) => names.map(name => ({ name, attr })))
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

export type Rite = {
  name: string; type: string; skill: string; dt: number; bonus: number | null;
  effect: string; extra: string; reduced?: string; count: number;
};
export type Vigilia = {
  source: string; attrs: Record<string,number>; skills: Record<string,number>;
  actions: Rite[]; passive: string; puzzle: string; tactics: string; secondary: string;
};

export function vigiliaProfile(): Vigilia {
  return { source: "", attrs: { fis: 8, men: 4, emo: 4 }, skills: { Luta: 6 },
    actions: [], passive: "", puzzle: "", tactics: "", secondary: "" };
}

export function testPair(p: Vigilia, skill: string): [number,number] {
  const attr = betaList.find(s => s.name === skill)?.attr ?? "fis";
  return [p.attrs[attr], p.skills[skill] ?? 4];
}

// Beta, pp. 10–11, 20–21. RA vem do teste, sem nova rolagem.
export function vigiliaRoll(pair: [number,number], dt: number, bonus: number | null, rng = Math.random) {
  const rolls = pair.map(n => Math.floor(rng()*n)+1);
  const result = resolve(pool("vigilia", ...pair),rolls,dt);
  const high = Math.max(...rolls);
  const damage = bonus === null || !result.outcome.startsWith("Sucesso") ? null :
    (result.outcome === "Sucesso crítico" ? result.total : high) + bonus;
  return { ...result, rolls, high, low: Math.min(...rolls), damage };
}

export function rite(name: string, bonus: number | null, effect = "", skill = "Luta", type = "Corpo a corpo", extra = ""): Rite {
  return { name, type, skill, dt: 7, bonus, effect, extra, count: 1 };
}

function creature(name: string, hp: number, element: string, presence: string, data: Partial<Vigilia>): Fighter {
  return { ...fighter(name,"Ameaça",true), name, hp, max: hp, element, presence, vigilia: { ...vigiliaProfile(), ...data } };
}

// Fichas do playtest beta, missões 1 e 2. Sem RD numérica presumida para Aughisk.
export const creatures = [
  creature("Afogado",10,"", "Lodo e raízes escorrem do corpo encharcado.", {
    source: "Missão 1 · p. 33", skills: { Atletismo: 8, Luta: 6 },
    actions: [rite("Garras",1), rite("Afogar",null,"Só perto da água. Prende a vítima e impede outras ações do afogado. Se ainda presa no fim da rodada, a vítima perde 1d6 PV.","Luta","Corpo a corpo","1d6")],
    tactics: "Começa com as garras. Na água, tenta afogar na rodada seguinte.",
    passive: "Escape em corpo a corpo por Acrobacia ou Luta contra Luta. A vítima perde um passo no teste. Um aliado pode gastar a ação para ajudar sem a penalidade.",
  }),
  creature("Aughisk",40,"Morte","Presença aterradora · 2d6 emocionais ao avistá-lo no início da cena. Disciplina DT 10 reduz à metade. NEX 35% ou mais evita.",{
    source: "Missão 1 · p. 43", secondary: "Medo", attrs: { fis: 10, men: 6, emo: 8 },
    skills: { Atletismo: 10, Luta: 10, Percepção: 10 },
    actions: [rite("Espada",4), rite("Coice",3), { ...rite("Investida equina",3,"Avança no suporte. Resolve em corpo a corpo contra Acrobacia (+1d6 se o alvo gastou a ação para esquivar). Se vencer, derruba e atordoa por uma rodada.","Atletismo","Suporte → corpo a corpo"), dt: 0 },
      { ...rite("Enxurrada de Morte",null,"Duas ações de suporte em rodadas seguidas. Acrobacia DT 13. Falha derruba e causa 2d6. Sucesso sofre 1d6. Abrigo na preparação dá +1d6 ao teste e evita dano no sucesso.","","Suporte","2d6"), reduced: "1d6" }],
    passive: "Tributo mortal · Se começar a rodada com até 20 PV, cada afogado da ilhota sacrifica a ação no suporte e é destruído. Recupere 10 PV por sacrifício.",
    puzzle: "Destruir o crânio do cavalo remove a redução de dano e atordoa por uma rodada se ainda não estiver atordoado.",
    tactics: "Repita o ciclo de quatro rodadas. Golpe, investida, preparação e enxurrada.",
  }),
  creature("Cria da Floresta",10,"","Garras longas e olhos escuros entre as árvores.",{
    source: "Missão 2 · p. 70–71", attrs: { fis: 6, men: 4, emo: 4 },
    skills: { Acrobacia: 6, Atletismo: 6, Luta: 6, Percepção: 6 },
    actions: [rite("Garras",1),{ ...rite("Derrubar",null,"A partir da segunda onda, use no suporte. Luta oposta à do alvo. Se vencer, o alvo cai.","Luta","Suporte"), dt: 0 }],
    tactics: "Uma cria por personagem nas rodadas 2, 5 e depois a cada três. Com a chama acesa e duas ondas já surgidas, cessam os reforços.",
  }),
];
