import type { ReactNode } from "react";
import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import type { AssimilacaoMutationCategory } from "@/lib/systems/assimilacao";
import { CollectibleArcanaCard } from "./CollectibleArcanaCard";

const specimens = {
  evolutiva: { suit: "hearts", art: "04", label: "Evolutiva" },
  inoportuna: { suit: "spades", art: "09", label: "Inoportuna" },
  adaptativa: { suit: "diamonds", art: "12", label: "Adaptativa" },
  singular: { suit: "clubs", art: "18", label: "Singular" },
} as const;

interface MutationCardProps {
  mutation: {
    name: string;
    cardCode: string;
    category: AssimilacaoMutationCategory;
    description: string;
    levelOne?: string;
    rank?: number;
  };
  actions?: ReactNode;
  homebrew?: boolean;
}

export function MutationCard({
  mutation,
  actions,
  homebrew,
}: MutationCardProps) {
  const specimen = specimens[mutation.category];
  return (
    <CollectibleArcanaCard
      title={mutation.name}
      theme={{ system: "assimilacao", suit: specimen.suit }}
      inscription={mutation.cardCode}
      subtitle={specimen.label}
      cost={[mutation.rank && `Nível ${mutation.rank}`, homebrew && "Homebrew"]
        .filter(Boolean)
        .join(" · ")}
      art={
        <img
          loading="lazy"
          src={`/images/assimilacao/infectados/infectado-${specimen.art}.webp`}
          alt=""
        />
      }
      actions={actions}
    >
      <AssimilationRuleText text={mutation.description} />
      {mutation.levelOne && (
        <p>
          <b>✦ Nível 1</b> · <AssimilationRuleText text={mutation.levelOne} />
        </p>
      )}
    </CollectibleArcanaCard>
  );
}
