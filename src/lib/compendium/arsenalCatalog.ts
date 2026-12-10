import { assimTraits, assimWeaponArtifacts, v5Weapons } from "./bookWeapons";
import * as bey from "../../../packages/beyonders-sheet/data/equipment";
import { equipment } from "@/lib/v5/nightEquipment";
import { ASSIMILACAO_EQUIPMENT_PACKAGES } from "@/lib/systems/assimilacao";
import { forgeItem, gearKind, prestige, type GearKind } from "./arsenal";
import { slugifyCompendiumId, type CompendiumItem } from "./schema";
import type { CampaignSystem } from "@/lib/systems/types";

function entry(
  system: CampaignSystem,
  name: string,
  kind: GearKind,
  source: string,
) {
  const item = forgeItem(system, kind);
  item.id = "of-" + system + "-equip-" + slugifyCompendiumId(name);
  item.nome = name;
  if (kind === "Arma" && /^machado/i.test(name)) item.icone = "Axe";
  item.origem = "oficial";
  item.livro_fonte = source;
  item.pagina = "";
  return item;
}

export function equipmentCatalog(system: CampaignSystem): CompendiumItem[] {
  if (system === "beyonders") {
    const gear = [
      ...bey.ARMAS_UMA_MAO,
      ...bey.ARMAS_HASTE,
      ...bey.LAMINAS_PESADAS,
      ...bey.ARMAS_ESMAGADORAS,
      ...bey.ARMAS_EXOTICAS,
      ...bey.ARMAS_DISPARO_UMA_MAO,
      ...bey.ARMAS_DISPARO_DUAS_MAOS,
      ...bey.ARMADURAS,
      ...bey.ESCUDOS,
      ...bey.MUNICAO,
    ];
    return gear.map((g) => {
      const item = entry(
        system,
        g.name,
        "dano" in g ? "Arma" : "bonusArmadura" in g ? "Proteção" : "Item",
        "Beyonders · Equipamentos",
      );
      item.id = "of-beyonders-equip-" + g.id;
      item.tags = g.qualidades;
      item.descricao = g.descricao;
      item.subcategoria = g.category;
      const fields = item.equipamento!.campos;
      fields.Espaços = String(g.espacos);
      fields["Nível de acesso"] = String(g.na);
      if ("dano" in g) {
        item.arma!.formula = g.dano;
        item.arma!.tipoDano = g.tipo;
        item.alcance = g.alcance ?? "Corpo a corpo";
        item.rolagem.atributo = g.alcance ? "Destreza" : "Força";
        item.rolagem.pericia = g.alcance ? "Armas de Fogo" : "Armas Brancas";
        item.rolagem.margemCritico = Number(
          g.critico.match(/^([12]\d)/)?.[1] ?? 20,
        );
        item.rolagem.multiplicadorCritico = Number(
          g.critico.match(/x(\d)/i)?.[1] ?? 2,
        );
        if (g.municao) fields.Pente = String(g.municao);
      } else if ("bonusArmadura" in g) {
        fields.Absorção = String(g.bonusArmadura);
        item.tags = [...item.tags, ...(g.penalidades ?? [])];
      } else {
        fields.Quantidade = String(g.quantidade);
        item.descricao = [g.descricao, g.efeito, g.compatibilidade.join(", ")]
          .filter(Boolean)
          .join("\n");
      }
      return item;
    });
  }
  if (system === "assimilacao") {
    const names = new Set(
      ASSIMILACAO_EQUIPMENT_PACKAGES.flatMap((p) => p.items),
    );
    const weapons = new Set(["Faca", "Faca de osso", "Facão", "Canivete", "Arco", "Lança", "Machado"]);
    function weapon(name: string, page: string, ranged: boolean) {
      const item = entry("assimilacao", name, "Arma", "Assimilação RPG · Livro Base");
      item.pagina = page;
      item.alcance = ranged ? "À distância" : "Corpo a corpo";
      item.rolagem.atributo = ranged ? "Percepção" : "Potência";
      item.arma!.danoBase = 0;
      item.arma!.formula = "0";
      item.equipamento!.campos = {
        Classe: ranged ? "À distância" : "Branca",
        Qualidade: "3 · Padrão",
        "Efeito no conflito": "Invista Sucessos no objetivo de Neutralização.",
      };
      return item;
    }
    const common = Array.from(names, (name) => {
      const item = weapons.has(name) ? weapon(name, "90", name === "Arco")
        : entry(system, name, "Item", "Assimilação RPG · Livro Base");
      item.pagina = "90";
      if (name === "Arco") item.equipamento!.campos.Munição = "Flechas";
      item.tags = ASSIMILACAO_EQUIPMENT_PACKAGES.filter((p) => p.items.includes(name)).map((p) => p.name);
      return item;
    });
    return [...common, ...assimWeaponArtifacts.map(([name, scarcity, page, traits, ammo]) => {
      const area = traits.includes("Explosivo") || traits.includes("Inflamável");
      const item = weapon(name, page, !!ammo || area);
      const fields = item.equipamento!.campos;
      fields.Classe = "Artefato";
      fields.Escassez = String(scarcity);
      fields.Características = traits.join(", ");
      if (area) item.arma!.formula = traits.includes("Explosivo") ? "4d10" : "3d10";
      if (area) fields["Efeito no conflito"] = traits.includes("Explosivo") ? "4d10 de dano em área" : "3d10 de queimadura";
      if (ammo) fields.Munição = ammo;
      if (traits.includes("Ágil")) item.rolagem.atributo = "Reação";
      item.tags = [...traits];
      item.descricao = traits.map((trait) => assimTraits[trait]).join(" ");
      return item;
    })];
  }
  if (system === "vtm_v20") {
    const melee = [
      ["Faca", 1, "J"],
      ["Porrete", 2, "S"],
      ["Espada", 2, "S"],
      ["Machado", 3, "N"],
      ["Estaca", 1, "J"],
    ] as const;
    const weapons = melee.map(([name, bonus, conceal]) => {
      const item = entry(system, name, "Arma", "V20 · Livro Básico");
      item.pagina = "280";
      item.arma!.somaForca = true;
      item.arma!.danoBase = bonus;
      item.arma!.tipoDano = name === "Porrete" ? "Contundente" : "Letal";
      item.equipamento!.campos = {
        Classe: "Branca",
        Dificuldade: "6",
        Ocultabilidade: conceal,
      };
      return item;
    });
    const armor = [
      "Roupa reforçada",
      "Camiseta blindada",
      "Colete balístico",
      "Colete reforçado",
      "Armadura completa",
    ].map((name, index) => {
      const item = entry(system, name, "Proteção", "V20 · Livro Básico");
      item.pagina = "280";
      item.equipamento!.campos = {
        Absorção: String(index + 1),
        "Penalidade de Destreza": String([0, -1, -1, -2, -3][index]),
      };
      return item;
    });
    // V20, p. 281. A capacidade inclui a câmara e o alcance em jardas é convertido para metros.
    const ranged = [
      ["Revólver leve", 4, 12, 3, 6, "B"],
      ["Revólver pesado", 6, 35, 2, 6, "J"],
      ["Pistola leve", 4, 20, 4, 16, "B"],
      ["Pistola pesada", 5, 25, 3, 14, "J"],
      ["Rifle", 8, 200, 1, 4, "N"],
      ["Submetralhadora leve", 4, 20, 3, 18, "J"],
      ["Submetralhadora pesada", 4, 50, 3, 31, "S"],
      ["Fuzil de assalto", 7, 150, 3, 31, "N"],
      ["Espingarda", 8, 20, 1, 6, "S"],
      ["Espingarda semiautomática", 8, 20, 3, 7, "S"],
      ["Besta", 5, 20, 1, 1, "S"],
    ] as const;
    return [
      ...weapons,
      ...armor,
      ...ranged.map(([name, damage, yards, rate, capacity, conceal]) => {
        const item = entry(system, name, "Arma", "V20 · Livro Básico");
        item.pagina = "281";
        item.alcance = Math.round(yards * 0.9144) + " m";
        item.arma = {
          ...item.arma!,
          somaForca: false,
          danoBase: damage,
          tipoDano: "Letal",
        };
        item.rolagem.pericia = "Armas de Fogo";
        item.equipamento!.campos = {
          Classe: name === "Besta" ? "Disparo" : "Fogo",
          Dificuldade: "6",
          Ocultabilidade: conceal,
          Cadência: String(rate),
          Pente: String(capacity),
        };
        return item;
      }),
    ];
  }
  if (system === "vtm_v5")
    return [
      ...v5Weapons.flatMap((profile) => profile.names.map((name) => {
        const item = entry(system, name, "Arma", "V5 · Livro Básico");
        const ranged = profile.skill === "Armas de Fogo" || profile.group === "Arremesso";
        item.pagina = profile.page ?? "304";
        item.subcategoria = profile.group;
        item.alcance = ranged ? "À distância" : "Corpo a corpo";
        item.rolagem.atributo = profile.attribute;
        item.rolagem.pericia = profile.skill;
        item.arma!.danoBase = profile.rating;
        item.arma!.formula = String(profile.rating);
        item.arma!.tipoDano = profile.damageType ?? "Conforme o alvo";
        item.equipamento!.campos = { Classe: profile.group, ...(profile.effect && { "Efeito no conflito": profile.effect }) };
        item.descricao = profile.rule ?? "";
        return item;
      })),
      ...Object.entries(equipment).flatMap(([group, names]) =>
        names.filter((name) => name !== "Estaca" && name !== "Bengala laminada").map((name) => {
          const kind =
            group.startsWith("Armas")
              ? "Arma"
              : name === "Colete leve"
                ? "Proteção"
                : "Item";
          const item = entry(
            system,
            name,
            kind,
            "Chronicle Hub · Maleta de equipamento",
          );
          item.subcategoria = group;
          if (item.arma) {
            item.arma.danoBase =
              group === "Armas de fogo" ? 3 : 2;
            item.arma.tipoDano = "Conforme o alvo";
            item.arma.formula = String(item.arma.danoBase);
            item.rolagem.atributo = "Destreza";
            if (group === "Armas de fogo") {
              item.rolagem.atributo = "Autocontrole";
              item.rolagem.pericia = "Armas de Fogo";
              item.alcance = "À distância";
            }
          }
          return item;
        }),
      ),
      ...(
        [
          ["Roupa reforçada", 2],
          ["Tecido balístico", 2],
          ["Colete Kevlar", 4],
          ["Armadura tática", 6],
        ] as const
      ).map(([name, rating]) => {
        const item = entry(system, name, "Proteção", "V5 · Livro Básico");
        item.pagina = "304";
        item.equipamento!.campos.Armadura = String(rating);
        item.descricao =
          "Converte dano agravado elegível em superficial para mortais e sangue-ralos.";
        return item;
      }),
    ];
  return [];
}

export function ordemEquipment(item: CompendiumItem): CompendiumItem {
  const kind = gearKind(item);
  if (!kind || item.equipamento || item.arma) return item;
  const line = (label: string) =>
    item.descricao
      .match(new RegExp("^" + label + ":\\s*([^\\n]+)", "im"))?.[1]
      ?.trim() ?? "";
  const tier = line("Categoria");
  const fields = {
    Categoria: /^\d$/.test(tier) ? (prestige[Number(tier)] ?? tier) : tier,
    Espaços: line("Espaços"),
  };
  const defense = line("Defesa");
  item.equipamento = {
    campos: { ...fields, ...(defense && { Defesa: defense }) },
    modificacoes: [],
    maldicoes: [],
  };
  const damage = line("Dano");
  if (kind === "Arma" && /^\d+d\d+(?:[+-](?:\d+d)?\d+)*$/i.test(damage)) {
    const melee =
      !item.alcance ||
      ["—", "Adjacente", "Corpo a corpo"].includes(item.alcance);
    const crit = line("Crítico");
    item.arma = {
      tipoDano: line("Tipo de dano") || "Físico",
      danoBase: 0,
      formula: damage,
      somaForca: false,
    };
    item.rolagem = {
      ...item.rolagem,
      exigeTeste: true,
      modoRolagem: "ordem_d20",
      atributo: melee ? "FOR" : "AGI",
      pericia: melee ? "Luta" : "Pontaria",
      margemCritico: Number(crit.match(/^(1\d|20)/)?.[1] ?? 20),
      multiplicadorCritico: Number(crit.match(/[x×]([2-5])/i)?.[1] ?? 2),
    };
  }
  return item;
}
