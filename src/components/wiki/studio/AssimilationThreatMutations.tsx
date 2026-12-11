import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import { mutationByCode } from "@/lib/compendium/assimilacao";
import type { AssimilacaoMutationItem } from "@/lib/systems/assimilacao";

export function AssimilationThreatMutations({ mutations }: { mutations: AssimilacaoMutationItem[] }) {
  if (mutations.length === 0) return null;

  return (
    <section aria-label="Mutações adquiridas" className="space-y-2">
      {mutations.map((mutation) => {
        const card = mutationByCode.get(mutation.cardCode);
        const levels = mutation.acquiredLevels ?? Array.from({ length: mutation.rank }, (_, i) => i + 1);
        return (
          <details key={mutation.id} className="rounded-[var(--radius-control)] border border-[var(--border)] px-2.5">
            <summary className="min-h-11 cursor-pointer content-center break-words text-sm font-medium">
              {mutation.cardCode ? `${mutation.cardCode} · ` : ""}{mutation.name}
            </summary>
            <div className="space-y-2 pb-2 text-sm text-[var(--text-secondary)]">
              <p className="font-mono-num text-xs">
                {levels.length > 0 && `Níveis ${levels.join(", ")} · `}Pressão {mutation.pressures}
              </p>
              {mutation.description && <p><AssimilationRuleText text={mutation.description} /></p>}
              {card?.name === mutation.name && levels.map((level) => {
                const stage = card.levels[level - 1];
                return stage && (
                  <p key={level}>
                    <strong>Nível {level} · {stage.name}</strong>{" "}
                    <AssimilationRuleText text={stage.effect} />
                  </p>
                );
              })}
            </div>
          </details>
        );
      })}
    </section>
  );
}
