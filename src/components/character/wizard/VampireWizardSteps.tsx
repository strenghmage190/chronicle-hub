"use client";

import type { HavenResidents } from "@/lib/v5/havenLedger";
import { setHavenPlacement } from "@/lib/v5/havenRooms";
import { ArrowDown, Network, Scale, Focus, Diamond, Droplet, Check, Minus, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { DisciplineFace, PowerSlot, type SlotPower } from "./PowerSlot";
import { NightPortals, type Sect, type PortalPhase } from "./NightPortals";
import { resolveHavenPlan } from "@/lib/v5/havenPlans";
import havenStyles from "./HavenStudio.module.css";
import { DomainPanel } from "./DomainPanel";
import { EmbraceLineage } from "./EmbraceLineage";
import { PosterArt, posterStyle, usePosterSound } from "./V5Poster";
import { LastMortalNight, bloodAges, EmbraceEchoes } from "./LastMortalNight";
import { creationDraftKey, draftStep, draftField, useRitualDraft } from "./useRitualDraft";
import { HuntArchive, type HuntChoice } from "./HuntArchive";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { DotRating } from "@/components/ui/DotRating";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { useWizardCatalog } from "@/lib/compendium/wizardCatalog";
import {
  getV20PowersByDiscipline,
  V20_ARCHETYPES,
  V20_BACKGROUND_CATALOG,
  V20_FLAWS_CATALOG,
  V20_MERITS_CATALOG,
  validateV20Priorities,
} from "@/lib/compendium/vtm-v20";
import {
  getV5PowersByDiscipline,
  getV5PowerRequirementIssues,
  V5_ADVANTAGES_CATALOG,
  V5_CLAN_COMPENDIUM,
  V5_FREE_SPECIALTY_SKILLS,
  V5_GENERATION_PRESETS,
  V5_PREDATOR_COMPENDIUM,
  V5_SKILL_SPREADS,
  V5_ATTRIBUTE_TARGETS,
  type V5SkillSpreadId,
} from "@/lib/compendium/vtm-v5";
import { rollGenericDice } from "@/lib/dice/engine";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createCharacter } from "@/lib/firebase/characters";
import {
  createDefaultV20Data,
  getV20GenerationRules,
  V20_ABILITIES,
  V20_ATTRIBUTES,
  V20_CLANS,
  V20_DISCIPLINES,
  type V20AttributeKey,
  type V20NamedTrait,
  type V20SystemData,
} from "@/lib/systems/v20";
import {
  matchesV5PredatorSpecialty,
  v5AllocationPreview,
  resolveV5PredatorSpecialty,
  swapV20Priority,
  validateV20Creation,
  validateV5Creation,
} from "@/lib/systems/wizardRules";
import { cn } from "@/lib/utils";
import {
  ATTRIBUTE_CATEGORY_LABELS,
  ATTRIBUTES,
  SKILLS,
  V5_DISCIPLINES,
} from "@/lib/v5/constants";
import {
  calcDerivedHealthMax,
  calcDerivedWillpowerMax,
  clamp,
  createDefaultAttributes,
  createDefaultSkills,
} from "@/lib/v5/rules";
import type {
  Advantage,
  AttributesMap,
  Campaign,
  Discipline,
  SkillKey,
  SkillsMap,
  Specialty,
  Touchstone,
} from "@/lib/v5/types";
import { getClanSymbolSrc, getDisciplineSymbolSrc } from "@/lib/v5/wodAssets";
import { SpecialtyBench, hasRequiredSpecialty, specialtySkillLabel } from "./SpecialtyBench";
import { BloodAllocation, fitSkillSpread, DerivedSheet } from "./BloodAllocation";
import { purchaseTotals, withinPurchaseBudget, havenId, havenOptions, loreClans, loreId, setHavenPurchase, toggleLore } from "@/lib/v5/domainPurchases";
import { chronicleLore } from "@/lib/v5/chronicleLore";
import { BloodWebBoard } from "./BloodWebBoard";
import { emptyWeb, sireStatus, sources, syncWeb, type SireFeeling } from "@/lib/v5/bloodWeb";

const itemDetails:Record<string,string> = {
  "Chave mestra":"Acesso · Bolso", Lanterna:"Iluminação · Portátil", Canivete:"+1 dano · Discreto",
  "Celular descartável":"Contato · Pré-pago", "Documentos falsos":"Identidade · Carteira","Rádio de bolso":"Comunicação · Curto alcance",
  "Fotografia antiga":"Memória · Papel","Aliança":"Memória · Joia","Carta dobrada":"Memória · Manuscrito",
};
const essentials = [
  ["Sob o Casaco", "Chave mestra", "Lanterna", "Canivete"],
  ["Comunicação & Máscara", "Celular descartável", "Documentos falsos", "Rádio de bolso"],
  ["Relíquia da Vida Mortal", "Fotografia antiga", "Aliança", "Carta dobrada"],
];
import { AwakeningVeil, ClanAltar, clanStyle, HumanitySanctuary, pillarPortrait, roman } from "./BloodRitual";
import { WizardShell, type WizardMode, type WizardStepDef } from "./WizardShell";

interface VampireWizardStepsProps {
  open: boolean;
  onClose: () => void;
  campaign: Campaign;
  userId: string;
  defaultPlayerName: string;
  isStoryteller: boolean;
  system: "vtm_v5" | "vtm_v20";
  onCreated: (characterId: string, awakened?: boolean) => void;
  initialMode?: WizardMode;
  presentation?: "page" | "dialog";
}

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

const initialHunt: HuntChoice = {
  name: "", spec: -1, disc: -1, contacts: 2, power: undefined,
};

type SkillProfileSnapshot = {
  id: V5SkillSpreadId;
  skills: SkillsMap;
  specialties: Specialty[];
};

const skillSpreadIcons = { jack_of_all_trades: Network, balanced: Scale, specialist: Focus };

function formatSkillSpread(targets: (typeof V5_SKILL_SPREADS)[number]["targets"]) {
  return ([4, 3, 2, 1] as const).flatMap(level =>
    targets[level] ? [`${targets[level]}×${level}`] : [],
  ).join(", ");
}

const V5_STEPS: readonly WizardStepDef[] = [
  { id: "identidade", label: "O último suspiro mortal" },
  { id: "cla", label: "O altar dos clãs" },
  { id: "predador", label: "A caçada" },
  { id: "atributos", label: "Atributos" },
  { id: "pericias", label: "Perícias" },
  { id: "vantagens", label: "Seita, status e refúgio" },
  { id: "teia", label: "A teia de sangue" },
  { id: "humanidade", label: "O santuário da humanidade" },
];

// Only the navigation expands. Saved act indices and rule keys stay unchanged.
const V5_SCENES: readonly WizardStepDef[] = [
  V5_STEPS[0],
  { id: "abraco", label: "A noite do Abraço" },
  { id: "retrato", label: "Retrato e impulsos" },
  ...V5_STEPS.slice(1),
];

const V20_STEPS: readonly WizardStepDef[] = [
  { id: "identidade", label: "Identidade & Clã" },
  { id: "atributos", label: "Atributos" },
  { id: "habilidades", label: "Habilidades" },
  { id: "disciplinas", label: "Disciplinas & Virtudes" },
  { id: "vantagens", label: "Qualidades & Revisão" },
];

function ClanCrestBadge({ clanName, size = "md" }: { clanName: string; size?: "md" | "lg" }) {
  const src = getClanSymbolSrc(clanName);
  const boxClass = size === "lg" ? "h-12 w-12" : "h-10 w-10";
  const iconClass = size === "lg" ? "h-8 w-8" : "h-7 w-7";
  if (!src) {
    return (
      <div
        className={cn(
          "flex shrink-0 items-center justify-center rounded-xl border border-amber-500/35 bg-zinc-950/90 font-display text-xs font-bold text-amber-200",
          boxClass
        )}
      >
        {clanName.slice(0, 2).toUpperCase()}
      </div>
    );
  }
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-xl border border-amber-500/35 bg-zinc-950/90 p-1.5 shadow-inner",
        boxClass
      )}
    >
      <WodSymbol src={src} alt={clanName} className={cn(iconClass, "text-amber-300")} />
    </div>
  );
}

function DisciplineCrestBadge({ disciplineName }: { disciplineName: string }) {
  const src = getDisciplineSymbolSrc(disciplineName);
  if (!src) return null;
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-red-500/40 bg-zinc-950/90 p-0.5 shadow-inner">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={disciplineName}
        className="h-full w-full object-contain drop-shadow-[0_0_6px_rgba(185,28,28,0.45)]"
      />
    </div>
  );
}

export function VampireWizardSteps({
  open,
  onClose,
  campaign,
  userId,
  defaultPlayerName,
  isStoryteller,
  system,
  onCreated,
  initialMode = "guided",
  presentation = "dialog",
}: VampireWizardStepsProps) {
  const { pushToast } = useToast();
  const isV20 = system === "vtm_v20";
  const steps = isV20 ? V20_STEPS : V5_SCENES;

  const [isPrivate, setPrivate] = useState(false);
  const [mode, setMode] = useState<WizardMode>(initialMode);
  const [step, setStep] = useState(0);
  const [scene, setScene] = useState(0);
  const { playV5Sfx, muteButton } = usePosterSound();
  const [street, setStreet] = useState(true);
  const [xerox, setXerox] = useState(false);
  const [consecrating, setConsecrating] = useState(false);
  const [huntConfirmed, setHuntConfirmed] = useState(false);
  const [humanityChange, setHumanityChange] = useState(0);
  const [effigyPulse, setEffigyPulse] = useState(0);
  const [awakening, setAwakening] = useState(false);
  const skipAwakening = useRef<(() => void) | null>(null);
  const submitLock = useRef(false);
  useEffect(() => {
    if (!consecrating) return;
    if (!open || step !== 1 || mode !== "guided") {
      setConsecrating(false);
      return;
    }
    const timer = window.setTimeout(() => setConsecrating(false), 950);
    return () => window.clearTimeout(timer);
  }, [consecrating, open, step, mode]);
  useEffect(() => {
    if (!humanityChange) return;
    if (!open || (step !== 2 && step !== 3) || mode !== "guided") {
      setHumanityChange(0);
      return;
    }
    const timer = window.setTimeout(() => setHumanityChange(0), 850);
    return () => window.clearTimeout(timer);
  }, [humanityChange, open, step, mode]);
  useEffect(() => {
    if (!huntConfirmed) return;
    if (!open || step !== 2 || mode !== "guided") {
      setHuntConfirmed(false);
      return;
    }
  }, [huntConfirmed, open, step, mode]);
  const [saving, setSaving] = useState(false);
  const [allowHouseRules, setAllowHouseRules] = useState(false);

  const strict = mode === "guided" && !allowHouseRules;

  // Shared identity state
  const [name, setName] = useState("");
  const [playerName, setPlayerName] = useState(defaultPlayerName);
  const [portraitUploading, setPortraitUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [concept, setConcept] = useState("");
  const [embrace, setEmbrace] = useState("");
  const [embraceMemory, setEmbraceMemory] = useState("");
  const [sireClan, setSireClan] = useState("");
  const [deathMark, setDeathMark] = useState("");
  const [sireFeeling, setSireFeeling] = useState<SireFeeling | "">("");
  const embraceData = {
    ...(embrace && { embrace, embraceMemory: embraceMemory.trim() }),
    ...(sireClan && { sireClan }),
    ...(sireFeeling && { sireFeeling }),
    ...(deathMark.trim() && { deathMark: deathMark.trim() }),
  };
  const [sire, setSire] = useState("");
  const [clan, setClan] = useState(isV20 || initialMode==="quick" ? "Brujah" : "");
  const [generation, setGeneration] = useState(13);

  // V5 specific state
  const [bloodPotency, setBloodPotency] = useState(1);
  const [ambition, setAmbition] = useState("");
  const [desire, setDesire] = useState("");
  const specialtyBenchId = useId();
  const [statPulse, setStatPulse] = useState({ health: 0, willpower: 0 });
  const [v5Attrs, setV5Attrs] = useState<AttributesMap>(() =>
    Object.fromEntries(ATTRIBUTES.map(attr => [attr.key, 0])) as AttributesMap
  );
  const [skillSpread, setSkillSpread] = useState<V5SkillSpreadId>("balanced");
  const [v5Skills, setV5Skills] = useState<SkillsMap>(() => createDefaultSkills());
  const [v5Specialties, setV5Specialties] = useState<Specialty[]>([]);
  const [profileToConfirm, setProfileToConfirm] = useState<V5SkillSpreadId>();
  const [profileToRestore, setProfileToRestore] = useState<SkillProfileSnapshot>();
  const profileDialog = useRef<HTMLDialogElement>(null);
  const profileDialogTitleId = useId();

  const firstDiscipline = useRef<HTMLButtonElement>(null);
  const [clanCandidate, setClanCandidate] = useState(clan || "Brujah");
  const [browseClan, setBrowseClan] = useState(true);
  const [predatorName, setPredatorName] = useState("");
  const [predatorSpecIdx,setPredatorSpecIdx] = useState(-1);
  const [predatorDiscIdx,setPredatorDiscIdx] = useState(-1);
  const [contacts,setContacts] = useState(2);
  const [predatorPower,setPredatorPower] = useState<SlotPower>();
  const [hunt,setHunt] = useState(initialHunt);
  const [v5Disciplines,setV5Disciplines] = useState<Discipline[]>([]);
  const [v5Advantages, updatePurchases] = useState<Advantage[]>([]);
  function setV5Advantages(update: (rows: Advantage[]) => Advantage[]) {
    updatePurchases(old => {
      const next = update(old);
      const cleaned = next.some(a => a.name === "Máscara" && a.dots >= 2) ? next : next.filter(a => !a.id.startsWith("mask:"));
      return withinPurchaseBudget(purchaseTotals(old, status), purchaseTotals(cleaned, status), ancilla) ? cleaned : old;
    });
  }
  function setPersonalPurchase(purchase: Omit<Advantage, "id">) {
    const purchaseId = v5Advantages.find(a => a.type === purchase.type && a.name === purchase.name)?.id ?? makeId();
    setV5Advantages(rows => {
      const existing = rows.find(a => a.type === purchase.type && a.name === purchase.name);
      return existing
        ? rows.map(a => a.id === existing.id ? { ...a, ...purchase } : a)
        : [...rows, { ...purchase, id: purchaseId }];
    });
    if (purchase.type === "background") {
      setWebSelection("source:merit:" + purchaseId);
      setWebCatalog(false);
    }
  }
  const [webCatalog, setWebCatalog] = useState(false);
  const [webSelection, setWebSelection] = useState("");
  function openWebCatalog() {
    setAdvCategory("background");
    setAdvSearch("");
    setCustomAdvType("background");
    setCustomAdvOpen(false);
    setWebCatalog(true);
  }
  const [advSearch, setAdvSearch] = useState("");
  const [advCategory, setAdvCategory] = useState<"all" | "background" | "merit" | "flaw" | "loresheet">("background");
  const [customAdvOpen, setCustomAdvOpen] = useState(false);
  const [customAdvName, setCustomAdvName] = useState("");
  const [customAdvType, setCustomAdvType] = useState<"background" | "merit" | "flaw" | "loresheet">("merit");
  const [customAdvDots, setCustomAdvDots] = useState(1);
  const [customAdvDesc, setCustomAdvDesc] = useState("");
  // Pillars are named in VIII, then seen on the board in VII. Never persist animation cues.
  const [newPillars,setNewPillars] = useState<string[]>([]);
  useEffect(() => {
    if (!open || step === 6) setNewPillars([]);
  }, [open,step]);
  const [v5Touchstones,setV5Touchstones] = useState<Touchstone[]>(()=>roman.slice(0,3).map(id=>({id,name:"",conviction:"",bond:"Família"})));
  const [age,setAge]=useState("Neófito");
  const [fledglingHumanityBonus, setFledglingHumanityBonus] = useState(false);
  const [thinBloodTraits,setThinBloodTraits]=useState<{merit:string[];flaw:string[]}>({merit:[],flaw:[]});
  const [faction,setFaction]=useState("");

  const [sect, setSect] = useState<Sect>("Camarilla");
  const [status, setStatus] = useState(1);
  const [sealedSect,setSealedSect]=useState("");
  const [portalPhase, setPortalPhase] = useState<PortalPhase>("closed");
  useEffect(() => {
    if (step !== 5 && portalPhase === "open") setPortalPhase("table");
  }, [step, portalPhase]);
  const [havenResidents,setResidents]=useState<HavenResidents>({});
  const [relicName,setRelicName]=useState("");
  const [inventorySlots,setInventorySlots]=useState<string[]>(()=>Array(3).fill(""));
  const [purchaseTab, setPurchaseTab] = useState<"pacto" | "compras" | "refugio">("pacto");
  const pactSealed = portalPhase === "sealed";
  const activePurchaseTab = pactSealed && purchaseTab === "pacto" ? "refugio" : purchaseTab;

  function openCourt() {
    if (pactSealed) setPortalPhase("table");
    setPurchaseTab("pacto");
  }

  const [havenName, setHavenName] = useState("");
  const [havenSite,setHavenSite]=useState("");
  const [savedWeb,setSavedWeb]=useState(emptyWeb);
  const [expandedLore,setExpandedLore]=useState("");
  const [tenets,setTenets]=useState(["","",""]);

  const ancilla=age==="Ancilla" && clan!=="Sangue-Ralo";
  const startingXp=ancilla?35:age==="Neófito"?15:0;
  function changeAttributes(values: AttributesMap) {
    const healthChanged = v5Attrs.stamina !== values.stamina;
    const willpowerChanged = v5Attrs.composure !== values.composure || v5Attrs.resolve !== values.resolve;
    if (healthChanged || willpowerChanged) {
      setStatPulse(old => ({
        health: old.health + Number(healthChanged),
        willpower: old.willpower + Number(willpowerChanged),
      }));
    }
    setV5Attrs(values);
  }
  function changeSkills(values:SkillsMap) {
    setProfileToRestore(undefined);
    setV5Skills(values);
    setV5Specialties(old=>old.filter(sp=>values[sp.skill]>0));
  }
  // V20 specific state
  const [v20Nature, setV20Nature] = useState("Rebelde");
  const [v20Demeanor, setV20Demeanor] = useState("Sobrevivente");
  const [v20AttrPrio, setV20AttrPrio] = useState<{
    physical: 0 | 1 | 2;
    social: 0 | 1 | 2;
    mental: 0 | 1 | 2;
  }>({ physical: 0, social: 1, mental: 2 });
  const [v20Attrs, setV20Attrs] = useState<Record<V20AttributeKey, number>>({
    strength: 1,
    dexterity: 1,
    stamina: 1,
    charisma: 1,
    manipulation: 1,
    appearance: 1,
    perception: 1,
    intelligence: 1,
    wits: 1,
  });
  const [v20AbPrio, setV20AbPrio] = useState<{
    talents: 0 | 1 | 2;
    skills: 0 | 1 | 2;
    knowledges: 0 | 1 | 2;
  }>({ talents: 0, skills: 1, knowledges: 2 });
  const [v20BonusAttributes, setV20BonusAttributes] = useState<Partial<Record<V20AttributeKey, number>>>({});
  const [v20BonusHumanity, setV20BonusHumanity] = useState(0);
  const [v20BonusWillpower, setV20BonusWillpower] = useState(0);
  const [v20BonusAbilities, setV20BonusAbilities] = useState<Record<string, number>>({});
  const [v20Abilities, setV20Abilities] = useState<Record<string, number>>(() => {
    const m: Record<string, number> = {};
    for (const ab of V20_ABILITIES) m[ab.key] = 0;
    return m;
  });
  const [v20Virtues, setV20Virtues] = useState({
    conscience: 1,
    selfControl: 1,
    courage: 1,
  });
  useEffect(() => {
    setV20BonusHumanity(bonus => Math.min(bonus, 10 - v20Virtues.conscience - v20Virtues.selfControl));
    setV20BonusWillpower(bonus => Math.min(bonus, 10 - v20Virtues.courage));
  }, [v20Virtues]);
  const [v20Disciplines, setV20Disciplines] = useState<Discipline[]>([
    { id: "v20d-1", name: "Rapidez", level: 2, powers: [] },
    { id: "v20d-2", name: "Potência", level: 1, powers: [] },
  ]);
  const [v20AddDiscName, setV20AddDiscName] = useState<string>(V20_DISCIPLINES[0]);
  const [v20Backgrounds, setV20Backgrounds] = useState<V20NamedTrait[]>([
    { id: "v20bg-1", name: "Contatos", rating: 2, notes: "" },
    { id: "v20bg-2", name: "Recursos", rating: 2, notes: "" },
  ]);
  const [v20BgPick, setV20BgPick] = useState<string>(V20_BACKGROUND_CATALOG[0].name);
  const [v20Merits, setV20Merits] = useState<V20NamedTrait[]>([]);
  const [v20Flaws, setV20Flaws] = useState<V20NamedTrait[]>([]);

  const v20Draft = useRitualDraft(isV20 ? creationDraftKey("vtm_v20", campaign.id, userId) : null, {
    isPrivate: draftField(isPrivate, setPrivate),
    step: draftStep(step, setStep, V20_STEPS.length),
    mode: draftField(mode, value => setMode(value === "quick" ? "quick" : "guided")),
    name: draftField(name, setName),
    playerName: draftField(playerName, setPlayerName),
    avatarUrl: draftField(avatarUrl, setAvatarUrl),
    concept: draftField(concept, setConcept),
    sire: draftField(sire, setSire),
    clan: draftField(clan, setClan),
    generation: draftField(generation, setGeneration),
    allowHouseRules: draftField(allowHouseRules, value => setAllowHouseRules(isStoryteller && value)),
    v20Nature: draftField(v20Nature, setV20Nature),
    v20Demeanor: draftField(v20Demeanor, setV20Demeanor),
    v20AttrPrio: draftField(v20AttrPrio, setV20AttrPrio),
    v20Attrs: draftField(v20Attrs, setV20Attrs),
    v20AbPrio: draftField(v20AbPrio, setV20AbPrio),
    v20BonusAttributes: draftField(v20BonusAttributes, setV20BonusAttributes),
    v20BonusHumanity: draftField(v20BonusHumanity, setV20BonusHumanity),
    v20BonusWillpower: draftField(v20BonusWillpower, setV20BonusWillpower),
    v20BonusAbilities: draftField(v20BonusAbilities, setV20BonusAbilities),
    v20Abilities: draftField(v20Abilities, setV20Abilities),
    v20Virtues: draftField(v20Virtues, setV20Virtues),
    v20Disciplines: draftField(v20Disciplines, setV20Disciplines),
    v20AddDiscName: draftField(v20AddDiscName, setV20AddDiscName),
    v20Backgrounds: draftField(v20Backgrounds, setV20Backgrounds),
    v20BgPick: draftField(v20BgPick, setV20BgPick),
    v20Merits: draftField(v20Merits, setV20Merits),
    v20Flaws: draftField(v20Flaws, setV20Flaws),
  });
  const draft = useRitualDraft(!isV20 && presentation === "page"
    ? `chronicle:v5-ritual:v1:${campaign.id}:${userId}`
    : null, {
    isPrivate: draftField(isPrivate, setPrivate),
    mode: draftField(mode, setMode),
    scene: draftField(scene, value => { if ([0, 1, 2].includes(value)) setScene(value); }),
    xerox: draftField(xerox, setXerox),
    street: draftField(street, setStreet),
    step: draftField(step, value => setStep(clamp(Math.trunc(value), 0, V5_STEPS.length - 1))),
    name: draftField(name, setName),
    playerName: draftField(playerName, setPlayerName),
    avatarUrl: draftField(avatarUrl, setAvatarUrl),
    concept: draftField(concept, setConcept),
    embrace: draftField(embrace, setEmbrace),
    embraceMemory: draftField(embraceMemory, setEmbraceMemory),
    sire: draftField(sire, setSire),
    sireClan: draftField(sireClan, setSireClan),
    sireFeeling: draftField(sireFeeling, setSireFeeling),
    deathMark: draftField(deathMark, setDeathMark),
    clan: draftField(clan, setClan),
    generation: draftField(generation, setGeneration),
    bloodPotency: draftField(bloodPotency, setBloodPotency),
    ambition: draftField(ambition, setAmbition),
    desire: draftField(desire, setDesire),
    v5Attrs: draftField(v5Attrs, setV5Attrs),
    skillSpread: draftField(skillSpread, setSkillSpread),
    v5Skills: draftField(v5Skills, setV5Skills),
    v5Specialties: draftField(v5Specialties, setV5Specialties),
    clanCandidate: draftField(clanCandidate, setClanCandidate),
    browseClan: draftField(browseClan, setBrowseClan),
    predatorName: draftField(predatorName, setPredatorName),
    predatorSpecIdx: draftField(predatorSpecIdx, setPredatorSpecIdx),
    predatorDiscIdx: draftField(predatorDiscIdx, setPredatorDiscIdx),
    contacts: draftField(contacts, setContacts),
    predatorPower: draftField(predatorPower, setPredatorPower),
    hunt: draftField(hunt, setHunt),
    v5Disciplines: draftField(v5Disciplines, setV5Disciplines),
    v5Advantages: draftField(v5Advantages, updatePurchases),
    v5Touchstones: draftField(v5Touchstones, setV5Touchstones),
    age: draftField(age, setAge),
    fledglingHumanityBonus: draftField(fledglingHumanityBonus, setFledglingHumanityBonus),
    thinBloodTraits: draftField(thinBloodTraits, setThinBloodTraits),
    faction: draftField(faction, setFaction),
    sect: draftField(sect, setSect),
    status: draftField(status, setStatus),
    sealedSect: draftField(sealedSect, setSealedSect),
    portalPhase: draftField(portalPhase, setPortalPhase),
    relicName: draftField(relicName,setRelicName),
    havenResidents: draftField(havenResidents,setResidents),
    inventorySlots: draftField(inventorySlots, setInventorySlots),
    havenName: draftField(havenName, setHavenName),
    havenSite: draftField(havenSite, setHavenSite),
    savedWeb: draftField(savedWeb, setSavedWeb),
    tenets: draftField(tenets, setTenets),
    allowHouseRules: draftField(allowHouseRules, value => setAllowHouseRules(isStoryteller && value)),
  });

  const { homebrewItems } = useWizardCatalog({
    campaignId: campaign.id,
    system,
    isStoryteller,
    allowPlayerHomebrew: campaign.allowPlayerHomebrew,
  });

  useEffect(() => {
    if (!open || isV20 || presentation === "page") return;
    setAwakening(false);
    submitLock.current = false;
    setMode(initialMode);
    setStep(0); setScene(0); setXerox(false); setStreet(true);
    setPlayerName(defaultPlayerName);
    setGeneration(13); setAge("Neófito");
    setFledglingHumanityBonus(false);
    setBloodPotency(1);
    const initialClan=isV20 || initialMode==="quick" ? "Brujah" : "";
    setClan(initialClan); setClanCandidate(initialClan || "Brujah"); setBrowseClan(true); setV5Disciplines([]);
    setPredatorName(""); setPredatorPower(undefined);
    setHunt(initialHunt);
  }, [open, initialMode, defaultPlayerName, isV20, presentation]);

  // Homebrew integrations
  const homebrewClans = useMemo(
    () => homebrewItems.filter((item) => /cl[ãa]/i.test(item.categoria)),
    [homebrewItems]
  );
  const homebrewPredators = useMemo(
    () => homebrewItems.filter((item) => /predador/i.test(item.categoria)),
    [homebrewItems]
  );
  const homebrewPowers = useMemo(
    () => homebrewItems.filter((item) => /disciplina|ritual/i.test(item.categoria)),
    [homebrewItems]
  );
  const homebrewAdvantages = useMemo(
    () =>
      homebrewItems.filter((item) =>
        /antecedente|loresheet|vantagem|qualidade|defeito/i.test(item.categoria)
      ),
    [homebrewItems]
  );

  // Derived V5 data
  const v5ClanOptions = useMemo(() => {
    const official = V5_CLAN_COMPENDIUM.map((c) => ({ ...c, origem: "oficial" as const }));
    const hb = homebrewClans.map((item) => ({
      name: item.nome,
      summary: item.subcategoria || "Clã Homebrew",
      disciplines: item.tags.slice(0, 3).length > 0 ? item.tags.slice(0, 3) : ["Livre"],
      bane: item.descricao || "Perdição customizada da campanha.",
      compulsion: item.prerequisitos || "Compulsão definida pelo Narrador.",
      sampleConcepts: [] as string[],
      origem: "homebrew" as const,
    }));
    return [...hb, ...official];
  }, [homebrewClans]);

  const v5ClanInfo = useMemo(
    () => v5ClanOptions.find((c) => c.name === clan) ?? v5ClanOptions[0],
    [v5ClanOptions, clan]
  );

  const v5PredatorOptions = useMemo(() => {
    const official = V5_PREDATOR_COMPENDIUM.map((p) => ({ ...p, origem: "oficial" as const }));
    const hb = homebrewPredators.map((item) => ({
      name: item.nome,
      summary: item.descricao || "Tipo de predador homebrew.",
      specialtyOptions: [{ skill: "streetwise" as SkillKey, label: item.subcategoria || "Caça" }],
      disciplineOptions: item.tags.length > 0 ? item.tags : ["Potência"],
      grantsAdvantages: [],
      humanityDelta: 0,
      bloodPotencyDelta: 0,
      origem: "homebrew" as const,
    }));
    return [...hb, ...official];
  }, [homebrewPredators]);

  const selectedPredator = useMemo(
    () => v5PredatorOptions.find((p) => p.name === predatorName) ?? {name:"",summary:"",grantsAdvantages:[],disciplineOptions:[],specialtyOptions:[],humanityDelta:0,bloodPotencyDelta:0},
    [v5PredatorOptions, predatorName]
  );

  const v5Predator=selectedPredator.name==="Extorsionário" ? {...selectedPredator,grantsAdvantages:[...selectedPredator.grantsAdvantages,...[["Contatos",contacts],["Recursos",3-contacts]].map(([name,dots])=>({name:String(name),dots:Number(dots),type:"background" as const,description:"Rede da predação"})).filter(a=>a.dots>0)]}:selectedPredator;
  const isThinBloodV5 = !isV20 && clan === "Sangue-Ralo";
  const isFledglingV5 = !isV20 && age === "Recém-abraçado";
  const canChoosePredator = !isV20 && !isThinBloodV5 && !isFledglingV5;
  const baseHumanity = 7 - Number(ancilla) + Number(isFledglingV5 && isStoryteller && fledglingHumanityBonus);
  const inheritedAdvantages: Advantage[] = !canChoosePredator ? [] : v5Predator.grantsAdvantages.map((g, i) => ({
    ...g, id: "predator:" + v5Predator.name + ":" + i,
    description: g.description + " (Predador: " + v5Predator.name + ")",
  }));
  const havenDots = v5Advantages.find(a => a.name === "Refúgio")?.dots ?? 0;
  if (portalPhase === "sealed" && sealedSect !== sect) setSealedSect(sect);
  const webSources = sources(
    sire, sireClan, sealedSect, [...inheritedAdvantages, ...v5Advantages], v5Touchstones,
    sireFeeling, embrace ? embraceMemory : "",
  );
  const sourceVersion = JSON.stringify(webSources);
  const [lastSources,setLastSources] = useState("");
  const bloodWeb = syncWeb(savedWeb, webSources);
  const unnamedLinks = bloodWeb.nodes.filter(n => !n.name.trim()).length;
  if (lastSources !== sourceVersion) {
    setLastSources(sourceVersion);
    setSavedWeb(bloodWeb);
  }
  function changeSireFeeling(feeling: SireFeeling | "") {
    setSireFeeling(feeling);
    setSavedWeb({
      ...bloodWeb,
      nodes: bloodWeb.nodes.map(node => node.sourceKey === "source:sire"
        ? { ...node, status: sireStatus(feeling) }
        : node),
    });
  }

  const havenPlan = resolveHavenPlan(havenDots, havenSite);

  function changeHaven(name: string, dots: number) {
    setV5Advantages(old => setHavenPurchase(old, name, dots));
  }
  function loreRestriction(sheet: string) {
    if (allowHouseRules) return "";
    if (loreClans[sheet] && loreClans[sheet] !== clan) return "Requer clã " + loreClans[sheet];
    if (v5Advantages.some(a => a.type === "loresheet" && a.name !== sheet)) return "Outra folha já escolhida";
    return "";
  }
  const chosenPredatorDiscipline =
    canChoosePredator
      ? (v5Predator?.disciplineOptions[predatorDiscIdx] ?? null)
      : null;

  const humanity = clamp(baseHumanity + (canChoosePredator ? v5Predator.humanityDelta : 0), 0, 10);
  const disciplinesWithHunt = useMemo(()=>{
    if (!chosenPredatorDiscipline) return v5Disciplines;
    const base = v5Disciplines.find(d=>d.name===chosenPredatorDiscipline);
    const combined = base ?? {id:"predator:"+chosenPredatorDiscipline,name:chosenPredatorDiscipline,level:0,powers:[]};
    const powers = predatorPower ? [...combined.powers,predatorPower] : combined.powers;
    return [...v5Disciplines.filter(d=>d!==base),{...combined,powers}];
  },[v5Disciplines,chosenPredatorDiscipline,predatorPower]);
  const inspectedHunt = v5PredatorOptions.find(p=>p.name===hunt.name);
  const huntDiscipline = inspectedHunt?.disciplineOptions[hunt.disc];
  const huntBase = v5Disciplines.find(d=>d.name===huntDiscipline);
  function powersFor(discipline:string,max:number,used:SlotPower[] = []) {
    const levels = v5Disciplines.map(d=>({...d,level:d.name===discipline ? Math.max(max,d.level) : d.level}));
    const official = getV5PowersByDiscipline(discipline).filter(p=>!getV5PowerRequirementIssues(p,levels).length).map(p=>({
      id:p.id,name:p.name,level:p.level,cost:p.cost,dicePool:p.dicePool,description:[p.amalgam,p.summary].filter(Boolean).join(" · ")
    }));
    const custom = homebrewPowers.filter(p=>p.subcategoria.toLowerCase().includes(discipline.toLowerCase()) ||
      p.tags.some(t=>t.toLowerCase()===discipline.toLowerCase())).map(p=>({
        id:p.id,name:p.nome,level:parseInt(p.nivelOuCirculo)||1,description:p.descricao,dicePool:"",
        cost:p.custos.map(c=>c.quantidade+" "+c.recurso).join(" · ")
      }));
    return [...official,...custom].filter(p=>p.level<=max && !used.some(other=>other.name===p.name));
  }
  const huntPowers = huntDiscipline ? powersFor(huntDiscipline,(huntBase?.level??0)+1,huntBase?.powers) : [];
  const huntReady = Boolean(inspectedHunt?.specialtyOptions[hunt.spec] && hunt.power && huntPowers.some(p=>p.name===hunt.power?.name));
  const huntPending = !predatorName || hunt.name!==predatorName || hunt.spec!==predatorSpecIdx ||
    hunt.disc!==predatorDiscIdx || hunt.contacts!==contacts || hunt.power?.name!==predatorPower?.name;
  const remainingPowers = Math.max(0,3-v5Disciplines.reduce((total,d)=>total+d.powers.length,0));
  function confirmHunt() {
    if (huntConfirmed || !huntReady || !inspectedHunt) return;
    setHumanityChange(clamp(baseHumanity + inspectedHunt.humanityDelta, 0, 10) - humanity);
    setPredatorName(hunt.name); setPredatorDiscIdx(hunt.disc); setPredatorSpecIdx(hunt.spec);
    setContacts(hunt.contacts); setPredatorPower(hunt.power);
    if (!street || document.querySelector('[data-fx="off"] .ritual-studio') || window.matchMedia("(prefers-reduced-motion: reduce)").matches) setStep(3);
    else setHuntConfirmed(true);
  }
  const predatorSpecialty = canChoosePredator && predatorName
    ? v5Predator.specialtyOptions[predatorSpecIdx] ?? v5Predator.specialtyOptions[0]
    : undefined;
  const predatorSkillBenefit = resolveV5PredatorSpecialty(v5Skills, predatorSpecialty);
  const predatorSkillBenefitLabel = predatorSkillBenefit && (predatorSkillBenefit.kind === "dot"
    ? "+1 ponto em " + specialtySkillLabel(predatorSkillBenefit.skill)
    : predatorSkillBenefit.label.includes("(") ? predatorSkillBenefit.label
      : specialtySkillLabel(predatorSkillBenefit.skill) + " · " + predatorSkillBenefit.label);
  const v5CreationValidation = useMemo(
    () =>
      validateV5Creation({
        clan,
        clanDisciplines: v5ClanInfo?.disciplines ?? [],
        generation,
        bloodPotency,
        attributes: v5Attrs,
        skillSpread,
        skills: v5Skills,
        specialties: v5Specialties,
        predatorSpecialty,
        predatorDiscipline: chosenPredatorDiscipline,
        disciplines: disciplinesWithHunt,
        advantages: v5Advantages,
        politicalStatus: status,
        pactSealed: portalPhase === "sealed",
        touchstones: v5Touchstones,
        ancilla, thinBloodTraits,
      }),
    [
      clan,
      v5ClanInfo,
      generation,
      bloodPotency,
      v5Attrs,
      skillSpread,
      v5Skills,
      v5Specialties,
      predatorSpecialty,
      chosenPredatorDiscipline,
      disciplinesWithHunt,
      v5Advantages,
      v5Touchstones, ancilla, thinBloodTraits, status, portalPhase,
    ]
  );

  // Derived V20 data
  const v20ClanOptions = useMemo(() => {
    const official = V20_CLANS.map((c) => ({ ...c, origem: "oficial" as const }));
    const hb = homebrewClans.map((item) => ({
      name: item.nome,
      nickname: item.subcategoria || "Homebrew",
      disciplines: item.tags.slice(0, 3).length > 0 ? item.tags.slice(0, 3) : ["Livre"],
      weakness: item.descricao || "Fraqueza customizada da campanha.",
      origem: "homebrew" as const,
    }));
    return [...hb, ...official];
  }, [homebrewClans]);

  const v20ClanInfo = useMemo(
    () => v20ClanOptions.find((c) => c.name === clan) ?? v20ClanOptions[1] ?? v20ClanOptions[0],
    [v20ClanOptions, clan]
  );
  const isNosferatuV20 = isV20 && clan === "Nosferatu";

  const v20AttrSpent = useMemo(() => {
    const sumCat = (cat: "physical" | "social" | "mental") =>
      V20_ATTRIBUTES.filter((a) => a.category === cat).reduce((acc, a) => {
        if (isNosferatuV20 && a.key === "appearance") return acc;
        return acc + Math.max(0, (v20Attrs[a.key] ?? 1) - 1);
      }, 0);
    return { a: sumCat("physical"), b: sumCat("social"), c: sumCat("mental") };
  }, [v20Attrs, isNosferatuV20]);

  const v20AttrValidation = useMemo(
    () =>
      validateV20Priorities(
        v20AttrSpent,
        { a: v20AttrPrio.physical, b: v20AttrPrio.social, c: v20AttrPrio.mental },
        [7, 5, 3]
      ),
    [v20AttrSpent, v20AttrPrio]
  );

  const v20AbSpent = useMemo(() => {
    const sumCat = (cat: "talents" | "skills" | "knowledges") =>
      V20_ABILITIES.filter((ab) => ab.category === cat).reduce(
        (acc, ab) => acc + (v20Abilities[ab.key] ?? 0),
        0
      );
    return { a: sumCat("talents"), b: sumCat("skills"), c: sumCat("knowledges") };
  }, [v20Abilities]);

  const v20AbValidation = useMemo(
    () =>
      validateV20Priorities(
        v20AbSpent,
        { a: v20AbPrio.talents, b: v20AbPrio.skills, c: v20AbPrio.knowledges },
        [13, 9, 5]
      ),
    [v20AbSpent, v20AbPrio]
  );

  const v20GenBgRating = useMemo(
    () => v20Backgrounds.find((b) => b.name === "Geração")?.rating ?? 0,
    [v20Backgrounds]
  );
  const v20EffectiveGeneration = clamp(generation - v20GenBgRating, 4, 15);
  const v20GenRules = getV20GenerationRules(v20EffectiveGeneration);

  const v20CreationValidation = useMemo(
    () =>
      validateV20Creation({
        clan,
        clanDisciplines: v20ClanInfo?.disciplines ?? [],
        attrPrio: v20AttrPrio,
        attributes: v20Attrs,
        abPrio: v20AbPrio,
        abilities: v20Abilities,
        bonusAttributes: strict ? v20BonusAttributes : undefined,
        bonusAbilities: strict ? v20BonusAbilities : undefined,
        bonusHumanity: strict ? v20BonusHumanity : 0,
        bonusWillpower: strict ? v20BonusWillpower : 0,
        disciplines: v20Disciplines,
        virtues: v20Virtues,
        backgrounds: v20Backgrounds,
        merits: v20Merits,
        flaws: v20Flaws,
      }),
    [
      clan,
      v20ClanInfo,
      v20AttrPrio,
      v20Attrs,
      v20AbPrio,
      v20Abilities,
      strict,
      v20BonusAttributes,
      v20BonusAbilities,
      v20BonusHumanity,
      v20BonusWillpower,
      v20Disciplines,
      v20Virtues,
      v20Backgrounds,
      v20Merits,
      v20Flaws,
    ]
  );

  const stepErrors = {...v5CreationValidation.stepErrors};
  if (!isV20 && stepErrors.identidade) {
    // The clan confirmation resolves generation mismatches (including thin blood).
    stepErrors.cla = [...stepErrors.identidade, ...(stepErrors.cla ?? [])];
    delete stepErrors.identidade;
  }
  if(!name.trim()) stepErrors.identidade=["Dê um nome ao personagem.",...(stepErrors.identidade??[])];
  if(!clan) stepErrors.cla=["Consagre seu clã.",...(stepErrors.cla??[])];
  if(canChoosePredator && (!predatorName || !predatorPower || huntPending))
    stepErrors.predador=["Confirme a predação, a especialidade e o poder."];
  if(clanCandidate!==clan) stepErrors.cla=["Confirme o clã inspecionado.",...(stepErrors.cla??[])];
  const errors=Object.values(stepErrors).flat();
  const activeValidation = isV20 ? v20CreationValidation : {...v5CreationValidation,stepErrors,errors,isValid:errors.length===0};

  const handleSelectV5Clan = (nextClan: string) => {
    setClan(nextClan); setClanCandidate(nextClan);
    if (nextClan === "Sangue-Ralo") {
      setAge("Sangue-Ralo");
      setGeneration(generation>=14?generation:14);
      setBloodPotency(0);
      setV5Disciplines([]);
      return;
    }
    if (generation > 13) {
      setAge("Neófito");
      setGeneration(13);
      setBloodPotency(1);
    }
  };
  const clanDiscOptions = (name:string) => {
    const list = v5ClanOptions.find(c=>c.name===name)?.disciplines ?? [];
    return name==="Sangue-Ralo" ? [] : list.includes("Livre") ? V5_DISCIPLINES.filter(n=>n!=="Alquimia Sangue-Ralo") : list;
  };
  function updateDisciplines(next:Discipline[]) {
    setV5Disciplines(next);
    const valid = (power:SlotPower|undefined,disc:string|undefined|null) => {
      const base = next.find(d=>d.name===disc);
      return !power || (power.level<=(base?.level??0)+1 && !base?.powers.some(p=>p.name===power.name));
    };
    if (!valid(predatorPower,chosenPredatorDiscipline)) {
      setPredatorPower(undefined);
      pushToast({title:"Escolha outro poder da caça",description:predatorPower?.name,variant:"error"});
    }
    if (!valid(hunt.power,huntDiscipline)) setHunt({...hunt,power:undefined});
  }
  function confirmClan() {
    setConsecrating(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setBrowseClan(false);
    handleSelectV5Clan(clanCandidate);
    window.requestAnimationFrame(()=>firstDiscipline.current?.focus({preventScroll:true}));
    updateDisciplines(v5Disciplines.filter(d=>clanDiscOptions(clanCandidate).includes(d.name)));
    if(clanCandidate==="Sangue-Ralo") {
      setPredatorName(""); setPredatorPower(undefined); setPredatorSpecIdx(-1); setPredatorDiscIdx(-1);
      setHunt(initialHunt);
    }
  }

  const renderV20Bonus = (label: string, base: number, dots: number, cost: number, onChange: (dots: number) => void, max = 5) => {
    const maxExtra = Math.max(0, max - base);
    if (maxExtra === 0) return null;
    return (
      <div className="flex flex-wrap items-center gap-1" role="group" aria-label={`Pontos de Bônus para ${label}`}>
        {Array.from({ length: maxExtra }, (_, index) => index + 1).map((bonus) => {
          const active = dots === bonus;
          return (
            <button
              key={bonus}
              type="button"
              aria-pressed={active}
              title={`Elevar ${label} para ${base + bonus}● (${bonus * cost} pts)`}
              onClick={() => onChange(active ? 0 : bonus)}
              className={cn(
                "font-mono-num rounded border px-1.5 py-0.5 text-[10px] font-semibold transition",
                active
                  ? "border-amber-400 bg-amber-500/25 text-amber-100"
                  : "border-white/15 bg-black/40 text-[var(--text-muted)] hover:border-amber-400/50 hover:text-[var(--text-primary)]"
              )}
            >
              +{bonus} ({bonus * cost}p)
            </button>
          );
        })}
      </div>
    );
  };
  const v20BaseHumanity = clamp(v20Virtues.conscience + v20Virtues.selfControl, 0, 10);
  const v20StartingHumanity = clamp(v20BaseHumanity + (strict ? v20BonusHumanity : 0), 0, 10);
  const v20StartingWillpower = clamp(v20Virtues.courage + (strict ? v20BonusWillpower : 0), 1, 10);
  const v20BonusRemaining = v20CreationValidation.maxMeritsAllowed -
    v20CreationValidation.meritsTotal - v20CreationValidation.freebieTraitCost;

  const handleSelectV20Clan = (nextClan: string) => {
    setClan(nextClan);
    if (nextClan === "Nosferatu") {
      setV20Attrs((prev) => ({ ...prev, appearance: 0 }));
      setV20BonusAttributes((prev) => ({ ...prev, appearance: 0 }));
    } else if (v20Attrs.appearance === 0) {
      setV20Attrs((prev) => ({ ...prev, appearance: 1 }));
    }
    const info = v20ClanOptions.find((c) => c.name === nextClan);
    if (info && info.disciplines[0] !== "Livre") {
      const next: Discipline[] = info.disciplines.slice(0, 2).map((d, idx) => ({
        id: makeId(),
        name: d,
        level: idx === 0 ? 2 : 1,
        powers: [],
      }));
      setV20Disciplines(next);
    }
  };

  const toggleV20Power = (discId: string, powerName: string, level: number, summary: string) => {
    setV20Disciplines((prev) =>
      prev.map((d) => {
        if (d.id !== discId) return d;
        const exists = d.powers.some((p) => p.name === powerName);
        if (exists) {
          return { ...d, powers: d.powers.filter((p) => p.name !== powerName) };
        }
        return {
          ...d,
          powers: [
            ...d.powers,
            {
              id: makeId(),
              name: powerName,
              level,
              cost: "",
              dicePool: "",
              description: summary,
            },
          ],
        };
      })
    );
  };

  function finishCreation(id: string, awakened = false) {
    if (isV20) v20Draft.clear();
    else draft.clear();
    if (presentation === "dialog") onClose();
    onCreated(id, awakened);
  }

  const handleSubmit = async () => {
    if (!name.trim() || submitLock.current || saving || portraitUploading || (strict && !activeValidation.isValid)) return;
    if (!isV20 && mode === "guided" && (!clan || (canChoosePredator && (!predatorName || huntPending)))) return;
    if (!isV20 && mode === "guided" && Object.values(v5Attrs).some(n => n < 1)) return;

    submitLock.current = true;
    setSaving(true);
    try {
      if (mode === "quick") {
        if (!isV20) {
          const quickAttrs = createDefaultAttributes();
          const quickGen = isThinBloodV5 ? 14 : generation > 13 ? 13 : generation;
          const quickBp = isThinBloodV5
            ? 0
            : (V5_GENERATION_PRESETS.find((p) => p.generation === quickGen)?.bloodPotency ?? 1);
          const id = await createCharacter({
            isPrivate,
            campaignId: campaign.id,
            userId,
            name: name.trim(),
            playerName: playerName.trim() || defaultPlayerName,
            clan,
            concept: concept.trim(),
            generation: quickGen,
            system,
            initialCharacter: {
              avatarUrl: avatarUrl || null,
              systemData: embraceData,
              sire: sire.trim(),
              bloodPotency: quickBp,
              predatorType: "",
              healthMax: calcDerivedHealthMax(quickAttrs.stamina),
              willpowerMax: calcDerivedWillpowerMax(quickAttrs.composure, quickAttrs.resolve),
            },
          });
          pushToast({ title: "Ficha criada!", variant: "success" });
          finishCreation(id);
          return;
        } else {
          const defaults = createDefaultV20Data(generation);
          const quickSystemData: V20SystemData = {
            ...defaults,
            bloodPoolCurrent: rollGenericDice(1, 10).total,
            willpowerPerm: defaults.virtues.courage,
            willpowerTemp: defaults.virtues.courage,
            attributes: isNosferatuV20 ? { ...defaults.attributes, appearance: 0 } : defaults.attributes,
            weakness: v20ClanInfo.weakness,
          };
          const id = await createCharacter({
            isPrivate,
            campaignId: campaign.id,
            userId,
            name: name.trim(),
            playerName: playerName.trim() || defaultPlayerName,
            clan,
            concept: concept.trim(),
            generation,
            system,
            initialSystemData: quickSystemData as unknown as Record<string, unknown>,
            initialCharacter: {
              avatarUrl: avatarUrl || null,
            },
          });
          pushToast({ title: "Ficha criada!", variant: "success" });
          finishCreation(id);
          return;
        }
      }

      if (!isV20) {
        const applyPredator = canChoosePredator;
        const finalSkills = { ...v5Skills };
        const finalSpecialties: Specialty[] = [...v5Specialties];
        if (predatorSkillBenefit?.kind === "dot") {
          finalSkills[predatorSkillBenefit.skill] = 1;
        } else if (predatorSkillBenefit &&
          !finalSpecialties.some(spec => matchesV5PredatorSpecialty(spec, predatorSkillBenefit))) {
          finalSpecialties.push({
            id: makeId(),
            skill: predatorSkillBenefit.skill,
            label: predatorSkillBenefit.label,
          });
        }

        const finalDisciplines: Discipline[] = disciplinesWithHunt.map((d) => ({
          ...d,
          powers: [...d.powers],
        }));
        if (chosenPredatorDiscipline) {
          const idx = finalDisciplines.findIndex(
            (d) => d.name.toLowerCase() === chosenPredatorDiscipline.toLowerCase()
          );
          if (idx >= 0) {
            finalDisciplines[idx] = {
              ...finalDisciplines[idx],
              level: Math.min(5, finalDisciplines[idx].level + 1),
            };
          } else {
            finalDisciplines.push({
              id: makeId(),
              name: chosenPredatorDiscipline,
              level: 1,
              powers: [],
            });
          }
        }

        const finalAdvantages: Advantage[] = [...inheritedAdvantages, ...v5Advantages,
          { id: "domain:status", type: "background", name: "Status", dots: status, description: "Reconhecimento no domínio de " + sect },
        ];
        const finalBp = clamp(
          bloodPotency + (applyPredator ? (v5Predator.bloodPotencyDelta ?? 0) : 0),
          0,
          10
        );

        const id = await createCharacter({
          isPrivate,
          campaignId: campaign.id,
          userId,
          name: name.trim(),
          playerName: playerName.trim() || defaultPlayerName,
          clan,
          concept: concept.trim(),
          generation,
          system: "vtm_v5",
          initialCharacter: {
            avatarUrl: avatarUrl || null,
            sire: sire.trim(),
            predatorType: applyPredator ? v5Predator.name : "",
            ambition: ambition.trim(),
            desire: desire.trim(),
            bloodPotency: finalBp,
            humanity,
            attributes: v5Attrs,
            skills: finalSkills,
            specialties: finalSpecialties.slice(0, 100),
            disciplines: finalDisciplines.slice(0, 50),
            advantages: finalAdvantages,
            touchstones: v5Touchstones.filter(t=>t.name.trim()),
            xpCurrent: startingXp, xpTotal: startingXp, hunger: 1,
            systemData: {...embraceData, bloodWeb, havenResidents, havenSite: havenPlan?.id ?? "", havenName: havenPlan ? havenName.trim() : "", ...(isThinBloodV5 && {thinBloodTraits}), age, faction, sealedSect, havenModules:havenOptions.filter(o => v5Advantages.some(a => a.id === havenId(o.name))).map(o => o.name), sect, status, crest:clan, tenets:tenets.filter(Boolean)},
            inventory: inventorySlots.flatMap((name,i)=>name ? [{id:makeId(),name:i===2 && relicName.trim()?relicName.trim():name,category:essentials[i][0],quantity:1,notes:(i===2 && relicName.trim()?name+" · ":"")+itemDetails[name]}] : []),
            healthMax: calcDerivedHealthMax(v5Attrs.stamina),
            willpowerMax: calcDerivedWillpowerMax(v5Attrs.composure, v5Attrs.resolve),
          },
        });
        // Only the presentation is skippable. The write has already succeeded.
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
        if (street && !reduced.matches && document.querySelector('.ritual-studio[data-street="on"]:not([data-fx="off"] *)')) {
          await new Promise<void>(resolve => {
            const finish = () => {
              window.clearTimeout(timer);
              reduced.removeEventListener("change", finish);
              skipAwakening.current = null;
              resolve();
            };
            const timer = window.setTimeout(finish, 1200);
            reduced.addEventListener("change", finish);
            skipAwakening.current = finish;
            setAwakening(true);
          });
        }
        finishCreation(id, true);
      } else {
        const defaults = createDefaultV20Data(v20EffectiveGeneration);
        const finalPath = v20StartingHumanity;
        const finalWp = v20StartingWillpower;
        const attributes = { ...v20Attrs };
        const abilities = { ...v20Abilities };
        if (strict) {
          for (const { key } of V20_ATTRIBUTES) attributes[key] += v20BonusAttributes[key] ?? 0;
          for (const { key } of V20_ABILITIES) abilities[key] += v20BonusAbilities[key] ?? 0;
        }
        if (isNosferatuV20) attributes.appearance = 0;
        const systemData: V20SystemData = {
          ...defaults,
          nature: v20Nature,
          demeanor: v20Demeanor,
          attributes,
          abilities,
          bloodPoolCurrent: rollGenericDice(1, 10).total,
          bloodPoolMax: v20GenRules.bloodPoolMax,
          willpowerPerm: finalWp,
          willpowerTemp: finalWp,
          virtues: {
            ...defaults.virtues,
            conscience: clamp(v20Virtues.conscience, 1, 5),
            selfControl: clamp(v20Virtues.selfControl, 1, 5),
            courage: clamp(v20Virtues.courage, 1, 5),
          },
          pathName: "Humanidade",
          pathRating: finalPath,
          backgrounds: v20Backgrounds,
          merits: v20Merits,
          flaws: v20Flaws,
          weakness: v20ClanInfo.weakness,
        };

        const id = await createCharacter({
          isPrivate,
          campaignId: campaign.id,
          userId,
          name: name.trim(),
          playerName: playerName.trim() || defaultPlayerName,
          clan,
          concept: concept.trim(),
          generation: v20EffectiveGeneration,
          system: "vtm_v20",
          initialSystemData: systemData as unknown as Record<string, unknown>,
          initialCharacter: {
            avatarUrl: avatarUrl || null,
            sire: sire.trim(),
            predatorType: "",
            humanity: finalPath,
            willpowerMax: finalWp,
            healthMax: 7,
            disciplines: v20Disciplines.slice(0, 50),
          },
        });
        pushToast({ title: `${name.trim()} entrou na crônica!`, variant: "success" });
        finishCreation(id);
      }
    } catch (err) {
      submitLock.current = false;
      setAwakening(false);
      pushToast({
        title: "Erro ao criar ficha",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const embracePicker = (
    <>
      <EmbraceEchoes embrace={embrace} memory={embraceMemory} onEmbrace={setEmbrace} onMemory={setEmbraceMemory} />
      <EmbraceLineage campaignId={campaign.id} clans={v5ClanOptions} sire={sire} sireClan={sireClan}
        onName={setSire} onClan={setSireClan} feeling={sireFeeling} onFeeling={changeSireFeeling} />
    </>
  );

  function changeGeneration(next: number, selectedAge = age) {
    const matchesGeneration = (option: typeof bloodAges[number]) => option.generations.some(value => value === next);
    const selected = bloodAges.find(option => option.name === selectedAge && matchesGeneration(option))
      ?? bloodAges.find(option => option.name === "Neófito" && matchesGeneration(option))
      ?? bloodAges.find(matchesGeneration);
    if (!selected) return;
    setAge(selected.name);
    setGeneration(next);
    const preset = V5_GENERATION_PRESETS.find(option => option.generation === next);
    setBloodPotency(preset?.bloodPotency ?? 1);
    const thinBlood = selected.name === "Sangue-Ralo";
    if ((clan && thinBlood !== isThinBloodV5) || (!clan && (thinBlood || clanCandidate === "Sangue-Ralo"))) {
      setClanCandidate(thinBlood ? "Sangue-Ralo" : "Brujah");
    }
  }

  function adjustBudget(row:Advantage) {
    if (row.name==="Refúgio") {setPurchaseTab("refugio");setStep(5);}
    else if (row.id.startsWith("haven:")) changeHaven(row.id.slice(6),0);
    else setV5Advantages(old=>old.filter(a=>a.id!==row.id));
  }
  function canSpend(delta: number, flaw = false) {
    const used = flaw ? v5CreationValidation.flawDots : v5CreationValidation.advDots;
    const limit = flaw ? (ancilla ? 4 : 2) : (ancilla ? 9 : 7);
    return delta <= Math.max(0, limit - used);
  }
  function canBuyHaven(name: string, dots: number) {
    const next = setHavenPurchase(v5Advantages, name, dots);
    return withinPurchaseBudget(v5CreationValidation, purchaseTotals(next, status), ancilla);
  }
  const customName = customAdvName.trim();
  const customPaid = customAdvType === "loresheet" ? 0 :
    v5Advantages.find(row => row.name === customName && row.type === customAdvType)?.dots ?? 0;
  const customAllowed = customName === "Refúgio" || canSpend(
    customAdvDots - (customAdvType === "background" && customName === "Status" ? status : customPaid),
    customAdvType === "flaw"
  );
  const excessAdvantages = v5CreationValidation.advDots - (ancilla ? 9 : 7);
  const purchaseBudget = (
    <section className="domain-ledger" aria-label="Orçamento pessoal">
              <h3>Orçamento do personagem</h3><div aria-live="polite"><strong>{v5CreationValidation.advDots} / {ancilla?9:7}</strong>
              <span>Vantagens e Antecedentes</span>{excessAdvantages > 0 && <small className={havenStyles.overBudget}>{excessAdvantages} {excessAdvantages === 1 ? "ponto acima" : "pontos acima"} do limite</small>}</div>
              <div aria-live="polite"><strong>{v5CreationValidation.flawDots} / {ancilla?4:2}</strong><span>Defeitos pessoais</span></div>
              <details className={havenStyles.expenses}><summary>{excessAdvantages > 0 ? "Revisar gastos" : "Ver gastos"} ({v5Advantages.length + Number(status > 1)})</summary><div className="ritual-budget-chips">{status>1 && <button className="btn-ghost-glass" type="button" onClick={()=>setStatus(1)}>Status · {status-1} ×</button>}
              {v5Advantages.map(a=><button className="btn-ghost-glass" type="button" key={a.id} aria-label={(a.name==="Refúgio"?"Ajustar ":"Remover ")+a.name+" · "+a.dots}
                onClick={()=>adjustBudget(a)}>{a.name} · {a.dots} {a.name==="Refúgio"?"↗":"×"}</button>)}</div></details>
            </section>
  );

  const potency = clamp(bloodPotency + (canChoosePredator ? (v5Predator.bloodPotencyDelta ?? 0) : 0),0,10);
  const allocating = !isV20 && mode === "guided" && (step === 3 || step === 4);
  const preview = v5AllocationPreview(v5Attrs);
  const previewWill = allocating ? preview.willpower : calcDerivedWillpowerMax(v5Attrs.composure, v5Attrs.resolve);
  const vampireLivePreview = (
    <div className="space-y-3 text-xs">
      {!isV20 && <div className="ticket-id">
        <PosterArt avatar={avatarUrl} xerox name={name}/>
        <strong>{name || "Sem nome"}</strong>
        {concept && <p>{concept}</p>}
        {clan && <b key={clan} data-clan={clan} className="ticket-clan v5-change">{clan}</b>}
        <div><span key={generation} className="v5-change">{generation}ª</span> • <span key={age} className="v5-change">{age}</span> • <span key={"pb"+potency} className="v5-change">PB {potency}</span></div>
        <div>Fome 1/5 • 0 Manchas</div>
        {allocating && (step === 3
          ? <span className="v5-change" key={JSON.stringify(v5Attrs)}>{Object.values(v5Attrs).filter(Boolean).length}/9 atributos</span>
          : <div>
            <span className="v5-change" key={JSON.stringify(v5Skills)}>{Object.values(v5Skills).filter(Boolean).length} treinadas</span> • {" "}
            <span className="v5-change" key={JSON.stringify(v5Specialties)}>{v5Specialties.filter(s => s.label.trim()).length + Number(predatorSkillBenefit?.kind === "specialty")} especializações</span>
          </div>)}
        {(sire || sireClan || embrace || deathMark || (step===6 && unnamedLinks>0)) && <details>
          <summary>Noite do Abraço</summary>
          {step===6 && unnamedLinks>0 && <p>{unnamedLinks} vínculos sem nome na teia</p>}
          {(sire || sireClan) && <p>Senhor · {sire || "Desconhecido"}{sireClan && " · " + sireClan}</p>}
          {embrace && <p>Abraço · {embrace}</p>}
          {deathMark.trim() && <p>Marca da Morte · {deathMark.trim()}</p>}
        </details>}
      </div>}
      {isV20 && <div className="studio-identity flex items-center gap-3">
        {avatarUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={avatarUrl}
            alt={name || "Personagem"}
            className="h-14 w-14 shrink-0 rounded-xl border border-amber-500/35 object-cover"
          />
        ) : (
          <ClanCrestBadge clanName={clan} size="lg" />
        )}
        <div className="min-w-0">
          <p className="truncate font-display text-base font-bold text-amber-100">
            {name.trim() || "Neófito Sem Nome"}
          </p>
          <p className="truncate text-[11px] text-amber-300/85">
            {clan} · {isV20 ? `${v20EffectiveGeneration}ª Ger.` : `${generation}ª Ger.`}
          </p>
          {concept.trim() ? (
            <p className="truncate text-[11px] text-[var(--text-muted)]">{concept.trim()}</p>
          ) : null}
        </div>
      </div>}

      <div className="ticket-stats grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-black/35 p-2 text-center">
        <div>
          <p className="text-[10px] text-[var(--text-muted)]">Vitalidade</p>
          <p key={isV20 ? statPulse.health : preview.health} className={cn("font-mono font-bold text-red-300", statPulse.health > 0 && "effigy-stat-pulse")}>
            {isV20 ? 7 : preview.health}
          </p>
        </div>
        <div>
          <p className="text-[10px] text-[var(--text-muted)]">{isV20 ? "Força de Vont." : "Vontade"}</p>
          <p key={isV20 ? statPulse.willpower : previewWill} className={cn("font-mono font-bold text-amber-200", statPulse.willpower > 0 && "effigy-stat-pulse")}>
            {isV20
              ? v20StartingWillpower
              : previewWill}
          </p>
        </div>
        <div>
          <p className="text-[10px] text-[var(--text-muted)]">Humanidade</p>
          <p key={humanity} className="font-mono font-bold text-sky-200" data-humanity-change={humanityChange ? (humanityChange > 0 ? "gain" : "loss") : undefined}>
            {isV20
              ? v20StartingHumanity
              : humanity}
            {!!humanityChange && <small className="vitae-delta">{humanityChange > 0 ? "+" : ""}{humanityChange}</small>}
          </p>
        </div>
      </div>

      {canChoosePredator && predatorName ? (
        <div className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-[11px]">
          <span className="text-[var(--text-muted)]">Predador: </span>
          <span key={predatorName} className="v5-change font-semibold text-amber-200">{v5Predator.name}</span>
        </div>
      ) : null}

      {(isV20 || disciplinesWithHunt.length>0) && <div className="space-y-1">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Disciplinas
        </p>
        <div className="flex flex-wrap gap-1.5">
          {(isV20 ? v20Disciplines : disciplinesWithHunt).map((d) => {
            const discSrc = getDisciplineSymbolSrc(d.name);
            return (
              <span
                key={d.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/35 bg-red-950/35 px-2 py-1 text-[11px] text-amber-100"
              >
                {!isV20 ? <Droplet size={14} aria-hidden="true"/> : discSrc ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={discSrc} alt={d.name} className="h-4 w-4 object-contain" />
                ) : null}
                {d.name} {d.level + Number(!isV20 && d.name===chosenPredatorDiscipline)}
              </span>
            );
          })}
        </div>
      </div>}
    </div>
  );

  const pendingProfile = V5_SKILL_SPREADS.find(profile => profile.id === profileToConfirm);
  const pendingSkills = pendingProfile && fitSkillSpread(SKILLS, pendingProfile.targets, v5Skills);
  const affectedSkills = pendingSkills ? SKILLS.filter(({ key }) => v5Skills[key] > pendingSkills[key]) : [];

  const currentProfile = V5_SKILL_SPREADS.find(profile => profile.id === skillSpread) ?? V5_SKILL_SPREADS[1];
  const pendingSpecialties = V5_FREE_SPECIALTY_SKILLS.filter(key =>
    v5Skills[key] > 0 && !hasRequiredSpecialty(v5Specialties, key),
  ).length + Number(!v5Specialties.some(specialty =>
    specialty.id === "livre" && specialty.label.trim() && v5Skills[specialty.skill] > 0,
  ));

  function showSpecialtyTarget(id: string) {
    const target = document.getElementById(id);
    target?.scrollIntoView({block:"center",behavior:"instant"});
    target?.focus({preventScroll:true});
  }

  function selectSkillProfile(profile: (typeof V5_SKILL_SPREADS)[number]) {
    if (profile.id === skillSpread) {
      return;
    }
    const fitted = allowHouseRules ? v5Skills : fitSkillSpread(SKILLS, profile.targets, v5Skills);
    if (SKILLS.some(({ key }) => fitted[key] < v5Skills[key])) {
      setProfileToConfirm(profile.id);
      profileDialog.current?.showModal();
      return;
    }
    setProfileToRestore(undefined);
    setSkillSpread(profile.id);
  }

  function confirmSkillProfile() {
    if (!pendingProfile || !pendingSkills) return;
    setProfileToRestore({ id: skillSpread, skills: v5Skills, specialties: v5Specialties });
    setSkillSpread(pendingProfile.id);
    setV5Skills(pendingSkills);
    setV5Specialties(v5Specialties.filter(specialty => pendingSkills[specialty.skill] > 0));
    profileDialog.current?.close();
  }

  function undoSkillProfile() {
    if (!profileToRestore) return;
    setSkillSpread(profileToRestore.id);
    setV5Skills(profileToRestore.skills);
    setV5Specialties(profileToRestore.specialties);
    setProfileToRestore(undefined);
  }

  const profileNotes = {
    jack_of_all_trades: "Sabe um pouco de tudo — nunca fica de mão abanando num perrengue.",
    balanced: "Pé no chão na rua, firme onde importa.",
    specialist: "Poucos truques, mas ninguém te vence no seu terreno.",
  };
  const skillProfileSummary = (
    <section className="press-profiles">
      <div role="group" aria-label="Perfil de distribuição das perícias">
        {V5_SKILL_SPREADS.map(spread => {
          const Icon = skillSpreadIcons[spread.id];
          return <button key={spread.id} type="button" aria-pressed={skillSpread === spread.id}
            onClick={() => selectSkillProfile(spread)}>
            <Icon aria-hidden="true"/>
            <strong>{spread.id === "jack_of_all_trades" ? "Pau pra Toda Obra" : spread.label}</strong>
            <small>{formatSkillSpread(spread.targets)}</small>
            {skillSpread === spread.id && <b>✓ Ativa</b>}
          </button>;
        })}
      </div>
      <p className="press-note" key={skillSpread}>{profileNotes[currentProfile.id]}</p>
      {profileToRestore && <button type="button" onClick={undoSkillProfile}>Desfazer troca</button>}
    </section>
  );

  const skillProfileWarning = (
    <dialog className="cathedral-power-dialog skill-profile-dialog" ref={profileDialog}
      aria-labelledby={profileDialogTitleId} onClose={() => setProfileToConfirm(undefined)}>
      <header><h4 id={profileDialogTitleId}>Trocar para {pendingProfile?.label}?</h4></header>
      <div className="skill-profile-losses">
        <p>Confira os níveis e as especialidades afetados pela troca.</p>
        <ul>
          {affectedSkills.map(({ key }) => (
            <li key={key}>
              <div className="skill-profile-loss-row">
                <strong>{specialtySkillLabel(key)}</strong>
                <span aria-label={`Nível ${v5Skills[key]} para ${pendingSkills?.[key]}`}>
                  {v5Skills[key]} → <b>{pendingSkills?.[key]}</b>
                </span>
              </div>
              {v5Specialties.filter(specialty => specialty.skill === key && !pendingSkills?.[key]).map(specialty => (
                <span className="skill-profile-lost-specialty" key={specialty.id}>
                  <span aria-hidden="true">↳ </span>Especialidade perdida · <strong>{specialty.label}</strong>
                </span>
              ))}
            </li>
          ))}
        </ul>
      </div>
      <footer>
        <button className="btn-ghost-glass" type="button" autoFocus onClick={() => profileDialog.current?.close()}>Manter perfil</button>
        <button className="btn-accent" type="button" onClick={confirmSkillProfile}>Confirmar troca</button>
      </footer>
    </dialog>
  );

  const webPurchases = v5Advantages.filter(item => item.name !== "Refúgio" && !item.id.startsWith("haven:"));
  const personalCatalog = step === 6 && webCatalog && <>
            {/* Added advantages */}
            {webPurchases.length > 0 ? (
              <div className="space-y-2 rounded-xl border border-amber-500/25 bg-black/35 p-3">
                <span className="text-xs font-semibold text-amber-200">
                  Escolhas na teia ({webPurchases.length})
                </span>
                <div className="space-y-1.5">
                  {webPurchases.map((adv) => (
                    <div
                      key={adv.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold text-amber-100">{adv.name}</span>{adv.type === "loresheet" && <p>{adv.description}</p>}
                        <span className="ml-2 text-[10px] uppercase text-[var(--text-muted)]">
                          {adv.type === "background"
                            ? "Antecedente"
                            : adv.type === "merit"
                              ? "Qualidade"
                              : adv.type === "flaw"
                                ? "Defeito"
                                : "Loresheet"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {adv.type === "loresheet" || adv.id.startsWith("mask:") || adv.name === "Refúgio" || adv.id.startsWith("haven:") ? (
                          <span>{adv.dots} {adv.dots === 1 ? "ponto" : "pontos"}</span>
                        ) : <>                        <button type="button" aria-label={"Reduzir "+adv.name} disabled={adv.dots<=(V5_ADVANTAGES_CATALOG.find(a=>a.name===adv.name)?.minDots??1)} onClick={()=>setV5Advantages(old=>old.map(a=>a.id===adv.id?{...a,dots:a.dots-1}:a))}><Minus size={14} aria-hidden="true" /></button>
                        <DotRating
                          value={adv.dots}
                          min={V5_ADVANTAGES_CATALOG.find(a=>a.name===adv.name)?.minDots??1}
                          max={V5_ADVANTAGES_CATALOG.find(a=>a.name===adv.name)?.maxDots??5}
                          onChange={(dots) =>
                            setV5Advantages((prev) =>
                              prev.map((a) => (a.id === adv.id ? { ...a, dots } : a))
                            )
                          }
                        />
                        <button type="button" aria-label={"Aumentar "+adv.name} disabled={!canSpend(1, adv.type === "flaw") || adv.dots>=(V5_ADVANTAGES_CATALOG.find(a=>a.name===adv.name)?.maxDots??5)} onClick={()=>setV5Advantages(old=>old.map(a=>a.id===adv.id?{...a,dots:a.dots+1}:a))}><Plus size={14} aria-hidden="true" /></button>
                        </>}
                        <button
                          type="button"
                          onClick={() => {
                            if (adv.name === "Refúgio") { setPurchaseTab("refugio"); setStep(5); }
                            else setV5Advantages(prev => prev.filter(a => a.id !== adv.id));
                          }}
                          className="p-1 text-zinc-400 hover:text-red-400"
                          aria-label={adv.name === "Refúgio" ? "Editar base do refúgio" : `Remover ${adv.name}`}
                        >
                          {adv.name === "Refúgio" ? "Editar" : <Trash2 className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Searchable catalog */}
            <div className="space-y-3 rounded-xl border border-white/10 bg-black/30 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-amber-200">
                  Catálogo de Vantagens, Antecedentes, Defeitos & Loresheets
                </span>
                <button
                  type="button"
                  onClick={() => {setCustomAdvType(advCategory === "all" ? "background" : advCategory); setCustomAdvOpen(v => !v);}}
                  className="btn-ghost-glass inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px]"
                >
                  <Plus className="h-3 w-3" /> {advCategory === "background" ? "Criar antecedente" : "Criar personalizado"}
                </button>
              </div>

              {customAdvOpen ? (
                <div className="space-y-2 rounded-xl border border-amber-500/30 bg-black/45 p-3">
                  <div className="grid gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={customAdvName}
                      onChange={(e) => setCustomAdvName(e.target.value)}
                      placeholder="Nome..."
                      className="input-dark rounded-lg px-2.5 py-1.5 text-xs"
                    />
                    <div className="pact-dots" role="group" aria-label="Tipo da compra">
                      {([["background","Antecedente"],["merit","Qualidade"],["flaw","Defeito"],["loresheet","Loresheet"]] as const).map(([type,label]) =>
                        <button type="button" key={type} aria-pressed={customAdvType === type} onClick={() => setCustomAdvType(type)}>{label}</button>)}
                    </div>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={customAdvDots}
                      onChange={(e) => setCustomAdvDots(clamp(Number(e.target.value) || 1, 1, 5))}
                      className="input-dark rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customAdvDesc}
                      onChange={(e) => setCustomAdvDesc(e.target.value)}
                      placeholder="Descrição..."
                      className="input-dark flex-1 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button" disabled={!customAllowed} title={!customAllowed ? "Saldo insuficiente" : undefined}
                      onClick={() => {
                        if (!customName || !customAllowed) return;
                        if (customAdvType === "loresheet") {
                          const name = customAdvName.trim();
                          if (loreRestriction(name) || v5Advantages.some(a => a.id === loreId(name, customAdvDots))) return;
                          setV5Advantages(old => toggleLore(old, name, customAdvDots, customAdvDesc.trim() || "Benefício da crônica"));
                          setCustomAdvOpen(false);
                          return;
                        }
                        if (customAdvType==="background" && customAdvName.trim()==="Status") {
                          setStatus(customAdvDots); openCourt(); setStep(5); setCustomAdvOpen(false); return;
                        }
                        if (customAdvName.trim() === "Refúgio") {
                          setPurchaseTab("refugio");
                          setStep(5);
                          setCustomAdvOpen(false);
                          return;
                        }
                        setPersonalPurchase({ type: customAdvType, name: customAdvName.trim(), dots: customAdvDots, description: customAdvDesc.trim() });
                        setCustomAdvName("");
                        setCustomAdvDesc("");
                        setCustomAdvOpen(false);
                      }}
                      className="btn-accent rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      Salvar
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
                  <input
                    type="text"
                    style={{ paddingLeft: "2.5rem" }}
                    value={advSearch}
                    onChange={(e) => setAdvSearch(e.target.value)}
                    placeholder="Buscar vantagem, antecedente, defeito..."
                    className="input-dark w-full rounded-xl py-1.5 pl-8 pr-3 text-xs"
                  />
                </div>
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      { id: "all", label: "Todos" },
                      { id: "background", label: "Antecedentes" },
                      { id: "merit", label: "Qualidades" },
                      { id: "flaw", label: "Defeitos" },
                      { id: "loresheet", label: "Loresheets" },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setAdvCategory(cat.id)}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-[11px] font-medium transition",
                        advCategory === cat.id
                          ? "border-amber-400 bg-amber-500/20 text-amber-100"
                          : "border-white/10 bg-black/30 text-[var(--text-secondary)]"
                      )}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid max-h-72 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {[
                  ...homebrewAdvantages.map((item) => ({
                    id: `hb:${item.id}`,
                    name: item.nome,
                    type: (/defeito/i.test(item.categoria)
                      ? "flaw"
                      : /loresheet/i.test(item.categoria)
                        ? "loresheet"
                        : /antecedente/i.test(item.categoria)
                          ? "background"
                          : "merit") as Advantage["type"],
                    minDots: 1,
                    maxDots: 5,
                    summary: item.descricao || "Item homebrew da campanha.",
                    origem: "homebrew" as const,
                  })),
                  ...["Sobrevivente da Convenção de Praga","Rede SchreckNET"].map(name=>({id:name,name,type:"loresheet" as const,minDots:1,maxDots:5,summary:"Folha da crônica · "+chronicleLore[name][0],origem:"homebrew" as const})),
                  ...V5_ADVANTAGES_CATALOG.map((adv) => ({
                    ...adv,
                    origem: "oficial" as const,
                  })),
                ]
                  .filter((entry) => {
                    if (entry.type === "background" && ["Status", "Refúgio"].includes(entry.name)) return false;
                    if (entry.type === "loresheet" && advCategory !== "loresheet") return false;
                    if (advCategory !== "all" && entry.type !== advCategory) return false;
                    if ("thinBloodOnly" in entry && entry.thinBloodOnly) return false;
                    const q = advSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      entry.name.toLowerCase().includes(q) ||
                      entry.summary.toLowerCase().includes(q)
                    );
                  })
                  .map((entry) => (
                    <div
                      key={entry.id}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-black/35 p-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-amber-100">{entry.name}</span>
                          <span
                            className={cn(
                              "shrink-0 rounded-full border px-2 py-0.5 text-[10px] uppercase",
                              entry.origem === "homebrew"
                                ? "border-purple-400/40 bg-purple-950/50 text-purple-200"
                                : "border-white/15 bg-white/5 text-[var(--text-secondary)]"
                            )}
                          >
                            {entry.origem === "homebrew" ? "Homebrew" : `${entry.minDots}–${entry.maxDots} pontos`}
                          </span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                          {entry.summary}
                        </p>
                      </div>
                      {entry.type === "loresheet" ? <div className="lore-purchases"><button type="button" aria-expanded={expandedLore===entry.id} onClick={()=>setExpandedLore(expandedLore===entry.id?"":entry.id)}>Benefícios de {entry.name}</button>{expandedLore===entry.id && <>
                        <p>Benefícios independentes · {v5Advantages.filter(a=>a.type==="loresheet" && a.name===entry.name).reduce((sum,a)=>sum+a.dots,0)} pontos comprados nesta folha.</p>
                        {loreRestriction(entry.name) && <small>{loreRestriction(entry.name)}</small>}
                        {Array.from({length: 5}, (_, i) => i + 1).map(n => {
                          const selected = v5Advantages.some(a => a.id === loreId(entry.name, n));
                          const description = chronicleLore[entry.name]?.[n-1] || entry.summary;
                          return <button type="button" key={n} aria-pressed={selected}
                            disabled={!selected && (!canSpend(n) || Boolean(loreRestriction(entry.name)))}
                            className="flex items-center gap-2 rounded border border-white/20 px-2 py-1 text-left aria-pressed:border-amber-400 disabled:opacity-50"
                            onClick={() => setV5Advantages(old => toggleLore(old, entry.name, n, description))}>
                            {selected ? <Check size={14}/> : <Diamond size={14}/>} <span><strong>{description}</strong><small>{selected?"Adquirido · devolver":"Comprar por"} {n} {n===1?"ponto":"pontos"} de Vantagens</small></span>
                          </button>;
                        })}
                      </>}</div> : (
                      <div className="pact-dots" role="group" aria-label={entry.name}>
                        {Array.from({ length: entry.maxDots - entry.minDots + 1 }, (_, i) => {
                          const dots = entry.minDots + i;
                          const matches = (a: Advantage) => a.name === entry.name && a.type === entry.type;
                          return <button key={dots} type="button" aria-label={`${entry.name}, nível ${dots}`}
                            disabled={(entry.name === "Sem Refúgio" && havenDots > 0) || !canSpend(dots - (v5Advantages.find(matches)?.dots ?? 0), entry.type === "flaw")}
                            aria-pressed={v5Advantages.some(a => matches(a) && a.dots === dots)}
                            onClick={() => setPersonalPurchase({ type: entry.type, name: entry.name, dots, description: entry.summary })}>{dots}♦</button>;
                        })}
                      {entry.name==="Máscara" && v5Advantages.some(a=>a.name==="Máscara" && a.dots>=2) && ["Zerado","Sapateiro"].map(name=>{
                        const id="mask:"+name, paid=v5Advantages.some(a=>a.id===id);
                        return <button key={id} type="button" disabled={!paid && !canSpend(1)} aria-pressed={paid} onClick={()=>setV5Advantages(old=>paid ? old.filter(a=>a.id!==id) : [...old,{id,name,type:"merit",dots:1,description:"Especialização de Máscara"}])}>{name} (1•)</button>;
                      })}
                      </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>

  </>;

  return (
    <WizardShell
      privacy={isV20 ? { checked: isPrivate, onChange: setPrivate } : undefined}
      open={open}
      onClose={onClose}
      presentation={presentation}
      draftStatus={draft.status}
      draft={isV20 ? v20Draft : undefined}
      system={system}
      title={isV20 ? "Ritual do Abraço (V20)" : "Ritual do Abraço (V5)"}
      subtitle={
        isV20
          ? "Vampiro: A Máscara 20ª Edição — Códice de Criação."
          : "Crônica da Noite • O Ritual do Abraço"
      }
      mode={mode}
      onModeChange={next=>{if(next==="quick" && !clan) {handleSelectV5Clan("Brujah");setClanCandidate("Brujah");} setMode(next);}}
      street={isV20 ? undefined : {active:street, toggle:()=>setStreet(!street)}}
      headerAction={!isV20 && mode==="guided" && (allocating || step===2 || step===6) && muteButton}
      nextLabel={allocating ? (step === 3 ? "Perícias >>>" : "Seita, status e refúgio >>>") : !isV20 && step===0 ? ["Entrar na noite >>>","Retrato e impulsos >>>","Altar dos clãs >>>"][scene] : undefined}
      nextAction={!isV20 && mode==="guided" ? step===1 && (browseClan || !clan || clanCandidate!==clan) ?
        {label:"Consagrar este sangue", disabled:!clanCandidate, run:confirmClan} :
        step===1 && !isThinBloodV5 && remainingPowers>0 && strict ?
        {label:"Falta"+(remainingPowers===1?" 1 poder":"m "+remainingPowers+" poderes"),disabled:true,run:()=>{}} :
        step===2 && canChoosePredator && (huntPending || huntConfirmed) ? {label:"Confirmar caça >>>",disabled:!huntReady || huntConfirmed,run:confirmHunt} : undefined : undefined}
      atmosphere={isV20 ? undefined : {...posterStyle, ...(mode==="guided" && (clan || step===1) && clanStyle(step===1 ? clanCandidate : clan))}}
      steps={steps}
      stepIndex={isV20 ? step : step ? step + 2 : scene}
      onStepChange={isV20 ? setStep : index => {
        if (allocating && index === step + 3) playV5Sfx("wipe");
        if (index < 3) setScene(index);
        setStep(Math.max(0, index - 2));
      }}
      ruleErrors={mode === "guided" ? activeValidation.errors : []}
      stepErrors={mode === "guided" ? activeValidation.stepErrors : undefined}
      isStoryteller={isStoryteller}
      allowHouseRules={allowHouseRules}
      onToggleHouseRules={setAllowHouseRules}
      canSubmit={Boolean(name.trim()) && (isV20 || mode === "quick" || (Boolean(clan) && (!canChoosePredator || (Boolean(predatorName) && !huntPending)) && Object.values(v5Attrs).every(n => n >= 1))) && (mode === "quick" || allowHouseRules || activeValidation.isValid)}
      submitting={saving || awakening || portraitUploading}
      submitLabel="Concluir Abraço"
      onSubmit={handleSubmit}
      watermarkSrc={getClanSymbolSrc(clan)}
      watermarkIsMask
      livePreview={vampireLivePreview}
      previewPulse={effigyPulse}
    >
      {awakening && <AwakeningVeil clan={clan} name={name.trim()} avatar={avatarUrl}
        onSkip={() => skipAwakening.current?.()}/>}
      {mode === "quick" ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Nome do Personagem *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Marcus Vale"
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Jogador
              </label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Clã
              </label>
              {isV20 ? (
                <div className="flex items-center gap-2">
                  <ClanCrestBadge clanName={clan} />
                  <select
                    value={clan}
                    onChange={(e) => handleSelectV20Clan(e.target.value)}
                    className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                  >
                    {v20ClanOptions.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name} {c.origem === "homebrew" ? "(Homebrew)" : ""}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="group" aria-label="Escolher clã">
                  {v5ClanOptions.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      aria-pressed={clan === c.name}
                      onClick={() => handleSelectV5Clan(c.name)}
                      className={cn(
                        "flex min-h-10 items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left text-xs transition",
                        clan === c.name
                          ? "border-[var(--accent)] bg-[var(--accent)]/20 font-semibold text-[var(--text-primary)]"
                          : "border-[var(--border)] bg-[var(--bg-base)]/70 text-[var(--text-secondary)] hover:border-[var(--accent)]/50"
                      )}
                    >
                      <WodSymbol src={getClanSymbolSrc(c.name)} className="h-4 w-4 shrink-0 text-[var(--accent-muted)]" />
                      <span className="truncate">{c.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Conceito
              </label>
              <input
                type="text"
                value={concept}
                onChange={(e) => setConcept(e.target.value)}
                placeholder="Ex.: Detetive Noturno"
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          {!isV20 && embracePicker}

          <div className="rounded-xl border border-amber-500/25 bg-red-950/20 p-3 text-xs">
            <p className="font-semibold text-amber-200">
              {isV20 ? "Fraqueza do Clã:" : "Perdição & Compulsão:"} {clan}
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
              {isV20 ? v20ClanInfo.weakness : `${v5ClanInfo.bane} · Compulsão: ${v5ClanInfo.compulsion}`}
            </p>
          </div>
        </div>
      ) : !isV20 ? (
        // ================= V5 GUIDED STEPS =================
        step === 0 ? (
          <LastMortalNight scene={scene} street={street} xerox={xerox} toggleXerox={()=>setXerox(!xerox)}
            name={{ value: name, change: setName }}
            player={{ value: playerName, change: setPlayerName }}
            ambition={{ value: ambition, change: setAmbition }}
            desire={{ value: desire, change: setDesire }}
            concept={{ value: concept, change: setConcept }}
            deathMark={{ value: deathMark, change: setDeathMark }}
            avatar={avatarUrl}
            onAvatar={setAvatarUrl}
            onUploadingChange={setPortraitUploading}
            age={age}
            generation={generation}
            onGeneration={changeGeneration}
            onInspiration={() => setEffigyPulse(count => count + 1)}
          >
            {embracePicker}
          </LastMortalNight>
        ) : step === 1 ? (
          <div className="vitae-page">
            <ClanAltar consecrating={consecrating} clans={v5ClanOptions} candidate={clanCandidate} browsing={browseClan || clanCandidate!==clan} onReopen={()=>{setConsecrating(false);setBrowseClan(true);}} onInspect={setClanCandidate}
              onResetDisciplines={v5Disciplines.length > 0 && !isThinBloodV5 ? () => {
                updateDisciplines([]);
                firstDiscipline.current?.focus();
              } : undefined}>
            {clanCandidate!==clan && v5Disciplines.some(d=>!clanDiscOptions(clanCandidate).includes(d.name)) &&
              <p role="status">Ao consagrar, serão removidas as disciplinas incompatíveis e seus poderes: {v5Disciplines.filter(d=>!clanDiscOptions(clanCandidate).includes(d.name)).map(d=>d.name).join(", ")}.</p>}
            {clanCandidate==="Sangue-Ralo" && clan!==clanCandidate && predatorName && <p role="status">Consagrar Sangue-Ralo remove a predação {predatorName} e os benefícios da caça.</p>}
            {!browseClan && clan && clanCandidate===clan && (isThinBloodV5 ? <p>Sangue-Ralo começa sem disciplinas de clã.</p> :
              <section className="clan-disciplines"><h4>Disciplinas do clã</h4>
                <p aria-live="polite">{!v5Disciplines.some(d=>d.level===2)?"Escolha a disciplina principal (2 pontos).":!v5Disciplines.some(d=>d.level===1)?"Agora escolha a disciplina secundária (1 ponto).":"Disciplinas definidas. Escolha os poderes nas janelas acesas."}</p>
                {consecrating && <svg className="vitae-channels" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
                  {[50,150,250].map(x=><path key={x} pathLength="1" d={`M150 0 C150 12 ${x} 8 ${x} 24`}/>)}
                </svg>}
                <div className="clan-lancets">{clanDiscOptions(clan).map((name,i)=>{
                  const disc=v5Disciplines.find(d=>d.name===name);
                  return <article className="clan-lancet" key={name} data-lit={!!disc}>
                    <button type="button" className="clan-discipline" ref={i===0?firstDiscipline:undefined} aria-pressed={!!disc} onClick={()=>{
                      if(disc){updateDisciplines(v5Disciplines.filter(d=>d!==disc));return;}
                      const level=v5Disciplines.some(d=>d.level===2)?1:2;
                      updateDisciplines([...v5Disciplines.filter(d=>d.level!==level),{id:makeId(),name,level,powers:[]}]);
                    }}><DisciplineFace compact name={name}/><span className="glass-dots" aria-hidden="true">{[1,2].map(n=><Diamond key={n} size={13} fill={(disc?.level??0)>=n?"currentColor":"none"}/>)}</span>
                      <small>{disc?.level===2?"Principal · 2 pontos":disc?"Secundária · 1 ponto":"Disponível"}</small></button>
                    {disc && Array.from({length:disc.level},(_,j)=><PowerSlot key={j} clanPower modalTitle={name+" · Poder "+(j+1)} label={"Poder "+(j+1)} value={disc.powers[j]} disabled={j>disc.powers.length}
                      options={powersFor(name,j+1,disc.powers.filter((_,k)=>k!==j))} onChange={power=>{
                        if(!power)return;
                        const powers=[...disc.powers]; powers[j]=power;
                        updateDisciplines(v5Disciplines.map(d=>d===disc?{...d,powers}:d));
                      }}/>)}
                  </article>;
                })}</div>
              </section>)}
            </ClanAltar>
          </div>
        ) : step === 3 ? (
          <BloodAllocation key="atributos" house={allowHouseRules} traits={ATTRIBUTES} targets={V5_ATTRIBUTE_TARGETS}
            values={v5Attrs} change={changeAttributes} nosferatu={clan==="Nosferatu"} playV5Sfx={playV5Sfx}>
            <DerivedSheet attributes={v5Attrs} {...preview}/>
          </BloodAllocation>
        ) : step === 4 ? (
          <div className="space-y-4">
            <BloodAllocation key="pericias" playV5Sfx={playV5Sfx} house={allowHouseRules} traits={SKILLS} skill
              trayHeader={skillProfileSummary}
              trayShortcut={<button type="button" className="specialty-shortcut" aria-controls={specialtyBenchId}
                onClick={() => showSpecialtyTarget(specialtyBenchId)}>
                {pendingSpecialties ? <ArrowDown size={15} aria-hidden="true"/> : <Check size={15} aria-hidden="true"/>}
                <span>{pendingSpecialties
                  ? `${pendingSpecialties} ${pendingSpecialties === 1 ? "especialidade pendente" : "especialidades pendentes"}`
                  : "Especialidades preenchidas"}</span>
              </button>}
              targets={currentProfile.targets} values={v5Skills} change={changeSkills}
              extra={key => <>
                {predatorSpecialty?.skill === key && <span title="Predador">🔒</span>}
                {v5Skills[key] > 0 && (v5Specialties.some(s => s.skill === key && s.label.trim()) || predatorSpecialty?.skill === key) && <span title="Especializada">★</span>}
                {v5Skills[key] > 0 && V5_FREE_SPECIALTY_SKILLS.includes(key) && !hasRequiredSpecialty(v5Specialties, key) &&
                  <button className="specialty-pending" type="button" aria-controls={specialtyBenchId + "-" + key}
                    aria-label={"Definir especialidade de " + specialtySkillLabel(key)}
                    onClick={() => showSpecialtyTarget(specialtyBenchId + "-" + key)}>! ESP. GRÁTIS</button>}
              </>}>
              <SpecialtyBench id={specialtyBenchId} skills={v5Skills} specialties={v5Specialties}
                predator={predatorSpecialty} playV5Sfx={playV5Sfx} focus={showSpecialtyTarget}
                onChange={next => {
                  setProfileToRestore(undefined);
                  setV5Specialties(next);
                }}/>
            </BloodAllocation>
            {skillProfileWarning}
          </div>
        ) : step === 2 ? (
          <section className="vitae-page">
            {!canChoosePredator ? <p>{isThinBloodV5 ? "Sangue-Ralo" : "Recém-abraçado"} começa sem Tipo de Predador.</p> :
              <HuntArchive entries={v5PredatorOptions} selected={inspectedHunt ?? v5PredatorOptions[0]} hunt={hunt}
                disciplines={v5Disciplines} powers={huntPowers} confirmedName={predatorName} sealed={huntConfirmed} playV5Sfx={playV5Sfx} advance={()=>{setHuntConfirmed(false);setStep(3)}}
                ready={huntReady} change={setHunt} inspect={name=>{
                  if(name!==hunt.name) setHunt(name===predatorName
                    ? {name,disc:predatorDiscIdx,spec:predatorSpecIdx,contacts,power:predatorPower}
                    : {name,disc:-1,spec:-1,contacts:2,power:undefined});
                }}/>}
          </section>
        ) : step === 5 ? (
          <div className="space-y-4">
            <nav className={havenStyles.tabs} aria-label="Ato VI">
              <button type="button" className="btn-ghost-glass"
                aria-pressed={pactSealed ? undefined : activePurchaseTab === "pacto"} onClick={openCourt}>
                {pactSealed ? "Rever pacto" : "Pacto da Corte"}
              </button>
              {([["refugio", "Refúgio"], ["compras", "Antecedentes & Pertences"]] as const).map(([key,label]) =>
                <button key={key} type="button" className="btn-ghost-glass" aria-pressed={activePurchaseTab === key} onClick={() => setPurchaseTab(key)}>{label}</button>)}
            </nav>
            {activePurchaseTab === "pacto" ? <NightPortals clan={clan} characterName={name} sect={sect} status={status} faction={faction} phase={portalPhase}
              setPhase={setPortalPhase} canSetStatus={rank => canSpend(rank - status)} setStatus={rank => { if (canSpend(rank - status)) setStatus(rank); }} setFaction={setFaction}
              choose={next => {
                if (next !== sect) {
                  setSect(next);
                  setFaction("");
                  setStatus(1);
                }
                setPortalPhase("open");
              }}
            /> : <>
            {purchaseBudget}
            {activePurchaseTab === "refugio" ? <DomainPanel canBuy={canBuyHaven} purchases={v5Advantages} haven={havenDots}
              setHaven={level => { changeHaven("Refúgio", level); setHavenSite(resolveHavenPlan(level, "")?.id ?? ""); }}
              place={(name, dots, room, annex, offset) => setV5Advantages(rows => setHavenPlacement(setHavenPurchase(rows, name, dots), havenPlan!.id, name, room, annex, offset))}
              residents={havenResidents} people={[...inheritedAdvantages,...v5Advantages]}
              assign={(site,id,room)=>setResidents(old=>({...old,[site]:{...old[site],[id]:room}}))}
              setModule={changeHaven} site={havenSite} setSite={setHavenSite} name={havenName} setName={setHavenName}/> : <>
            {isThinBloodV5 && <section className="predator-bequest"><h3>Traços de Sangue-Ralo</h3><p>Escolha de um a três pares. Cada par custa zero pontos do orçamento pessoal.</p>
              {(["merit","flaw"] as const).map(type=><fieldset key={type}><legend>{type==="merit"?"Méritos":"Defeitos"} · {thinBloodTraits[type].length} de 3</legend>
                <div className="ritual-picks">{(type==="merit"?
                  ["Afinidade com Disciplina","Alquimista de Sangue-Ralo","Aspecto Realista","Bebedor Diurno","Camaradas Anarquistas","Contato na Camarilla","Resiliência Vampírica","Sangue Catenante"]:
                  ["Carne Morta","Dependência de Vitae","Dentes de Leite","Estigmatizado pela Camarilla","Fragilidade Mortal","Maldição de Clã","Rejeitado pelos Anarquistas","Temperamento Bestial"]).map(name=>{
                    const selected=thinBloodTraits[type].includes(name);
                    return <button type="button" key={name} aria-pressed={selected} disabled={!selected && thinBloodTraits[type].length>=3}
                      onClick={()=>{
                        setThinBloodTraits(old=>({...old,[type]:selected?old[type].filter(t=>t!==name):[...old[type],name]}));
                        if (selected && name==="Alquimista de Sangue-Ralo") setV5Disciplines(old=>old.filter(d=>d.name!=="Alquimia Sangue-Ralo"));
                        if (selected && name==="Afinidade com Disciplina") setV5Disciplines(old=>old.filter(d=>d.name==="Alquimia Sangue-Ralo"));
                      }}>{name}</button>;
                  })}</div></fieldset>)}
              {["Afinidade com Disciplina","Alquimista de Sangue-Ralo"].filter(trait=>thinBloodTraits.merit.includes(trait)).map(trait=>{
                const alchemy=trait==="Alquimista de Sangue-Ralo";
                const choices=V5_DISCIPLINES.filter(name=>(name==="Alquimia Sangue-Ralo")===alchemy);
                const discipline=v5Disciplines.find(d=>(d.name==="Alquimia Sangue-Ralo")===alchemy);
                const pick=(name:string,powers:SlotPower[])=>setV5Disciplines(old=>[
                  ...old.filter(d=>(d.name==="Alquimia Sangue-Ralo")!==alchemy),
                  {id:discipline?.id??makeId(),name,level:1,powers},
                ]);
                return <fieldset key={trait}><legend>{trait}</legend>
                  <div className="ritual-picks">{choices.map(name=><button key={name} type="button" aria-pressed={discipline?.name===name}
                    onClick={()=>{if(discipline?.name!==name)pick(name,[]);}}>{name}</button>)}</div>
                  {discipline && <PowerSlot label={alchemy?"Fórmula inicial":"Poder inicial"} options={powersFor(discipline.name,1)}
                    value={discipline.powers[0]} onChange={power=>pick(discipline.name,power?[power]:[])}/>}
                </fieldset>;
              })}</section>}
            {canChoosePredator && <section className="predator-bequest"><header><Droplet/><h3>Herança da caça</h3><b>0 pontos pessoais</b></header>
              {predatorName ? <><h4>{v5Predator.name}</h4>
              <ul>{inheritedAdvantages.map(a => <li key={a.id}><strong>{a.name}</strong> · {a.dots} em {a.type==="flaw"?"Defeitos":"Vantagens"}</li>)}
              {chosenPredatorDiscipline && <li>{chosenPredatorDiscipline} +1{predatorPower && " · "+predatorPower.name}</li>}
              {predatorSkillBenefitLabel && <li>{predatorSkillBenefitLabel}</li>}
              {!!v5Predator.humanityDelta && <li>Humanidade {v5Predator.humanityDelta>0?"+":""}{v5Predator.humanityDelta}</li>}
              {!!v5Predator.bloodPotencyDelta && <li>Potência do Sangue +{v5Predator.bloodPotencyDelta}</li>}</ul></> :
              <p>Confirme seu predador no Ato III para ver os benefícios herdados.</p>}
            </section>}
            <section className="predator-bequest ritual-belongings"><h3>O Que Você Carrega na Noite</h3>{essentials.map(([label,...items],i)=><fieldset className="pact-dots" key={label}><legend>{label}</legend>{items.map(item=><button key={item} type="button" aria-pressed={inventorySlots[i]===item} onClick={()=>setInventorySlots(old=>old.map((v,j)=>i===j?(v===item?"":item):v))}><strong>{item}</strong><small>{itemDetails[item]}</small></button>)}
              {i===2 && inventorySlots[2] && <label>Nome da relíquia (opcional)<input className="input-dark" maxLength={100} value={relicName} onChange={e=>setRelicName(e.target.value)}/></label>}</fieldset>)}</section>

            {personalCatalog}

            <button className="blood-seal" type="button" onClick={()=>{setWebCatalog(false);setStep(6);}}><Check className="inline-block size-4" aria-hidden="true" /> Continuar para a Teia de Sangue</button>
            </>}
            </>}
          </div>
        ) : step===6 ? (
          <div className="space-y-4">
            <BloodWebBoard web={bloodWeb}
              portraits={Object.fromEntries(v5Touchstones.map((anchor, i) => ["source:touchstone:" + anchor.id, pillarPortrait(anchor, i)]))} newPillars={newPillars} playV5Sfx={playV5Sfx} change={setSavedWeb} name={name} clan={clan} avatar={avatarUrl}
              initialSelection={webSelection} onChooseBackground={()=>{setPurchaseTab("compras");setStep(5);}}/>
          </div>
        ) : (
          <div className="space-y-4">
            {isFledglingV5 && isStoryteller && (
              <button type="button" className="btn-ghost-glass min-h-11" aria-pressed={fledglingHumanityBonus}
                onClick={() => setFledglingHumanityBonus(value => !value)}>
                Começar com Humanidade 8
              </button>
            )}
            <HumanitySanctuary humanity={humanity} anchors={v5Touchstones} onChange={anchors=>{
              const added = anchors.filter(a=>a.name.trim() && !v5Touchstones.some(old=>old.id===a.id && old.name.trim()));
              if (added.length) setNewPillars(prev=>[...new Set([...prev,...added.map(a=>"source:touchstone:"+a.id)])]);
              setV5Touchstones(anchors);
            }}/>
            <section className="blood-ritual ritual-tenets"><h4>Princípios da crônica</h4><div className="blood-chips">{["Proteja os inocentes","Respeite o domínio alheio","Nunca traia a coterie"].map(v=><button key={v} type="button" disabled={tenets.includes(v)||tenets.every(t=>t.trim())} onClick={()=>setTenets(old=>old.map((t,i)=>i===old.findIndex(x=>!x.trim())?v:t))}>{v}</button>)}</div>{tenets.map((value,i)=><input key={i} placeholder={`Princípio ${i+1}`} aria-label={`Princípio ${i+1}`} maxLength={300} value={value} onChange={e=>setTenets(tenets.map((v,j)=>i===j?e.target.value:v))}/>)}</section>
          </div>
        )
      ) : (
        // ================= V20 GUIDED STEPS =================
        step === 0 ? (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Nome do Vampiro *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Jogador
                </label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Natureza
                </label>
                <select
                  value={v20Nature}
                  onChange={(e) => setV20Nature(e.target.value)}
                  className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                >
                  {V20_ARCHETYPES.map((a) => (
                    <option key={a.name} value={a.name}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Comportamento
                </label>
                <select
                  value={v20Demeanor}
                  onChange={(e) => setV20Demeanor(e.target.value)}
                  className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                >
                  {V20_ARCHETYPES.map((a) => (
                    <option key={a.name} value={a.name}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Conceito
                </label>
                <input
                  type="text"
                  value={concept}
                  onChange={(e) => setConcept(e.target.value)}
                  className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Senhor (Sire)
                </label>
                <input
                  type="text"
                  value={sire}
                  onChange={(e) => setSire(e.target.value)}
                  className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>

            <ImageUpload value={avatarUrl} onChange={setAvatarUrl} label="Retrato" showPreview />

            {v20ClanInfo ? (
              <div className="rounded-xl border border-amber-500/35 bg-rose-950/30 p-3.5 text-xs">
                <p className="font-bold text-amber-200">Fraqueza — {v20ClanInfo.name}</p>
                <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">
                  {v20ClanInfo.weakness}
                </p>
              </div>
            ) : null}

            <div className="grid gap-2 sm:grid-cols-2">
              {v20ClanOptions.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => handleSelectV20Clan(c.name)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-2.5 text-left transition",
                    clan === c.name
                      ? "border-amber-400 bg-rose-950/35"
                      : "border-white/10 bg-black/30 hover:border-white/25"
                  )}
                >
                  <ClanCrestBadge clanName={c.name} />
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-amber-100">{c.name}</p>
                    <p className="text-[10px] text-[var(--text-muted)]">
                      {c.disciplines.join(" · ")}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : step === 1 ? (
          <div className="space-y-4">
            <div className="grid gap-3 md:grid-cols-3">
              {(["physical", "social", "mental"] as const).map((cat) => (
                <div key={cat} className="space-y-2 rounded-xl border border-white/10 bg-black/30 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase text-amber-300">
                      {ATTRIBUTE_CATEGORY_LABELS[cat]}
                    </span>
                    <select
                      value={v20AttrPrio[cat]}
                      onChange={(e) =>
                        setV20AttrPrio((prev) =>
                          swapV20Priority(prev, cat, Number(e.target.value) as 0 | 1 | 2)
                        )
                      }
                      className="input-dark rounded px-1.5 py-0.5 text-[10px]"
                    >
                      <option value={0}>Primário (7)</option>
                      <option value={1}>Secundário (5)</option>
                      <option value={2}>Terciário (3)</option>
                    </select>
                  </div>
                  {V20_ATTRIBUTES.filter((a) => a.category === cat).map((attr) => (
                    <div key={attr.key} className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs">
                        {attr.label}
                        {isNosferatuV20 && attr.key === "appearance" ? " (Nosferatu)" : ""}
                      </span>
                      <DotRating
                        value={isNosferatuV20 && attr.key === "appearance" ? 0 : v20Attrs[attr.key]}
                        min={isNosferatuV20 && attr.key === "appearance" ? 0 : 1}
                        max={5}
                        disabled={isNosferatuV20 && attr.key === "appearance"}
                        onChange={(v) => {
                          setV20Attrs((prev) => ({ ...prev, [attr.key]: v }));
                          setV20BonusAttributes((prev) => ({ ...prev, [attr.key]: Math.min(prev[attr.key] ?? 0, 5 - v) }));
                        }}
                      />
                      {strict && !(isNosferatuV20 && attr.key === "appearance")
                        ? renderV20Bonus(attr.label, v20Attrs[attr.key], v20BonusAttributes[attr.key] ?? 0, 5,
                            (bonus) => setV20BonusAttributes((prev) => ({ ...prev, [attr.key]: bonus })))
                        : null}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : step === 2 ? (
          <div className="space-y-3">
            <div className="rounded-xl border border-amber-500/25 bg-black/35 px-4 py-2 text-xs text-amber-200">
              Habilidades V20 (13/9/5) — {strict ? "Máximo 3● na criação (antes de Pontos de Bônus)" : "Modo livre"}{strict ? ` · ${v20BonusRemaining} pontos de bônus restantes` : ""}
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {(["talents", "skills", "knowledges"] as const).map((cat) => (
                <div key={cat} className="space-y-2 rounded-xl border border-white/10 bg-black/30 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase text-amber-300">
                      {cat === "talents" ? "Talentos" : cat === "skills" ? "Perícias" : "Conhecimentos"}
                    </span>
                    <select
                      value={v20AbPrio[cat]}
                      onChange={(e) =>
                        setV20AbPrio((prev) =>
                          swapV20Priority(prev, cat, Number(e.target.value) as 0 | 1 | 2)
                        )
                      }
                      className="input-dark rounded px-1.5 py-0.5 text-[10px]"
                    >
                      <option value={0}>13 pts</option>
                      <option value={1}>9 pts</option>
                      <option value={2}>5 pts</option>
                    </select>
                  </div>
                  {V20_ABILITIES.filter((ab) => ab.category === cat).map((ab) => (
                    <div key={ab.key} className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs">{ab.label}</span>
                      <DotRating
                        value={v20Abilities[ab.key] ?? 0}
                        min={0}
                        max={strict ? 3 : 5}
                        onChange={(v) => setV20Abilities((prev) => ({ ...prev, [ab.key]: v }))}
                      />
                      {strict ? renderV20Bonus(ab.label, v20Abilities[ab.key], v20BonusAbilities[ab.key] ?? 0, 2,
                        (bonus) => setV20BonusAbilities((prev) => ({ ...prev, [ab.key]: bonus }))) : null}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : step === 3 ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/25 bg-black/35 px-4 py-2.5 text-xs">
              <span className="text-amber-200">
                Disciplinas: {v20CreationValidation.disciplinesTotal} / 3● · Virtudes: {v20CreationValidation.virtuesSpent} / 7 pts
              </span>
              <button
                type="button"
                onClick={() => setV20Virtues({ conscience: 3, selfControl: 4, courage: 3 })}
                className="btn-ghost-glass rounded-lg px-2.5 py-1 text-[11px]"
              >
                Sugestão Virtudes (3/4/3)
              </button>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={v20AddDiscName}
                onChange={(e) => setV20AddDiscName(e.target.value)}
                className="input-dark rounded-xl px-3 py-2 text-xs"
              >
                {V20_DISCIPLINES.filter((d) => {
                  if (!strict || clan === "Caitiff" || v20ClanInfo?.disciplines.includes("Livre")) {
                    return true;
                  }
                  return v20ClanInfo?.disciplines.some((cd) => cd.toLowerCase() === d.toLowerCase());
                }).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  if (v20Disciplines.some((d) => d.name === v20AddDiscName)) return;
                  setV20Disciplines((prev) => [
                    ...prev,
                    { id: makeId(), name: v20AddDiscName, level: 1, powers: [] },
                  ]);
                }}
                className="btn-ghost-glass rounded-xl px-3 py-2 text-xs"
              >
                Adicionar Disciplina
              </button>
            </div>

            {v20Disciplines.map((disc) => {
              const powers = getV20PowersByDiscipline(disc.name).filter(
                (p) => p.level <= Math.max(1, disc.level)
              );
              return (
                <div
                  key={disc.id}
                  className="space-y-2 rounded-xl border border-white/10 bg-black/30 p-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <DisciplineCrestBadge disciplineName={disc.name} />
                      <span className="font-display text-sm font-bold text-amber-100">
                        {disc.name}
                      </span>
                    </div>
                    <DotRating
                      value={disc.level}
                      min={0}
                      max={5}
                      onChange={(lvl) =>
                        setV20Disciplines((prev) =>
                          prev.map((d) => (d.id === disc.id ? { ...d, level: lvl } : d))
                        )
                      }
                    />
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {powers.map((p) => {
                      const active = disc.powers.some((x) => x.name === p.name);
                      return (
                        <button
                          key={p.name}
                          type="button"
                          onClick={() => toggleV20Power(disc.id, p.name, p.level, p.summary)}
                          className={cn(
                            "rounded-xl border p-3 text-left text-xs transition",
                            active
                              ? "border-amber-400 bg-amber-500/15 text-amber-100"
                              : "border-white/10 bg-black/35 text-[var(--text-secondary)] hover:border-white/25"
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-amber-100">
                              Nív.{p.level} · {p.name}
                            </span>
                            {active ? <Check className="h-3.5 w-3.5 shrink-0 text-amber-300" /> : null}
                          </div>
                          <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                            {p.summary}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            <div className="grid gap-3 rounded-xl border border-white/10 bg-black/30 p-3 sm:grid-cols-3">
              <div className="flex items-center justify-between">
                <span className="text-xs">Consciência</span>
                <DotRating
                  value={v20Virtues.conscience}
                  min={1}
                  max={5}
                  onChange={(v) => setV20Virtues((p) => ({ ...p, conscience: v }))}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs">Autocontrole</span>
                <DotRating
                  value={v20Virtues.selfControl}
                  min={1}
                  max={5}
                  onChange={(v) => setV20Virtues((p) => ({ ...p, selfControl: v }))}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs">Coragem</span>
                <DotRating
                  value={v20Virtues.courage}
                  min={1}
                  max={5}
                  onChange={(v) => setV20Virtues((p) => ({ ...p, courage: v }))}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/25 bg-black/35 px-4 py-2.5 text-xs">
              <span className="text-amber-200">
                Antecedentes: {v20CreationValidation.backgroundsTotal} / 5●
              </span>
              <span className="text-[11px] text-[var(--text-secondary)]">
                Qualidades: {v20CreationValidation.meritsTotal} / {v20CreationValidation.maxMeritsAllowed} pts · Defeitos: {v20CreationValidation.flawsTotal} / 7 pts máx
              </span>
            </div>
            {strict && (
              <fieldset className="flex flex-wrap gap-3 rounded-xl border border-white/10 bg-black/30 p-3">
                <legend className="text-xs text-amber-200">Pontos de Bônus · {v20BonusRemaining} disponíveis</legend>
                <label className="flex items-center gap-2 text-xs">
                  Humanidade {renderV20Bonus("Humanidade", v20BaseHumanity, v20BonusHumanity, 2, setV20BonusHumanity, 10)}
                </label>
                <label className="flex items-center gap-2 text-xs">
                  Força de Vontade {renderV20Bonus("Força de Vontade", v20Virtues.courage, v20BonusWillpower, 1, setV20BonusWillpower, 10)}
                </label>
              </fieldset>
            )}
            <div className="space-y-2 rounded-xl border border-white/10 bg-black/30 p-3">
              <span className="text-xs font-semibold text-amber-200">
                Antecedentes ({v20CreationValidation.backgroundsTotal} / 5●)
              </span>
              <div className="flex gap-2">
                <select
                  value={v20BgPick}
                  onChange={(e) => setV20BgPick(e.target.value)}
                  className="input-dark flex-1 rounded-xl px-3 py-2 text-xs"
                >
                  {V20_BACKGROUND_CATALOG.map((bg) => (
                    <option key={bg.name} value={bg.name}>
                      {bg.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setV20Backgrounds((prev) =>
                      prev.some((b) => b.name === v20BgPick)
                        ? prev
                        : [...prev, { id: makeId(), name: v20BgPick, rating: 1, notes: "" }]
                    )
                  }
                  className="btn-ghost-glass rounded-xl px-3 py-2 text-xs"
                >
                  Adicionar
                </button>
              </div>
              {v20Backgrounds.map((bg) => (
                <div key={bg.id} className="flex items-center justify-between gap-2 text-xs">
                  <span>{bg.name}</span>
                  <div className="flex items-center gap-2">
                    <DotRating
                      value={bg.rating}
                      min={1}
                      max={5}
                      onChange={(r) =>
                        setV20Backgrounds((prev) =>
                          prev.map((x) => (x.id === bg.id ? { ...x, rating: r } : x))
                        )
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setV20Backgrounds((prev) => prev.filter((x) => x.id !== bg.id))
                      }
                      aria-label={`Remover antecedente ${bg.name}`}
                      className="text-zinc-400 hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 rounded-xl border border-white/10 bg-black/30 p-3">
                <span className="text-xs font-semibold text-emerald-200">Qualidades</span>{strict ? <p className="text-[11px] text-[var(--text-secondary)]">Pontos de Bônus restantes: {v20BonusRemaining}</p> : null}
                {V20_MERITS_CATALOG.slice(0, 6).map((m) => {
                  const active = v20Merits.some((x) => x.name === m.name);
                  return (
                    <button
                      key={m.name}
                      type="button"
                      onClick={() =>
                        setV20Merits((prev) =>
                          active
                            ? prev.filter((x) => x.name !== m.name)
                            : [...prev, { id: makeId(), name: m.name, rating: m.cost, notes: m.summary }]
                        )
                      }
                      className={cn(
                        "block w-full rounded-lg border px-2.5 py-1.5 text-left text-xs",
                        active ? "border-emerald-400 bg-emerald-950/30" : "border-white/10"
                      )}
                    >
                      {m.name} ({m.cost} pt)
                    </button>
                  );
                })}
              </div>
              <div className="space-y-1.5 rounded-xl border border-white/10 bg-black/30 p-3">
                <span className="text-xs font-semibold text-red-200">Defeitos</span>
                {V20_FLAWS_CATALOG.slice(0, 6).map((f) => {
                  const active = v20Flaws.some((x) => x.name === f.name);
                  return (
                    <button
                      key={f.name}
                      type="button"
                      onClick={() =>
                        setV20Flaws((prev) =>
                          active
                            ? prev.filter((x) => x.name !== f.name)
                            : [...prev, { id: makeId(), name: f.name, rating: f.cost, notes: f.summary }]
                        )
                      }
                      className={cn(
                        "block w-full rounded-lg border px-2.5 py-1.5 text-left text-xs",
                        active ? "border-red-400 bg-red-950/30" : "border-white/10"
                      )}
                    >
                      {f.name} (+{f.cost} pt)
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )
      )}
    </WizardShell>
  );
}
