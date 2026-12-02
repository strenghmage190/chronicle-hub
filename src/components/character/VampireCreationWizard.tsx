"use client";

import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Wand2,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { OrnamentDivider, RpgPanel } from "@/components/rpg";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { getClanSymbolSrc } from "@/lib/v5/wodAssets";
import { DotRating } from "@/components/ui/DotRating";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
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
import { cn } from "@/lib/utils";
import {
  ATTRIBUTE_CATEGORY_LABELS,
  ATTRIBUTES,
  SKILLS,
  V5_CLANS,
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
  Discipline,
  SkillKey,
  SkillsMap,
  Specialty,
  Touchstone,
} from "@/lib/v5/types";

interface VampireCreationWizardProps {
  open: boolean;
  onClose: () => void;
  campaignId: string;
  userId: string;
  defaultPlayerName: string;
  system: "vtm_v5" | "vtm_v20";
  onCreated: (characterId: string) => void;
  initialMode?: "guided" | "quick";
}

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

const V5_STEPS = [
  "Identidade",
  "Clã",
  "Atributos",
  "Perícias",
  "Predador",
  "Disciplinas",
  "Vantagens",
] as const;

const V20_STEPS = [
  "Identidade & Clã",
  "Atributos",
  "Habilidades",
  "Disciplinas & Virtudes",
  "Qualidades & Revisão",
] as const;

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
    "politics",
    "medicine",
    "technology",
  ];
  const spread = V5_SKILL_SPREADS.find((s) => s.id === spreadId) ?? V5_SKILL_SPREADS[1];
  let idx = 0;
  for (const level of [4, 3, 2, 1] as const) {
    const count = spread.targets[level];
    for (let i = 0; i < count && idx < order.length; i++) {
      base[order[idx]] = level;
      idx++;
    }
  }
  return base;
}

export function VampireCreationWizard({
  open,
  onClose,
  campaignId,
  userId,
  defaultPlayerName,
  system,
  onCreated,
  initialMode = "guided",
}: VampireCreationWizardProps) {
  const { pushToast } = useToast();
  const isV20 = system === "vtm_v20";
  const steps = isV20 ? V20_STEPS : V5_STEPS;

  const [mode, setMode] = useState<"guided" | "quick">(initialMode);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  // Shared identity fields
  const [name, setName] = useState("");
  const [playerName, setPlayerName] = useState(defaultPlayerName);
  const [concept, setConcept] = useState("");
  const [sire, setSire] = useState("");
  const [clan, setClan] = useState(isV20 ? "Brujah" : "Brujah");
  const [generation, setGeneration] = useState(13);

  // V5 specific state
  const [bloodPotency, setBloodPotency] = useState(1);
  const [ambition, setAmbition] = useState("");
  const [desire, setDesire] = useState("");
  const [v5Attrs, setV5Attrs] = useState<AttributesMap>(() => ({
    ...createDefaultAttributes(),
    strength: 2,
    dexterity: 2,
    stamina: 2,
    charisma: 2,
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
    { id: "disc-1", name: "Rapidez", level: 2, powers: [] },
    { id: "disc-2", name: "Potência", level: 1, powers: [] },
  ]);
  const [v5CustomDisc, setV5CustomDisc] = useState<string>(V5_DISCIPLINES[0]);

  const [v5Advantages, setV5Advantages] = useState<Advantage[]>([]);
  const [selectedAdvId, setSelectedAdvId] = useState<string>(V5_ADVANTAGES_CATALOG[0].id);
  const [selectedAdvDots, setSelectedAdvDots] = useState<number>(2);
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
  const [v20Abilities, setV20Abilities] = useState<Record<string, number>>(() => {
    const m: Record<string, number> = {};
    for (const ab of V20_ABILITIES) m[ab.key] = 0;
    return m;
  });
  const [v20Virtues, setV20Virtues] = useState({
    conscience: 3,
    selfControl: 3,
    courage: 3,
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

  // Reset when opened
  useEffect(() => {
    if (!open) return;
    setMode(initialMode);
    setStep(0);
    setPlayerName(defaultPlayerName);
    setGeneration(13);
    setBloodPotency(1);
    setClan("Brujah");
  }, [open, initialMode, defaultPlayerName]);

  // Derived V5 data
  const v5ClanInfo = useMemo(
    () => V5_CLAN_COMPENDIUM.find((c) => c.name === clan) ?? V5_CLAN_COMPENDIUM[0],
    [clan]
  );
  const v5Predator = useMemo(
    () => V5_PREDATOR_COMPENDIUM.find((p) => p.name === predatorName) ?? V5_PREDATOR_COMPENDIUM[0],
    [predatorName]
  );
  const attrValidation = useMemo(() => validateV5AttributeSpread(v5Attrs), [v5Attrs]);
  const skillValidation = useMemo(
    () => validateV5SkillSpread(v5Skills, skillSpread),
    [v5Skills, skillSpread]
  );

  // Derived V20 data
  const v20ClanInfo = useMemo(
    () => V20_CLANS.find((c) => c.name === clan) ?? V20_CLANS[1],
    [clan]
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

  const handleSelectV5Clan = (nextClan: string) => {
    setClan(nextClan);
    const info = V5_CLAN_COMPENDIUM.find((c) => c.name === nextClan);
    if (info && info.disciplines[0] !== "Livre") {
      const d0 = info.disciplines[0];
      const d1 = info.disciplines[1];
      const next: Discipline[] = [];
      if (d0) next.push({ id: makeId(), name: d0, level: 2, powers: [] });
      if (d1) next.push({ id: makeId(), name: d1, level: 1, powers: [] });
      if (next.length > 0) setV5Disciplines(next);
    }
    if (nextClan === "Sangue-Ralo") {
      setGeneration(14);
      setBloodPotency(0);
    }
  };

  const handleSelectV20Clan = (nextClan: string) => {
    setClan(nextClan);
    if (nextClan === "Nosferatu") {
      setV20Attrs((prev) => ({ ...prev, appearance: 0 }));
    } else if (v20Attrs.appearance === 0) {
      setV20Attrs((prev) => ({ ...prev, appearance: 1 }));
    }
    const info = V20_CLANS.find((c) => c.name === nextClan);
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

  const toggleV5Power = (discId: string, power: V5DisciplinePowerEntry) => {
    setV5Disciplines((prev) =>
      prev.map((d) => {
        if (d.id !== discId) return d;
        const exists = d.powers.some((p) => p.name === power.name);
        if (exists) {
          return { ...d, powers: d.powers.filter((p) => p.name !== power.name) };
        }
        return {
          ...d,
          powers: [
            ...d.powers,
            {
              id: makeId(),
              name: power.name,
              level: power.level,
              cost: power.cost,
              dicePool: power.dicePool,
              description: power.amalgam
                ? `[Amálgama: ${power.amalgam}] ${power.summary}`
                : power.summary,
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

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!name.trim() || saving) return;

    setSaving(true);
    try {
      if (mode === "quick") {
        const id = await createCharacter({
          campaignId,
          userId,
          name: name.trim(),
          playerName: playerName.trim() || defaultPlayerName,
          clan,
          concept: concept.trim(),
          generation,
          system,
        });
        pushToast({ title: "Ficha criada!", variant: "success" });
        onClose();
        onCreated(id);
        return;
      }

      if (!isV20) {
        // V5 Guided build
        const chosenPredSpec = v5Predator.specialtyOptions[predatorSpecIdx] ?? v5Predator.specialtyOptions[0];
        const chosenPredDisc = v5Predator.disciplineOptions[predatorDiscIdx] ?? v5Predator.disciplineOptions[0];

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

        const finalDisciplines: Discipline[] = v5Disciplines.map((d) => ({
          ...d,
          powers: [...d.powers],
        }));
        if (chosenPredDisc) {
          const idx = finalDisciplines.findIndex(
            (d) => d.name.toLowerCase() === chosenPredDisc.toLowerCase()
          );
          if (idx >= 0) {
            finalDisciplines[idx] = {
              ...finalDisciplines[idx],
              level: Math.min(5, finalDisciplines[idx].level + 1),
            };
          } else {
            finalDisciplines.push({
              id: makeId(),
              name: chosenPredDisc,
              level: 1,
              powers: [],
            });
          }
        }

        const predatorGrantedAdvs: Advantage[] = v5Predator.grantsAdvantages.map((g) => ({
          id: makeId(),
          name: g.name,
          type: g.type,
          dots: clamp(g.dots, 1, 5),
          description: `${g.description} (Predador: ${v5Predator.name})`,
        }));
        const finalAdvantages = [...predatorGrantedAdvs, ...v5Advantages].slice(0, 100);

        const finalHumanity = clamp(7 + v5Predator.humanityDelta, 0, 10);
        const finalBp = clamp(bloodPotency + (v5Predator.bloodPotencyDelta ?? 0), 0, 10);

        const id = await createCharacter({
          campaignId,
          userId,
          name: name.trim(),
          playerName: playerName.trim() || defaultPlayerName,
          clan,
          concept: concept.trim(),
          generation,
          system: "vtm_v5",
          initialCharacter: {
            sire: sire.trim(),
            predatorType: v5Predator.name,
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
        // V20 Guided build
        const defaults = createDefaultV20Data(v20EffectiveGeneration);
        const finalPath = clamp(v20Virtues.conscience + v20Virtues.selfControl, 0, 10);
        const finalWp = clamp(v20Virtues.courage, 1, 10);
        const systemData: V20SystemData = {
          ...defaults,
          nature: v20Nature,
          demeanor: v20Demeanor,
          attributes: isNosferatuV20 ? { ...v20Attrs, appearance: 0 } : v20Attrs,
          abilities: v20Abilities,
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
          campaignId,
          userId,
          name: name.trim(),
          playerName: playerName.trim() || defaultPlayerName,
          clan,
          concept: concept.trim(),
          generation: v20EffectiveGeneration,
          system: "vtm_v20",
          initialSystemData: systemData as unknown as Record<string, unknown>,
          initialCharacter: {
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

  const canSubmit = name.trim().length > 0 && !saving;

  const isLastStep = step === steps.length - 1;

  const headerModeSwitch = (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
      <div
        role="tablist"
        aria-label="Modo de criação"
        className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "guided"}
          onClick={() => setMode("guided")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition",
            mode === "guided"
              ? "bg-[var(--accent-soft)] text-[var(--accent-muted)]"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          )}
        >
          <Wand2 className="h-3.5 w-3.5" />
          Guia passo a passo
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "quick"}
          onClick={() => setMode("quick")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition",
            mode === "quick"
              ? "bg-[var(--accent-soft)] text-[var(--accent-muted)]"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          )}
        >
          <Zap className="h-3.5 w-3.5" />
          Criação rápida
        </button>
      </div>

      {mode === "guided" ? (
        <span className="font-mono-num text-xs text-[var(--text-muted)]">
          Passo {step + 1} de {steps.length}
        </span>
      ) : null}
    </div>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        isV20
          ? "Novo Personagem — Vampiro: A Máscara (V20)"
          : "Novo Personagem — Vampiro: A Máscara (V5)"
      }
      subtitle="Escolha atributos, clã, disciplinas e vantagens com o compêndio oficial integrado."
      maxWidthClass="max-w-4xl"
      footer={
        mode === "quick" ? (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="vtm-quick-create-form"
              disabled={!canSubmit}
              className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
            >
              {saving ? "Criando..." : "Criar Ficha Rápida"}
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => (step > 0 ? setStep((s) => s - 1) : onClose())}
              className="btn-ghost-glass inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              {step === 0 ? "Cancelar" : "Voltar"}
            </button>

            <div className="flex items-center gap-2">
              {!isLastStep ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
                  className="btn-accent inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-semibold"
                >
                  Próximo
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!canSubmit}
                  onClick={() => void handleSubmit()}
                  className="btn-accent inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  <Check className="h-3.5 w-3.5" />
                  {saving ? "Criando..." : "Criar Personagem"}
                </button>
              )}
            </div>
          </div>
        )
      }
    >
      {headerModeSwitch}

      {mode === "quick" ? (
        <form id="vtm-quick-create-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Nome do Personagem *">
              <input
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Marcus Valerius"
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </Field>
            <Field label="Nome do Jogador">
              <input
                type="text"
                maxLength={120}
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Clã">
              <select
                value={clan}
                onChange={(e) => setClan(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              >
                {(isV20 ? V20_CLANS : V5_CLANS).map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Conceito">
              <input
                type="text"
                maxLength={200}
                value={concept}
                onChange={(e) => setConcept(e.target.value)}
                placeholder="Ex.: Detetive Noturno / Curador"
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </Field>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Cria a ficha com valores padrão para você preencher manualmente depois.
          </p>
        </form>
      ) : (
        <div className="space-y-5">
          {/* Stepper navigation pills */}
          <nav aria-label="Etapas de criação" className="flex gap-1.5 overflow-x-auto pb-1">
            {steps.map((label, idx) => {
              const active = idx === step;
              const visited = idx < step;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setStep(idx)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition",
                    active
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                      : visited
                        ? "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                        : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <span className="font-mono-num text-[11px] opacity-75">{idx + 1}.</span>
                  {label}
                </button>
              );
            })}
          </nav>

          {/* ===================== V5 WIZARD STEPS ===================== */}
          {!isV20 && step === 0 ? (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Nome do Personagem *">
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex.: Helena Vasconcelos"
                    className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                  />
                </Field>
                <Field label="Jogador">
                  <input
                    type="text"
                    maxLength={120}
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                  />
                </Field>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Conceito">
                  <input
                    type="text"
                    maxLength={200}
                    value={concept}
                    onChange={(e) => setConcept(e.target.value)}
                    placeholder="Ex.: Jornalista Investigativa"
                    className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                  />
                </Field>
                <Field label="Senhor (Sire)">
                  <input
                    type="text"
                    maxLength={120}
                    value={sire}
                    onChange={(e) => setSire(e.target.value)}
                    placeholder="Quem realizou o Abraço"
                    className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                  />
                </Field>
              </div>
              <Field label="Geração & Potência do Sangue">
                <div className="grid gap-2 sm:grid-cols-3">
                  {V5_GENERATION_PRESETS.map((preset) => {
                    const selected = generation === preset.generation;
                    return (
                      <button
                        key={preset.generation}
                        type="button"
                        onClick={() => {
                          setGeneration(preset.generation);
                          setBloodPotency(preset.bloodPotency);
                        }}
                        className={cn(
                          "rounded-xl border p-2.5 text-left transition",
                          selected
                            ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                            : "border-[var(--border)] bg-[var(--bg-base)] hover:border-[var(--border-strong)]"
                        )}
                      >
                        <p className="text-xs font-semibold text-[var(--text-primary)]">
                          {preset.label}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                          {preset.note}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Ambição (longo prazo)">
                  <input
                    type="text"
                    maxLength={300}
                    value={ambition}
                    onChange={(e) => setAmbition(e.target.value)}
                    placeholder="Ex.: Retomar o domínio do porto"
                    className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                  />
                </Field>
                <Field label="Desejo (curto prazo)">
                  <input
                    type="text"
                    maxLength={300}
                    value={desire}
                    onChange={(e) => setDesire(e.target.value)}
                    placeholder="Ex.: Descobrir quem traiu o coterie"
                    className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                  />
                </Field>
              </div>
            </div>
          ) : null}

          {!isV20 && step === 1 ? (
            <div className="space-y-4">
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {V5_CLAN_COMPENDIUM.map((c) => {
                  const selected = clan === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => handleSelectV5Clan(c.name)}
                      className={cn(
                        "rounded-xl border p-3 text-left transition",
                        selected
                          ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                          : "border-[var(--border)] bg-[var(--bg-base)] hover:border-[var(--border-strong)]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <WodSymbol
                            src={getClanSymbolSrc(c.name)}
                            alt={c.name}
                            className="h-5 w-5 text-[var(--accent-muted)]"
                          />
                          <span className="font-display text-sm font-semibold text-[var(--text-primary)]">
                            {c.name}
                          </span>
                        </div>
                        {selected ? <Check className="h-3.5 w-3.5 text-[var(--accent-muted)]" /> : null}
                      </div>
                      <p className="mt-1 text-[11px] font-medium text-[var(--accent-muted)]">
                        {c.disciplines.join(" · ")}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[11px] text-[var(--text-secondary)]">
                        {c.summary}
                      </p>
                    </button>
                  );
                })}
              </div>

              <RpgPanel className="p-4">
                <div className="space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                      {v5ClanInfo.name} — Ficha do Clã
                    </h3>
                    <span className="rounded-full border border-[var(--border)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-muted)]">
                      Disciplinas: {v5ClanInfo.disciplines.join(", ")}
                    </span>
                  </div>
                  <p className="text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Perdição:</strong> {v5ClanInfo.bane}
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Compulsão:</strong>{" "}
                    {v5ClanInfo.compulsion}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] text-[var(--text-muted)]">Sugestões de conceito:</span>
                    {v5ClanInfo.sampleConcepts.map((sc) => (
                      <button
                        key={sc}
                        type="button"
                        onClick={() => setConcept(sc)}
                        className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                      >
                        + {sc}
                      </button>
                    ))}
                  </div>
                </div>
              </RpgPanel>
            </div>
          ) : null}

          {!isV20 && step === 2 ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-medium text-[var(--text-secondary)]">
                    Distribuição V5 (1×4, 3×3, 4×2, 1×1):
                  </span>
                  {([4, 3, 2, 1] as const).map((lvl) => {
                    const rem = attrValidation.remaining[lvl];
                    return (
                      <span
                        key={lvl}
                        className={cn(
                          "font-mono-num rounded-lg border px-2 py-0.5 text-[11px] font-semibold",
                          rem === 0
                            ? "border-emerald-700/50 bg-emerald-950/40 text-emerald-300"
                            : rem < 0
                              ? "border-rose-700/60 bg-rose-950/50 text-rose-300"
                              : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                        )}
                      >
                        {lvl}●: {attrValidation.counts[lvl]}/{attrValidation.targets[lvl]}
                      </span>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setV5Attrs({ ...V5_SUGGESTED_ATTRS })}
                  className="btn-ghost-glass rounded-lg px-3 py-1.5 text-xs font-medium"
                >
                  Preencher sugestão
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {(["physical", "social", "mental"] as const).map((cat) => (
                  <RpgPanel key={cat} className="p-3.5">
                    <h4 className="font-display mb-3 border-b border-[var(--border)] pb-1.5 text-sm font-semibold text-[var(--accent-muted)]">
                      {ATTRIBUTE_CATEGORY_LABELS[cat]}
                    </h4>
                    <div className="space-y-2.5">
                      {ATTRIBUTES.filter((a) => a.category === cat).map((attr) => (
                        <div key={attr.key} className="flex items-center justify-between gap-2">
                          <span className="text-xs text-[var(--text-primary)]">{attr.label}</span>
                          <DotRating
                            value={v5Attrs[attr.key]}
                            min={1}
                            max={5}
                            label={attr.label}
                            onChange={(val) =>
                              setV5Attrs((prev) => ({ ...prev, [attr.key]: val }))
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </RpgPanel>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 text-xs">
                <span className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-1.5 text-[var(--text-secondary)]">
                  Vitalidade derivada:{" "}
                  <strong className="font-mono-num text-[var(--text-primary)]">
                    {calcDerivedHealthMax(v5Attrs.stamina)}
                  </strong>{" "}
                  (Vigor + 3)
                </span>
                <span className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-1.5 text-[var(--text-secondary)]">
                  Força de Vontade:{" "}
                  <strong className="font-mono-num text-[var(--text-primary)]">
                    {calcDerivedWillpowerMax(v5Attrs.composure, v5Attrs.resolve)}
                  </strong>{" "}
                  (Autocontrole + Perseverança)
                </span>
              </div>
            </div>
          ) : null}

          {!isV20 && step === 3 ? (
            <div className="space-y-4">
              <div className="grid gap-2 sm:grid-cols-3">
                {V5_SKILL_SPREADS.map((sp) => {
                  const selected = skillSpread === sp.id;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setSkillSpread(sp.id)}
                      className={cn(
                        "rounded-xl border p-2.5 text-left transition",
                        selected
                          ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                          : "border-[var(--border)] bg-[var(--bg-base)] hover:border-[var(--border-strong)]"
                      )}
                    >
                      <p className="text-xs font-semibold text-[var(--text-primary)]">{sp.label}</p>
                      <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{sp.description}</p>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[var(--text-secondary)]">Slots da distribuição:</span>
                  {([4, 3, 2, 1] as const)
                    .filter((lvl) => skillValidation.targets[lvl] > 0 || skillValidation.counts[lvl] > 0)
                    .map((lvl) => {
                      const rem = skillValidation.remaining[lvl];
                      return (
                        <span
                          key={lvl}
                          className={cn(
                            "font-mono-num rounded-lg border px-2 py-0.5 text-[11px] font-semibold",
                            rem === 0
                              ? "border-emerald-700/50 bg-emerald-950/40 text-emerald-300"
                              : rem < 0
                                ? "border-rose-700/60 bg-rose-950/50 text-rose-300"
                                : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                          )}
                        >
                          {lvl}●: {skillValidation.counts[lvl]}/{skillValidation.targets[lvl]}
                        </span>
                      );
                    })}
                </div>
                <button
                  type="button"
                  onClick={() => setV5Skills(buildSuggestedSkills(skillSpread))}
                  className="btn-ghost-glass rounded-lg px-3 py-1.5 text-xs font-medium"
                >
                  Preencher sugestão
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {(["physical", "social", "mental"] as const).map((cat) => (
                  <RpgPanel key={cat} className="p-3.5">
                    <h4 className="font-display mb-3 border-b border-[var(--border)] pb-1.5 text-sm font-semibold text-[var(--accent-muted)]">
                      {ATTRIBUTE_CATEGORY_LABELS[cat]}
                    </h4>
                    <div className="space-y-2">
                      {SKILLS.filter((s) => s.category === cat).map((sk) => (
                        <div key={sk.key} className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs text-[var(--text-primary)]">
                            {sk.label}
                            {V5_FREE_SPECIALTY_SKILLS.includes(sk.key) && v5Skills[sk.key] > 0 ? (
                              <span className="ml-1 text-[10px] text-[var(--accent-muted)]">*</span>
                            ) : null}
                          </span>
                          <DotRating
                            value={v5Skills[sk.key]}
                            min={0}
                            max={5}
                            label={sk.label}
                            onChange={(val) =>
                              setV5Skills((prev) => ({ ...prev, [sk.key]: val }))
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </RpgPanel>
                ))}
              </div>

              {/* Specialties */}
              <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3.5">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Especialidades{" "}
                  <span className="font-normal text-[var(--text-muted)]">
                    (*Acadêmicos, Ofícios, Performance e Ciências ganham 1 grátis se tiverem pontos + 1 livre)
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={newSpecSkill}
                    onChange={(e) => setNewSpecSkill(e.target.value as SkillKey)}
                    className="input-dark rounded-lg px-2.5 py-1.5 text-xs"
                  >
                    {SKILLS.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newSpecName}
                    onChange={(e) => setNewSpecName(e.target.value)}
                    placeholder="Ex.: Investigação (Cena de Crime)"
                    className="input-dark min-w-[180px] flex-1 rounded-lg px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newSpecName.trim()) return;
                      setV5Specialties((prev) => [
                        ...prev,
                        { id: makeId(), skill: newSpecSkill, label: newSpecName.trim() },
                      ]);
                      setNewSpecName("");
                    }}
                    className="btn-accent inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold"
                  >
                    <Plus className="h-3.5 w-3.5" /> Adicionar
                  </button>
                </div>
                {v5Specialties.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {v5Specialties.map((sp) => {
                      const label = SKILLS.find((s) => s.key === sp.skill)?.label ?? sp.skill;
                      return (
                        <span
                          key={sp.id}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs text-[var(--text-primary)]"
                        >
                          {label}: {sp.label}
                          <button
                            type="button"
                            onClick={() =>
                              setV5Specialties((prev) => prev.filter((x) => x.id !== sp.id))
                            }
                            aria-label="Remover especialidade"
                            className="text-[var(--text-muted)] hover:text-rose-400"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          {!isV20 && step === 4 ? (
            <div className="space-y-4">
              <div className="grid gap-2.5 sm:grid-cols-2">
                {V5_PREDATOR_COMPENDIUM.map((pred) => {
                  const selected = predatorName === pred.name;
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
                        "rounded-xl border p-3 text-left transition",
                        selected
                          ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                          : "border-[var(--border)] bg-[var(--bg-base)] hover:border-[var(--border-strong)]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          {pred.name}
                        </span>
                        {pred.humanityDelta !== 0 ? (
                          <span
                            className={cn(
                              "font-mono-num rounded px-1.5 py-0.5 text-[10px] font-semibold",
                              pred.humanityDelta > 0
                                ? "bg-emerald-950/60 text-emerald-300"
                                : "bg-rose-950/60 text-rose-300"
                            )}
                          >
                            {pred.humanityDelta > 0 ? `+${pred.humanityDelta}` : pred.humanityDelta}{" "}
                            Hum.
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                        {pred.summary}
                      </p>
                    </button>
                  );
                })}
              </div>

              <RpgPanel className="space-y-3 p-4">
                <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  Bônus de {v5Predator.name}
                </h4>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Especialidade concedida (escolha 1)">
                    <select
                      value={predatorSpecIdx}
                      onChange={(e) => setPredatorSpecIdx(Number(e.target.value))}
                      className="input-dark w-full rounded-xl px-3 py-2 text-xs"
                    >
                      {v5Predator.specialtyOptions.map((opt, idx) => (
                        <option key={opt.label} value={idx}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Disciplina +1 ponto (escolha 1)">
                    <select
                      value={predatorDiscIdx}
                      onChange={(e) => setPredatorDiscIdx(Number(e.target.value))}
                      className="input-dark w-full rounded-xl px-3 py-2 text-xs"
                    >
                      {v5Predator.disciplineOptions.map((d, idx) => (
                        <option key={d} value={idx}>
                          +1 {d}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {v5Predator.grantsAdvantages.map((g) => (
                    <span
                      key={g.name}
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-[11px]",
                        g.type === "flaw"
                          ? "border-rose-700/50 bg-rose-950/40 text-rose-200"
                          : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
                      )}
                    >
                      {g.name} ({g.dots}●)
                    </span>
                  ))}
                  {v5Predator.bloodPotencyDelta ? (
                    <span className="rounded-full border border-amber-700/50 bg-amber-950/40 px-2.5 py-0.5 text-[11px] text-amber-200">
                      +{v5Predator.bloodPotencyDelta} Potência do Sangue
                    </span>
                  ) : null}
                </div>
              </RpgPanel>
            </div>
          ) : null}

          {!isV20 && step === 5 ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3 text-xs">
                <span className="text-[var(--text-secondary)]">
                  Regra padrão V5: <strong>2●</strong> em uma Disciplina de Clã + <strong>1●</strong>{" "}
                  em outra (e o Predador soma +1● em{" "}
                  <strong>{v5Predator.disciplineOptions[predatorDiscIdx] ?? v5Predator.disciplineOptions[0]}</strong>{" "}
                  automaticamente).
                </span>
                <span className="font-mono-num text-[var(--accent-muted)]">
                  Total alocado: {v5Disciplines.reduce((a, d) => a + d.level, 0)}●
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={v5CustomDisc}
                  onChange={(e) => setV5CustomDisc(e.target.value)}
                  className="input-dark rounded-xl px-3 py-2 text-xs"
                >
                  {V5_DISCIPLINES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    if (v5Disciplines.some((d) => d.name === v5CustomDisc)) return;
                    setV5Disciplines((prev) => [
                      ...prev,
                      { id: makeId(), name: v5CustomDisc, level: 1, powers: [] },
                    ]);
                  }}
                  className="btn-accent inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" /> Adicionar Disciplina
                </button>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                {v5Disciplines.map((disc) => {
                  const catalogPowers = getV5PowersByDiscipline(disc.name, disc.level);
                  const isClanDisc = v5ClanInfo.disciplines.includes(disc.name);
                  return (
                    <RpgPanel key={disc.id} className="space-y-3 p-4">
                      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-2">
                        <div>
                          <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
                            {disc.name}
                          </h4>
                          {isClanDisc ? (
                            <span className="text-[10px] text-[var(--accent-muted)]">
                              Afinidade de Clã
                            </span>
                          ) : null}
                        </div>
                        <div className="flex items-center gap-2">
                          <DotRating
                            value={disc.level}
                            min={1}
                            max={5}
                            accent="purple"
                            label={disc.name}
                            onChange={(level) =>
                              setV5Disciplines((prev) =>
                                prev.map((d) => (d.id === disc.id ? { ...d, level } : d))
                              )
                            }
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setV5Disciplines((prev) => prev.filter((d) => d.id !== disc.id))
                            }
                            aria-label={`Remover ${disc.name}`}
                            className="text-[var(--text-muted)] hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-[11px] font-medium text-[var(--text-muted)]">
                          Poderes do Compêndio (até nível {disc.level}):
                        </p>
                        {catalogPowers.map((pow) => {
                          const active = disc.powers.some((p) => p.name === pow.name);
                          return (
                            <button
                              key={pow.id}
                              type="button"
                              onClick={() => toggleV5Power(disc.id, pow)}
                              className={cn(
                                "flex w-full items-start justify-between gap-2 rounded-lg border p-2 text-left text-xs transition",
                                active
                                  ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                                  : "border-[var(--border)] bg-[var(--bg-base)] hover:border-[var(--border-strong)]"
                              )}
                            >
                              <div className="min-w-0">
                                <p className="font-semibold text-[var(--text-primary)]">
                                  Nv.{pow.level} · {pow.name}
                                </p>
                                <p className="text-[11px] text-[var(--text-secondary)]">
                                  {pow.summary}
                                </p>
                                <p className="mt-0.5 text-[10px] text-[var(--text-muted)]">
                                  Custo: {pow.cost} · Parada: {pow.dicePool}
                                </p>
                              </div>
                              {active ? (
                                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-muted)]" />
                              ) : (
                                <Plus className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </RpgPanel>
                  );
                })}
              </div>
            </div>
          ) : null}

          {!isV20 && step === 6 ? (
            <div className="space-y-4">
              <div className="grid gap-4 lg:grid-cols-2">
                {/* Advantages / Flaws picker */}
                <RpgPanel className="space-y-3 p-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                      Vantagens, Antecedentes & Defeitos
                    </h4>
                    <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                      Meta: 7● Vantagens / 2● Defeitos
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <select
                      value={selectedAdvId}
                      onChange={(e) => {
                        const entry = V5_ADVANTAGES_CATALOG.find((a) => a.id === e.target.value);
                        setSelectedAdvId(e.target.value);
                        if (entry) setSelectedAdvDots(entry.minDots);
                      }}
                      className="input-dark min-w-[180px] flex-1 rounded-lg px-2.5 py-1.5 text-xs"
                    >
                      {V5_ADVANTAGES_CATALOG.map((a) => (
                        <option key={a.id} value={a.id}>
                          [{a.type === "flaw" ? "Defeito" : a.type === "merit" ? "Qualidade" : a.type === "loresheet" ? "Loresheet" : "Antecedente"}]{" "}
                          {a.name} ({a.minDots === a.maxDots ? `${a.minDots}●` : `${a.minDots}-${a.maxDots}●`})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={selectedAdvDots}
                      onChange={(e) => setSelectedAdvDots(clamp(Number(e.target.value) || 1, 1, 5))}
                      className="input-dark font-mono-num w-16 rounded-lg px-2 py-1.5 text-center text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const entry = V5_ADVANTAGES_CATALOG.find((a) => a.id === selectedAdvId);
                        if (!entry) return;
                        setV5Advantages((prev) => [
                          ...prev,
                          {
                            id: makeId(),
                            name: entry.name,
                            type: entry.type,
                            dots: clamp(selectedAdvDots, entry.minDots, entry.maxDots),
                            description: entry.summary,
                          },
                        ]);
                      }}
                      className="btn-accent inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      <Plus className="h-3.5 w-3.5" /> Incluir
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {v5Predator.grantsAdvantages.map((g) => (
                      <div
                        key={`pred-${g.name}`}
                        className="flex items-center justify-between rounded-lg border border-dashed border-[var(--border)] bg-[var(--bg-base)]/60 px-2.5 py-1.5 text-xs"
                      >
                        <span className="text-[var(--text-secondary)]">
                          {g.name} <span className="text-[10px] text-[var(--accent-muted)]">(Predador)</span>
                        </span>
                        <span className="font-mono-num text-[var(--accent-muted)]">
                          {"●".repeat(g.dots)}
                        </span>
                      </div>
                    ))}
                    {v5Advantages.map((adv) => (
                      <div
                        key={adv.id}
                        className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs"
                      >
                        <span className="text-[var(--text-primary)]">{adv.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num text-[var(--accent-muted)]">
                            {"●".repeat(adv.dots)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setV5Advantages((prev) => prev.filter((a) => a.id !== adv.id))
                            }
                            className="text-[var(--text-muted)] hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </RpgPanel>

                {/* Touchstones & Review */}
                <RpgPanel className="space-y-3 p-4">
                  <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                    Pilares & Convicções
                  </h4>
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={newTsName}
                      onChange={(e) => setNewTsName(e.target.value)}
                      placeholder="Nome do Pilar mortal"
                      className="input-dark w-full rounded-lg px-2.5 py-1.5 text-xs"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newTsConviction}
                        onChange={(e) => setNewTsConviction(e.target.value)}
                        placeholder="Convicção (ex.: Nunca matar inocentes)"
                        className="input-dark flex-1 rounded-lg px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newTsName.trim()) return;
                          setV5Touchstones((prev) => [
                            ...prev,
                            {
                              id: makeId(),
                              name: newTsName.trim(),
                              conviction: newTsConviction.trim(),
                            },
                          ]);
                          setNewTsName("");
                          setNewTsConviction("");
                        }}
                        className="btn-accent rounded-lg px-3 py-1.5 text-xs font-semibold"
                      >
                        Adicionar
                      </button>
                    </div>
                  </div>
                  {v5Touchstones.map((ts) => (
                    <div
                      key={ts.id}
                      className="flex items-start justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] p-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[var(--text-primary)]">{ts.name}</p>
                        {ts.conviction ? (
                          <p className="text-[var(--text-secondary)]">&ldquo;{ts.conviction}&rdquo;</p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setV5Touchstones((prev) => prev.filter((t) => t.id !== ts.id))
                        }
                        className="text-[var(--text-muted)] hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}

                  <OrnamentDivider />

                  <div className="space-y-1 text-xs text-[var(--text-secondary)]">
                    <p className="font-semibold text-[var(--text-primary)]">
                      Resumo: {name || "(Sem nome)"} · {clan} · {generation}ª Ger.
                    </p>
                    <p>
                      Predador: {v5Predator.name} · Humanidade final:{" "}
                      {clamp(7 + v5Predator.humanityDelta, 0, 10)} · BP:{" "}
                      {clamp(bloodPotency + (v5Predator.bloodPotencyDelta ?? 0), 0, 10)}
                    </p>
                    {!name.trim() ? (
                      <p className="flex items-center gap-1 text-amber-300">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Preencha o Nome do Personagem no Passo 1 para finalizar.
                      </p>
                    ) : null}
                  </div>
                </RpgPanel>
              </div>
            </div>
          ) : null}

          {/* ===================== V20 WIZARD STEPS ===================== */}
          {isV20 && step === 0 ? (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Nome do Personagem *">
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex.: Viktor Romanov"
                    className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                  />
                </Field>
                <Field label="Jogador">
                  <input
                    type="text"
                    maxLength={120}
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    className="input-dark w-full rounded-xl px-3 py-2 text-sm"
                  />
                </Field>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Field label="Conceito">
                  <input
                    type="text"
                    maxLength={200}
                    value={concept}
                    onChange={(e) => setConcept(e.target.value)}
                    placeholder="Ex.: Mercenário"
                    className="input-dark w-full rounded-xl px-3 py-2 text-xs"
                  />
                </Field>
                <Field label="Senhor">
                  <input
                    type="text"
                    maxLength={120}
                    value={sire}
                    onChange={(e) => setSire(e.target.value)}
                    className="input-dark w-full rounded-xl px-3 py-2 text-xs"
                  />
                </Field>
                <Field label="Natureza">
                  <select
                    value={v20Nature}
                    onChange={(e) => setV20Nature(e.target.value)}
                    className="input-dark w-full rounded-xl px-3 py-2 text-xs"
                  >
                    {V20_ARCHETYPES.map((a) => (
                      <option key={a.name} value={a.name}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Comportamento">
                  <select
                    value={v20Demeanor}
                    onChange={(e) => setV20Demeanor(e.target.value)}
                    className="input-dark w-full rounded-xl px-3 py-2 text-xs"
                  >
                    {V20_ARCHETYPES.map((a) => (
                      <option key={a.name} value={a.name}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {[13, 12, 11, 10, 9, 8].map((g) => {
                  const rules = getV20GenerationRules(g);
                  const selected = generation === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGeneration(g)}
                      className={cn(
                        "rounded-xl border p-2 text-left transition",
                        selected
                          ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                          : "border-[var(--border)] bg-[var(--bg-base)]"
                      )}
                    >
                      <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                        {g}ª Geração
                      </p>
                      <p className="text-[10px] text-[var(--text-muted)]">
                        Sangue {rules.bloodPoolMax} · {rules.bloodPerTurn}/turno
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {V20_CLANS.map((c) => {
                  const selected = clan === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => handleSelectV20Clan(c.name)}
                      className={cn(
                        "rounded-xl border p-2.5 text-left transition",
                        selected
                          ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                          : "border-[var(--border)] bg-[var(--bg-base)] hover:border-[var(--border-strong)]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <WodSymbol
                            src={getClanSymbolSrc(c.name)}
                            alt={c.name}
                            className="h-4 w-4 text-[var(--accent-muted)]"
                          />
                          <span className="font-display text-xs font-semibold text-[var(--text-primary)]">
                            {c.name}
                          </span>
                        </div>
                        <span className="text-[10px] text-[var(--text-muted)]">{c.nickname}</span>
                      </div>
                      <p className="mt-0.5 text-[10px] font-medium text-[var(--accent-muted)]">
                        {c.disciplines.join(" · ")}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[10px] text-[var(--text-secondary)]">
                        {c.weakness}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {isV20 && step === 1 ? (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                {(
                  [
                    { key: "physical", label: "Físicos", rem: v20AttrValidation.remaining.a, target: v20AttrValidation.targets.a, prio: v20AttrPrio.physical },
                    { key: "social", label: "Sociais", rem: v20AttrValidation.remaining.b, target: v20AttrValidation.targets.b, prio: v20AttrPrio.social },
                    { key: "mental", label: "Mentais", rem: v20AttrValidation.remaining.c, target: v20AttrValidation.targets.c, prio: v20AttrPrio.mental },
                  ] as const
                ).map((col) => (
                  <RpgPanel key={col.key} className="space-y-3 p-3.5">
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-2">
                      <h4 className="font-display text-sm font-semibold text-[var(--accent-muted)]">
                        {col.label}
                      </h4>
                      <select
                        value={col.prio}
                        onChange={(e) => {
                          const nextVal = Number(e.target.value) as 0 | 1 | 2;
                          setV20AttrPrio((prev) => {
                            const swapKey = (Object.keys(prev) as Array<keyof typeof prev>).find(
                              (k) => prev[k] === nextVal
                            );
                            if (!swapKey || swapKey === col.key) return prev;
                            return { ...prev, [swapKey]: prev[col.key], [col.key]: nextVal };
                          });
                        }}
                        className="input-dark rounded-lg px-2 py-1 text-[11px]"
                      >
                        <option value={0}>Primário (7 pts)</option>
                        <option value={1}>Secundário (5 pts)</option>
                        <option value={2}>Terciário (3 pts)</option>
                      </select>
                    </div>
                    <p className="font-mono-num text-[11px] text-[var(--text-muted)]">
                      Restante: <strong className="text-[var(--text-primary)]">{col.rem}</strong> / {col.target}
                    </p>
                    <div className="space-y-2">
                      {V20_ATTRIBUTES.filter((a) => a.category === col.key).map((attr) => {
                        const lockedZero = isNosferatuV20 && attr.key === "appearance";
                        return (
                          <div key={attr.key} className="flex items-center justify-between gap-2">
                            <span className="text-xs text-[var(--text-primary)]">{attr.label}</span>
                            <DotRating
                              value={lockedZero ? 0 : v20Attrs[attr.key]}
                              min={lockedZero ? 0 : 1}
                              max={5}
                              disabled={lockedZero}
                              label={attr.label}
                              onChange={(val) =>
                                setV20Attrs((prev) => ({ ...prev, [attr.key]: val }))
                              }
                            />
                          </div>
                        );
                      })}
                    </div>
                  </RpgPanel>
                ))}
              </div>
            </div>
          ) : null}

          {isV20 && step === 2 ? (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                {(
                  [
                    { key: "talents", label: "Talentos", rem: v20AbValidation.remaining.a, target: v20AbValidation.targets.a, prio: v20AbPrio.talents },
                    { key: "skills", label: "Perícias", rem: v20AbValidation.remaining.b, target: v20AbValidation.targets.b, prio: v20AbPrio.skills },
                    { key: "knowledges", label: "Conhecimentos", rem: v20AbValidation.remaining.c, target: v20AbValidation.targets.c, prio: v20AbPrio.knowledges },
                  ] as const
                ).map((col) => (
                  <RpgPanel key={col.key} className="space-y-3 p-3.5">
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-2">
                      <h4 className="font-display text-sm font-semibold text-[var(--accent-muted)]">
                        {col.label}
                      </h4>
                      <select
                        value={col.prio}
                        onChange={(e) => {
                          const nextVal = Number(e.target.value) as 0 | 1 | 2;
                          setV20AbPrio((prev) => {
                            const swapKey = (Object.keys(prev) as Array<keyof typeof prev>).find(
                              (k) => prev[k] === nextVal
                            );
                            if (!swapKey || swapKey === col.key) return prev;
                            return { ...prev, [swapKey]: prev[col.key], [col.key]: nextVal };
                          });
                        }}
                        className="input-dark rounded-lg px-2 py-1 text-[11px]"
                      >
                        <option value={0}>Primário (13 pts)</option>
                        <option value={1}>Secundário (9 pts)</option>
                        <option value={2}>Terciário (5 pts)</option>
                      </select>
                    </div>
                    <p className="font-mono-num text-[11px] text-[var(--text-muted)]">
                      Restante: <strong className="text-[var(--text-primary)]">{col.rem}</strong> / {col.target} (máx. 3 inicial)
                    </p>
                    <div className="space-y-1.5">
                      {V20_ABILITIES.filter((ab) => ab.category === col.key).map((ab) => (
                        <div key={ab.key} className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs text-[var(--text-primary)]">
                            {ab.label}
                          </span>
                          <DotRating
                            value={v20Abilities[ab.key] ?? 0}
                            min={0}
                            max={5}
                            label={ab.label}
                            onChange={(val) =>
                              setV20Abilities((prev) => ({ ...prev, [ab.key]: val }))
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </RpgPanel>
                ))}
              </div>
            </div>
          ) : null}

          {isV20 && step === 3 ? (
            <div className="grid gap-4 lg:grid-cols-2">
              <RpgPanel className="space-y-3 p-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                    Disciplinas (3 pontos iniciais)
                  </h4>
                  <span className="font-mono-num text-xs text-[var(--accent-muted)]">
                    {v20Disciplines.reduce((a, d) => a + d.level, 0)}/3●
                  </span>
                </div>
                <div className="flex gap-2">
                  <select
                    value={v20AddDiscName}
                    onChange={(e) => setV20AddDiscName(e.target.value)}
                    className="input-dark flex-1 rounded-lg px-2.5 py-1.5 text-xs"
                  >
                    {V20_DISCIPLINES.map((d) => (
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
                    className="btn-accent rounded-lg px-3 py-1.5 text-xs font-semibold"
                  >
                    + Disciplina
                  </button>
                </div>
                {v20Disciplines.map((disc) => {
                  const powers = getV20PowersByDiscipline(disc.name, disc.level);
                  return (
                    <div
                      key={disc.id}
                      className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          {disc.name}
                        </span>
                        <div className="flex items-center gap-2">
                          <DotRating
                            value={disc.level}
                            min={1}
                            max={5}
                            accent="purple"
                            onChange={(lvl) =>
                              setV20Disciplines((prev) =>
                                prev.map((d) => (d.id === disc.id ? { ...d, level: lvl } : d))
                              )
                            }
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setV20Disciplines((prev) => prev.filter((d) => d.id !== disc.id))
                            }
                            className="text-[var(--text-muted)] hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {powers.map((p) => {
                          const active = disc.powers.some((x) => x.name === p.name);
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => toggleV20Power(disc.id, p.name, p.level, p.summary)}
                              title={p.summary}
                              className={cn(
                                "rounded-lg border px-2 py-0.5 text-[11px]",
                                active
                                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                                  : "border-[var(--border)] text-[var(--text-muted)]"
                              )}
                            >
                              {p.level}● {p.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </RpgPanel>

              <div className="space-y-4">
                <RpgPanel className="space-y-3 p-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                      Antecedentes (5 pontos)
                    </h4>
                    <span className="font-mono-num text-xs text-[var(--accent-muted)]">
                      {v20Backgrounds.reduce((a, b) => a + b.rating, 0)}/5●
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={v20BgPick}
                      onChange={(e) => setV20BgPick(e.target.value)}
                      className="input-dark flex-1 rounded-lg px-2.5 py-1.5 text-xs"
                    >
                      {V20_BACKGROUND_CATALOG.map((bg) => (
                        <option key={bg.name} value={bg.name}>
                          {bg.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        if (v20Backgrounds.some((b) => b.name === v20BgPick)) return;
                        setV20Backgrounds((prev) => [
                          ...prev,
                          { id: makeId(), name: v20BgPick, rating: 1, notes: "" },
                        ]);
                      }}
                      className="btn-accent rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      + Incluir
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {v20Backgrounds.map((bg) => (
                      <div
                        key={bg.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1.5"
                      >
                        <span className="text-xs text-[var(--text-primary)]">{bg.name}</span>
                        <div className="flex items-center gap-2">
                          <DotRating
                            value={bg.rating}
                            min={1}
                            max={5}
                            onChange={(val) =>
                              setV20Backgrounds((prev) =>
                                prev.map((b) => (b.id === bg.id ? { ...b, rating: val } : b))
                              )
                            }
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setV20Backgrounds((prev) => prev.filter((b) => b.id !== bg.id))
                            }
                            className="text-[var(--text-muted)] hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </RpgPanel>

                <RpgPanel className="space-y-3 p-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                      Virtudes (7 pts extras sobre 1● base)
                    </h4>
                    <span className="font-mono-num text-xs text-[var(--accent-muted)]">
                      {v20Virtues.conscience - 1 + (v20Virtues.selfControl - 1) + (v20Virtues.courage - 1)}/7
                    </span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span>Consciência</span>
                      <DotRating
                        value={v20Virtues.conscience}
                        min={1}
                        max={5}
                        onChange={(v) => setV20Virtues((prev) => ({ ...prev, conscience: v }))}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Autocontrole</span>
                      <DotRating
                        value={v20Virtues.selfControl}
                        min={1}
                        max={5}
                        onChange={(v) => setV20Virtues((prev) => ({ ...prev, selfControl: v }))}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Coragem</span>
                      <DotRating
                        value={v20Virtues.courage}
                        min={1}
                        max={5}
                        onChange={(v) => setV20Virtues((prev) => ({ ...prev, courage: v }))}
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Humanidade inicial:{" "}
                    <strong className="text-[var(--text-primary)]">
                      {clamp(v20Virtues.conscience + v20Virtues.selfControl, 0, 10)}
                    </strong>{" "}
                    · Força de Vontade:{" "}
                    <strong className="text-[var(--text-primary)]">{v20Virtues.courage}</strong>
                  </p>
                </RpgPanel>
              </div>
            </div>
          ) : null}

          {isV20 && step === 4 ? (
            <div className="grid gap-4 lg:grid-cols-2">
              <RpgPanel className="space-y-3 p-4">
                <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  Qualidades sugeridas (opcional)
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {V20_MERITS_CATALOG.map((m) => {
                    const active = v20Merits.some((x) => x.name === m.name);
                    return (
                      <button
                        key={m.name}
                        type="button"
                        title={m.summary}
                        onClick={() =>
                          setV20Merits((prev) =>
                            active
                              ? prev.filter((x) => x.name !== m.name)
                              : [...prev, { id: makeId(), name: m.name, rating: m.cost, notes: m.summary }]
                          )
                        }
                        className={cn(
                          "rounded-lg border px-2.5 py-1 text-xs transition",
                          active
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                            : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
                        )}
                      >
                        {m.name} ({m.cost})
                      </button>
                    );
                  })}
                </div>

                <h4 className="font-display pt-2 text-sm font-semibold text-[var(--text-primary)]">
                  Defeitos sugeridos (opcional)
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {V20_FLAWS_CATALOG.map((f) => {
                    const active = v20Flaws.some((x) => x.name === f.name);
                    return (
                      <button
                        key={f.name}
                        type="button"
                        title={f.summary}
                        onClick={() =>
                          setV20Flaws((prev) =>
                            active
                              ? prev.filter((x) => x.name !== f.name)
                              : [...prev, { id: makeId(), name: f.name, rating: f.cost, notes: f.summary }]
                          )
                        }
                        className={cn(
                          "rounded-lg border px-2.5 py-1 text-xs transition",
                          active
                            ? "border-rose-500/70 bg-rose-950/50 text-rose-200"
                            : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
                        )}
                      >
                        {f.name} ({f.cost})
                      </button>
                    );
                  })}
                </div>
              </RpgPanel>

              <RpgPanel className="space-y-3 p-4">
                <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  Revisão Final V20
                </h4>
                <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                  <p>
                    <strong className="text-[var(--text-primary)]">{name || "(Sem nome)"}</strong> ·{" "}
                    {clan} ({v20ClanInfo.nickname})
                  </p>
                  <p>
                    Natureza: {v20Nature} · Comportamento: {v20Demeanor}
                  </p>
                  <p>
                    Geração efetiva: <strong className="font-mono-num">{v20EffectiveGeneration}ª</strong>{" "}
                    (Parada de Sangue {v20GenRules.bloodPoolMax}, {v20GenRules.bloodPerTurn}/turno)
                  </p>
                  <p>
                    Humanidade:{" "}
                    <strong className="font-mono-num">
                      {clamp(v20Virtues.conscience + v20Virtues.selfControl, 0, 10)}
                    </strong>{" "}
                    · Força de Vontade:{" "}
                    <strong className="font-mono-num">{v20Virtues.courage}</strong>
                  </p>
                  <p>Fraqueza: {v20ClanInfo.weakness}</p>
                </div>
                {!name.trim() ? (
                  <p className="flex items-center gap-1 text-xs text-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Preencha o Nome do Personagem no Passo 1 para finalizar.
                  </p>
                ) : null}
              </RpgPanel>
            </div>
          ) : null}
        </div>
      )}
    </Modal>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-[var(--text-secondary)]">{label}</label>
      {children}
    </div>
  );
}
