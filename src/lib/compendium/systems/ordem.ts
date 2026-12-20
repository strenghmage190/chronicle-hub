import type { CompendiumItem } from "@/lib/compendium/schema";
import {
  buildStaticCompendiumItem,
  mapRawEntry,
  type RawCompendiumJsonEntry,
} from "@/lib/compendium/officialShared";
import { ordemEquipment } from "../arsenalCatalog";
import ordemClassesJson from "../../../../compendio/json/ordem_paranormal/classes.json";
import ordemFoundry from "../../../../compendio/json/ordem_paranormal/foundry.json";
import ordemPoderesJson from "../../../../compendio/json/ordem_paranormal/poderes_e_origens.json";
import ordemRegrasJson from "../../../../compendio/json/ordem_paranormal/regras.json";
import ordemRituaisJson from "../../../../compendio/json/ordem_paranormal/rituais.json";

function ritualKey(source: string, element: string, name: string) {
  const baseName = name.replace(/ \((Conhecimento|Sangue|Energia|Morte)\)$/, "");
  return [
    source,
    element,
    baseName
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, ""),
  ].join("|");
}

export function buildOrdemOfficialItems(): CompendiumItem[] {
  const ritualFoundryMap = new Map(
    ordemFoundry
      .filter((entry) => entry.categoria === "Ritual")
      .map((entry) => [
        ritualKey(entry.livro_fonte, entry.subcategoria ?? "", entry.nome),
        entry,
      ])
  );
  return [
    ...(ordemClassesJson as RawCompendiumJsonEntry[]).map((e) =>
      mapRawEntry(e, "ordem_paranormal", "Classe / Trilha")
    ),
    ...(ordemPoderesJson as RawCompendiumJsonEntry[]).map((e) =>
      mapRawEntry(
        e,
        "ordem_paranormal",
        /origem|origens/i.test(e.categoria) ? "Origem" : "Poder Paranormal"
      )
    ),
    ...ordemRituaisJson.map((entry) => {
      const item = mapRawEntry(entry, "ordem_paranormal");
      if (!entry.circulo) return item;
      const source = entry.livro_fonte.includes("Sobrevivendo ao Horror")
        ? "Sobrevivendo ao Horror"
        : "Livro de Regras";
      const foundryRitual = ritualFoundryMap.get(
        ritualKey(source, entry.elemento, entry.nome)
      );
      const foundryAction =
        foundryRitual && "acao" in foundryRitual
          ? (foundryRitual.acao as CompendiumItem["acao"])
          : undefined;
      const foundryAlvo =
        foundryRitual && "alvoOuArea" in foundryRitual
          ? String((foundryRitual as Record<string, unknown>).alvoOuArea ?? "")
          : "";
      return {
        ...item,
        descricao: foundryRitual?.descricao || item.descricao,
        subcategoria: entry.elemento,
        nivelOuCirculo: `${entry.circulo}º Círculo`,
        prerequisitos: entry.prerequisitos,
        acao: foundryAction ?? ("padrao" as const),
        alcance: foundryRitual?.alcance || item.alcance,
        alvoOuArea: foundryAlvo || item.alvoOuArea,
        duracao: foundryRitual?.duracao || item.duracao,
        custos: [
          {
            id: "pe",
            recurso: "PE",
            quantidade: (entry.circulo * (entry.circulo + 1)) / 2,
            porUsoOuTurno: "uso" as const,
          },
        ],
      };
    }),
    ...(ordemRegrasJson as RawCompendiumJsonEntry[]).map((e) =>
      mapRawEntry(e, "ordem_paranormal", "Regra Oficial", ["Regra"])
    ),
    ...ordemFoundry.map((entry) =>
      ordemEquipment(
        buildStaticCompendiumItem({
          acao: "passivo",
          ...(entry as unknown as Partial<CompendiumItem> &
            Pick<CompendiumItem, "nome" | "categoria">),
          id: `of-ordem_paranormal-${entry.id}`,
          sistema: "ordem_paranormal",
          origem: "oficial",
          pagina: entry.pagina ?? "",
        })
      )
    ),
  ];
}
