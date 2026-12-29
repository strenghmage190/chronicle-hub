import type { Art, CastingStats } from "./ordemCasting";
import type { ActivePower } from "./ordemPowers";

export const coreBook = /^(Livro de Regras|Ordem Paranormal Livro Básico(?: v1\.3)?|Ficha clássica)$/;
export const elements = ["Sangue", "Morte", "Conhecimento", "Energia"];

export function elementChoice(art: Art) {
  if (art.book === "Projeto Achromatopsia" && art.name === "Anatomia Alterada") return "anatomy";
  if (art.book === "Ordem Paranormal Livro Básico v1.3" && art.name.startsWith("Resistir a ")) return "resist";
  if (art.book === "Arsenal dos Agentes") {
    if (art.name === "Afeição Paranormal") return "affection";
    if (art.name === "Aprimoramento Paranormal") return "enhancement";
  }
}

export function powerElement(art: Art, stats?: CastingStats) {
  const key = elementChoice(art);
  if (key) {
    const chosen = stats?.powerElements?.[key];
    return chosen && (elements.includes(chosen) || (key === "enhancement" && chosen === "Medo")) ? chosen : undefined;
  }
  const element = art.detail.split(" · ")[0];
  if (elements.includes(element)) return element;
  return art.name.match(/^Resistir a (Sangue|Morte|Energia|Conhecimento)$/)?.[1] ??
    (art.group === "Poder paranormal" ? art.forms[0]?.text?.match(/^Pré-requisitos: (Sangue|Morte|Energia|Conhecimento)(?: \d)?(?:,|$)/m)?.[1] : undefined);
}

export function hasAffinity(art: Art, stats: CastingStats) {
  return (stats.nex ?? 0) >= 50 && !!stats.affinity && powerElement(art, stats)?.toLowerCase() === stats.affinity.toLowerCase();
}

// Livro Básico 1.3, PDF pp. 124–126. Derivados do acervo, nunca salvos em activePowers.
const resistance = { Fortitude: 2, Reflexos: 2, Vontade: 2 };
const core: Record<string, Record<string, number>> = {
  "Precognição": { defense: 2, ...resistance },
  "Reflexos Defensivos": { defense: 2, ...resistance },
  "Visão do Oculto": { Percepção: 5 },
  Sensitivo: { Diplomacia: 5, Intimidação: 5, Intuição: 5 },
  "Mão Pesada": { meleeDamage: 2 }, Patrulha: { defense: 2 },
  "Para Bellum": { gunDamage: 2 }, "Balística Avançada": { gunDamage: 2 },
  "Iniciativa Aprimorada": { Iniciativa: 5 }, "Técnica Letal": { meleeThreat: 2 },
  Gatuno: { Atletismo: 5, Crime: 5 }, "Rituais Eficientes": { ritualDt: 5 },
  "Identificação Paranormal": { identify: 10 }, "Hacker": { hack: 5 }, Acalentar: { calm: 5 },
  "Envolto em Mistério": { mystery: 5 },
  "Mente Sã": { resistRitual: 5 }, Inabalável: { paranormal: 10, mental: 10, avoidOnWill: 1 },
  Afortunado: { lucky: 1 }, "Escapar da Morte": { escape: 1 },
};

// Nomes iguais em suplementos podem modificar perícias diferentes.
const supplementPassives: Record<string, Record<string, Record<string,number>>> = {
  Renascimento: {
    "O Sorriso": { Diplomacia: 2, Enganação: 2 },
    "Rastrear o Paranormal": { Sobrevivência: 3 },
    "Iniciativa Aprimorada": { Iniciativa: 5 },
    "Mente Sã": { resistRitual: 5, paranormal: 5 },
    Gatuno: { Atletismo: 5, Furtividade: 5 }, Mascate: { capacity: 5 },
    "Golpes Dolorosos": { meleeDamage: 5 }, "Mão Pesada": { meleeDamage: 2 },
    "Resista e Se Esforce": { Vontade: 2 }, Acalentar: { calm: 5 }, "Mirar na Cabeça": { gunDamage: 5 },
  },
  "Sobrevivendo ao Horror": {
    "O Sorriso": { Diplomacia: 2, Enganação: 2 }, "Ser Macabro (Morte)": { Intimidação: 5 },
    Mascate: { capacity: 5 },
  },
  "Arsenal dos Agentes": {
    "Instinto de Luta": { defense: 2 }, Sinais: { Intuição: 2 }, Estonteante: { pre: 1 },
    Repelente: { Diplomacia: -5, Enganação: -5, Intimidação: 5 },
    "Caluniador Caótico": { Enganação: 5 }, "Ladrão de Tempo": { Crime: 2 },
  },
  "Do Outro Lado": { "Sentidos Aguçados": { Percepção: 5 } },
  "OTA · Ordem x Termina": {
    "Proficiência Corpo-a-Corpo": { meleeAttack: 2 }, "Eu Cobri Guerras, Sabia?": { Diplomacia: 5 },
  },
};

export function requiredNex(art: Art) {
  return Number(art.name.match(/^NEX (\d+)%/i)?.[1] ?? art.forms[0]?.text?.match(/^Pré-requisitos: NEX (\d+)%/im)?.[1] ?? 0);
}

export function passivePowers(arts: Art[], stats: CastingStats & { protection?: number }) {
  const results = new Map<string, ActivePower>();
  const progression = stats.progressionNex ?? stats.nex ?? 0;
  const levels = Math.floor(progression / 5) + (progression === 99 ? 1 : 0);
  const maxNames = new Set(arts.filter(a => coreBook.test(a.book ?? "") && (!a.name.startsWith("NEX ") ||
    Number(a.name.match(/^NEX (\d+)/)?.[1]) <= progression)).map(a => a.name.replace(/^NEX \d+% [-–—] /, "")));
  const shell = maxNames.has("Casca Grossa") || arts.some(art =>
    art.book === "Renascimento" && art.name.replace(/^NEX \d+% [-–—] /, "") === "Casca Grossa" &&
    requiredNex(art) <= (stats.nex ?? 0));
  const extra = levels * (2 * Number(maxNames.has("Sangue de Ferro")) + Number(maxNames.has("Calejado")) + Number(shell));
  const hurt = stats.pv > 0 && stats.pv * 2 <= stats.pvMax + extra;
  for (const art of arts) {
    if (art.kind !== "Poder" && art.kind !== "Habilidade") continue;
    const milestone = art.name.match(/^NEX (\d+)% [-–—] /);
    if (requiredNex(art) > (/paranormal/i.test(art.group ?? "") ? stats.nex ?? 0 : progression)) continue;
    const name = art.name.slice(milestone?.[0].length ?? 0);
    const linked = hasAffinity(art, stats);
    const element = powerElement(art, stats);
    const choice = elementChoice(art);
    let bonuses: Record<string, number> = {};
    if (coreBook.test(art.book ?? "")) {
      if (Object.hasOwn(core, name)) bonuses = { ...core[name] };
      switch (name) {
        case "Ataque Especial": bonuses.specialAttack = [5,25,55,85].filter(n => progression >= n).length; break;
        case "Potência Máxima": bonuses.doubleSpecial = 1; break;
        case "Golpe de Sorte": bonuses.threat = 1; if (linked) bonuses.multiplier = 1; break;
        case "Sangue de Ferro": bonuses.maxPV = levels * 2; if (linked) bonuses.Fortitude = 5; break;
        case "Potencial Aprimorado": bonuses.maxPE = levels * (linked ? 2 : 1); break;
        case "Dedicação": bonuses.maxPE = Math.ceil(levels / 2); break;
        case "Calejado": bonuses.maxPV = levels; break;
        case "Casca Grossa": bonuses.maxPV = levels; bonuses.blockVig = 1; break;

        case "Inquebrável": if (hurt) bonuses.defense = bonuses.rd = 5; break;
        case "Sangue Vivo": if (hurt && !stats.used.includes(name)) bonuses.regen = linked ? 5 : 2; break;
        case "Arma de Sangue": if (linked) bonuses.bloodWeapon = 1; break;
      }
      if (element && (choice === "resist" || name === "Resistir a " + element)) bonuses[element] = linked ? 20 : 10;
    }
    if (element && choice === "anatomy") {
      const n = linked ? 5 : 2;
      if (element === "Sangue") bonuses.forSkills = bonuses.vigSkills = n;
      if (element === "Morte") bonuses.preSkills = n;
      if (element === "Energia") bonuses.agiSkills = n;
      if (element === "Conhecimento") bonuses.intSkills = n;
    }
    if (element && choice === "enhancement") {
      const attrs: Record<string, string> = { Energia:"agi", Morte:"vig", Sangue:"for", Conhecimento:"int", Medo:"pre" };
      bonuses[attrs[element]] = 1;
    }
    if (element && choice === "affection") bonuses["affection" + element] = 1;
    const table = art.book && Object.hasOwn(supplementPassives,art.book) ? supplementPassives[art.book] : undefined;
    if (table && Object.hasOwn(table,name)) bonuses = { ...table[name] };
    if (art.book === "Renascimento" && name === "Casca Grossa") bonuses = { maxPV: levels, blockVig: 1 };
    if (art.book === "Renascimento" && name === "Inabalável") bonuses = { paranormal: 15, mental: 15, avoidOnWill: 1, mentalTurns: 5 };
    if (art.book === "Renascimento" && name === "Técnica Letal") bonuses = { meleeThreat: 3, lethalRecovery: 1 };
    if (art.book?.endsWith("Sobrevivendo ao Horror") && name === "Espreitar da Besta")
      bonuses.Furtividade = linked ? 10 : 5;
    if (art.book === "Do Outro Lado" && name === "Presteza Finita" && linked) bonuses.Reflexos = 5;
    if (art.book === "Projeto Achromatopsia" && name === "Fluxo Sanguinário") bonuses.hurtTarget = linked ? 5 : 2;
    if (art.book === "Arsenal dos Agentes") {
      if (name === "Olhar Faminto") bonuses.Medicina = linked ? 5 : 2;
      if (name === "Casca da Morte" && hurt) bonuses.Acrobacia = linked ? 5 : 2;
      if (name === "Corpo Senciente") {
        bonuses.presenceDice = -1;
        if (linked) bonuses.Reflexos = 5;
      }
      if (name === "Resistir ao Outro Lado") bonuses.resistRitual = 5;
      if (name === "Armadura Viva" && !stats.protection) {
        const others = new Set(arts.filter(a => a.name !== name && a.group === "Poder paranormal" && powerElement(a, stats) === "Sangue").map(a => a.name));
        bonuses.defense = 2 + Math.floor(others.size / 2);
        if (linked) { bonuses.physical = bonuses.defense; bonuses.Intimidação = 2; }
      }
    }
    if (!Object.keys(bonuses).length) continue;
    const display = choice === "resist" && element ? "Resistir a " + element : name;
    results.set(display, { name: display, bonuses, passive: true, note: art.forms[0]?.text ?? "", duration: "Passivo",
      affinity: linked ? powerElement(art, stats)! : "" });
  }
  return [...results.values()];
}

export function incomingDamage(active: ActivePower[], amount: number, type: string) {
  let hit = Math.max(0, amount);
  // PV temporários de rituais não se somam. Consome apenas a reserva aplicável mais alta.
  const shields = active.filter(e => e.shield && (!e.physicalOnly || type === "Físico"));
  const best = shields.sort((a,b) => b.shield! - a.shield!)[0];
  if (!best || !hit) return { hit, activePowers: active, absorbed: 0 };
  const absorbed = Math.min(hit, best.shield!);
  hit -= absorbed;
  const activePowers = active.flatMap(item => {
    if (item !== best) return [item];
    const shield = best.shield! - absorbed;
    return shield || Object.keys(item.bonuses ?? {}).length ? [{ ...item, shield }] : [];
  });
  return { hit, activePowers, absorbed };
}

export function receiveHit(stats: CastingStats, amount: number, type: string, massive: boolean) {
  const result = incomingDamage((stats.activePowers ?? []).filter(e => !e.singleHit), amount, type);
  const escape = result.activePowers.find(e => e.bonuses?.escape && !stats.used.includes(e.name));
  if (escape && stats.pv > 0 && result.hit >= stats.pv && (!massive || escape.affinity)) {
    return { ...result, hit: escape.affinity && !massive ? 0 : stats.pv - 1, used: [...stats.used, escape.name] };
  }
  return { ...result, used: undefined };
}

// Apenas custos e gatilhos identificados. Não presume custo zero em textos livres.
export function prepareArt(art: Art, stats: CastingStats): Art {
  if (art.kind === "Ritual") {
    const discount = stats.activePowers?.some(e => e.bonuses?.discount);
    if (!discount || !art.circle || art.reference) return art;
    return { ...art, forms: art.forms.map(form => {
      const cost = Math.max(1, form.cost - 2);
      return { ...form, cost, ...(form.costLabel && /^\d+ (PE|PD)$/.test(form.costLabel) &&
        { costLabel: cost + (stats.determination ? " PD" : " PE") }) };
    }) };
  }
  if (!art.reference || !art.book) return art;
  const base = art.forms[0];
  const nex = stats.nex ?? 0;
  const step = [40,65,99].filter(n => nex >= n).length;
  if (requiredNex(art) > nex) return art;
  const ready = (cost: number, text = base.text): Art => ({ ...art, reference: false, forms: [{ ...base, text, cost }] });
  if ((coreBook.test(art.book) && art.name === "NEX 65% - Surto de Adrenalina") ||
      (art.book === "Renascimento" && art.name === "NEX 60% - Surto de Adrenalina")) {
    return { ...ready(5), once: "turno", forms: ["Ação padrão", "Ação de movimento"].map(label => ({
      ...base, label, cost: 5,
    })) };
  }
  if (art.book === "Renascimento" && art.name === "NEX 70% - Pulmões Potentes") return ready(1);
  if (coreBook.test(art.book)) {
    switch (art.name) {
      case "Surto Temporal": return { ...ready(3), once: "cena" };
      case "Campo Protetor": return ready(1);
      case "Manipular Entropia": return ready(2);
      case "Sangue Fervente": return ready(0);
      case "Arma de Sangue": return hasAffinity(art,stats) ? art : ready(2);
      case "NEX 10% - Ataque Furtivo":
        return { ...ready(1), once: "turno", forms: [{ ...base, cost: 1, dice: [1 + step, 6, 0] }] };
      case "NEX 10% - Paramédico":
        return { ...ready(2), forms: Array.from({ length: step + 1 }, (_, i) => ({
          ...base, label: (2 + i) + "d10", cost: 2 + i, effects: [{ formula: (2 + i) + "d10", resource: "PV" as const }],
        })) };
      case "NEX 40% - Discurso Motivador":
        return { ...ready(4), forms: [4,8].slice(0,nex >= 65 ? 2 : 1).map(cost => ({
          ...base, cost, label: "+" + cost / 4 + "d20",
        })) };
    }
  }
  if (art.book === "Projeto Achromatopsia") {
    if (["Absorver Hemoglobina", "Campo Energético", "Surto de Euforia", "Memorização"].includes(art.name)) return ready(0);
    if (art.name === "Aceleração Mortífera") return ready(2);
    if (art.name === "Falso Passado" || art.name === "Inverter Polaridade") return ready(2);
  }
  if (art.book === "Do Outro Lado") {
    if (art.name === "Ouvindo o Silêncio" || art.name === "Gato de Schrödinger") return ready(0);
    if (art.name === "Entre Linhas") return ready(1);
    if (art.name === "Presteza Finita") return { ...ready(3), once: "turno" };
    if (art.name === "Resmuda Lodacenta") return { ...ready(2), forms: Array.from({length: hasAffinity(art,stats) ? 8 : 6}, (_,i) => ({
      ...base, label: ((i+1)*1.5).toLocaleString("pt-BR") + " m", cost: 2,
      effects: [{formula: (i+1) + (hasAffinity(art,stats) ? "d8" : "d6"), damageType:"Morte"}],
    })) };
  }
  if (art.book === "OTA · Ordem x Termina") {
    if (["Flor de Cérebro","Necromancia","Revelar Aura"].includes(art.name)) return ready(3);
    if (art.name === "Flor de Coração") return ready(2);
    if (art.name === "Sobrecarga Mental") return { ...ready(2), forms: [{ ...base, cost: 2,
      effects: [{formula: hasAffinity(art,stats) ? "3d8" : "1d8", damageType:"eletricidade"}] }] };
  }
  if (art.book === "Arsenal dos Agentes") {
    if (art.name === "Olhar Faminto") return ready(2);
    if (art.name === "Cauda de Sangue" || art.name === "Confiança Bioquímica") return ready(0);
    if (art.name === "Conforto Obscuro") return { ...ready(0), forms: ["Lua", "Sol"].map(label => ({ ...base, label })) };
  }
  if (art.book === "Do Outro Lado" && art.name === "Medidor de Estilo")
    return { ...ready(0), forms: ["D","C","B","A","S"].map(label => ({ ...base, label })) };
  if (art.book === "Renascimento" && art.name === "Mirar na Cabeça") return { ...ready(2), once: "turno" };
  if (art.book === "Sobrevivendo ao Horror" && art.name === "Traçado Conjuratório") return ready(1);
  return art;
}

// Afortunado é opcional. Cada chamada corresponde a uma única rolagem.
export function luckyRoll(roll: (sides: number) => number, active: ActivePower[], enabled: boolean, test: boolean) {
  const lucky = enabled && active.find(e => e.bonuses?.lucky);
  let available = !!lucky && (!test || !!lucky.affinity);
  return (sides: number) => {
    const n = roll(sides);
    if (available && n === 1 && (test ? sides === 20 : sides !== 20)) {
      available = false;
      return roll(sides);
    }
    return n;
  };
}
