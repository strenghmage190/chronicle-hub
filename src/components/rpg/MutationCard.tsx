import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Lock, Sprout } from "lucide-react";
import {
  mutationByCode,
  type AssimilacaoMutationCatalogEntry,
} from "@/lib/compendium/assimilacao";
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

const ROMAN_STAGES = ["I", "II", "III", "IV", "V", "VI"];
const HOLD_DURATION_MS = 800;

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
  progressiveReveal?: boolean;
}

export function MutationCard({
  mutation,
  actions,
  levelAction,
  homebrew,
  progressiveReveal = false,
}: MutationCardProps) {
  const specimen = specimens[mutation.category];
  const official = mutationByCode.get(mutation.cardCode);
  const card =
    !homebrew && official?.name === mutation.name ? official : undefined;
  const levels = card?.levels ?? mutation.levels;
  const owned =
    mutation.acquiredLevels ?? (mutation.rank ? [mutation.rank] : []);
  return (
    <CollectibleArcanaCard
      title={mutation.name}
      theme={{ system: "assimilacao", suit: specimen.suit }}
      inscription={mutation.cardCode}
      subtitle={specimen.label}
      cost={
        levels
          ? levels.map((_, i) => (
              <span
                className="assim-level"
                key={i}
                data-owned={owned.includes(i + 1)}
              >
                {owned.includes(i + 1) && "✓ "}Nv. {i + 1}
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
        <AssimilationRuleText
          text={card?.description ?? mutation.description}
        />
      </p>
      {levels ? (
        <MutationAbilities
          levels={levels}
          ownedLevels={owned}
          progressiveReveal={progressiveReveal}
          action={levelAction}
        />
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

function HoldToRevealStage({
  stageNumber,
  onRevealed,
}: {
  stageNumber: number;
  onRevealed: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const stopHold = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHolding(false);
    setProgress(0);
  }, []);

  const startHold = useCallback(() => {
    if (rafRef.current !== null) return;
    setHolding(true);
    startRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const pct = Math.min(100, (elapsed / HOLD_DURATION_MS) * 100);
      setProgress(pct);
      if (pct >= 100) {
        rafRef.current = null;
        setHolding(false);
        onRevealed();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [onRevealed]);

  useEffect(() => stopHold, [stopHold]);

  const roman = ROMAN_STAGES[stageNumber - 1] ?? String(stageNumber);

  return (
    <div className="assim-ability assim-ability-sealed">
      <div className="flex items-center justify-between gap-2">
        <strong className="flex items-center gap-1.5">
          <Sprout className="h-3.5 w-3.5 shrink-0" aria-hidden />
          Estágio {roman} · Adormecido
        </strong>
        <span className="font-mono-num text-[10px] opacity-75">Nv. {stageNumber}</span>
      </div>
      <p className="assim-sealed-blur select-none" aria-hidden="true">
        Tecido micelial latente aguardando estímulo biológico para manifestar novas sinapses e custos de adaptação.
      </p>
      <div className="mt-2 space-y-1.5">
        <button
          type="button"
          className="assim-hold-btn"
          data-holding={holding}
          onPointerDown={startHold}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          onKeyDown={(e) => {
            if ((e.key === " " || e.key === "Enter") && !e.repeat) {
              e.preventDefault();
              startHold();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              stopHold();
            }
          }}
        >
          {holding
            ? `Sondando estágio ${roman}... ${Math.round(progress)}%`
            : `Segurar para sondar estágio ${roman}`}
        </button>
        <div
          className="chronicle-progress h-1.5 w-full overflow-hidden rounded-full bg-black/25"
          role="progressbar"
          aria-label={`Progresso de sondagem do estágio ${roman}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
        >
          <div
            className="h-full bg-[var(--assim-moss,#52b788)] transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export function MutationAbilities({
  levels,
  ownedLevels = [],
  progressiveReveal = false,
  visibleLevels,
  action,
}: {
  levels: NonNullable<AssimilacaoMutationCatalogEntry["levels"]>;
  ownedLevels?: number[];
  progressiveReveal?: boolean;
  visibleLevels?: readonly number[];
  action?: (level: number) => ReactNode;
}) {
  const [probedLevels, setProbedLevels] = useState<number[]>([]);

  const nextImmediateLevel = progressiveReveal
    ? levels.findIndex((_, idx) => !ownedLevels.includes(idx + 1)) + 1
    : 0;

  return levels.map((ability, i) => {
    const levelNumber = i + 1;
    if (visibleLevels && !visibleLevels.includes(levelNumber)) return null;
    const isOwned = ownedLevels.includes(levelNumber);

    if (progressiveReveal && !isOwned) {
      const isProbed = probedLevels.includes(levelNumber);
      if (levelNumber === nextImmediateLevel && !isProbed) {
        return (
          <HoldToRevealStage
            key={i}
            stageNumber={levelNumber}
            onRevealed={() =>
              setProbedLevels((prev) =>
                prev.includes(levelNumber) ? prev : [...prev, levelNumber],
              )
            }
          />
        );
      }
      if (levelNumber > nextImmediateLevel) {
        const roman = ROMAN_STAGES[levelNumber - 1] ?? String(levelNumber);
        return (
          <div key={i} className="assim-ability assim-ability-sealed">
            <strong className="flex items-center gap-1.5 opacity-75">
              <Lock className="h-3 w-3 shrink-0" aria-hidden />
              Estágio {roman} · Selado
            </strong>
            <small className="opacity-70">
              Assimile o estágio anterior para liberar a sondagem.
            </small>
          </div>
        );
      }
    }

    const actionNode = action?.(levelNumber);
    const requiresOwl = ability.cost.includes("C");
    return (
      <div key={i} className="assim-ability">
        <strong>
          Nv. {levelNumber} · {ability.name}
          {progressiveReveal && isOwned ? " · Ativo" : ""}
        </strong>
        <small>
          {ability.minimum ? `Assimilação ${ability.minimum}+ · ` : ""}Custo{" "}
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
        {actionNode ?? (requiresOwl ? (
          <span className="mt-1 inline-block text-[10px] font-semibold text-rose-300/90">
            Requer 🦉 do Teste
          </span>
        ) : null)}
      </div>
    );
  });
}
