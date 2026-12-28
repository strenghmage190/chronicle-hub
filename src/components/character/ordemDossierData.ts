import { classicRecords, gearKey, type RecordEntry } from "./ordemAcervo";
import type { CharacterData } from "@/lib/v5/types";
import { normalizeOrdemData } from "@/lib/systems/ordem";
import type { sampleMeters } from "@/components/devkit/OrdemMeters";
import { danger, initialDanger } from "@/components/devkit/ordemGuard";
import type { Bag } from "@/components/devkit/ordemInventory";
import type { Journal } from "@/components/devkit/ordemJournal";
import type { Edition } from "@/components/devkit/ordemRoll";

export const ordemEditions = {
  arquivo: "Ordem Paranormal",
  vigilia: "Contos da Vigília",
  legado: "Renascimento Legado",
};

export function ordemEdition(value: unknown): Edition {
  return value === "legado" || value === "vigilia" ? value : "arquivo";
}

export type OrdemMetersData = ReturnType<typeof sampleMeters>;
type Profile = Omit<OrdemMetersData["identity"], "photo" | "name">;
type PersistedMeters = Omit<OrdemMetersData, "identity"> & { profile: Profile };
type DossierRecord = {
  portrait?: string | null;
  meters?: Partial<PersistedMeters>;
  values?: Record<string, number>;
  ammo?: Record<string, number>;
  bag?: Bag;
  learned?: string[];
  records?: RecordEntry[];
  pathChoices?: Record<string, Record<string, string>>;
  peLimit?: number;
  pdLimit?: number;
};

export function readOrdemDossier(character: CharacterData, edition: Edition) {
  const original = normalizeOrdemData(character.systemData);
  const state = (character.systemData?.ordemDossiers as Partial<Record<Edition, DossierRecord>> | undefined)?.[edition] ?? {};
  const stored = state.meters;
  const standard = edition === "arquivo";
  const vigilia = edition === "vigilia";
  const usingBaseVitals = !vigilia;
  const pv = standard ? original.pvCurrent : stored?.pv ?? (usingBaseVitals ? original.pvCurrent : 1);
  const san = standard ? original.sanCurrent : stored?.san ?? (usingBaseVitals ? original.sanCurrent : 0);
  const pe = standard ? original.peCurrent : stored?.pe ?? (usingBaseVitals ? original.peCurrent : 0);
  const pd = standard ? original.pdCurrent ?? 0 : stored?.pd ?? 0;
  const restoredDanger = stored?.danger;
  const danger = {
    ...initialDanger(false), ...restoredDanger,
    dying: !vigilia && (restoredDanger?.dying ?? pv === 0),
    mad: !vigilia && (restoredDanger?.mad ?? san === 0),
  };
  const journal: Journal = stored?.journal ?? {
    pages: [
      { id: "story", kind: "História", title: "", text: original.dossierMeta?.backstory ?? "" },
      { id: "look", kind: "Aparência", title: "", text: original.dossierMeta?.appearance ?? "" },
      { id: "temper", kind: "Personalidade", title: "", text: original.dossierMeta?.personality ?? "" },
      ...(character.personalNotes ? [{ id: "notes", kind: "Anotações" as const, title: "", text: character.personalNotes }] : []),
    ],
    pin: null,
  };
  const meters: OrdemMetersData = {
    protection: 0, reaction: "", blocked: false, lastRest: "", effects: [], injuries: 0, traumas: 0,
    powerElements: {}, activePowers: [], turnUses: [], used: [], cursed: false, load: 0, rank: 0, level: 1, manifestation: "", connection: "", pact: "",
    ...stored, danger, journal, pv, san, pe, pd,
    ...(standard && { protection: original.defense - (10 + original.attributes.agi) }),
    pvMax: standard ? original.pvMax : stored?.pvMax ?? (usingBaseVitals ? original.pvMax : 1),
    sanMax: standard ? original.sanMax : stored?.sanMax ?? (usingBaseVitals ? original.sanMax : 1),
    nex: standard ? original.nex : stored?.nex ?? (usingBaseVitals ? original.nex : 0),
    determination: vigilia || (standard ? !!original.optionalRules?.determinationPoints : !!stored?.determination),
    affinity: standard ? original.affinity ?? "" : stored?.affinity ?? "",
    identity: {
      name: character.name,
      photo: null,
      origin: standard ? original.origem : stored?.profile?.origin ?? "",
      role: standard ? original.classe : stored?.profile?.role ?? "",
      trail: standard ? original.trilha : stored?.profile?.trail ?? "",
    },
  };
  const records = state.records ?? [];
  const classic = standard ? classicRecords(original) : [];
  const bag: Bag = { ...state.bag };
  if (standard) for (const item of original.ordemInventory) {
    bag[gearKey("gear:" + item.id)] ??= { quantity: item.quantity, equipped: false };
  }
  return {
    records, classic, meters, pathChoices: state.pathChoices ?? {},
    portrait: state.portrait,
    rank: standard ? original.patente : "",
    peLimit: standard ? original.peMax : state.peLimit ?? (vigilia ? 1 : original.peMax),
    pdLimit: standard ? original.pdMax ?? 20 : state.pdLimit ?? (vigilia ? 1 : 20),
    values: vigilia ? state.values ?? {} : { ...original.attributes, ...original.skills, ...state.values },
    learned: [...new Set([...(state.learned ?? []), ...classic.filter(e => e.section !== "inventory").map(e => e.name)])],
    ammo: state.ammo ?? {},
    bag,
  };
}

export function adjustDossier(character: CharacterData, edition: Edition, field: "pv" | "san" | "pe" | "pd", delta: number) {
  const data = character.systemData ?? {};
  if (ordemEdition(data.ordemEdition) !== edition || (character.system && character.system !== "ordem_paranormal")) return data;
  const { meters, peLimit, pdLimit } = readOrdemDossier(character, edition);
  if (field !== "pv" && meters.determination !== (field === "pd")) return data;
  const limit = { pv: meters.pvMax, san: meters.sanMax, pe: peLimit, pd: pdLimit }[field];
  const value = Math.max(0, Math.min(limit, meters[field] + delta));
  if (value === meters[field]) return data;
  const dossiers = data.ordemDossiers as Partial<Record<Edition, DossierRecord>> | undefined;
  const record = dossiers?.[edition];
  const next = { ...record?.meters };
  const result = { ...data };
  if (edition === "arquivo") result[field + "Current"] = value;
  else next[field] = value;
  if (edition !== "vigilia" && field !== "pe") next.danger = danger(meters, { [field]: value });
  if (edition !== "arquivo" || next.danger) {
    result.ordemDossiers = { ...dossiers, [edition]: { ...record, meters: next } };
  }
  return result;
}
