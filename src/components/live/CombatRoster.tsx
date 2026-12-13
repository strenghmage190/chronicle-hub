"use client";
import { Stamp } from "../character/etmos/Stamp";
import { ResourceFill } from "@/components/ui/ResourceFill";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ChevronRight, MoreHorizontal, X } from "lucide-react";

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
  etmos = false,
  followTurn = false,
  onInspect, renderPanels, initialSelection = "",
}: {
  rows: RosterRow[];
  editInitiative(id: string, value: number): void;
  remove(id: string): void;
  children(id: string): ReactNode;
  readOnly?: boolean;
  etmos?: boolean;
  followTurn?: boolean;
  initialSelection?: string;
  onInspect?(): void;
  renderPanels?(roster: ReactNode, inspector: ReactNode): ReactNode;
}) {
  const [grouped, setGrouped] = useState(false);
  const [chosen, choose] = useState(initialSelection);
  const inspector = useRef<HTMLDivElement>(null);
  const sorted = [...rows].sort((a, b) => b.initiative - a.initiative);
  const selected = sorted.find((r) => r.id === chosen) ?? sorted.find((r) => r.active) ?? sorted[0];
  function row(r: RosterRow) {
    return (
      <div className="arena-row" key={r.id} data-active={r.active} data-selected={r.id === selected?.id}>
        <button
          className="btn-ghost-glass arena-select"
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
            <strong title={r.name} className={renderPanels ? "ws-roster-name font-sans" : "block truncate font-display tracking-wide"}>{r.name}</strong>
            {renderPanels ? (
              <span className="ws-roster-status">
                <small className={r.enemy ? "text-rose-300" : "text-[var(--text-secondary)]"}>{r.enemy ? "Inimigo" : "Aliado"}</small>
                {r.active && <small className="ws-active-turn">Em turno</small>}
              </span>
            ) : (
              <small className={r.enemy ? "text-rose-300" : "text-amber-200"}>
                {r.enemy ? "Inimigo" : "Aliado"}
                {r.active && " · Em turno"}
              </small>
            )}
            <span className="arena-summary font-mono-num">{r.summary}</span>
          </span>
        </button>
        <label className={renderPanels ? "ws-init" : "contents"}>
          {renderPanels && <span aria-hidden="true">Init</span>}
          <input
            className="input-dark font-mono-num"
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
        </label>
        {renderPanels ? (
          <details className="ws-row-menu">
            <summary className="ws-tool" title="Ações do combatente" aria-label={`Ações de ${r.name}`}><MoreHorizontal size={16}/></summary>
            <div className="ws-inline-actions">
              <button type="button" className="lotm-btn-danger" disabled={readOnly} onClick={() => remove(r.id)}>
                Remover da cena
              </button>
            </div>
          </details>
        ) : (
          <button
            className="arena-remove"
            aria-label={`Retirar ${r.name}`}
            disabled={readOnly}
            onClick={() => remove(r.id)}
          >
            <X size={14} />
          </button>
        )}
      </div>
    );
  }
  const rosterPanel = (
      <section aria-label="Combatentes" className="min-w-0">
        {onInspect && !renderPanels && <h3 className="font-display">Ordem de Conflito</h3>}
        <div className={renderPanels ? "ws-segments ws-sort" : "arena-switch"}>
          {["Por iniciativa", renderPanels ? "Grupos" : "Jogadores / Inimigos"].map((label, index) => (
            <button
              type="button"
              className="btn-ghost-glass"
              key={label}
              aria-pressed={grouped === Boolean(index)}
              onClick={() => setGrouped(Boolean(index))}
            >
              {etmos && <Stamp kind={index ? "turma" : "raio"} />}
              {label}
            </button>
          ))}
        </div>
        {followTurn && chosen && rows.some(r => r.active) && (
          <button type="button" className="btn-ghost-glass field-follow" onClick={() => {
            choose("");
            if (window.matchMedia("(max-width: 767px)").matches)
              inspector.current?.scrollIntoView({ block: "start" });
          }}>Voltar a seguir o turno</button>
        )}
        {grouped
          ? [true, false].map((enemy) => (
              <details open key={String(enemy)} className="arena-group">
                <summary>
                  <ChevronRight size={14} className="arena-group-chevron" />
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
        {selected ? children(selected.id) : renderPanels && <p className="p-3 text-sm text-[var(--text-secondary)]">Nenhum combatente para inspecionar.</p>}
      </div>
  );
  return renderPanels ? renderPanels(rosterPanel, inspectorPanel) : <div className="arena-layout">{rosterPanel}{inspectorPanel}</div>;
}

export function InspectorTabs({ tab, select, etmos, attributeLabel = "Atributos", powerLabel = "Poderes / Rituais" }: { etmos?: boolean; tab: string; select(tab: string): void; attributeLabel?: string; powerLabel?: string }) {
  return (
    <nav aria-label="Ficha de combate" className="arena-switch ws-segments">
      {["Combate", "Atributos", "Poderes / Rituais"].map((label) => (
        <button type="button" className="btn-ghost-glass" key={label} aria-pressed={label === tab} onClick={() => select(label)}>
          {etmos && <Stamp kind={label === "Combate" ? "chama" : label === "Atributos" ? "sol" : "livro"} />}
          {label === "Atributos" ? attributeLabel : label === "Poderes / Rituais" ? powerLabel : label}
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
      className="btn-ghost-glass resource-step font-mono-num"
      aria-label={`${label} ${d > 0 ? "+" : ""}${d}`}
      disabled={d < 0 ? current <= 0 : current >= max}
      onClick={() => adjust(d)}
    >
      {d < 0 ? "−" : "+"}{Math.abs(d)}
    </button>
  );
  return (
    <div>
      <span className="text-xs font-medium">{label}</span>
      <div
        className="arena-meter"
        style={{
          "--resource-color": color,
          "--resource-fill": `${100 * Math.max(0, Math.min(1, current / Math.max(1, max)))}%`,
        } as CSSProperties}
      >
        <ResourceFill current={current} max={max} className="bg-[var(--resource-color)]" />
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
