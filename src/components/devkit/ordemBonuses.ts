import { ORDEM_ATTRIBUTES, ORDEM_SKILLS, ORDEM_SKILL_ATTRIBUTE } from "@/lib/systems/ordem";
import { parseEffectFormula } from "@/lib/systems/ordemRitualEffects";
import { coreBook, elements } from "./ordemCatalogEffects";
import type { Art } from "./ordemCasting";
import type { Weapon } from "./ordemCombat";
import type { ActivePower } from "./ordemPowers";
import { normalizeSkill } from "./ordemRoll";

export type EffectTarget = { other?: boolean; weapon?: string; weaponName?: string; attribute?: string; lucky?: boolean; reaction?: boolean; vigor?: number };
export type Modifiers = {
  ritual?: boolean;
  weapon?: string;
  weaponName?: string;
  bonuses?: Record<string, number>;
  damageDice?: string;
};

const keys = new Map([
  ["defesa", "defense"], ["rd", "rd"], ["rd fisica", "physical"], ["rd paranormal", "paranormal"],
  ["ataque", "attack"], ["ataques", "attack"], ["testes de ataque", "attack"],
  ["testes", "checks"], ["pericias", "skills"], ["testes de pericias", "skills"],
  ["testes de atributo", "attributes"], ["margem de ameaca", "threat"],
  ["dano corpo a corpo", "meleeDamage"], ["ataque corpo a corpo", "meleeAttack"],
]);
for (const { key, label } of ORDEM_ATTRIBUTES) {
  keys.set(normalizeSkill(label), key);
  keys.set(key, key);
}
for (const skill of ORDEM_SKILLS) keys.set(normalizeSkill(skill), skill);

export function ritualRule(art: Art) {
  if (art.kind !== "Ritual" || !art.circle || (art.book && !coreBook.test(art.book))) return "";
  return art.name.replace(/ \((Sangue|Energia|Morte|Conhecimento)\)$/, "");
}

export function effectChoices(art: Art) {
  const name = ritualRule(art) || (coreBook.test(art.book ?? "") ? art.name : "");
  return {
    weapon: name === "Amaldiçoar Arma" || name === "Arma Atroz",
    melee: name === "Arma Atroz",
    attributes: name === "Sangue Fervente" || name === "Aprimorar Físico" ? ["agi", "for"] : name === "Aprimorar Mente" ? ["int", "pre"] : [],
  };
}

export function activeEffect(art: Art, index: number, activation: ReturnType<typeof import("./ordemPowers").powerActivation>, target: EffectTarget = {}): ActivePower | undefined {
  const power = activation?.effect;
  if (target.other || art.curse || (!power && art.kind !== "Ritual" && art.kind !== "Poder" && art.kind !== "Habilidade")) return;
  const form = art.forms[index];
  const facts = { ...art.facts, ...art.forms[0].facts, ...form.facts };
  const rule = ritualRule(art);
  const linked = activation?.linked;
  const tier = form.label === "Verdadeiro" ? 2 : form.label === "Discente" ? 1 : 0;
  const note = activation?.note ?? form.text.split(/^Afinidade:/im)[0];
  const cleanup = art.book === "Biblioteca Ritualística" && art.name === "Limpeza Prática";
  let duration = cleanup ? "1d4 rodadas" : rule === "Consumir Manancial" ? "Cena" : power?.duration ?? facts.duration ?? note.match(/^Duração:\s*(.+)$/im)?.[1] ?? "";
  if (/instantâne|permanente/i.test(duration)) return;
  const bonuses: Record<string, number> = {};
  let damageDice = "";
  let shield = 0;
  function add(label: string, raw: string) {
    const key = normalizeSkill(label).replace(/^bonus (?:em |de |na |no )?/, "");
    const typed = key === "rd" && /^([+−-]?\d+)\s*·\s*(físic[ao]|paranormal|geral|todos?)$/i.exec(raw);
    if (typed) {
      const type = normalizeSkill(typed[2]);
      add(type.startsWith("fisic") ? "RD física" : type === "paranormal" ? "RD paranormal" : "RD", typed[1]);
      return;
    }
    const value = raw.replace(/\s+/g, "").replace("−", "-");
    if (key === "dano" && (/^bônus/i.test(label) || value.startsWith("+"))) {
      const formula = value.replace(/^\+/, "");
      const parsed = parseEffectFormula(formula);
      if (parsed) damageDice = parsed.normalized;
      else if (/^[+-]?\d{1,3}$/.test(value)) bonuses.damage = Number(value);
      return;
    }
    const field = keys.get(key);
    if (field && /^[+-]?\d{1,3}$/.test(value)) bonuses[field] = Number(value);
  }
  if (facts.damage?.startsWith("+")) add("Dano", facts.damage);
  if (facts.reduction) add("RD", facts.reduction);
  for (const line of (index ? art.forms[0].text + "\n" + note : note).split("\n")) {
    const field = /^([^:]+):\s*(.+)$/.exec(line.trim());
    if (field) add(field[1], field[2]);
    const simple = /^(?:você (?:recebe|ganha)|receba|ganhe|fornece)\s+([+]\d+) (?:em|na|no) ([\p{L} ]+?)\.?$/iu.exec(line.trim());
    if (simple) add(simple[2], simple[1]);
  }
  if (activation && coreBook.test(art.book ?? "")) {
    if (art.name === "Sangue Fervente") {
      if (!target.attribute || !["agi", "for"].includes(target.attribute)) return;
      bonuses[target.attribute] = linked ? 2 : 1;
    }
    if (art.name === "Arma de Sangue" && !linked) bonuses.bloodWeapon = 1;
    if (art.name === "NEX 40% - Discurso Motivador") bonuses.skillDice = form.cost / 4;
  }
  if ((coreBook.test(art.book ?? "") && art.name === "NEX 65% - Surto de Adrenalina") ||
      (art.book === "Renascimento" && art.name === "NEX 60% - Surto de Adrenalina")) {
    bonuses[form.label === "Ação de movimento" ? "extraMove" : "extraStandard"] = 1;
    duration = "Turno";
  }
  if (art.book === "Renascimento" && art.name === "NEX 70% - Pulmões Potentes") {
    bonuses.ignoreTerrain = 1;
    duration = "Turno";
  }
  if (art.book === "Renascimento" && art.name === "Mirar na Cabeça") {
    bonuses.Pontaria = 5;
    duration = "Turno";
  }
  if (art.book?.endsWith("Sobrevivendo ao Horror") && art.name === "Mutar") bonuses.Furtividade = 10;
  if (art.book === "Sobrevivendo ao Horror" && art.name === "Traçado Conjuratório")
    bonuses.Ocultismo = bonuses.ritualDt = 2;
  if (art.book === "Arsenal dos Agentes") {
    if (art.name === "Olhar Faminto") {
      bonuses.Investigação = bonuses.Percepção = bonuses.Pontaria = linked ? 5 : 2;
      duration = "Turno";
    }
    if (art.name === "Confiança Bioquímica") bonuses.checks = bonuses.meleeDamage = bonuses.defense = linked ? 5 : 2;
    if (art.name === "Conforto Obscuro") bonuses.checks = (linked ? 2 : 1) * (form.label === "Lua" ? 1 : -1);
  }
  if (art.book === "Do Outro Lado") {
    if (art.name === "Medidor de Estilo") {
      bonuses.attack = 2 * (index + 1);
      bonuses.speed = 1.5 * (index + 1);
    }
    if (art.name === "Ouvindo o Silêncio") { bonuses.intSkills = 5; if (linked) bonuses.int = 2; }
    if (art.name === "Gato de Schrödinger") { bonuses.speed = linked ? 12 : 6; if (linked) bonuses.immune = 1; }
  }
  if (art.book === "Projeto Achromatopsia") {
    if (art.name === "Absorver Hemoglobina" && linked) { duration = "1 rodada"; bonuses.attack = 2; }
    if (art.name === "Campo Energético") bonuses.defense = linked ? 5 : 2;
    if (art.name === "Surto de Euforia") { shield = linked ? 25 : 10; bonuses.speed = 3; }
    if (art.name === "Memorização" && linked) bonuses.Investigação = 5;
  }
  if (art.book === "Arsenal dos Agentes" && art.name === "Cauda de Sangue")
    bonuses.Atletismo = bonuses.Acrobacia = bonuses.Crime = linked ? 5 : 2;
  if (art.book === "Biblioteca Ritualística") {
    switch (art.name) {
      case "Ritmo de Combate":
        bonuses.Reflexos = tier ? 5 : 2;
        if (tier) duration = "Cena";
        break;
      case "Limpeza Prática": bonuses.Adestramento = bonuses.Diplomacia = bonuses.Enganação = 2; break;
      case "Olhar Estático": bonuses.Intuição = bonuses.Investigação = bonuses.Percepção = tier ? 5 : 2; break;
      case "Vozes Internas":
        if (tier !== 1) Object.assign(bonuses, { Artes:5, Atualidades:5, Ciências:5, Intuição:5, Investigação:5, Profissão:5, Religião:5, Tecnologia:5 });
        break;
      case "Articulações Reversas":
        if (!tier) bonuses.Acrobacia = bonuses.Artes = bonuses.Atletismo = bonuses.Furtividade = bonuses.Luta = 5;
        break;
      case "Corpo Que Age": bonuses.Reflexos = 5; break;
      case "Manto Cadavérico": bonuses.Intimidação = tier ? 5 : 2; break;
      case "Mente Entregue":
        if (!tier) Object.assign(bonuses, { agi:1, for:1, vig:1, int:-1, pre:-1 });
        break;
      case "Aspecto da Morte":
        bonuses.agi = bonuses.pre = bonuses.vig = bonuses.immuneBlood = 1;
        bonuses.Fortitude = bonuses.Furtividade = bonuses.Iniciativa = bonuses.Intimidação = bonuses.Vontade = tier ? 5 : 2;
        break;
      case "Entropia Libertadora": if (tier !== 1) bonuses.Acrobacia = bonuses.Atletismo = 10; break;
    }
  }
  if (art.book === "Biblioteca Ritualística" && tier < 2) {
    if (art.name === "Colosso de Energia") { shield = 100; bonuses.defense = bonuses.damage = bonuses.rd = 10; }
    if (art.name === "Personificação Espiritual") {
      bonuses.defense = 10;
      bonuses.Fortitude = bonuses.Reflexos = bonuses.Vontade = 5;
    }
  }
  if (art.book?.endsWith("Sobrevivendo ao Horror") && art.name === "Martírio de Sangue") {
    shield = tier ? 50 : 30;
    bonuses.meleeDamage = bonuses.meleeAttack = bonuses.defense = tier ? 20 : 10;
    bonuses.fastHealing = 10;
  }
  switch (rule) {
    case "Distorcer Aparência": bonuses.disguise = 10; break;
    case "Enfeitiçar": bonuses.charm = 10; break;
    case "Forma Monstruosa":
      bonuses.meleeAttack = bonuses.meleeDamage = tier === 2 ? 10 : 5;
      shield = tier === 2 ? 50 : 30;
      break;
    case "Tela de Ruído":
      if (tier === 2) return;
      if (target.reaction) return { name: art.name, note, affinity: "", duration: "Próximo dano",
        singleHit: true, ritual: true, bonuses: { rd: tier ? 30 : 15 } };
      shield = tier ? 60 : 30;
      break;
    case "Consumir Manancial": if (tier !== 2) bonuses.shieldDice = tier ? 6 : 3; break;
    case "Esconder dos Olhos": bonuses.Furtividade = 15; break;
    case "Cinerária": bonuses.ritualDt = 5; if (tier === 1) bonuses.discount = 2; if (tier === 2) bonuses.maxDamage = 1; break;
    case "Coincidência Forçada": bonuses.skills = tier === 2 ? 5 : 2; break;
    case "Armadura de Sangue":
      bonuses.armor = 5 * (tier + 1);
      if (tier) bonuses.physical = tier * 5;
      break;
    case "Embaralhar": bonuses.defense = [6, 10, 16][tier]; break;
    case "Proteção contra Rituais": bonuses.paranormal = bonuses.resistRitual = tier === 2 ? 10 : 5; break;
    case "Ódio Incontrolável":
      bonuses.meleeAttack = bonuses.meleeDamage = tier === 2 ? 5 : 2;
      if (tier < 2) bonuses.physical = 5;
      else bonuses.halfPhysical = 1;
      break;
    case "Aprimorar Físico":
    case "Aprimorar Mente":
      if (!target.attribute || !effectChoices(art).attributes.includes(target.attribute)) return;
      bonuses[target.attribute] = tier + 1;
      break;
    case "Arma Atroz":
      if (!target.weapon) return;
      bonuses.attack = tier ? 5 : 2;
      bonuses.threat = tier === 2 ? 2 : 1;
      if (tier === 2) bonuses.multiplier = 2;
      break;
    case "Amaldiçoar Arma":
      if (!target.weapon) return;
      damageDice = [1, 2, 4][tier] + "d6";
      break;
  }
  if (!shield && !Object.keys(bonuses).length && !damageDice) return power;
  if (/^0 (?:rodadas?|turnos?)$/i.test(duration)) return;
  const rounds = duration.match(/^([1-9]\d{0,2}) (?:rodadas?|turnos?)\.?$/i);
  return {
    ...power, name: art.name, note, affinity: linked ? activation.element : "",
    ...(shield && { shield, physicalOnly: rule === "Tela de Ruído" }), duration: /^(?:turno|rodada)$/i.test(duration) ? "Turno" : duration || "Cena",
    bonuses, ritual: art.kind === "Ritual",
    ...(rounds && { rounds: Number(rounds[1]) }), ...(damageDice && { damageDice }),
    ...(target.weapon && { weapon: target.weapon, weaponName: target.weaponName ?? target.weapon }),
  };
}

// Livro Básico 1.3, PDF p. 322. Rituais usam o maior bônus e a maior penalidade por teste.
export type BonusSource = [label: string, amount: number];

export function bonus(active: ActivePower[], targets: string[], weapon?: string, sources?: BonusSource[]) {
  let positive = "", negative = "";
  let sum = 0, highest = 0, lowest = 0;
  for (const effect of active) {
    if (effect.weapon && effect.weapon !== weapon) continue;
    const value = targets.reduce((total, key) => total + (effect.bonuses?.[key] ?? 0), 0);
    if (!effect.ritual) {
      sum += value;
      if (value) sources?.push([effect.name, value]);
    } else if (value > highest) {
      highest = value;
      positive = effect.name;
    } else if (value < lowest) {
      lowest = value;
      negative = effect.name;
    }
  }
  if (highest) sources?.push([positive, highest]);
  if (lowest) sources?.push([negative, lowest]);
  return sum + highest + lowest;
}

export function checkBonus(active: ActivePower[], skill?: string, weapon?: Weapon, resistRitual = false, sources?: BonusSource[]) {
  const targets = skill ? ["checks", "skills", skill] : ["checks", "attributes"];
  if (skill && ORDEM_SKILL_ATTRIBUTE[skill]) targets.push(ORDEM_SKILL_ATTRIBUTE[skill] + "Skills");
  if (resistRitual) targets.push("resistRitual");
  if (weapon) {
    targets.push("attack");
    if (weapon.skill === "Luta") targets.push("meleeAttack");
  }
  return bonus(active, targets, weapon?.key ?? weapon?.name, sources);
}

export function guardBonus(active: ActivePower[], protection: number, type: string) {
  const armor = bonus(active, ["armor"]);
  const defense = bonus(active, ["defense"]) + Math.max(0, armor - Math.max(0, protection));
  const typed = elements.includes(type) ? ["paranormal", type] :
    [type === "Paranormal" ? "paranormal" : type === "Físico" ? "physical" : "other"];
  const rd = bonus(active, ["rd", ...typed]);
  return { defense, rd, half: type === "Físico" && bonus(active, ["halfPhysical"]) > 0 };
}

export function bonusDamage(active: ActivePower[], weapon: Weapon, sources?: BonusSource[]) {
  const key = weapon.key ?? weapon.name;
  const targets = weapon.skill === "Luta" ? ["damage", "meleeDamage"] : ["damage"];
  if (weapon.skill === "Pontaria" && /balístico|arma de fogo/i.test(weapon.detail)) targets.push("gunDamage");
  let fixed = bonus(active, targets, key, sources);
  const faces: number[] = [];
  const terms: string[] = [];
  if (fixed) terms.push(String(fixed));
  type Parsed = NonNullable<ReturnType<typeof parseEffectFormula>>;
  function include(parsed: Parsed, name: string) {
    if (parsed.bonus) sources?.push([name, parsed.bonus]);
    fixed += parsed.bonus;
    faces.push(...parsed.faces);
    terms.push(parsed.normalized);
  }
  let best = -Infinity;
  let strongest: Parsed | undefined;
  let origin = "";
  for (const effect of active) {
    if (!effect.damageDice || (effect.weapon && effect.weapon !== key)) continue;
    const parsed = parseEffectFormula(effect.damageDice);
    if (!parsed) continue;
    if (effect.ritual) {
      const average = parsed.faces.reduce((n, face) => n + (face + 1) / 2, parsed.bonus);
      if (average > best) { strongest = parsed; origin = effect.name; best = average; }
    } else include(parsed, effect.name);
  }
  if (strongest) include(strongest, origin);
  return { fixed, faces, terms };
}

const labels: Record<string, string> = {
  agiSkills: "perícias de Agilidade", preSkills: "perícias de Presença", forSkills: "perícias de Força", vigSkills: "perícias de Vigor",
  intSkills: "perícias de Intelecto", disguise: "Enganação para disfarce", charm: "Diplomacia com o alvo",
  calm: "Religião ao acalmar", identify: "Ocultismo para identificar", hack: "Tecnologia para invadir",
  immuneTerrain: "imune a terreno difícil", extraMove: "ação de movimento adicional", extraStandard: "ação padrão adicional", ignoreTerrain: "ignora terreno difícil e escalada",
  mystery: "Enganação e Intimidação contra leigos",  capacity: "espaços de carga", fastHealing: "cura por turno", speed: "m de deslocamento", maxPV: "PV máximos", maxPE: "PE máximos", regen: "cura por turno", ritualDt: "DT dos rituais",
  gunDamage: "dano com arma de fogo", meleeThreat: "margem de ameaça corpo a corpo",
  resistRitual: "resistência paranormal", defense: "Defesa", armor: "proteção", rd: "RD", physical: "RD física", paranormal: "RD paranormal",
  attack: "ataque", damage: "dano", meleeDamage: "dano corpo a corpo", meleeAttack: "ataque corpo a corpo",
  checks: "testes", attributes: "testes de atributo", skills: "perícias", multiplier: "multiplicador de crítico",
  threat: "margem de ameaça", ...Object.fromEntries(ORDEM_ATTRIBUTES.map(a => [a.key, a.label])),
};

export function bonusSummary(effect: ActivePower) {
  const parts = Object.entries(effect.bonuses ?? {}).map(([key, n]) =>
    key.startsWith("affection") ? "Afinidade para requisitos de ritual · " + key.slice(9) :
    key === "specialAttack" ? "Ataque especial · até +" + n * 5 : key === "doubleSpecial" ? "Ataque especial dobrado corpo a corpo" :
    key === "immuneBlood" ? "Imune a dano de Sangue" : key === "presenceDice" ? "−1d20 em testes de Presença" :
    key === "blockVig" ? "+VIG no bloqueio" : key === "immune" ? "Imune a dano enquanto não observado" :
    key === "lucky" ? (effect.affinity ? "Rerrolar um 1 · inclui d20 em testes" : "Rerrolar um 1 · exceto d20") :
    key === "hurtTarget" ? "+" + n + " ataque e dano contra machucado" :
    key === "maxDamage" ? "Dano de ritual maximizado" : key === "shieldDice" ? n + "d6 PV temporários" :
    key === "skillDice" ? "+" + n + "d20 em perícias" : key === "discount" ? "Rituais −2 PE" :
    key === "bloodWeapon" ? (effect.affinity ? "Arma permanente · 1d10" : "Arma · 1d6") : key === "escape" ? "Proteção contra morte" :
    elements.includes(key) ? "RD " + n + " contra " + key :
    key === "halfPhysical" ? "Dano físico pela metade" : (n > 0 ? "+" : "") + n + " " + (labels[key] ?? key));
  if (effect.shield) parts.push(effect.shield + " PV temporários" + (effect.physicalOnly ? " · físico" : ""));
  if (effect.damageDice) parts.push("+" + effect.damageDice + " dano");
  if (effect.weapon) parts.push(effect.weaponName ?? effect.weapon);
  return parts.join(" · ");
}

export function skillDice(active: ActivePower[], attribute: number, key?: string, paired = true, skill?: string, attack = false) {
  const count = attribute + (paired ? bonus(active, ["skillDice"]) : 0) + (key === "pre" ? bonus(active, ["presenceDice"]) : 0);
  const penalties = ["testDice"];
  if (paired) penalties.push("pairedDice");
  if (key && paired) penalties.push(key + "SkillDice");
  if (key) penalties.push(key + "Dice");
  if (skill) penalties.push(skill + "Dice");
  if (attack) penalties.push("attackDice", ...(key === "for" ? ["meleeDice"] : []));
  const penalty = active.reduce((worst, power) => Math.min(worst, ...penalties.map(k => power.bonuses?.[k] ?? 0)), 0);
  return Math.max(0, count + penalty + (key ? bonus(active, [key + "Wound"]) : 0));
}
