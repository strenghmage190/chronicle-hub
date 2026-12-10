"use client";

import { Diamond, Droplet, Check, CircleHelp, Crown, EyeOff, Feather, Gavel, Handshake, HeartPulse, HeartCrack, Zap, Minus, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { DisciplineFace, PowerSlot, type SlotPower } from "./PowerSlot";
import { NightPortals, type Sect, type PortalPhase } from "./NightPortals";
import { DomainPanel } from "./DomainPanel";
import { EmbraceLineage } from "./EmbraceLineage";
import { MortalConceptPicker } from "./MortalConceptPicker";
import { PredatorEmblem } from "@/components/rpg/PredatorEmblem";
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
import { BloodAllocation, fitSkillSpread } from "./BloodAllocation";
import { havenId, havenOptions, loreClans, loreId, setHavenPurchase, toggleLore } from "@/lib/v5/domainPurchases";
import { chronicleLore } from "@/lib/v5/chronicleLore";
import { BloodWebBoard } from "./BloodWebBoard";
import { emptyWeb, sources, syncWeb } from "@/lib/v5/bloodWeb";

const essentials = [
  ["Sob o Casaco", "Chave mestra", "Lanterna", "Canivete"],
  ["Comunicação & Máscara", "Celular descartável", "Documentos falsos", "Rádio de bolso"],
  ["Relíquia da Vida Mortal", "Fotografia antiga", "Aliança", "Carta dobrada"],
];
import { AwakeningVeil, ClanAltar, ClanSigil, clanStyle, HumanitySanctuary, roman, type Category } from "./BloodRitual";
import { WizardShell, type WizardMode, type WizardStepDef } from "./WizardShell";

interface VampireWizardStepsProps {
  open: boolean;
  onClose: () => void;
  campaign: Campaign;
  userId: string;
  defaultPlayerName: string;
  isStoryteller: boolean;
  system: "vtm_v5" | "vtm_v20";
  onCreated: (characterId: string) => void;
  initialMode?: WizardMode;
}

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

const embraceScenes = [
  { title: "Um pacto", prompt: "Você pediu o Abraço. O que prometeu em troca?", icon: Handshake },
  { title: "A última chance", prompt: "Você estava morrendo. Quem decidiu que aquela não seria sua última noite?", icon: HeartPulse },
  { title: "Uma traição", prompt: "Alguém em quem você confiava tirou sua vida mortal. Por quê?", icon: HeartCrack },
  { title: "Uma sucessão", prompt: "Seu senhor passou anos preparando você. Que lugar espera que você ocupe?", icon: Crown },
  { title: "Uma punição", prompt: "Seu senhor queria que você vivesse com uma consequência. Qual?", icon: Gavel },
  { title: "Por impulso", prompt: "Seu senhor ofereceu o próprio sangue num instante de arrependimento. O que aconteceu entre vocês?", icon: Zap },
  { title: "Sem testemunhas", prompt: "Você despertou com fome e sem seu senhor por perto. Qual foi a primeira pista?", icon: EyeOff },
  { title: "Outra história", prompt: "Como foi sua última noite entre os vivos?", icon: Feather },
];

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
}: VampireWizardStepsProps) {
  const { pushToast } = useToast();
  const isV20 = system === "vtm_v20";
  const steps = isV20 ? V20_STEPS : V5_STEPS;

  const [mode, setMode] = useState<WizardMode>(initialMode);
  const [step, setStep] = useState(0);
  const [consecrating, setConsecrating] = useState(false);
  const [huntConfirmed, setHuntConfirmed] = useState(false);
  const [humanityChange, setHumanityChange] = useState(0);
  const [awakening, setAwakening] = useState(false);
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
    const timer = window.setTimeout(() => {
      setHuntConfirmed(false);
      setStep(3);
    }, 550);
    return () => window.clearTimeout(timer);
  }, [huntConfirmed, open, step, mode]);
  const [saving, setSaving] = useState(false);
  const [allowHouseRules, setAllowHouseRules] = useState(false);

  const strict = mode === "guided" && !allowHouseRules;

  // Shared identity state
  const [name, setName] = useState("");
  const [playerName, setPlayerName] = useState(defaultPlayerName);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [concept, setConcept] = useState("");
  const [embrace, setEmbrace] = useState("");
  const [embraceMemory, setEmbraceMemory] = useState("");
  const [sireClan, setSireClan] = useState("");
  const embraceData = { ...(embrace && { embrace, embraceMemory: embraceMemory.trim() }), ...(sireClan && { sireClan }) };
  const [sire, setSire] = useState("");
  const [clan, setClan] = useState(isV20 || initialMode==="quick" ? "Brujah" : "");
  const [generation, setGeneration] = useState(13);

  // V5 specific state
  const [bloodPotency, setBloodPotency] = useState(1);
  const [ambition, setAmbition] = useState("");
  const [desire, setDesire] = useState("");
  const [attributeOrder, setAttributeOrder] = useState<Category[]>([]);
  const [skillOrder, setSkillOrder] = useState<Category[]>([]);
  const [v5Attrs, setV5Attrs] = useState<AttributesMap>(() =>
    Object.fromEntries(ATTRIBUTES.map(attr => [attr.key, 0])) as AttributesMap
  );
  const [skillSpread, setSkillSpread] = useState<V5SkillSpreadId>("balanced");
  const [v5Skills, setV5Skills] = useState<SkillsMap>(() => createDefaultSkills());
  const [v5Specialties, setV5Specialties] = useState<Specialty[]>([]);
  const [newSpecSkill, setNewSpecSkill] = useState<SkillKey>("academics");
  const [newSpecName, setNewSpecName] = useState("");

  const firstDiscipline = useRef<HTMLButtonElement>(null);
  const [clanCandidate, setClanCandidate] = useState(clan || "Brujah");
  const [browseClan, setBrowseClan] = useState(true);
  const [predatorName, setPredatorName] = useState("");
  const [predatorSpecIdx,setPredatorSpecIdx] = useState(-1);
  const [predatorDiscIdx,setPredatorDiscIdx] = useState(-1);
  const [contacts,setContacts] = useState(2);
  const [predatorPower,setPredatorPower] = useState<SlotPower>();
  const [hunt,setHunt] = useState({name:"", spec:-1, disc:-1, contacts:2, power:undefined as SlotPower|undefined});
  const [v5Disciplines,setV5Disciplines] = useState<Discipline[]>([]);
  const [v5Advantages, updatePurchases] = useState<Advantage[]>([]);
  function setV5Advantages(update: (rows: Advantage[]) => Advantage[]) {
    updatePurchases(old => {
      const next = update(old);
      return next.some(a => a.name === "Máscara" && a.dots >= 2) ? next : next.filter(a => !a.id.startsWith("mask:"));
    });
  }
  function setPersonalPurchase(purchase: Omit<Advantage, "id">) {
    setV5Advantages(rows => {
      const existing = rows.find(a => a.type === purchase.type && a.name === purchase.name);
      return existing
        ? rows.map(a => a.id === existing.id ? { ...a, ...purchase } : a)
        : [...rows, { ...purchase, id: makeId() }];
    });
  }
  const [advSearch, setAdvSearch] = useState("");
  const [advCategory, setAdvCategory] = useState<"all" | "background" | "merit" | "flaw" | "loresheet">("background");
  const [customAdvOpen, setCustomAdvOpen] = useState(false);
  const [customAdvName, setCustomAdvName] = useState("");
  const [customAdvType, setCustomAdvType] = useState<"background" | "merit" | "flaw" | "loresheet">("merit");
  const [customAdvDots, setCustomAdvDots] = useState(1);
  const [customAdvDesc, setCustomAdvDesc] = useState("");
  const [v5Touchstones,setV5Touchstones] = useState<Touchstone[]>(()=>roman.slice(0,3).map(id=>({id,name:"",conviction:"",bond:"Família"})));
  const [adjustGeneration,setAdjustGeneration]=useState(false);
  const [age,setAge]=useState("Neófito");
  const [thinBloodTraits,setThinBloodTraits]=useState<{merit:string[];flaw:string[]}>({merit:[],flaw:[]});
  const [faction,setFaction]=useState("");

  const [sect, setSect] = useState<Sect>("Camarilla");
  const [status, setStatus] = useState(1);
  const [sealedSect,setSealedSect]=useState("");
  const [portalPhase, setPortalPhase] = useState<PortalPhase>("closed");
  useEffect(() => {
    if (step !== 5 && portalPhase === "open") setPortalPhase("table");
  }, [step, portalPhase]);
  const [inventorySlots,setInventorySlots]=useState<string[]>(()=>Array(3).fill(""));
  const [havenSite,setHavenSite]=useState("");
  const [savedWeb,setSavedWeb]=useState(emptyWeb);
  const [expandedLore,setExpandedLore]=useState("");
  const [tenets,setTenets]=useState(["","",""]);

  const ancilla=age==="Ancilla" && clan!=="Sangue-Ralo";
  const startingXp=ancilla?35:age==="Neófito"?15:0;
  function changeSkills(values:SkillsMap) {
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

  const { homebrewItems } = useWizardCatalog({
    campaignId: campaign.id,
    system,
    isStoryteller,
    allowPlayerHomebrew: campaign.allowPlayerHomebrew,
  });

  useEffect(() => {
    if (!open) return;
    setMode(initialMode);
    setStep(0);
    setPlayerName(defaultPlayerName);
    setGeneration(13); setAge("Neófito"); setAdjustGeneration(false);
    setBloodPotency(1);
    const initialClan=isV20 || initialMode==="quick" ? "Brujah" : "";
    setClan(initialClan); setClanCandidate(initialClan || "Brujah"); setBrowseClan(true); setV5Disciplines([]);
    setPredatorName(""); setPredatorPower(undefined);
    setHunt({name:"",spec:-1,disc:-1,power:undefined,contacts:2});
  }, [open, initialMode, defaultPlayerName,isV20]);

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
  const inheritedAdvantages: Advantage[] = isThinBloodV5 ? [] : v5Predator.grantsAdvantages.map((g, i) => ({
    ...g, id: "predator:" + v5Predator.name + ":" + i,
    description: g.description + " (Predador: " + v5Predator.name + ")",
  }));
  const havenDots = v5Advantages.find(a => a.name === "Refúgio")?.dots ?? 0;
  if (portalPhase === "sealed" && sealedSect !== sect) setSealedSect(sect);
  const webSources = sources(sire,sireClan,sealedSect,[...inheritedAdvantages,...v5Advantages],v5Touchstones);
  const sourceVersion = JSON.stringify(webSources);
  const [lastSources,setLastSources] = useState("");
  const bloodWeb = syncWeb(savedWeb, webSources);
  const unnamedLinks = bloodWeb.nodes.filter(n => !n.name.trim()).length;
  if (lastSources !== sourceVersion) {
    setLastSources(sourceVersion);
    setSavedWeb(bloodWeb);
  }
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
    !isV20 && !isThinBloodV5
      ? (v5Predator?.disciplineOptions[predatorDiscIdx] ?? null)
      : null;

  const humanity = clamp(7 - Number(ancilla) + (isThinBloodV5 ? 0 : v5Predator.humanityDelta),0,10);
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
    if (!huntReady || !inspectedHunt) return;
    setHumanityChange(clamp(7 - Number(ancilla) + inspectedHunt.humanityDelta, 0, 10) - humanity);
    setPredatorName(hunt.name); setPredatorDiscIdx(hunt.disc); setPredatorSpecIdx(hunt.spec);
    setContacts(hunt.contacts); setPredatorPower(hunt.power);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setStep(3);
    else setHuntConfirmed(true);
  }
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
      v20Disciplines,
      v20Virtues,
      v20Backgrounds,
      v20Merits,
      v20Flaws,
    ]
  );

  const stepErrors = {...v5CreationValidation.stepErrors};
  if(!name.trim()) stepErrors.identidade=["Dê um nome ao personagem.",...(stepErrors.identidade??[])];
  if(!clan) stepErrors.cla=["Consagre seu clã.",...(stepErrors.cla??[])];
  if(!isThinBloodV5 && (!predatorName || !predatorPower || huntPending))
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
      setHunt({name:"",spec:-1,disc:-1,contacts:2,power:undefined});
    }
  }

  const renderV20Bonus = (label: string, base: number, dots: number, cost: number, onChange: (dots: number) => void) => (
    <select
      aria-label={`Pontos de Bônus para ${label}`}
      className="input-dark rounded px-1.5 py-0.5 text-[10px]"
      value={dots}
      onChange={(event) => onChange(Number(event.target.value))}
    >
      <option value={0}>Sem bônus</option>
      {Array.from({ length: 5 - base }, (_, index) => index + 1).map((bonus) => (
        <option key={bonus} value={bonus}>{base + bonus}● · {bonus * cost} pts</option>
      ))}
    </select>
  );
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

  const handleSubmit = async () => {
    if (!name.trim() || saving || (strict && !activeValidation.isValid)) return;
    if (!isV20 && mode === "guided" && (!clan || (!isThinBloodV5 && (!predatorName || huntPending)))) return;
    if (!isV20 && mode === "guided" && Object.values(v5Attrs).some(n => n < 1)) return;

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
              healthMax: calcDerivedHealthMax(quickAttrs.stamina),
              willpowerMax: calcDerivedWillpowerMax(quickAttrs.composure, quickAttrs.resolve),
            },
          });
          pushToast({ title: "Ficha criada!", variant: "success" });
          onClose();
          onCreated(id);
          return;
        } else {
          const defaults = createDefaultV20Data(generation);
          const quickSystemData: V20SystemData = {
            ...defaults,
            attributes: isNosferatuV20 ? { ...defaults.attributes, appearance: 0 } : defaults.attributes,
            weakness: v20ClanInfo.weakness,
          };
          const id = await createCharacter({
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
          onClose();
          onCreated(id);
          return;
        }
      }

      if (!isV20) {
        const applyPredator = !isThinBloodV5;
        const chosenPredSpec = applyPredator
          ? (v5Predator.specialtyOptions[predatorSpecIdx] ?? v5Predator.specialtyOptions[0])
          : undefined;
        const finalSpecialties: Specialty[] = [...v5Specialties];
        if (
          chosenPredSpec &&
          !finalSpecialties.some(
            (s) => s.skill === chosenPredSpec.skill && s.label === chosenPredSpec.label
          )
        ) {
          finalSpecialties.push({
            id: makeId(),
            skill: chosenPredSpec.skill,
            label: chosenPredSpec.label,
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
            skills: v5Skills,
            specialties: finalSpecialties.slice(0, 100),
            disciplines: finalDisciplines.slice(0, 50),
            advantages: finalAdvantages,
            touchstones: v5Touchstones.filter(t=>t.name.trim()),
            xpCurrent: startingXp, xpTotal: startingXp, hunger: 1,
            systemData: {...embraceData, bloodWeb, havenSite:havenDots ? havenSite : "", ...(isThinBloodV5 && {thinBloodTraits}), age, faction, sealedSect, havenModules:havenOptions.filter(o => v5Advantages.some(a => a.id === havenId(o.name))).map(o => o.name), sect, status, crest:clan, tenets:tenets.filter(Boolean)},
            inventory: inventorySlots.flatMap((name,i)=>name ? [{id:makeId(),name,category:essentials[i][0],quantity:1,notes:""}] : []),
            healthMax: calcDerivedHealthMax(v5Attrs.stamina),
            willpowerMax: calcDerivedWillpowerMax(v5Attrs.composure, v5Attrs.resolve),
          },
        });
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setAwakening(true);
          await new Promise<void>(resolve => window.setTimeout(resolve, 700));
          setAwakening(false);
        }
        pushToast({ title: `${name.trim()} entrou na crônica!`, variant: "success" });
        onClose();
        onCreated(id);
      } else {
        const defaults = createDefaultV20Data(v20EffectiveGeneration);
        const finalPath = clamp(v20Virtues.conscience + v20Virtues.selfControl, 0, 10);
        const finalWp = clamp(v20Virtues.courage, 1, 10);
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
          bloodPoolCurrent: v20GenRules.bloodPoolMax,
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
        onClose();
        onCreated(id);
      }
    } catch (err) {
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
    <fieldset className="blood-ritual">
      <legend>Como aconteceu seu Abraço?</legend>
      <div className="mortal-lives">
        {embraceScenes.map(({ title, icon: Icon }) => (
          <button key={title} type="button" aria-pressed={embrace === title} onClick={() => setEmbrace(title)}>
            <Icon size={20} aria-hidden="true" />{title}
          </button>
        ))}
        <button type="button" aria-pressed={!embrace} onClick={() => setEmbrace("")}>
          <CircleHelp size={20} aria-hidden="true" />Decidir depois
        </button>
      </div>
      {embrace && (
        <label className="grid gap-1">
          {embraceScenes.find(scene => scene.title === embrace)?.prompt}
          <textarea className="input-dark rounded-xl px-3 py-2" rows={2} maxLength={1800}
            placeholder="Conte o que seu personagem lembra (opcional)"
            value={embraceMemory} onChange={(event) => setEmbraceMemory(event.target.value)} />
        </label>
      )}
      <EmbraceLineage campaignId={campaign.id} clans={v5ClanOptions} sire={sire} sireClan={sireClan}
        onName={setSire} onClan={setSireClan} />
    </fieldset>
  );

  const vampireLivePreview = (
    <div className="space-y-3 text-xs">
      {!isV20 && <div className="blood-ritual">
        <div className="blood-portrait" data-clan={clan} style={clanStyle(clan)}>{avatarUrl && <img src={avatarUrl} alt={name || "Retrato"}/>}<span key={clan} data-impact={consecrating || undefined} className={clan ? "vitae-wax" : "vitae-empty"} style={clanStyle(clan)}><ClanSigil name={clan}/></span><strong>{name || clan || "Sem nome"}</strong>{concept && <small>{concept}</small>}</div>
        <p>{generation}ª · {age} · Potência {clamp(bloodPotency + (isThinBloodV5 ? 0 : v5Predator?.bloodPotencyDelta ?? 0),0,10)}</p>
        {step===6 && unnamedLinks>0 && <p>{unnamedLinks} {unnamedLinks===1?"vínculo":"vínculos"} sem nome na teia</p>}
        {(sire || sireClan) && <p>Senhor · {sire || "Desconhecido"}{sireClan && " · " + sireClan}</p>}
        {embrace && <p>Abraço · {embrace}</p>}
        <p>Fome 1/5 · 0 Manchas</p>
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

      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-black/35 p-2 text-center">
        <div>
          <p className="text-[10px] text-[var(--text-muted)]">Vitalidade</p>
          <p className="font-mono font-bold text-red-300">
            {isV20 ? 7 : calcDerivedHealthMax(v5Attrs.stamina)}
          </p>
        </div>
        <div>
          <p className="text-[10px] text-[var(--text-muted)]">Força de Vont.</p>
          <p className="font-mono font-bold text-amber-200">
            {isV20
              ? clamp(v20Virtues.courage, 1, 10)
              : calcDerivedWillpowerMax(v5Attrs.composure, v5Attrs.resolve)}
          </p>
        </div>
        <div>
          <p className="text-[10px] text-[var(--text-muted)]">Humanidade</p>
          <p className="font-mono font-bold text-sky-200" data-humanity-change={humanityChange ? (humanityChange > 0 ? "gain" : "loss") : undefined}>
            {isV20
              ? clamp(v20Virtues.conscience + v20Virtues.selfControl, 0, 10)
              : humanity}
            {!!humanityChange && <small className="vitae-delta">{humanityChange > 0 ? "+" : ""}{humanityChange}</small>}
          </p>
        </div>
      </div>

      {!isV20 && !isThinBloodV5 && predatorName ? (
        <div className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-[11px]">
          <span className="text-[var(--text-muted)]">Predador: </span>
          <span className="font-semibold text-amber-200">{v5Predator.name}</span>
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

  return (
    <WizardShell
      open={open}
      onClose={onClose}
      system={system}
      title={isV20 ? "Ritual do Abraço (V20)" : "Ritual do Abraço (V5)"}
      subtitle={
        isV20
          ? "Vampiro: A Máscara 20ª Edição — Códice de Criação."
          : `CRÔNICA DA NOITE • O RITUAL DO ABRAÇO · ${step+1}/${steps.length}`
      }
      mode={mode}
      onModeChange={next=>{if(next==="quick" && !clan) {handleSelectV5Clan("Brujah");setClanCandidate("Brujah");} setMode(next);}}
      nextAction={!isV20 && mode==="guided" ? step===1 && (browseClan || !clan || clanCandidate!==clan) ?
        {label:"Consagrar este sangue", disabled:!clanCandidate, run:confirmClan} :
        step===1 && !isThinBloodV5 && remainingPowers>0 && strict ?
        {label:"Falta"+(remainingPowers===1?" 1 poder":"m "+remainingPowers+" poderes"),disabled:true,run:()=>{}} :
        step===2 && !isThinBloodV5 && (huntPending || huntConfirmed) ? {label:"Assumir esta predação",disabled:!huntReady || huntConfirmed,run:confirmHunt} : undefined : undefined}
      atmosphere={!isV20 && mode==="guided" ? clanStyle(step===1 ? clanCandidate : clan) : undefined}
      steps={steps}
      stepIndex={step}
      onStepChange={setStep}
      ruleErrors={mode === "guided" ? activeValidation.errors : []}
      stepErrors={mode === "guided" ? activeValidation.stepErrors : undefined}
      isStoryteller={isStoryteller}
      allowHouseRules={allowHouseRules}
      onToggleHouseRules={setAllowHouseRules}
      canSubmit={Boolean(name.trim()) && (isV20 || mode === "quick" || (Boolean(clan) && (isThinBloodV5 || (Boolean(predatorName) && !huntPending)) && Object.values(v5Attrs).every(n => n >= 1))) && (mode === "quick" || allowHouseRules || activeValidation.isValid)}
      submitting={saving}
      submitLabel="Concluir Abraço"
      onSubmit={handleSubmit}
      watermarkSrc={getClanSymbolSrc(clan)}
      watermarkIsMask
      livePreview={vampireLivePreview}
    >
      {awakening && <AwakeningVeil clan={clan}/>}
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
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Clã
              </label>
              <div className="flex items-center gap-2">
                <ClanCrestBadge clanName={clan} />
                <select
                  value={clan}
                  onChange={(e) =>
                    isV20 ? handleSelectV20Clan(e.target.value) : handleSelectV5Clan(e.target.value)
                  }
                  className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                >
                  {(isV20 ? v20ClanOptions : v5ClanOptions).map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} {c.origem === "homebrew" ? "(Homebrew)" : ""}
                    </option>
                  ))}
                </select>
              </div>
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
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="v5-identity-name" className="block text-xs font-medium text-[var(--text-secondary)]">
                  Nome do Vampiro *
                </label>
                <input id="v5-identity-name" required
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
                  aria-label="Jogador" value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>


              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Ambição / Desejo
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    aria-label="Ambição" value={ambition}
                    onChange={(e) => setAmbition(e.target.value)}
                    placeholder="Ambição"
                    className="input-dark rounded-xl px-2.5 py-2 text-xs"
                  />
                  <input
                    type="text"
                    aria-label="Desejo" value={desire}
                    onChange={(e) => setDesire(e.target.value)}
                    placeholder="Desejo"
                    className="input-dark rounded-xl px-2.5 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
            <fieldset className="age-register"><legend>Idade no sangue</legend>
              <div className="age-cards">{["Sangue-Ralo","Neófito","Ancilla"].map((item,i)=>{
                const Icon=[Droplet,HeartPulse,Crown][i];
                return <button type="button" key={item} aria-pressed={age===item} onClick={()=>{
                  const g=[14,13,11][i];
                  setAge(item); setGeneration(g); setBloodPotency([0,1,2][i]); setAdjustGeneration(false);
                  if(clan && (item==="Sangue-Ralo")!==isThinBloodV5) setClanCandidate(item==="Sangue-Ralo"?"Sangue-Ralo":"Brujah");
                }}><Icon/><span>{item}</span><small>{["14ª–16ª","12ª–13ª","10ª–11ª"][i]} geração</small></button>;
              })}</div>
              <button type="button" className="ritual-disclose" aria-expanded={adjustGeneration} onClick={()=>setAdjustGeneration(!adjustGeneration)}>Ajustar geração · {generation}ª</button>
              {adjustGeneration && <div className="ritual-picks">{(age==="Sangue-Ralo"?[14,15,16]:age==="Ancilla"?[10,11]:[12,13]).map(g=>
                <button key={g} type="button" aria-pressed={generation===g} onClick={()=>{setGeneration(g);setAdjustGeneration(false);}}>{g}ª geração</button>)}</div>}
            </fieldset>
            <MortalConceptPicker value={concept} onChange={setConcept}/>
            {embracePicker}
            <ImageUpload value={avatarUrl} onChange={setAvatarUrl} label="Retrato" showPreview />
          </div>
        ) : step === 1 ? (
          <div className="vitae-page">
            <ClanAltar consecrating={consecrating} clans={v5ClanOptions} candidate={clanCandidate} browsing={browseClan || clanCandidate!==clan} onReopen={()=>{setConsecrating(false);setBrowseClan(true);}} onInspect={setClanCandidate}>
            {clanCandidate!==clan && v5Disciplines.some(d=>!clanDiscOptions(clanCandidate).includes(d.name)) &&
              <p role="status">Ao consagrar, serão removidas as disciplinas incompatíveis e seus poderes: {v5Disciplines.filter(d=>!clanDiscOptions(clanCandidate).includes(d.name)).map(d=>d.name).join(", ")}.</p>}
            {clanCandidate==="Sangue-Ralo" && clan!==clanCandidate && predatorName && <p role="status">Consagrar Sangue-Ralo remove a predação {predatorName} e os benefícios da caça.</p>}
            {!browseClan && clan && clanCandidate===clan && (isThinBloodV5 ? <p>Sangue-Ralo começa sem disciplinas de clã.</p> :
              <section className="clan-disciplines"><div className="register-heading"><h4>Disciplinas do clã</h4>
                {v5Disciplines.length>0 && <button type="button" className="ritual-disclose" onClick={()=>updateDisciplines([])}>Refazer</button>}</div>
                <p aria-live="polite">{!v5Disciplines.some(d=>d.level===2)?"Escolha a disciplina principal (2 pontos).":!v5Disciplines.some(d=>d.level===1)?"Agora escolha a disciplina secundária (1 ponto).":"Disciplinas definidas · Escolha os poderes dentro de cada janela (ou clique em uma janela para trocar)."}</p>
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
                    }}><DisciplineFace compact name={name}/><span className="glass-dots">{[1,2].map(n=><Diamond key={n} size={13} fill={(disc?.level??0)>=n?"currentColor":"none"}/>)}</span>
                      <small>{disc?.level===2?"Principal · 2 pontos":disc?"Secundária · 1 ponto":"Escolher disciplina"}</small></button>
                    {disc && Array.from({length:disc.level},(_,j)=><PowerSlot key={j} modalTitle={name+" · Poder "+(j+1)} label={"Poder "+(j+1)} value={disc.powers[j]} disabled={j>disc.powers.length}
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
          <div className="space-y-4">
            <BloodAllocation house={allowHouseRules} order={attributeOrder} setOrder={setAttributeOrder} traits={ATTRIBUTES} targets={V5_ATTRIBUTE_TARGETS} values={v5Attrs} change={setV5Attrs}/>
          </div>
        ) : step === 4 ? (
          <div className="space-y-4">
            <div className="blood-pillars">{V5_SKILL_SPREADS.map(sp=><button className="codex-entry" key={sp.id} type="button" aria-pressed={skillSpread===sp.id} onClick={()=>{if (sp.id === skillSpread) return; setSkillSpread(sp.id); if (!allowHouseRules) changeSkills(fitSkillSpread(SKILLS, sp.targets, v5Skills));}}><strong>{sp.label}</strong><small>{sp.description}</small></button>)}</div>
            <BloodAllocation house={allowHouseRules} order={skillOrder} setOrder={setSkillOrder} traits={SKILLS} skill targets={V5_SKILL_SPREADS.find(sp => sp.id === skillSpread)!.targets} values={v5Skills} change={changeSkills} extra={key=>{
              if(!v5Skills[key]||!V5_FREE_SPECIALTY_SKILLS.includes(key))return null;
              const id="obrigatoria-"+key;
              const update=(label:string)=>setV5Specialties(old=>[...old.filter(s=>s.id!==id),...(label?[{id,skill:key,label}]:[])]);
              const choices:Record<string,string[]>={academics:["História da Arte","Teologia","Direito"],craft:["Escultura","Alfaiataria"],performance:["Violino","Oratória"],science:["Química","Astronomia"]};
              return <div><label>Especialidade obrigatória<input value={v5Specialties.find(s=>s.id===id)?.label??""} onChange={e=>update(e.target.value)}/></label><div className="blood-chips">{choices[key].map(label=><button type="button" key={label} onClick={()=>update(label)}>{label}</button>)}</div></div>;
            }}/>
            <div className="rounded-xl border border-white/10 bg-black/30 p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-amber-200">
                  Especialidades ({v5Specialties.length} / {v5CreationValidation.minTotalSpecialties})
                </span>
                {v5CreationValidation.requiredFreeSpecialties.length > 0 ? (
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    Obrigatórias:{" "}
                    {v5CreationValidation.requiredFreeSpecialties
                      .map((k) => SKILLS.find((s) => s.key === k)?.label ?? k)
                      .join(", ")}
                  </span>
                ) : null}
              </div>
              {v5Specialties.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {v5Specialties.map((sp) => (
                    <span
                      key={sp.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-950/35 px-2.5 py-1 text-[11px] text-amber-100"
                    >
                      <span>
                        {SKILLS.find((s) => s.key === sp.skill)?.label ?? sp.skill}: {sp.label}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setV5Specialties((prev) => prev.filter((item) => item.id !== sp.id))
                        }
                        aria-label={`Remover especialidade ${sp.label}`}
                        className="text-zinc-400 hover:text-red-300"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}
              <div className="flex flex-wrap gap-2">
                <select
                  value={newSpecSkill}
                  onChange={(e) => setNewSpecSkill(e.target.value as SkillKey)}
                  className="input-dark rounded-lg px-2.5 py-1.5 text-xs"
                >
                  {SKILLS.filter((s) => !strict || (v5Skills[s.key] ?? 0) >= 1).map((s) => {
                    const isFree = V5_FREE_SPECIALTY_SKILLS.includes(s.key);
                    return (
                      <option key={s.key} value={s.key}>
                        {s.label}
                        {isFree ? " (Gratuita)" : ""}
                      </option>
                    );
                  })}
                </select>
                <input
                  type="text"
                  value={newSpecName}
                  onChange={(e) => setNewSpecName(e.target.value)}
                  aria-label="Especialidade livre" placeholder="Especialidade livre..."
                  className="input-dark flex-1 rounded-lg px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newSpecName.trim()) return;
                    if (strict && v5Specialties.some((specialty) =>
                      specialty.skill === newSpecSkill &&
                      specialty.label.trim().toLocaleLowerCase("pt-BR") === newSpecName.trim().toLocaleLowerCase("pt-BR")
                    )) {
                      pushToast({ title: "Especialidade já adicionada", variant: "error" });
                      return;
                    }
                    if (strict && (v5Skills[newSpecSkill] ?? 0) < 1) {
                      pushToast({
                        title: "Perícia sem pontos",
                        description: "A especialidade exige ao menos 1● na perícia.",
                        variant: "error",
                      });
                      return;
                    }
                    setV5Specialties((prev) => [
                      ...prev,
                      { id: makeId(), skill: newSpecSkill, label: newSpecName.trim() },
                    ]);
                    setNewSpecName("");
                  }}
                  className="btn-ghost-glass rounded-lg px-3 py-1.5 text-xs"
                >
                  Adicionar
                </button>
              </div>
            </div>
          </div>
        ) : step === 2 ? (
          <section className="vitae-page">
            {isThinBloodV5 ? <p>Sangue-Ralo começa sem tipo de predador. Você pode seguir para os atributos.</p> :
              <div className="vitae-hunts" inert={huntConfirmed} data-confirmed={huntConfirmed || undefined}>{v5PredatorOptions.map(pred=>{
                const active=pred.name===hunt.name;
                return <div className="vitae-hunt" key={pred.name}>
                  <button className="vitae-hunt-choice" type="button" aria-expanded={active} onClick={()=>{
                    if(!active) setHunt(pred.name===predatorName ? {name:predatorName,disc:predatorDiscIdx,spec:predatorSpecIdx,contacts,power:predatorPower} :
                      {name:pred.name,disc:-1,spec:-1,power:undefined,contacts:2});
                  }}><PredatorEmblem name={pred.name}/><strong>{pred.name==="Sandman"?"João Pestana":pred.name.split(" (")[0]}</strong><span>{pred.summary}</span>
                    <small>{pred.humanityDelta ? "Humanidade "+(pred.humanityDelta>0?"+":"")+pred.humanityDelta :
                      pred.grantsAdvantages[0]?.name ?? "Disciplina +1"}</small>{predatorName===pred.name && <Check size={16}/>}</button>
                  {active && <article className="vitae-hunt-detail"><h3>{pred.name}</h3>
                    <section><h4>Você recebe</h4><ul className="hunt-grants">{pred.grantsAdvantages.map(g=><li key={g.name} data-flaw={g.type==="flaw"}>
                      <b>{g.type==="flaw"?"Defeito":"Vantagem"} · {g.dots}</b> {g.name}<p>{g.description}</p></li>)}
                      {pred.humanityDelta!==0 && <li>Humanidade {pred.humanityDelta>0?"+":""}{pred.humanityDelta}</li>}
                      {!!pred.bloodPotencyDelta && <li>Potência do Sangue +{pred.bloodPotencyDelta}</li>}</ul></section>
                    <section><h4>Você escolhe</h4>
                    {pred.name==="Extorsionário" && <fieldset><legend>Distribua três pontos</legend><div className="ritual-picks">
                      {[0,1,2,3].map(n=><button type="button" key={n} aria-pressed={hunt.contacts===n} onClick={()=>setHunt({...hunt,contacts:n})}>{n} Contatos · {3-n} Recursos</button>)}</div></fieldset>}
                    <fieldset><legend>Especialidade</legend><div className="ritual-picks">{pred.specialtyOptions.map((sp,i)=>{
                      const skill=SKILLS.find(k=>k.key===sp.skill)?.label;
                      return <button type="button" key={i} aria-pressed={hunt.spec===i} onClick={()=>setHunt({...hunt,spec:i})}>{skill && !sp.label.toLocaleLowerCase().startsWith(skill.toLocaleLowerCase())?skill+" · ":""}{sp.label}</button>;
                    })}</div></fieldset>
                    <fieldset><legend>Disciplina · +1 ponto</legend><div className="ritual-picks">{pred.disciplineOptions.map((d,i)=><button key={d} type="button" aria-pressed={hunt.disc===i} onClick={()=>{if(hunt.disc!==i)setHunt({...hunt,disc:i,power:undefined});}}><DisciplineFace compact name={d}/></button>)}</div></fieldset>
                    {huntDiscipline && <PowerSlot key={huntDiscipline} label={"Poder da caça · "+huntDiscipline} options={huntPowers} value={hunt.power} onChange={power=>setHunt({...hunt,power})}/>}</section>
                  </article>}
                </div>;
              })}</div>}
          </section>
        ) : step === 5 ? (
          <div className="space-y-4">
            <NightPortals clan={clan} characterName={name} sect={sect} status={status} faction={faction} phase={portalPhase}
              setPhase={setPortalPhase} setStatus={setStatus} setFaction={setFaction}
              choose={next => {
                if (next !== sect) {
                  setSect(next);
                  setFaction("");
                  setStatus(1);
                }
                setPortalPhase("open");
              }}
            />
            {portalPhase === "sealed" && <>
            <section className="domain-ledger" aria-label="Orçamento pessoal">
              <h3>Compras pessoais</h3><div aria-live="polite"><strong>{v5CreationValidation.advDots} / {ancilla?9:7}</strong>
              <span>Vantagens e Antecedentes</span></div>
              <div aria-live="polite"><strong>{v5CreationValidation.flawDots} / {ancilla?4:2}</strong><span>Defeitos pessoais</span></div>
            </section>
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
            {!isThinBloodV5 && <section className="predator-bequest"><header><Droplet/><h3>Herança da caça</h3><b>0 pontos pessoais</b></header>
              {predatorName ? <><h4>{v5Predator.name}</h4>
              <ul>{inheritedAdvantages.map(a => <li key={a.id}><strong>{a.name}</strong> · {a.dots} em {a.type==="flaw"?"Defeitos":"Vantagens"}</li>)}
              {chosenPredatorDiscipline && <li>{chosenPredatorDiscipline} +1{predatorPower && " · "+predatorPower.name}</li>}
              {v5Predator.specialtyOptions[predatorSpecIdx] && <li>Especialidade · {v5Predator.specialtyOptions[predatorSpecIdx].label}</li>}
              {!!v5Predator.humanityDelta && <li>Humanidade {v5Predator.humanityDelta>0?"+":""}{v5Predator.humanityDelta}</li>}
              {!!v5Predator.bloodPotencyDelta && <li>Potência do Sangue +{v5Predator.bloodPotencyDelta}</li>}</ul></> :
              <p>Confirme seu predador no Ato III para ver os benefícios herdados.</p>}
            </section>}
            <DomainPanel purchases={v5Advantages}
              setModule={changeHaven} haven={havenDots} setHaven={dots => changeHaven("Refúgio", dots)}
            />
            {havenDots>0 && <fieldset className="pact-dots"><legend>Tipo de local</legend>{["Cobertura","Cripta","Galpão","Clube"].map(site=><button type="button" key={site} aria-pressed={havenSite===site} onClick={()=>setHavenSite(havenSite===site?"":site)}>{site}</button>)}</fieldset>}
            <section className="predator-bequest"><h3>O Que Você Carrega na Noite</h3>{essentials.map(([label,...items],i)=><fieldset className="pact-dots" key={label}><legend>{label}</legend>{items.map(item=><button key={item} type="button" aria-pressed={inventorySlots[i]===item} onClick={()=>setInventorySlots(old=>old.map((v,j)=>i===j?(v===item?"":item):v))}>{item}</button>)}</fieldset>)}</section>
            {/* Added advantages */}
            {v5Advantages.length > 0 ? (
              <div className="space-y-2 rounded-xl border border-amber-500/25 bg-black/35 p-3">
                <span className="text-xs font-semibold text-amber-200">
                  Compras pessoais ({v5Advantages.length})
                </span>
                <div className="space-y-1.5">
                  {v5Advantages.map((adv) => (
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
                        <button type="button" aria-label={"Aumentar "+adv.name} disabled={adv.dots>=(V5_ADVANTAGES_CATALOG.find(a=>a.name===adv.name)?.maxDots??5)} onClick={()=>setV5Advantages(old=>old.map(a=>a.id===adv.id?{...a,dots:a.dots+1}:a))}><Plus size={14} aria-hidden="true" /></button>
                        </>}
                        <button
                          type="button"
                          onClick={() =>
                            adv.name === "Refúgio" ? changeHaven("Refúgio", 0) : setV5Advantages((prev) => prev.filter((a) => a.id !== adv.id))
                          }
                          className="p-1 text-zinc-400 hover:text-red-400"
                          aria-label={`Remover ${adv.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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
                  onClick={() => setCustomAdvOpen((v) => !v)}
                  className="btn-ghost-glass inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px]"
                >
                  <Plus className="h-3 w-3" /> Customizado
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
                      type="button"
                      onClick={() => {
                        if (!customAdvName.trim()) return;
                        if (customAdvType === "loresheet") {
                          const name = customAdvName.trim();
                          if (loreRestriction(name) || v5Advantages.some(a => a.id === loreId(name, customAdvDots))) return;
                          setV5Advantages(old => toggleLore(old, name, customAdvDots, customAdvDesc.trim() || "Benefício da crônica"));
                          setCustomAdvOpen(false);
                          return;
                        }
                        if (customAdvType==="background" && customAdvName.trim()==="Status") {
                          setStatus(customAdvDots); setCustomAdvOpen(false); return;
                        }
                        if (customAdvName.trim() === "Refúgio") {
                          changeHaven("Refúgio", customAdvDots);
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
                            disabled={!selected && Boolean(loreRestriction(entry.name))}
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
                            disabled={entry.name === "Sem Refúgio" && havenDots > 0}
                            aria-pressed={v5Advantages.some(a => matches(a) && a.dots === dots)}
                            onClick={() => setPersonalPurchase({ type: entry.type, name: entry.name, dots, description: entry.summary })}>{dots}♦</button>;
                        })}
                      {entry.name==="Máscara" && v5Advantages.some(a=>a.name==="Máscara" && a.dots>=2) && ["Zerado","Sapateiro"].map(name=>{
                        const id="mask:"+name, paid=v5Advantages.some(a=>a.id===id);
                        return <button key={id} type="button" aria-pressed={paid} onClick={()=>setV5Advantages(old=>paid ? old.filter(a=>a.id!==id) : [...old,{id,name,type:"merit",dots:1,description:"Especialização de Máscara"}])}>{name} (1•)</button>;
                      })}
                      </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>

            <button className="blood-seal" type="button" onClick={()=>setStep(6)}><Check className="inline-block size-4" aria-hidden="true" /> Continuar para a teia</button>
            </>}
          </div>
        ) : step===6 ? (
          <BloodWebBoard web={bloodWeb} change={setSavedWeb} name={name} clan={clan} avatar={avatarUrl}/>
        ) : (
          <div className="space-y-4">
            <HumanitySanctuary humanity={humanity} anchors={v5Touchstones} onChange={setV5Touchstones}/>
            <div className="blood-ritual"><h4>Princípios da crônica</h4><div className="blood-chips">{["Proteja os inocentes","Respeite o domínio alheio","Nunca traia a coterie"].map(v=><button key={v} type="button" disabled={tenets.includes(v)||tenets.every(t=>t.trim())} onClick={()=>setTenets(old=>old.map((t,i)=>i===old.findIndex(x=>!x.trim())?v:t))}>{v}</button>)}</div>{tenets.map((value,i)=><input key={i} aria-label={`Princípio ${i+1}`} maxLength={300} value={value} onChange={e=>setTenets(tenets.map((v,j)=>i===j?e.target.value:v))}/>)}</div>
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
