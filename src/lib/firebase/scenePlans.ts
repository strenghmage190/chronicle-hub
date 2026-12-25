import {
  collection, doc, getDocsFromServer, limit, onSnapshot, or, orderBy, query, runTransaction,
  serverTimestamp, Timestamp, where, type Transaction,
} from "firebase/firestore";
import { formatWorldDate, getAbsoluteDay, normalizeWorldCalendar } from "@/lib/diary/worldCalendar";
import type { Campaign } from "@/lib/v5/types";
import { instantiateEncounter, type EncounterTemplate } from "@/lib/systems/encounterTemplates";
import { requireFirebaseDb } from "./config";
import { initiativeData, normalizeWorldClock, sanitizeSoundtrackUrl } from "./live";

export type SceneDraft = {
  title: string;
  order: number;
  scenario: string;
  body: string;
  imageUrl: string | null;
  trackUrl: string;
  clue: string;
  conditions: string;
  npcIds: string[];
  encounterId: string;
  hook: string;
  delay: number;
  basis: "clock" | "calendar";
  sessionNumber: number;
};

export type ScenePlan = SceneDraft & {
  id: string;
  revision: number;
  startedDay: number;
  status: "draft" | "played" | "pending" | "confirmed" | "discarded";
  dueDay: number | null;
  dueCalendar: number | null;
};
export type Decision = "confirmed" | "deferred" | "discarded";
export type DecisionRecord = {
  id: string; title: string; day: number; decision: Decision; sessionId: string;
};

function segment(id: string) {
  if (!id || typeof id !== "string" || /[/\x00]/.test(id) || id === "." || id === ".." || id.length > 128)
    throw new Error("Vínculo inválido. Revise a cena.");
  return id;
}

const campaign = (cid: string) => doc(requireFirebaseDb(), "campaigns", segment(cid));
const plans = (cid: string) => collection(campaign(cid), "scenePlans");
const live = (cid: string, key: string) => doc(campaign(cid), "liveState", key);

export function calendarToday(c: Pick<Campaign, "system" | "worldCalendar">) {
  const cal = normalizeWorldCalendar(c.worldCalendar, c.system);
  const date = { year: cal.currentYear, monthIndex: cal.currentMonth, day: cal.currentDay };
  return { day: getAbsoluteDay(cal, date), label: formatWorldDate(cal, date) };
}

export function sceneProjection(plan: SceneDraft, uid: string) {
  const url = sanitizeSoundtrackUrl(plan.trackUrl);
  return {
    spotlight: {
      kind: "custom", title: plan.scenario.trim(), subtitle: "", body: plan.body.trim(),
      imageUrl: plan.imageUrl, active: true, triggeredBy: uid,
    },
    soundtrack: { title: "Trilha da cena", sceneTag: "Ambiente", playing: !!url, url },
  };
}

export function deadline(basis: SceneDraft["basis"], day: number, delay: number) {
  if (basis === "clock" && day + delay > 9999)
    throw new Error("O prazo ultrapassa o dia 9999 do relógio.");
  return {
    dueDay: basis === "clock" ? day + delay : null,
    dueCalendar: basis === "calendar" ? day + delay : null,
  };
}

export function assertDue(plan: ScenePlan, day: number) {
  const due = plan.basis === "clock" ? plan.dueDay : plan.dueCalendar;
  if (plan.status !== "pending" || due === null || day < due)
    throw new Error("Esta consequência já foi decidida ou ainda não venceu.");
}

export function subscribePlans(cid: string, emit: (items: ScenePlan[] | null) => void, error: (e: Error) => void) {
  return onSnapshot(query(plans(cid), orderBy("order")), {includeMetadataChanges: true}, snap => {
    if (snap.metadata.fromCache) return emit(null);
    if (!snap.metadata.hasPendingWrites)
      emit(snap.docs.map(d => ({ ...d.data(), id: d.id }) as ScenePlan));
  }, error);
}

export function subscribeDue(cid: string, day: number, calendar: number, emit: (hasDue: boolean) => void, error: (e: Error) => void) {
  const due = or(where("dueDay", "<=", day), where("dueCalendar", "<=", calendar));
  return onSnapshot(query(plans(cid), due, limit(1)), {includeMetadataChanges: true}, snap => {
    emit(!snap.metadata.fromCache && !snap.metadata.hasPendingWrites && !snap.empty);
  }, error);
}

export async function readSceneReferences(cid: string) {
  const [templates, history] = await Promise.all([
    getDocsFromServer(collection(campaign(cid), "encounterTemplates")),
    getDocsFromServer(query(collection(campaign(cid), "sceneDecisions"), orderBy("createdAt","desc"), limit(20))),
  ]);
  return {
    templates: templates.docs.map(d => ({ ...d.data(), id: d.id }) as EncounterTemplate),
    history: history.docs.map(d => ({ ...d.data(), id: d.id }) as DecisionRecord),
  };
}

function requirePlan(tx: Transaction, cid: string, expected: ScenePlan) {
  const ref = doc(plans(cid), segment(expected.id));
  return tx.get(ref).then(snap => {
    if (!snap.exists() || snap.get("revision") !== expected.revision)
      throw new Error("Cena alterada em outra janela. Confira a versão atual.");
    return { ref, plan: { ...snap.data(), id: snap.id } as ScenePlan };
  });
}

async function checkLinks(tx: Transaction, cid: string, draft: SceneDraft) {
  const parent = campaign(cid);
  const ids = new Set(draft.npcIds);
  const characters = new Set<string>();
  if (draft.encounterId) {
    const template = await tx.get(doc(parent, "encounterTemplates", segment(draft.encounterId)));
    if (!template.exists()) throw new Error("Encontro removido. Revise o vínculo.");
    for (const entry of (template.data() as EncounterTemplate).entries) {
      if (entry.npcId) ids.add(entry.npcId);
      if (entry.characterId) characters.add(entry.characterId);
    }
  }
  const links = await Promise.all([
    ...Array.from(ids, id => tx.get(doc(parent, "npcs", segment(id)))),
    ...Array.from(characters, id => tx.get(doc(parent, "characters", segment(id)))),
  ]);
  if (links.some(d => !d.exists())) throw new Error("NPC ou personagem removido. Revise os vínculos.");
}

export async function saveScene(cid: string, draft: SceneDraft, previous?: ScenePlan) {
  const ref = previous ? doc(plans(cid), segment(previous.id)) : doc(plans(cid));
  if (!draft.title.trim() || !draft.scenario.trim()) throw new Error("Informe título e cenário.");
  const trackUrl = sanitizeSoundtrackUrl(draft.trackUrl);
  await runTransaction(requireFirebaseDb(), async tx => {
    if (previous && (await requirePlan(tx, cid, previous)).plan.status !== "draft")
      throw new Error("Cena já iniciada. Crie outra a partir dela.");
    await checkLinks(tx, cid, draft);
    tx.set(ref, {
      ...draft, hook: draft.hook.trim(), trackUrl, status: "draft", startedDay: 0,
      dueDay: null, dueCalendar: null, revision: (previous?.revision ?? 0) + 1, updatedAt: serverTimestamp(),
    });
  });
  return ref.id;
}

export function removeScene(cid: string, expected: ScenePlan) {
  return runTransaction(requireFirebaseDb(), async tx => {
    const {ref, plan} = await requirePlan(tx, cid, expected);
    if (plan.status === "pending") throw new Error("Resolva a pendência antes de excluir.");
    tx.delete(ref);
  });
}

async function today(tx: Transaction, cid: string, basis: SceneDraft["basis"]) {
  if (basis === "calendar") return calendarToday((await tx.get(campaign(cid))).data() as Campaign);
  const { day } = normalizeWorldClock((await tx.get(live(cid, "worldClock"))).data());
  return { day, label: "Dia " + day };
}

async function checkPresentation(tx: Transaction, cid: string, expected: unknown) {
  const snap = await tx.get(live(cid, "spotlight"));
  const stamp = snap.data()?.updatedAt;
  if (stamp instanceof Timestamp ? !(expected instanceof Timestamp && stamp.isEqual(expected)) : stamp !== expected)
    throw new Error("A projeção mudou. Confira a cena em exibição.");
}

export function revealSceneClue(cid: string, expected: ScenePlan, uid: string, stamp: unknown) {
  return runTransaction(requireFirebaseDb(), async tx => {
    const {plan} = await requirePlan(tx, cid, expected);
    await checkPresentation(tx, cid, stamp);
    if (!plan.clue.trim()) throw new Error("Pista vazia.");
    tx.set(live(cid, "spotlight"), {
      kind:"document", title:"Pista", subtitle:"", body:plan.clue, imageUrl:null,
      active:true, triggeredBy:uid, updatedAt:serverTimestamp(),
    });
  });
}

export function prepareSceneEncounter(cid: string, expected: ScenePlan, template: EncounterTemplate) {
  const payload = initiativeData({
    sceneName: template.name, entries: instantiateEncounter(template),
    round:1, turnIndex:0, active:false,
  });
  return runTransaction(requireFirebaseDb(), async tx => {
    const { plan } = await requirePlan(tx, cid, expected);
    if (plan.encounterId !== template.id) throw new Error("Revise o encontro vinculado.");
    await checkLinks(tx, cid, plan);
    const ref = live(cid, "initiative");
    const current = (await tx.get(ref)).data();
    if (current?.active || current?.entries?.length)
      throw new Error("Encerre a iniciativa atual antes de preparar o encontro.");
    tx.set(ref, {...payload,updatedAt:serverTimestamp()});
  });
}

export function startScene(cid: string, expected: ScenePlan, uid: string, silent = false, stamp?: unknown) {
  return runTransaction(requireFirebaseDb(), async tx => {
    const {ref, plan} = await requirePlan(tx, cid, expected);
    if (plan.status !== "draft") throw new Error("Cena já iniciada.");
    await checkPresentation(tx, cid, stamp);
    await checkLinks(tx, cid, plan);
    const { day } = await today(tx, cid, plan.basis);
    const updatedAt = serverTimestamp();
    const { spotlight, soundtrack } = sceneProjection(silent ? {...plan, trackUrl: ""} : plan, uid);
    tx.set(live(cid, "spotlight"), { ...spotlight, updatedAt });
    tx.set(live(cid, "soundtrack"), { ...soundtrack, updatedAt });
    tx.update(ref, {
      startedDay: day, status: plan.hook ? "pending" : "played",
      ...(plan.hook && deadline(plan.basis, day, plan.delay)),
      revision: plan.revision + 1, updatedAt,
    });
  });
}

export function decideScene(cid: string, expected: ScenePlan, uid: string, decision: Decision) {
  const parent = campaign(cid);
  const receipt = doc(collection(parent, "sceneDecisions"));
  const session = doc(collection(parent, "sessions"));
  return runTransaction(requireFirebaseDb(), async tx => {
    const {ref, plan} = await requirePlan(tx, cid, expected);
    const {day, label} = await today(tx, cid, plan.basis);
    assertDue(plan, day);
    const updatedAt = serverTimestamp();
    if (decision === "confirmed") {
      await checkLinks(tx, cid, { ...plan, encounterId: "" });
      tx.set(session, {
        campaignId: cid, sessionNumber: plan.sessionNumber, title: plan.title,
        realDate: "", inGameDate: label.slice(0, 120), summary: plan.hook,
        activeQuests: [{ id: receipt.id, text: plan.hook, completed: false }],
        linkedNpcIds: plan.npcIds, isPublished: false, createdAt: updatedAt, updatedAt,
      });
    }
    const revision = plan.revision + 1;
    tx.update(ref, {
      revision, updatedAt, status: decision === "deferred" ? "pending" : decision,
      ...(decision === "deferred" ? deadline(plan.basis, day, 1) : {dueDay:null, dueCalendar:null}),
    });
    tx.set(receipt, {
      planId: plan.id, title: plan.title, revision, actor: uid, day, decision, createdAt: updatedAt,
      sessionId: decision === "confirmed" ? session.id : "",
    });
  });
}
