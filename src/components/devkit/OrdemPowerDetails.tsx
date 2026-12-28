import { useState, type CSSProperties } from "react";
import { ChevronDown, LockKeyhole, Check, Swords, HeartPulse, Dices, ArrowRight } from "lucide-react";
import { renderCompendiumRuleText } from "@/components/compendium/CompendiumMechanics";
import { getOrdemElementTone } from "@/components/rpg/OrdemElementSymbol";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { parseEffectFormula, ritualEffectFromField, rollRitualEffect } from "@/lib/systems/ordemRitualEffects";
import type { powerInfo, powerActivation } from "./ordemPowers";
import type { Art, CastingStats } from "./ordemCasting";

function Rules({ text }: { text: string }) {
  return <MarkdownContent content={text} renderText={renderCompendiumRuleText} />;
}

export function OrdemPath({ text, nex, choices, saveChoice }: {
  text: string; nex?: number; choices?: Record<string, string>;
  saveChoice?: (stage: string, value: string) => void;
}) {
  const stages = [...text.matchAll(/^[ \t]*(?:\*\*)?NEX\s*(\d{1,3})\s*%\s*[-–—:]\s*([^\n.]+)\.?/gim)];
  if (!stages.length) return <Rules text={text} />;
  const intro = text.slice(0, stages[0].index).trim();
  return <div className="og-path">
    {intro && <div className="og-lore"><Rules text={intro} /></div>}
    {nex != null && <b className="og-current">NEX atual · {nex}%</b>}
    {stages.map((stage, index) => {
      const threshold = Number(stage[1]);
      const reached = nex == null ? undefined : nex >= threshold;
      const body = text.slice(stage.index + stage[0].length, stages[index + 1]?.index).replace(/^\*\*/, "").trim();
      const following = Number(stages[index + 1]?.[1]);
      const next = nex != null && index === stages.findIndex(row => Number(row[1]) > nex);
      const progress = reached && nex != null && following > threshold ? Math.min(100, 100 * (nex - threshold) / (following - threshold)) : 0;
      const id = threshold + "_" + index;
      const choice = choices?.[id] ?? "";
      return <details key={stage.index} data-reached={reached} data-next={next} style={{ "--progress": progress + "%" } as CSSProperties}>
        <summary>
          <span>NEX {threshold}%</span>
          <span>{stage[2].replaceAll("**", "")}
            {nex != null && <small>{reached ? <Check size={13} /> : next ? <ArrowRight size={13} /> : <LockKeyhole size={13} />}
              {reached ? "NEX atingido" : (next ? "Próximo · " : "") + "Faltam " + (threshold - nex) + "%"}</small>}
          </span>
          <ChevronDown size={16} />
        </summary>
        <div className="og-stage">
          <Rules text={body} />
          {saveChoice ? <label>Escolha da ficha
            <input key={choice} defaultValue={choice} maxLength={160} placeholder="Registrar escolha"
              onKeyDown={event => { if (event.key === "Enter") event.currentTarget.blur(); }}
              onBlur={event => {
                const value = event.currentTarget.value.trim();
                if (value !== choice) saveChoice(id, value);
              }} />
          </label> : choice && <p>Escolha · {choice}</p>}
        </div>
      </details>;
    })}
  </div>;
}

type PowerProps = {
  art: Art; info: ReturnType<typeof powerInfo>; stats: CastingStats; readOnly?: boolean;
  update?: (patch: Partial<CastingStats>) => void;
  activation?: ReturnType<typeof powerActivation>;
};
type Rolled = ReturnType<typeof rollRitualEffect>;

function PowerDice({ fields, stats, update }: Pick<PowerProps, "stats" | "update"> & { fields: Map<string, string> }) {
  const [results, setResults] = useState<Record<string, Rolled>>({});
  const [applied, setApplied] = useState(0);
  const specs = ["Dano", "Cura"].flatMap(key => {
    const spec = ritualEffectFromField(fields.get(key) ?? "", key === "Cura");
    return spec && parseEffectFormula(spec.formula) ? [{ key, spec }] : [];
  });
  if (!specs.length) return null;
  function roll(which = specs) {
    const rolled: Record<string, Rolled> = {};
    for (const { key, spec } of which) {
      rolled[key] = rollRitualEffect(spec, sides => 1 + Math.floor(Math.random() * sides));
      if (key === "Cura") setApplied(0);
    }
    setResults(previous => ({ ...previous, ...rolled }));
  }
  return <div className="og-power-dice">
    {specs.length > 1 && <button type="button" className="og-both" onClick={() => roll()}><Dices size={16} />Rolar ambos</button>}
    {specs.map(entry => {
      const { key, spec } = entry;
      const result = results[key];
      const heal = key === "Cura";
      const Icon = heal ? HeartPulse : Swords;
      const gain = Math.min(result?.total ?? 0, stats.pvMax - stats.pv);
      const tone = getOrdemElementTone(spec.damageType);
      return <section key={key} className="og-effect-roll og-power-roll" data-heal={heal}
        style={tone ? { "--ordem-element-color": tone.color } as CSSProperties : undefined}>
        <button type="button" onClick={() => roll([entry])}>
          <Icon size={18} />Rolar {heal ? "cura" : "dano"} <b>{spec.formula}</b>
        </button>
        {result && <output>
          <span className="og-pips">
            {result.rolls.map((n, i) => <b key={i} data-max={n === result.faces[i]}>{n}</b>)}
            {!!result.bonus && <span>{result.bonus > 0 ? "+" : ""}{result.bonus}</span>}
          </span>
          <strong>Total {result.total} {result.resource ?? (spec.damageType && "de " + spec.damageType)}</strong>
        </output>}
        {result?.resource === "PV" && update && (applied ? <small>+{applied} PV aplicados</small> :
          <button type="button" disabled={gain <= 0} onClick={() => {
            if (gain <= 0 || applied) return;
            update({ pv: stats.pv + gain });
            setApplied(gain);
          }}>{gain > 0 ? "Aplicar +" + gain + " PV" : "Sem PV a recuperar"}</button>)}
      </section>;
    })}
  </div>;
}

export function OrdemPowerDetails({ art, info, stats, readOnly, update, activation }: PowerProps) {
  const linked = !!activation?.linked;
  const [preview, setPreview] = useState<boolean>();
  const expanded = preview ?? linked;
  const { requirement, body, affinity } = info;
  const fields = new Map(activation?.fields ?? info.fields);
  if (!art.reference && activation && activation.cost > 0 && (fields.has("Execução") || fields.has("Ação") || fields.has("Alcance")))
    fields.set("Custo", activation.cost + (stats.determination ? " PD" : " PE"));
  if (art.branch) fields.set(art.group === "Habilidade de trilha" ? "Trilha" : "Origem / classe", art.branch);
  if (!art.group && art.detail.includes(" · ")) fields.set("Contexto", art.detail.split(" · ").slice(1).join(" · "));
  return <div className="og-power">
    {requirement && <div className="og-requirement"><b>Pré-requisitos</b>{renderCompendiumRuleText(requirement)}</div>}
    {!!fields.size && <dl className="og-ritual-chips">{Array.from(fields, ([label, value]) =>
      <div key={label}><dt>{label}</dt><dd>{renderCompendiumRuleText(value)}</dd></div>)}</dl>}
    {affinity && <div className="og-forms" role="group" aria-label="Comparar poder">
      <button type="button" aria-pressed={!expanded} onClick={() => setPreview(false)}>Normal</button>
      <button type="button" aria-pressed={expanded} onClick={() => setPreview(true)}>Afinidade</button>
    </div>}
    {body && <section className="og-effect"><h3>Efeito</h3><Rules text={body} /></section>}
    {expanded && affinity && <div className="og-requirement">
      <b>{linked ? "Afinidade ativa" : "Prévia · Afinidade da ficha"} · {stats.affinity || "Nenhuma"}</b>
      <Rules text={affinity} />
    </div>}
    {!readOnly && <PowerDice key={JSON.stringify([fields.get("Dano"), fields.get("Cura")])} fields={fields} stats={stats} update={update} />}
  </div>;
}
