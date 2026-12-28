import { useState } from "react";
import { ChevronDown, LockKeyhole, Check } from "lucide-react";
import { renderCompendiumRuleText } from "@/components/compendium/CompendiumMechanics";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { parseEffectFormula, ritualEffectFromField, rollRitualEffect } from "@/lib/systems/ordemRitualEffects";
import type { Art, CastingStats } from "./ordemCasting";

function Rules({ text }: { text: string }) {
  return <MarkdownContent content={text} renderText={renderCompendiumRuleText} />;
}

export function OrdemPath({ text, nex }: { text: string; nex?: number }) {
  const stages = [...text.matchAll(/^[ \t]*(?:\*\*)?NEX\s*(\d{1,3})\s*%\s*[-–—:]\s*([^\n.]+)\.?/gim)];
  if (!stages.length) return <Rules text={text} />;
  const intro = text.slice(0, stages[0].index).trim();
  return <div className="og-path">
    {intro && <Rules text={intro} />}
    {stages.map((stage, index) => {
      const threshold = Number(stage[1]);
      const reached = nex == null ? undefined : nex >= threshold;
      const body = text.slice(stage.index + stage[0].length, stages[index + 1]?.index).replace(/^\*\*/, "").trim();
      return <details key={stage.index} data-reached={reached}>
        <summary>
          <span>NEX {threshold}%</span>
          <span>{stage[2].replaceAll("**", "")}
            {nex != null && <small>{reached ? <Check size={13} /> : <LockKeyhole size={13} />}
              {reached ? "NEX atingido" : "Faltam " + (threshold - nex) + "%"}</small>}
          </span>
          <ChevronDown size={16} />
        </summary>
        <Rules text={body} />
      </details>;
    })}
  </div>;
}

export function powerInfo(text: string) {
  const fields = new Map<string, string>();
  const parts = text.split(/^\s*(?:\*\*)?Afinidade\s*:(?:\*\*)?\s*/im);
  const body = parts.shift()!.split("\n").filter(line => {
    const match = /^(Pré[- ]?requisitos?|Custo|Execução|Ativação|Alcance|Alvo \/ Área|Duração|Resistência|Dano|Cura|RD|Trilha|Frequência):\s*(.+)$/i.exec(line.trim());
    if (!match) return true;
    const key = match[1].toLowerCase();
    const label = key.startsWith("pré") ? "Pré-requisitos" : key === "rd" ? "RD" : key[0].toUpperCase() + key.slice(1);
    const value = match[2].trim().replace(/\.$/, "");
    const prior = fields.get(label);
    fields.set(label, prior && prior !== value ? prior + " · " + value : value);
    return false;
  }).join("\n").trim();
  const requirement = fields.get("Pré-requisitos");
  fields.delete("Pré-requisitos");
  const cost = fields.get("Custo") ?? body.match(/\b(?:gastar?|gaste|custa|consome)\s+(\d+\s*(?:PE|PD|SAN|PV))\b/i)?.[1];
  fields.delete("Custo");
  return { fields, requirement, body, cost, affinity: parts.join("\nAfinidade: ").trim() };
}

function PowerDice({ value, heal }: { value: string; heal: boolean }) {
  const [result, setResult] = useState<ReturnType<typeof rollRitualEffect>>();
  const spec = ritualEffectFromField(value, heal);
  if (!spec || !parseEffectFormula(spec.formula)) return null;
  return <div className="og-power-roll">
    <button type="button" className="og-repeat" onClick={() => setResult(rollRitualEffect(spec, sides => 1 + Math.floor(Math.random() * sides)))}>
      Rolar {heal ? "cura" : "dano"} · {spec.formula}
    </button>
    {result && <output className="og-pips">
      {result.rolls.map((n, i) => <b key={i} data-max={n === result.faces[i]}>{n}</b>)}
      {!!result.bonus && <span>{result.bonus > 0 ? "+" : ""}{result.bonus}</span>}
      <strong>Total {result.total} {result.resource}</strong>
    </output>}
  </div>;
}

export function OrdemPowerDetails({ art, info, stats, readOnly }: {
  art: Art; info: ReturnType<typeof powerInfo>; stats: CastingStats; readOnly?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const { requirement, body, affinity } = info;
  const fields = new Map(info.fields);
  if (art.branch) fields.set(art.group === "Habilidade de trilha" ? "Trilha" : "Origem / classe", art.branch);
  if (art.once) fields.set("Frequência", "Uma vez por " + art.once);
  if (!art.group && art.detail.includes(" · ")) fields.set("Contexto", art.detail.split(" · ").slice(1).join(" · "));
  return <div className="og-power">
    {requirement && <div className="og-requirement"><b>Pré-requisitos</b>{renderCompendiumRuleText(requirement)}</div>}
    {!!fields.size && <dl className="og-ritual-chips">{Array.from(fields, ([label, value]) =>
      <div key={label}><dt>{label}</dt><dd>{renderCompendiumRuleText(value)}</dd></div>)}</dl>}
    {affinity && <div className="og-forms" role="group" aria-label="Comparar poder">
      <button type="button" aria-pressed={!expanded} onClick={() => setExpanded(false)}>Normal</button>
      <button type="button" aria-pressed={expanded} onClick={() => setExpanded(true)}>Afinidade</button>
    </div>}
    {expanded && affinity && <div className="og-requirement">
      <b>Afinidade da ficha · {stats.affinity || "Nenhuma"}</b>
      <Rules text={affinity} />
      {!art.reference && <small>Comparação · A ativação usa o efeito normal.</small>}
    </div>}
    {!readOnly && ["Dano", "Cura"].map(key => {
      const value = fields.get(key);
      return value && <PowerDice key={key + value} value={value} heal={key === "Cura"} />;
    })}
    {body && <section className="og-effect"><h3>{expanded ? "Efeito normal" : "Efeito"}</h3><Rules text={body} /></section>}
  </div>;
}
