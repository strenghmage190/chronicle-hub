import { Fragment } from "react";
import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import { ordemRitualFromCompendium } from "@/lib/compendium/ordemElement";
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

const modifierTiming = { equipado: "Equipado", ativo: "Ativo", sempre: "Sempre" };

// Mantém frases como “ignora 10 de RD” no contexto da regra.
const amount = String.raw`[+-]?\d+(?:d\d+(?:\s*[+-]\s*\d+)?|[.,]\d+)?%?`;
const resources = [
  "RD", "PE", "PD", "PV", "PS", "XP", "PM", "FdV", "SAN", "BR", "Mana", "Essência",
  "Força de Vontade", "Fome", "Vitalidade", "Sangue", "Sanidade", "Espiritualidade",
  "Determinação", "Assimilação", "Saúde", "Estresse", "dados? de Empenho", "cura", "resistência a dano",
].join("|");
const resourceAmount = String.raw`(?<![\p{L}\p{N}])${amount}\s*(?:de\s+)?(?:pontos?\s+de\s+)?(?:${resources})\b`;
const ruleValuePatterns = [
  resourceAmount,
  String.raw`(?<![\p{L}\p{N}])[+−-]\d+%?(?![\p{L}\p{N}])`,
  String.raw`(?<=\b(?:RD|DT(?: do Ritual)?|Cura|Custo)\s*:\s*)${amount}(?![\p{L}\p{N}])`,
  String.raw`(?<=\b(?:cura|recupera|restaura|gasta|custa|consome)\s+)${amount}(?![\p{L}\p{N}])`,
  String.raw`\b\d+d\d+(?:\s*[+-]\s*\d+)?\b`,
];
const ruleValues = new RegExp(`(${ruleValuePatterns.join("|")})`, "giu");

export function renderCompendiumRuleText(text: string, assimilation = false) {
  return text.split(ruleValues).map((part, index) => {
    if (index % 2 === 1) {
      return (
        <strong key={index} className="font-mono-num rounded-sm bg-[var(--text-primary)]/10 px-0.5 font-bold text-[var(--text-primary)]">
          {part}
        </strong>
      );
    }
    return assimilation && part ? <Fragment key={index}><AssimilationRuleText text={part} /></Fragment> : part;
  });
}

function descriptionField(description: string, label: string) {
  const match = description.match(new RegExp(`(?:^|[\\n|·])\\s*(?:[-*]\\s+)?(?:${label})\\s*:[ \t]*([^\\n|·]+)`, "i"));
  return match?.[1].trim();
}

export function CompendiumMechanics({ item, ritualDt }: { item: CompendiumItem; ritualDt?: number }) {
  const roll = item.rolagem;
  const resistance = roll.resistencia;
  const text = stripMarkdown(item.descricao);
  const description = item.descricao.replace(/\*\*|__/g, "");
  const field = (label: string) => descriptionField(description, label);
  const isRitual = item.sistema === "ordem_paranormal" && /ritual/i.test(item.categoria);
  const ritual = isRitual ? ordemRitualFromCompendium(item) : undefined;
  const dt = resistance?.habilitado ? resistance.dtValorOuFormula : ritualDt ?? field("DT(?: do Ritual)?");
  const cost = item.custos
    .map((c) => `${c.quantidade} ${c.recurso} por ${c.porUsoOuTurno}`)
    .join(", ");
  const describedCost = field("Custo(?: Místico)?")
    || text.match(/^(?:Gasta|Custa|Consome)\s+([+-]?\d+\s+(?:PE|PD|PM|XP))\b/i)?.[1]
    || text.match(/Custo:\s*([^.\n]+)/i)?.[1];
  const test = [roll.atributo, roll.pericia, roll.formulaDados]
    .filter(Boolean)
    .join(" + ");
  const rows = [
    [
      "Execução",
      field("Execução") || ritual?.execution || (item.origem === "homebrew" ? actions[item.acao] : undefined),
    ],
    ["Alcance", item.alcance.trim() || field("Alcance")],
    ["Alvo / Área", item.alvoOuArea.trim() || field("Alvo / Área|Alvos?|Área") || ritual?.target],
    ["Duração", item.duracao.trim() || field("Duração") || ritual?.duration],
    [
      "Resistência",
      resistance?.habilitado === false
        ? undefined
        : resistance?.atributoOuPericia || field("Resistência") || ritual?.resistance,
    ],
    [isRitual ? "DT do Ritual" : "DT", dt == null ? undefined : String(dt)],
    ["Pré-requisitos", stripMarkdown(item.prerequisitos) || field("Pré[- ]?requisitos?|Requisitos?")],
    ["Custo", cost || describedCost],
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
    ...item.modificadores
      .filter((modifier) => modifier.alvoTipo === "resistencia_dano")
      .map((modifier) => [
        "RD",
        [modifier.valorOuCondicao, modifier.alvo, modifierTiming[modifier.ativoQuando]].filter(Boolean).join(" · "),
      ]),
  ].filter(([, value]) => value);
  return rows.length ? (
    <dl className="grid grid-cols-2 gap-1.5">
      {rows.map(([label, value], i) => (
        <div
          key={i}
          className="min-w-0 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1.5"
        >
          <dt className="text-xs text-[var(--text-secondary)]">{label}</dt>
          <dd className="wrap-anywhere text-sm font-semibold text-[var(--text-primary)]">{value}</dd>
        </div>
      ))}
    </dl>
  ) : null;
}
