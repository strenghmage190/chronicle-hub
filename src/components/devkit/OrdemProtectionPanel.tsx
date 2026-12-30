import { damageTypes, protections, resistance, type StudyProtection } from "./ordemProtection";
import type { ActivePower } from "./ordemPowers";

const signed = (n: number) => (n >= 0 ? "+" : "−") + Math.abs(n);

export function ProtectionPanel({ gear, agi, effects, penalty, adjustment, adjust }: {
  gear: StudyProtection; agi: number; effects: number; penalty: number;
  adjustment: number; adjust: (value: number) => void;
}) {
  const options = gear.options ?? protections;
  const warnings = [...new Set(options.map(gear.reason).filter(Boolean))];
  return <>
    <div className="od-formula" role="status">
      <span>Base <b>10</b></span><span>AGI <b>{signed(agi)}</b></span>
      {gear.worn.map(item => <span key={item.name}>{item.name} <b>+{item.defense}</b></span>)}
      {!!effects && <span>Efeitos <b>{signed(effects)}</b></span>}
      {!!penalty && <span>{penalty === -10 ? "Indefeso" : penalty === -5 ? "Desprevenido" : "Vulnerável"} <b>{signed(penalty)}</b></span>}
      {gear.overloaded && <span>Sobrecarga <b>−5</b></span>}
      {!!adjustment && <span>Ajuste <b>{signed(adjustment)}</b></span>}
    </div>
    <div className="od-gear" role="group" aria-label="Proteções">
      {options.map(item => {
        const on = gear.worn.some(w => w.name === item.name);
        const reason = gear.reason(item);
        return <button key={item.name} type="button" aria-pressed={on} disabled={!!reason}
          title={reason || item.description} onClick={() => gear.toggle(item)}>
          <i aria-hidden style={{ backgroundImage: 'url("/images/ordem/icons/' + item.icon + '.svg")' }} />
          <span>{item.name}<small>{on ? "Guardar" : item.action} · {item.spaces} espaços{item.rd && " · RD " + item.rd}</small></span>
          <b>+{item.defense}</b>
        </button>;
      })}
    </div>
    <small>Equipar inclui a peça na mochila. Guardar mantém o peso. {warnings.join(" ")}</small>
    <div className="od-row">
      <label>Ajuste manual<input type="number" value={adjustment} onFocus={e => e.target.select()}
        onChange={e => adjust(Math.trunc(+e.target.value))} /></label>
      <span>{gear.overloaded ? "Sobrecarga · −3 m" : "10 + AGI + bônus"}</span>
    </div>
  </>;
}

export function ResistancePanel({ gear, active, type, choose, manual, change }: {
  gear: StudyProtection; active: ActivePower[]; type: string; choose: (type: string) => void;
  manual: Record<string, number>; change: (value: number) => void;
}) {
  const rd = resistance(type, gear.worn, active, manual);
  return <>
    <div className="od-resists" role="group" aria-label="Resistência por tipo de dano">
      {damageTypes.map(name => <button key={name} type="button" aria-pressed={name === type} onClick={() => choose(name)}>
        {name}<b>{resistance(name, gear.worn, active, manual).total}</b>
      </button>)}
    </div>
    <div className="od-row">
      <label>RD manual · {type}<input type="number" inputMode="numeric" min={0} value={manual[type] ?? 0}
        onFocus={e => e.target.select()} onChange={e => change(Math.max(0, Math.trunc(+e.target.value)))} /></label>
      <span>RD total {rd.total}</span>
    </div>
    <div className="od-formula" role="status">
      {!!rd.gear && <span>Proteção pesada <b>+{rd.gear}</b></span>}
      {!!rd.effects && <span>Efeitos <b>{signed(rd.effects)}</b></span>}
      {!!rd.inherited && <span>{rd.group} <b>+{rd.inherited}</b></span>}
      <span>Manual <b>+{manual[type] ?? 0}</b></span>
    </div>
    <small>Físico abrange os quatro tipos físicos. Paranormal abrange os cinco elementos.</small>
  </>;
}
