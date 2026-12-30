import { profile } from "../devkit/ordemThreat";
import { rite, vigiliaProfile } from "../devkit/ordemVigilia";
import { markDue } from "@/lib/systems/conditionTurns";
import type { CampaignInitiativeState as Scene, EnemyAttack, InitiativeEntry, NpcPublic } from "@/lib/v5/types";
import { safeUuid } from "@/lib/utils";
import { fighter, type Encounter, type Fighter } from "../devkit/ordemEncounter";
import type { Edition } from "../devkit/ordemRoll";

type Linked = Fighter & { entry?: InitiativeEntry; available?: boolean; armor?: number; classicDefense?: number };

export function forgeNpcId(row: Linked) {
  return row.entry?.id === row.id ? row.entry.npcId : undefined;
}

export function loadEncounter(scene: Scene, edition: Edition, saved: Encounter | null, ids: string[], npcs: NpcPublic[]): Encounter {
  const beta = edition === "vigilia";
  const pool: Linked[] = [...(saved?.rows ?? []), ...(saved?.reserve ?? [])];
  function link(row: Linked): Linked {
    const index = ids.indexOf(row.entry?.characterId ?? "");
    const defense = beta ? row.armor ?? 0 : row.classicDefense ?? 12;
    return { ...row, defense, agent: index < 0 ? undefined : index };
  }
  const rows = scene.entries.map(entry => {
    const found = pool.find(r => r.id === entry.id);
    const base = found ?? fighter(entry.id, entry.kind === "pc" ? "Agente" : entry.kind === "npc" ? "NPC" : "Ameaça", beta);
    const life = entry.sceneResources?.find(r => r.label === "PV");
    return link({ ...base, entry, name: entry.name, init: entry.initiative,
      hp: life?.current ?? base.hp, max: life?.max ?? base.max });
  });
  const reserve = (saved?.reserve ?? []).filter(r => !rows.some(a => a.id === r.id)).map(link)
    .filter(r => (!r.entry?.characterId || r.agent != null) && (!r.entry?.npcId ||
      npcs.some(n => n.id === r.entry?.npcId && n.visibilityState !== "hidden" && !n.archived)));
  const roster = [...rows, ...reserve];
  function offer(name: string, ref: { characterId: string } | { npcId: string }) {
    const pc = "characterId" in ref;
    const row = fighter(safeUuid(), pc ? "Agente" : "NPC", beta);
    reserve.push(link({ ...row, name, available: true, entry: { ...ref, id: row.id, name,
      initiative: row.init, kind: pc ? "pc" : "npc", notes: "", conditions: [] } }));
  }
  for (const id of ids) if (!roster.some(r => r.entry?.characterId === id)) offer("", { characterId: id });
  for (const n of npcs) if (n.visibilityState !== "hidden" && !n.archived &&
    !roster.some(r => r.entry?.npcId === n.id)) offer(n.name, { npcId: n.id });
  const same = saved && saved.round === scene.round && rows.some(r => saved.rows.some(s => s.id === r.id));
  return { rows, reserve, ...(saved?.receipts && { receipts:saved.receipts }), templates: saved?.templates ?? [], round: scene.round,
    active: beta ? "" : (rows[scene.turnIndex] ?? rows[0])?.id ?? "",
    phase: beta ? same && saved.phase >= 0 ? saved.phase : 0 : -1, finalPhase: saved?.finalPhase,
    past: same && beta === (saved.phase >= 0) ? saved.past : [], used: same && beta === (saved.phase >= 0) ? saved.used : [] };
}

export function splitEncounter(base: Scene, next: Encounter, effect?: { id: string; label: string }) {
  const step = next.phase < 0 && next.rows.length === base.entries.length &&
    next.rows.every((r,i) => r.id === base.entries[i].id) &&
    (next.round > base.round || (next.round === base.round && next.rows[base.turnIndex + 1]?.id === next.active));
  const entries = next.rows.map((r: Linked): InitiativeEntry => {
    const old = base.entries.find(e => e.id === r.id) ?? (r.entry?.id === r.id ? r.entry : undefined);
    const entry: InitiativeEntry = { kind: r.kind === "NPC" ? "npc" : "other", conditions: [], notes: "",
      ...old, id: r.id, name: r.name, initiative: r.init };
    if (effect?.id === r.id && !entry.conditions.includes(effect.label)) {
      if (entry.conditions.length >= 12) throw Error("Limite de 12 condições. Remova uma antes de aplicar o efeito.");
      entry.conditions = [...entry.conditions, effect.label];
    }
    if (entry.sceneResources) entry.sceneResources = entry.sceneResources.map(s =>
      s.label === "PV" ? { ...s, current: r.hp, max: r.max } : s);
    if (entry.deadlines?.some(d => !next.rows.some(n => n.id === d.anchor))) {
      entry.deadlines = entry.deadlines.map(d => next.rows.some(n => n.id === d.anchor) ? d : { ...d, due: true });
    }
    return step ? markDue(entry, next.round, next.active) : entry;
  });
  const active = next.phase < 0 ? next.active : base.entries[base.turnIndex]?.id;
  const scene = { ...base, entries, active: base.active && !!entries.length, round: next.round,
    turnIndex: Math.max(0, entries.findIndex(e => e.id === active)) };
  function stored({ agent, available, ...row }: Linked) {
    return next.phase < 0 ? { ...row, classicDefense: row.defense } : { ...row, armor: row.defense };
  }
  const privateState = { ...next, rows: next.rows.map((r: Linked) => stored({ ...r, entry: undefined })),
    reserve: next.reserve.filter((r: Linked) => !r.available).map(stored) };
  return { scene, privateState };
}

export function copyAttack(row: Fighter, attack: EnemyAttack, edition: Edition, skill: string): Fighter {
  const { name, poolOrFormula, damageFormula, notes } = attack;
  if (edition === "vigilia") {
    const data = row.vigilia ?? vigiliaProfile();
    const action = rite(name, null, notes, skill, skill === "Pontaria" ? "À distância" : "Corpo a corpo", damageFormula);
    return { ...row, vigilia: { ...data, actions: [...data.actions, action] } };
  }
  const data = profile(row);
  const action = { name, type:"Padrão", count:1, range:"", test:poolOrFormula, damage:damageFormula, effect:notes };
  return { ...row, profile: { ...data, actions: [...data.actions, action] } };
}
