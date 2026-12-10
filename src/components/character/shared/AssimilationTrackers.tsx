"use client";
import { cn } from "@/lib/utils";
import { ASSIMILACAO_HEALTH_LEVELS } from "@/lib/systems/assimilacao";

/**
 * Barra Biológica Escalonada Compacta de 6 níveis (N6 Saudável -> N1 Incapacitado)
 * em uma única faixa horizontal para preservar espaço na coluna central.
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
        const isCurrent = lvlIdx === currentHealthLevelIndex && healthDamage > 0;
        const isCleared = healthDamage >= (lvlIdx + 1) * healthPerLevel;
        const band = lvl.level >= 5 ? "moss" : lvl.level >= 3 ? "rust" : "blood";

        return (
          <div
            key={lvl.level}
            data-band={band}
            title={`${lvl.label} — ${lvl.penalty}`}
            className={cn(
              "flex flex-col justify-between gap-1.5 rounded-lg border px-2 py-1.5 transition",
              isCurrent
                ? "border-[var(--assim-rust)]/70 bg-[var(--assim-rust)]/15 ring-1 ring-[var(--assim-rust)]/35"
                : isCleared
                  ? "border-[var(--border)] opacity-70"
                  : "border-[var(--border)]"
            )}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="font-mono-num text-[10px] font-bold text-[var(--text-primary)]">
                N{lvl.level}
              </span>
              <span className="truncate text-[9px] font-medium text-[var(--text-muted)]">
                {lvl.label}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-0.5">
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
                    className="assim-drop"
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
