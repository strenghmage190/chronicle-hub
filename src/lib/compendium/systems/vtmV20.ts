import { CompendiumItemSchema, slugifyCompendiumId, type CompendiumItem } from "@/lib/compendium/schema";
import {
  V20_BACKGROUND_CATALOG,
  V20_DISCIPLINE_POWERS,
  V20_FLAWS_CATALOG,
  V20_MERITS_CATALOG,
} from "@/lib/compendium/vtm-v20";
import { V20_CLANS } from "@/lib/systems/v20";

export function buildV20OfficialItems(): CompendiumItem[] {
  const items: CompendiumItem[] = [];
  for (const clan of V20_CLANS) {
    items.push(
      CompendiumItemSchema.parse({
        id: `of-vtm_v20-cla-${slugifyCompendiumId(clan.name)}`,
        nome: clan.name,
        sistema: "vtm_v20",
        origem: "oficial",
        categoria: "Clã",
        subcategoria: clan.nickname ?? "",
        icone: "Shield",
        tags: ["Clã", ...(clan.disciplines ?? [])],
        descricao: `Alcunha: ${clan.nickname}. Disciplinas: ${clan.disciplines.join(", ")}. Fraqueza: ${clan.weakness}`,
        livro_fonte: "V20 Core Rulebook",
        pagina: "V20",
      })
    );
  }
  for (const power of V20_DISCIPLINE_POWERS) {
    items.push(
      CompendiumItemSchema.parse({
        id: `of-vtm_v20-disc-${power.id}`,
        nome: `${power.discipline} ${power.level}: ${power.name}`,
        sistema: "vtm_v20",
        origem: "oficial",
        categoria: "Disciplina",
        subcategoria: power.discipline,
        nivelOuCirculo: `Nível ${power.level}`,
        icone: "Flame",
        tags: ["Disciplina", power.discipline],
        descricao: power.summary,
        livro_fonte: "V20 Core Rulebook",
        pagina: power.page ?? "V20",
      })
    );
  }
  for (const background of V20_BACKGROUND_CATALOG) {
    items.push(
      CompendiumItemSchema.parse({
        id: `of-vtm_v20-antecedente-${slugifyCompendiumId(background.name)}`,
        nome: background.name,
        sistema: "vtm_v20",
        origem: "oficial",
        categoria: "Antecedente",
        descricao: background.summary,
        livro_fonte: "V20 Core Rulebook",
        pagina: "V20",
      })
    );
  }
  for (const merit of V20_MERITS_CATALOG) {
    items.push(
      CompendiumItemSchema.parse({
        id: `of-vtm_v20-qual-${slugifyCompendiumId(merit.name)}`,
        nome: merit.name,
        sistema: "vtm_v20",
        origem: "oficial",
        categoria: "Qualidade",
        nivelOuCirculo: `${merit.cost} pt(s)`,
        icone: "Sparkles",
        tags: ["Qualidade"],
        descricao: merit.summary,
        livro_fonte: "V20 Core Rulebook",
        pagina: merit.page ?? "V20",
      })
    );
  }
  for (const flaw of V20_FLAWS_CATALOG) {
    items.push(
      CompendiumItemSchema.parse({
        id: `of-vtm_v20-def-${slugifyCompendiumId(flaw.name)}`,
        nome: flaw.name,
        sistema: "vtm_v20",
        origem: "oficial",
        categoria: "Defeito",
        nivelOuCirculo: `${flaw.cost} pt(s)`,
        icone: "AlertTriangle",
        tags: ["Defeito"],
        descricao: flaw.summary,
        livro_fonte: "V20 Core Rulebook",
        pagina: flaw.page ?? "V20",
      })
    );
  }
  return items;
}
