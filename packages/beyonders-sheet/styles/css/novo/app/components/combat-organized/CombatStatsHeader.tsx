import { getSequenceAbsorptionFactor } from "../../../../../../utils/combatLogic";
import React from "react";
import { Zap, Shield, Dice6, Footprints, Plus, Minus } from "lucide-react";
import { CombatStatsHeaderProps, CINZEL_STYLE, CIN_STYLE_AMBER, CIN_STYLE_BLUE, CIN_STYLE_RED } from "./types";

export function CombatStatsHeader({
  guards, rollGuard,
  initiativePool,
  absorptionPool,
  furyPoints,
  hasTirano,
  rolling,
  rollInitiative,
  rollAbsorption,
  onFuryChange,
  customDeslocamento,
  customInitiative,
  customAbsorption,
  customEsquiva,
  customBloqueio,
  raciocinio,
  prontidao,
  destreza,
  vigor,
  armorBonus,
  sequence = 9,
  onUpdateCharacter,
}: CombatStatsHeaderProps) {
  const getSequenceRankName = (seq: number) => {
    if (seq >= 8) return "Novato";
    if (seq >= 6) return "Adepto";
    if (seq >= 4) return "Semideus";
    return "Anjo/Rei";
  };

  const seqFactor = getSequenceAbsorptionFactor(sequence);
  const seqRankName = getSequenceRankName(sequence);

  const hasInitiativeOverride = typeof customInitiative === 'number';
  const hasAbsorptionOverride = typeof customAbsorption === 'number';
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Card 1: Iniciativa */}
        <div
          role="button"
          tabIndex={0}
          onClick={rollInitiative}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              rollInitiative();
            }
          }}
          className="relative group cursor-pointer overflow-hidden rounded-2xl border border-amber-900/30 bg-zinc-950/40 p-5 shadow-xl transition-all hover:border-amber-500/50 hover:bg-amber-950/10 active:scale-[0.98] flex flex-col justify-between min-h-[145px]"
        >
          <div className="absolute -right-4 -top-4 p-3 opacity-5 text-amber-500 transition-all group-hover:opacity-25 group-hover:scale-110 pointer-events-none">
            <Zap className="w-24 h-24" />
          </div>

          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-950/30 border border-amber-800/40 text-amber-50">
                <Zap className="w-4 h-4 text-amber-500" />
              </div>
              <span className="text-[10px] font-black tracking-[0.18em] uppercase text-amber-500/90" style={CINZEL_STYLE}>
                Iniciativa
              </span>
            </div>

            <div className="flex items-center gap-1.5 z-20">
              {hasInitiativeOverride && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onUpdateCharacter) {
                      onUpdateCharacter({ customInitiative: null });
                    }
                  }}
                  className="flex items-center gap-1.5 text-[8px] bg-amber-950/55 hover:bg-red-950/30 text-amber-400 hover:text-red-400 border border-amber-900/35 hover:border-red-900/40 px-2.5 py-0.5 rounded-full uppercase tracking-wider shrink-0 font-black shadow-sm transition-all group/reset cursor-pointer"
                  title="Resetar para a iniciativa padrão"
                >
                  <span>Modificado</span>
                  <span className="text-[10px] leading-none font-bold text-amber-500/70 group-hover/reset:text-red-400">×</span>
                </button>
              )}

              <div className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${
                rolling === "initiative"
                  ? "bg-amber-600 border-amber-400 rotate-180"
                  : "bg-zinc-900 border-amber-900/50 group-hover:border-amber-500/50"
              }`}>
                <Dice6 className={`w-4 h-4 text-amber-200 ${rolling === "initiative" ? "animate-spin" : ""}`} />
              </div>
            </div>
          </div>

          <div className="flex items-end justify-between gap-4 mt-2">
            <div className="flex flex-col min-w-0">
              <div className="flex items-baseline gap-2.5">
                <span className="text-4.5xl font-black leading-none text-amber-400 drop-shadow-[0_0_15px_rgba(251,191,36,0.3)]" style={CIN_STYLE_AMBER}>
                  {initiativePool}
                </span>
                <span className="text-[9px] text-zinc-500 font-black tracking-widest uppercase">Dados da Alma</span>
              </div>
              <span className="text-[9.5px] mt-2 text-zinc-400/90 font-medium tracking-wide">
                Fórmula: Raciocínio ({raciocinio}) + Prontidão ({prontidao})
              </span>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-1 shrink-0 z-20">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onUpdateCharacter) {
                    const nextVal = Math.max(0, initiativePool - 1);
                    onUpdateCharacter({ customInitiative: nextVal });
                  }
                }}
                className="w-7.5 h-7.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center border border-zinc-800/80 text-zinc-400 hover:text-amber-400 active:scale-95 transition-all"
                title="Diminuir Iniciativa (-1 dado)"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onUpdateCharacter) {
                    const nextVal = initiativePool + 1;
                    onUpdateCharacter({ customInitiative: nextVal });
                  }
                }}
                className="w-7.5 h-7.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center border border-zinc-800/80 text-zinc-400 hover:text-amber-400 active:scale-95 transition-all"
                title="Aumentar Iniciativa (+1 dado)"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {guards.map(({ stance, stanceLabel, pool, attributeName, skillName, overrideKey }) => (
          <section key={stance} className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
            <button type="button" onClick={() => rollGuard(stance)} className="flex w-full items-center justify-between gap-2 text-left text-teal-300">
              <strong>{stanceLabel}</strong><span>{pool} {pool === 1 ? "dado" : "dados"}</span><Dice6 size={18} />
            </button>
            <p className="mt-2 text-xs text-zinc-400">{attributeName} + {skillName}</p>
            {overrideKey && onUpdateCharacter && <div className="mt-2 flex flex-wrap gap-2 text-xs [&>button]:min-h-9 [&>button]:min-w-9 [&>button]:rounded-lg [&>button]:bg-zinc-800/60 [&>button]:px-2 [&>button:hover]:bg-zinc-700">
              <button aria-label={`Diminuir ${stanceLabel}`} onClick={() => onUpdateCharacter({ [overrideKey]: Math.max(0, pool - 1) })}>−</button>
              <button aria-label={`Aumentar ${stanceLabel}`} onClick={() => onUpdateCharacter({ [overrideKey]: pool + 1 })}>+</button>
              {(stance === "esquiva" ? customEsquiva : customBloqueio) != null &&
                <button onClick={() => onUpdateCharacter({ [overrideKey]: null })}>Restaurar padrão</button>}
            </div>}
          </section>
        ))}
        {/* Card 4: Absorção */}
        <div
          role="button"
          tabIndex={0}
          onClick={rollAbsorption}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              rollAbsorption();
            }
          }}
          className="relative group cursor-pointer overflow-hidden rounded-2xl border border-blue-900/30 bg-zinc-950/40 p-5 shadow-xl transition-all hover:border-blue-500/50 hover:bg-blue-950/10 active:scale-[0.98] flex flex-col justify-between min-h-[145px]"
        >
          <div className="absolute -right-4 -top-4 p-3 opacity-5 text-blue-500 transition-all group-hover:opacity-25 group-hover:scale-110 pointer-events-none">
            <Shield className="w-24 h-24" />
          </div>

          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-2 rounded-xl bg-blue-950/30 border border-blue-800/40 text-blue-50">
                <Shield className="w-4 h-4 text-blue-500" />
              </div>
              <span className="text-[10px] font-black tracking-[0.18em] uppercase text-blue-500/90 truncate" style={CINZEL_STYLE}>
                Absorção
              </span>
            </div>

            <div className="flex items-center gap-1.5 z-20">
              {hasAbsorptionOverride && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onUpdateCharacter) {
                      onUpdateCharacter({ customAbsorption: null });
                    }
                  }}
                  className="flex items-center gap-1.5 text-[8px] bg-blue-950/55 hover:bg-red-950/30 text-blue-400 hover:text-red-400 border border-blue-900/35 hover:border-red-900/40 px-2.5 py-0.5 rounded-full uppercase tracking-wider shrink-0 font-black shadow-sm transition-all group/reset cursor-pointer"
                  title="Resetar para a absorção padrão"
                >
                  <span>Modificado</span>
                  <span className="text-[10px] leading-none font-bold text-blue-500/70 group-hover/reset:text-red-400">×</span>
                </button>
              )}

              <div className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${
                rolling === "absorption"
                  ? "bg-blue-600 border-blue-400 rotate-180"
                  : "bg-zinc-900 border-blue-900/50 group-hover:border-blue-500/50"
              }`}>
                <Dice6 className={`w-4 h-4 text-blue-200 ${rolling === "absorption" ? "animate-spin" : ""}`} />
              </div>
            </div>
          </div>

          <div className="flex items-end justify-between gap-4 mt-2">
            <div className="flex flex-col min-w-0">
              <div className="flex items-baseline gap-2.5">
                <span className="text-4.5xl font-black leading-none text-blue-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.3)]" style={CIN_STYLE_BLUE}>
                  {absorptionPool}
                </span>
                <span className="text-[9px] text-zinc-500 font-black tracking-widest uppercase">Bônus de Vigor</span>
              </div>
              <span className="text-[9.5px] mt-2 text-zinc-400/90 font-medium tracking-wide">
                Fórmula: Vigor ({vigor}) + Armadura ({armorBonus})
              </span>
              <span className="text-[9.5px] mt-0.5 text-blue-400/90 font-bold uppercase tracking-wider">
                Redução por sucesso: ×{seqFactor} ({seqRankName})
              </span>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-1 shrink-0 z-20">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onUpdateCharacter) {
                    const nextVal = Math.max(0, absorptionPool - 1);
                    onUpdateCharacter({ customAbsorption: nextVal });
                  }
                }}
                className="w-7.5 h-7.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center border border-zinc-800/80 text-zinc-400 hover:text-blue-400 active:scale-95 transition-all"
                title="Diminuir Absorção (-1 dado)"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onUpdateCharacter) {
                    const nextVal = absorptionPool + 1;
                    onUpdateCharacter({ customAbsorption: nextVal });
                  }
                }}
                className="w-7.5 h-7.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center border border-zinc-800/80 text-zinc-400 hover:text-blue-400 active:scale-95 transition-all"
                title="Aumentar Absorção (+1 dado)"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Deslocamento / Velocidade underneath in a full-width line */}
      {(() => {
        const baseDes = 6 + ((destreza ?? 1) * 1.5);
        const hasOverride = typeof customDeslocamento === 'number';
        const currentDes = hasOverride ? customDeslocamento! : baseDes;
        const currentSquares = Math.round(currentDes / 1.5);

        return (
          <div
            className="relative group overflow-hidden rounded-2xl border border-emerald-900/30 bg-zinc-950/40 p-5 shadow-xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-h-[90px]"
          >
            <div className="absolute right-4 top-1/2 -translate-y-1/2 p-3 opacity-5 text-emerald-500 transition-all group-hover:opacity-20 group-hover:scale-110 pointer-events-none">
              <Footprints className="w-20 h-20" />
            </div>

            <div className="flex items-center gap-4 min-w-0">
              <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-800/40 text-emerald-500 shrink-0">
                <Footprints className="w-5 h-5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] font-black tracking-[0.2em] uppercase text-emerald-500/90" style={CINZEL_STYLE}>
                  Velocidade / Deslocamento
                </span>
                <span className="text-[9.5px] mt-1 text-zinc-400 font-medium tracking-wide">
                  {currentSquares} Quadrados de Deslocamento · Fórmula: 6m + (Destreza x 1,5m)
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 sm:gap-6 z-20 w-full sm:w-auto mt-2 sm:mt-0">
              {hasOverride && (
                <button
                  onClick={() => {
                    if (onUpdateCharacter) {
                      onUpdateCharacter({ customDeslocamento: null });
                    }
                  }}
                  className="flex items-center gap-1.5 text-[8px] bg-amber-950/55 hover:bg-red-950/30 text-amber-400 hover:text-red-400 border border-amber-900/35 hover:border-red-900/40 px-2.5 py-0.5 rounded-full uppercase tracking-wider shrink-0 font-black shadow-sm transition-all group/reset cursor-pointer z-20"
                  title="Resetar para o deslocamento padrão"
                >
                  <span>Modificado</span>
                  <span className="text-[10px] leading-none font-bold text-amber-500/70 group-hover/reset:text-red-400">×</span>
                </button>
              )}

              <div className="flex items-baseline gap-2.5">
                <span className="text-3.5xl font-black leading-none text-emerald-400 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]" style={CINZEL_STYLE}>
                  {currentDes}m
                </span>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => {
                    if (onUpdateCharacter) {
                      const nextVal = Math.max(0, currentDes - 1.5);
                      onUpdateCharacter({ customDeslocamento: nextVal });
                    }
                  }}
                  className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center border border-zinc-800/80 text-zinc-400 active:scale-95 transition-all"
                  title="Diminuir 1,5m (1 quadrado)"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    if (onUpdateCharacter) {
                      const nextVal = currentDes + 1.5;
                      onUpdateCharacter({ customDeslocamento: nextVal });
                    }
                  }}
                  className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center border border-zinc-800/80 text-zinc-400 active:scale-95 transition-all"
                  title="Aumentar 1,5m (1 quadrado)"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {hasTirano && (
        <div className="relative overflow-hidden rounded-2xl border border-red-900/40 bg-zinc-950/40 p-5 shadow-xl animate-in fade-in slide-in-from-right-4 duration-500">
          <div className="absolute top-0 right-0 p-4 opacity-5 text-red-500 pointer-events-none">
             <Zap className="w-16 h-16 fill-red-500" />
          </div>

          <div className="flex items-center justify-between mb-4">
            <div className="flex flex-col">
              <span className="text-[10px] font-black tracking-[0.2em] uppercase text-red-500" style={CINZEL_STYLE}>
                Fúria da Tempestade
              </span>
              <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">Poder Irrefreável do Tirano</span>
            </div>
            <div className="px-3 py-1 rounded-full bg-red-950/30 border border-red-900/50 text-red-400 text-[10px] font-black uppercase tracking-tighter">
              +2 Dano / PT
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => onFuryChange(Math.max(0, furyPoints - 1))}
                className="w-10 h-10 rounded-xl bg-zinc-900 border border-red-900/40 text-red-400 text-xl font-black hover:bg-red-950/40 hover:border-red-500 transition-all active:scale-90"
              >
                -
              </button>
              <div className="flex flex-col items-center min-w-[40px]">
                <span className="text-3xl font-black text-red-500 tabular-nums drop-shadow-[0_0_10px_rgba(239,68,68,0.4)]" style={CIN_STYLE_RED}>
                  {furyPoints}
                </span>
              </div>
              <button
                onClick={() => onFuryChange(furyPoints + 1)}
                className="w-10 h-10 rounded-xl bg-zinc-900 border border-red-900/40 text-red-400 text-xl font-black hover:bg-red-950/40 hover:border-red-500 transition-all active:scale-90"
              >
                +
              </button>
            </div>

            <div className="flex-1 h-1.5 rounded-full bg-zinc-900 border border-red-900/10 relative overflow-hidden">
               <div
                 className="absolute inset-y-0 left-0 bg-gradient-to-r from-red-800 to-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)] transition-all duration-500 ease-out"
                 style={{ width: `${Math.min(100, (furyPoints / 10) * 100)}%` }}
               />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
