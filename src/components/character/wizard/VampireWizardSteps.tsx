"use client";

import { Check, Plus, Search, ShieldAlert, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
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
  validateV5AttributeSpread,
  validateV5SkillSpread,
  type V5DisciplinePowerEntry,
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

const V5_STEPS: readonly WizardStepDef[] = [
  { id: "identidade", label: "Identidade" },
  { id: "cla", label: "Clã" },
  { id: "atributos", label: "Atributos" },
  { id: "pericias", label: "Perícias" },
  { id: "predador", label: "Predador" },
  { id: "disciplinas", label: "Disciplinas" },
  { id: "vantagens", label: "Vantagens" },
];

const V20_STEPS: readonly WizardStepDef[] = [
  { id: "identidade", label: "Identidade & Clã" },
  { id: "atributos", label: "Atributos" },
  { id: "habilidades", label: "Habilidades" },
  { id: "disciplinas", label: "Disciplinas & Virtudes" },
  { id: "vantagens", label: "Qualidades & Revisão" },
];

const V5_SUGGESTED_ATTRS: AttributesMap = {
  strength: 3,
  dexterity: 3,
  stamina: 2,
  charisma: 4,
  manipulation: 2,
  composure: 3,
  intelligence: 2,
  wits: 2,
  resolve: 1,
};

function buildSuggestedSkills(spreadId: V5SkillSpreadId): SkillsMap {
  const base = createDefaultSkills();
  const order: SkillKey[] = [
    "athletics",
    "brawl",
    "stealth",
    "persuasion",
    "subterfuge",
    "insight",
    "intimidation",
    "etiquette",
    "streetwise",
    "awareness",
    "investigation",
    "academics",
    "occult",
    "firearms",
    "larceny",
    "drive",
    "medicine",
  ];
  const spread = V5_SKILL_SPREADS.find((s) => s.id === spreadId) ?? V5_SKILL_SPREADS[1];
  let idx = 0;
  for (const [dotsStr, rawCount] of Object.entries(spread.targets)) {
    const dots = Number(dotsStr);
    const count = Number(rawCount) || 0;
    for (let i = 0; i < count && idx < order.length; i++) {
      base[order[idx++]] = dots;
    }
  }
  return base;
}

function formatSpreadRemaining(remaining: Record<1 | 2 | 3 | 4, number>): string {
  return ([4, 3, 2, 1] as const)
    .map((d) => `${d}●: ${remaining[d] > 0 ? `faltam ${remaining[d]}` : remaining[d] < 0 ? `excedeu ${Math.abs(remaining[d])}` : "ok"}`)
    .join(" · ");
}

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
  const [saving, setSaving] = useState(false);
  const [allowHouseRules, setAllowHouseRules] = useState(false);

  const strict = mode === "guided" && !allowHouseRules;

  // Shared identity state
  const [name, setName] = useState("");
  const [playerName, setPlayerName] = useState(defaultPlayerName);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [concept, setConcept] = useState("");
  const [sire, setSire] = useState("");
  const [clan, setClan] = useState("Brujah");
  const [generation, setGeneration] = useState(13);

  // V5 specific state
  const [bloodPotency, setBloodPotency] = useState(1);
  const [ambition, setAmbition] = useState("");
  const [desire, setDesire] = useState("");
  const [v5Attrs, setV5Attrs] = useState<AttributesMap>(() => ({
    ...createDefaultAttributes(),
    strength: 3,
    dexterity: 2,
    stamina: 2,
    charisma: 3,
    manipulation: 2,
    composure: 2,
    intelligence: 2,
    wits: 2,
    resolve: 2,
  }));
  const [skillSpread, setSkillSpread] = useState<V5SkillSpreadId>("balanced");
  const [v5Skills, setV5Skills] = useState<SkillsMap>(() => createDefaultSkills());
  const [v5Specialties, setV5Specialties] = useState<Specialty[]>([]);
  const [newSpecSkill, setNewSpecSkill] = useState<SkillKey>("academics");
  const [newSpecName, setNewSpecName] = useState("");

  const [predatorName, setPredatorName] = useState<string>(V5_PREDATOR_COMPENDIUM[0].name);
  const [predatorSpecIdx, setPredatorSpecIdx] = useState(0);
  const [predatorDiscIdx, setPredatorDiscIdx] = useState(0);

  const [v5Disciplines, setV5Disciplines] = useState<Discipline[]>([
    { id: "d-1", name: "Potência", level: 2, powers: [] },
    { id: "d-2", name: "Rapidez", level: 1, powers: [] },
  ]);
  const [v5CustomDisc, setV5CustomDisc] = useState<string>(V5_DISCIPLINES[0]);

  const [v5Advantages, setV5Advantages] = useState<Advantage[]>([]);
  const [advSearch, setAdvSearch] = useState("");
  const [advCategory, setAdvCategory] = useState<"all" | "background" | "merit" | "flaw" | "loresheet">("all");
  const [customAdvOpen, setCustomAdvOpen] = useState(false);
  const [customAdvName, setCustomAdvName] = useState("");
  const [customAdvType, setCustomAdvType] = useState<"background" | "merit" | "flaw" | "loresheet">("merit");
  const [customAdvDots, setCustomAdvDots] = useState(1);
  const [customAdvDesc, setCustomAdvDesc] = useState("");
  const [v5Touchstones, setV5Touchstones] = useState<Touchstone[]>([]);
  const [newTsName, setNewTsName] = useState("");
  const [newTsConviction, setNewTsConviction] = useState("");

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
    setGeneration(13);
    setBloodPotency(1);
    setClan("Brujah");
  }, [open, initialMode, defaultPlayerName]);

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

  const v5Predator = useMemo(
    () => v5PredatorOptions.find((p) => p.name === predatorName) ?? v5PredatorOptions[0],
    [v5PredatorOptions, predatorName]
  );

  const attrValidation = useMemo(() => validateV5AttributeSpread(v5Attrs), [v5Attrs]);
  const skillValidation = useMemo(
    () => validateV5SkillSpread(v5Skills, skillSpread),
    [v5Skills, skillSpread]
  );
  const isThinBloodV5 = !isV20 && clan === "Sangue-Ralo";
  const chosenPredatorDiscipline =
    !isV20 && !isThinBloodV5
      ? (v5Predator?.disciplineOptions[predatorDiscIdx] ?? v5Predator?.disciplineOptions[0] ?? null)
      : null;

  const predatorOnlyDiscipline = chosenPredatorDiscipline &&
    !v5Disciplines.some((discipline) => discipline.name === chosenPredatorDiscipline)
    ? { id: `predator-${chosenPredatorDiscipline}`, name: chosenPredatorDiscipline, level: 0, powers: [] }
    : null;
  const visibleV5Disciplines = [
    ...v5Disciplines.filter((discipline) =>
      !discipline.id.startsWith("predator-") || discipline.name === chosenPredatorDiscipline
    ),
    ...(predatorOnlyDiscipline ? [predatorOnlyDiscipline] : []),
  ];
  const effectiveV5Disciplines = visibleV5Disciplines.map((discipline) => ({
    ...discipline,
    level: Math.min(5, discipline.level + Number(discipline.name === chosenPredatorDiscipline)),
  }));

  const availableV5Disciplines = V5_DISCIPLINES.filter((discipline) => {
    if (!strict) return true;
    if (discipline === "Alquimia Sangue-Ralo") return isThinBloodV5;
    return isThinBloodV5 || clan === "Caitiff" || v5ClanInfo?.disciplines.includes("Livre") ||
      v5ClanInfo?.disciplines.includes(discipline);
  });
  const disciplineToAdd = availableV5Disciplines.find((discipline) => discipline === v5CustomDisc) ??
    availableV5Disciplines[0];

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
        disciplines: v5Disciplines,
        advantages: v5Advantages,
        touchstones: v5Touchstones,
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
      v5Disciplines,
      v5Advantages,
      v5Touchstones,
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

  const activeValidation = isV20 ? v20CreationValidation : v5CreationValidation;

  const handleSelectV5Clan = (nextClan: string) => {
    setClan(nextClan);
    if (nextClan === "Sangue-Ralo") {
      setGeneration(14);
      setBloodPotency(0);
      setV5Disciplines([]);
      return;
    }
    if (generation > 13) {
      setGeneration(13);
      setBloodPotency(1);
    }
    const info = v5ClanOptions.find((c) => c.name === nextClan);
    if (info && info.disciplines[0] !== "Livre") {
      const next: Discipline[] = [];
      if (info.disciplines[0]) next.push({ id: makeId(), name: info.disciplines[0], level: 2, powers: [] });
      if (info.disciplines[1]) next.push({ id: makeId(), name: info.disciplines[1], level: 1, powers: [] });
      if (next.length > 0) setV5Disciplines(next);
    }
  };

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

  const toggleV5Power = (
    discipline: Discipline,
    power: { name: string; level: number; cost: string; dicePool: string; summary: string; amalgam?: string; prerequisite?: string },
    effectiveLevel: number
  ) => {
    setV5Disciplines((prev) =>
      (prev.some((entry) => entry.id === discipline.id) ? prev : [...prev, discipline]).map((d) => {
        if (d.id !== discipline.id) return d;
        const exists = d.powers.some((p) => p.name === power.name);
        if (exists) {
          return { ...d, powers: d.powers.filter((p) => p.name !== power.name) };
        }
        if (strict && d.powers.length >= effectiveLevel) {
          pushToast({
            title: "Limite de poderes da disciplina",
            description: `${d.name} (${effectiveLevel}●) permite exatamente ${effectiveLevel} poder(es). Desmarque um para trocar.`,
            variant: "error",
          });
          return d;
        }
        return {
          ...d,
          powers: [
            ...d.powers,
            {
              id: makeId(),
              name: power.name,
              level: power.level,
              cost: power.cost.slice(0, 120),
              dicePool: power.dicePool.slice(0, 120),
              description: [
                power.amalgam ? `Amálgama: ${power.amalgam}.` : "",
                power.prerequisite ? `Pré-requisito: ${power.prerequisite}.` : "",
                power.summary,
              ].filter(Boolean).join(" ").slice(0, 2000),
            },
          ],
        };
      })
    );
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
    if (!name.trim() || saving) return;

    setSaving(true);
    try {
      if (mode === "quick") {
        if (!isV20) {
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
              bloodPotency: quickBp,
              healthMax: calcDerivedHealthMax(v5Attrs.stamina),
              willpowerMax: calcDerivedWillpowerMax(v5Attrs.composure, v5Attrs.resolve),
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

        const finalDisciplines = effectiveV5Disciplines.filter((discipline) => discipline.level > 0);

        const predatorGrantedAdvs: Advantage[] = applyPredator
          ? v5Predator.grantsAdvantages.map((g) => ({
              id: makeId(),
              name: g.name,
              type: g.type,
              dots: clamp(g.dots, 1, 5),
              description: `${g.description} (Predador: ${v5Predator.name})`,
            }))
          : [];
        const finalAdvantages = [...predatorGrantedAdvs, ...v5Advantages].slice(0, 100);
        const finalHumanity = clamp(7 + (applyPredator ? v5Predator.humanityDelta : 0), 0, 10);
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
            humanity: finalHumanity,
            attributes: v5Attrs,
            skills: v5Skills,
            specialties: finalSpecialties.slice(0, 100),
            disciplines: finalDisciplines.slice(0, 50),
            advantages: finalAdvantages,
            touchstones: v5Touchstones.slice(0, 30),
            healthMax: calcDerivedHealthMax(v5Attrs.stamina),
            willpowerMax: calcDerivedWillpowerMax(v5Attrs.composure, v5Attrs.resolve),
          },
        });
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

  const vampireLivePreview = (
    <div className="space-y-3 text-xs">
      <div className="flex items-center gap-3">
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
      </div>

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
          <p className="font-mono font-bold text-sky-200">
            {isV20
              ? clamp(v20Virtues.conscience + v20Virtues.selfControl, 0, 10)
              : clamp(7 + (!isThinBloodV5 && v5Predator ? v5Predator.humanityDelta : 0), 0, 10)}
          </p>
        </div>
      </div>

      {!isV20 && !isThinBloodV5 && v5Predator ? (
        <div className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-[11px]">
          <span className="text-[var(--text-muted)]">Predador: </span>
          <span className="font-semibold text-amber-200">{v5Predator.name}</span>
        </div>
      ) : null}

      <div className="space-y-1">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Disciplinas
        </p>
        <div className="flex flex-wrap gap-1.5">
          {(isV20 ? v20Disciplines : v5Disciplines).map((d) => {
            const discSrc = getDisciplineSymbolSrc(d.name);
            return (
              <span
                key={d.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/35 bg-red-950/35 px-2 py-1 text-[11px] text-amber-100"
              >
                {discSrc ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={discSrc} alt={d.name} className="h-4 w-4 object-contain" />
                ) : null}
                {d.name} {d.level}●
              </span>
            );
          })}
        </div>
      </div>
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
          : "Vampiro: A Máscara 5ª Edição — Códice de Criação."
      }
      mode={mode}
      onModeChange={setMode}
      steps={steps}
      stepIndex={step}
      onStepChange={setStep}
      ruleErrors={mode === "guided" ? activeValidation.errors : []}
      stepErrors={mode === "guided" ? activeValidation.stepErrors : undefined}
      isStoryteller={isStoryteller}
      allowHouseRules={allowHouseRules}
      onToggleHouseRules={setAllowHouseRules}
      canSubmit={Boolean(name.trim()) && (mode === "quick" || allowHouseRules || activeValidation.isValid)}
      submitting={saving}
      submitLabel="Concluir Abraço"
      onSubmit={handleSubmit}
      watermarkSrc={getClanSymbolSrc(clan)}
      watermarkIsMask
      livePreview={vampireLivePreview}
    >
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
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Nome do Vampiro *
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
                  Conceito
                </label>
                <input
                  type="text"
                  value={concept}
                  onChange={(e) => setConcept(e.target.value)}
                  placeholder="Ex.: Jornalista Investigativo"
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
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Geração
                </label>
                <select
                  value={generation}
                  onChange={(e) => {
                    const g = Number(e.target.value);
                    setGeneration(g);
                    const preset = V5_GENERATION_PRESETS.find((p) => p.generation === g);
                    if (preset) setBloodPotency(preset.bloodPotency);
                  }}
                  className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                >
                  {V5_GENERATION_PRESETS.filter((p) => {
                    if (!strict) return true;
                    return isThinBloodV5 ? p.generation >= 14 : p.generation <= 13;
                  }).map((p) => (
                    <option key={p.generation} value={p.generation}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Ambição / Desejo
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={ambition}
                    onChange={(e) => setAmbition(e.target.value)}
                    placeholder="Ambição"
                    className="input-dark rounded-xl px-2.5 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={desire}
                    onChange={(e) => setDesire(e.target.value)}
                    placeholder="Desejo"
                    className="input-dark rounded-xl px-2.5 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
            <ImageUpload value={avatarUrl} onChange={setAvatarUrl} label="Retrato" showPreview />
          </div>
        ) : step === 1 ? (
          <div className="space-y-4">
            {v5ClanInfo ? (
              <div className="rounded-xl border border-amber-500/35 bg-red-950/35 p-4 space-y-2 shadow-sm">
                <div className="flex items-center gap-2.5 text-xs font-bold text-amber-200">
                  <ClanCrestBadge clanName={v5ClanInfo.name} />
                  <div>
                    <p className="font-display text-sm text-amber-100">
                      Perdição & Compulsão — {v5ClanInfo.name}
                    </p>
                    <p className="text-[11px] font-normal text-amber-300/80">
                      Afinidades: {v5ClanInfo.disciplines.join(" · ")}
                    </p>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  <strong className="text-amber-100">Perdição:</strong> {v5ClanInfo.bane}
                </p>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  <strong className="text-amber-100">Compulsão:</strong> {v5ClanInfo.compulsion}
                </p>
              </div>
            ) : null}

            <div className="grid gap-2.5 sm:grid-cols-2">
              {v5ClanOptions.map((c) => {
                const selected = clan === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => handleSelectV5Clan(c.name)}
                    className={cn(
                      "flex items-start gap-3 rounded-xl border p-3 text-left transition",
                      selected
                        ? "border-amber-400 bg-red-950/35 shadow-[0_0_20px_rgba(245,158,11,0.12)]"
                        : "border-white/10 bg-black/35 hover:border-white/25"
                    )}
                  >
                    <ClanCrestBadge clanName={c.name} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-amber-100">
                          {c.name}
                        </span>
                        {c.origem === "homebrew" ? (
                          <span className="rounded-full border border-purple-400/40 bg-purple-950/50 px-2 py-0.5 text-[10px] uppercase text-purple-200">
                            Homebrew
                          </span>
                        ) : null}
                      </div>
                      <p className="text-[11px] text-amber-300/80">{c.summary}</p>
                      <p className="mt-1 text-[10px] text-[var(--text-muted)]">
                        {c.disciplines.join(" · ")}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : step === 2 ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/25 bg-black/35 px-4 py-2.5 text-xs">
              <span className="text-amber-200">
                Distribuição V5: 1×4, 3×3, 4×2, 1×1 ({formatSpreadRemaining(attrValidation.remaining)})
              </span>
              <button
                type="button"
                onClick={() => setV5Attrs(V5_SUGGESTED_ATTRS)}
                className="btn-ghost-glass rounded-lg px-2.5 py-1 text-[11px]"
              >
                Aplicar sugestão
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {(["physical", "social", "mental"] as const).map((cat) => (
                <div key={cat} className="space-y-2 rounded-xl border border-white/10 bg-black/30 p-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    {ATTRIBUTE_CATEGORY_LABELS[cat]}
                  </h4>
                  {ATTRIBUTES.filter((a) => a.category === cat).map((attr) => (
                    <div key={attr.key} className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[var(--text-primary)]">{attr.label}</span>
                      <DotRating
                        value={v5Attrs[attr.key]}
                        min={1}
                        max={strict ? 4 : 5}
                        onChange={(v) => setV5Attrs((prev) => ({ ...prev, [attr.key]: v }))}
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : step === 3 ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/25 bg-black/35 px-4 py-2.5 text-xs">
              <div className="flex items-center gap-2">
                <span>Padrão:</span>
                <select
                  value={skillSpread}
                  onChange={(e) => setSkillSpread(e.target.value as V5SkillSpreadId)}
                  className="input-dark rounded-lg px-2 py-1 text-xs"
                >
                  {V5_SKILL_SPREADS.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {sp.label}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => setV5Skills(buildSuggestedSkills(skillSpread))}
                className="btn-ghost-glass rounded-lg px-2.5 py-1 text-[11px]"
              >
                Auto-preencher
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {(["physical", "social", "mental"] as const).map((cat) => (
                <div key={cat} className="space-y-2 rounded-xl border border-white/10 bg-black/30 p-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    {ATTRIBUTE_CATEGORY_LABELS[cat]}
                  </h4>
                  {SKILLS.filter((s) => s.category === cat).map((sk) => (
                    <div key={sk.key} className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[var(--text-primary)]">{sk.label}</span>
                      <DotRating
                        value={v5Skills[sk.key]}
                        min={0}
                        max={strict ? (skillSpread === "specialist" ? 4 : 3) : 5}
                        onChange={(v) => setV5Skills((prev) => ({ ...prev, [sk.key]: v }))}
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>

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
                  placeholder="Especialidade..."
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
        ) : step === 4 ? (
          isThinBloodV5 && strict ? (
            <div className="rounded-xl border border-amber-500/35 bg-amber-950/25 p-5 text-xs space-y-2">
              <p className="font-display text-sm font-bold text-amber-200">
                Sangue-Ralo — Sem Tipo de Predador na Criação
              </p>
              <p className="leading-relaxed text-[var(--text-secondary)]">
                Pelas regras de V5, Sangue-Ralos não escolhem um Tipo de Predador durante a criação
                (não recebem +1 em Disciplina nem alteração automática de Potência do Sangue/Humanidade).
                Você pode avançar diretamente para a próxima etapa.
              </p>
            </div>
          ) : (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {v5PredatorOptions.map((pred) => {
                const selected = pred.name === predatorName;
                const firstSpec = pred.specialtyOptions[0];
                const specLabel = firstSpec
                  ? `${SKILLS.find((sk) => sk.key === firstSpec.skill)?.label ?? firstSpec.skill}: ${firstSpec.label}`
                  : null;
                return (
                  <button
                    key={pred.name}
                    type="button"
                    onClick={() => {
                      setPredatorName(pred.name);
                      setPredatorSpecIdx(0);
                      setPredatorDiscIdx(0);
                    }}
                    className={cn(
                      "flex items-start gap-3 rounded-xl border p-3.5 text-left transition",
                      selected
                        ? "border-amber-400 bg-red-950/35 shadow-[0_0_20px_rgba(245,158,11,0.12)]"
                        : "border-white/10 bg-black/35 hover:border-white/25"
                    )}
                  >
                    <PredatorEmblem name={pred.name} />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-amber-100">
                          {pred.name}
                        </span>
                        {pred.origem === "homebrew" ? (
                          <span className="rounded-full border border-purple-400/40 bg-purple-950/50 px-2 py-0.5 text-[10px] uppercase text-purple-200">
                            Homebrew
                          </span>
                        ) : null}
                      </div>
                      <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                        {pred.summary}
                      </p>
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        <span className="rounded-md border border-red-500/35 bg-red-950/40 px-1.5 py-0.5 text-[10px] text-amber-200">
                          +1 {pred.disciplineOptions.join(" / ")}
                        </span>
                        {specLabel ? (
                          <span className="rounded-md border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]">
                            Espec.: {specLabel}
                          </span>
                        ) : null}
                        {pred.humanityDelta !== 0 ? (
                          <span className="rounded-md border border-amber-500/35 bg-amber-950/40 px-1.5 py-0.5 text-[10px] text-amber-200">
                            Humanidade {pred.humanityDelta > 0 ? `+${pred.humanityDelta}` : pred.humanityDelta}
                          </span>
                        ) : null}
                        {pred.grantsAdvantages.map((g) => (
                          <span
                            key={g.name}
                            className={cn(
                              "rounded-md border px-1.5 py-0.5 text-[10px]",
                              g.type === "flaw"
                                ? "border-red-500/30 bg-red-950/30 text-red-200"
                                : "border-emerald-500/30 bg-emerald-950/30 text-emerald-200"
                            )}
                          >
                            {g.name} ({g.dots}●)
                          </span>
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {v5Predator ? (
              <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <span>Bônus automáticos de {v5Predator.name}</span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-[var(--text-muted)]">
                      Disciplina (+1 ponto automático)
                    </label>
                    <select
                      value={predatorDiscIdx}
                      onChange={(e) => setPredatorDiscIdx(Number(e.target.value))}
                      className="input-dark w-full rounded-lg px-2.5 py-1.5 text-xs"
                    >
                      {v5Predator.disciplineOptions.map((d, idx) => (
                        <option key={d} value={idx}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-[var(--text-muted)]">
                      Especialidade automática
                    </label>
                    <select
                      value={predatorSpecIdx}
                      onChange={(e) => setPredatorSpecIdx(Number(e.target.value))}
                      className="input-dark w-full rounded-lg px-2.5 py-1.5 text-xs"
                    >
                      {v5Predator.specialtyOptions.map((s, idx) => (
                        <option key={`${s.skill}-${s.label}`} value={idx}>
                          {SKILLS.find((sk) => sk.key === s.skill)?.label ?? s.skill}: {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="text-[11px] text-[var(--text-secondary)] space-y-1">
                  <p>
                    • Humanidade: {v5Predator.humanityDelta >= 0 ? `+${v5Predator.humanityDelta}` : v5Predator.humanityDelta}
                    {" · "}
                    Potência do Sangue: {(v5Predator.bloodPotencyDelta ?? 0) >= 0 ? `+${v5Predator.bloodPotencyDelta ?? 0}` : v5Predator.bloodPotencyDelta}
                  </p>
                  {v5Predator.grantsAdvantages.length > 0 ? (
                    <p>
                      • Vantagens/Defeitos:{" "}
                      {v5Predator.grantsAdvantages.map((g) => `${g.name} (${g.dots})`).join(", ")}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
          )
        ) : step === 5 ? (
          <div className="space-y-4">
            {isThinBloodV5 && strict ? (
              <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-4 py-3 text-xs text-amber-200">
                Escolha uma Disciplina comum se tiver Afinidade por Disciplina, ou uma fórmula se tiver Alquimista Sangue-Ralo. Registre essas Qualidades na etapa Vantagens.
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/25 bg-black/35 px-4 py-2.5 text-xs">
                <span className="text-amber-200">
                  Disciplinas Base do Clã:{" "}
                  {v5Disciplines.reduce((s, d) => s + d.level, 0)} / 3● (1×2● e 1×1●)
                  {chosenPredatorDiscipline ? ` · +1 ${chosenPredatorDiscipline} (Predador)` : ""}
                </span>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={disciplineToAdd ?? ""}
                onChange={(e) => setV5CustomDisc(e.target.value)}
                className="input-dark rounded-xl px-3 py-2 text-xs"
              >
                {availableV5Disciplines.map((discipline) => (
                  <option key={discipline} value={discipline}>{discipline}</option>
                ))}
              </select>
              <button
                type="button"
                disabled={!disciplineToAdd}
                onClick={() => {
                  if (!disciplineToAdd) return;
                  setV5Disciplines((previous) => {
                    const existing = previous.find((discipline) => discipline.name === disciplineToAdd);
                    if (!existing) {
                      return [...previous, { id: makeId(), name: disciplineToAdd, level: 1, powers: [] }];
                    }
                    if (existing.level > 0) return previous;
                    return previous.map((discipline) => discipline.id === existing.id
                      ? { ...discipline, id: makeId(), level: 1 }
                      : discipline);
                  });
                }}
                className="btn-ghost-glass inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Disciplina
              </button>
            </div>

            {visibleV5Disciplines.map((disc) => {
              const predatorOnly = disc.id.startsWith("predator-");
              const hasPredBonus =
                Boolean(chosenPredatorDiscipline) &&
                disc.name.toLowerCase() === chosenPredatorDiscipline?.toLowerCase();
              const effectiveLevel = hasPredBonus ? Math.min(5, disc.level + 1) : disc.level;
              const officialPowers = getV5PowersByDiscipline(disc.name).filter(
                (p) => p.level <= Math.max(1, effectiveLevel)
              );
              const hbForDisc = homebrewPowers.filter(
                (item) =>
                  item.subcategoria.toLowerCase().includes(disc.name.toLowerCase()) ||
                  item.tags.some((t) => t.toLowerCase() === disc.name.toLowerCase())
              );
              return (
                <div
                  key={disc.id}
                  className="space-y-2.5 rounded-xl border border-white/10 bg-black/35 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <DisciplineCrestBadge disciplineName={disc.name} />
                      <span className="font-display text-sm font-bold text-amber-100">
                        {disc.name}
                      </span>
                      {hasPredBonus ? (
                        <span className="rounded-full border border-amber-400/40 bg-amber-950/45 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                          +1 Predador (Efetivo {effectiveLevel}●)
                        </span>
                      ) : null}
                      <span className="text-[11px] text-[var(--text-muted)]">
                        Poderes: {disc.powers.length} / {effectiveLevel}
                      </span>
                    </div>
                    {predatorOnly ? null : <DotRating
                      value={disc.level}
                      min={0}
                      max={strict ? (isThinBloodV5 ? 1 : 2) : 5}
                      onChange={(lvl) => {
                        const nextEff = hasPredBonus ? Math.min(5, lvl + 1) : lvl;
                        setV5Disciplines((prev) =>
                          prev.map((d) =>
                            d.id === disc.id
                              ? {
                                  ...d,
                                  level: lvl,
                                  powers: d.powers
                                    .filter((p) => p.level <= nextEff)
                                    .slice(0, nextEff),
                                }
                              : d
                          )
                        );
                      }}
                    />}
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {officialPowers.map((pow) => {
                      const active = disc.powers.some((p) => p.name === pow.name);
                      const issues = getV5PowerRequirementIssues(pow, effectiveV5Disciplines);
                      return (
                        <button
                          key={pow.name}
                          type="button"
                          disabled={strict && !active && (effectiveLevel === 0 || issues.length > 0)}
                          onClick={() => toggleV5Power(disc, pow, effectiveLevel)}
                          className={cn(
                            "rounded-xl border p-3 text-left text-xs transition disabled:opacity-50",
                            active
                              ? "border-amber-400 bg-amber-500/15 text-amber-100"
                              : "border-white/10 bg-black/35 text-[var(--text-secondary)] hover:border-white/25"
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-amber-100">
                              Nív.{pow.level} · {pow.name}
                            </span>
                            {active ? <Check className="h-3.5 w-3.5 shrink-0 text-amber-300" /> : null}
                          </div>
                          {(pow.cost || pow.dicePool) ? (
                            <p className="mt-1 text-[10px] font-medium text-amber-300/85">
                              {pow.cost ? `Custo: ${pow.cost}` : ""}
                              {pow.cost && pow.dicePool ? " · " : ""}
                              {pow.dicePool ? `Parada: ${pow.dicePool}` : ""}
                            </p>
                          ) : null}
                          <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                            {pow.summary}
                          </p>
                          {pow.amalgam || pow.prerequisite ? (
                            <p className="mt-1 text-[11px] text-amber-300">
                              {[pow.amalgam && `Amálgama: ${pow.amalgam}`, pow.prerequisite && `Pré-requisito: ${pow.prerequisite}`].filter(Boolean).join(" · ")}
                            </p>
                          ) : null}
                        </button>
                      );
                    })}
                    {hbForDisc.map((item) => {
                      const active = disc.powers.some((p) => p.name === item.nome);
                      const costText = item.custos[0]
                        ? `${item.custos[0].quantidade} ${item.custos[0].recurso}`
                        : "";
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            toggleV5Power(disc, {
                              name: item.nome,
                              level: Number.parseInt(item.nivelOuCirculo || "1", 10) || 1,
                              cost: costText,
                              dicePool: "",
                              summary: item.descricao,
                            }, effectiveLevel)
                          }
                          className={cn(
                            "rounded-xl border p-3 text-left text-xs transition",
                            active
                              ? "border-purple-400 bg-purple-950/40 text-purple-100"
                              : "border-purple-400/25 bg-black/35 text-[var(--text-secondary)] hover:border-purple-400/50"
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-purple-100">
                              {item.nome} (Homebrew)
                            </span>
                            {active ? <Check className="h-3.5 w-3.5 shrink-0 text-purple-300" /> : null}
                          </div>
                          {costText ? (
                            <p className="mt-1 text-[10px] font-medium text-purple-300/85">
                              Custo: {costText}
                            </p>
                          ) : null}
                          <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                            {item.descricao || "Poder homebrew da campanha."}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/25 bg-black/35 px-4 py-2.5 text-xs">
              <span className="text-amber-200">
                {isThinBloodV5
                  ? `Méritos Sangue-Ralo: ${v5CreationValidation.advDots}● (1–3●) · Defeitos: ${v5CreationValidation.flawDots}● (igual aos Méritos)`
                  : `Vantagens/Antecedentes: ${v5CreationValidation.advDots} / 7● · Defeitos: ${v5CreationValidation.flawDots} / 2●`}
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">
                Pilares: {v5Touchstones.filter((t) => t.name.trim()).length} (1–3)
              </span>
            </div>

            {/* Added advantages */}
            {v5Advantages.length > 0 ? (
              <div className="space-y-2 rounded-xl border border-amber-500/25 bg-black/35 p-3">
                <span className="text-xs font-semibold text-amber-200">
                  Selecionadas ({v5Advantages.length})
                </span>
                <div className="space-y-1.5">
                  {v5Advantages.map((adv) => (
                    <div
                      key={adv.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold text-amber-100">{adv.name}</span>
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
                        <DotRating
                          value={adv.dots}
                          min={1}
                          max={5}
                          onChange={(dots) =>
                            setV5Advantages((prev) =>
                              prev.map((a) => (a.id === adv.id ? { ...a, dots } : a))
                            )
                          }
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setV5Advantages((prev) => prev.filter((a) => a.id !== adv.id))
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
                    <select
                      value={customAdvType}
                      onChange={(e) =>
                        setCustomAdvType(e.target.value as "background" | "merit" | "flaw" | "loresheet")
                      }
                      className="input-dark rounded-lg px-2.5 py-1.5 text-xs"
                    >
                      <option value="background">Antecedente</option>
                      <option value="merit">Qualidade</option>
                      <option value="flaw">Defeito</option>
                      <option value="loresheet">Loresheet</option>
                    </select>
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
                        setV5Advantages((prev) => [
                          ...prev,
                          {
                            id: makeId(),
                            type: customAdvType,
                            name: customAdvName.trim(),
                            dots: customAdvDots,
                            description: customAdvDesc.trim(),
                          },
                        ]);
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
                  ...V5_ADVANTAGES_CATALOG.map((adv) => ({
                    ...adv,
                    origem: "oficial" as const,
                  })),
                ]
                  .filter((entry) => {
                    if (advCategory !== "all" && entry.type !== advCategory) return false;
                    if (strict && "thinBloodOnly" in entry && entry.thinBloodOnly && !isThinBloodV5) return false;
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
                            {entry.origem === "homebrew" ? "Homebrew" : `${entry.minDots}–${entry.maxDots}●`}
                          </span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                          {entry.summary}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setV5Advantages((prev) => [
                            ...prev,
                            {
                              id: makeId(),
                              type: entry.type,
                              name: entry.name,
                              dots: entry.minDots,
                              description: entry.summary,
                            },
                          ])
                        }
                        className="btn-ghost-glass inline-flex items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium"
                      >
                        <Plus className="h-3.5 w-3.5" /> Adicionar
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-white/10 bg-black/30 p-3">
              <span className="text-xs font-semibold text-amber-200">
                Pilares & Convicções ({v5Touchstones.length} / 1–3)
              </span>
              {v5Touchstones.length > 0 ? (
                <div className="space-y-1.5">
                  {v5Touchstones.map((ts) => (
                    <div
                      key={ts.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/40 px-3 py-1.5 text-xs"
                    >
                      <span className="truncate">
                        <strong className="text-amber-100">{ts.name}</strong>
                        {ts.conviction ? ` — ${ts.conviction}` : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setV5Touchstones((prev) => prev.filter((item) => item.id !== ts.id))
                        }
                        aria-label={`Remover pilar ${ts.name}`}
                        className="text-zinc-400 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
              <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                <input
                  type="text"
                  value={newTsName}
                  onChange={(e) => setNewTsName(e.target.value)}
                  placeholder="Nome do Pilar"
                  className="input-dark rounded-lg px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={newTsConviction}
                  onChange={(e) => setNewTsConviction(e.target.value)}
                  placeholder="Convicção"
                  className="input-dark rounded-lg px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newTsName.trim()) return;
                    setV5Touchstones((prev) => [
                      ...prev,
                      { id: makeId(), name: newTsName.trim(), conviction: newTsConviction.trim() },
                    ]);
                    setNewTsName("");
                    setNewTsConviction("");
                  }}
                  className="btn-ghost-glass rounded-lg px-3 py-1.5 text-xs"
                >
                  Adicionar
                </button>
              </div>
            </div>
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
