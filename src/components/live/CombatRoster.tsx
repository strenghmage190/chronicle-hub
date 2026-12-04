"use client";
import { useRef, useState, type ReactNode } from "react";
import { ChevronDown, X } from "lucide-react";

export type RosterRow = {
  id: string;
  name: string;
  enemy: boolean;
  portrait?: string | null;
  initiative: number;
  active: boolean;
  summary: ReactNode;
};

export function CombatRoster({
  rows,
  editInitiative,
  remove,
  children,
  readOnly = false,
  onInspect, renderPanels,
}: {
  rows: RosterRow[];
  editInitiative(id: string, value: number): void;
  remove(id: string): void;
  children(id: string): ReactNode;
  readOnly?: boolean;
  onInspect?(): void;
  renderPanels?(roster: ReactNode, inspector: ReactNode): ReactNode;
}) {
  const [grouped, setGrouped] = useState(false);
  const [chosen, choose] = useState("");
  const inspector = useRef<HTMLDivElement>(null);
  const sorted = [...rows].sort((a, b) => b.initiative - a.initiative);
  const selected = sorted.find((r) => r.id === chosen) ?? sorted.find((r) => r.active) ?? sorted[0];
  function row(r: RosterRow) {
    return (
      <div className="arena-row" key={r.id} data-active={r.active} data-selected={r.id === selected?.id}>
        <button
          className="arena-select"
          type="button"
          aria-pressed={r.id === selected?.id}
          aria-label={`Inspecionar ${r.name}`}
          onClick={() => {
            choose(r.id);
            if (onInspect) onInspect();
            else if (window.matchMedia("(max-width: 767px)").matches)
              inspector.current?.scrollIntoView({ block: "start" });
          }}
        >
          {r.portrait ? (
            <img src={r.portrait} alt="" />
          ) : (
            <span className="arena-initial">{r.name.slice(0, 1)}</span>
          )}
          <span className="min-w-0">
            <strong className="block truncate font-display tracking-wide">{r.name}</strong>
            <small className={r.enemy ? "text-rose-300" : "text-amber-200"}>
              {r.enemy ? "Inimigo" : "Aliado"}
              {r.active && " · Em turno"}
              {onInspect && selected?.id === r.id && " · Selecionado"}
            </small>
            <span className="arena-summary font-mono-num">{r.summary}</span>
          </span>
        </button>
        <input
          key={r.id + ":" + r.initiative}
          type="number"
          aria-label={`Iniciativa de ${r.name}`}
          defaultValue={r.initiative}
          disabled={readOnly}
          onBlur={(e) => {
            const n = e.currentTarget.valueAsNumber;
            if (Number.isFinite(n) && n !== r.initiative) editInitiative(r.id, Math.trunc(n));
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
        />
        <button
          className="arena-remove"
          aria-label={`Retirar ${r.name}`}
          disabled={readOnly}
          onClick={() => remove(r.id)}
        >
          <X size={14} />
        </button>
      </div>
    );
  }
  const rosterPanel = (
      <section aria-label="Combatentes" className="min-w-0">
        {onInspect && !renderPanels && <h3 className="font-display">Ordem de Conflito</h3>}
        <div className="arena-switch">
          {["Por iniciativa", renderPanels ? "Grupos" : "Jogadores / Inimigos"].map((label, index) => (
            <button
              type="button"
              key={label}
              aria-pressed={grouped === Boolean(index)}
              onClick={() => setGrouped(Boolean(index))}
            >
              {label}
            </button>
          ))}
        </div>
        {grouped
          ? [true, false].map((enemy) => (
              <details open key={String(enemy)} className="arena-group">
                <summary>
                  <ChevronDown size={14} />
                  {enemy ? "Inimigos / Criaturas" : "Jogadores / Aliados"}
                </summary>
                {sorted.filter((r) => r.enemy === enemy).map(row)}
              </details>
            ))
          : sorted.map(row)}
        {!rows.length && (
          <p className="p-3 text-sm text-[var(--text-muted)]">Adicione os participantes do encontro.</p>
        )}
      </section>
  );
  const inspectorPanel = (
      <div ref={inspector} aria-label="Inspetor tático" className="arena-inspector min-w-0">
        {selected && children(selected.id)}
      </div>
  );
  return renderPanels ? renderPanels(rosterPanel, inspectorPanel) : <div className="arena-layout">{rosterPanel}{inspectorPanel}</div>;
}

export function InspectorTabs({ tab, select }: { tab: string; select(tab: string): void }) {
  return (
    <nav aria-label="Ficha de combate" className="arena-switch">
      {["Combate", "Atributos", "Poderes / Rituais"].map((label) => (
        <button key={label} aria-pressed={label === tab} onClick={() => select(label)}>
          {label}
        </button>
      ))}
    </nav>
  );
}

export function ResourceBar({
  label,
  current,
  max,
  color,
  adjust,
}: {
  label: string;
  current: number;
  max: number;
  color: string;
  adjust(delta: number): void;
}) {
  const step = (d: number) => (
    <button
      type="button"
      aria-label={`${label} ${d > 0 ? "+" : ""}${d}`}
      disabled={d < 0 ? current <= 0 : current >= max}
      onClick={() => adjust(d)}
    >
      {d === -5 ? "«" : d === -1 ? "‹" : d === 1 ? "›" : "»"}
    </button>
  );
  return (
    <div>
      <span className="text-xs font-medium">{label}</span>
      <div
        className="arena-meter"
        style={{
          backgroundImage: `linear-gradient(to right, ${color} ${100 * Math.max(0, Math.min(1, current / Math.max(1, max)))}%, var(--bg-base) 0)`,
        }}
      >
        {step(-5)}
        {step(-1)}
        <strong className="font-mono-num tabular-nums whitespace-nowrap">
          {current} / {max}
        </strong>
        {step(1)}
        {step(5)}
      </div>
    </div>
  );
}
