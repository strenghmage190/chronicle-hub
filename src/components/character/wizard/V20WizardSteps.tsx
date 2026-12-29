"use client";

import { Check, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { creationDraftKey, draftStep, draftField, useRitualDraft } from "./useRitualDraft";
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
} from "@/lib/compendium/vtm-v20";
import { rollGenericDice } from "@/lib/dice/engine";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createCharacter } from "@/lib/firebase/characters";
import {
  createDefaultV20Data,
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
} from "@/lib/systems/wizardRules";
import { cn, safeUuid } from "@/lib/utils";
import { ATTRIBUTE_CATEGORY_LABELS } from "@/lib/v5/constants";
import { clamp } from "@/lib/v5/rules";
import type { Campaign, Discipline } from "@/lib/v5/types";
import { getClanSymbolSrc, getDisciplineSymbolSrc } from "@/lib/v5/wodAssets";
import { WizardShell, type WizardMode, type WizardStepDef } from "./WizardShell";
import "./v20-codex-wizard.css";

interface V20WizardStepsProps {
  open: boolean;
  onClose: () => void;
  campaign: Campaign;
  userId: string;
  defaultPlayerName: string;
  isStoryteller: boolean;
  onCreated: (characterId: string) => void;
  initialMode?: WizardMode;
  presentation?: "page" | "dialog";
}

const V20_STEPS: readonly WizardStepDef[] = [
  { id: "identidade", label: "Identidade & Clã" },
  { id: "atributos", label: "Atributos · 7/5/3" },
  { id: "habilidades", label: "Habilidades · 13/9/5" },
  { id: "cla", label: "Disciplinas & Virtudes" },
  { id: "vantagens", label: "Antecedentes & revisão" },
];

export function V20WizardSteps({
  open,
  onClose,
  campaign,
  userId,
  defaultPlayerName,
  isStoryteller,
  onCreated,
  initialMode = "guided",
  presentation = "dialog",
}: V20WizardStepsProps) {
  const { pushToast } = useToast();
  const system = "vtm_v20";
  const [isPrivate, setPrivate] = useState(false);
  const [mode, setMode] = useState<WizardMode>(initialMode);
  const [step, setStep] = useState(0);
  const submitLock = useRef(false);
  const [saving, setSaving] = useState(false);
  const [allowHouseRules, setAllowHouseRules] = useState(false);

  const strict = mode === "guided" && !allowHouseRules;

  const [name, setName] = useState("");
  const [playerName, setPlayerName] = useState(defaultPlayerName);
  const [portraitUploading, setPortraitUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [concept, setConcept] = useState("");
  const [sire, setSire] = useState("");
  const [clan, setClan] = useState("Brujah");
  const [generation, setGeneration] = useState(13);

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

  const v20Draft = useRitualDraft(creationDraftKey(system, campaign.id, userId), {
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
  const { homebrewItems } = useWizardCatalog({
    campaignId: campaign.id,
    system,
    isStoryteller,
    allowPlayerHomebrew: campaign.allowPlayerHomebrew,
  });

  const homebrewClans = useMemo(
    () => homebrewItems.filter((item) => /cl[ãa]/i.test(item.categoria)),
    [homebrewItems]
  );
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
  const isNosferatuV20 = clan === "Nosferatu";

  const v20GenBgRating = useMemo(
    () => v20Backgrounds.find((b) => b.name === "Geração")?.rating ?? 0,
    [v20Backgrounds]
  );
  const v20EffectiveGeneration = clamp(generation - v20GenBgRating, 4, 15);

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
    if (nextClan === clan) return;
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
        id: safeUuid(),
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
              id: safeUuid(),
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

  const availableDisciplines = (!strict || clan === "Caitiff" || v20ClanInfo.disciplines.includes("Livre")
    ? V20_DISCIPLINES : v20ClanInfo.disciplines
  ).filter(name => !v20Disciplines.some(d => d.name === name));
  const nextDiscipline = availableDisciplines.find(name => name === v20AddDiscName) ?? availableDisciplines[0];
  const stepErrors = { ...v20CreationValidation.stepErrors };
  if (!name.trim()) stepErrors.identidade = ["Dê um nome ao personagem."];
  const canSubmit = Boolean(name.trim()) && (!strict || v20CreationValidation.isValid);

  const handleSubmit = async () => {
    if (!canSubmit || submitLock.current || saving || portraitUploading) return;
    submitLock.current = true;
    setSaving(true);
    try {
      const quick = mode === "quick";
      const finalGeneration = quick ? generation : v20EffectiveGeneration;
      const defaults = createDefaultV20Data(finalGeneration);
      const attributes = { ...(quick ? defaults.attributes : v20Attrs) };
      const abilities = { ...(quick ? defaults.abilities : v20Abilities) };
      if (strict) {
        for (const { key } of V20_ATTRIBUTES) attributes[key] += v20BonusAttributes[key] ?? 0;
        for (const { key } of V20_ABILITIES) abilities[key] += v20BonusAbilities[key] ?? 0;
      }
      if (isNosferatuV20) attributes.appearance = 0;
      const willpower = quick ? defaults.virtues.courage : v20StartingWillpower;
      const systemData: V20SystemData = {
        ...defaults,
        attributes,
        abilities,
        bloodPoolCurrent: rollGenericDice(1, 10).total,
        willpowerPerm: willpower,
        willpowerTemp: willpower,
        weakness: v20ClanInfo.weakness,
        ...(!quick && {
          nature: v20Nature,
          demeanor: v20Demeanor,
          virtues: {
            ...defaults.virtues,
            conscience: clamp(v20Virtues.conscience, 1, 5),
            selfControl: clamp(v20Virtues.selfControl, 1, 5),
            courage: clamp(v20Virtues.courage, 1, 5),
          },
          pathName: "Humanidade",
          pathRating: v20StartingHumanity,
          backgrounds: v20Backgrounds,
          merits: v20Merits,
          flaws: v20Flaws,
        }),
      };
      const id = await createCharacter({
        isPrivate,
        campaignId: campaign.id,
        userId,
        name: name.trim(),
        playerName: playerName.trim() || defaultPlayerName,
        clan,
        concept: concept.trim(),
        generation: finalGeneration,
        system,
        initialSystemData: { ...systemData },
        initialCharacter: {
          avatarUrl: avatarUrl || null,
          humanity: systemData.pathRating,
          willpowerMax: willpower,
          healthMax: 7,
          ...(!quick && {
            sire: sire.trim(),
            predatorType: "",
            disciplines: v20Disciplines.filter(d => d.level > 0).slice(0, 50),
          }),
        },
      });
      pushToast({ title: `${name.trim()} entrou na crônica!`, variant: "success" });
      v20Draft.clear();
      if (presentation === "dialog") onClose();
      onCreated(id);
    } catch (err) {
      submitLock.current = false;
      pushToast({
        title: "Erro ao criar ficha",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <WizardShell
      open={open}
      onClose={onClose}
      presentation={presentation}
      system={system}
      title="Códice do Abraço"
      subtitle="Complete os demais traços na ficha."
      privacy={{ checked: isPrivate, onChange: setPrivate }}
      draft={v20Draft}
      mode={mode}
      onModeChange={setMode}
      steps={V20_STEPS}
      stepIndex={step}
      onStepChange={setStep}
      ruleErrors={mode === "guided" ? v20CreationValidation.errors : []}
      stepErrors={mode === "guided" ? stepErrors : undefined}
      isStoryteller={isStoryteller}
      allowHouseRules={allowHouseRules}
      onToggleHouseRules={setAllowHouseRules}
      canSubmit={canSubmit}
      submitting={saving || portraitUploading}
      submitLabel="Concluir Abraço"
      onSubmit={handleSubmit}
      livePreview={
        <div className="space-y-3 text-sm">
          <div className="studio-identity flex items-center gap-3">
            {avatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={avatarUrl}
                alt={name || "Personagem"}
                className="h-14 w-14 shrink-0 rounded-[var(--radius-control)] border border-amber-500/35 object-cover"
              />
            ) : (
              <WodSymbol src={getClanSymbolSrc(clan)} className="h-12 w-12 shrink-0" />
            )}
            <div className="min-w-0">
              <p className="truncate font-display text-base font-bold text-amber-100">
                {name.trim() || "Neófito Sem Nome"}
              </p>
              <p className="truncate text-[11px] text-amber-300/85">
                {clan} · {mode === "quick" ? generation : v20EffectiveGeneration}ª geração
              </p>
              {concept.trim() ? (
                <p className="truncate text-[11px] text-[var(--text-muted)]">{concept.trim()}</p>
              ) : null}
            </div>
          </div>
          {mode === "guided" && <>
            <p className="font-mono-num">Vitalidade 7 · Vontade {v20StartingWillpower} · Humanidade {v20StartingHumanity}</p>
            <p>{v20Disciplines.filter(d => d.level).map(d => d.name + " " + d.level).join(" · ")}</p>
            {strict && <p>Bônus disponíveis <strong className="font-mono-num">{v20BonusRemaining}</strong></p>}
          </>}
        </div>
      }
    >
      {mode === "quick" || step === 0 ? (
        <div className="space-y-4">
          <div className="v20-identity">
            <label>Nome do vampiro *
              <input required value={name} onChange={e => setName(e.target.value)} className="input-dark" />
            </label>
            <label>Jogador
              <input value={playerName} onChange={e => setPlayerName(e.target.value)} className="input-dark" />
            </label>
            <label>Conceito
              <input value={concept} onChange={e => setConcept(e.target.value)} className="input-dark" />
            </label>
            {mode === "quick" ? (
              <label>Clã
                <select value={clan} onChange={e => handleSelectV20Clan(e.target.value)} className="input-dark">
                  {v20ClanOptions.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
              </label>
            ) : <>
              <label>Senhor
                <input value={sire} onChange={e => setSire(e.target.value)} className="input-dark" />
              </label>
              <label>Natureza
                <select value={v20Nature} onChange={e => setV20Nature(e.target.value)} className="input-dark">
                  {V20_ARCHETYPES.map(a => <option key={a.name}>{a.name}</option>)}
                </select>
              </label>
              <label>Comportamento
                <select value={v20Demeanor} onChange={e => setV20Demeanor(e.target.value)} className="input-dark">
                  {V20_ARCHETYPES.map(a => <option key={a.name}>{a.name}</option>)}
                </select>
              </label>
            </>}
          </div>
          <ImageUpload value={avatarUrl} onChange={setAvatarUrl} onUploadingChange={setPortraitUploading} label="Retrato" showPreview />
          <p className="rpg-prose"><strong>Fraqueza · {clan}</strong> {v20ClanInfo.weakness}</p>
          {mode === "guided" && (
            <div className="v20-lineages" role="group" aria-label="Escolher clã">
              {v20ClanOptions.map(c => (
                <button key={c.name} type="button" aria-pressed={clan === c.name} onClick={() => handleSelectV20Clan(c.name)}>
                  <WodSymbol src={getClanSymbolSrc(c.name)} className="h-8 w-8 shrink-0" />
                  <span><strong className="font-display">{c.name}</strong>
                    <small>{c.disciplines.join(" · ")}</small></span>
                  {clan === c.name && <Check aria-hidden="true" size={18} />}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : step === 1 ? (
        <div className="space-y-4">
          <div className="grid gap-3 xl:grid-cols-3">
            {(["physical", "social", "mental"] as const).map((cat) => (
              <div key={cat} className="space-y-2 rounded-[var(--radius-control)] border border-white/10 bg-black/30 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase text-amber-300">
                    {ATTRIBUTE_CATEGORY_LABELS[cat]}
                  </span>
                  <select
                    aria-label={`Prioridade · ${ATTRIBUTE_CATEGORY_LABELS[cat]}`}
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
                    <DotRating tone="gold" label={attr.label}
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
          <div className="rounded-[var(--radius-control)] border border-amber-500/25 bg-black/35 px-4 py-2 text-xs text-amber-200">
            Habilidades V20 (13/9/5) — {strict ? "Máximo 3● na criação (antes de Pontos de Bônus)" : "Modo livre"}{strict ? ` · ${v20BonusRemaining} pontos de bônus restantes` : ""}
          </div>
          <div className="grid gap-3 xl:grid-cols-3">
            {(["talents", "skills", "knowledges"] as const).map((cat) => (
              <div key={cat} className="space-y-2 rounded-[var(--radius-control)] border border-white/10 bg-black/30 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase text-amber-300">
                    {cat === "talents" ? "Talentos" : cat === "skills" ? "Perícias" : "Conhecimentos"}
                  </span>
                  <select
                    aria-label={`Prioridade · ${cat === "talents" ? "Talentos" : cat === "skills" ? "Perícias" : "Conhecimentos"}`}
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
                    <DotRating tone="gold" label={ab.label}
                      value={v20Abilities[ab.key] ?? 0}
                      min={0}
                      max={strict ? 3 : 5}
                      onChange={(v) => {
                        setV20Abilities((prev) => ({ ...prev, [ab.key]: v }));
                        setV20BonusAbilities((prev) => ({ ...prev, [ab.key]: Math.min(prev[ab.key] ?? 0, 5 - v) }));
                      }}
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
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-amber-500/25 bg-black/35 px-4 py-2.5 text-xs">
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
              aria-label="Disciplina"
              value={nextDiscipline ?? ""}
              disabled={!nextDiscipline}
              onChange={e => setV20AddDiscName(e.target.value)}
              className="input-dark rounded-[var(--radius-control)] px-3 py-2 text-xs"
            >
              {availableDisciplines.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!nextDiscipline}
              onClick={() => {
                if (!nextDiscipline) return;
                setV20Disciplines((prev) => [
                  ...prev,
                  { id: safeUuid(), name: nextDiscipline, level: 1, powers: [] },
                ]);
              }}
              className="btn-ghost-glass rounded-[var(--radius-control)] px-3 py-2 text-xs"
            >
              Adicionar Disciplina
            </button>
          </div>

          {v20Disciplines.map((disc) => {
            const powers = getV20PowersByDiscipline(disc.name).filter(
              (p) => p.level <= disc.level
            );
            return (
              <div
                key={disc.id}
                className="space-y-2 rounded-[var(--radius-control)] border border-white/10 bg-black/30 p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <WodSymbol src={getDisciplineSymbolSrc(disc.name)} className="h-6 w-6 shrink-0" />
                    <span className="font-display text-sm font-bold text-amber-100">
                      {disc.name}
                    </span>
                  </div>
                  <DotRating tone="gold" label={disc.name}
                    value={disc.level}
                    min={0}
                    max={5}
                    onChange={(lvl) =>
                      setV20Disciplines((prev) =>
                        prev.map((d) => (d.id === disc.id ? { ...d, level: lvl, powers: d.powers.filter(p => p.level <= lvl) } : d))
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
                        aria-pressed={active}
                        type="button"
                        onClick={() => toggleV20Power(disc.id, p.name, p.level, p.summary)}
                        className={cn(
                          "rounded-[var(--radius-control)] border p-3 text-left text-xs transition",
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

          <div className="grid gap-3 rounded-[var(--radius-control)] border border-white/10 bg-black/30 p-3 sm:grid-cols-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs">Consciência</span>
              <DotRating tone="gold" label="Consciência"
                value={v20Virtues.conscience}
                min={1}
                max={5}
                onChange={(v) => setV20Virtues((p) => ({ ...p, conscience: v }))}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs">Autocontrole</span>
              <DotRating tone="gold" label="Autocontrole"
                value={v20Virtues.selfControl}
                min={1}
                max={5}
                onChange={(v) => setV20Virtues((p) => ({ ...p, selfControl: v }))}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs">Coragem</span>
              <DotRating tone="gold" label="Coragem"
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
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-amber-500/25 bg-black/35 px-4 py-2.5 text-xs">
            <span className="text-amber-200">
              Antecedentes: {v20CreationValidation.backgroundsTotal} / 5●
            </span>
            <span className="text-[11px] text-[var(--text-secondary)]">
              Qualidades: {v20CreationValidation.meritsTotal} / {v20CreationValidation.maxMeritsAllowed} pts · Defeitos: {v20CreationValidation.flawsTotal} / 7 pts máx
            </span>
          </div>
          {strict && (
            <fieldset className="flex flex-wrap gap-3 rounded-[var(--radius-control)] border border-white/10 bg-black/30 p-3">
              <legend className="text-xs text-amber-200">Pontos de Bônus · {v20BonusRemaining} disponíveis</legend>
              <label className="flex items-center gap-2 text-xs">
                Humanidade {renderV20Bonus("Humanidade", v20BaseHumanity, v20BonusHumanity, 2, setV20BonusHumanity, 10)}
              </label>
              <label className="flex items-center gap-2 text-xs">
                Força de Vontade {renderV20Bonus("Força de Vontade", v20Virtues.courage, v20BonusWillpower, 1, setV20BonusWillpower, 10)}
              </label>
            </fieldset>
          )}
          <div className="space-y-2 rounded-[var(--radius-control)] border border-white/10 bg-black/30 p-3">
            <span className="text-xs font-semibold text-amber-200">
              Antecedentes ({v20CreationValidation.backgroundsTotal} / 5●)
            </span>
            <div className="flex gap-2">
              <select
                aria-label="Antecedente"
                value={v20BgPick}
                onChange={(e) => setV20BgPick(e.target.value)}
                className="input-dark flex-1 rounded-[var(--radius-control)] px-3 py-2 text-xs"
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
                      : [...prev, { id: safeUuid(), name: v20BgPick, rating: 1, notes: "" }]
                  )
                }
                className="btn-ghost-glass rounded-[var(--radius-control)] px-3 py-2 text-xs"
              >
                Adicionar
              </button>
            </div>
            {v20Backgrounds.map((bg) => (
              <div key={bg.id} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span>{bg.name}</span>
                <div className="flex items-center gap-2">
                  <DotRating tone="gold" label={bg.name}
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
                    className="grid size-11 place-items-center text-zinc-400 hover:text-amber-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 rounded-[var(--radius-control)] border border-white/10 bg-black/30 p-3">
              <span className="text-xs font-semibold text-amber-200">Qualidades</span>{strict ? <p className="text-[11px] text-[var(--text-secondary)]">Pontos de Bônus restantes: {v20BonusRemaining}</p> : null}
              {V20_MERITS_CATALOG.map((m) => {
                const active = v20Merits.some((x) => x.name === m.name);
                return (
                  <button
                    key={m.name}
                    aria-pressed={active}
                    type="button"
                    onClick={() =>
                      setV20Merits((prev) =>
                        active
                          ? prev.filter((x) => x.name !== m.name)
                          : [...prev, { id: safeUuid(), name: m.name, rating: m.cost, notes: m.summary }]
                      )
                    }
                    className={cn(
                      "block w-full rounded-lg border px-2.5 py-1.5 text-left text-xs",
                      active ? "border-amber-400 bg-amber-950/30" : "border-white/10"
                    )}
                  >
                    {m.name} ({m.cost} pt)
                  </button>
                );
              })}
            </div>
            <div className="space-y-1.5 rounded-[var(--radius-control)] border border-white/10 bg-black/30 p-3">
              <span className="text-xs font-semibold text-amber-200">Defeitos</span>
              {V20_FLAWS_CATALOG.map((f) => {
                const active = v20Flaws.some((x) => x.name === f.name);
                return (
                  <button
                    key={f.name}
                    aria-pressed={active}
                    type="button"
                    onClick={() =>
                      setV20Flaws((prev) =>
                        active
                          ? prev.filter((x) => x.name !== f.name)
                          : [...prev, { id: safeUuid(), name: f.name, rating: f.cost, notes: f.summary }]
                      )
                    }
                    className={cn(
                      "block w-full rounded-lg border px-2.5 py-1.5 text-left text-xs",
                      active ? "border-amber-400 bg-amber-950/30" : "border-white/10"
                    )}
                  >
                    {f.name} (+{f.cost} pt)
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </WizardShell>
  );
}
