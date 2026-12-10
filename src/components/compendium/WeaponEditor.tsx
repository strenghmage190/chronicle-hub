"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Anvil, Minus, Plus, Sparkles } from "lucide-react";
import {
  ammunitionMods,
  armorMods,
  curseElement,
  curseGroups,
  firearmMods,
  meleeMods,
} from "@/lib/compendium/ordemGear";
import { Modal } from "@/components/ui/Modal";
import {
  CompendiumItemSchema,
  SYSTEM_PRESETS,
  type CompendiumItem,
} from "@/lib/compendium/schema";
import { getOfficialCompendiumItems } from "@/lib/compendium/officialCatalog";
import { createWeapon } from "@/lib/compendium/weapons";
import {
  forgeItem,
  gearFields,
  gearKind,
  gearKinds,
  gearStats,
  gearTemplates,
  modifications,
} from "@/lib/compendium/arsenal";
import { ArsenalCard, isFirearmOrRanged } from "./ArsenalCard";
import { cn } from "@/lib/utils";

const options = (values: string[]) =>
  values.map((value) => ({ label: value, value }));

const tagOptions: Record<CompendiumItem["sistema"], string[]> = {
  vtm_v5: [
    "Estaca",
    "Incendiária",
    "Silenciada",
    "Duas mãos",
    "Perfura armadura",
  ],
  vtm_v20: [],
  ordem_paranormal: [],
  generic: [],
  assimilacao: [
    "Improvisado",
    "Quebradiço",
    "Barulhento",
    "Pesado",
    "Letal",
    "Ocultável",
    "Munição escassa",
    "Protetor",
    "Incendiário",
  ],
  beyonders: ["Prata", "Sagrado", "Não-Letal", "Frágil", "Cruel", "Silenciosa"],
};

const MOD_HINTS: Record<string, string> = {
  Certeira: "+2 atq",
  Cruel: "+2 dano",
  Discreta: "-1 esp.",
  Perigosa: "-2 marg.",
  Tática: "Saque livre",
  Alongada: "+2 atq",
  "Calibre Grosso": "+1 dado",
  Compensador: "Sem rajada",
  Automática: "Rajada",
  "Mira Laser": "-2 marg.",
  "Mira Telescópica": "+Alcance",
  Silenciador: "Furtivo",
  "Visão de Calor": "Ignora camufl.",
  "Dum dum": "+1× crít.",
  Explosiva: "+2d6 dano",
  Antibombas: "+5 vs expl.",
  Blindada: "+1 esp.",
  Reforçada: "+2 def.",
};

const AMMO_ONLY_FIELDS = new Set([
  "Munição",
  "Munição equipada",
  "Pente",
  "Cadência",
  "Munição atual",
]);

const SEALED_ONLY_FIELDS = new Set([
  "Grau",
  "Poder contido",
  "Preço vivo",
  "Selamento",
  "Espiritualidade",
]);

const IMPROVEMENT_FIELDS = new Set([
  "Durabilidade",
  "Consequência de Pressão",
  ...SEALED_ONLY_FIELDS,
]);

const NUMERIC_FIELDS = new Set([
  "Pente",
  "Cadência",
  "Armadura",
  "Absorção",
  "Espaços",
  "Nível de acesso",
  "Espiritualidade",
  "Quantidade",
  "Cargas",
  "Munição atual",
]);

function ChipGroup({
  label,
  choices,
  value,
  onChange,
  compact = false,
}: {
  label: string;
  choices: readonly { value: string; label: string }[];
  value?: string;
  onChange: (value: string) => void;
  compact?: boolean;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
        {label}
      </div>
      <div className="flex flex-wrap gap-1">
        {choices.map((c) => {
          const active = value === c.value;
          return (
            <button
              key={c.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(c.value)}
              className={cn(
                "rounded-md border text-xs transition-colors",
                compact ? "min-h-7 px-2 py-0.5" : "min-h-8 px-2.5 py-1",
                active
                  ? "border-[var(--accent)] bg-[var(--accent)]/18 font-semibold text-[var(--text-primary)]"
                  : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:bg-white/[0.07] hover:text-[var(--text-primary)]",
              )}
            >
              {c.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MultiChipGroup({
  label,
  values,
  selected,
  change,
  hints,
}: {
  label: string;
  values: string[];
  selected: string[];
  change: (v: string[]) => void;
  hints?: Record<string, string>;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
        {label}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {values.map((v) => {
          const active = selected.includes(v);
          const hint = hints?.[v];
          return (
            <button
              type="button"
              key={v}
              aria-pressed={active}
              onClick={() =>
                change(
                  active ? selected.filter((x) => x !== v) : [...selected, v],
                )
              }
              className={cn(
                "inline-flex min-h-8 items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors",
                active
                  ? "border-[var(--accent)] bg-[var(--accent)]/18 font-semibold text-[var(--text-primary)]"
                  : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:bg-white/[0.07] hover:text-[var(--text-primary)]",
              )}
            >
              <span>{v}</span>
              {hint && (
                <span className="font-mono-num text-[10px] text-[var(--text-muted)]">
                  {hint}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function StepperField({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="min-w-0 space-y-1">
      <span className="block truncate text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
        {label}
      </span>
      <div className="inline-flex w-full items-center justify-between rounded-lg border border-white/10 bg-[var(--bg-base)]/60 p-0.5">
        <button
          type="button"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-white/[0.08] hover:text-[var(--text-primary)] disabled:opacity-30"
          aria-label={`Diminuir ${label}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, Number((value - step).toFixed(2))))}
        >
          <Minus size={13} />
        </button>
        <input
          aria-label={label}
          className="font-mono-num w-12 min-w-0 bg-transparent text-center text-xs font-bold text-[var(--text-primary)] focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          type="number"
          min={min}
          max={max}
          step={step}
          required
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <button
          type="button"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-white/[0.08] hover:text-[var(--text-primary)] disabled:opacity-30"
          aria-label={`Aumentar ${label}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, Number((value + step).toFixed(2))))}
        >
          <Plus size={13} />
        </button>
      </div>
    </div>
  );
}

type ForgeSubTab = "base" | "melhorias" | "descricao";

export function WeaponEditor({
  initial,
  isNew,
  storyteller,
  onSave,
  onClose,
  sheet = false,
}: {
  initial: CompendiumItem;
  isNew: boolean;
  storyteller: boolean;
  sheet?: boolean;
  onSave: (item: CompendiumItem, share: boolean) => Promise<void>;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(initial);
  const [subTab, setSubTab] = useState<ForgeSubTab>("base");
  const [curseTab, setCurseTab] = useState<string>("Sangue");
  const [error, setError] = useState("");
  const [share, setShare] = useState(false);
  const [saving, setSaving] = useState(false);
  const [extra, setExtra] = useState("");

  const sys = draft.sistema;
  const kind = gearKind(draft) ?? "Item";
  const w = draft.arma;
  const gear = draft.equipamento ?? {
    campos: {},
    modificacoes: [],
    maldicoes: [],
  };
  const fields = gear.campos;
  const spec = gearFields(sys, kind);
  const roll = draft.rolagem;
  const preset = SYSTEM_PRESETS[sys];
  const showRangedFields = isFirearmOrRanged(draft);
  const stats = gearStats(draft);

  const patch = (p: Partial<CompendiumItem>) =>
    setDraft((prev) => ({ ...prev, ...p }));
  const field = (key: string, value: string) =>
    patch({ equipamento: { ...gear, campos: { ...fields, [key]: value } } });
  const rollPatch = (p: Partial<typeof roll>) =>
    patch({ rolagem: { ...roll, ...p } });

  const molds = useMemo(
    () =>
      gearTemplates(sys, getOfficialCompendiumItems(sys)).filter(
        (i) => gearKind(i) === kind,
      ),
    [sys, kind],
  );

  const improvementsCount =
    gear.modificacoes.length +
    gear.maldicoes.length +
    (sys !== "ordem_paranormal" ? draft.tags.length : 0);

  const allSpecEntries = Object.entries({
    ...spec,
    ...Object.fromEntries(
      Object.keys(fields)
        .filter((k) => !(k in spec))
        .map((k) => [k, null]),
    ),
  }).filter(([key]) => {
    if (AMMO_ONLY_FIELDS.has(key) && !showRangedFields) return false;
    if (SEALED_ONLY_FIELDS.has(key) && fields.Classe !== "Artefato Selado") {
      return false;
    }
    return true;
  });

  const baseNumericEntries = allSpecEntries.filter(
    ([key, values]) =>
      !values && NUMERIC_FIELDS.has(key) && !IMPROVEMENT_FIELDS.has(key),
  );
  const baseChoiceAndTextEntries = allSpecEntries.filter(
    ([key, values]) =>
      (values !== null || !NUMERIC_FIELDS.has(key)) &&
      !IMPROVEMENT_FIELDS.has(key),
  );
  const improvementFieldEntries = allSpecEntries.filter(([key]) =>
    IMPROVEMENT_FIELDS.has(key),
  );

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      if (sys === "ordem_paranormal" && gearStats(draft).tier > 4) {
        throw new Error("As modificações ultrapassam a categoria IV.");
      }
      if (
        fields.Classe === "Artefato Selado" &&
        ["Poder contido", "Selamento", "Preço vivo"].some(
          (key) => !fields[key]?.trim(),
        )
      ) {
        throw new Error("Informe poder, preço vivo e método de selamento.");
      }
      if (sys === "ordem_paranormal") {
        const selected = new Set(gear.maldicoes.map(curseElement));
        if (
          [
            ["Sangue", "Conhecimento"],
            ["Conhecimento", "Energia"],
            ["Energia", "Morte"],
            ["Morte", "Sangue"],
          ].some(([a, b]) => selected.has(a) && selected.has(b))
        ) {
          throw new Error(
            "Maldições de elementos opressores são incompatíveis.",
          );
        }
        if (
          gear.modificacoes.includes("Reforçada") &&
          gear.modificacoes.includes("Discreta")
        ) {
          throw new Error("Escolha entre proteção reforçada e discreta.");
        }
      }
      const parsed = CompendiumItemSchema.parse({
        ...draft,
        nome: draft.nome.trim(),
        tags: draft.tags.map((t) => t.trim()).filter(Boolean),
      });
      await onSave(parsed, share);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  const close = () => {
    if (!saving) onClose();
  };

  const rollSummaryText = w
    ? [
        [roll.atributo, roll.pericia].filter(Boolean).join(" + ") +
          (stats.attack ? ` (+${stats.attack})` : ""),
        sys === "ordem_paranormal"
          ? `${stats.formula || w.formula}${w.somaForca ? "+FOR" : ""} ${w.tipoDano}`
          : sys === "vtm_v5"
            ? `+${w.danoBase} ${w.tipoDano}`
            : sys === "vtm_v20"
              ? `${w.somaForca ? "FOR+" : ""}${w.danoBase}d10 ${w.tipoDano}`
              : `${w.formula || w.danoBase} ${w.tipoDano}`,
        sys === "ordem_paranormal"
          ? `${stats.threshold}/×${stats.multiplier}`
          : undefined,
      ]
        .filter(Boolean)
        .join(" · ")
    : null;

  return (
    <Modal
      open
      onClose={close}
      title="Forja de Armas e Itens"
      emblem={<Anvil aria-hidden />}
      maxWidthClass="max-w-5xl"
      frameClassName="h-[86dvh]"
      bodyClassName="flex flex-col overflow-hidden p-0"
    >
      <form
        data-system={sys}
        onSubmit={submit}
        className="flex min-h-0 flex-1 flex-col overflow-hidden md:flex-row"
      >
        {/* COLUNA ESQUERDA (62%) — EDITOR COMPACTO COM 3 SUB-ABAS */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden md:w-[62%]">
          {/* Faixa Superior Fixa: Tipo + Moldes Rápidos + Sub-abas */}
          <div className="shrink-0 space-y-2.5 border-b border-white/[0.08] bg-[var(--bg-base)]/40 px-5 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {gearKinds.map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={kind === k}
                    onClick={() => {
                      if (k === kind) return;
                      const next = forgeItem(sys, k);
                      setDraft((prev) => {
                        const copy = {
                          ...prev,
                          categoria: next.categoria,
                          icone: next.icone,
                          rolagem: next.rolagem,
                          equipamento: next.equipamento,
                        };
                        if (next.arma) copy.arma = next.arma;
                        else delete copy.arma;
                        return copy;
                      });
                    }}
                    className={cn(
                      "min-h-8 rounded-md border px-2.5 text-xs font-semibold transition-colors",
                      kind === k
                        ? "border-[var(--accent)] bg-[var(--accent)]/18 text-[var(--text-primary)]"
                        : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:bg-white/[0.07]",
                    )}
                  >
                    {k}
                  </button>
                ))}
              </div>

              {isNew && molds.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Molde:
                  </span>
                  <select
                    aria-label="Molde rápido"
                    className="input-dark h-8 w-auto max-w-[180px] px-2 text-xs"
                    defaultValue=""
                    onChange={(e) => {
                      const model = molds.find((i) => i.id === e.target.value);
                      if (model) {
                        setDraft({
                          ...structuredClone(model),
                          id: draft.id,
                          origem: "homebrew",
                          isVisibleToPlayers: draft.isVisibleToPlayers ?? true,
                        });
                      }
                    }}
                  >
                    <option value="" disabled>
                      Escolher molde…
                    </option>
                    {molds.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.nome}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* 3 Sub-abas Internas */}
            <div className="flex flex-wrap gap-1">
              {(
                [
                  ["base", "1. Base & Combate"],
                  [
                    "melhorias",
                    `2. Melhorias${improvementsCount > 0 ? ` (${improvementsCount})` : ""}`,
                  ],
                  ["descricao", "3. Descrição & Tags"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={subTab === key}
                  onClick={() => setSubTab(key)}
                  className={cn(
                    "min-h-8 rounded-md border px-3 text-xs font-medium transition-colors",
                    subTab === key
                      ? "border-[var(--accent)] bg-[var(--accent)]/15 font-semibold text-[var(--text-primary)]"
                      : "border-transparent bg-white/[0.03] text-[var(--text-secondary)] hover:bg-white/[0.07]",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Corpo Rolável da Coluna Esquerda */}
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {subTab === "base" && (
              <>
                {/* Linha 1: Nome + Categoria (quando Ordem) */}
                <div
                  className={cn(
                    "grid gap-3",
                    sys === "ordem_paranormal"
                      ? "sm:grid-cols-[1fr_auto]"
                      : "grid-cols-1",
                  )}
                >
                  <label className="min-w-0 space-y-1">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      Nome
                    </span>
                    <input
                      className="input-dark h-9 w-full text-sm"
                      required
                      placeholder="Ex: Katana, Pistola tática, Colete leve…"
                      value={draft.nome}
                      onChange={(e) => patch({ nome: e.target.value })}
                    />
                  </label>

                  {sys === "ordem_paranormal" && spec.Categoria && (
                    <ChipGroup
                      label="Categoria"
                      compact
                      choices={options(spec.Categoria)}
                      value={fields.Categoria}
                      onChange={(v) => field("Categoria", v)}
                    />
                  )}
                </div>

                {/* Linha 2: Steppers Numéricos em Grid 2-4 colunas */}
                {(baseNumericEntries.length > 0 || w) && (
                  <div className="grid grid-cols-2 gap-2.5 border-t border-white/[0.06] pt-3 sm:grid-cols-4">
                    {baseNumericEntries.map(([key]) => (
                      <StepperField
                        key={key}
                        label={key}
                        value={Number(
                          fields[key] || (key === "Quantidade" ? 1 : 0),
                        )}
                        min={key === "Quantidade" ? 1 : 0}
                        max={999}
                        step={key === "Espaços" && sys === "beyonders" ? 0.5 : 1}
                        onChange={(n) => field(key, String(n))}
                      />
                    ))}

                    {w &&
                      !["ordem_paranormal", "generic", "beyonders"].includes(
                        sys,
                      ) && (
                        <StepperField
                          label={sys === "vtm_v5" ? "Mod. Dano" : "Dano base"}
                          value={w.danoBase}
                          min={0}
                          max={sys === "vtm_v5" ? 4 : 50}
                          onChange={(danoBase) =>
                            patch({ arma: { ...w, danoBase } })
                          }
                        />
                      )}

                    {w && (
                      <StepperField
                        label="Bônus Atq."
                        value={roll.bonusFixo}
                        min={-50}
                        max={50}
                        onChange={(bonusFixo) => rollPatch({ bonusFixo })}
                      />
                    )}

                    {w && sys === "ordem_paranormal" && (
                      <>
                        <StepperField
                          label="Margem Crít."
                          value={roll.margemCritico}
                          min={2}
                          max={20}
                          onChange={(margemCritico) =>
                            rollPatch({ margemCritico })
                          }
                        />
                        <StepperField
                          label="Mult. Crít."
                          value={roll.multiplicadorCritico}
                          min={2}
                          max={5}
                          onChange={(multiplicadorCritico) =>
                            rollPatch({ multiplicadorCritico })
                          }
                        />
                      </>
                    )}
                  </div>
                )}

                {/* Linha 3: Dano + Somar Força + Atributo & Perícia */}
                {kind === "Arma" && !w && (
                  <button
                    className="btn-ghost-glass min-h-10 rounded-lg px-3 text-xs"
                    type="button"
                    onClick={() => patch({ arma: createWeapon(sys).arma })}
                  >
                    Definir perfil de dano
                  </button>
                )}

                {w && (
                  <div className="space-y-3 border-t border-white/[0.06] pt-3">
                    {["ordem_paranormal", "generic", "beyonders"].includes(
                      sys,
                    ) && (
                      <div className="grid items-end gap-3 sm:grid-cols-2">
                        <label className="min-w-0 space-y-1">
                          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            Fórmula de dano
                          </span>
                          <input
                            className="input-dark font-mono-num h-9 w-full text-sm"
                            required
                            placeholder="Ex: 1d8, 2d6"
                            value={w.formula}
                            onChange={(e) =>
                              patch({ arma: { ...w, formula: e.target.value } })
                            }
                          />
                        </label>

                        {sys === "ordem_paranormal" && (
                          <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-xs text-[var(--text-primary)]">
                            <input
                              type="checkbox"
                              className="h-4 w-4 accent-[var(--accent)]"
                              checked={w.somaForca}
                              onChange={(e) =>
                                patch({
                                  arma: { ...w, somaForca: e.target.checked },
                                })
                              }
                            />
                            <span>Somar Força ao dano</span>
                          </label>
                        )}
                      </div>
                    )}

                    {sys === "vtm_v20" && (
                      <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-xs text-[var(--text-primary)]">
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-[var(--accent)]"
                          checked={w.somaForca}
                          onChange={(e) =>
                            patch({
                              arma: { ...w, somaForca: e.target.checked },
                            })
                          }
                        />
                        <span>Somar Força ao dano</span>
                      </label>
                    )}

                    <div className="grid gap-3 sm:grid-cols-2">
                      {sys === "generic" ? (
                        <label className="min-w-0 space-y-1">
                          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            Atributo
                          </span>
                          <input
                            className="input-dark h-9 w-full text-xs"
                            value={roll.atributo}
                            onChange={(e) =>
                              rollPatch({ atributo: e.target.value })
                            }
                          />
                        </label>
                      ) : (
                        <ChipGroup
                          label="Atributo"
                          compact
                          value={roll.atributo}
                          choices={options(preset.attributes)}
                          onChange={(atributo) => rollPatch({ atributo })}
                        />
                      )}

                      {sys === "generic" || sys === "beyonders" ? (
                        <label className="min-w-0 space-y-1">
                          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            Perícia
                          </span>
                          <input
                            className="input-dark h-9 w-full text-xs"
                            value={roll.pericia}
                            onChange={(e) =>
                              rollPatch({ pericia: e.target.value })
                            }
                          />
                        </label>
                      ) : (
                        <ChipGroup
                          label={sys === "assimilacao" ? "Prática" : "Perícia"}
                          compact
                          value={roll.pericia}
                          choices={options(
                            sys.startsWith("vtm")
                              ? [
                                  "Briga",
                                  "Armas Brancas",
                                  "Armas de Fogo",
                                  sys === "vtm_v20" ? "Esportes" : "Atletismo",
                                ]
                              : sys === "ordem_paranormal"
                                ? ["Luta", "Pontaria"]
                                : preset.skills,
                          )}
                          onChange={(pericia) => rollPatch({ pericia })}
                        />
                      )}
                    </div>

                    {sys === "generic" && (
                      <label className="block min-w-0 space-y-1">
                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                          Fórmula de ataque
                        </span>
                        <input
                          className="input-dark font-mono-num h-9 w-full text-xs"
                          value={roll.formulaDados}
                          onChange={(e) =>
                            rollPatch({ formulaDados: e.target.value })
                          }
                        />
                      </label>
                    )}

                    <div className="grid gap-3 sm:grid-cols-2">
                      {sys === "ordem_paranormal" ? (
                        <ChipGroup
                          label="Alcance"
                          compact
                          value={draft.alcance}
                          choices={options([
                            "Adjacente",
                            "Curto",
                            "Médio",
                            "Longo",
                            "Extremo",
                          ])}
                          onChange={(alcance) => patch({ alcance })}
                        />
                      ) : (
                        <label className="min-w-0 space-y-1">
                          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            Alcance
                          </span>
                          <input
                            className="input-dark h-9 w-full text-xs"
                            value={draft.alcance}
                            onChange={(e) => patch({ alcance: e.target.value })}
                          />
                        </label>
                      )}

                      <ChipGroup
                        label="Tipo de dano"
                        compact
                        value={w.tipoDano}
                        choices={options(preset.damageTypes)}
                        onChange={(tipoDano) =>
                          patch({ arma: { ...w, tipoDano } })
                        }
                      />
                    </div>
                  </div>
                )}

                {/* Linha 4: Campos de Classe / Proficiência / Empunhadura / etc. */}
                <div className="grid gap-3 border-t border-white/[0.06] pt-3 sm:grid-cols-2">
                  {baseChoiceAndTextEntries
                    .filter(([key]) => key !== "Categoria")
                    .map(([key, values]) =>
                      values ? (
                        <ChipGroup
                          key={key}
                          label={key}
                          compact
                          choices={options(values)}
                          value={fields[key]}
                          onChange={(v) => field(key, v)}
                        />
                      ) : (
                        <label key={key} className="min-w-0 space-y-1">
                          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            {key}
                          </span>
                          <input
                            className="input-dark h-9 w-full text-xs"
                            value={fields[key] ?? ""}
                            onChange={(e) => field(key, e.target.value)}
                          />
                        </label>
                      ),
                    )}
                </div>
              </>
            )}

            {subTab === "melhorias" && (
              <div className="space-y-4">
                {sys === "ordem_paranormal" && (
                  <>
                    {(w ||
                      kind === "Proteção" ||
                      /munição|munições/i.test(
                        fields.Classe || draft.subcategoria,
                      ) ||
                      /câmera de aura/i.test(draft.nome)) && (
                      <MultiChipGroup
                        label="Modificações"
                        values={
                          kind === "Proteção"
                            ? armorMods
                            : !w && /câmera de aura/i.test(draft.nome)
                              ? ["Lente de Revelação"]
                              : !w
                                ? ammunitionMods
                                : fields.Classe === "Fogo"
                                  ? firearmMods
                                  : fields.Classe
                                    ? meleeMods
                                    : modifications
                        }
                        selected={gear.modificacoes}
                        hints={MOD_HINTS}
                        change={(modificacoes) =>
                          patch({ equipamento: { ...gear, modificacoes } })
                        }
                      />
                    )}

                    {/* Maldições com 4 mini-abas elementais */}
                    <div className="space-y-2 border-t border-white/[0.06] pt-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                          Maldições por Elemento
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {Object.keys(curseGroups[kind]).map((el) => {
                            const count = gear.maldicoes.filter(
                              (c) => curseElement(c) === el,
                            ).length;
                            return (
                              <button
                                key={el}
                                type="button"
                                aria-pressed={curseTab === el}
                                onClick={() => setCurseTab(el)}
                                className={cn(
                                  "min-h-7 rounded-md border px-2.5 text-[11px] transition-colors",
                                  curseTab === el
                                    ? "border-[var(--accent)] bg-[var(--accent)]/18 font-semibold text-[var(--text-primary)]"
                                    : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:bg-white/[0.07]",
                                )}
                              >
                                {el}
                                {count > 0 ? ` (${count})` : ""}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <MultiChipGroup
                        label={`Maldições de ${curseTab}`}
                        values={
                          curseGroups[kind][
                            curseTab as keyof (typeof curseGroups)[typeof kind]
                          ] ?? []
                        }
                        selected={gear.maldicoes}
                        change={(maldicoes) =>
                          patch({ equipamento: { ...gear, maldicoes } })
                        }
                      />
                    </div>
                  </>
                )}

                {!!tagOptions[sys].length && (
                  <MultiChipGroup
                    label="Qualidades & Tags do Sistema"
                    values={tagOptions[sys]}
                    selected={draft.tags}
                    change={(tags) => patch({ tags })}
                  />
                )}

                {improvementFieldEntries.length > 0 && (
                  <div className="grid gap-3 border-t border-white/[0.06] pt-3 sm:grid-cols-2">
                    {improvementFieldEntries.map(([key, values]) =>
                      values ? (
                        <ChipGroup
                          key={key}
                          label={key}
                          compact
                          choices={options(values)}
                          value={fields[key]}
                          onChange={(v) => field(key, v)}
                        />
                      ) : NUMERIC_FIELDS.has(key) ? (
                        <StepperField
                          key={key}
                          label={key}
                          value={Number(fields[key] || 0)}
                          min={0}
                          max={999}
                          onChange={(n) => field(key, String(n))}
                        />
                      ) : (
                        <label key={key} className="min-w-0 space-y-1">
                          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            {key}
                          </span>
                          <input
                            className="input-dark h-9 w-full text-xs"
                            required={
                              fields.Classe === "Artefato Selado" &&
                              [
                                "Preço vivo",
                                "Selamento",
                                "Poder contido",
                              ].includes(key)
                            }
                            value={fields[key] ?? ""}
                            onChange={(e) => field(key, e.target.value)}
                          />
                        </label>
                      ),
                    )}
                  </div>
                )}

                {sys === "generic" && (
                  <div className="flex items-end gap-2 border-t border-white/[0.06] pt-3">
                    <label className="min-w-0 flex-1 space-y-1">
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                        Adicionar campo customizado
                      </span>
                      <input
                        className="input-dark h-9 w-full text-xs"
                        placeholder="Ex: Peso, Custo, Alcance…"
                        value={extra}
                        onChange={(e) => setExtra(e.target.value)}
                      />
                    </label>
                    <button
                      type="button"
                      className="btn-ghost-glass h-9 rounded-lg px-3 text-xs"
                      disabled={!extra.trim() || extra.trim() in fields}
                      onClick={() => {
                        field(extra.trim(), "");
                        setExtra("");
                      }}
                    >
                      Adicionar
                    </button>
                  </div>
                )}

                {sys !== "ordem_paranormal" &&
                  !tagOptions[sys].length &&
                  improvementFieldEntries.length === 0 &&
                  sys !== "generic" && (
                    <p className="rounded-lg border border-dashed border-white/10 p-4 text-xs text-[var(--text-secondary)]">
                      Este sistema não possui modificações adicionais para este tipo de item. Use a aba{" "}
                      <strong>3. Descrição & Tags</strong> para adicionar tags livres ou notas.
                    </p>
                  )}
              </div>
            )}

            {subTab === "descricao" && (
              <div className="space-y-3">
                <label className="block min-w-0 space-y-1">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Tags livres (separadas por vírgula)
                  </span>
                  <input
                    className="input-dark h-9 w-full text-xs"
                    placeholder="Ex: Ágil, Duas mãos, Ocultável"
                    value={draft.tags.join(", ")}
                    onChange={(e) =>
                      patch({
                        tags: e.target.value.split(",").map((s) => s.trimStart()),
                      })
                    }
                  />
                </label>

                <label className="block min-w-0 space-y-1">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Descrição / Lore / Efeitos especiais
                  </span>
                  <textarea
                    rows={6}
                    className="input-dark w-full resize-y p-2.5 text-xs leading-relaxed"
                    placeholder="Descreva aparência, regras especiais ou história do item…"
                    value={draft.descricao}
                    onChange={(e) => patch({ descricao: e.target.value })}
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        {/* COLUNA DIREITA (38%) — PREVIEW VIVO EM CARD TÁTICO + RODAPÉ FIXO */}
        <aside className="flex min-h-0 flex-col justify-between gap-4 border-t border-white/[0.08] bg-[var(--bg-base)]/45 p-4 md:w-[38%] md:border-l md:border-t-0 sm:p-5">
          <div className="min-h-0 space-y-3 overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Pré-visualização Tática
              </span>
            </div>

            <ArsenalCard item={draft} />

            {rollSummaryText && (
              <div className="rounded-lg border border-white/[0.07] bg-[var(--bg-surface)]/70 px-3 py-2 text-xs">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Rolagem Calculada
                </span>
                <span className="font-mono-num text-xs font-medium text-[var(--text-primary)]">
                  {rollSummaryText}
                </span>
              </div>
            )}

            {draft.descricao && (
              <p className="rpg-prose line-clamp-4 whitespace-pre-line text-xs text-[var(--text-secondary)]">
                {draft.descricao}
              </p>
            )}
          </div>

          <div className="shrink-0 space-y-2.5 border-t border-white/[0.08] pt-3">
            {sheet && (
              <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[var(--accent)]"
                  checked={share}
                  onChange={(e) => setShare(e.target.checked)}
                />
                <span>Salvar também no compêndio da campanha</span>
              </label>
            )}

            {storyteller && (!sheet || share) && (
              <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[var(--accent)]"
                  checked={draft.isVisibleToPlayers !== false}
                  onChange={(e) =>
                    patch({ isVisibleToPlayers: e.target.checked })
                  }
                />
                <span>Visível aos jogadores</span>
              </label>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-md border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-300"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn-accent flex min-h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold"
              disabled={saving}
            >
              <Sparkles size={15} />
              {saving
                ? "Salvando…"
                : sheet && isNew
                  ? "Forjar e Adicionar à Ficha"
                  : "Salvar Alterações"}
            </button>
          </div>
        </aside>
      </form>
    </Modal>
  );
}
