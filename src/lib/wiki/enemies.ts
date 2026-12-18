import type { CampaignSystem } from "@/lib/systems/types";
import type { EnemyTier, NpcEnemyStatblock } from "@/lib/v5/types";
import { parseNpcRoll } from "./npcRoll";

export const tiers = {
  minion: "Lacaio",
  standard: "Comum",
  elite: "Elite",
  boss: "Chefe",
};
export const vdLevels = [20, 40, 80, 140, 200, 300];
export const elements = [
  "Humano / Cultista",
  "Sangue",
  "Morte",
  "Energia",
  "Conhecimento",
  "Medo",
];
const vulnerabilities: Record<string, string> = {
  Sangue: "Morte",
  Morte: "Energia",
  Energia: "Conhecimento",
  Conhecimento: "Sangue",
};
const vampires = [
  "Segurança mortal",
  "Carniçal",
  "Neófito hostil",
  "Xerife / Ancião",
  "Caçador da Segunda Inquisição",
  "Lobisomem",
];
export const archetypes = {
  vtm_v5: vampires,
  vtm_v20: vampires,
  ordem_paranormal: ["Criatura paranormal", "Cultista"],
  assimilacao: [
    "Saqueador",
    "Infectado instável",
    "Predador",
    "Aberração",
    "Horda",
  ],
  beyonders: ["Beyonder", "Cultista", "Criatura", "Combatente", "Conjurador", "Monstro"],
  etmos: ["Fera","Morto vivo","Planta predatória","Elemental","Humanoide fantástico","Corpo seco","Curupira"],
  generic: ["Combatente", "Conjurador", "Monstro"],
};
// PDF 158–160 · Corpo, Mente, Alma, limite de Ferimentos, Estresse e deslocamento.
const etmosCreatures:Record<string,number[]>={
 "Morto vivo":[1,0,0,5,4,6],"Planta predatória":[2,0,0,6,4,0],Fera:[3,2,2,7,6,9],
 Elemental:[4,3,4,8,8,9],"Humanoide fantástico":[2,6,4,6,8,6],"Corpo seco":[5,2,0,9,4,8],Curupira:[3,2,2,7,6,9],
};
// Suggested encounter values; the storyteller can edit every preset.
const profiles: Record<
  string,
  {
    endurance: number;
    pool: number;
    actions: [string, string];
    behavior?: string;
  }
> = {
  "Segurança mortal": {
    endurance: 0,
    pool: 0,
    actions: ["Pancada", "Imobilização"],
  },
  Carniçal: { endurance: 1, pool: 1, actions: ["Impacto", "Agarrão"] },
  "Neófito hostil": {
    endurance: 1,
    pool: 2,
    actions: ["Investida", "Mordida"],
  },
  "Xerife / Ancião": { endurance: 2, pool: 2, actions: ["Duelo", "Coerção"] },
  "Caçador da Segunda Inquisição": {
    endurance: 0,
    pool: 1,
    actions: ["Disparo", "Contenção"],
  },
  Lobisomem: { endurance: 3, pool: 3, actions: ["Garras", "Mordida"] },
  Cultista: { endurance: 0, pool: 0, actions: ["Ritual", "Pancada"] },
  "Criatura paranormal": {
    endurance: 1,
    pool: 1,
    actions: ["Manifestação", "Investida"],
  },
  Saqueador: {
    endurance: 0,
    pool: 0,
    actions: ["Golpe", "Emboscada"],
    behavior: "Recua quando perde a vantagem.",
  },
  "Infectado instável": {
    endurance: 1,
    pool: 0,
    actions: ["Garras", "Espasmo"],
    behavior: "Reage a movimentos bruscos.",
  },
  Predador: {
    endurance: 1,
    pool: 1,
    actions: ["Mordida", "Investida"],
    behavior: "Persegue alvos isolados.",
  },
  Aberração: {
    endurance: 3,
    pool: 1,
    actions: ["Impacto", "Espasmo"],
    behavior: "Protege o ninho.",
  },
  Horda: {
    endurance: 4,
    pool: 2,
    actions: ["Enxame", "Cerco"],
    behavior: "Avança em direção ao ruído.",
  },
  Combatente: { endurance: 0, pool: 0, actions: ["Pancada", "Investida"] },
  Conjurador: { endurance: 0, pool: 1, actions: ["Raio", "Pulso"] },
  Monstro: { endurance: 2, pool: 2, actions: ["Garras", "Mordida"] },
};
export function behaviorHint(archetype: string) {
  return (
    profiles[archetype]?.behavior ??
    "Como o inimigo escolhe e enfrenta seus alvos?"
  );
}
export function enemyPreset(
  system: CampaignSystem,
  tier: EnemyTier = "standard",
  archetype = archetypes[system][0],
  selectedVd?: number,
  element = "",
): NpcEnemyStatblock {
  const rank = Object.keys(tiers).indexOf(tier);
  const vampire = system.startsWith("vtm");
  const ordem = system === "ordem_paranormal";
  const assim = system === "assimilacao";
  const vd = selectedVd ?? [20, 40, 140, 300][rank];
  const scale = Math.max(0, vdLevels.indexOf(vd));
  const profile = profiles[archetype] ?? profiles.Combatente;
  const bonus = profile.pool;
  const physical = [3, 6, 8, 10][rank] + bonus;
  const creature=system==="etmos"?(etmosCreatures[archetype]??etmosCreatures.Fera):null;
  const hpMax = creature?creature[3]:ordem
    ? [18, 40, 80, 140, 220, 340][scale] + 5 * rank
    : vampire || assim
      ? 3 + rank * 2 + profile.endurance
      : [5, 12, 28, 60][rank] + profile.endurance;
  const pool = vampire
    ? String(physical)
    : ordem
      ? 2 + Math.floor(scale / 2) + "d20+" + (5 + 5 * scale)
      : assim || system === "beyonders"
        ? 1 + rank + bonus + "d6+1d10" + (rank > 1 ? "+1d12" : "")
        : rank + 1 + "d6+" + (rank + bonus);
  const willpowerMax = vampire ? 3 + rank * 2 : 0;
  return {
    system,
    tier,
    archetype,
    level: rank + 1,
    enabled: true,
    hpMax,
    hpCurrent: hpMax,
    hpSuperficial: 0,
    hpAggravated: 0,
    willpowerMax,
    willpowerCurrent: willpowerMax,
    defense: creature?6:ordem ? 12 + scale * 4 : 10 + rank * 2,
    vd,
    element,
    disturbingPresence: ordem
      ? "DT " + (12 + scale * 3) + " · " + (scale + 1) + "d6 SAN"
      : "",
    resistances: "",
    immunities: "",
    fearEnigma: "",
    standardPools: creature?{physical:creature[0],mental:creature[1],social:creature[2]}:{ physical, social: 2 + rank * 2, mental: 2 + rank + bonus },
    attributes: creature?"Corpo "+creature[0]+" · Mente "+creature[1]+" · Alma "+creature[2]+" · "+creature[5]+" m":"",
    exceptions: "",
    armor: "",
    pressure: assim ? rank + 1 + bonus : 0,
    disciplinesOrPowers: [],
    resources: creature?[{name:"Estresse",current:0,max:creature[4]}]:[],
    tactics: "",
    weaknesses: ordem ? (vulnerabilities[element] ?? "") : "",
    attacks: creature?["Corpo","Mente","Alma"].map((name,i)=>({id:"teste-"+i,name,poolOrFormula:"2d6+"+creature[i],damageFormula:"",notes:"Ferimentos definidos pelo Mestre."})):profile.actions.map((name, i) => ({
      id: "action-" + i,
      name,
      poolOrFormula: pool,
      damageFormula: ordem || system === "generic" || system === "beyonders" ? rank + 1 + "d6+2" : pool,
      notes: "",
    })),
  };
}
export const etmosPools = { physical: "Corpo", mental: "Mente", social: "Alma" } as const;

export function setEtmosPool(b: NpcEnemyStatblock, key: keyof typeof etmosPools, value: number): NpcEnemyStatblock {
  const label = etmosPools[key];
  const previous = b.standardPools[key];
  return {
    ...b,
    standardPools: { ...b.standardPools, [key]: value },
    attributes: b.attributes.replace(new RegExp(label + " [0-9]+"), label + " " + value),
    attacks: b.attacks.map(a =>
      a.id.startsWith("teste-") && a.name === label && a.poolOrFormula === "2d6+" + previous
        ? { ...a, poolOrFormula: "2d6+" + value }
        : a),
  };
}

export function enemyRoll(
  system: CampaignSystem,
  name: string,
  action: string,
  formula: string,
  damage = false,
  sequence = 9,
) {
  if (system === "beyonders" && !damage) {
    const narrative = parseNpcRoll(action + ": " + formula, name, system);
    if (narrative?.beyondersPool) return { ...narrative, beyondersPool: { ...narrative.beyondersPool, sequence } };
  }
  const useFormula = system === "beyonders" || (damage && system === "ordem_paranormal");
  const mode = useFormula ? "generic" : system;
  // A legenda pode conter separadores do parser, como “Mordida · Dano”.
  const request = parseNpcRoll((system === "assimilacao" ? "Ação" : action) + ": " + formula, name, mode);
  if (system === "assimilacao" && request) {
    const counts = [request.assimD6, request.assimD10, request.assimD12];
    if (counts.some(count => (count ?? 0) > 15)) return null;
    const roll = { ...request, label: name + " · " + action };
    return damage ? { ...roll, assimNpcDamage: true, autoRoll: true } : roll;
  }
  return (
    request && { ...request, ...(mode !== system ? { formulaMode: true } : {}) }
  );
}
export type EnemyTrack = "hp" | "sup" | "agr" | "willpower";
export function adjustEnemyTrack(
  block: NpcEnemyStatblock,
  track: EnemyTrack,
  delta: number,
): Partial<NpcEnemyStatblock> {
  const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n));
  if (track === "willpower")
    return {
      willpowerCurrent: clamp(
        block.willpowerCurrent + delta,
        block.willpowerMax,
      ),
    };
  if (track === "hp" && !block.system.startsWith("vtm"))
    return { hpCurrent: clamp(block.hpCurrent + delta, block.hpMax) };
  const hpAggravated =
    track === "agr"
      ? clamp(block.hpAggravated + delta, block.hpMax)
      : block.hpAggravated;
  const hpSuperficial = clamp(
    block.hpSuperficial + (track === "sup" ? delta : 0),
    block.hpMax - hpAggravated,
  );
  return {
    hpSuperficial,
    hpAggravated,
    hpCurrent: block.hpMax - hpAggravated - hpSuperficial,
  };
}
