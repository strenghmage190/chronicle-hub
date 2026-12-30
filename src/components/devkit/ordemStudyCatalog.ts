// O DevKit só solicita o acervo ao abrir o Catálogo de Ordem 1.
import entries from "../../../compendio/json/ordem_paranormal/foundry.json";
import { simpleDamage } from "../character/ordemAcervo";
import { studyCatalog } from "./ordemProtection";
import { normalizeSkill } from "./ordemRoll";
import type { Item } from "./ordemInventory";

const folders: Record<string,string> = {
  Acessórios: "accessories", Munições: "ammunition", Explosivos: "explosives",
  "Itens Operacionais": "operational", "Itens Paranormais": "paranormal",
};
function icon(name: string, family: string) {
  const slug = normalizeSkill(name).replaceAll(" ", "-");
  const folder = folders[family];
  if (!folder || name === "Mina Antipessoal") return "";
  return "equipments/" + folder + "/" + slug.replace("escuta-de-ruidos", "escuta-de-pulsos").replace("componente-ritualistico", "componentes").replace("bloqueador-de-sinal", "bloqueador-de-sinais");
}

export const bookItems = [...studyCatalog];
const known = new Set(bookItems.map(i => normalizeSkill(i.name)));
for (const record of entries) {
  if (record.livro_fonte !== "Livro de Regras" || !["Arma", "Equipamento"].includes(record.categoria)) continue;
  const name = record.nome;
  if (known.has(normalizeSkill(name))) continue;
  const fields = record.equipamento?.campos;
  const family = fields?.Classe ?? "";
  const item: Item = {
    name, family, category: fields?.Categoria, spaces: Number(fields?.Espaços ?? 1),
    kind: family === "Itens Amaldiçoados" ? "Relíquia" : ["Explosivos", "Munições"].includes(family) ? "Suprimento" : "Ferramenta",
    icon: icon(name, family), description: record.descricao.split(/\n\n(?:Crítico|Espaços|Categoria):/)[0].replaceAll("\u0002", ""),
  };
  const roll = record.rolagem;
  const damage = record.arma && simpleDamage(record.arma.formula);
  if (damage && record.arma && (roll?.pericia === "Luta" || roll?.pericia === "Pontaria")) {
    const grip = fields?.Empunhadura;
    const icon = name.includes(" ") || name.includes("-") || name === "Bastão" || name === "Maça" || name === "Lança"
      ? normalizeSkill(name).replaceAll(" ", "-") : name;
    item.kind = "Arma";
    item.icon = "armament/" + icon;
    item.action = "Empunhar";
    item.hands = grip === "Duas mãos" ? 2 : 1;
    item.weapon = { name, icon, ammoType: fields?.["Munição"]?.replace("curtas", "Curtas").replace("longas", "Longas"), skill: roll.pericia, ...damage, threat: roll.margemCritico, multiplier: roll.multiplicadorCritico,
      detail: [record.arma.tipoDano, record.alcance, grip].filter(Boolean).join(" · "), addStrength: record.arma.somaForca };
  } else if (name === "Utensílio") item.action = "Empunhar";
  else if (name === "Vestimenta") item.action = "Vestir";
  else if (["Balas Curtas", "Balas Longas"].includes(name)) item.action = "Equipar";
  known.add(normalizeSkill(name));
  bookItems.push(item);
}
