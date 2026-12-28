import { renderCompendiumRuleText } from "@/components/compendium/CompendiumMechanics";
import { OrdemRitualDescription } from "@/components/character/OrdemRitualDescription";
import type { Art, RitualFacts, conjure } from "./ordemCasting";
import { RollStage } from "./OrdemRollModal";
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

export function OrdemRitualOverview({ art, index, cost }: { art: Art; index: number; cost: string }) {
  const form = art.forms[index];
  const facts = { ...art.facts, ...form.facts };
  const base = { ...art.facts, ...art.forms[0].facts };
  const rows = [["range", "Alcance", facts.range], ["cost", "Custo", cost], ...fields.map(([key, label]) =>
    [key, label, facts[key]],
  )];
  return (
    <div className="og-overview">
      <dl className="og-facts">
        {rows.map(([key, label, value]) => value && (
          <div key={key} data-changed={index > 0 && (key === "cost" ? form.cost !== art.forms[0].cost : value !== base[key as keyof RitualFacts])}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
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

export function OrdemConjurationResult({ edition, receipt, completedLabel }: {
  edition: Edition;
  receipt: ReturnType<typeof conjure>;
  completedLabel: string;
}) {
  const { test, effect, expenses } = receipt;
  return (
    <section className="og-result" data-failure={receipt.failure}>
      <div className="og-result-heading">
        <h3>{test?.result.outcome ?? completedLabel}</h3>
        {test && <span>Ocultismo</span>}
      </div>
      {test && <>
        <dl className="og-facts og-result-numbers">
          <div><dt>Total</dt><dd className="font-mono-num">{test.result.total}</dd></div>
          <div><dt>DT de conjuração</dt><dd className="font-mono-num">{test.dt}</dd></div>
        </dl>
        <RollStage edition={edition} attr={edition === "vigilia" ? "men" : "int"} faces={test.faces}
          rolls={test.rolls} result={test.result} compact />
        <p className="sr-only">
          Dados {test.rolls.join(", ")}. {test.result.keptIndex === null
            ? "Os dois dados entram no total." : `Dado usado: ${test.rolls[test.result.keptIndex]}.`}
        </p>
        {!!test.bonus && <p className="og-roll-bonus"><strong className="font-mono-num">{test.bonus > 0 ? "+" : "−"}{Math.abs(test.bonus)}</strong> de Ocultismo</p>}
      </>}
      {!!expenses.length && <dl className="og-consequences">
        {expenses.map(({ resource, amount }) => (
          <div key={resource}>
            <dt>{resource === "PE" || resource === "PD" ? "Custo" : "Perda"}</dt>
            <dd className="font-mono-num">{amount} {resource}</dd>
          </div>
        ))}
      </dl>}
      {effect && <div className="og-result-effect">
        <RollStage edition={edition} attr={edition === "vigilia" ? "men" : "int"} faces={effect.faces}
          rolls={effect.rolls} result={{ total: effect.total, keptIndex: null }} compact />
        <p>{effect.text}</p>
      </div>}
    </section>
  );
}
