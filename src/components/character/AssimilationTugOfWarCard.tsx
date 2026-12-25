"use client";

import { TensionScale } from "./wizard/AssimilacaoScenes";
import {
  AlertTriangle,
  ChevronDown,
  RotateCcw,
  Sprout,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { AssimilacaoSheetData } from "@/lib/systems/assimilacao";
import { cn } from "@/lib/utils";

interface AssimilationTugOfWarCardProps {
  data: AssimilacaoSheetData;
  canEdit: boolean;
  wild: boolean;
  onEffort: () => void;
  onInstinct: () => void;
  onClarity: () => void;
  isStoryteller: boolean;
  accumulatedPressures: number;
  isLostToAssimilation: boolean;
  onChangeDeterminationLevel: (level: number) => void;
  onSetDeterminationPoints: (points: number) => void;
  onSetAssimilationPoints: (points: number) => void;
  onRollAssimilationTest: () => void;
  onAssimilate: () => void;
  onRevertLost: () => void;
}

function getBiologicalStage(assimilationLevel: number) {
  if (assimilationLevel <= 2) {
    return {
      badge: "Estágio I · Humano",
      symptom: "Pulso firme. A consciência humana ainda conduz o corpo.",
      tone: "border-rose-400/60 bg-rose-950/50 text-rose-100",
    };
  }
  if (assimilationLevel <= 5) {
    return {
      badge: "Estágio II · Infectado",
      symptom: "Raízes despertam sob a pele; reflexos divididos.",
      tone: "border-[var(--assim-moss)]/50 bg-[#122117] text-[#c8e6c9]",
    };
  }
  if (assimilationLevel <= 8) {
    return {
      badge: "Estágio III · Simbiose",
      symptom: "Micélio ativo. O parasita negocia cada decisão.",
      tone: "border-[var(--assim-moss,#77b279)]/55 bg-[#152612] text-[#d9f99d]",
    };
  }
  if (assimilationLevel === 9) {
    return {
      badge: "Estágio IV · Limiar",
      symptom: "Quase tomado. Um passo em falso sela a metamorfose.",
      tone: "border-rose-500/60 bg-rose-950/45 text-rose-200",
    };
  }
  return {
    badge: "Colapso Total",
    symptom: "Núcleo orgânico completo. A forma original cedeu.",
    tone: "border-rose-500 bg-rose-950/70 text-rose-100",
  };
}

export function AssimilationTugOfWarCard({
  data,
  canEdit,
  wild,
  onEffort,
  onInstinct,
  onClarity,
  isStoryteller,
  accumulatedPressures,
  isLostToAssimilation,
  onChangeDeterminationLevel,
  onSetDeterminationPoints,
  onSetAssimilationPoints,
  onRollAssimilationTest,
  onAssimilate,
  onRevertLost,
}: AssimilationTugOfWarCardProps) {
  const [pulseBurst, setPulseBurst] = useState(false);

  useEffect(() => {
    if (!pulseBurst) return;
    const t = setTimeout(() => setPulseBurst(false), 750);
    return () => clearTimeout(t);
  }, [pulseBurst]);

  const [open, setOpen] = useState<string | null>(null);
  const {
    determinationLevel: det,
    assimilationLevel: assim,
    determinationPoints: dp,
    assimilationPoints: ap,
  } = data;
  function run(action: () => void) {
    setOpen(null);
    action();
  }
  const stage = getBiologicalStage(data.assimilationLevel);
  const detLow = data.determinationPoints > 0 && data.determinationPoints <= 2;
  const detZero = data.determinationPoints === 0;

  const handleAssimilateClick = () => {
    setPulseBurst(true);
    onAssimilate();
  };

  return (
    <section
      data-det-low={detLow ? "true" : undefined}
      data-det-zero={detZero ? "true" : undefined}
      className={cn(
        "assim-paper-surface rounded-[var(--radius-card)] border border-[var(--border)] p-3 transition-shadow duration-500",
        detLow && "assim-det-low-card",
        detZero && "border-[var(--assim-moss)]/55",
        pulseBurst && "assim-pulse-burst",
      )}
    >
      <div className="af-scale">
        <TensionScale determination={det} enabled={canEdit} change={onChangeDeterminationLevel} />
        <span title={stage.symptom} className={cn("af-stage", stage.tone)}>
          {stage.badge}
        </span>
      </div>
      {[
        { label: "Determinação", max: det, value: dp, set: onSetDeterminationPoints },
        { label: "Assimilação", max: assim, value: ap, set: onSetAssimilationPoints },
      ].map(({ label, max, value, set }) => {
        const human = label === "Determinação";
        const expanded = open === label;
        return (
          <div key={label} className="af-reserve" data-resource={human ? "determination" : "assimilation"}>
            <div className="af-points" role="group" aria-label={"Pontos de " + label}>
              {Array.from({ length: max }, (_, index) => (
                <button
                  key={index}
                  type="button"
                  disabled={!canEdit}
                  aria-label={label + " ponto " + (index + 1)}
                  aria-pressed={index < value}
                  onClick={() => set(value === index + 1 ? index : index + 1)}
                />
              ))}
            </div>
            <div className="af-line">
              <strong>
                {label} ({value}/{max})
              </strong>
              {human ? (
                <span className="af-stability" data-zero={detZero}>
                  {detZero ? "Suscetível" : "Estável"}
                </span>
              ) : (
                <>
                  <button
                    className="af-refill"
                    type="button"
                    disabled={!canEdit || ap >= assim}
                    onClick={() => set(assim)}
                    title="Recuperar pontos ao fim da cena"
                  >
                    <RotateCcw size={13} />
                    Cena
                  </button>
                  <b>{assim}d12</b>
                </>
              )}
              {canEdit && (
                <button
                  className="af-toggle no-print"
                  type="button"
                  aria-label={"Ações de " + label}
                  aria-expanded={expanded}
                  onClick={() => setOpen(expanded ? null : label)}
                >
                  <ChevronDown size={18} />
                </button>
              )}
            </div>
            {canEdit && expanded && (
              <div className="af-options af-row no-print">
                {human ? (
                  <>
                      <button
                        type="button"
                        className="btn-ghost-glass"
                        disabled={!dp}
                        onClick={() => run(() => set(dp - 1))}
                        title="Ignorar uma penalidade nesta ação"
                      >
                        Perseverança −1
                      </button>
                      <button type="button" className="btn-ghost-glass" disabled={!dp} onClick={() => run(onEffort)}>
                        Empenho −1
                      </button>
                      <button
                        type="button"
                        className="btn-ghost-glass"
                        disabled={dp >= det}
                        onClick={() => run(() => set(dp + 1))}
                        title="Recuperar um ponto ao agir pelo Propósito"
                      >
                        Propósito +1
                      </button>
                      <button type="button" className="btn-ghost-glass" onClick={() => run(onClarity)}>Clareza de Propósito</button>
                    </>
                  ) : (
                    <>
                      <button type="button" className="btn-ghost-glass" aria-pressed={wild} disabled={!wild && !ap && dp < 2} onClick={() => run(onInstinct)}>
                        {wild ? "Sair do Instinto" : "Agir por Instinto"}
                      </button>
                      <button type="button" className="btn-accent" disabled={!assim} onClick={() => run(onRollAssimilationTest)}>
                        Teste de Assimilação
                      </button>
                    </>
                  )}
              </div>
            )}
          </div>
        );
      })}
      {/* Gatilho Cinematográfico quando Determinação Atual zera */}
      {detZero && data.determinationLevel > 0 ? (
        <div className="mt-2.5 rounded-xl border border-[var(--accent)]/60 bg-[var(--bg-surface-elevated)] p-2.5 text-[11px] text-[var(--text-primary)] space-y-2">
          <div className="flex items-start gap-1.5">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            <span>
              <strong>Estado suscetível.</strong> Sem pontos de Determinação. A próxima perda reduz o nível e
              inicia um Teste de Assimilação.
            </span>
          </div>
          {canEdit ? (
            <button
              type="button"
              onClick={handleAssimilateClick}
              className="btn-accent flex min-h-10 max-sm:min-h-11 w-full items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold"
            >
              <Sprout className="h-4 w-4" />
              ASSIMILAR (-1 Teto Det. · +1 Assimilação)
            </button>
          ) : null}
        </div>
      ) : null}

      {isLostToAssimilation ? (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500 bg-rose-950/70 px-3 py-2 text-[11px] text-rose-100">
          <span className="font-bold">
            ⚠ Perda Definitiva: Pressões em Assimilações Inoportunas atingiram {accumulatedPressures}/10. O
            personagem foi consumido pela Assimilação (NPC).
          </span>
          {isStoryteller && data.lostToAssimilation && accumulatedPressures < 10 ? (
            <button
              type="button"
              onClick={onRevertLost}
              className="min-h-8 max-sm:min-h-11 rounded border border-rose-300/40 px-2 py-0.5 text-[10px] hover:bg-rose-900/60"
            >
              Reverter (Mestre)
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
