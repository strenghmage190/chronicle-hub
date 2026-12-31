import type { Weapon } from "../devkit/ordemCombat";
import type { Item } from "../devkit/ordemInventory";
import { van } from "./gammaCreation";

// Arsenal da Van, pp. 2–4. O taser resolve uma condição em vez de dano por RA.
const icons: Record<string, string> = {
  Revólver: "Revolver",
  "Faca Militar": "faca-tatica",
  "Machado de bombeiro": "Machado",
  Lança: "lanca",
  "Soco-inglês": "",
  "Soqueira com Espinhos": "",
  "Soqueira com Lâminas": "",
};
function weapon(name: string, highBonus: number, training = "Simples", capacity?: number): Weapon {
  return {
    name,
    training,
    highBonus,
    accuracy: 0,
    icon: icons[name] ?? name,
    skill: capacity ? "Pontaria" : "Luta",
    detail: training + " · RA+" + highBonus,
    ...(capacity ? { capacity } : {}),
  };
}
export const vanWeapons = [
  weapon("Soco-inglês", 1),
  weapon("Soqueira com Espinhos", 1),
  weapon("Soqueira com Lâminas", 1),
  weapon("Martelo", 1),
  weapon("Pistola", 3, "Simples", 10),
  weapon("Revólver", 3, "Simples", 6),
  weapon("Arco", 1, "Simples", 1),
  weapon("Besta", 2, "Simples", 1),
  weapon("Faca Militar", 2, "Táticas"),
  weapon("Machado de bombeiro", 4, "Táticas"),
  weapon("Marreta", 4, "Táticas"),
  weapon("Submetralhadora", 4, "Táticas", 20),
  weapon("Espingarda", 5, "Táticas", 6),
  weapon("Espada", 4, "Históricas"),
  weapon("Lança", 2, "Históricas"),
];

export const vanEquipment: Item[] = van.flatMap(({ name: family, items }) =>
  items.map(({ name, cost: spaces }): Item => {
    const arm = vanWeapons.find((w) => w.name === name);
    const base = { name, spaces, family, icon: "", description: family + " · Arsenal da van" };
    if (arm || name === "Taser")
      return {
        ...base,
        kind: "Arma",
        icon: arm?.icon ? "armament/" + arm.icon : "",
        action: "Empunhar",
        hands: spaces === 2 || name === "Arco" ? 2 : 1,
        description: arm
          ? arm.skill + " · " + arm.detail
          : "Dois usos. Físico + Vigor DT 13 evita atordoamento por uma rodada.",
      };
    if (name === "Mochila")
      return {
        ...base,
        kind: "Ferramenta",
        action: "Vestir",
        extra: 2,
        description: "Vestida, aumenta a capacidade de carga em dois espaços.",
      };
    if (name === "Cicatrizante")
      return { ...base, kind: "Suprimento", description: "Uma ação e uma dose recuperam 2d4 PV." };
    if (family === "Proteções")
      return {
        ...base,
        kind: "Proteção",
        action: "Vestir",
        description: "2 pontos de armadura apenas contra o dano indicado. Aplique na resolução desse dano.",
      };
    if (family === "Medicamentos" || family === "Munição") return { ...base, kind: "Suprimento" };
    if (family === "Vestuário" || family === "Acessórios")
      return { ...base, kind: "Ferramenta", action: "Vestir" };
    return { ...base, kind: family === "Paranormal" ? "Relíquia" : "Ferramenta", action: "Equipar" };
  }),
);
