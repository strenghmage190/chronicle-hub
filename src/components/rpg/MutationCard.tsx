import type { ReactNode } from "react";
import { mutationByCode, type AssimilacaoMutationCatalogEntry } from "@/lib/compendium/assimilacao";
import { Specimen } from "./MutationSpecimen";
import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import type { AssimilacaoMutationCategory } from "@/lib/systems/assimilacao";
import { CollectibleArcanaCard } from "./CollectibleArcanaCard";

const specimens = {
  evolutiva: { suit: "hearts", label: "Evolutiva" },
  inoportuna: { suit: "spades", label: "Inoportuna" },
  adaptativa: { suit: "diamonds", label: "Adaptativa" },
  singular: { suit: "clubs", label: "Singular" },
} as const;

interface MutationCardProps {
  mutation: {
    name: string;
    cardCode: string;
    category: AssimilacaoMutationCategory;
    description: string;
    levels?: AssimilacaoMutationCatalogEntry["levels"];
    levelOne?: string;
    rank?: number;
    acquiredLevels?: number[];
  };
  levelAction?: (level: number) => ReactNode;
  actions?: ReactNode;
  homebrew?: boolean;
}

export function MutationCard({ mutation, actions, levelAction, homebrew }: MutationCardProps) {
  const specimen = specimens[mutation.category];
  const official = mutationByCode.get(mutation.cardCode);
  const card = !homebrew && official?.name === mutation.name ? official : undefined;
  const levels = card?.levels ?? mutation.levels;
  const owned = mutation.acquiredLevels ?? (mutation.rank ? [mutation.rank] : []);
  return (
    <CollectibleArcanaCard
      title={mutation.name}
      theme={{ system: "assimilacao", suit: specimen.suit }}
      inscription={mutation.cardCode}
      subtitle={specimen.label}
      cost={
        levels
          ? levels.map((ability, i) => (
              <span className="assim-level" key={i} data-owned={owned.includes(i + 1)}>
                {owned.includes(i + 1) && "✓ "}
                {ability.name}
              </span>
            ))
          : homebrew && "Homebrew"
      }
      art={
        <>
          <Specimen code={mutation.cardCode} />
          <span className="assim-card-corner">{mutation.cardCode}</span>
        </>
      }
      actions={actions}
    >
      <p>
        <AssimilationRuleText text={card?.description ?? mutation.description} />
      </p>
      {levels ? (
        <MutationAbilities levels={levels} ownedLevels={owned} action={levelAction} />
      ) : (
        mutation.levelOne && (
          <p>
            <AssimilationRuleText text={mutation.levelOne} />
          </p>
        )
      )}
    </CollectibleArcanaCard>
  );
}

export function MutationAbilities({
  levels,
  ownedLevels = [],
  visibleLevels,
  action,
}: {
  levels: NonNullable<AssimilacaoMutationCatalogEntry["levels"]>;
  ownedLevels?: number[];
  visibleLevels?: readonly number[];
  action?: (level: number) => ReactNode;
}) {
  return levels.map((ability, i) => {
    const levelNumber = i + 1;
    if (visibleLevels && !visibleLevels.includes(levelNumber)) return null;
    const isOwned = ownedLevels.includes(levelNumber);

    const actionNode = action?.(levelNumber);
    const requiresOwl = ability.cost.includes("C");
    return (
      <div key={i} className="assim-ability" data-owned={isOwned}>
        <strong>
          {ability.name}
          {isOwned ? " · Ativo" : ""}
        </strong>
        <small>
          {ability.minimum ? `A ${ability.minimum}+ · ` : ""}Custo{" "}
          <AssimilationRuleText
            text={Array.from(
              ability.cost,
              (s) => ({ A: "[Sucesso]", B: "[Adaptação]", C: "[Pressão]" })[s],
            ).join(" ")}
          />
        </small>
        <p>
          <AssimilationRuleText text={ability.effect} />
        </p>
        {actionNode ??
          (requiresOwl ? (
            <span className="mt-1 inline-block text-[10px] font-semibold text-rose-300/90">
              Requer 🦉 do Teste
            </span>
          ) : null)}
      </div>
    );
  });
}
