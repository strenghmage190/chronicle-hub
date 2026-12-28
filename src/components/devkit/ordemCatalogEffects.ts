import type { Art, CastingStats } from "./ordemCasting";
import type { ActivePower } from "./ordemPowers";

export const coreBook = /^(Livro de Regras|Ordem Paranormal Livro Básico(?: v1\.3)?|Ficha clássica)$/;
export const elements = ["Sangue", "Morte", "Conhecimento", "Energia"];
export function powerElement(art: Art) {
  const element = art.detail.split(" · ")[0];
  if (elements.includes(element)) return element;
  return art.name.match(/^Resistir a (Sangue|Morte|Energia|Conhecimento)$/)?.[1] ??
    (art.book === "Projeto Achromatopsia" ? art.forms[0].text.match(/^Pré-requisitos: (Sangue|Morte|Energia|Conhecimento) \d/m)?.[1] : undefined);
}

export function hasAffinity(art: Art, stats: CastingStats) {
  return (stats.nex ?? 0) >= 50 && !!stats.affinity && powerElement(art)?.toLowerCase() === stats.affinity.toLowerCase();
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
  "Mente Sã": { resistRitual: 5 }, Inabalável: { paranormal: 10 },
  "Escapar da Morte": { escape: 1 },
};

export function passivePowers(arts: Art[], stats: CastingStats & { protection?: number }) {
  const results = new Map<string, ActivePower>();
  const hurt = stats.pv > 0 && stats.pv * 2 <= stats.pvMax;
  const levels = Math.floor((stats.nex ?? 0) / 5) + (stats.nex === 99 ? 1 : 0);
  for (const art of arts) {
    if (art.kind !== "Poder" && art.kind !== "Habilidade") continue;
    const milestone = art.name.match(/^NEX (\d+)% [-–—] /);
    if (milestone && Number(milestone[1]) > (stats.nex ?? 0)) continue;
    const name = art.name.slice(milestone?.[0].length ?? 0);
    const linked = hasAffinity(art, stats);
    let bonuses: Record<string, number> = {};
    if (coreBook.test(art.book ?? "")) {
      if (Object.hasOwn(core, name)) bonuses = { ...core[name] };
      switch (name) {
        case "Golpe de Sorte": bonuses.threat = 1; if (linked) bonuses.multiplier = 1; break;
        case "Sangue de Ferro": bonuses.maxPV = levels * 2; if (linked) bonuses.Fortitude = 5; break;
        case "Potencial Aprimorado": bonuses.maxPE = levels * (linked ? 2 : 1); break;
        case "Calejado": case "Casca Grossa": bonuses.maxPV = levels; break;

        case "Inquebrável": if (hurt) bonuses.defense = bonuses.rd = 5; break;
        case "Sangue Vivo": if (hurt && !stats.used.includes(name)) bonuses.regen = linked ? 5 : 2; break;
        case "Arma de Sangue": if (linked) bonuses.bloodWeapon = 1; break;
      }
      const element = powerElement(art);
      if (element && name === "Resistir a " + element) bonuses[element] = linked ? 20 : 10;
    }
    if (art.book === "Arsenal dos Agentes") {
      if (name === "Resistir ao Outro Lado") bonuses.resistRitual = 5;
      if (name === "Armadura Viva" && !stats.protection) {
        const others = new Set(arts.filter(a => a.name !== name && a.group === "Poder paranormal" && powerElement(a) === "Sangue").map(a => a.name));
        bonuses.defense = 2 + Math.floor(others.size / 2);
        if (linked) { bonuses.physical = bonuses.defense; bonuses.Intimidação = 2; }
      }
    }
    if (!Object.keys(bonuses).length) continue;
    results.set(name, { name, bonuses, passive: true, note: art.forms[0].text, duration: "Passivo",
      affinity: linked ? powerElement(art)! : "" });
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
  const result = incomingDamage(stats.activePowers ?? [], amount, type);
  const escape = result.activePowers.find(e => e.bonuses?.escape && !stats.used.includes(e.name));
  if (escape && stats.pv > 0 && result.hit >= stats.pv && (!massive || escape.affinity)) {
    return { ...result, hit: escape.affinity && !massive ? 0 : stats.pv - 1, used: [...stats.used, escape.name] };
  }
  return { ...result, used: undefined };
}
