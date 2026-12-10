"use client";
import { cn } from "@/lib/utils";
import { ASSIMILACAO_HEALTH_LEVELS } from "@/lib/systems/assimilacao";

const SHORT_HEALTH_LABELS: Record<number, string> = {
  6: "Saudável",
  5: "Escoriação",
  4: "Laceração",
  3: "Ferimentos",
  2: "Debilit.",
  1: "Incapaz",
};

/**
 * Barra Biológica Escalonada Compacta de 6 níveis (N6 Saudável -> N1 Incapaz).
 * Gotas acesas = saúde restante; gotas vazias = dano sofrido.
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
        const shortName = SHORT_HEALTH_LABELS[lvl.level] ?? lvl.label;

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
                  ? "border-[var(--border)] opacity-55"
                  : "border-[var(--border)]"
            )}
          >
            <div className="flex items-center justify-between gap-1 min-w-0">
              <span className="font-mono-num shrink-0 text-[10px] font-bold text-[var(--text-primary)]">
                N{lvl.level}
              </span>
              <span className="truncate text-[10px] font-medium text-[var(--text-secondary)]">
                {shortName}
              </span>
            </div>
            <div className="flex items-center justify-center gap-0.5">
              {Array.from({ length: healthPerLevel }, (_, boxIdx) => {
                const globalIndex = lvlStart + boxIdx;
                const damaged = globalIndex < healthDamage;
                const healthy = !damaged;
                return (
                  <button
                    key={boxIdx}
                    aria-label={`${shortName}, ponto ${boxIdx + 1} (${healthy ? "saudável" : "ferido"})`}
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
