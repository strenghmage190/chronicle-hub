import { firearmMods, meleeMods } from "./ordemGear";
import { qualityBonus } from "../../../packages/beyonders-sheet/utils/combatLogic";
import { createWeapon } from "./weapons";
import type { CompendiumItem } from "./schema";
import type { CampaignSystem } from "@/lib/systems/types";

export type GearKind = "Arma" | "Proteção" | "Item";
export const gearKinds: GearKind[] = ["Arma", "Proteção", "Item"];
export const wear = ["Intacto", "Desgastado", "Danificado", "Quebrado"];
export const modifications = [...new Set([...meleeMods, ...firearmMods])];
export const elements = ["Sangue", "Morte", "Conhecimento", "Energia"];
export const prestige = ["0", "I", "II", "III", "IV"];
export function gearKind(item: CompendiumItem): GearKind | null {
  if (item.arma || item.categoria === "Arma") return "Arma";
  if (/proteção|armadura|blindagem|escudo/i.test(item.categoria))
    return "Proteção";
  if (
    /item|equipamento|artefato|consumível|relíquia|munição/i.test(
      item.categoria,
    )
  )
    return "Item";
  return null;
}

type Fields = Record<string, string[] | null>;
export function gearFields(system: CampaignSystem, kind: GearKind): Fields {
  const weapon = kind === "Arma",
    armor = kind === "Proteção";
  switch (system) {
    case "vtm_v5":
      return weapon
        ? {
            Classe: ["Branca", "Fogo", "Arremesso", "Improvisada"],
            Ocultabilidade: [
              "Bolso",
              "Casaco",
              "Sobretudo",
              "Impossível ocultar",
            ],
            "Risco à Máscara": ["Discreto", "Atenção Policial", "Alerta da SI"],
            Pente: null,
          }
        : armor
          ? { Armadura: null }
          : {
              Classe: [
                "Tecnologia & Máscara",
                "Oculto / Ritualístico",
                "Bolsa de Sangue",
                "Relíquia Mortal",
              ],
            };
    case "vtm_v20":
      return weapon
        ? {
            Classe: ["Branca", "Fogo", "Arremesso", "Disparo"],
            Dificuldade: ["4", "5", "6", "7", "8", "9"],
            Ocultabilidade: ["B", "J", "S", "N"],
            Cadência: null,
            Pente: null,
          }
        : armor
          ? {
              Absorção: null,
              "Penalidade de Destreza": ["0", "-1", "-2", "-3"],
            }
          : { Classe: ["Objeto encantado", "Talismã", "Relíquia", "Consumível", "Equipamento"] };
    case "ordem_paranormal":
      return {
        Categoria: prestige,
        Espaços: null,
        ...(weapon
          ? {
              Proficiência: ["Simples", "Tática", "Pesada"],
              Classe: ["Corpo a corpo", "Disparo", "Fogo", "Arremesso"],
              Empunhadura: ["Leve", "Uma mão", "Duas mãos"],
              Munição: null,
              "Munição equipada": ["Comum", "Dum dum", "Explosiva"],
              Pente: null,
            }
          : armor
            ? { Defesa: ["2", "5", "10"] }
            : {
                Classe: [
                  "Acessório",
                  "Explosivo",
                  "Operacional",
                  "Item Paranormal",
                  "Item Amaldiçoado",
                ],
              }),
      } as Fields;
    case "assimilacao":
      return {
        Classe: [
          "Improvisada",
          "Branca",
          "Fogo",
          "Ferramenta",
          "Suprimento",
          "Artefato",
        ],
        Durabilidade: wear,
        "Consequência de Pressão": null,
      };
    case "beyonders":
      return {
        Classe: weapon
          ? ["Corpo a corpo", "Arma de fogo"]
          : armor
            ? ["Blindagem", "Amuleto"]
            : ["Munição especial", "Item místico", "Artefato Selado"],
        Qualidade: ["Comum", "Superior", "Obra-Prima", "Místico"],
        "Nível de acesso": null,
        Espaços: null,
        ...(weapon
          ? { Pente: null, "Atributo secundário": null }
          : armor
            ? { Absorção: null }
            : {
                Grau: ["3", "2", "1", "0"],
                "Poder contido": null,
                "Preço vivo": null,
                Selamento: null,
                Espiritualidade: null,
              }),
      } as Fields;
    case "etmos":
    case "generic":
      return {
        Classe: [
          "Arma",
          "Armadura / Escudo",
          "Consumível",
          "Equipamento",
          "Relíquia",
          ...(system==="etmos"?["Objeto encantado"]:[]),
        ],
        "Custo de recurso": null,
        Quantidade: null,
        Cargas: null,
      };
  }
}

export function forgeItem(
  system: CampaignSystem,
  kind: GearKind,
): CompendiumItem {
  const item = createWeapon(system);
  if (kind !== "Arma") delete item.arma;
  item.nome = "";
  item.categoria = kind;
  item.icone =
    kind === "Arma" ? "Swords" : kind === "Proteção" ? "Shield" : "Backpack";
  item.rolagem.exigeTeste = kind === "Arma";
  if (kind !== "Arma") item.alcance = "";
  item.equipamento = { campos: {}, modificacoes: [], maldicoes: [] };
  return item;
}

export function gearStats(item: CompendiumItem) {
  const fields = item.equipamento?.campos ?? {};
  const ordem = item.sistema === "ordem_paranormal";
  const mods = new Set(ordem ? item.equipamento?.modificacoes : []);
  const curses = new Set(ordem ? item.equipamento?.maldicoes : []);
  const tier =
    Math.max(0, prestige.indexOf(fields.Categoria)) +
    mods.size +
    curses.size +
    Number(curses.size > 0);
  const baseThreshold = curses.has("Predadora")
    ? 21 - 2 * (21 - item.rolagem.margemCritico)
    : item.rolagem.margemCritico;
  const threshold = Math.max(
    2,
    baseThreshold -
      (mods.has("Perigosa") ? 2 : 0) -
      (mods.has("Mira Laser") ? 2 : 0),
  );
  let formula = item.arma?.formula ?? "";
  if (mods.has("Calibre Grosso"))
    formula = formula.replace(
      /^(\d*)d(\d+)/i,
      (_, n, sides) => Number(n || 1) + 1 + "d" + sides,
    );
  if (mods.has("Cruel")) formula += "+2";
  if (curses.has("Lancinante") && item.arma) formula += "+1d8";
  const multiplier =
    item.rolagem.multiplicadorCritico +
    Number(mods.has("Dum dum") || fields["Munição equipada"] === "Dum dum");
  const defense =
    Number(fields.Defesa || 0) +
    (mods.has("Reforçada") ? 2 : 0) +
    (curses.has("Cinética") ||
    curses.has("Letárgica") ||
    curses.has("Repulsora")
      ? 2
      : 0) +
    (curses.has("Defesa") ? 5 : 0);
  const attack =
    item.rolagem.bonusFixo +
    (item.sistema === "beyonders" ? qualityBonus(fields.Qualidade) : 0) +
    (mods.has("Certeira") ? 2 : 0) +
    (mods.has("Alongada") ? 2 : 0);
  return {
    tier,
    threshold,
    formula,
    attack,
    multiplier,
    defense,
    spaces: Math.max(
      0,
      Number(fields.Espaços || 0) +
        Number(mods.has("Reforçada")) +
        Number(mods.has("Blindada")) -
        (mods.has("Discreta") ? 1 : 0),
    ),
  };
}

export function formatSpaces(spaces: number): string {
  return `${spaces} ${spaces === 1 ? "espaço" : "espaços"}`;
}

export function gearSummary(item: CompendiumItem) {
  const stats = gearStats(item),
    f = item.equipamento?.campos ?? {};
  const w = item.arma;
  const damage = !w
    ? ""
    : item.sistema === "vtm_v5"
      ? "+" + w.danoBase
      : item.sistema === "vtm_v20"
        ? (w.somaForca ? "Força + " : "") + w.danoBase + "d10"
        : (item.sistema === "assimilacao" || item.sistema === "etmos")
          ? String(w.danoBase)
          : stats.formula +
            (f["Munição equipada"] === "Explosiva" ? " + 2d6" : "") +
            (item.sistema === "ordem_paranormal" && w.somaForca
              ? " + Força"
              : "");
  return [
    item.sistema === "ordem_paranormal" &&
      "Categoria " + (prestige[stats.tier] ?? stats.tier),
    f.Espaços && formatSpaces(stats.spaces),
    w && (f["Efeito no conflito"] || damage + " " + w.tipoDano),
    f.Escassez && "Escassez " + f.Escassez,
    f.Características,
    w &&
      item.sistema === "ordem_paranormal" &&
      stats.threshold + "/×" + stats.multiplier,
    f["Nível de acesso"] && "N.A. " + f["Nível de acesso"],
    f.Grau && "Grau " + f.Grau,
    f["Custo de recurso"],
    f.Dificuldade && "Dif. " + f.Dificuldade,
    stats.defense && "+" + stats.defense + " Defesa",
    f.Absorção && f.Absorção + " absorção",
    f.Armadura && f.Armadura + " agravados em superficiais (dano elegível)",
    item.alcance,
    f.Durabilidade,
    f.Qualidade,
    stats.attack && "Ataque +" + stats.attack,
  ]
    .filter(Boolean)
    .join(" · ");
}

export function gearTemplates(
  system: CampaignSystem,
  catalog: CompendiumItem[] = [],
): CompendiumItem[] {
  const gear = (
    kind: GearKind,
    name: string,
    fields: Record<string, string> = {},
  ) => {
    const item = forgeItem(system, kind);
    item.nome = name;
    item.equipamento!.campos = fields;
    return item;
  };
  const names: Record<CampaignSystem, [string, string]> = {
    vtm_v5: ["Colete balístico", "Bolsa de sangue"],
    vtm_v20: ["Colete leve", "Fetiche"],
    ordem_paranormal: ["Proteção leve", "Kit operacional"],
    assimilacao: ["Proteção improvisada", "Kit de sobrevivência"],
    beyonders: ["Blindagem", "Artefato selado"],
    etmos: ["Totem","Encantamento"],
    generic: ["Escudo", "Consumível"],
  };
  const [armor, accessory] = names[system];
  const items = [
    ...(["Faca", "Bastão", "Pistola"] as const).map((model) =>
      createWeapon(system, model),
    ),
    gear("Proteção", armor),
    gear("Item", accessory),
  ];
  if (system === "vtm_v20") {
    items[0].equipamento = {
      campos: { Dificuldade: "4", Ocultabilidade: "J" },
      modificacoes: [],
      maldicoes: [],
    };
    items[3].equipamento!.campos = {
      Absorção: "2",
      "Penalidade de Destreza": "0",
    };
  }
  if (system === "ordem_paranormal")
    items[3].equipamento!.campos = {
      Categoria: "I",
      Espaços: "2",
      Defesa: "5",
    };
  if (system === "vtm_v5") items[3].equipamento!.campos.Armadura = "4";
  if (system === "beyonders")
    items[4].equipamento!.campos.Classe = "Artefato Selado";
  const examples: Record<CampaignSystem, string[]> = {
    vtm_v5: [
      "Estaca",
      "Bengala laminada",
      "Pistola com supressor",
      "Colete Kevlar",
      "Bolsas de sangue",
    ],
    vtm_v20: ["Faca", "Porrete", "Pistola leve", "Colete balístico", "Fetiche"],
    ordem_paranormal: [
      "Faca",
      "Bastão",
      "Pistola",
      "Proteção Leve",
      "Lanterna",
    ],
    assimilacao: [
      "Canivete",
      "Facão",
      "Arco",
      "Proteção improvisada",
      "Kit de costura",
    ],
    beyonders: [
      "Soco Inglês / Manopla",
      "Garrafa Quebrada",
      "Pistola Pederneira",
      "Casaco de Couro Reforçado",
      "Artefato selado",
    ],
    etmos: ["Totem","Manuscrito","Encantamento"],
    generic: ["Faca", "Bastão", "Pistola", "Escudo", "Consumível"],
  };
  const presets = examples[system].map((name, index) => {
    const candidates = catalog.filter(
      (item) => item.nome === name && gearKind(item) === gearKind(items[index]),
    );
    const match =
      candidates.find((item) => item.livro_fonte === "Livro de Regras") ??
      candidates[0];
    return match ? structuredClone(match) : items[index];
  });
  return presets.map((item, index) => ({
    ...item,
    id: "modelo-" + system + "-" + index,
    origem: "homebrew",
    livro_fonte: "Modelo da forja",
  }));
}

export function convertArmoredDamage(aggravated: number, rating: number) {
  const incoming = Math.max(0, Math.trunc(aggravated));
  const superficial = Math.min(incoming, Math.max(0, Math.trunc(rating)));
  return { superficial, aggravated: incoming - superficial };
}
