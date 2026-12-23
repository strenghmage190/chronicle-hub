import { useState, useCallback } from "react";
import { Sword, Users, Brain, Sparkles, Dice6, Plus, Minus } from "lucide-react";

interface Attribute {
  name: string;
  value: number;
}

interface AttributesPanelProps {
  fisicos: Attribute[];
  sociais: Attribute[];
  mentais: Attribute[];
  espiritual: Attribute[];
  onAttributeChange?: (key: string, delta: number) => void;
  onRoll?: (attrName: string, attrValue: number) => void;
}

function AttributeCategory({
  title,
  icon,
  attributes,
  accentColor,
  subtitle,
  onAttributeChange,
  onRoll,
}: {
  title: string;
  icon: React.ReactNode;
  attributes: Attribute[];
  accentColor: string;
  subtitle?: string;
  onAttributeChange?: (key: string, delta: number) => void;
  onRoll?: (attrName: string, attrValue: number) => void;
}) {
  const [rolling, setRolling] = useState<string | null>(null);

  const handleRoll = useCallback((name: string, value: number) => {
    setRolling(name);
    setTimeout(() => setRolling(null), 700);
    onRoll?.(name, value);
  }, [onRoll]);

  return (
    <div className="rounded-xl bg-zinc-900/40 border border-zinc-800/60 p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="p-1.5 rounded-lg" style={{ backgroundColor: `${accentColor}15`, color: accentColor }}>
          {icon}
        </div>
        <div>
          <h4 className="text-xs tracking-widest uppercase text-zinc-400" style={{ fontFamily: "'Cinzel', serif" }}>{title}</h4>
          {subtitle && <p className="text-[9px] text-zinc-600">{subtitle}</p>}
        </div>
      </div>
      <div className="space-y-1">
        {attributes.map((attr) => {
          const isRolling = rolling === attr.name;
          const attrKey = attr.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
          return (
            <div
              key={attr.name}
              className={`w-full flex items-center justify-between py-1.5 px-2 rounded-lg transition-all group ${
                isRolling
                  ? "bg-zinc-800/60 border border-zinc-600/40"
                  : "hover:bg-zinc-800/30 border border-transparent"
              }`}
            >
              <button
                onClick={() => handleRoll(attr.name, attr.value)}
                className="min-h-8 flex items-center gap-1.5 min-w-0"
              >
                <Dice6
                  className={`w-3 h-3 shrink-0 transition-all ${
                    isRolling
                      ? "rotate-[20deg] scale-110"
                      : "text-zinc-700 group-hover:text-zinc-500"
                  }`}
                  style={isRolling ? { color: accentColor } : undefined}
                />
                <span
                  className={`text-sm transition-colors truncate ${
                    isRolling ? "text-zinc-100" : "text-zinc-300 group-hover:text-zinc-100"
                  }`}
                >
                  {attr.name}
                </span>
              </button>
              <div className="flex items-center gap-1 shrink-0">
                {onAttributeChange && (
                  <button
                    aria-label={`Diminuir ${attr.name}`}
                    onClick={() => onAttributeChange(attrKey, -1)}
                    className="size-7 rounded flex items-center justify-center text-zinc-400 hover:text-zinc-300 hover:bg-zinc-700/50 transition-colors"
                  >
                    <Minus className="size-3.5" />
                  </button>
                )}
                <div className="flex gap-0.5 flex-wrap justify-end max-w-[90px]">
                  {Array.from({ length: Math.min(attr.value, 10) }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-1.5 h-1.5 rounded-full transition-transform ${isRolling ? "scale-110" : ""}`}
                      style={{ backgroundColor: accentColor, opacity: isRolling ? 0.9 : 0.6 + (i * 0.04) }}
                    />
                  ))}
                  {attr.value > 10 && (
                    <span className="text-[10px] text-zinc-500 ml-0.5">+{attr.value - 10}</span>
                  )}
                </div>
                <span
                  className={`w-6 text-right tabular-nums text-sm transition-all ${
                    isRolling ? "scale-110" : ""
                  }`}
                  style={{ color: accentColor, fontFamily: "'Cinzel', serif" }}
                >
                  {attr.value}
                </span>
                {onAttributeChange && (
                  <button
                    aria-label={`Aumentar ${attr.name}`}
                    onClick={() => onAttributeChange(attrKey, 1)}
                    className="size-7 rounded flex items-center justify-center text-zinc-400 hover:text-zinc-300 hover:bg-zinc-700/50 transition-colors"
                  >
                    <Plus className="size-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AttributesPanel({ fisicos, sociais, mentais, espiritual, onAttributeChange, onRoll }: AttributesPanelProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs tracking-widest uppercase text-red-500 mb-3" style={{ fontFamily: "'Cinzel', serif" }}>
        Atributos
      </h3>
      <AttributeCategory
        title="Físicos"
        icon={<Sword className="w-4 h-4" />}
        attributes={fisicos}
        accentColor="#ef4444"
        onAttributeChange={onAttributeChange}
        onRoll={onRoll}
      />
      <AttributeCategory
        title="Sociais"
        icon={<Users className="w-4 h-4" />}
        attributes={sociais}
        accentColor="#a855f7"
        onAttributeChange={onAttributeChange}
        onRoll={onRoll}
      />
      <AttributeCategory
        title="Mentais"
        icon={<Brain className="w-4 h-4" />}
        attributes={mentais}
        accentColor="#3b82f6"
        onAttributeChange={onAttributeChange}
        onRoll={onRoll}
      />
      <AttributeCategory
        title="Espiritual"
        subtitle="Beyonder — aumenta com Sequência"
        icon={<Sparkles className="w-4 h-4" />}
        attributes={espiritual}
        accentColor="#d4af37"
        onAttributeChange={onAttributeChange}
        onRoll={onRoll}
      />
    </div>
  );
}
