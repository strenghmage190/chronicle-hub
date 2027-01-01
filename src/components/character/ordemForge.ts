import { gearStats, gearSummary, prestige } from "@/lib/compendium/arsenal";
import type { CompendiumItem } from "@/lib/compendium/schema";
import { safeUuid } from "@/lib/utils";
import { fromCatalog, type RecordEntry } from "./ordemAcervo";

export function forgeRecord(item: CompendiumItem): RecordEntry {
  const gear = item.equipamento;
  const fields = gear?.campos ?? {};
  const source = gear && !fields.Espaços?.trim()
    ? { ...item, equipamento: { ...gear, campos: { ...fields, Espaços: "1" } } }
    : item;
  const stats = gearStats(source);
  const formula = stats.formula.replace(/\s/g, "") + (fields["Munição equipada"] === "Explosiva" ? "+2d6" : "");
  const fixed = formula.match(/^(\d+d\d+)([+-]\d{1,3})$/i);
  const entry = fromCatalog({
    ...source,
    ...(source.arma && { arma: { ...source.arma, formula: fixed?.[1] ?? formula } }),
    rolagem: { ...item.rolagem, margemCritico: stats.threshold, multiplicadorCritico: stats.multiplier },
  });
  if (entry.weapon) {
    if (/^[1-9]\d{0,2}$/.test(fields.Pente)) entry.weapon.capacity = Number(fields.Pente);
    if (stats.attack) entry.weapon.attackBonus = stats.attack;
    if (fixed) entry.weapon.damageBonus = Number(fixed[2]);
  }
  const text = [
    gearSummary(source),
    item.arma && !entry.weapon && "Ataque e dano manuais.",
    ...Object.entries(fields).filter(([k, v]) => v && !["Categoria", "Espaços"].includes(k)).map(([k, v]) => k + ": " + v),
    gear?.modificacoes.join(" · "), gear?.maldicoes.join(" · "),
    ...item.modificadores.filter(m => m.alvoTipo !== "resistencia_dano").map(m =>
      [m.alvo || m.alvoTipo, m.valorOuCondicao, m.ativoQuando].join(" · ")),
    entry.text.split("\n").filter(line => line !== (fixed?.[1] ?? formula)).join("\n"),
  ].filter(Boolean).join("\n");
  return { ...entry, id: "manual:" + safeUuid(), book: "Forja", text,
    ...(item.arma && fields.Empunhadura === "Duas mãos" && { hands: 2 }),
    category: prestige[stats.tier] ?? String(stats.tier), spaces: stats.spaces };
}
