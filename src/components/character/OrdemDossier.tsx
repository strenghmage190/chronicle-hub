"use client";

import { spendSheetEffort } from "@/lib/firebase/ordemEffort";
import { OrdemInterludeModal } from "./OrdemInterludeModal";
import { remainingTemp, effortLimit, peritoSkills } from "@/lib/systems/ordemEffort";
import { changeOrders } from "@/lib/firebase/ordemCommands";
import { readArsenalShot } from "@/lib/systems/ordemArsenalShot";
import { safeUuid } from "@/lib/utils";
import type { BreachAttack } from "@/lib/systems/ordemCommands";
import type { RecentDamage } from "./OrdemCommands";
import { inspirationState } from "@/lib/systems/ordemInspiration";
import { OrdemInspiration } from "./OrdemInspiration";
import { horrorRules, resolveHorror, recoverFear } from "@/lib/systems/ordemHorror";
import { survivorTalents, survivorChoicesPath, scarCost, type ScarTrigger } from "@/lib/systems/ordemSurvivor";
import { normalizeSkill } from "@/components/devkit/ordemRoll";
import { orderedSecondary, trainingChoices, trainingSelections } from "./ordemTraining";
import { martialPath, type MartialFollowUp } from "@/lib/systems/ordemMartial";
import { OrdemMartial } from "./OrdemMartial";
import { OrdemAdvancement } from "./OrdemAdvancement";
import { advanceFields, progressPreview, improveFields, trailFields } from "./ordemProgression";

import { promote, levelReward } from "./gammaLevel";
import { GammaDecision, type Decision } from "./GammaDecision";
import { GammaCombat } from "./GammaCombat";

import {GammaProfile} from "./GammaProfile";
import {GammaSecret, DiscoveredSins} from "./GammaSecret";
import {GammaInline} from "./GammaInline";
import {MentorSettlement} from "./GammaHelp";
import {GammaAdjustments,GammaPanel,GammaContext,GammaVitals} from "./GammaPanel";
import {advance,tier,loss,step,progression,vocationEffect,vocationSummary,type Gamma,type Result} from "./gamma";
import {saveGamma} from "@/lib/firebase/gamma";
import { prepareArt } from "@/components/devkit/ordemCatalogEffects";
import { bonus, checkBonus } from "@/components/devkit/ordemBonuses";
import { useContext, useEffect, useId, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { BookOpen, FolderOpen, KeyRound, Archive, Check, ChevronDown, Flame, Hourglass, Ellipsis, FileText, Focus, GitBranch, Printer, Settings2, Moon, Sun } from "lucide-react";
import type { CharacterData } from "@/lib/v5/types";
import Link from "next/link";
import { subscribeCampaignCharacters } from "@/lib/firebase/characters";
import { arsenalCommit } from "@/lib/firebase/ordemArsenal";
import { logDiceRoll } from "@/lib/firebase/dice";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { sanitizeImageUrl } from "@/lib/bridge/ecdise";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { getOrdemElementCutoutSrc, ORDEM_ELEMENT_SYMBOLS, ORDEM_PAPERS, ORDEM_SCENES } from "@/lib/systems/ordemAssets";
import { calcOrdemRitualDt, normalizeOrdemData, ORDEM_ATTRIBUTES } from "@/lib/systems/ordem";
import { useOfficialCompendiumItems } from "@/lib/compendium/officialCatalogAsync";
import { changedSheetFields } from "@/lib/systems/sheetPatch";
import { OrdemMeters, meterWear, vitalRows } from "@/components/devkit/OrdemMeters";
import { OrdemSkills, vigiliaAttributes } from "@/components/devkit/OrdemSkills";
import { OrdemCombat } from "@/components/devkit/OrdemCombat";
import { OrdemCombatSeal } from "@/components/devkit/OrdemCombatSeal";
import { OrdemInventory } from "@/components/devkit/OrdemInventoryPanel";
import { OrdemGrimoire } from "@/components/devkit/OrdemGrimoire";
import { Notebook } from "@/components/devkit/OrdemNotebook";
import { nextScene } from "@/components/devkit/ordemEffects";
import { danger, initialDanger } from "@/components/devkit/ordemGuard";
import { OrdemAcervo } from "./OrdemAcervoPanel";
import { fromCatalog, reachedTrailPowers, gearKey, toArt, type RecordEntry } from "./ordemAcervo";
import { grimoire } from "../devkit/ordemCasting";
import { inventorySummary, spendArmor, type Bag } from "@/components/devkit/ordemInventory";
import type { Edition } from "@/components/devkit/ordemRoll";
import { TableIcon } from "./ordemNavIcons";
import { SheetVisibility } from "./shared/SheetVisibility";
import { SheetCockpitLayout } from "./shared/SheetCockpitLayout";
import { SheetScope, useSheetTab } from "./shared/SheetTabs";
import { SecretNotesPanel } from "./SecretNotesPanel";
import { archiveSceneFields, ordemEdition, ordemEditions, readOrdemDossier, type OrdemMetersData } from "./ordemDossierData";
import { OrdemMobile, tracks, mobileOptions, centerPages as tabs, type CenterPage as Tab, type MobilePage, type Resource } from "./OrdemMobile";
import { type CombatRecord } from "@/components/devkit/ordemCombat";
import "@/components/devkit/ordem-lab.css";
import "./ordem-live-dossier.css";
import "./ordem-mobile.css";
import "./ordem-gamma-sheet.css";
import { createPortal } from "react-dom";
import { OrdemCover, OrdemDesk } from "../devkit/OrdemDesk";
import { sheetElement, sheetElements, studyElement } from "../devkit/OrdemAffinity";
import "./ordem-arquivo-sheet.css";
import "./ordem-legado-sheet.css";
import "../devkit/ordem-agente.css";
import "../devkit/ordem-arsenal.css";
import "../devkit/ordem-grimorio-elemental.css";
import "../devkit/ordem-pericias.css";
import "../devkit/ordem-criticos.css";
import "../devkit/ordem-modais-agente.css";
import "../devkit/ordem-inventario-elemental.css";
import "./ordem-live-elemental.css";

type Write = (rest: Partial<CharacterData>, immediate?: boolean, fields?: Record<string, unknown>) => void;
type SkillRoll = Parameters<NonNullable<Parameters<typeof OrdemSkills>[0]["onRoll"]>>[0];

const editionIcons = { arquivo: Archive, vigilia: Flame, legado: Hourglass };
const editionShort = { arquivo: "Ordem", vigilia: "Vigília", legado: "Legado" };

function Party({ campaignId, current }: { campaignId: string; current: string }) {
  const [team, setTeam] = useState<CharacterData[]>();
  const [failed, setFailed] = useState(false);
  useEffect(() => subscribeCampaignCharacters(campaignId, setTeam, () => setFailed(true)), [campaignId]);
  if (failed) return <p role="alert">Não foi possível abrir a equipe.</p>;
  if (!team?.length) return <p>{team ? "Nenhuma ficha disponível." : "Carregando equipe…"}</p>;
  return <nav className="ordem-team" aria-label="Equipe da campanha">
    {team.map(agent => {
      const id = ordemEdition(agent.systemData?.ordemEdition);
      const { meters, peLimit, pdLimit, portrait } = readOrdemDossier(agent, id);
      const photo = sanitizeImageUrl(portrait) ?? sanitizeImageUrl(agent.avatarUrl);
      return <Link key={agent.id} href={`/c/${campaignId}/characters/${agent.id}`} prefetch={false}
        aria-current={current === agent.id ? "page" : undefined}>
        <span className="ordem-party-photo" aria-hidden>
          {photo ? <img src={photo} alt="" loading="lazy" /> : agent.name.slice(0, 1)}
        </span>
        <strong>{agent.name}</strong>
        <small>PV {meters.pv}/{meters.pvMax} · {meters.determination
          ? `PD ${meters.pd}/${pdLimit}` : `SAN ${meters.san}/${meters.sanMax} · PE ${meters.pe}/${peLimit}`}</small>
      </Link>;
    })}
  </nav>;
}

function EditionPicker({ edition, onChange }: { edition: Edition; onChange?: (id: Edition) => void }) {
  const panelId = useId();
  const Icon = editionIcons[edition];
  const label = <>
    <Icon size={18} aria-hidden />
    <span>{ordemEditions[edition]}</span>
    <span aria-hidden>{editionShort[edition]}</span>
  </>;
  if (!onChange) return <span className="ordem-live-edition" title={ordemEditions[edition]}>{label}</span>;
  return <>
    <button type="button" className="ordem-live-edition" popoverTarget={panelId}
      title="Escolher versão de Ordem" aria-label={`Escolher versão de Ordem · ${ordemEditions[edition]}`}>
      {label}<ChevronDown size={15} aria-hidden />
    </button>
    <div id={panelId} className="ordem-live-options ordem-editions" popover="auto"
      role="group" aria-label="Versão desta ficha">
      <strong>Versão desta ficha</strong>
      {(Object.keys(ordemEditions) as Edition[]).map(id => {
        const Mark = editionIcons[id];
        return <button type="button" key={id} aria-pressed={id === edition}
          onClick={event => {
            event.currentTarget.parentElement?.hidePopover();
            if (id !== edition) onChange(id);
          }}>
          <Mark size={18} aria-hidden />{ordemEditions[id]}
          {id === edition && <Check size={17} aria-hidden />}
        </button>;
      })}
    </div>
  </>;
}

export function OrdemDossier({ character, edition, canEdit, write, openClassic, saveStatusText, retry, arsenal }: {
  character: CharacterData;
  edition: Edition;
  canEdit: boolean;
  write: Write;
  openClassic: () => void;
  saveStatusText: string;
  retry?: () => void;
  arsenal?: ReactNode;
}) {
  const { campaign, member, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const { pushToast } = useToast();
  const turnPending = useRef(false);
  async function nextTurn() {
    if (turnPending.current || !user || edition === "vigilia") return;
    turnPending.current = true;
    try {
      await changeOrders(campaign.id, character.id, user.uid, edition, { kind: "turn" });
      pushToast({ variant: "success", title: "Turno iniciado." });
    } catch (error) {
      pushToast({ variant: "error", title: error instanceof Error && !("code" in error) ? error.message : "Não foi possível iniciar o turno." });
    } finally {
      turnPending.current = false;
    }
  }
  const allowed = tabs.filter(({ id }) => edition === "vigilia" || (id !== "adjustments" && (id !== "secret" || isStoryteller)));
  const [desktopTab, setTab] = useSheetTab<Tab>(`ordem-dossie-${edition}`, "combat", allowed.map(({ id }) => id));
  const scope = useContext(SheetScope);
  const root = useRef<HTMLDivElement>(null);
  const offsets = useRef<Partial<Record<MobilePage, number>>>({});
  const prefKey = `ordem:mobile:${scope}:${edition}`;
  const [options, setOptions] = useState(() => {
    try { return mobileOptions(localStorage.getItem(prefKey), isStoryteller, edition === "vigilia"); }
    catch { return mobileOptions(null, isStoryteller); }
  });
  function configure(next: typeof options) {
    setOptions(next);
    try { localStorage.setItem(prefKey, JSON.stringify(next)); } catch { /* Preferências da sessão */ }
  }
  const [preferred] = useState(() => options.start);
  const [page, selectPage] = useSheetTab<MobilePage>("ordem-mobile-" + edition, preferred || "agent",
    ["agent", "attributes", "skills", "resources", ...allowed.map(t => t.id)], !!preferred);
  const [showParty, setShowParty] = useState(false);
  const partyId = useId();
  const party = <Party key={campaign.id} campaignId={campaign.id} current={character.id} />;
  const [healing, setHealing] = useState(false);
  const [tools, setTools] = useState(false);
  const [quickRoll, setQuickRoll] = useState("");
  const [martialFollowUp, setMartialFollowUp] = useState<MartialFollowUp>();
  const [quickAttack, setQuickAttack] = useState("");
  const [breachAttack, setBreachAttack] = useState<BreachAttack>();
  const [recentDamage, setRecentDamage] = useState<RecentDamage>();
  const [combatBar, setCombatBar] = useState<HTMLDivElement | null>(null);
  const [quickSkill, setQuickSkill] = useState("");
  const [quickNotes, setQuickNotes] = useState(false);
  const pane = page === "skills" ? "skills" : page === "agent" || page === "resources" || page === "attributes" ? "vitals" : "center";
  function navigate(id: MobilePage) {
    const scroll = root.current?.querySelector(".sheet-cockpit-columns");
    if (scroll) offsets.current[page] = scroll.scrollTop;
    const target = allowed.find(t => t.id === id);
    if (target) setTab(target.id);
    selectPage(id);
    setTools(false);
    requestAnimationFrame(() => { if (scroll) scroll.scrollTop = page === id ? 0 : offsets.current[id] ?? 0; });
  }
  const [wide,setWide]=useState(false);
  useEffect(()=>{
    const mq=window.matchMedia("(min-width: 64rem)");
    const resize=()=>setWide(mq.matches);
    resize();
    mq.addEventListener("change",resize);
    return ()=>mq.removeEventListener("change",resize);
  },[]);
  const tab = allowed.find(t => t.id === page)?.id ?? (edition==="arquivo" ? "combat" : desktopTab);
  const favoritesKey = edition === "arquivo" ? `ordem:pericias-favoritas:${scope}` : `ordem:pericias-favoritas:${scope}:${edition}`;
  const [attributeFilter, changeFilter] = useState("");
  const rollScope = JSON.stringify([campaign.id, character.id, member.uid, edition, canEdit]);
  const [lastSkillRoll, setLastSkillRoll] = useState<{ scope: string; roll: SkillRoll }>();
  const [recent, setRecent] = useState<string[]>([]);
  const [attacks, setAttacks] = useState<CombatRecord[]>([]);
  const [changes, setChanges] = useState<{ key: Resource; before: number; after: number; previous: OrdemMetersData["danger"]; expected: OrdemMetersData["danger"] }[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(favoritesKey) ?? "[]");
      setFavorites(Array.isArray(saved) ? saved.filter((entry): entry is string => typeof entry === "string") : []);
    } catch {
      setFavorites([]);
    }
  }, [favoritesKey]);
  function toggleFavorite(skill: string) {
    const next = favorites.includes(skill) ? favorites.filter(entry => entry !== skill) : [...favorites, skill];
    setFavorites(next);
    try { localStorage.setItem(favoritesKey, JSON.stringify(next)); } catch { /* armazenamento opcional */ }
  }
  const [impulseScope, reserve] = useState("");
  const optionsId = useId();
  const { focus } = options;
  const paper = edition === "arquivo" ? "slate" : options.paper;
  const [monitor,setMonitor] = useState(false);
  const [credentialHost,setCredentialHost] = useState<HTMLDivElement|null>(null);
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const { gamma:g, values, stored, meters, experience, progressionNex, martial, martialState, effortSpent, passives, portrait, rank, basePE, peLimit, pdLimit, base, value, bag, ammo, traits, learned, allRecords, records, pathChoices, equipment, available, equipped } = readOrdemDossier(character, edition);
  const [trainingSlot, setTrainingSlot] = useState<number>();
  const [trainingChoice, setTrainingChoice] = useState("");
  const [trainingConfirmed, confirmTraining] = useState(false);
  const [decision, setDecision] = useState<Decision>();
  useEffect(() => { setDecision(undefined); }, [rollScope, g.rev]);
  const impulseKey = rollScope + ":" + g.scene;
  useEffect(() => { if (!g.impulse || impulseScope !== impulseKey) reserve(""); }, [g.impulse, impulseScope, impulseKey]);
  const alternate = sanitizeImageUrl(portrait);
  const photo = alternate ?? character.avatarUrl ?? undefined;
  const prefix = `ordemDossiers.${edition}.`;
  const vigilia = edition === "vigilia";
  const standard = edition === "arquivo";
  const agent = standard && tab === "grimoire" ? normalizeOrdemData(character.systemData) : undefined;
  const vocation = vocationEffect(g,meters.level);
  const load = inventorySummary(edition, bag, value(vigilia ? "fis" : "for"), meters.load, equipment);
  if (!vigilia && load.limit !== null) load.limit += bonus(meters.activePowers, ["capacity"]);
  const gammaCombat = vigilia && tab === "combat";
  const groupAttributes = vigilia && wide;
  const sheetPowers = allRecords.filter(e=>e.section==="powers");
  const powers = tab === "powers" || gammaCombat;
  const section = tab === "inventory" ? "inventory" : powers ? "powers" : "grimoire";
  const talents = survivorTalents(character.systemData ?? {}, edition);
  const officialItems = useOfficialCompendiumItems("ordem_paranormal",
    (!vigilia && tab === "powers" && !!meters.identity.trail) ||
    (tab === "grimoire" && (talents.canInitiate || allRecords.some(entry => entry.section === "grimoire" && /^(oficial|ritual):/.test(entry.id)))));
  const ownedPowerNames = new Set(sheetPowers.map(entry => normalizeSkill(entry.name)));
  const newTrailPowers = !vigilia && tab === "powers"
    ? reachedTrailPowers(edition, meters.identity.trail, progressionNex, officialItems ?? [])
      .filter(entry => !ownedPowerNames.has(normalizeSkill(entry.name)))
    : [];
  const training = !vigilia && powers ? trainingSelections(character.systemData ?? {}, edition) : {};
  const secondaryMarks = edition === "legado" ? orderedSecondary(training) : [];
  const displayedTraining = { ...training, ...Object.fromEntries(secondaryMarks.map(({ at, power, trail }) => [at, {power, trail}])) };
  const slots = (standard ? [15, 30, 45, 50, 60, 75, 90] : [15, 35, 55, 65, 85])
    .filter(mark => mark <= progressionNex && !training[mark]);
  const trainingAt = trainingSlot && slots.includes(trainingSlot) ? trainingSlot : slots[0];
  const trainingOptions = !vigilia && powers ? trainingChoices({
    edition, level: progressionNex, role: meters.identity.role, trail: meters.identity.trail, values,
    items: officialItems ?? [], records: allRecords, selections: displayedTraining, slot: trainingAt,
  }) : [];
  const pendingTraining = trainingOptions.find(option => option.power.id === trainingChoice);
  const optionsForIniciado = talents.canInitiate && section === "grimoire" && !talents.initiated
    ? [...new Map((officialItems ?? []).filter(item => item.livro_fonte === "Livro de Regras" &&
        item.categoria === "Ritual" && /^1[º°]/.test(item.nivelOuCirculo))
      .map(item => [normalizeSkill(item.nome), item])).values()].sort((a,b) => a.nome.localeCompare(b.nome, "pt-BR"))
    : [];
  const native = grimoire[edition].filter(a => !(vigilia && (a.kind==="Pavor" || a.kind==="Relação")) && learned.includes(a.name) && (a.kind !== "Ritual") === powers);
  const arts = section === "inventory" ? [] : [...native, ...allRecords.filter(e => e.section === section && !native.some(a => a.name === e.name))
    .map(e => toArt(e, meters.determination, officialItems))].map(art => !vigilia ? prepareArt(art, { ...meters, progressionNex }) : art);
  if (talents.esoteric >= 2 && section === "powers") arts.push({
    name: "Esotérico", kind: "Habilidade", detail: "Esotérico · Estágio 2", book: "Sobrevivendo ao Horror",
    forms: [{ label: "Sentir energias", cost: 1, text: "Sinta energias paranormais em alcance curto. O Mestre informa o que você percebe." }],
  });
  function addEntry(entry: RecordEntry) {
    const builtin = entry.id.startsWith("native:");
    const fields: Record<string, unknown> = {};
    if (!builtin && !records.some(e => e.id === entry.id)) fields[prefix + "records"] = [...records, entry];
    if (entry.section === "inventory") {
      const key = builtin ? entry.name : gearKey(entry.id);
      fields[prefix + "bag." + key] = { quantity: 1, equipped: false };
    } else if (builtin) {
      fields[prefix + "learned"] = [...new Set([...learned, entry.name])];
    }
    saveFields(fields);
  }
  const liveElement = standard ? sheetElement(meters, options.visualElement) : undefined;
  const manifestation = liveElement || meters.manifestation || meters.affinity || "";
  const element = Object.hasOwn(ORDEM_ELEMENT_SYMBOLS, manifestation) ? manifestation : "";
  const wear = meterWear(meters, peLimit, pdLimit);
  const symbol = element ? getOrdemElementCutoutSrc(element, paper === "manila" ? "dark" : "light") : "";
  const skin: HTMLAttributes<HTMLDivElement> & Record<`data-${string}`, string> = {
    className: liveElement ? "ordem-lab op1-state" : "ordem-lab ordem-live-skin",
    "data-edition-study": edition, "data-role":vigilia?meters.identity.role:"",
    "data-pavor": vigilia && g.fear ? String(g.fear) : "",
    "data-paper": paper,
    "data-fx": focus ? "off" : "on",
    "data-element": element,
    style: {
      "--bond": meters.nex >= 50 && meters.affinity === element ? .17 : 0,
      "--wear": wear.stage / 4, "--physical": wear.physical, "--mental": wear.mental, "--fatigue": wear.fatigue,
      "--seal": symbol ? `url("${symbol}")` : "none",
      "--paper": `url("${ORDEM_SCENES.manilaPaper}")`,
      "--slip": `url("${ORDEM_PAPERS[3]}")`, "--strip": `url("${ORDEM_PAPERS[1]}")`,
      "--worn": wear.stage ? `url("${ORDEM_PAPERS[wear.physical >= .5 ? 5 : 6]}")` : "none",
      "--manifestation": element ? `url("/images/ordem/papers/lab-${element.toLowerCase()}.webp")` : "none",
    } as CSSProperties,
  };

  function progressionFields(level:number, attrs:Record<string,number>) {
    if (!vigilia) return {};
    return Object.fromEntries(Object.entries(progression(g,{...meters,level},attrs)).map(([key,v])=>[prefix+key,v]));
  }

  function saveFields(fields: Record<string, unknown>) {
    if (canEdit && Object.keys(fields).length) write({}, true, fields);
  }

  const horror=standard ? horrorRules(campaign) : {};
  function damageRoll(key:"pv"|"san"|"pd",hit:number) {
    const result=resolveHorror(meters,key,hit,horror,value,undefined,pdLimit);
    if (result) {
      setChanges([]);
      pushToast({title:result.horrorLog[0],variant:"success"});
    }
    return result;
  }

  function update(patch: Partial<OrdemMetersData>, extra: Record<string, unknown> = {}, undo = false,
    effort?: { cost: number; minimum: number; expected: Record<string, unknown> }) {
    if (!canEdit) return;
    if (!vigilia && (patch.survivorStage !== undefined || patch.nex !== undefined)) {
      saveFields(advanceFields(character.systemData ?? {}, edition, patch.survivorStage ?? patch.nex!));
      return;
    }
    if (vigilia && patch.level !== undefined && Object.keys(patch).every(k => k === "level" || k === "rank")) {
      const change = promote(g, meters, values, patch.level);
      if (change) void save(change.patch, change.fields);
      return;
    }
    const { identity, ...next } = patch;
    if (standard) {
      const mind=meters.determination ? "pd" : "san";
      if ((next[mind]??meters[mind])>meters[mind] && meters.effects.some(e=>e.fear)) {
        next.effects=recoverFear(next.effects??meters.effects);
      }
      if (next.effects) {
        const count=(list:typeof meters.effects)=>list.filter(e=>e.wound==="vig").length;
        const added=count(next.effects)-count(meters.effects);
        if (added>0) next.pv=Math.min(next.pv??meters.pv,Math.max(0,meters.pvMax-added*(experience??Math.floor(meters.nex/5))));
      }
    }
    if (next.activePowers) next.activePowers = next.activePowers.filter(e => !e.passive);
    if (next.pv !== undefined && meters.pv * 2 <= meters.pvMax && next.pv * 2 > meters.pvMax &&
        passives.some(e => e.bonuses?.regen)) next.used = [...(next.used ?? meters.used), "Sangue Vivo"];
    if (next.pv !== undefined && next.pv * 2 > meters.pvMax && stored.activePowers.some(e => e.name === "Sangue Fervente"))
      next.activePowers = (next.activePowers ?? stored.activePowers).filter(e => e.name !== "Sangue Fervente");
    if (next.pv !== undefined) next.pv = Math.max(0, Math.min(next.pvMax ?? meters.pvMax, next.pv));
    if (next.san !== undefined) next.san = Math.max(0, Math.min(next.sanMax ?? meters.sanMax, next.san));
    if (next.pe !== undefined) next.pe = Math.max(0, Math.min(peLimit, next.pe));
    if (standard && next.determination===false && meters.tempPD) {
      next.pd=meters.pd-meters.tempPD;
      next.tempPD=0;
    }
    if (next.pd !== undefined) {
      if (standard && meters.tempPD) next.tempPD ??= remainingTemp(meters,next.pd);
      next.pd = Math.max(0, Math.min(pdLimit+(next.tempPD??0), next.pd));
    }
    if (!undo && !vigilia && (next.danger || next.pv !== undefined || next.san !== undefined || next.pd !== undefined)) {
      next.danger = next.horrorLog?.length && next.danger ? next.danger : danger(meters, next);
    }
    const fields = { ...extra, ...(next.level !== undefined && progressionFields(next.level, values)) };
    const originalFields: Partial<Record<keyof OrdemMetersData, string>> = {
      pv: "pvCurrent", pvMax: "pvMax", san: "sanCurrent", sanMax: "sanMax",
      pe: "peCurrent", pd: "pdCurrent", nex: "nex", affinity: "affinity", determination: "optionalRules.determinationPoints",
    };
    for (const [key, value] of Object.entries(changedSheetFields(stored, next))) {
      const original = originalFields[key as keyof OrdemMetersData];
      fields[standard && original ? original : prefix + "meters." + key] = value;
    }
    // A ficha antiga infere Enlouquecendo de SAN zero se o booleano não estiver salvo.
    if (standard && next.horrorLog?.length && next.danger) fields[prefix+"meters.danger.mad"]=next.danger.mad;
    if (standard && next.protection !== undefined) {
      delete fields[prefix + "meters.protection"];
      fields.defense = Math.max(0, 10 + base("agi") + next.protection);
    }
    if (identity) {
      const { origin, role, trail } = identity;
      if (standard) {
        fields.origem = origin;
        if (role) fields.classe = role;
        Object.assign(fields,trailFields(character.systemData ?? {},trail));
      } else fields[prefix + "meters.profile"] = { origin, role, trail };
    }
    if (standard && next.journal) {
      for (const [kind, field] of [["História", "backstory"], ["Aparência", "appearance"], ["Personalidade", "personality"]] as const) {
        fields[`dossierMeta.${field}`] = next.journal.pages.find(page => page.kind === kind)?.text ?? "";
      }
    }
    const rest: Partial<CharacterData> = identity ? { name: identity.name } : {};
    if (standard && next.journal) rest.personalNotes = next.journal.pages.find(page => page.kind === "Anotações")?.text ?? "";
    if (effort && edition !== "vigilia") {
      const documentFields = Object.fromEntries(Object.entries(fields).map(([key, value]) => ["systemData." + key, value]));
      const source = character.systemData ?? {};
      const expected = Object.fromEntries([...Object.keys(fields), ...Object.keys(effort.expected)].map(key => [
        "systemData." + key,
        key.split(".").reduce<unknown>((value, part) => (value as Record<string, unknown> | undefined)?.[part], source),
      ]));
      return spendSheetEffort(campaign.id, character.id, edition, effort.cost, effort.minimum, documentFields, expected);
    }
    if (Object.keys(fields).length || Object.keys(rest).length) write(rest, true, fields);
  }

  function bagFields(next: Bag) {
    const edits = changedSheetFields(bag, next);
    return Object.fromEntries(Object.entries(edits).map(([key, value]) => [prefix + "bag." + key, value]));
  }

  const [busy,setBusy]=useState(false);
  async function save(patch:Partial<Gamma>, fields:Record<string,unknown>={}, result?:Result,peer?:{id:string;rev:number}){
    if(!canEdit||!user||busy||!vigilia)return false;
    setBusy(true);
    try{
      if (patch.nature !== undefined || patch.vocation !== undefined)
        fields = {...fields, ...progression({...g,...patch},meters,values)};
      await saveGamma(campaign.id,character.id,user.uid,member.displayName,{...g,...patch,rev:g.rev+1},fields,meters.pv,meters.pd,result,peer);
      if(result)setRecent(prev=>[result.name,...prev.filter(n=>n!==result.name)].slice(0,5));
      return true;
    }catch{
      pushToast({title:"Não foi possível salvar. Confira a conexão e o saldo da ficha.",variant:"error"});
      return false;
    }finally{setBusy(false)}
  }
  const spend=()=>Object.fromEntries(Object.entries(bagFields(spendArmor(bag))).map(([k,v])=>[k.slice(prefix.length),v]));
  function finishScene(patch: Partial<OrdemMetersData> = {},mission=false) {
    if(standard) return saveFields(archiveSceneFields(meters,patch));
    if(vigilia){
      if(g.pending)return pushToast({title:"Resolva o teste antes de encerrar a cena.",variant:"error"});
      if (busy || !canEdit) return;
      const up = mission && promote(g,meters,values);
      setDecision({
        promotion: up ? "Nível " + (meters.level + 1) + " · " + levelReward(meters.level + 1) : undefined,
        title: mission ? "Encerrar missão?" : `Encerrar cena ${g.scene}?`,
        action: "Confirmar encerramento",
        survival: meters.pv === 0 && patch.pv === undefined,
        message: <>
          <p>{mission ? "A missão termina. Os usos de missão são renovados e os pontos temporários são removidos." : `A cena ${g.scene + 1} começa na rodada 1.`} Só esta ficha será alterada.</p>
          <ul>
            {g.impulse > 0 && <li>Ímpeto · {g.impulse} → 0</li>}
            {g.analysis > 0 && <li>Análise · {g.analysis} → 0</li>}
            {g.raised && <li>Fim do aumento de atributo</li>}
            {meters.effects.filter(effect => effect.scene).map((effect, i) => <li key={i}>Remover · {effect.name}</li>)}
            {meters.activePowers.length > 0 && <li>Poderes ativos · {meters.activePowers.length} → 0</li>}
            <li>Reiniciar ações e testes de lesão e trauma</li>
          </ul>
          <p>O Pavor e as condições sem prazo de cena permanecem.</p>
        </>,
        accept: (_, survived, completed) => {
          const reward = completed && up ? up : null;
          void save({...advance(g,mission?"missão":"cena"),...reward?.patch},{...reward?.fields,...Object.fromEntries(Object.entries({
            activePowers:[],turnUses:[],cursed:false,effects:nextScene(meters.effects).filter(e=>!survived || !e.name.startsWith("Moribundo")),...(survived ? {pv:1} : {}),reaction:"",blocked:false,
            injuries:0,traumas:0,used:mission?[]:meters.used,...patch
          }).map(([k,v])=>["meters."+k,v]))});
        },
      });
      return;
    }
    update({
      activePowers: [], turnUses: [], cursed: false, effects: nextScene(meters.effects), reaction: "", blocked: false,
      danger: { ...initialDanger(false), dying: meters.danger.dying, mad: meters.danger.mad },
      injuries: 0, traumas: 0, used: [], ...patch,
    }, Object.fromEntries(Object.entries({
      strike: null, pending: null, prone: null, maneuver: null, extraRound: null, forceUsed: null, counterUsed: false,
    }).map(([key, value]) => [martialPath(edition) + "." + key, value])));
  }

  function onRoll(roll: SkillRoll) {
    if (!canEdit || !user) return;
    const difficulty = roll.difficulty;
    const outcome = roll.outcome.startsWith("Falha") ? "failure" :
      roll.outcome.endsWith("crítico") ? "critical" : "success";
    setLastSkillRoll({ scope: rollScope, roll });
    if (roll.skill) setRecent(previous => [roll.label, ...previous.filter(name => name !== roll.label)].slice(0, 5));
    void logDiceRoll(campaign.id, {
      rollerUid: user.uid,
      rollerName: member.displayName,
      system: "ordem_paranormal",
      rollType: "ordem_check",
      label: roll.label,
      summary: `${roll.formula} = ${roll.total}${difficulty === undefined ? "" : " · DT " + difficulty} · ${roll.outcome}`,
      details: { characterId: character.id, edition, ...(standard && { element: studyElement(meters), verdict: roll.outcome }), dice: roll.dice, diceSides: roll.diceSides, total: roll.total, difficulty, formula: roll.formula },
      outcome,
    }).catch(() => pushToast({ title: "A rolagem não chegou ao histórico", variant: "error" }));
  }

  function adjustResource(key: Resource, after: number) {
    if (!canEdit || meters[key] === after) return;
    if (standard && (key==="pv" || key==="san") && after<meters[key]) {
      const result=damageRoll(key,meters[key]-after);
      if (result) return update({[key]:after,...result});
    }
    const expected = vigilia || key === "pe" ? meters.danger : danger(meters, { [key]: after });
    setChanges(previous => [{ key, before: meters[key], after, previous: meters.danger, expected }, ...previous].slice(0, 8));
    update({ [key]: after });
  }
  const latest = changes[0];
  const limits = { pv: meters.pvMax, san: meters.sanMax, pe: peLimit, pd: pdLimit };
  const canUndo = latest && Object.entries(latest.expected).every(([key, value]) =>
    meters.danger[key as keyof typeof meters.danger] === value) && meters[latest.key] === latest.after && latest.before <= limits[latest.key] &&
    (latest.key === "pv" || (meters.determination ? latest.key === "pd" : latest.key !== "pd"));

  const surface = { host, skin, edition, studyElement: liveElement };
  const effortTrack = meters.determination ? "pd" : "pe";
  const costOfScar = (trigger: ScarTrigger) => scarCost(trigger, {
    pvMax: stored.pvMax, pv: meters.pv, effortMax: effortTrack === "pe" ? basePE : pdLimit,
    effort: meters[effortTrack], used: talents.used, danger: talents.danger,
  });
  const skillProps = {
    specialist: standard && meters.identity.role === "Especialista" && canEdit ? {
      nex: progressionNex, skills: peritoSkills(character.systemData ?? {}, values), training: base,
      unit: effortTrack.toUpperCase(),
      spend: (cost: number, minimum: number) => spendSheetEffort(campaign.id, character.id, "arquivo", cost, minimum),
    } : undefined,
    entendido: talents.understood,
    scarDanger: talents.scarred ? talents.danger : undefined,
    empenho: standard && meters.identity.role === "Sobrevivente" && canEdit ? {
      balance: meters[effortTrack], unit: effortTrack.toUpperCase(),
      spend: () => spendSheetEffort(campaign.id, character.id, "arquivo", 1, 1),
    } : undefined,
    activePowers: meters.activePowers,
    ...surface, element, base, value, bag, onRoll, readOnly: !canEdit, attributeFilter, changeFilter,
    update: (key: string, next: number) => {
      if (!vigilia) return saveFields(improveFields(character.systemData ?? {},edition,key,next));
      const path = prefix + "values.";
      saveFields({ [path + key]: next, ...((key==="fis"||key==="emo") && progressionFields(meters.level, {...values,[key]:next})) });
    },
  };
  const attributes = <OrdemSkills key={rollScope + "-attributes"} {...skillProps} part="attributes"
    startCompact={groupAttributes} lastRoll={lastSkillRoll?.scope === rollScope ? lastSkillRoll.roll : undefined}
    quickRoll={quickRoll} clearQuickRoll={() => setQuickRoll("")} />;
  const healingBonus=vigilia?vocation.heal:0;
  const inventory = <OrdemInventory
    attackKeys={equipped.map(w => w.key ?? w.name)} attack={key => { navigate("combat"); setQuickAttack(key); }}
    healing={healing} closeHealing={() => setHealing(false)} equipment={equipment} readOnly={!canEdit} {...surface} bag={bag}
    update={next => saveFields(bagFields(next))} load={load} extra={meters.load}
    missing={meters.pvMax - meters.pv} heal={amount => update({ pv: meters.pv + amount + healingBonus })}
    consumeHealing={(amount, nextBag) => update({ pv: meters.pv + amount + healingBonus }, bagFields(nextBag))} />;
  const aim = standard && canEdit && !character.isPrivate ? campaign.id : undefined;
  const spellbook = (gammaCombat || tab === "powers" || tab === "grimoire") && <OrdemGrimoire aim={aim} key={rollScope + tab} owned={arts} fieldGuide={gammaCombat}
    weapons={equipped}
    payCast={vigilia ? undefined : (patch, cost, minimum) => update(patch, {}, false, {
      cost, minimum, expected: {
        [prefix + "meters.activePowers"]: true, [prefix + "meters.turnUses"]: true,
        [prefix + "meters.effortSpent"]: true,
      },
    })}
    ritualDt={
      standard && agent
        ? calcOrdemRitualDt(progressionNex, value("pre"), agent.classe, agent.survivorStage) + bonus(meters.activePowers, ["ritualDt"])
        : edition === "legado"
          ? calcOrdemRitualDt(progressionNex, value("pre")) + bonus(meters.activePowers, ["ritualDt"])
          : undefined
    }
    onConjure={(label, receipt, repeat, aimed) => {
      const test = receipt.test;
      if (!user || !canEdit || !test) return;
      const summary = repeat ? "Repetição do efeito" : test.formula + " = " + test.result.total + " · DT " + test.dt + " · " + test.result.outcome;
      void logDiceRoll(campaign.id, {
        rollerUid: user.uid, rollerName: member.displayName, system: "ordem_paranormal", rollType: "ordem_ritual",
        label, summary: [summary, ...receipt.lines].join(" · "),
        outcome: repeat ? "event" : receipt.failure ? "failure" : "success",
        details: { characterId: character.id, edition, ...(repeat ? {} : { dice: test.rolls, diceSides: test.faces, formula: test.formula, total: test.result.total, difficulty: test.dt }),
          ...(aim && aimed?.target && {impact:{...aimed,amount:receipt.effects.reduce((n,e)=>n+(e.spec.resource?0:e.total),0)}}),
          effects: receipt.effects.map(item => ({ ...(item.spec.resource && {resource:item.spec.resource}), formula: item.spec.formula, dice: item.rolls, total: item.total, label: item.label })) },
      }).catch(() => pushToast({ title: "A conjuração não chegou ao histórico", variant: "error" }));
    }} powers={powers} readOnly={!canEdit} {...surface} stats={vigilia?{...meters,pdLimit,healingBonus}:{...meters,progressionNex}} update={update} value={value} startScene={() => finishScene()}
    favorites={options.favoriteArts} favorite={gammaCombat ? undefined : name => configure({ ...options, favoriteArts: options.favoriteArts.includes(name)
      ? options.favoriteArts.filter(art => art !== name) : [...options.favoriteArts, name] })} />;
  const themeLabel = paper === "slate" ? "Papel manila" : "Fundo preto";
  const ThemeIcon = paper === "slate" ? Sun : Moon;
  const canReadSin = vigilia && !!user && (isStoryteller || character.userId === user.uid || (!character.isPrivate && g?.bonds.some(b=>b.uid===user.uid && b.degree===3)));
  const sin = vigilia && canReadSin && <GammaSecret key={rollScope} cid={campaign.id} id={character.id} edit={canEdit} allowed={canReadSin}/>;
  const nav = <nav aria-label="Seções do dossiê" className="ordem-live-tabs">
    {allowed.map(({ id, label, icon: Icon }) => <button key={id} type="button"
      aria-pressed={tab === id} onClick={() => { setTab(id); selectPage(id); }} aria-label={label} title={label}>
      <Icon aria-hidden size={25} strokeWidth={1.55} /><span>{label}</span></button>)}
  </nav>;
  function limit(label: string, amount: number, change: (next: number) => void) {
    return <label key={label}>{label}
      <input type="number" aria-label={label} min={1} max={999} defaultValue={amount} key={amount}
        onBlur={event => {
          const next = Math.min(999, Math.max(1, Math.trunc(event.currentTarget.valueAsNumber)));
          if (Number.isFinite(next) && next !== amount) change(next);
          else event.currentTarget.value = String(amount);
        }} />
    </label>;
  }

  const tableTools = <>
        <button type="button" className="ordem-table" popoverTarget={partyId} aria-expanded={showParty}
          aria-label="Mesa" title={character.isPrivate ? "Mesa · ficha privada" : "Mesa · fichas e visibilidade"}>
          <TableIcon size={19} strokeWidth={1.65} aria-hidden />Mesa
          {character.isPrivate && <small>Privada</small>}
        </button>
        <div popover="auto" id={partyId} className="ordem-live-options ordem-party" aria-label="Mesa"
          onToggle={e => setShowParty(e.currentTarget.matches(":popover-open"))}>
          <header>Fichas da mesa</header>
          {showParty && party}
          <div className="ordem-privacy" onClick={e => {
            if ((e.target as Element).closest("button")) e.currentTarget.parentElement?.hidePopover();
          }}><SheetVisibility /></div>
          {isStoryteller && <Link href={`/c/${campaign.id}/session`} prefetch={false}><TableIcon size={17} />Escudo do Mestre</Link>}
        </div>
      </>;
  const sheetTools = <>
        <EditionPicker edition={edition} onChange={isStoryteller && canEdit
          ? ordemEdition => saveFields({ ordemEdition }) : undefined} />
        {arsenal}
        <button className="sheet-tool" type="button" title={themeLabel} aria-label={themeLabel}
          onClick={() => configure({ ...options, paper: paper === "slate" ? "manila" : "slate" })}><ThemeIcon size={18} aria-hidden /></button>
        <button className="sheet-tool" type="button" title="Modo foco" aria-label="Modo foco"
          aria-pressed={focus} onClick={() => configure({ ...options, focus: !focus })}><Focus size={18} aria-hidden /></button>
        <button className="sheet-tool" type="button" title="Mais opções" aria-label="Mais opções"
          popoverTarget={optionsId}><Ellipsis size={20} aria-hidden /></button>
        <div className="ordem-live-options" popover="auto" id={optionsId}>
          <a href={`/c/${campaign.id}/relations`}><GitBranch size={17} aria-hidden />Relações da campanha</a>
          <button type="button" onClick={event => { event.currentTarget.parentElement?.hidePopover(); print(); }}>
            <Printer size={17} aria-hidden />Imprimir PDF</button>
          {standard && <button type="button" onClick={openClassic}><FileText size={17} aria-hidden />Ficha clássica</button>}
        </div>
      </>;
  const meterPanel = <OrdemMeters credentialHost={credentialHost} locked={!canEdit} liveElement={liveElement} restControl={standard && canEdit ? <OrdemInterludeModal key={rollScope} character={character}
          cid={campaign.id} uid={member.uid} save={saveFields} focus={focus} host={host}/> : undefined} autoMassive={horror.ordemWounds} key={rollScope} nextTurn={vigilia ? undefined : nextTurn} turnEffort={vigilia ? undefined : {
          spent: effortSpent, limit: effortLimit(meters.nex, meters.identity.role, meters.identity.origin, experience),
          unit: effortTrack.toUpperCase(),
        }} scar={talents.scarred && canEdit ? {
          unit: effortTrack.toUpperCase(),
          available: trigger => !!costOfScar(trigger),
          apply: (trigger, patch) => {
            const cost = costOfScar(trigger);
            if (!cost) return;
            const fields: Record<string, unknown> = { [survivorChoicesPath + ".scarUsed"]: true };
            if (cost.effortMax !== undefined) {
              fields[effortTrack + "Max"] = cost.effortMax;
              patch = { ...patch, [effortTrack]: cost.effort };
            }
            if (cost.pvMax !== undefined) patch = { ...patch, pvMax: cost.pvMax, pv: cost.pv };
            const result=trigger==="physical" && patch.pv!==undefined ? damageRoll("pv",meters.pv-patch.pv) : undefined;
            update({...patch,...result}, fields);
          },
        } : undefined} preview={vigilia ? undefined : n => progressPreview(character.systemData ?? {},edition,n)} combatBar={combatBar} {...surface} values={meters} onAdjust={adjustResource} update={update} startScene={() => finishScene()} load={load} value={value}
          peLimit={peLimit} pdLimit={pdLimit} learned={learned} finishScene={finishScene}
          spend={() => saveFields(bagFields(spendArmor(bag)))}
          applyDamage={(patch, spendsArmor,hit,trigger) => {
            if (!vigilia) {
              const result=trigger==="effort" ? undefined : damageRoll(trigger==="physical"?"pv":meters.determination?"pd":"san",hit);
              return update({...patch,...result},spendsArmor ? bagFields(spendArmor(bag)) : {});
            }
            const damage=loss(meters.pv,g.tempPV,hit);
            void save({tempPV:damage.temp},{...Object.fromEntries(Object.entries(patch).map(([k,v])=>["meters."+k,v])),"meters.pv":damage.current,...(spendsArmor?spend():{})});
          }}
          portraitSrc={photo} rankStamp={rank}
          portraitEditor={vigilia ? <div className="ordem-photos">
            <p>As alterações são salvas automaticamente.</p>
            <ImageUpload value={character.avatarUrl ?? null} label="Retrato principal" aspect={5 / 6}
              placeholder="Cole um link HTTPS" showPreview squarePreview
              onChange={avatarUrl => write({ avatarUrl }, true)} />
            <ImageUpload value={alternate} label="Só nesta versão" aspect={5 / 6}
              placeholder="Cole um link HTTPS" showPreview squarePreview
              onChange={url => saveFields({ [prefix + "portrait"]: url })} />
            <p role="status">{alternate
              ? "Esta ficha usa a foto da versão. Remova essa foto para voltar ao retrato principal."
              : "A foto desta versão substitui o retrato principal apenas em Contos da Vigília."}</p>
          </div> : <div className="ordem-photos">
            <ImageUpload value={character.avatarUrl ?? null} label="Retrato principal"
              onChange={avatarUrl => write({ avatarUrl }, true)} />
            <details><summary>Retrato desta versão</summary>
              <ImageUpload value={alternate} label={ordemEditions[edition]}
                onChange={url => saveFields({ [prefix + "portrait"]: url })} />
              <small>Ao remover, volta a aparecer o retrato principal.</small>
            </details>
          </div>}
          editLimits={<>{vigilia ? <GammaVitals /> : <OrdemAdvancement data={character.systemData ?? {}} edition={edition} save={saveFields} disabled={!canEdit} />}<details className="ordem-live-limits">
            <summary title="Limites de recursos" aria-label="Limites de recursos"><Settings2 size={17} aria-hidden />{vigilia ? `Limites · Carga ${load.used}/${load.limit}` : "Limites"}</summary>
            {vigilia && g.nature ? <p>PV e PD calculados em Caso · Progressão.</p> : <>{limit("PV máximos", stored.pvMax, pvMax => update({ pvMax, pv: meters.pv }))}
            {meters.determination
              ? limit("PD máximos", pdLimit, next => saveFields({ [standard ? "pdMax" : prefix + "pdLimit"]: next, [standard ? "pdCurrent" : prefix + "meters.pd"]: Math.min(next, meters.pd) }))
              : <>
                {limit("SAN máxima", meters.sanMax, sanMax => update({ sanMax, san: meters.san }))}
                {limit("PE máximos", basePE, next => saveFields({ [standard ? "peMax" : prefix + "peLimit"]: next, [standard ? "peCurrent" : prefix + "meters.pe"]: Math.min(next + peLimit - basePE, meters.pe) }))}
              </>}
          </>}
            </details></>}
        />;
  const historyPanel = changes.length > 0 && <details className="ol-sheet ordem-changes">
          <summary>Ajustes recentes · {latest.key.toUpperCase()} {latest.before} → {latest.after}</summary>
          {changes.map((change, i) => <p key={i}>{change.key.toUpperCase()} · {change.before} → {change.after}</p>)}
          {canUndo && <button type="button" onClick={() => {
            update({ [latest.key]: latest.before, danger: latest.previous }, {}, true);
            setChanges(previous => previous.slice(1));
          }}>Desfazer último ajuste</button>}
        </details>;
  const combatPanel = <OrdemCombat locked={!canEdit} key={rollScope} aim={aim}
              savedShot={!vigilia && canEdit && !character.isPrivate ? readArsenalShot(character.systemData,edition) : undefined}
              inspiration={!vigilia && user && canEdit && user.uid === character.userId && !character.isPrivate ?
                (roll, onResult) => <OrdemInspiration arsenal campaignId={campaign.id} character={character}
                  uid={user.uid} edition={edition} roll={roll} onResult={onResult} /> : undefined}
              inspirationPending={!vigilia && !!inspirationState(character.systemData,edition).request?.pool.attack}
              order={breachAttack && {target:breachAttack.grant.signal.target, defense:breachAttack.grant.signal.defense, weakness:breachAttack.grant.weakness}}
              martial={!vigilia && (martial.extra || martial.force || !!martialFollowUp)} followUp={martialFollowUp}
              traits={traits} effort={{ balance: meters.determination ? meters.pd : meters.pe, unit: meters.determination ? "PD" : "PE",
                recover: edition === "legado" && canEdit ? amount => update({ [effortTrack]: meters[effortTrack] + amount }) : undefined }}
              persist={arsenalCommit(campaign.id, member, { id: character.id, edition, ammo, breach:breachAttack, cursed: meters.cursed,
                unit: meters.determination ? "PD" : "PE" })}
              secret={isStoryteller && character.isPrivate} cursed={meters.cursed}
              activePowers={meters.activePowers} available={available} {...surface}
              onRoll={roll => {
                setAttacks(previous => [roll, ...previous].slice(0, 8));
                if (!vigilia && !character.isPrivate && roll.kind === "damage" && roll.total > 0) setRecentDamage({
                  id:safeUuid(), expires:Date.now()+120_000, total:roll.total,
                });
              }}
              bag={bag} savedAmmo={ammo} quickAttack={quickAttack} clearAttack={() => { setQuickAttack(""); setBreachAttack(undefined); setMartialFollowUp(undefined); }}
              openInventory={() => navigate("inventory")} useSceneWeapon={false} value={value}
              actions={!vigilia && <div className="ordem-combat-actions" role="group" aria-label="Defesa e iniciativa">
                <div ref={setCombatBar} />
                <button type="button" aria-label="Rolar iniciativa" aria-haspopup="dialog" onClick={() => setQuickSkill("Iniciativa")}>
                  <OrdemCombatSeal action="initiative" /><span>Iniciativa</span><b>+{value("Iniciativa") + checkBonus(meters.activePowers, "Iniciativa")}</b>
                </button>
              </div>}
              consumeCurse={meters.cursed ? () => update({ cursed: false }) : undefined} />;
  const centerPanels = <>
          <fieldset disabled={!canEdit} hidden={tab !== "combat"}>
            {!liveElement && combatPanel}
            {!vigilia && canEdit && Object.values(martial).some(Boolean) &&
              <OrdemMartial cid={campaign.id} id={character.id} edition={edition} nex={progressionNex}
                unit={effortTrack.toUpperCase()} powers={martial} state={martialState}
                blocked={meters.reaction === "Bloqueio" && meters.blocked} vigor={value("vig")}
                pv={meters.pv} pvMax={meters.pvMax} weapons={equipped} attack={(key, followUp) => {
                  setBreachAttack(undefined); setMartialFollowUp(followUp); setQuickAttack(key);
                }} />}
            {vigilia && <GammaCombat key={rollScope + ":" + g.scene} />}
            {gammaCombat && <GammaProfile />}
            {(!!attacks.length || bag.Cicatrizante?.quantity > 0) && <section className="ol-sheet ordem-encounter">
              {bag.Cicatrizante?.quantity > 0 && <button type="button" onClick={() => setHealing(true)}>
                Cicatrizante ×{bag.Cicatrizante.quantity}</button>}
              {!!attacks.length && <><h3>Últimas rolagens de combate</h3>
                {attacks.map((roll, i) => <p key={i}><span>{roll.label}<small>{roll.formula} · {roll.outcome}</small></span><b>{roll.total}</b></p>)}</>}
            </section>}
          </fieldset>
          {(tab === "grimoire" || tab === "powers" || tab === "inventory") && <OrdemAcervo
            key={JSON.stringify([campaign.id, character.id, edition, section, canEdit])}
            balance={section === "inventory" ? (load.limit === null ? `Armadura ${load.armor}` : `Carga ${load.used}/${load.limit}`)
              : meters.determination ? `${meters.pd} PD` : `${meters.pe} PE`}
            pathChoices={pathChoices} saveChoice={(path, stage, value) => saveFields({ [prefix + "pathChoices." + path + "." + stage]: value })}
            nex={meters.nex} campaignId={campaign.id} section={section} edition={edition} canEdit={canEdit} add={addEntry}
            remaining={load.limit === null ? null : Math.max(0, load.limit * 2 - load.used)} unit={meters.determination ? "PD" : "PE"}
            owned={section === "inventory" ? equipment.filter(i => bag[i.key ?? i.name]?.quantity).map(i => i.name) : arts.map(a => a.name)}>
            {!vigilia && section === "powers" && records.some(entry => entry.section === "powers" && !allRecords.includes(entry)) &&
              <p>Há poderes guardados de outra edição ou com marco acima da progressão atual.</p>}
            {canEdit && !!newTrailPowers.length && <div className="ol-actions">
              <button type="button" onClick={() => saveFields({ [prefix + "records"]: [...records, ...newTrailPowers] })}>
                Aprender habilidades da trilha ({newTrailPowers.length})
              </button>
            </div>}
            {!vigilia && section === "powers" && (trainingAt || Object.keys(training).length > 0) &&
              <details className="ordem-live-limits ordem-advancement">
                <summary>{standard ? "Poderes de classe e Versatilidade" : "Treinamentos Gerais e Multi-Trilhas"}</summary>
                {Object.entries(displayedTraining).map(([mark, choice]) =>
                  <small key={mark}>{mark}% · {choice.power}{choice.trail ? " · " + choice.trail : ""}</small>)}
                {canEdit && trainingAt && <>
                  <label>Marco disponível
                    <select value={trainingAt} onChange={event => {
                      setTrainingSlot(Number(event.target.value)); setTrainingChoice(""); confirmTraining(false);
                    }}>
                      {slots.map(mark => <option key={mark} value={mark}>
                        {mark}%{standard && mark === 50 ? " · Versatilidade" : ""}
                      </option>)}
                    </select>
                  </label>
                  <label>Poder do marco
                    <select value={trainingChoice} onChange={event => {
                      setTrainingChoice(event.target.value); confirmTraining(false);
                    }}>
                      <option value="">Escolher poder</option>
                      {trainingOptions.map(option => <option key={option.power.id} value={option.power.id}>
                        {option.trail ? option.trail + " · " : ""}{option.power.name.replace(/^NEX \d+% [-–—] /, "")}
                      </option>)}
                    </select>
                  </label>
                  {pendingTraining && <>
                    {pendingTraining.item.prerequisitos && <small>{pendingTraining.item.prerequisitos}</small>}
                    <label><input type="checkbox" checked={trainingConfirmed}
                      onChange={event => confirmTraining(event.target.checked)} />
                      O marco está livre e os pré-requisitos foram atendidos
                    </label>
                    <button type="button" disabled={!trainingConfirmed} onClick={() => {
                      const { at, power, trail } = pendingTraining;
                      saveFields({
                        ...Object.fromEntries(secondaryMarks.filter(mark => training[mark.at]?.power !== mark.power)
                          .map(mark => [prefix + "training." + mark.at, {power: mark.power, trail: mark.trail}])),
                        [prefix + "training." + at]: {power: power.name, ...(trail && {trail})},
                        ...(!allRecords.some(record => normalizeSkill(record.name) === normalizeSkill(power.name)) &&
                          {[prefix + "records"]: [...records, power]}),
                      });
                      setTrainingChoice(""); confirmTraining(false);
                    }}>Aplicar poder do marco</button>
                  </>}
                </>}
              </details>}
            {canEdit && optionsForIniciado.length > 0 && <label className="ordem-live-limits">
              Iniciado · aprender ritual de 1º círculo
              <select value="" onChange={event => {
                const chosen = optionsForIniciado.find(item => item.id === event.target.value);
                if (!chosen) return;
                const alreadyOwned = allRecords.some(record => record.section === "grimoire" &&
                  normalizeSkill(record.name) === normalizeSkill(chosen.nome)) || learned.includes(chosen.nome);
                saveFields({
                  [survivorChoicesPath + ".initiated"]: chosen.nome,
                  ...(!alreadyOwned && { [prefix + "records"]: [...records, fromCatalog(chosen)] }),
                });
              }}>
                <option value="">Escolher ritual</option>
                {optionsForIniciado.map(item => <option key={item.id} value={item.id}>{item.nome}</option>)}
              </select>
            </label>}
            {section === "inventory" ? inventory :
              spellbook}
          </OrdemAcervo>}
          {healing && tab !== "inventory" && <div hidden>{inventory}</div>}
          {vigilia && <div hidden={tab !== "adjustments"}>
            <GammaAdjustments key={rollScope} canEdit={canEdit} />
          </div>}
          {vigilia&&tab==="case"&&<section className="ol-sheet gx-case">
            <h2>Informações do agente</h2>
            <GammaPanel/>
            <div className="gx">{sin}</div>
          </section>}
          <div hidden={tab !== "case"}>
            {!vigilia && canEdit && user && character.userId === user.uid && !character.isPrivate && tab === "case" &&
              <OrdemInspiration key={rollScope} campaignId={campaign.id} character={character} uid={user.uid} edition={edition}
                damage={recentDamage} weapons={equipped}
                openAttack={(key, attack) => { setBreachAttack(attack); setQuickAttack(key); navigate("combat"); }}
                roll={lastSkillRoll?.scope === rollScope ? lastSkillRoll.roll : undefined}
                onResult={roll=>setLastSkillRoll({scope:rollScope,roll})} />}
            {canEdit ? <Notebook inline draftKey={`ordem:caso:${scope}:${campaign.id}:${character.id}:${edition}`} journal={meters.journal} edition={edition} save={journal => update({ journal })}
              quickHost={quickNotes ? host : null} skin={skin} close={() => setQuickNotes(false)} />
              : <section className="ol-sheet ordem-live-notebook"><h2>Caderno</h2>
                {meters.journal.pages.filter(page => page.text).map(page => <article key={page.id}>
                  <h3>{page.title || page.kind}</h3><p className="whitespace-pre-wrap">{page.text}</p>
                </article>)}
              </section>}
          </div>
          {gammaCombat&&<section className="ol-sheet gx-combat">
            <h2>Poderes em uso</h2>
            {arts.length>0&&spellbook}
            {meters.activePowers.map((power,i)=><p key={i}><GammaInline text={power.name+" · "+power.note}/></p>)}
            {g.vocation&&<p><b>{g.vocation}</b> <GammaInline text={vocationSummary(g,meters.level)}/></p>}
            {!arts.length&&!meters.activePowers.length&&!g.vocation&&<p>Nenhum poder ativo nesta cena.</p>}
            <button className="gamma-link" onClick={()=>navigate("powers")}>Consultar poderes <ChevronDown size={14}/></button>
            {g.last&&<div className="gx-last"><strong>{g.last.name} · {g.last.outcome}</strong><p>{g.last.rolls.join(" + ")} → {g.last.total} · RA {g.last.high} · RB {g.last.low}{g.last.attack?" · Dano "+g.last.potential:""}</p>{g.last.consequence&&<p>{g.last.consequence}</p>}</div>}
          </section>}
          {vigilia && tab === "secret" && user && <section className="gx gx-case gx-secrets ol-sheet">
            {sin && <><h2><KeyRound size={18} aria-hidden /> Segredos de {character.name}</h2>{sin}</>}
            <h2><BookOpen size={18} aria-hidden /> Segredos que descobri</h2>
            <DiscoveredSins key={rollScope} cid={campaign.id} uid={user.uid} current={character.id} />
            <h2><FolderOpen size={18} aria-hidden /> Descobertas da campanha</h2>
            <Link href={`/c/${campaign.id}/documents`} prefetch={false}>Abrir documentos da campanha</Link>
            {isStoryteller && <h2>Notas exclusivas do Mestre</h2>}
          </section>}
          {tab === "secret" && isStoryteller && <SecretNotesPanel campaignId={campaign.id} entityId={character.id} entityTitle={character.name} entityType="character" />}
  </>;

  if (liveElement) {
    const deskPage = page==="combat" ? "oc" : page==="inventory" ? "oi" :
      page==="grimoire" || page==="powers" ? "og" : page==="case" || page==="secret" ? "case" : "os";
    const destinations:Record<string,MobilePage> = {os:"attributes",oc:"combat",og:"grimoire",oi:"inventory",case:"case"};
    return <main className="dk op1 op1-live" data-system="ordem_paranormal" data-theme="terminal-ecdise" aria-label="Ficha de Ordem 1">
      <div {...skin} className="ordem-lab" ref={root}>
        <OrdemCover href={`/c/${campaign.id}/characters`} back="Fichas" focus={focus}
          toggle={()=>configure({...options,focus:!focus})} credential={setCredentialHost} disabled={!canEdit}>
          <button type="button" className="op1-sync" disabled={!retry} onClick={retry}>{saveStatusText}</button>
          {tableTools}
          <button type="button" popoverTarget={optionsId} aria-label="Mais opções"><Ellipsis size={20}/></button>
          <div className="ordem-live-options" popover="auto" id={optionsId}>
            <EditionPicker edition={edition} onChange={isStoryteller && canEdit ? ordemEdition=>saveFields({ordemEdition}) : undefined}/>
            {arsenal}
            <a href={`/c/${campaign.id}/relations`}>Relações da campanha</a>
            <button type="button" onClick={()=>print()}>Imprimir PDF</button>
            <button type="button" onClick={openClassic}>Ficha clássica</button>
          </div>
        </OrdemCover>
        <OrdemDesk elemental assembled edition={edition} rows={vitalRows(meters,edition,peLimit,pdLimit)}
          page={deskPage} setPage={id=>navigate(destinations[id])} monitor={monitor} setMonitor={setMonitor}>
          {meterPanel}
        {credentialHost && createPortal(<div className="op1-elements" role="group" aria-label="Tema visual da ficha">
          <span aria-live="polite">{studyElement(meters)==="Medo"?"Sem afinidade":"Afinidade · "+meters.affinity} · NEX {meters.nex}%</span>
          {sheetElements.map(name => <button key={name} type="button" data-mark={name}
            aria-pressed={liveElement === name} aria-label={"Tema de " + name} title={name === liveElement && options.visualElement ? "Voltar ao tema automático" : name + " · somente aparência"}
            onClick={() => configure({...options, visualElement:name === liveElement || name === studyElement(meters) ? undefined : name})}>
            <i aria-hidden style={{maskImage:'url("' + getOrdemElementCutoutSrc(name,"light") + '")'}}/>
            {name}
          </button>)}
        </div>,credentialHost)}
          <OrdemSkills key={rollScope} {...skillProps} omitCombat
            lastRoll={lastSkillRoll?.scope === rollScope ? lastSkillRoll.roll : undefined}
            recent={recent} quickSkill={quickSkill} clearQuickRoll={()=>setQuickSkill("")}
            favorites={favorites} toggleFavorite={toggleFavorite}/>
          {combatPanel}
          {deskPage==="og" && <div className="op1-sections">
            <button aria-pressed={tab==="grimoire"} onClick={()=>navigate("grimoire")}>Rituais</button>
            <button aria-pressed={tab==="powers"} onClick={()=>navigate("powers")}>Poderes</button>
          </div>}
          {deskPage==="case" && isStoryteller && <div className="op1-sections">
            <button aria-pressed={tab==="case"} onClick={()=>navigate("case")}>Caderno</button>
            <button aria-pressed={tab==="secret"} onClick={()=>navigate("secret")}>Segredos</button>
          </div>}
          {centerPanels}
          {historyPanel}
        </OrdemDesk>
      </div>
      <div ref={setHost}/>
    </main>;
  }

  return <GammaContext.Provider value={vigilia?{cid:campaign.id,id:character.id,ask:setDecision,visible:canEdit&&!character.isPrivate,powers:sheetPowers,g,m:meters,pdLimit,armor:load.armor,busy:busy||!canEdit,values,value,save,armImpulse:impulseScope===impulseKey && g.impulse>0,setImpulse:active=>reserve(active?impulseKey:""),scene:mission=>finishScene({},mission),spend}:null}>
    <div {...skin} ref={root} data-system="ordem" data-page={page} data-pane={pane}
    data-tools={tools} data-left={options.left} data-compact={options.compact} data-reduced={options.reduced} className={skin.className + " ordem-live-root lg:flex lg:min-h-0 lg:flex-col"}>
    {vigilia && canEdit && !character.isPrivate && !!g.offer?.steps && <MentorSettlement key={rollScope+g.offer.id}/>}
    <div ref={setHost} />
    <div className="ol-desk lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
    <SheetCockpitLayout lockDesktopViewport backHref={`/c/${campaign.id}/characters`}
      backLabel={vigilia ? "Voltar" : undefined}
      saveDetail={vigilia ? "Cache em memória · sem persistência offline após fechar a aba." : undefined}
      saveStatusText={saveStatusText} onRetrySave={retry}
      visibilityAction={tableTools}
      headerStatus={<>
        {vigilia && isStoryteller && character.userId !== user?.uid && <small className="gx-viewing">Ficha de {character.name}</small>}
        <span className="ordem-live-summary">
        {vitalRows(meters, edition, peLimit, pdLimit).map(({ id, unit, value, max, status }) => {
          const [label, Icon] = tracks[id];
          return <span key={id} data-track={id} title={status ?? label}><Icon size={16} aria-hidden />
            {unit} <b>{value}/{max}</b></span>;
        })}
      </span>
        <OrdemMobile gamma={vigilia} page={page} navigate={navigate} meters={meters} canEdit={canEdit} master={isStoryteller} campaignId={campaign.id} party={party}
          options={options} configure={configure} photo={photo}
          limits={limits}
          adjust={adjustResource} tools={tools} toggleTools={() => setTools(!tools)}
          attributes={vigilia ? vigiliaAttributes.map(a => ({ ...a, die: value(a.key) })) : ORDEM_ATTRIBUTES} roll={setQuickRoll}
          weapons={equipped}
          favorites={favorites} attack={setQuickAttack} testSkill={setQuickSkill} notes={() => setQuickNotes(true)} />
      </>}
      arsenalAction={sheetTools}
      mobilePane={pane} mobileNavigation={() => null}
      // No Chromium 143, inserir o histórico direto no fieldset colapsa os medidores.
      leftColumn={<fieldset disabled={!canEdit} className="min-w-0"><div className="ordem-live-column">
        {meterPanel}
        {historyPanel}
        {!groupAttributes && attributes}
      </div></fieldset>}
      centerColumn={<div className="ordem-live-column">
        <div className="ordem-live-nav no-print hidden lg:block">{nav}</div>
        <div className="ordem-live-column">
          {centerPanels}
        </div>
      </div>}
      rightColumn={<fieldset className="ordem-live-skill-column">
        {groupAttributes && <fieldset disabled={!canEdit}>{attributes}</fieldset>}
        {vigilia&&!wide&&page==="skills"&&<details className="gp-quick">
          <summary>{meters.identity.role==="Analista"?"Análise · "+g.analysis+"/4":meters.identity.role==="Executor"?"Ímpeto · "+g.impulse+"/3":meters.identity.role==="Vigilante"?"Prontidão · "+(g.readyUsed?"usada":meters.pd+g.tempPD<2?"PD insuficientes":"disponível"):"Perfil"}{g.fear>0&&" · Pavor d"+g.fear}</summary>
          <GammaProfile/>
        </details>}
        <OrdemSkills key={rollScope} {...skillProps} lastRoll={lastSkillRoll?.scope === rollScope ? lastSkillRoll.roll : undefined} part="skills" recent={recent} quickSkill={quickSkill} clearQuickRoll={() => setQuickSkill("")} favorites={favorites} toggleFavorite={toggleFavorite} /></fieldset>}
    />
    </div>
    {vigilia && decision && <GammaDecision request={decision} close={() => setDecision(undefined)} />}
  </div></GammaContext.Provider>;
}
