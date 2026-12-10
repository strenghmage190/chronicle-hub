import { createWeapon } from "./weapons";
import type { CompendiumItem } from "./schema";
import type { CampaignSystem } from "@/lib/systems/types";

export type GearKind = "Arma" | "Proteção" | "Item";
export const gearKinds: GearKind[] = ["Arma", "Proteção", "Item"];
export const wear = ["Intacto", "Desgastado", "Danificado", "Quebrado"];
export const modifications = ["Certeira", "Cruel", "Discreta", "Perigosa", "Tática", "Calibre Grosso", "Mira Laser", "Silenciador", "Alongada", "Automática"];
export const elements = ["Sangue", "Morte", "Conhecimento", "Energia"];
export const prestige = ["0", "I", "II", "III", "IV"];
export function gearKind(item: CompendiumItem): GearKind | null {
  if (item.arma || item.categoria === "Arma") return "Arma";
  if (/proteção|armadura|blindagem|escudo/i.test(item.categoria)) return "Proteção";
  if (/item|equipamento|artefato|consumível|relíquia|munição/i.test(item.categoria)) return "Item";
  return null;
}

type Fields = Record<string, string[] | null>;
export function gearFields(system: CampaignSystem, kind: GearKind): Fields {
  const weapon = kind === "Arma", armor = kind === "Proteção";
  switch (system) {
    case "vtm_v5": return weapon ? {
      Classe: ["Branca", "Fogo", "Arremesso", "Improvisada"],
      Ocultabilidade: ["Bolso", "Casaco", "Sobretudo", "Impossível ocultar"],
      "Risco à Máscara": ["Discreto", "Atenção Policial", "Alerta da SI"], Pente: null,
    } : armor ? {Armadura: null} : {Classe: ["Tecnologia & Máscara", "Oculto / Ritualístico", "Bolsa de Sangue", "Relíquia Mortal"]};
    case "vtm_v20": return weapon ? {
      Classe: ["Branca", "Fogo", "Arremesso"], Dificuldade: ["4","5","6","7","8","9"],
      Ocultabilidade: ["B","J","S","N"], Cadência: null, Pente: null,
    } : armor ? {Absorção: null, "Penalidade de Destreza": ["0","-1","-2","-3"]} : {Classe: null};
    case "ordem_paranormal": return {Categoria: prestige, Espaços: null, ...(weapon ? {
      Proficiência: ["Simples", "Tática", "Pesada"], Classe: ["Corpo a corpo", "Disparo", "Fogo", "Arremesso"],
      Empunhadura: ["Leve", "Uma mão", "Duas mãos"], Munição: null,
    } : armor ? {Defesa: ["2", "5", "10"]} : {Classe: ["Acessório","Explosivo","Operacional","Item Paranormal","Item Amaldiçoado"]})} as Fields;
    case "assimilacao": return {Classe: ["Improvisada","Branca","Fogo","Ferramenta","Suprimento","Artefato"], Durabilidade: wear, "Consequência de Pressão": null};
    case "beyonders": return {Classe: weapon ? ["Corpo a corpo","Arma de fogo"] : armor ? ["Blindagem","Amuleto"] : ["Munição especial","Item místico","Artefato Selado"],
      Qualidade: ["Comum","Superior","Obra-Prima","Místico"], "Nível de acesso": null, Espaços: null,
      ...(weapon ? {Pente: null, "Atributo secundário": null} : armor ? {Absorção: null} : {Grau: ["3","2","1","0"], "Poder contido": null, "Preço vivo": null, Selamento: null, Espiritualidade: null})} as Fields;
    case "generic": return {Classe: ["Arma","Armadura / Escudo","Consumível","Equipamento","Relíquia"], "Custo de recurso": null, Quantidade: null, Cargas: null};
  }
}

export function forgeItem(system: CampaignSystem, kind: GearKind): CompendiumItem {
  const item = createWeapon(system);
  if (kind !== "Arma") delete item.arma;
  item.nome = "";
  item.categoria = kind;
  item.icone = kind === "Arma" ? "Swords" : kind === "Proteção" ? "Shield" : "Backpack";
  item.rolagem.exigeTeste = kind === "Arma";
  if (kind !== "Arma") item.alcance = "";
  item.equipamento = {campos: {}, modificacoes: [], maldicoes: []};
  return item;
}

export function gearStats(item: CompendiumItem) {
  const fields = item.equipamento?.campos ?? {};
  const ordem = item.sistema === "ordem_paranormal";
  const mods = new Set(ordem ? item.equipamento?.modificacoes : []);
  const curses = new Set(ordem ? item.equipamento?.maldicoes : []);
  const tier = Math.max(0, prestige.indexOf(fields.Categoria)) + mods.size + curses.size * 2;
  const threshold = Math.max(2, item.rolagem.margemCritico - (mods.has("Perigosa") ? 2 : 0) - (mods.has("Mira Laser") ? 2 : 0));
  let formula = item.arma?.formula ?? "";
  if (mods.has("Calibre Grosso")) formula = formula.replace(/^(\d*)d(\d+)/i, (_, n, sides) => (Number(n || 1) + 1) + "d" + sides);
  if (mods.has("Cruel")) formula += "+2";
  const attack = item.rolagem.bonusFixo + (mods.has("Certeira") ? 2 : 0) + (mods.has("Alongada") ? 2 : 0);
  return {tier, threshold, formula, attack, spaces: Math.max(0, Number(fields.Espaços || 0) - (mods.has("Discreta") ? 1 : 0))};
}

export function gearSummary(item: CompendiumItem) {
  const stats = gearStats(item), f = item.equipamento?.campos ?? {};
  const w = item.arma;
  const damage = !w ? "" : item.sistema === "vtm_v5" ? "+" + w.danoBase : item.sistema === "vtm_v20" ? (w.somaForca ? "Força + " : "") + w.danoBase + "d10" : item.sistema === "assimilacao" ? String(w.danoBase) : stats.formula;
  return [item.sistema === "ordem_paranormal" && "Categoria " + (prestige[stats.tier] ?? stats.tier),
    f.Espaços && stats.spaces + " espaços", w && damage + " " + w.tipoDano,
    w && item.sistema === "ordem_paranormal" && stats.threshold + "/×" + item.rolagem.multiplicadorCritico,
    f.Dificuldade && "Dif. " + f.Dificuldade, f.Defesa && "+" + f.Defesa + " Defesa", f.Absorção && f.Absorção + " absorção",
    f.Armadura && f.Armadura + " agravados em superficiais", item.alcance, f.Durabilidade, f.Qualidade,
    stats.attack && "Ataque +" + stats.attack].filter(Boolean).join(" · ");
}
