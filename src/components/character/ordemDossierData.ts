import { resolveHorror, horrorFields, recoverFear, type HorrorRules } from "@/lib/systems/ordemHorror";
import { applySheetFields } from "@/lib/systems/sheetPatch";
import { rollDie } from "../devkit/ordemField";
import { conditionState } from "../devkit/ordemStudyConditions";
import { fieldConditions } from "../devkit/ordemField";
import { nextScene } from "../devkit/ordemEffects";
import { martialPath, martialPowers, martialState } from "@/lib/systems/ordemMartial";
import { orderedSecondary } from "./ordemTraining";
import { commandMilestone } from "@/lib/systems/ordemCommands";
import { remainingTemp, classNex, experienceLevel } from "@/lib/systems/ordemEffort";
import { vanEquipment, vanWeapons } from "./gammaVan";
import { initial, tier, step, vocationEffect } from "./gamma";
import { passivePowers } from "../devkit/ordemCatalogEffects";
import { bonus, guardBonus } from "../devkit/ordemBonuses";
import { fieldReflexes } from "../devkit/ordemPowers";
import { arsenal as weapons, ammoChanges, attackTraits, isFear, type Fear, equippedWeapons, remainingAmmo, type Weapon } from "../devkit/ordemCombat";
import { recordAllowed, classicRecords, gearKey, toArt, toGear, type RecordEntry } from "./ordemAcervo";
import type { CharacterData } from "@/lib/v5/types";
import { normalizeOrdemData, ORDEM_ATTRIBUTES } from "@/lib/systems/ordem";
import type { sampleMeters } from "@/components/devkit/OrdemMeters";
import { danger, initialDanger, defenses } from "@/components/devkit/ordemGuard";
import { catalog, inventorySummary, type Bag } from "@/components/devkit/ordemInventory";
import type { Journal } from "@/components/devkit/ordemJournal";
import type { Edition } from "@/components/devkit/ordemRoll";

import { ordemEdition } from "@/lib/systems/ordemEdition";
export { ordemEdition, ordemEditions } from "@/lib/systems/ordemEdition";

export type OrdemMetersData = ReturnType<typeof sampleMeters>;
type Profile = Omit<OrdemMetersData["identity"], "photo" | "name">;
type PersistedMeters = Omit<OrdemMetersData, "identity"> & { profile: Profile };
type DossierRecord = {
  gamma?: Partial<typeof initial>;
  portrait?: string | null;
  meters?: Partial<PersistedMeters> & { effortSpent?: number };
  values?: Record<string, number>;
  ammo?: Record<string, number>;
  bag?: Bag;
  learned?: string[];
  records?: RecordEntry[];
  pathChoices?: Record<string, Record<string, string>>;
  training?: Record<string, { power: string; trail?: string }>;
  peLimit?: number;
  pdLimit?: number;
};

export function readOrdemDossier(character: Pick<CharacterData, "name" | "personalNotes" | "systemData">, edition: Edition) {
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
  const rawMeters: OrdemMetersData = {
    protection: 0, reaction: "", blocked: false, lastRest: "", tempPD: 0, effects: [], turnLog: [], fearCount: 0, horrorLog: [], injuries: 0, traumas: 0,
    powerElements: {}, activePowers: [], turnUses: [], used: [], cursed: false, load: 0, rank: 0, level: 1, manifestation: "", connection: "", pact: "",
    ...stored, danger, journal, pv, san, pe, pd,
    survivorStage: standard ? original.survivorStage ?? 1 : 1,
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
  const experience = standard && original.classe !== "Sobrevivente" ? experienceLevel(character.systemData) : undefined;
  const progressionNex = classNex(rawMeters.nex, experience);
  const records = state.records ?? [];
  const secondary = edition === "legado" ? orderedSecondary(state.training ?? {}) : [];
  const earned = secondary.filter(choice => choice.at <= progressionNex && choice.trail !== rawMeters.identity.trail);
  const secondaryPowers = records.filter(record => record.book === "Renascimento" && earned.some(choice =>
    choice.power === record.name && choice.trail === record.branch,
  ));
  const commandNex = !vigilia ? commandMilestone(edition, rawMeters.identity.trail, progressionNex,
    (edition === "legado" ? earned : Object.entries(state.training ?? {}).flatMap(([at, choice]) =>
      Number(at) <= progressionNex ? [choice] : [],
    )).filter(choice => choice.trail === "Comandante de Campo" && records.some(record =>
      record.name === choice.power && record.branch === choice.trail,
    )).map(choice => choice.power)) : 0;
  const martial = martialPowers(edition, rawMeters.identity.trail, progressionNex,
    secondaryPowers.map(record => record.name.replace(/^NEX \d+% [-–—] /, "")));
  const classic = standard ? classicRecords(original) : [];
  const bag: Bag = { ...state.bag };
  if (standard) for (const item of original.ordemInventory) {
    bag[gearKey("gear:" + item.id)] ??= { quantity: item.quantity, equipped: false };
  }
  const basePE = standard ? original.peMax : state.peLimit ?? (vigilia ? 1 : original.peMax);
  const values: Record<string, number> = vigilia ? state.values ?? {} : { ...original.attributes, ...original.skills, ...state.values };
  // Só a leitura recebe os bônus. Gravações comparam com os limites e efeitos originais.
  const allRecords = [...classic, ...records].filter(e => recordAllowed(edition, e) &&
    (e.book !== "Renascimento" || !secondary.some(choice => choice.power === e.name && choice.trail === e.branch) ||
      e.branch === rawMeters.identity.trail || secondaryPowers.includes(e)));
  const passives = !vigilia ? passivePowers(allRecords.filter(e => e.section === "powers")
    .map(e => toArt(e, rawMeters.determination)), { ...rawMeters, progressionNex }) : [];
  const status = standard ? conditionState(fieldConditions(rawMeters)) : undefined;
  if (status && (rawMeters.effects.length || !rawMeters.pv)) {
    const petrified = rawMeters.effects.some(e=>e.name==="Petrificado");
    const loss = rawMeters.effects.filter(e=>e.wound==="vig").length * (experience ?? Math.floor(rawMeters.nex/5));
    passives.push({...status.penalty,passive:true,bonuses:{...status.penalty.bonuses,
      ...(loss && {maxPV:-loss}),...(petrified && {rd:10})}});
  }
  const peLimit = basePE + bonus(passives, ["maxPE"]);
  const gamma = { ...initial, ...state.gamma };
  const vocation = vocationEffect(gamma, rawMeters.level);
  const meters = { ...rawMeters, rank: vigilia && state.gamma ? tier(rawMeters.level) : rawMeters.rank, activePowers: [...rawMeters.activePowers, ...passives],
    pvMax: Math.max(0,rawMeters.pvMax + bonus(passives, ["maxPV"])) };
  if (standard && rawMeters.effects.some(e=>e.wound==="vig")) meters.pv=Math.min(meters.pv,meters.pvMax);
  const base = (key: string) => values[key] ?? (vigilia ? 4 : 0);
  const value = (key: string) => {
    const count = meters.effects.filter(effect => effect.attribute === key).length;
    if (vigilia) return step(vocation.expert && gamma.specialty === key ? vocation.expert : base(key), Number(meters.identity.role === "Executor" && gamma.raised === key) - count);
    const modifier = !vigilia && ORDEM_ATTRIBUTES.some(a => a.key === key) ? bonus(meters.activePowers, [key]) : key === "Reflexos" ? fieldReflexes(meters.activePowers) : 0;
    return Math.max(vigilia ? 4 : 0, base(key) - count * (vigilia ? 2 : 1) + modifier);
  };
  const gear = allRecords.filter(e => e.section === "inventory");
  const equipment = [...catalog[edition], ...(vigilia ? vanEquipment : []), ...gear.map(toGear)];
  const available = [...weapons[edition], ...(vigilia ? vanWeapons : []), ...gear.flatMap(e => e.weapon && !vigilia ? [{ ...e.weapon, key: gearKey(e.id) }] : [])];
  const equipped = equippedWeapons(available, bag, meters.activePowers);
  const learned = [...new Set([...(state.learned ?? []), ...classic.filter(e => e.section !== "inventory").map(e => e.name)])];
  const powers = allRecords.filter(e => e.section === "powers").map(e => e.name.replace(/^NEX \d+% [-–—] /, ""));
  const traits = attackTraits(edition, progressionNex, standard ? String(character.systemData?.classe ?? "") : meters.identity.trail,
    [...learned, ...powers], meters.effects,
    standard && original.classe === "Sobrevivente" ? { trail: original.trilha, stage: meters.survivorStage } : undefined);
  const vulnerable = meters.effects.some(e => e.name === "Vulnerável");
  const protection = meters.protection + guardBonus(meters.activePowers, meters.protection, "").defense;
  const defense = vigilia ? inventorySummary(edition, bag, 0, meters.load, equipment).armor
    : defenses(edition, value, protection + (status?.defense ?? (vulnerable ? -2 : 0))).defense;
  return {
    experience, progressionNex, commandNex, martial, martialState: martialState(character.systemData, edition),
    effortSpent: Math.max(0, Number.isSafeInteger(stored?.effortSpent) ? stored!.effortSpent! : 0),
    stored: rawMeters, basePE, peLimit, passives, allRecords, base, value, defense, equipment, available, equipped,
    records, classic, meters, pathChoices: state.pathChoices ?? {},
    gamma,
    portrait: state.portrait,
    protocol: original.dossierMeta?.protocolNumber,
    survivorStage: original.survivorStage,
    rank: standard ? original.patente : "",
    pdLimit: standard ? original.pdMax ?? 20 : state.pdLimit ?? (vigilia ? 1 : 20),
    values,
    learned, traits,
    ammo: state.ammo ?? {},
    bag,
  };
}

export function adjustDossier(character: CharacterData, edition: Edition, field: "pv" | "san" | "pe" | "pd", delta: number, rules:HorrorRules={}, roll=rollDie) {
  const data = character.systemData ?? {};
  if (ordemEdition(data.ordemEdition) !== edition || (character.system && character.system !== "ordem_paranormal")) return data;
  const { meters, peLimit, pdLimit, value:score } = readOrdemDossier(character, edition);
  if (field !== "pv" && meters.determination !== (field === "pd")) return data;
  const limit = { pv: meters.pvMax, san: meters.sanMax, pe: peLimit, pd: pdLimit }[field];
  const temp=edition==="arquivo" && field==="pd" ? meters.tempPD : 0;
  const value = Math.max(0, Math.min(limit+temp, meters[field] + delta));
  if (edition==="arquivo" && (field==="san" || field==="pv") && delta<0) {
    const result=resolveHorror(meters,field,-delta,rules,score,roll,pdLimit);
    if (result) return applySheetFields(data,{[field+"Current"]:value,...horrorFields(result)});
  }
  if (value === meters[field]) return data;
  const dossiers = data.ordemDossiers as Partial<Record<Edition, DossierRecord>> | undefined;
  const record = dossiers?.[edition];
  const next = { ...record?.meters };
  if (temp) next.tempPD=remainingTemp(meters,value);
  if (edition==="arquivo" && (field==="san" || field==="pd") && delta>0 && meters.effects.some(e=>e.fear)) {
    next.effects=recoverFear(meters.effects);
  }
  const result = { ...data };
  if (edition === "arquivo") result[field + "Current"] = value;
  else next[field] = value;
  if (edition !== "vigilia" && field !== "pe") next.danger = danger(meters, { [field]: value });
  if (edition !== "arquivo" || next.danger) {
    result.ordemDossiers = { ...dossiers, [edition]: { ...record, meters: next } };
  }
  return result;
}

export type WeaponSpend = {
  fear?: Fear & { ended: boolean; prepared?: boolean };
  edition: Edition; weapon: Weapon; rounds?: number; cost: number; unit: string; cursed: boolean; reload?: boolean;
};

// Executado sobre a versão lida na transação, inclusive em tentativas após concorrência.
export function spendWeapon(character: CharacterData, action: WeaponSpend) {
  const { edition, weapon, rounds, cost, reload } = action;
  const { equipped, available, ammo, meters, traits } = readOrdemDossier(character, edition);
  const key = weapon.key ?? weapon.name;
  const current = equipped.find(w => (w.key ?? w.name) === key);
  if (ordemEdition(character.systemData?.ordemEdition) !== edition || !current ||
      current.capacity !== weapon.capacity || current.name !== weapon.name ||
      remainingAmmo(current, ammo) !== rounds || (!reload && action.cursed !== meters.cursed)) {
    throw Error("O arsenal mudou. Confira a arma e a munição.");
  }
  const fear = action.fear;
  const prepared = meters.activePowers.find(p => p.preparedFear)?.preparedFear;
  if (!reload && ((fear?.sides ?? 0) !== traits.fear || (fear && (fear.prepared ? fear.mode : undefined) !== prepared))) {
    throw Error("O Pavor mudou. Confira a condição na ficha.");
  }
  const field = meters.determination ? "pd" : "pe";
  if (!Number.isSafeInteger(cost) || cost < 0 || (reload && cost) ||
      (cost && (action.unit !== field.toUpperCase() || meters[field] < cost))) {
    throw Error("Esforço indisponível. Confira o saldo da ficha.");
  }
  if (reload ? rounds === undefined || !current.capacity || rounds >= current.capacity : rounds !== undefined && rounds < 1) {
    throw Error("Confira a recarga da arma.");
  }
  const data = cost ? adjustDossier(character, edition, field, -cost) : character.systemData ?? {};
  if (rounds === undefined && !meters.cursed && !fear?.ended && !fear?.prepared) return data;
  const dossiers = data.ordemDossiers as Partial<Record<Edition, DossierRecord>> | undefined;
  const record = dossiers?.[edition];
  return { ...data, ordemDossiers: { ...dossiers, [edition]: {
    ...record,
    ...(rounds !== undefined && { ammo: { ...ammo, ...ammoChanges(available, current, ammo, reload ? current.capacity! : rounds - 1) } }),
    ...(!reload && (meters.cursed || fear?.ended || fear?.prepared) && { meters: {
      ...record?.meters, cursed: false,
      ...(fear?.ended && { effects: meters.effects.filter(e => !isFear(e)) }),
      ...(fear?.prepared && { activePowers: meters.activePowers.filter(p => !p.preparedFear && !p.passive) }),
    } }),
  } } };
}

// A ficha clássica e o Arquivo mudam de cena em uma única gravação parcial.
// O teto de Vigor é derivado dos ferimentos e nunca é salvo como máximo básico.
export function archiveSceneFields(m:OrdemMetersData, patch:Partial<OrdemMetersData>={}) {
  const prefix="ordemDossiers.arquivo.meters.";
  const mind=m.determination?"pd":"san";
  const recovered=(patch[mind]??m[mind])>m[mind];
  const effects=nextScene(patch.effects??m.effects);
  const fields:Record<string,unknown>={};
  const scene={
    activePowers:[],turnUses:[],used:[],cursed:false,reaction:"",blocked:false,injuries:0,traumas:0,
    effects:recovered?recoverFear(effects):effects,turnLog:[],fearCount:0,horrorLog:[],effortSpent:0,
    danger:{...initialDanger(false),dying:m.danger.dying,mad:m.danger.mad && !recovered},
    tempPD:patch.tempPD??0,...(patch.lastRest && {lastRest:patch.lastRest}),
  };
  for(const [key,value] of Object.entries(scene)) fields[prefix+key]=value;
  for(const [key,value] of Object.entries({
    strike:null,pending:null,prone:null,maneuver:null,extraRound:null,forceUsed:null,counterUsed:false,
  })) fields[martialPath("arquivo")+"."+key]=value;
  for (const key of ["pv","pe","san","pd"] as const) {
    const balance=patch[key]??(key==="pd" && m.tempPD?m.pd-m.tempPD:m[key]);
    if(balance!==m[key]) fields[key+"Current"]=balance;
  }
  if (patch.lastRest && recovered) fields.maddeningRounds=0;
  return fields;
}
