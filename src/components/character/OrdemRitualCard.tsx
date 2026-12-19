"use client";

import { Check, ChevronDown, ChevronUp, Dices, Pencil, Sparkles } from "lucide-react";
import { memo, useMemo, useState } from "react";
import { PowerAccordionRow } from "@/components/character/shared/PowerAccordionRow";
import { CollectibleArcanaCard } from "@/components/rpg/CollectibleArcanaCard";
import { OrdemElementSymbol, getOrdemElementTone } from "@/components/rpg/OrdemElementSymbol";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { ORDEM_ELEMENTS, type OrdemRitual, type OrdemRitualVersionKey } from "@/lib/systems/ordem";
import { getOrdemRitualSymbolSrc } from "@/lib/systems/ordemAssets";
import { parseOrdemRitual, type OrdemRitualVersionView } from "@/lib/systems/ordemRitualParser";
import { cn } from "@/lib/utils";

interface OrdemRitualCardProps {
  printing?: boolean;
  unit?: "PE" | "PD";
  ritual: OrdemRitual;
  dtRitual: number;
  canEdit: boolean;
  isEditMode: boolean;
  isFlashing: boolean;
  onCast: (ritual: OrdemRitual, version: OrdemRitualVersionView) => void;
  onRollDamageOnly: (ritual: OrdemRitual, version: OrdemRitualVersionView) => void;
  onUpdate: (patch: Partial<OrdemRitual>, immediate?: boolean) => void;
  onRemove: () => void;
}

export const OrdemRitualCard = memo(function OrdemRitualCard({
  ritual,
  printing = false,
  unit = "PE",
  dtRitual,
  canEdit,
  isEditMode,
  isFlashing,
  onCast,
  onRollDamageOnly,
  onUpdate,
  onRemove,
}: OrdemRitualCardProps) {
  const parsed = useMemo(() => parseOrdemRitual(ritual), [ritual]);
  const [selectedKey, setSelectedKey] = useState<OrdemRitualVersionKey>("Normal");
  const [showFullBase, setShowFullBase] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);

  const active = parsed.versions.find((v) => v.key === selectedKey) ?? parsed.versions[0];
  const ritualSymbolSrc = getOrdemRitualSymbolSrc(ritual.name, ritual.element, "dark");
  const tone = getOrdemElementTone(ritual.element);

  if (printing) {
    return (
      <article className="space-y-1 border-b py-2 text-sm">
        <h3 className="font-bold">
          {ritual.name} · {ritual.circle}º círculo · {ritual.element}
        </h3>
        <p>DT {dtRitual}</p>
        <MarkdownContent content={parsed.cleanBase} />
        {parsed.versions.map((v) => (
          <div key={v.key}>
            <strong>
              {v.label} · {v.costPe} {unit}
            </strong>
            <p>
              {[v.execution, v.range, v.target, v.duration, v.resistance, v.damage?.formula]
                .filter(value => value && value !== "—")
                .join(" · ")}
            </p>
            {v.requirement && <p>{v.requirement}</p>}
            {v.changeText && v.changeText !== parsed.cleanBase && <MarkdownContent content={v.changeText} />}
          </div>
        ))}
      </article>
    );
  }

  if (canEdit && isEditMode && editing) {
    return (
      <PowerAccordionRow
        level={ritual.circle}
        name={ritual.name}
        cost={`${active.costPe} ${unit}`}
        dicePool={`${active.execution} · ${active.range}`}
        description={parsed.cleanBase}
        icon={
          ritualSymbolSrc ? (
            <img src={ritualSymbolSrc} alt="" className="h-5 w-5 object-contain" />
          ) : (
            <OrdemElementSymbol element={ritual.element} size="sm" />
          )
        }
        className={tone ? cn(tone.border, tone.bg) : undefined}
        canRoll={false}
        isEditMode
        actions={
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="btn-ghost-glass inline-flex min-h-8 items-center gap-1 rounded px-2 text-[11px] font-medium"
            title="Voltar ao card do ritual"
          >
            <Check className="h-3.5 w-3.5" />
            Concluir
          </button>
        }
        onRemove={onRemove}
        editForm={
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={ritual.name}
                onChange={(e) => onUpdate({ name: e.target.value })}
                className="min-w-[140px] flex-1 rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs font-semibold"
              />
              <div className="flex flex-wrap gap-1">
                {ORDEM_ELEMENTS.map((el) => (
                  <button
                    key={el}
                    type="button"
                    onClick={() => onUpdate({ element: el }, true)}
                    className={cn(
                      "rounded border px-1.5 py-0.5 text-[10px] font-semibold",
                      ritual.element === el
                        ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                        : "border-[var(--border)] text-[var(--text-muted)]",
                    )}
                  >
                    {el}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
              <label className="space-y-0.5 text-[var(--text-muted)]">
                <span>Círculo</span>
                <input
                  type="number"
                  min={1}
                  max={4}
                  value={ritual.circle}
                  onChange={(e) =>
                    onUpdate({ circle: Math.max(1, Math.min(4, Number(e.target.value) || 1)) }, true)
                  }
                  className="font-mono-num w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs"
                />
              </label>
              <label className="space-y-0.5 text-[var(--text-muted)]">
                <span>Custo {unit}</span>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={ritual.costPe}
                  onChange={(e) => onUpdate({ costPe: Math.max(0, Number(e.target.value) || 0) }, true)}
                  className="font-mono-num w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs text-amber-300"
                />
              </label>
              <label className="space-y-0.5 text-[var(--text-muted)]">
                <span>Execução</span>
                <input
                  type="text"
                  value={ritual.execution}
                  onChange={(e) => onUpdate({ execution: e.target.value })}
                  className="w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs"
                />
              </label>
              <label className="space-y-0.5 text-[var(--text-muted)]">
                <span>Alcance</span>
                <input
                  type="text"
                  value={ritual.range}
                  onChange={(e) => onUpdate({ range: e.target.value })}
                  className="w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
              <label className="space-y-0.5 text-[var(--text-muted)]">
                <span>Alvo / Área</span>
                <input
                  type="text"
                  value={ritual.target ?? ""}
                  placeholder={active.target !== "—" ? active.target : "1 ser"}
                  onChange={(e) => onUpdate({ target: e.target.value })}
                  className="w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs"
                />
              </label>
              <label className="space-y-0.5 text-[var(--text-muted)]">
                <span>Duração</span>
                <input
                  type="text"
                  value={ritual.duration ?? ""}
                  placeholder={active.duration !== "—" ? active.duration : "Instantânea"}
                  onChange={(e) => onUpdate({ duration: e.target.value })}
                  className="w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs"
                />
              </label>
              <label className="space-y-0.5 text-[var(--text-muted)]">
                <span>Resistência</span>
                <input
                  type="text"
                  value={ritual.resistance ?? ""}
                  placeholder={active.resistance !== "—" ? active.resistance : "Fortitude"}
                  onChange={(e) => onUpdate({ resistance: e.target.value })}
                  className="w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs"
                />
              </label>
              <label className="space-y-0.5 text-[var(--text-muted)]">
                <span>Dano/Cura (Base)</span>
                <input
                  type="text"
                  value={ritual.damageFormula ?? ""}
                  placeholder={parsed.versions[0]?.damage?.formula ?? "ex: 2d8+2"}
                  onChange={(e) => onUpdate({ damageFormula: e.target.value })}
                  className="font-mono-num w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-2 text-[11px] sm:grid-cols-2">
              {(["Discente", "Verdadeira"] as const).map((vKey) => (
                <label key={vKey} className="space-y-0.5 text-[var(--text-muted)]">
                  <span>Dano/Cura ({vKey === "Discente" ? "Discente" : "Verdadeiro"})</span>
                  <input
                    type="text"
                    value={ritual.versions?.[vKey]?.damageFormula ?? ""}
                    placeholder={
                      parsed.versions.find((v) => v.key === vKey)?.damage?.formula ?? "Auto da descrição"
                    }
                    onChange={(e) =>
                      onUpdate({
                        versions: {
                          ...ritual.versions,
                          [vKey]: {
                            ...ritual.versions?.[vKey],
                            damageFormula: e.target.value,
                          },
                        },
                      })
                    }
                    className="font-mono-num w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs"
                  />
                </label>
              ))}
            </div>

            <textarea
              rows={3}
              value={ritual.description}
              onChange={(e) => onUpdate({ description: e.target.value })}
              placeholder="Descrição e aprimoramentos..."
              className="w-full rounded border border-[var(--border)] bg-[var(--bg-base)] p-2 text-xs"
            />
          </div>
        }
      />
    );
  }

  const metaItems: Array<{
    key: "execution" | "range" | "target" | "duration" | "resistance" | "dt";
    label: string;
    value: string;
  }> = [
    { key: "execution", label: "Execução", value: active.execution },
    { key: "range", label: "Alcance", value: active.range },
    { key: "target", label: "Alvo / Área", value: active.target },
    { key: "duration", label: "Duração", value: active.duration },
    { key: "resistance", label: "Resistência", value: active.resistance },
    { key: "dt", label: "DT do Ritual", value: String(dtRitual) },
  ];

  return (
    <div
      className="ordem-ritual-card rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/60 p-2"
      data-element={ritual.element.toLowerCase()}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          className="flex min-h-11 min-w-0 flex-1 items-center gap-2 text-left"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <OrdemElementSymbol element={ritual.element} size="sm" />
          <span className="min-w-0 flex-1 wrap-anywhere">
            <strong className="block text-sm">{ritual.name || "Ritual sem nome"}</strong>
            <span className="text-xs">
              {ritual.circle}º · {ritual.element} · {active.key}
            </span>
          </span>
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {!expanded && (
          <button
            type="button"
            disabled={!canEdit}
            className="ordem-tactical-btn min-h-11 border border-[var(--accent)] px-2 text-xs font-semibold"
            onClick={() => onCast(ritual, active)}
          >
            Conjurar · {active.costPe} {unit}
          </button>
        )}
      </div>
      <div className={expanded ? "mt-2" : "hidden"}>
        <CollectibleArcanaCard
          theme={{ system: "ordem", element: ritual.element }}
          title={ritual.name || "Ritual sem nome"}
          inscription={[
            `${ritual.circle}º círculo · ${ritual.element}`,
            "◆".repeat(Math.min(4, Math.max(1, ritual.circle))),
          ].join(" · ")}
          art={
            ritualSymbolSrc ? (
              <img
                src={ritualSymbolSrc}
                alt=""
                data-element={ritual.element.toLowerCase()}
                className={cn("object-contain", isFlashing && "ordem-cast-flash")}
              />
            ) : (
              <OrdemElementSymbol element={ritual.element} size="sm" />
            )
          }
          meta={
            <>
              <span>
                {active.execution} · {active.range}
              </span>
              {active.damage ? (
                <span className="font-mono-num rounded border border-[var(--ink)]/35 bg-black/35 px-1.5 py-0.5 text-[10px] font-semibold text-[#f3d478]">
                  {active.damage.kind === "cura" ? "+" : ""}
                  {active.damage.formula}
                </span>
              ) : null}
            </>
          }
          cost={`${active.costPe} ${unit}`}
          actions={
            <div className="flex w-full flex-col gap-1.5">
              {parsed.versions.length > 1 ? (
                <div
                  className={cn("grid gap-1", parsed.versions.length === 2 ? "grid-cols-2" : "grid-cols-3")}
                >
                  {parsed.versions.map((option) => (
                    <button
                      type="button"
                      key={option.key}
                      data-active={active.key === option.key}
                      onClick={() => {
                        setSelectedKey(option.key);
                        setShowFullBase(false);
                      }}
                      className={cn(
                        "ordem-tactical-btn font-mono-num min-w-0 whitespace-nowrap border px-1.5 py-1 text-[10px] font-semibold",
                        active.key === option.key
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                          : "border-[var(--border)] bg-black/30 text-[var(--text-muted)] hover:text-[var(--text-primary)]",
                      )}
                    >
                      {option.key === "Normal" ? "Base" : option.shortLabel} {option.costPe}
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => onCast(ritual, active)}
                  className="ordem-tactical-btn inline-flex min-w-[7rem] flex-1 items-center justify-center gap-1 whitespace-nowrap border border-[var(--accent)]/60 bg-[var(--accent)]/20 px-2 py-1.5 text-[10.5px] font-bold text-[#e6dfd3] hover:bg-[var(--accent)]/35"
                >
                  <Sparkles className="h-3 w-3 shrink-0 text-[var(--accent)]" />
                  {canEdit ? `Conjurar (${active.costPe} ${unit})` : "Rolar Ritual"}
                </button>
                {active.damage ? (
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() => onRollDamageOnly(ritual, active)}
                    title={`Rolar só ${active.damage.kind} (${active.damage.formula}) sem gastar ${unit}`}
                    className="font-mono-num inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded border border-[var(--border)] bg-black/35 px-2 py-1.5 text-[10.5px] font-semibold text-[#ece7de] hover:border-[var(--accent)]"
                  >
                    <Dices className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                    {active.damage.formula}
                  </button>
                ) : null}
                {canEdit && isEditMode ? (
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    aria-label={`Editar ${ritual.name}`}
                    title="Editar ritual"
                    className="inline-flex shrink-0 items-center justify-center rounded border border-[var(--border)] bg-black/35 p-1.5 text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[#ece7de]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            </div>
          }
        >
          <div className="space-y-1.5 text-left">
            <dl className="grid grid-cols-2 gap-1">
              {metaItems.map((item) => {
                const isChanged = item.key !== "dt" && active.changedFields.includes(item.key);
                return (
                  <div
                    key={item.key}
                    className={cn(
                      "rounded-md border px-1.5 py-0.5",
                      isChanged
                        ? "border-[var(--accent)]/55 bg-[var(--accent)]/12"
                        : "border-white/10 bg-black/25",
                    )}
                  >
                    <dt className="text-[9px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                      {item.label}
                    </dt>
                    <dd
                      className={cn(
                        "mt-0.5 text-[11px] leading-snug font-semibold",
                        item.key === "dt" || isChanged ? "font-mono-num text-[#f3d478]" : "text-[#ece7de]",
                      )}
                    >
                      {item.value}
                    </dd>
                  </div>
                );
              })}
            </dl>

            {active.key === "Normal" ? (
              <MarkdownContent content={parsed.cleanBase || "Sem descrição cadastrada."} />
            ) : (
              <div className="space-y-1.5">
                {parsed.baseSummary ? (
                  <div className="rounded-md border border-white/10 bg-black/20 px-2.5 py-1.5 text-[11px] text-[var(--text-secondary)]">
                    <div className="mb-0.5 flex items-center justify-between gap-2">
                      <span className="text-[9.5px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
                        Base (resumo)
                      </span>
                      {parsed.hasMoreBase ? (
                        <button
                          type="button"
                          onClick={() => setShowFullBase((v) => !v)}
                          className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[var(--accent)] hover:underline"
                        >
                          {showFullBase ? (
                            <>
                              Resumir <ChevronUp className="h-3 w-3" />
                            </>
                          ) : (
                            <>
                              Ver base completa <ChevronDown className="h-3 w-3" />
                            </>
                          )}
                        </button>
                      ) : null}
                    </div>
                    {showFullBase ? (
                      <MarkdownContent content={parsed.cleanBase} />
                    ) : (
                      <p className="leading-relaxed">{parsed.baseSummary}</p>
                    )}
                  </div>
                ) : null}

                <div className="rounded-md border border-[var(--accent)]/50 bg-[var(--accent)]/10 px-2.5 py-2">
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-mono-num text-[10.5px] font-bold tracking-wide text-[#f3d478] uppercase">
                      {active.label} · {active.costPe} {unit}
                    </span>
                    {active.requirement ? (
                      <span className="rounded border border-amber-500/40 bg-amber-950/50 px-1.5 py-0.5 text-[9.5px] font-semibold text-amber-200">
                        {active.requirement}
                      </span>
                    ) : null}
                  </div>
                  <MarkdownContent content={active.changeText || "Sem alterações registradas."} />
                </div>
              </div>
            )}
          </div>
        </CollectibleArcanaCard>
      </div>
    </div>
  );
});
