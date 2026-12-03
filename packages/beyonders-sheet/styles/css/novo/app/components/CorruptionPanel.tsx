import { useEffect, useRef } from "react";

interface CorruptionStage {
  stage: number;
  name: string;
  desc: string;
  active: boolean;
}

interface CorruptionPanelProps {
  stages: CorruptionStage[];
  onChangeDivinity?: (delta: number) => void;
}

export function CorruptionPanel({ stages, onChangeDivinity }: CorruptionPanelProps) {
  const activeIdx = stages.findIndex((s) => s.active);
  const pulseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pulseRef.current) return;
    let angle = 0;
    const animate = () => {
      angle += 0.4;
      const scale = 1 + Math.sin(angle * 0.03) * 0.15;
      const opacity = 0.6 + Math.sin(angle * 0.03) * 0.3;
      if (pulseRef.current) {
        pulseRef.current.style.transform = `scale(${scale})`;
        pulseRef.current.style.opacity = String(opacity);
      }
      requestAnimationFrame(animate);
    };
    const id = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(id);
  }, []);

  const stageColors = [
    { bg: "bg-emerald-500", border: "border-emerald-400", glow: "rgba(16, 185, 129, 0.4)", text: "text-emerald-400" },
    { bg: "bg-amber-500", border: "border-amber-400", glow: "rgba(245, 158, 11, 0.4)", text: "text-amber-400" },
    { bg: "bg-orange-500", border: "border-orange-400", glow: "rgba(249, 115, 22, 0.4)", text: "text-orange-400" },
    { bg: "bg-red-500", border: "border-red-400", glow: "rgba(239, 68, 68, 0.4)", text: "text-red-400" },
    { bg: "bg-red-700", border: "border-red-600", glow: "rgba(185, 28, 28, 0.5)", text: "text-red-300" },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs tracking-widest uppercase text-red-500" style={{ fontFamily: "'Cinzel', serif" }}>
          Estágio de Corrupção
        </h3>
        {onChangeDivinity && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => onChangeDivinity(-1)}
              className="w-6 h-6 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors text-xs flex items-center justify-center"
              title="Diminuir Divindade (-1)"
            >-</button>
            <button
              onClick={() => onChangeDivinity(+1)}
              className="w-6 h-6 rounded-md bg-red-900/40 hover:bg-red-800/60 border border-red-800/50 text-red-400 hover:text-red-200 transition-colors text-xs flex items-center justify-center"
              title="Aumentar Divindade (+1)"
            >+</button>
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="relative pl-4">
        {/* Vertical line */}
        <div className="absolute left-[7px] top-2 bottom-2 w-px bg-zinc-800" />

        {/* Progress fill */}
        {activeIdx >= 0 && (
          <div
            className="absolute left-[7px] top-2 w-px transition-all duration-700"
            style={{
              height: `${(activeIdx / (stages.length - 1)) * 100}%`,
              background: `linear-gradient(to bottom, ${stageColors[0].glow}, ${stageColors[activeIdx]?.glow || stageColors[0].glow})`,
              maxHeight: "calc(100% - 16px)",
            }}
          />
        )}

        <div className="space-y-1">
          {stages.map((s, i) => {
            const color = stageColors[i] || stageColors[0];
            const isPast = i < activeIdx;
            const isCurrent = s.active;
            const isFuture = i > activeIdx;

            return (
              <div
                key={s.stage}
                className={`relative flex items-start gap-3 py-2 px-2 rounded-lg transition-all ${
                  isCurrent
                    ? "bg-zinc-800/40"
                    : isPast
                      ? "opacity-60"
                      : "opacity-30"
                }`}
              >
                {/* Node */}
                <div className="relative shrink-0 mt-0.5">
                  {isCurrent && (
                    <div
                      ref={pulseRef}
                      className={`absolute -inset-1.5 rounded-full`}
                      style={{ backgroundColor: color.glow }}
                    />
                  )}
                  <div
                    className={`relative w-3.5 h-3.5 rounded-full border-2 transition-all ${
                      isCurrent || isPast
                        ? `${color.bg} ${color.border}`
                        : "bg-transparent border-zinc-700"
                    }`}
                    style={
                      isCurrent
                        ? { boxShadow: `0 0 8px ${color.glow}` }
                        : undefined
                    }
                  >
                    {isCurrent && (
                      <div className="absolute inset-0.5 rounded-full bg-white/30" />
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs ${isCurrent ? color.text : isFuture ? "text-zinc-600" : "text-zinc-500"}`}
                      style={isCurrent ? { fontFamily: "'Cinzel', serif" } : undefined}
                    >
                      {s.name}
                    </span>
                    {isCurrent && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-zinc-800 text-zinc-500 border border-zinc-700">
                        Atual
                      </span>
                    )}
                  </div>
                  <p className={`text-[10px] mt-0.5 ${isCurrent ? "text-zinc-400" : "text-zinc-700"}`}>
                    {s.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
