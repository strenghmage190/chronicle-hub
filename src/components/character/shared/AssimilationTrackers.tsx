"use client";
import "../assim-sheet.css";
import { cn } from "@/lib/utils";
import { ASSIMILACAO_HEALTH_LEVELS } from "@/lib/systems/assimilacao";

const HEALTH_EFFECT_SUMMARY: Record<number, string> = {
  6: "Sem penalidade · Repouso 8 h",
  5: "Sem penalidade · Repouso 8 h",
  4: "−1 Sucesso · 1 semana",
  3: "−1 Sucesso · 1 semana",
  2: "−2 Sucessos · 1 Determinação para agir",
  1: "Inconsciente · 2 Adaptações",
};

/**
 * Grid compacto 3×2 dos 6 níveis completos de Saúde (Nível 6 — Saudável -> Nível 1 — Incapacitação).
 * Gotas cheias = saúde restante; gotas vazias/escuras = dano sofrido.
 */
export function HealthBands({
  healthDamage,
  healthPerLevel,
  currentHealthLevelIndex,
  canEdit,
  onDamage,
}: {
  healthDamage: number;
  healthPerLevel: number;
  currentHealthLevelIndex: number;
  canEdit: boolean;
  onDamage: (next: number) => void;
}) {
  return (
    <div className="assim-health mt-2.5">
      {ASSIMILACAO_HEALTH_LEVELS.map((lvl, lvlIdx) => {
        const lvlStart = lvlIdx * healthPerLevel;
        const isCurrent = lvlIdx === currentHealthLevelIndex;
        const isCleared = healthDamage >= (lvlIdx + 1) * healthPerLevel;
        const band = lvl.level >= 5 ? "moss" : lvl.level >= 3 ? "rust" : "blood";
        const effectSummary = HEALTH_EFFECT_SUMMARY[lvl.level] ?? lvl.penalty;

        return (
          <div
            key={lvl.level}
            data-band={band}
            data-current={isCurrent ? "true" : undefined}
            title={`${lvl.label} — ${lvl.penalty}`}
            className={cn(
              "flex min-w-0 flex-col justify-between gap-1 rounded-xl border px-2.5 py-2 transition",
              isCurrent
                ? band === "moss"
                  ? "border-[var(--assim-moss)] bg-[var(--assim-moss)]/16 ring-1 ring-[var(--assim-moss)]/45 shadow-[0_0_12px_rgba(82,183,136,0.18)]"
                  : band === "rust"
                    ? "border-[var(--assim-amber)] bg-[var(--assim-amber)]/16 ring-1 ring-[var(--assim-amber)]/45 shadow-[0_0_12px_rgba(217,155,38,0.18)]"
                    : "border-rose-500/80 bg-rose-950/35 ring-1 ring-rose-500/45 shadow-[0_0_12px_rgba(244,63,94,0.2)]"
                : isCleared
                  ? "border-[var(--border)] opacity-55"
                  : "border-[var(--border)]"
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1 min-w-0">
              <span className="text-[11px] font-bold leading-tight text-[var(--text-primary)]">
                {lvl.label}
              </span>
              <div className="flex min-w-0 flex-wrap items-center gap-0.5">
                {Array.from({ length: healthPerLevel }, (_, boxIdx) => {
                  const globalIndex = lvlStart + boxIdx;
                  const damaged = globalIndex < healthDamage;
                  const healthy = !damaged;
                  return (
                    <button
                      key={boxIdx}
                      aria-label={`${lvl.label}, ponto ${boxIdx + 1} (${healthy ? "saudável" : "ferido"})`}
                      aria-pressed={healthy}
                      data-healthy={healthy}
                      type="button"
                      disabled={!canEdit}
                      onClick={() =>
                        onDamage(damaged ? globalIndex : globalIndex + 1)
                      }
                      className="assim-drop"
                    />
                  );
                })}
              </div>
            </div>
            <p className="text-[10px] leading-tight text-[var(--text-muted)]">
              {effectSummary}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export function TugOfWar({
  determinationLevel,
  canEdit,
  changeDeterminationLevel,
}: {
  determinationLevel: number;
  canEdit: boolean;
  changeDeterminationLevel: (level: number) => void;
}) {
  return (
    <div className="assim-track" role="group" aria-label="Cabo de Guerra">
      {Array.from({ length: 10 }, (_, index) => (
        <button
          key={index}
          type="button"
          disabled={!canEdit}
          aria-label={`Determinação ${index + 1}, Assimilação ${9 - index}`}
          aria-pressed={determinationLevel === index + 1}
          data-human={index < determinationLevel}
          onClick={() => changeDeterminationLevel(index + 1)}
        />
      ))}
    </div>
  );
}
