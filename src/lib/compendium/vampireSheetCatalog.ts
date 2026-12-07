import type { CompendiumItem } from "./schema";
import { V5_ADVANTAGES_CATALOG, V5_DISCIPLINE_POWERS } from "./vtm-v5";
import { V20_BACKGROUND_CATALOG } from "./vtm-v20";
import type { AdvantageType } from "@/lib/v5/types";

interface SheetPower {
  id: string;
  discipline: string;
  level: number;
  name: string;
  summary: string;
  cost?: string;
  dicePool?: string;
  amalgam?: string;
  prerequisite?: string;
  aliases?: readonly string[];
  private?: boolean;
  isHomebrew?: boolean;
}

interface SheetAdvantage {
  id: string;
  name: string;
  type: AdvantageType;
  summary: string;
  minDots: number;
  maxDots: number;
  private?: boolean;
  isHomebrew?: boolean;
}

export function vampireSheetCatalog(system: "vtm_v5" | "vtm_v20", items: CompendiumItem[]) {
  const powers: SheetPower[] = [];
  const advantages: SheetAdvantage[] = [];
  const curatedPowers = system === "vtm_v5" ? V5_DISCIPLINE_POWERS : [];
  const curatedAdvantages: SheetAdvantage[] = system === "vtm_v5" ? V5_ADVANTAGES_CATALOG :
    V20_BACKGROUND_CATALOG.map(b => ({ id: b.name, name: b.name, type: "background",
      minDots: 1, maxDots: 5, summary: b.summary }));

  for (const item of items) {
    const official = item.origem === "oficial";
    const entry = {
      id: item.id,
      name: item.nome,
      summary: item.descricao,
      private: item.isVisibleToPlayers === false,
      isHomebrew: !official,
    };
    if (item.categoria === "Disciplina" || item.categoria.startsWith("Ritual")) {
      let discipline = item.subcategoria || item.categoria;
      let name = item.nome;
      let levelText = item.nivelOuCirculo;
      if (official && system === "vtm_v5") {
        // V5 Discipline powers come from the same catalog as the creation wizard.
        if (item.categoria === "Disciplina") continue;
        const level = levelText.match(/Nível\s+([1-5])/i);
        if (!level) continue;
        levelText = level[1];
        discipline = discipline.split(/\s*[(—]/)[0].trim();
        name = name.split(" (*")[0];
      } else if (official && system === "vtm_v20") {
        name = name.replace(/^.+? \d+: /, "");
      }
      powers.push({ ...entry, name, discipline, level: Number(levelText.match(/\d+/)?.[0] ?? 1),
        cost: item.custos.map(c => `${c.quantidade} ${c.recurso}`).join(", "),
        dicePool: item.rolagem.formulaDados || (item.rolagem.exigeTeste ?
          [item.rolagem.atributo, item.rolagem.pericia].filter(Boolean).join(" + ") : "") });
    } else {
      let type: AdvantageType;
      if (item.categoria === "Qualidade") type = "merit";
      else if (item.categoria === "Defeito") type = "flaw";
      else if (item.categoria.startsWith("Antecedente")) {
        if (official && item.nome.startsWith("Defeito")) type = "flaw";
        else if (official && item.subcategoria.startsWith("Méritos")) type = "merit";
        else type = /loresheet/i.test(item.subcategoria) ? "loresheet" : "background";
      } else continue;
      const name = official ? item.nome.replace(/^Defeito — /, "").split(" (*")[0] : item.nome;
      if (official && curatedAdvantages.some(a => a.name === name && a.type === type)) continue;
      const dots = Number(item.nivelOuCirculo.match(/\d+/)?.[0] ?? item.nome.match(/•+/)?.[0].length ?? 1);
      advantages.push({ ...entry, name, type, minDots: dots, maxDots: dots });
    }
  }
  return { powers: powers.concat(curatedPowers), advantages: advantages.concat(curatedAdvantages) };
}
