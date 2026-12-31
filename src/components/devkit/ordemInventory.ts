import { arsenal, type Weapon } from "./ordemCombat";
import type { Edition } from "./ordemRoll";

export type Slot = {
  quantity: number; equipped: boolean; spent?: number;
  curses?: string[]; bonds?: string[]; against?: string; ritual?: string; stored?: string; day?: boolean; floating?: boolean;
  mods?: string[]; capacity?: number; spaces?: number;
  skill?: string; secondSkill?: string; kit?: string;
};
export type Bag = Record<string, Slot>;
export type Item = {
  key?: string;
  hands?: number;
  weapon?: Weapon;
  family?: string;
  spaces?: number;
  name: string;
  kind: "Arma" | "Proteção" | "Ferramenta" | "Suprimento" | "Relíquia";
  icon: string;
  description: string;
  action?: "Empunhar" | "Vestir" | "Equipar";
  category?: string;
  armor?: number;
  extra?: number;
  quantity?: number;
  equipped?: boolean;
};

function weapons(edition: Edition): Item[] {
  return arsenal[edition].map(w => ({
    name: w.name, kind: "Arma", icon: "armament/" + w.icon,
    action: "Empunhar", equipped: w.name !== "Balista",
    description: `${w.skill} · ${w.detail}. Quando equipada, aparece em Combate.`,
  }));
}

const supplies: Item[] = [
  { name: "Mochila militar", kind: "Ferramenta", icon: "equipments/operational/mochila-militar",
    category: "I", extra: 2, action: "Vestir", equipped: true,
    description: "Não ocupa espaço. Vestida, aumenta a capacidade de carga em dois espaços." },
  { name: "Cicatrizante", kind: "Suprimento", icon: "equipments/operational/cicatrizante", category: "I", quantity: 2,
    description: "Gaste uma ação padrão e uma dose para recuperar 2d8 + 2 PV. A prévia aplica a cura em você." },
  { name: "Lanterna tática", kind: "Ferramenta", icon: "equipments/operational/lanterna-tatica",
    action: "Empunhar", category: "I", description: "Ilumina um cone de 9 m. Mire nos olhos de um alvo próximo para ofuscá-lo por uma rodada." },
  { name: "Corda", kind: "Ferramenta", icon: "equipments/operational/corda", category: "0", quantity: 0,
    description: "Dez metros de corda. Concede +5 em Atletismo em descidas com apoio." },
  { name: "Máscara de gás", kind: "Proteção", icon: "equipments/operational/mascara-de-gas", category: "0", quantity: 0,
    action: "Vestir", description: "Concede +10 em Fortitude contra efeitos que dependem da respiração." },
];

export const catalog: Record<Edition, Item[]> = {
  arquivo: [...weapons("arquivo"), ...supplies,
    { name: "Kit de Medicina", kind: "Ferramenta", icon: "equipments/accessories/kit-de-pericia", category: "0",
      description: "Instrumental para procedimentos médicos. Evita a penalidade de –5 nos testes que exigem o kit." }],
  legado: [...weapons("legado"),
    { name: "Pulseira Loki", kind: "Ferramenta", icon: "equipments/operational/bracadeira-reforcada",
      category: "II", action: "Vestir", equipped: true,
      description: "Dispositivo ocultável. O sinal do bracelete interfere em equipamentos eletrônicos próximos." },
    ...supplies],
  vigilia: [...weapons("vigilia"),
    { name: "Cota de malha", kind: "Proteção", action: "Vestir", armor: 2, equipped: true,
      icon: "protections/protecao-pesada", description: "Exige treinamento marcial. Vestir custa uma ação. Atletismo e Furtividade perdem um passo." },
    { name: "Elmo de legionário", kind: "Proteção", action: "Vestir", armor: 1, icon: "helmet",
      description: "Peça da antiga Ordo Calamitas. Enquanto estiver vestido, reduza Percepção em um passo." },
    { name: "Corda de cânhamo", kind: "Ferramenta", icon: "equipments/operational/corda",
      description: "Material para o conserto da balista. Exige uma ação e um teste de Aptidão (Guerra) ou Ofício contra DT 7." },
    { name: "Pedra rúnica", kind: "Relíquia", icon: "rune",
      description: "A runa da árvore marca esta pedra do altar druídico. Uma das seis peças do enigma." }],
};

export function initialBag(edition: Edition, empty = false): Bag {
  if (empty) return {};
  return Object.fromEntries(catalog[edition].filter(item => item.name !== "Balista").map(item => [item.name,
    { quantity: item.quantity ?? 1, equipped: !!item.equipped }]));
}

export function inventorySummary(edition: Edition, bag: Bag, strength: number, extraLoad = 0, items = catalog[edition]) {
  let used = extraLoad, count = 0, hands = 0, armor = 0, bonus = 0;
  for (const item of items) {
    const slot = bag[item.key ?? item.name];
    if (!slot?.quantity) continue;
    count += slot.quantity;
    used += slot.quantity * (item.spaces ?? (item.extra != null ? 0 : 1));
    if (!slot.equipped) continue;
    if (item.action === "Empunhar" && !slot.floating) hands += item.hands ?? 1;
    armor += Math.max(0, (item.armor ?? 0) - (slot.spent ?? 0));
    bonus += item.extra ?? 0;
  }
  const limit = edition === "vigilia" ? (strength ? strength + bonus : null) : (strength ? strength * 5 : 2) + bonus;
  return { used, limit, count, hands, armor };
}

export function spendArmor(bag: Bag): Bag {
  const piece = catalog.vigilia.find(item => {
    const slot = bag[item.name];
    return slot?.quantity && slot.equipped && (item.armor ?? 0) > (slot.spent ?? 0);
  });
  if (!piece) return bag;
  const slot = bag[piece.name];
  return { ...bag, [piece.name]: { ...slot, spent: (slot.spent ?? 0) + 1 } };
}
