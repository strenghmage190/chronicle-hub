import type { CompendiumItem } from "./schema";
import { V5_ADVANTAGES_CATALOG, V5_DISCIPLINE_POWERS } from "./vtm-v5";
import { V20_BACKGROUND_CATALOG } from "./vtm-v20";
import type { AdvantageType } from "@/lib/v5/types";
import { V5_DISCIPLINES } from "@/lib/v5/constants";
import { parseVampireCategory, powerFamily, type PowerFamily } from "./vampirePowerCategory";

export interface SheetPower {
  family: PowerFamily;
  section: string;
  sectionEn?: string;
  titleEn?: string;
  qualifier?: string;
  source?: string;
  originalName?: string;
  id: string;
  discipline: string;
  level: number | null;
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
    if (item.categoria === "Disciplina" || /^(Ritual|Cerimônia|Alquimia)/.test(item.categoria)) {
      const raw = item.subcategoria || item.categoria;
      const parsed = parseVampireCategory(raw);
      const family = powerFamily(system, item.categoria, raw);
      const itemTitle = official && system === "vtm_v20" ? item.nome.replace(/^.+? \d+: /, "") : item.nome;
      const title = parseVampireCategory(itemTitle.replace(/^Nível\s+\d+\s+—\s+/i, ""));
      // These imported supplements put the Portuguese translation after the original title.
      const translatedSupplement = official && system === "vtm_v5" && title.titleEn &&
        /Cultos \(V5 Cults of the Blood Gods\)|V5 The Fall of London/.test(raw);
      const name = translatedSupplement ? title.titleEn : title.titlePt;
      const titleEn = translatedSupplement ? title.titlePt : title.titleEn;
      const supplemental = official && parsed.category.startsWith("Poderes Adicionais");
      const discipline = system === "vtm_v5" && official && family === "Rituais" ? "Feitiçaria de Sangue"
        : system === "vtm_v5" && official && family === "Cerimônias" ? "Oblívio"
        : supplemental ? V5_DISCIPLINES.find(d => parsed.titlePt.split(" — ").includes(d)) || parsed.category
        : parsed.category;
      const explicitLevel = item.nivelOuCirculo.match(/\d+/)?.[0];
      const level = explicitLevel ? Number(explicitLevel) : parsed.level ?? parseVampireCategory(item.nome).level ?? (official ? null : 1);
      const curated = official ? curatedPowers.find(p => item.id === "of-vtm_v5-" + p.id) : undefined;
      const fields = powerFields(item.descricao);
      powers.push({
        ...entry, name, originalName: item.nome, titleEn, qualifier: title.qualifier, family, discipline, level,
        section: supplemental ? discipline : parsed.section, sectionEn: family === "Rituais" && parsed.category.startsWith("Cerimônias") ? undefined : parsed.titleEn,
        source: item.livro_fonte, duration: fields.get("Duração"),
        cost: item.custos.map(c => `${c.quantidade} ${c.recurso}`).join(", "),
        dicePool: item.rolagem.formulaDados || (item.rolagem.exigeTeste ?
          [item.rolagem.atributo, item.rolagem.pericia].filter(Boolean).join(" + ") : ""),
        ...(curated && { ...curated, family: powerFamily(system,"Disciplina",curated.discipline), section: supplemental ? curated.discipline : parsed.section }),
      });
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
  const existing = new Set(powers.map(p => p.id));
  for (const power of curatedPowers) {
    if (existing.has(power.id)) continue;
    powers.push({ ...power, family: powerFamily(system, "Disciplina", power.discipline), section: power.discipline });
  }
  return { powers, advantages: advantages.concat(curatedAdvantages) };
}
