"use client";
import { cn } from "@/lib/utils";
import { ASSIMILACAO_HEALTH_LEVELS } from "@/lib/systems/assimilacao";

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
    <div className="assim-health mt-3">
      {ASSIMILACAO_HEALTH_LEVELS.map((lvl, lvlIdx) => {
        const lvlStart = lvlIdx * healthPerLevel;
        const isCurrent =
          lvlIdx === currentHealthLevelIndex && healthDamage > 0;
        return (
          <div
            key={lvl.level}
            data-band={
              lvl.level >= 5 ? "moss" : lvl.level >= 3 ? "rust" : "blood"
            }
            className={cn(
              "flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5",
              isCurrent
                ? "border-rose-500/50 bg-rose-950/25"
                : "border-[var(--border)] bg-[var(--bg-base)]/60",
            )}
          >
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">
              {lvl.label}
              <small className="block text-[var(--text-muted)]">
                {lvl.penalty}
              </small>
            </span>
            <div className="flex flex-wrap gap-1">
              {Array.from({ length: healthPerLevel }, (_, boxIdx) => {
                const globalIndex = lvlStart + boxIdx;
                const damaged = globalIndex < healthDamage;
                return (
                  <button
                    key={boxIdx}
                    aria-label={`${lvl.label}, ponto ${boxIdx + 1}`}
                    aria-pressed={damaged}
                    type="button"
                    disabled={!canEdit}
                    onClick={() =>
                      onDamage(damaged ? globalIndex : globalIndex + 1)
                    }
                    className={cn(
                      "assim-drop",
                      damaged
                        ? "border-rose-500 bg-rose-500/80"
                        : "border-[var(--border)] bg-[var(--bg-surface)] hover:border-rose-400",
                    )}
                  />
                );
              })}
            </div>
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
