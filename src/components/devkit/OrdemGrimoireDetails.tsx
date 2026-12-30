import { renderCompendiumRuleText } from "@/components/compendium/CompendiumMechanics";
import { OrdemRitualDescription } from "@/components/character/OrdemRitualDescription";
import type { Art, RitualFacts, conjure } from "./ordemCasting";
import type { BonusSource } from "./ordemBonuses";
import { marginLabel, RollStage } from "./OrdemRollModal";
import type { Edition } from "./ordemRoll";

const fields = [
  ["execution", "Execução"],
  ["target", "Alvo / Área"],
  ["duration", "Duração"],
  ["resistance", "Resistência"],
  ["damage", "Dano"],
  ["healing", "Recuperação"],
  ["reduction", "RD"],
] satisfies ReadonlyArray<readonly [keyof RitualFacts, string]>;

export function OrdemRitualOverview({ art, index }: { art: Art; index: number }) {
  const form = art.forms[index];
  const facts = { ...art.facts, ...form.facts };
  const base = { ...art.facts, ...art.forms[0].facts };
  const rows = [["range", "Alcance"], ...fields] as const;
  return (
    <div className="og-overview">
      {rows.some(([key]) => facts[key]) && <dl className="og-ritual-chips">
        {rows.map(([key, label]) => facts[key] && (
          <div key={key} data-changed={index > 0 && facts[key] !== base[key]}>
            <dt>{label}</dt>
            <dd>{facts[key]}</dd>
          </div>
        ))}
      </dl>}
      <section className="og-effect">
        <h3>Efeito</h3>
        <OrdemRitualDescription text={form.text || "Sem descrição cadastrada."} />
        {index > 0 && form.reference && art.forms[0].text && (
          <details>
            <summary>Efeito base</summary>
            <OrdemRitualDescription text={art.forms[0].text} />
          </details>
        )}
      </section>
    </div>
  );
}

export type ConjurationBalance = { before: number; after: number; resource: "PE" | "PD" };

export function OrdemCostBadge({ label, cost, balance }: { label: string; cost: string; balance: string }) {
  return (
    <div className="og-cost-status">
      <span className="og-cost-badge"><small>{label}</small><b className="font-mono-num">{cost}</b></span>
      <span className="og-balance">Saldo <b className="font-mono-num">{balance}</b></span>
    </div>
  );
}

export function OrdemConjurationResult({ sources, onTotal, studyElement, edition, receipt, completedLabel, balance, ritualDt, repeat, applyHealing }: {
  sources?: BonusSource[];
  onTotal?: () => void;
  studyElement?: string;
  repeat?: () => void;
  applyHealing?: () => void;
  ritualDt?: number;
  edition: Edition;
  receipt: ReturnType<typeof conjure>;
  completedLabel: string;
  balance?: ConjurationBalance;
}) {
  const { test, effect, expenses } = receipt;
  const powerCost = expenses.find(({ resource }) => resource === "PE" || resource === "PD");
  const losses = balance ? expenses.filter(expense => expense !== powerCost) : expenses;
  return (
    <section className="og-result" data-failure={receipt.failure}>
      <div className="og-result-heading" data-pending={!!onTotal}>
        <h3>{test?.result.outcome ?? completedLabel}</h3>
        {test && <span>Ocultismo · {marginLabel(test.result.total, test.dt)}</span>}
      </div>
      {balance && <OrdemCostBadge label="Custo pago" cost={`${powerCost?.amount ?? 0} ${balance.resource}`}
        balance={`${balance.before} → ${balance.after} ${balance.resource}`} />}
      {test && <>
        <div className="or-check-dice">
          <RollStage sources={sources} onTotal={onTotal} studyElement={studyElement} edition={edition} attr={edition === "vigilia" ? "men" : "int"} faces={test.faces}
            rolls={test.rolls} result={test.result} compact faceted />
          {!studyElement && !!test.bonus && <span className="or-bonus font-mono-num">{test.bonus > 0 ? "+" : "−"}{Math.abs(test.bonus)} <small>Bônus</small></span>}
        </div>
        <dl className="og-facts og-result-numbers" data-pending={!!onTotal}>
          <div><dt>Total</dt><dd className="font-mono-num">{test.result.total}</dd></div>
          <div><dt>DT de conjuração</dt><dd className="font-mono-num">{test.dt}</dd></div>
        </dl>
        <p className="sr-only">
          Dados {test.rolls.join(", ")}. {test.result.keptIndex === null
            ? "Os dois dados entram no total." : `Dado usado: ${test.rolls[test.result.keptIndex]}.`}
        </p>
      </>}
      {test && receipt.failure && balance?.resource === "PE" ? <strong className="og-alert">
        {test.dt - test.result.total >= 5 ? "Falha por 5+" : "Ritual conjurado"}
        {losses.map(item => " · −" + item.amount + " " + item.resource)}
      </strong> : !!losses.length && <dl className="og-consequences">
        {losses.map(({ resource, amount }) => (
          <div key={resource}><dt>Custo</dt><dd className="font-mono-num">{amount} {resource}</dd></div>
        ))}
      </dl>}
      {test && receipt.effects.map((item, i) => (
        <section className="og-effect-roll" key={i} data-heal={!!item.resource}>
          <h4>{item.label} <strong className="font-mono-num">{item.resource && "+"}{item.total}</strong></h4>
          <div className="og-pips">
            <span>{item.spec.formula}</span>
            {item.rolls.map((n, j) => <b key={j} title={"d" + item.faces[j]} data-max={n === item.faces[j]}>{n}</b>)}
            {!!item.bonus && <strong>{item.bonus > 0 ? "+" : "−"}{Math.abs(item.bonus)}</strong>}
          </div>
          {item.half != null && <p>Se resistir{ritualDt != null && " (DT " + ritualDt + ")"} · {item.half} de dano (metade)</p>}
          {item.drain != null && <p>Cura de metade do dano causado · até +{item.drain} PV</p>}
          {item.resource === "PV" && receipt.patch.pv != null && <p>Aplicado na ficha · +{receipt.restored} PV · {receipt.patch.pv} atuais</p>}
        </section>
      ))}
      {applyHealing && <button className="og-repeat" type="button" onClick={applyHealing}>Aplicar cura em mim</button>}
      {repeat && <button className="og-repeat" type="button" onClick={repeat}>Rolar efeito novamente · sem custo de conjuração</button>}
      {!test && effect && <div className="og-result-effect">
        <RollStage edition={edition} attr={edition === "vigilia" ? "men" : "int"} faces={effect.faces}
          rolls={effect.rolls} result={{ total: effect.total, keptIndex: null }} compact faceted />
        <p>{effect.text}</p>
      </div>}
    </section>
  );
}
