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
  subtitle?: string;
  cost?: string;
  dicePool?: string;
  duration?: string;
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

export const powerFamilies = ["Todas", "Disciplinas", "Rituais", "Cerimônias", "Alquimia"] as const;

export function powerFamily(discipline: string) {
  if (/^cerim[oô]nia/i.test(discipline)) return "Cerimônias";
  if (/^alquimia/i.test(discipline)) return "Alquimia";
  if (/^ritua/i.test(discipline)) return "Rituais";
  return "Disciplinas";
}

export function editorialTitle(raw: string) {
  const translations = Array.from(raw.matchAll(/\(\*([^*]+)\*\)/g), match => match[1]);
  return { title: raw.replace(/\s*\(\*[^*]+\*\)/g, "").trim(), subtitle: translations.join(" · ") };
}

function powerFields(description: string) {
  const fields = new Map<string, string>();
  for (const match of description.matchAll(/\*\*([^*]+?):\*\*\s*([\s\S]*?)(?=\s*[-|]?\s*\*\*[^*]+?:\*\*|$)/g)) {
    fields.set(match[1], match[2].trim());
  }
  return fields;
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
        discipline = discipline.replace(/^.*Companion\s*—\s*/i,"").split(/\s*[(—]/)[0].trim();
        name = editorialTitle(name).title.replace(/^Nível\s+\d+\s*—\s*/i,"");
      } else if (official && system === "vtm_v20") {
        name = name.replace(/^.+? \d+: /, "");
      }
      if (official && curatedPowers.some(p => p.name === name && p.discipline === discipline)) continue;
      if (system === "vtm_v5" && !levelText) levelText = discipline.match(/Nível\s+(\d+)/i)?.[1] ?? "";
      const fields = powerFields(system === "vtm_v5" ? item.descricao : "");
      powers.push({ ...entry, name, subtitle: editorialTitle(item.nome).subtitle, discipline, level: Number(levelText.match(/\d+/)?.[0] ?? 1),
        duration: fields.get("Duração"),
        amalgam: fields.get("Amálgama"),
        cost: item.custos.map(c => `${c.quantidade} ${c.recurso}`).join(", ") || fields.get("Custo"),
        dicePool: item.rolagem.formulaDados || (item.rolagem.exigeTeste ?
          [item.rolagem.atributo, item.rolagem.pericia].filter(Boolean).join(" + ") : fields.get("Parada de Dados") ?? fields.get("Parada") ?? "") });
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
