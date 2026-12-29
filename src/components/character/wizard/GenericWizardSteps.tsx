"use client";

import { Plus, Sparkles, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { creationDraftKey, draftField, draftStep, useRitualDraft } from "./useRitualDraft";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { useWizardCatalog } from "@/lib/compendium/wizardCatalog";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createCharacter } from "@/lib/firebase/characters";
import { getThemeMeta } from "@/lib/systems/catalog";
import {
  normalizeGenericData,
  type GenericAbility,
  type GenericAttribute,
  type GenericResourceBar,
  type GenericResourceColor,
  type GenericSkill,
  type GenericSystemData,
} from "@/lib/systems/generic";
import { validateGenericCreation } from "@/lib/systems/wizardRules";
import { cn } from "@/lib/utils";
import type { Campaign } from "@/lib/v5/types";
import { WizardShell, type WizardMode, type WizardStepDef } from "./WizardShell";

interface GenericWizardStepsProps {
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

const STEPS: readonly WizardStepDef[] = [
  { id: "conceito", label: "Conceito & Molde" },
  { id: "barras", label: "Barras & Atributos" },
  { id: "habilidades", label: "Perícias, Habilidades & Revisão" },
];

const BUILTIN_PRESETS: Array<{
  id: string;
  name: string;
  description: string;
  data: GenericSystemData;
}> = [
  {
    id: "fantasia",
    name: "Fantasia Medieval",
    description: "Vida, Mana, Estamina + 6 atributos clássicos.",
    data: {
      archetype: "Aventureiro",
      levelLabel: "Nível 1",
      resources: [
        { id: "hp", label: "Vida", current: 24, max: 24, color: "red" },
        { id: "mana", label: "Mana", current: 16, max: 16, color: "blue" },
        { id: "stamina", label: "Estamina", current: 12, max: 12, color: "emerald" },
      ],
      attributes: [
        { id: "for", label: "Força", value: "2" },
        { id: "des", label: "Destreza", value: "2" },
        { id: "con", label: "Constituição", value: "2" },
        { id: "int", label: "Inteligência", value: "1" },
        { id: "sab", label: "Sabedoria", value: "1" },
        { id: "car", label: "Carisma", value: "1" },
      ],
      skills: [
        { id: "sk-1", label: "Atletismo", value: "+2", notes: "" },
        { id: "sk-2", label: "Percepção", value: "+2", notes: "" },
        { id: "sk-3", label: "Arcanismo", value: "+1", notes: "" },
      ],
      abilities: [],
    },
  },
  {
    id: "scifi",
    name: "Sci-Fi / Cyberpunk",
    description: "Integridade, Energia, Estresse + atributos táticos.",
    data: {
      archetype: "Mercenário Cibernético",
      levelLabel: "Nível 1",
      resources: [
        { id: "hp", label: "Integridade", current: 20, max: 20, color: "red" },
        { id: "energy", label: "Energia", current: 18, max: 18, color: "blue" },
        { id: "stress", label: "Estresse", current: 0, max: 10, color: "purple" },
      ],
      attributes: [
        { id: "ref", label: "Reflexos", value: "3" },
        { id: "tec", label: "Técnica", value: "2" },
        { id: "int", label: "Intelecto", value: "2" },
        { id: "pre", label: "Presença", value: "1" },
      ],
      skills: [
        { id: "sk-1", label: "Hackeamento", value: "+3", notes: "" },
        { id: "sk-2", label: "Armas de Fogo", value: "+2", notes: "" },
        { id: "sk-3", label: "Furtividade", value: "+2", notes: "" },
      ],
      abilities: [],
    },
  },
  {
    id: "horror",
    name: "Horror / Investigação",
    description: "Vida, Sanidade, Sorte + foco investigativo.",
    data: {
      archetype: "Investigador",
      levelLabel: "Caso Inicial",
      resources: [
        { id: "hp", label: "Vida", current: 14, max: 14, color: "red" },
        { id: "san", label: "Sanidade", current: 16, max: 16, color: "purple" },
        { id: "luck", label: "Sorte", current: 10, max: 10, color: "amber" },
      ],
      attributes: [
        { id: "fis", label: "Físico", value: "1" },
        { id: "men", label: "Mente", value: "3" },
        { id: "soc", label: "Social", value: "2" },
        { id: "ocu", label: "Oculto", value: "2" },
      ],
      skills: [
        { id: "sk-1", label: "Investigação", value: "+3", notes: "" },
        { id: "sk-2", label: "Ocultismo", value: "+2", notes: "" },
        { id: "sk-3", label: "Persuasão", value: "+2", notes: "" },
      ],
      abilities: [],
    },
  },
  {
    id: "sobrevivencia",
    name: "Sobrevivência",
    description: "Saúde, Fome/Sede, Moral + atributos práticos.",
    data: {
      archetype: "Sobrevivente",
      levelLabel: "Dia 1",
      resources: [
        { id: "hp", label: "Saúde", current: 18, max: 18, color: "red" },
        { id: "supply", label: "Fome / Sede", current: 10, max: 10, color: "amber" },
        { id: "moral", label: "Moral", current: 12, max: 12, color: "emerald" },
      ],
      attributes: [
        { id: "for", label: "Força", value: "2" },
        { id: "agi", label: "Agilidade", value: "2" },
        { id: "ins", label: "Instinto", value: "2" },
        { id: "ast", label: "Astúcia", value: "2" },
      ],
      skills: [
        { id: "sk-1", label: "Sobrevivência", value: "+3", notes: "" },
        { id: "sk-2", label: "Primeiros Socorros", value: "+2", notes: "" },
        { id: "sk-3", label: "Artesanato", value: "+1", notes: "" },
      ],
      abilities: [],
    },
  },
];

const BLANK_DATA: GenericSystemData = {
  archetype: "",
  levelLabel: "Nível 1",
  resources: [{ id: "hp", label: "Vida", current: 10, max: 10, color: "red" }],
  attributes: [{ id: "attr-1", label: "Atributo 1", value: "1" }],
  skills: [],
  abilities: [],
};

const COLOR_OPTIONS: { value: GenericResourceColor; label: string }[] = [
  { value: "red", label: "Vermelho" },
  { value: "blue", label: "Azul" },
  { value: "purple", label: "Roxo" },
  { value: "emerald", label: "Verde" },
  { value: "amber", label: "Âmbar" },
];

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
}

export function GenericWizardSteps({
  open,
  onClose,
  campaign,
  userId,
  defaultPlayerName,
  isStoryteller,
  onCreated,
  initialMode = "guided",
  presentation = "dialog",
}: GenericWizardStepsProps) {
  const { pushToast } = useToast();
  const [isPrivate, setPrivate] = useState(false);
  const [mode, setMode] = useState<WizardMode>(initialMode);
  const [stepIndex, setStepIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [playerName, setPlayerName] = useState(defaultPlayerName);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [selectedPresetId, setSelectedPresetId] = useState<string>("fantasia");
  const [data, setData] = useState<GenericSystemData>(() => structuredClone(BUILTIN_PRESETS[0].data));
  const [allowHouseRules, setAllowHouseRules] = useState(false);

  const draft = useRitualDraft(creationDraftKey("generic", campaign.id, userId), {
    isPrivate: draftField(isPrivate, setPrivate),
    stepIndex: draftStep(stepIndex, setStepIndex, STEPS.length),
    mode: draftField(mode, value => setMode(value === "quick" ? "quick" : "guided")),
    name: draftField(name, setName),
    playerName: draftField(playerName, setPlayerName),
    avatarUrl: draftField(avatarUrl, setAvatarUrl),
    allowHouseRules: draftField(allowHouseRules, value => setAllowHouseRules(isStoryteller && value)),
    selectedPresetId: draftField(selectedPresetId, setSelectedPresetId),
    data: draftField(data, value => setData(normalizeGenericData({ ...value }))),
  });

  const validation = useMemo(() => validateGenericCreation({ data }), [data]);

  const { homebrewItems } = useWizardCatalog({
    campaignId: campaign.id,
    system: "generic",
    isStoryteller,
    allowPlayerHomebrew: campaign.allowPlayerHomebrew,
  });

  const campaignPresets = useMemo(
    () => campaign.genericPresets ?? [],
    [campaign.genericPresets]
  );

  const applyPreset = (id: string, nextData: GenericSystemData) => {
    setSelectedPresetId(id);
    setData(structuredClone(nextData));
  };

  const handleSubmit = async () => {
    const cleanName = name.trim();
    if (!cleanName) {
      pushToast({ title: "Informe o nome do personagem", variant: "error" });
      return;
    }

    setSubmitting(true);
    try {
      const id = await createCharacter({
        isPrivate,
        campaignId: campaign.id,
        userId,
        name: cleanName,
        playerName: playerName.trim() || defaultPlayerName,
        clan: data.levelLabel.trim() || "—",
        concept: data.archetype.trim() || "Sistema Livre",
        system: "generic",
        initialCharacter: {
          avatarUrl: avatarUrl || null,
        },
        initialSystemData: data as unknown as Record<string, unknown>,
      });

      pushToast({ title: "Ficha criada!", variant: "success" });
      draft.clear();
      if (presentation === "dialog") onClose();
      onCreated(id);
    } catch (err) {
      pushToast({
        title: "Erro ao criar ficha",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

const BAR_DOT_CLASS: Record<GenericResourceColor, string> = {
  red: "bg-red-500",
  blue: "bg-sky-400",
  purple: "bg-purple-400",
  emerald: "bg-emerald-400",
  amber: "bg-amber-400",
};

const renderPresetGrid = () => (
    <div className="space-y-4">
      {campaignPresets.length > 0 ? (
        <div className="space-y-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            Moldes da Mesa ({campaignPresets.length})
          </span>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {campaignPresets.map((preset) => {
              const norm = normalizeGenericData(preset.systemData);
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id, norm)}
                  className={cn(
                    "rounded-xl border p-3.5 text-left transition space-y-2",
                    selectedPresetId === preset.id
                      ? "border-sky-400 bg-sky-500/15 shadow-[0_0_20px_rgba(14,165,233,0.12)]"
                      : "border-white/10 bg-black/35 hover:border-white/25"
                  )}
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{preset.name}</p>
                    {preset.description ? (
                      <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                        {preset.description}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {norm.resources.slice(0, 3).map((r) => (
                      <span
                        key={r.id}
                        className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-black/40 px-1.5 py-0.5 text-[10px]"
                      >
                        <span className={cn("h-2 w-2 rounded-full", BAR_DOT_CLASS[r.color])} />
                        {r.label} ({r.max})
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="space-y-2">
        <span className="block text-xs font-semibold text-[var(--text-secondary)]">
          Moldes Prontos
        </span>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {BUILTIN_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id, preset.data)}
              className={cn(
                "rounded-xl border p-3.5 text-left transition space-y-2",
                selectedPresetId === preset.id
                  ? "border-sky-400 bg-sky-500/15 shadow-[0_0_20px_rgba(14,165,233,0.12)]"
                  : "border-white/10 bg-black/35 hover:border-white/25"
              )}
            >
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{preset.name}</p>
                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  {preset.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {preset.data.resources.map((r) => (
                  <span
                    key={r.id}
                    className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-black/40 px-1.5 py-0.5 text-[10px]"
                  >
                    <span className={cn("h-2 w-2 rounded-full", BAR_DOT_CLASS[r.color])} />
                    {r.label} ({r.max})
                  </span>
                ))}
              </div>
              <p className="text-[10px] text-[var(--text-muted)]">
                Atributos: {preset.data.attributes.map((a) => a.label).join(" · ")}
              </p>
            </button>
          ))}
          <button
            type="button"
            onClick={() => applyPreset("blank", BLANK_DATA)}
            className={cn(
              "rounded-xl border border-dashed p-3.5 text-left transition sm:col-span-2",
              selectedPresetId === "blank"
                ? "border-sky-400 bg-sky-500/15"
                : "border-white/15 bg-black/25 hover:border-white/30"
            )}
          >
            <p className="text-sm font-semibold text-[var(--text-primary)]">Em Branco</p>
            <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
              Comece com 1 barra de Vida e personalize tudo do zero.
            </p>
          </button>
        </div>
      </div>
    </div>
  );

  const genericBackdrop =
    campaign.wallpaperUrl || getThemeMeta(campaign.theme).defaultBackdrop;

  const genericLivePreview = (
    <div className="space-y-3 text-xs">
      <div className="studio-identity flex items-center gap-3">
        {avatarUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={avatarUrl}
            alt={name || "Personagem"}
            className="h-14 w-14 shrink-0 rounded-xl border border-sky-400/35 object-cover"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-950/40 font-display text-lg font-bold text-sky-200">
            {(name || "?").slice(0, 1).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate font-display text-base font-bold text-sky-100">
            {name.trim() || "Personagem Sem Nome"}
          </p>
          <p className="truncate text-[11px] text-sky-300/85">
            {data.archetype.trim() || "Sistema Livre"} · {data.levelLabel || "Nível 1"}
          </p>
        </div>
      </div>

      <div className="space-y-1.5 rounded-xl border border-white/10 bg-black/35 p-2.5">
        {data.resources.map((r) => (
          <div key={r.id} className="space-y-0.5">
            <div className="flex items-center justify-between text-[11px]">
              <span>{r.label}</span>
              <span className="font-mono font-bold">
                {r.current}/{r.max}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-black/60">
              <div className={cn("h-full w-full", BAR_DOT_CLASS[r.color])} />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {data.attributes.map((a) => (
          <span
            key={a.id}
            className="rounded-lg border border-white/10 bg-black/35 px-2 py-1 text-[11px]"
          >
            {a.label}: <strong>{a.value}</strong>
          </span>
        ))}
      </div>

      <p className="text-[11px] text-[var(--text-muted)]">
        {data.skills.length} perícia(s) · {data.abilities.length} habilidade(s)
      </p>
    </div>
  );

  return (
    <WizardShell
      presentation={presentation}
      draft={draft}
      open={open}
      onClose={onClose}
      system="generic"
      title="Forja de Ficha — Sistema Livre"
      subtitle="Escolha um molde da mesa ou um arquétipo pronto e personalize."
      mode={mode}
      onModeChange={setMode}
      steps={STEPS}
      stepIndex={stepIndex}
      onStepChange={setStepIndex}
      ruleErrors={mode === "guided" ? validation.errors : []}
      stepErrors={mode === "guided" ? validation.stepErrors : undefined}
      isStoryteller={isStoryteller}
      allowHouseRules={allowHouseRules}
      onToggleHouseRules={setAllowHouseRules}
      canSubmit={Boolean(name.trim()) && (mode === "quick" || allowHouseRules || validation.isValid)}
      submitting={submitting}
      submitLabel="Criar Ficha"
      onSubmit={handleSubmit}
      backdropUrl={genericBackdrop}
      livePreview={genericLivePreview}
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
                placeholder="Ex.: Kaelen Vance"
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
                Arquétipo / Conceito
              </label>
              <input
                type="text"
                value={data.archetype}
                onChange={(e) => setData((prev) => ({ ...prev, archetype: e.target.value }))}
                placeholder="Ex.: Caçador de Relíquias"
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>
          {renderPresetGrid()}
        </div>
      ) : stepIndex === 0 ? (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Nome do Personagem *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Kaelen Vance"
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
                Arquétipo
              </label>
              <input
                type="text"
                value={data.archetype}
                onChange={(e) => setData((prev) => ({ ...prev, archetype: e.target.value }))}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Nível / Estágio
              </label>
              <input
                type="text"
                value={data.levelLabel}
                onChange={(e) => setData((prev) => ({ ...prev, levelLabel: e.target.value }))}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <ImageUpload value={avatarUrl} onChange={setAvatarUrl} label="Retrato" showPreview />
          {renderPresetGrid()}
        </div>
      ) : stepIndex === 1 ? (
        <div className="space-y-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                Barras de Recurso
              </h3>
              <button
                type="button"
                onClick={() =>
                  setData((prev) => ({
                    ...prev,
                    resources: [
                      ...prev.resources,
                      { id: makeId("res"), label: "Novo Recurso", current: 10, max: 10, color: "blue" },
                    ],
                  }))
                }
                className="btn-ghost-glass inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Barra
              </button>
            </div>
            <div className="space-y-2">
              {data.resources.map((res: GenericResourceBar) => (
                <div
                  key={res.id}
                  className="grid grid-cols-1 gap-2 rounded-xl border border-white/10 bg-black/35 p-2.5 sm:grid-cols-[1fr_90px_110px_36px]"
                >
                  <input
                    type="text"
                    value={res.label}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        resources: prev.resources.map((r) =>
                          r.id === res.id ? { ...r, label: e.target.value } : r
                        ),
                      }))
                    }
                    className="input-dark rounded-lg px-2.5 py-1.5 text-xs"
                    placeholder="Nome"
                  />
                  <input
                    type="number"
                    min={1}
                    max={9999}
                    value={res.max}
                    onChange={(e) => {
                      const val = Math.max(1, Number(e.target.value) || 1);
                      setData((prev) => ({
                        ...prev,
                        resources: prev.resources.map((r) =>
                          r.id === res.id ? { ...r, max: val, current: val } : r
                        ),
                      }));
                    }}
                    className="input-dark rounded-lg px-2.5 py-1.5 text-xs"
                    placeholder="Máx"
                  />
                  <select
                    value={res.color}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        resources: prev.resources.map((r) =>
                          r.id === res.id
                            ? { ...r, color: e.target.value as GenericResourceColor }
                            : r
                        ),
                      }))
                    }
                    className="input-dark rounded-lg px-2 py-1.5 text-xs"
                  >
                    {COLOR_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setData((prev) => ({
                        ...prev,
                        resources: prev.resources.filter((r) => r.id !== res.id),
                      }))
                    }
                    className="flex items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:text-red-400"
                    aria-label="Remover barra"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                Atributos
              </h3>
              <button
                type="button"
                onClick={() =>
                  setData((prev) => ({
                    ...prev,
                    attributes: [
                      ...prev.attributes,
                      { id: makeId("attr"), label: "Novo Atributo", value: "1" },
                    ],
                  }))
                }
                className="btn-ghost-glass inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Atributo
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {data.attributes.map((attr: GenericAttribute) => (
                <div
                  key={attr.id}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/35 p-2"
                >
                  <input
                    type="text"
                    value={attr.label}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        attributes: prev.attributes.map((a) =>
                          a.id === attr.id ? { ...a, label: e.target.value } : a
                        ),
                      }))
                    }
                    className="input-dark min-w-0 flex-1 rounded-lg px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={attr.value}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        attributes: prev.attributes.map((a) =>
                          a.id === attr.id ? { ...a, value: e.target.value } : a
                        ),
                      }))
                    }
                    className="input-dark w-16 rounded-lg px-2 py-1.5 text-center text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setData((prev) => ({
                        ...prev,
                        attributes: prev.attributes.filter((a) => a.id !== attr.id),
                      }))
                    }
                    className="p-1.5 text-zinc-400 hover:text-red-400"
                    aria-label="Remover atributo"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                Perícias ({data.skills.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setData((prev) => ({
                    ...prev,
                    skills: [
                      ...prev.skills,
                      { id: makeId("sk"), label: "Nova Perícia", value: "+1", notes: "" },
                    ],
                  }))
                }
                className="btn-ghost-glass inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Perícia
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {data.skills.map((sk: GenericSkill) => (
                <div
                  key={sk.id}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/35 p-2"
                >
                  <input
                    type="text"
                    value={sk.label}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        skills: prev.skills.map((s) =>
                          s.id === sk.id ? { ...s, label: e.target.value } : s
                        ),
                      }))
                    }
                    className="input-dark min-w-0 flex-1 rounded-lg px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={sk.value}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        skills: prev.skills.map((s) =>
                          s.id === sk.id ? { ...s, value: e.target.value } : s
                        ),
                      }))
                    }
                    className="input-dark w-16 rounded-lg px-2 py-1.5 text-center text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setData((prev) => ({
                        ...prev,
                        skills: prev.skills.filter((s) => s.id !== sk.id),
                      }))
                    }
                    className="p-1.5 text-zinc-400 hover:text-red-400"
                    aria-label="Remover perícia"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                Habilidades ({data.abilities.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setData((prev) => ({
                    ...prev,
                    abilities: [
                      ...prev.abilities,
                      { id: makeId("ab"), name: "Nova Habilidade", cost: "", description: "" },
                    ],
                  }))
                }
                className="btn-ghost-glass inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Habilidade
              </button>
            </div>

            {homebrewItems.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {homebrewItems.slice(0, 8).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setData((prev) => ({
                        ...prev,
                        abilities: [
                          ...prev.abilities,
                          {
                            id: makeId("hb"),
                            name: item.nome,
                            cost: item.custos[0]
                              ? `${item.custos[0].quantidade} ${item.custos[0].recurso}`
                              : "",
                            description: item.descricao,
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-purple-400/35 bg-purple-950/40 px-2.5 py-1 text-[11px] text-purple-200 hover:bg-purple-900/50"
                  >
                    <Plus className="h-3 w-3" />
                    {item.nome} (Homebrew)
                  </button>
                ))}
              </div>
            ) : null}

            <div className="space-y-2">
              {data.abilities.map((ab: GenericAbility) => (
                <div
                  key={ab.id}
                  className="space-y-2 rounded-xl border border-white/10 bg-black/35 p-3"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={ab.name}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          abilities: prev.abilities.map((a) =>
                            a.id === ab.id ? { ...a, name: e.target.value } : a
                          ),
                        }))
                      }
                      className="input-dark flex-1 rounded-lg px-2.5 py-1.5 text-xs"
                      placeholder="Nome da habilidade"
                    />
                    <input
                      type="text"
                      value={ab.cost}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          abilities: prev.abilities.map((a) =>
                            a.id === ab.id ? { ...a, cost: e.target.value } : a
                          ),
                        }))
                      }
                      className="input-dark w-28 rounded-lg px-2.5 py-1.5 text-xs"
                      placeholder="Custo"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setData((prev) => ({
                          ...prev,
                          abilities: prev.abilities.filter((a) => a.id !== ab.id),
                        }))
                      }
                      className="p-1.5 text-zinc-400 hover:text-red-400"
                      aria-label="Remover habilidade"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={ab.description}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        abilities: prev.abilities.map((a) =>
                          a.id === ab.id ? { ...a, description: e.target.value } : a
                        ),
                      }))
                    }
                    className="input-dark w-full rounded-lg px-2.5 py-1.5 text-xs"
                    placeholder="Descrição..."
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </WizardShell>
  );
}
