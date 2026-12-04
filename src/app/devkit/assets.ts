import { readdir } from "node:fs/promises";
import path from "node:path";
import * as bey from "@/lib/systems/beyondersAssets";
import * as ordem from "@/lib/systems/ordemAssets";
import * as wod from "@/lib/v5/wodAssets";
import { ASSIMILACAO_ART_GALLERY } from "@/lib/systems/assimilacaoArt";

export type Asset = { src: string; name: string; helper?: string };

export async function getAssets(): Promise<Asset[]> {
  const catalog = new Map<string, Asset>();
  function register(
    src: string,
    name: string,
    module: string,
    symbol: string,
    expression: string,
  ) {
    catalog.set(src, {
      src,
      name,
      helper: `import { ${symbol} } from "@/lib/${module}";\nconst src = ${symbol}${expression};`,
    });
  }
  for (const p of bey.BEYONDERS_PATHWAY_SYMBOLS)
    register(
      p.src,
      p.name,
      "systems/beyondersAssets",
      "getPathwaySymbolSrc",
      `(${JSON.stringify(p.name)})`,
    );
  function gallery(
    items: { src: string; id: string; name?: string }[],
    module: string,
    symbol: string,
  ) {
    for (const item of items)
      register(
        item.src,
        item.name ?? item.id,
        module,
        symbol,
        `.find(item => item.id === ${JSON.stringify(item.id)})?.src`,
      );
  }
  gallery(
    bey.BEYONDERS_TAROT_DECK,
    "systems/beyondersAssets",
    "BEYONDERS_TAROT_DECK",
  );
  gallery(bey.BEYONDERS_MAPS, "systems/beyondersAssets", "BEYONDERS_MAPS");
  gallery(
    bey.BEYONDERS_ART_GALLERY,
    "systems/beyondersAssets",
    "BEYONDERS_ART_GALLERY",
  );
  gallery(
    ASSIMILACAO_ART_GALLERY,
    "systems/assimilacaoArt",
    "ASSIMILACAO_ART_GALLERY",
  );
  function dictionaries(module: string, exports: Record<string, unknown>) {
    for (const [symbol, values] of Object.entries(exports)) {
      if (typeof values !== "object" || !values) continue;
      for (const [name, src] of Object.entries(values))
        if (typeof src === "string" && src.startsWith("/images/"))
          register(
            src,
            Array.isArray(values) ? path.basename(src) : name,
            module,
            symbol,
            `[${Array.isArray(values) ? Number(name) : JSON.stringify(name)}]`,
          );
    }
  }
  dictionaries("systems/ordemAssets", ordem);
  dictionaries("v5/wodAssets", wod);
  async function walk(folder: string): Promise<Asset[]> {
    const entries = await readdir(path.join(process.cwd(), "public", folder), {
      withFileTypes: true,
    });
    const groups = await Promise.all(
      entries.map(async (entry) => {
        const src = folder + "/" + entry.name;
        if (entry.isDirectory()) return walk(src);
        if (!/\.(?:webp|png|jpe?g|svg|avif|gif)$/i.test(entry.name)) return [];
        return [catalog.get(src) ?? { src, name: entry.name }];
      }),
    );
    return groups.flat();
  }
  return (await walk("/images")).sort((a, b) => a.src.localeCompare(b.src));
}
