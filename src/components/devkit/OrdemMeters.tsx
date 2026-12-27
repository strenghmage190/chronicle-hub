"use client";

import { useState, useId, type CSSProperties } from "react";
import { Activity, Brain, BatteryCharging, Flame, Eye, Backpack, RotateCcw, BarChart3, ChevronDown } from "lucide-react";
import { ResourceFill } from "@/components/ui/ResourceFill";
import { computeOrdemVitalStatus } from "@/components/character/ordemSheetHelpers";
import "./ordem-meters.css";

type Edition = "arquivo" | "vigilia" | "legado";

const tracks = {
  pv: { label: "Vida", unit: "PV", icon: Activity, max: 30 },
  san: { label: "Sanidade", unit: "SAN", icon: Brain, max: 24 },
  pe: { label: "Esforço", unit: "PE", icon: BatteryCharging, max: 18 },
  pd: { label: "Determinação", unit: "PD", icon: Flame, max: 20 },
  nex: { label: "Exposição", unit: "NEX", icon: Eye, max: 99 },
  level: { label: "Nível", unit: "", icon: BarChart3, max: 10 },
  load: { label: "Carga avulsa", unit: "", icon: Backpack, max: 15 },
};
type Track = keyof typeof tracks;

export function sampleMeters(edition: Edition, critical: boolean, empty: boolean) {
  const beta = edition === "vigilia";
  const low = critical || empty;
  return {
    pvMax: beta ? 22 : tracks.pv.max,
    pv: low ? 0 : beta ? 18 : 26,
    sanMax: tracks.san.max,
    used: [] as string[],
    cursed: false,
    san: low ? 0 : 18,
    pe: low ? 0 : 12,
    pd: low ? 0 : 15,
    nex: empty ? 0 : 35,
    level: beta ? 3 : 6,
    load: 0,
    determination: beta,
    injuries: 0,
    traumas: 0,
  };
}
type Values = ReturnType<typeof sampleMeters>;

// A escala é apenas visual. Nível, NEX e carga não representam dano.
export function meterWear(values: Values) {
  const physical = 1 - values.pv / values.pvMax;
  const mental = values.determination
    ? 1 - values.pd / tracks.pd.max
    : 1 - values.san / values.sanMax;
  const fatigue = values.determination ? 0 : 1 - values.pe / tracks.pe.max;
  return { physical, mental, fatigue, stage: Math.floor(Math.max(physical, mental, fatigue * .75) * 4) };
}

function Meter({ id, value, max, status, change }: {
  id: Track;
  value: number;
  max: number;
  status?: string;
  change: (value: number) => void;
}) {
  const { label, unit, icon: Icon } = tracks[id];
  const [input, setInput] = useState<string | null>(null);
  const min = id === "level" ? 1 : 0;
  const step = id === "nex" ? 5 : 1;
  const clamp = (number: number) => {
    if (id === "nex" && number >= 99) return 99;
    return Math.max(min, Math.min(max, Math.round(number / step) * step));
  };

  const deltas = [-step, step];
  return (
    <div className="om-meter" data-track={id} data-empty={value === 0}
      style={{ "--depletion": 1 - value / max } as CSSProperties}>
      <div className="om-label">
        <label>
          <Icon size={19} aria-hidden />
          {label}
          <span className="font-mono-num om-value">
            <input type="number" aria-label={label} min={min} max={max} step="any" inputMode="numeric"
              value={input ?? value} onFocus={e => e.currentTarget.select()}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter") e.currentTarget.blur();
                if (e.key === "Escape") {
                  e.currentTarget.value = String(value);
                  e.currentTarget.blur();
                }
              }}
              onBlur={e => {
                const number = e.currentTarget.valueAsNumber;
                if (Number.isFinite(number) && clamp(number) !== value) change(clamp(number));
                setInput(null);
              }} />
            <span>{id === "nex" ? "%" : `/ ${max}`}</span>
            {unit && <small>{unit}</small>}
          </span>
        </label>
      </div>
      <div className="om-controls">
        {deltas.map(delta => {
          const next = id === "nex" && value === 99 && delta < 0 ? 95 : clamp(value + delta);
          return <button key={delta} type="button" className="font-mono-num"
            aria-label={`${delta < 0 ? "Diminuir" : "Aumentar"} ${label}`}
            disabled={next === value} onClick={() => change(next)}>
            {delta < 0 ? "−" : "+"}
          </button>;
        })}
        <div className="om-track" role="meter" aria-label={label}
          aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}
          aria-valuetext={id === "nex" ? `${value}%` : `${value} de ${max} ${unit}`}>
          <ResourceFill current={value} max={max} className="om-fill" />
          {id === "pv" && <svg aria-hidden="true" viewBox="0 0 400 60" preserveAspectRatio="none">
            <path d={value === 0 ? "M0 32H400" :
              "M0 32H19Q24 22 29 32H42L46 39 52 5 58 53 63 31H71Q81 12 91 32H119Q124 22 129 32H142L146 39 152 5 158 53 163 31H171Q181 12 191 32H219Q224 22 229 32H242L246 39 252 5 258 53 263 31H271Q281 12 291 32H319Q324 22 329 32H342L346 39 352 5 358 53 363 31H371Q381 12 391 32H400"} />
          </svg>}
        </div>
      </div>
      {status && <strong className="om-warning" role="status">{status}</strong>}
    </div>
  );
}

export function OrdemMeters({ edition, values, update, restore, load }: {
  load: { used: number; limit: number | null };
  edition: Edition;
  values: Values;
  update: (patch: Partial<Values>) => void;
  restore: () => void;
}) {
  const [expanded, setExpanded] = useState<Track | "injuries" | "traumas" | null>(null);
  const editorId = useId();
  const beta = edition === "vigilia";
  const { pvMax } = values;
  const status = computeOrdemVitalStatus({
    pvCurrent: values.pv, pvMax,
    sanCurrent: values.san, sanMax: values.sanMax,
    pdCurrent: values.pd, pdMax: tracks.pd.max,
    usePd: values.determination,
  });
  const alerts: Partial<Record<Track, string>> = {};
  if (beta) {
    if (!values.pv) alerts.pv = "Verificar lesão";
    if (!values.pd) alerts.pd = "Verificar origem do dano emocional";
  } else {
    if (status.isDying) alerts.pv = "Morrendo";
    else if (status.isBloodied) alerts.pv = "Machucado";
    if (!values.san) alerts.san = "Enlouquecendo";
    else if (values.san < values.sanMax / 2) alerts.san = "Perturbado";
    if (!values.pe) alerts.pe = "Sem esforço";
    if (!values.pd) alerts.pd = "Sem determinação";
  }
  const vital: Track[] = values.determination ? ["pv", "pd"] : ["pv", "san", "pe"];
  const secondary = beta
    ? [
        { id: "level", name: "Nível", display: values.level },
        { id: "injuries", name: "Lesão", display: values.injuries },
        { id: "traumas", name: "Trauma", display: values.traumas },
      ] as const
    : [
        { id: "nex", name: "NEX", display: values.nex + "%" },
        { id: "load", name: "Carga", display: load.used + "/" + load.limit },
      ] as const;

  const free = load.limit === null ? 0 : Math.max(0, load.limit * 2 - load.used);
  function meter(id: Track) {
    if (id === "load" && !free && !values.load) return <p>Sem espaço para carga avulsa.</p>;
    const max = id === "load" ? values.load + free : id === "pv" ? pvMax : id === "san" ? values.sanMax : tracks[id].max;
    return <Meter key={id} id={id} max={max}
      value={values[id]} status={alerts[id]} change={value => update({ [id]: value })} />;
  }
  return (
    <section className="ol-sheet om-panel" aria-label="Medidores do agente">
      <header className="om-head">
        <div>
          <span>{beta ? "Diário de vigília" : edition === "legado" ? "Registro de exposição" : "Monitor de campo"}</span>
          <h4 className="font-display">Helena Prado</h4>
        </div>
        <button type="button" onClick={restore} aria-label="Restaurar exemplo" title="Restaurar exemplo">
          <RotateCcw size={17} /><span>Restaurar</span>
        </button>
      </header>
      <div className="om-main">{vital.map(meter)}</div>
      <div className="om-index">
        {secondary.map(({ id, name, display }) => (
          <button type="button" key={id} aria-expanded={expanded === id} aria-controls={editorId}
            onClick={() => setExpanded(expanded === id ? null : id)}>
            {name} <b className="font-mono-num">{display}</b><ChevronDown size={13} aria-hidden />
          </button>
        ))}
      </div>
      <div id={editorId} hidden={!expanded} className="om-editor" onKeyDown={event => {
        if (event.key === "Escape") {
          document.querySelector<HTMLButtonElement>(`[aria-controls="${editorId}"][aria-expanded="true"]`)?.focus();
          setExpanded(null);
        }
      }}>
        {expanded === "injuries" || expanded === "traumas" ? (
          <div className="om-tests">
            Testes de {expanded === "injuries" ? "lesão" : "trauma"} na cena
            <span className="om-controls">
              <button type="button" disabled={!values[expanded]} onClick={() => update({ [expanded]: values[expanded] - 1 })}
                aria-label={expanded === "injuries" ? "Remover teste de lesão" : "Remover teste de trauma"}>−</button>
              <button type="button" onClick={() => update({ [expanded]: values[expanded] + 1 })}
                aria-label={expanded === "injuries" ? "Registrar teste de lesão" : "Registrar teste de trauma"}>+</button>
              <output className="font-mono-num">{values[expanded]}</output>
            </span>
          </div>
        ) : expanded && meter(expanded)}
      </div>
      {edition === "arquivo" && <label className="om-option">
        <input type="checkbox" checked={values.determination}
          onChange={e => update({ determination: e.target.checked })} />
        Usar Determinação · Sobrevivendo ao Horror
      </label>}
    </section>
  );
}
