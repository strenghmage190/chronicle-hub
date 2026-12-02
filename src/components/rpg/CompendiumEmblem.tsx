import type { ReactNode } from "react";
import type { CompendiumItem } from "@/lib/compendium/schema";
import type { CampaignSystem } from "@/lib/systems/types";
import {
  getClanSymbolSrc,
  getDisciplineSymbolSrc,
  WOD_LOGOS,
} from "@/lib/v5/wodAssets";
import { AssimilationGlyph } from "@/components/dice/AssimilationGlyph";
import { OrdemElementSymbol, getOrdemElementTone } from "./OrdemElementSymbol";
import { PredatorEmblem } from "./PredatorEmblem";
import { WodSymbol } from "./WodSymbol";

const seals: [RegExp, string][] = [
  [/regra|todas/i, "M7 8q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1z M16 9v15"],
  [
    /qualidade|defeito|vantagem|antecedente/i,
    "m16 5 3 7 7 2-6 5 1 7-5-4-6 4 1-7-5-5 7-2z",
  ],
  [/ritual|cerimônia/i, "m16 5 10 18H6z M21 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0"],
  [/classe|trilha/i, "m8 24 8-17 8 17 M11 18h10 M16 7v17"],
  [/origem/i, "M16 26V13m0 7-7-6m7 3 7-7 M12 11l4-6 4 6-4 4z"],
  [/equipamento|arma|item/i, "m9 22 12-15 4-1-1 5-12 14z M7 18l9 8"],
  [/homebrew/i, "m8 24 4-8L24 6l1 5-12 11z M7 26h18"],
];

type EmblemItem = Pick<CompendiumItem, "categoria"> &
  Partial<Pick<CompendiumItem, "nome" | "subcategoria" | "tags" | "origem">>;

export function CompendiumEmblem({
  item,
  system,
  size = "sm",
}: {
  item: EmblemItem;
  system: CampaignSystem;
  size?: "sm" | "lg";
}) {
  const { categoria, nome = "", subcategoria = "", tags = [] } = item;
  const vampire = system === "vtm_v5" || system === "vtm_v20";
  let symbol: ReactNode;
  let color: string | undefined;
  const symbolSize = size === "lg" ? "size-11" : "size-6";
  if (vampire) {
    color = "#cfb27c";
    if (/predador/i.test(categoria)) {
      symbol = (
        <PredatorEmblem
          name={subcategoria + " " + nome}
          className="size-full border-0 bg-none"
        />
      );
    } else {
      const src = /clã/i.test(categoria)
        ? getClanSymbolSrc(nome)
        : /disciplina|poder/i.test(categoria)
          ? [...subcategoria.split(" — "), ...tags, nome]
              .map(getDisciplineSymbolSrc)
              .find(Boolean)
          : null;
      if (src) symbol = <WodSymbol src={src} className={symbolSize} />;
    }
  }
  if (system === "ordem_paranormal" && /ritual|poder/i.test(categoria)) {
    const tone = [...tags, ...subcategoria.split(" — "), nome]
      .map(getOrdemElementTone)
      .find(Boolean);
    if (tone) {
      color = tone.color;
      symbol = <OrdemElementSymbol element={tone.label} size={size} />;
    }
  }
  if (system === "assimilacao") {
    const family = (categoria + " " + subcategoria + " " + nome).toLowerCase();
    const adaptive = family.includes("adaptativa");
    const pressure = family.includes("inoportuna");
    color = pressure
      ? "#d08978"
      : adaptive
        ? "#caa65e"
        : family.includes("singular")
          ? "#72adb0"
          : "#a5b980";
    symbol = (
      <AssimilationGlyph
        kind={pressure ? "pressao" : adaptive ? "adaptacao" : "sucesso"}
      />
    );
  }
  if (!symbol) {
    const path =
      seals.find(([pattern]) => pattern.test(categoria))?.[1] ??
      (item.origem === "homebrew"
        ? seals.find(([pattern]) => pattern.test("Homebrew"))?.[1]
        : undefined);
    symbol =
      !path && vampire ? (
        <WodSymbol src={WOD_LOGOS.vtmAnkh} className={symbolSize} />
      ) : (
        <svg
          viewBox="0 0 32 32"
          className={symbolSize}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <path d="m16 1 14 8v14l-14 8-14-8V9z" opacity=".32" />
          <path d={path ?? "m16 5 8 11-8 11-8-11z M16 10v12"} />
        </svg>
      );
  }
  return (
    <span
      aria-hidden="true"
      data-size={size}
      className="compendium-emblem"
      style={{ color }}
    >
      {symbol}
    </span>
  );
}
