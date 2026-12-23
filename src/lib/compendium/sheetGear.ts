import { capacity, charges } from "./forgeEffects";
import { curseElement } from "./ordemGear";
import type { CampaignSystem } from "@/lib/systems/types";
import { forgeItem, gearKind, gearStats, prestige } from "./arsenal";
import {
  CompendiumItemSchema,
  slugifyCompendiumId,
  type CompendiumItem,
} from "./schema";

export interface GearRow extends Record<string, unknown> {
  id: string | number;
  name: string;
}
export function inventoryPath(system: CampaignSystem) {
  if (system === "ordem_paranormal") return "systemData.ordemInventory";
  if (system === "assimilacao") return "systemData.equipment";
  if (system === "beyonders") return "agent.character.inventory.items";
  return "inventory";
}
export function inventoryRows(
  system: CampaignSystem,
  get: (path: string) => unknown,
): GearRow[] {
  const rows = get(inventoryPath(system));
  if (Array.isArray(rows) && (system !== "ordem_paranormal" || rows.length))
    return rows;
  const fallback = get(
    system === "beyonders" ? "agent.inventory" : "inventory",
  );
  if (system === "ordem_paranormal" && Array.isArray(fallback))
    return fallback.map((row) => ({
      prestigeCategory: "0",
      spaces: 1,
      ...row,
    }));
  return system === "beyonders" && Array.isArray(fallback) ? fallback : [];
}
export function fromGearRow(
  system: CampaignSystem,
  row: GearRow,
): CompendiumItem {
  const saved = CompendiumItemSchema.safeParse(row.perfilArsenal);
  const native = row.weaponData as Record<string, unknown> | undefined;
  const inferred =
    /arma|weapon/i.test(String(row.category)) || native
      ? "Arma"
      : /proteção|armadura|escudo/i.test(String(row.category))
        ? "Proteção"
        : "Item";
  const item = saved.success ? saved.data : forgeItem(system, inferred);
  item.id = String(row.id);
  item.nome = row.name;
  item.descricao = String(row.notes ?? row.description ?? item.descricao);
  const gear = (item.equipamento ??= {
    campos: {},
    modificacoes: [],
    maldicoes: [],
  });
  if (system === "assimilacao") {
    if (!saved.success && Array.isArray((row.perfilArsenal as { tags?: unknown })?.tags))
      item.tags = (row.perfilArsenal as { tags: unknown[] }).tags.filter(
        (t): t is string => typeof t === "string",
      );
    if (typeof row.uses === "number") {
      gear.campos["Cargas restantes"] = String(row.uses);
      if (capacity(item) === null)
        gear.campos["Carga máxima"] = String(row.maxUses ?? Math.max(1, row.uses));
    }
    if (typeof row.grade === "number") gear.campos["Grau de conservação"] = String(row.grade);
    if (typeof row.wear === "number") gear.campos["Desgaste acumulado"] = String(row.wear);
  }
  if (row.quality) gear.campos.Durabilidade = String(row.quality);
  if (!saved.success && row.prestigeCategory)
    gear.campos.Categoria = String(row.prestigeCategory);
  if (!saved.success && row.spaces !== undefined)
    gear.campos.Espaços = String(row.spaces);
  if (native && item.arma) {
    item.arma.formula = String(native.damageFormula || item.arma.formula);
    item.rolagem.atributo = String(native.attribute || item.rolagem.atributo);
    item.rolagem.pericia = String(native.skill || item.rolagem.pericia);
    item.rolagem.bonusFixo = Number(
      native.bonusAttack ?? item.rolagem.bonusFixo,
    );
    item.alcance = String(native.range ?? item.alcance);
    if (native.maxAmmo) gear.campos.Pente = String(native.maxAmmo);
    if (native.ammo !== undefined)
      gear.campos["Munição atual"] = String(native.ammo);
  }
  return item;
}

export function toGearRow(
  item: CompendiumItem,
  id: string | number,
  old?: GearRow,
): GearRow {
  const f = item.equipamento?.campos ?? {},
    stats = gearStats(item);
  const row: GearRow = { ...old, id, name: item.nome, perfilArsenal: item };
  if (item.sistema === "beyonders") {
    Object.assign(row, {
      category: gearKind(item) === "Proteção" ? "Armadura" : item.categoria,
      description: item.descricao,
      quantity: old?.quantity ?? 1,
      imageUrl: item.imagemUrl,
      peso: Number(f.Espaços || 0),
      na: Number(f["Nível de acesso"] || 0),
    });
    if (item.arma)
      row.weaponData = {
        ...(old?.weaponData as object),
        damageFormula: stats.formula,
        skill: item.rolagem.pericia,
        attribute: slugifyCompendiumId(item.rolagem.atributo),
        secondaryAttribute: f["Atributo secundário"] || "",
        quality: f.Qualidade || "Comum",
        bonusAttack: item.rolagem.bonusFixo,
        range: item.alcance,
        specialQualities: item.tags.join(", "),
        enhancements: "",
        ammo: Number(f["Munição atual"] ?? f.Pente ?? 0),
        maxAmmo: Number(f.Pente || 0),
      };
    else delete row.weaponData;
    if (f.Absorção) row.armorBonus = Number(f.Absorção);
  } else {
    Object.assign(row, {
      category: item.categoria,
      quantity: Number(f.Quantidade ?? old?.quantity ?? 1),
      notes: item.descricao,
    });
    if (item.sistema === "ordem_paranormal")
      Object.assign(row, {
        prestigeCategory: prestige[stats.tier] ?? "IV",
        spaces: stats.spaces,
        curseElement: curseElement(item.equipamento?.maldicoes[0] ?? "") || f.Elemento || "",
      });
    if (item.sistema === "assimilacao") {
      row.quality = f.Durabilidade || "Intacto";
      const max = capacity(item);
      if (max !== null) {
        row.uses = Math.min(max, charges(item));
        row.maxUses = max;
      }
      if (f["Grau de conservação"] !== undefined) {
        row.grade = Number(f["Grau de conservação"]);
        row.wear = Number(f["Desgaste acumulado"] || 0);
        if (typeof old?.bonuses === "number")
          row.bonuses = Math.min(old.bonuses, Math.max(0, Number(row.grade) - 3));
      }
    }
  }
  return row;
}

export const artifactPath = "agent.character.inventory.artifacts";
export function artifactRows(get: (path: string) => unknown): GearRow[] {
  const rows = get(artifactPath) ?? get("agent.artifacts");
  return Array.isArray(rows) ? rows : [];
}
export function fromArtifactRow(row: GearRow): CompendiumItem {
  const item = fromGearRow("beyonders", row);
  item.id = "artifact-" + row.id;
  Object.assign(item.equipamento!.campos, {
    Classe: "Artefato Selado",
    Selado: row.selado === false ? "Não" : "Sim",
    Afinidade: String(row.afinidade ?? ""),
    Grau: String(row.grau ?? 3),
    "Poder contido": String(row.poderContido ?? ""),
    "Preço vivo": String(row.maldicao ?? ""),
    Selamento: String(row.ritualSelamento ?? ""),
  });
  return item;
}
export function toArtifactRow(
  item: CompendiumItem,
  id: number | string,
  old?: GearRow,
): GearRow {
  const f = item.equipamento!.campos;
  return {
    ...old,
    id,
    name: item.nome,
    grau: Number(f.Grau ?? 3),
    poderContido: f["Poder contido"] ?? "",
    maldicao: f["Preço vivo"] ?? "",
    ritualSelamento: f.Selamento ?? "",
    afinidade: f.Afinidade ?? old?.afinidade ?? "",
    imageUrl: item.imagemUrl,
    selado: f.Selado ? f.Selado === "Sim" : (old?.selado ?? true),
    perfilArsenal: item,
  };
}
