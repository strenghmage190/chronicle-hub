import React from "react";
import { Brain, Sparkles, Activity } from "lucide-react";
import { ManualRollsSectionProps, CINZEL_STYLE } from "./types";

export function ManualRollsSection({ rollSelfControlManual }: ManualRollsSectionProps) {
  return (
    <div className="rounded-2xl border border-zinc-800/50 bg-zinc-950/30 p-4 shadow-inner">
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400/80" />
          <h4 className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-400" style={CINZEL_STYLE}>
            Testes de Autocontrole
          </h4>
        </div>
        <span className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest">Manual</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={() => rollSelfControlManual("vontade")}
          className="group flex flex-col items-start gap-1 p-3.5 rounded-2xl border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800/60 hover:border-emerald-500/30 transition-all active:scale-95 shadow-lg"
        >
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-emerald-950/20 border border-emerald-900/40 group-hover:bg-emerald-900/30 transition-colors">
              <Brain className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <span className="text-xs font-black text-emerald-100 uppercase tracking-wider">Vontade</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Parada:</span>
            <span className="text-[9px] px-2 py-0.5 rounded-md bg-zinc-950 border border-zinc-800 text-emerald-500/80 font-black">
              RAC + AUT
            </span>
          </div>
        </button>

        <button
          onClick={() => rollSelfControlManual("alma")}
          className="group flex flex-col items-start gap-1 p-3.5 rounded-2xl border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800/60 hover:border-violet-500/30 transition-all active:scale-95 shadow-lg"
        >
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-violet-950/20 border border-violet-900/40 group-hover:bg-violet-900/30 transition-colors">
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            </div>
            <span className="text-xs font-black text-violet-100 uppercase tracking-wider">Alma</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Parada:</span>
            <span className="text-[9px] px-2 py-0.5 rounded-md bg-zinc-950 border border-zinc-800 text-violet-500/80 font-black">
              ESP + AUT
            </span>
          </div>
        </button>
      </div>

      <div className="mt-3 px-1">
         <p className="text-[10px] text-zinc-600 font-medium italic leading-relaxed">
           Acionamento manual para resistências mentais ou espirituais fora dos gatilhos automáticos de Humanidade.
         </p>
      </div>
    </div>
  );
}
