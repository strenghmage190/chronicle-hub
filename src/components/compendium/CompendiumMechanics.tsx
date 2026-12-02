import type { CompendiumItem } from "@/lib/compendium/schema";
import { stripMarkdown } from "@/lib/markdown";

const actions = {
  padrao: "Padrão",
  movimento: "Movimento",
  completa: "Completa",
  livre: "Livre",
  reacao: "Reação",
  passivo: "Passivo",
};

export function CompendiumMechanics({ item }: { item: CompendiumItem }) {
  const roll = item.rolagem;
  const resistance = roll.resistencia;
  const text = stripMarkdown(item.descricao);
  const cost = item.custos
    .map((c) => `${c.quantidade} ${c.recurso} por ${c.porUsoOuTurno}`)
    .join(", ");
  const test = [roll.atributo, roll.pericia, roll.formulaDados]
    .filter(Boolean)
    .join(" + ");
  const rows = [
    [
      "Execução",
      item.origem === "homebrew"
        ? actions[item.acao]
        : text.match(/Execução:\s*([^.\n]+)/i)?.[1],
    ],
    ["Custos", cost || text.match(/Custo:\s*([^.\n]+)/i)?.[1]],
    [
      "Teste / fórmula",
      roll.exigeTeste
        ? [test || "Livre", roll.bonusFixo ? String(roll.bonusFixo) : ""]
            .filter(Boolean)
            .join(" + ")
        : text.match(/Parada:\s*([^.\n]+)/i)?.[1],
    ],
    ...item.instanciasDanoCura.map((i) => [
      i.tipoInstancia === "cura" ? "Cura" : "Dano",
      i.formula + " · " + i.tipoDano,
    ]),
    [
      "Resistência",
      resistance?.habilitado &&
        [
          resistance.atributoOuPericia,
          "DT " + resistance.dtValorOuFormula,
        ].join(" · "),
    ],
  ].filter(([, value]) => value);
  return rows.length ? (
    <dl className="flex flex-wrap gap-2">
      {rows.map(([label, value], i) => (
        <div
          key={i}
          className="border-l-2 border-[var(--accent-muted)] bg-black/20 px-3 py-2"
        >
          <dt className="text-xs text-[var(--text-secondary)]">{label}</dt>
          <dd className="text-sm">{value}</dd>
        </div>
      ))}
    </dl>
  ) : null;
}
