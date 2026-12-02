import { CompendiumEmblem } from "@/components/rpg/CompendiumEmblem";
import { OrdemElementSymbol, getOrdemElementTone } from "@/components/rpg/OrdemElementSymbol";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import type { CompendiumItem } from "@/lib/compendium/schema";
import { ORDEM_OVERLAYS } from "@/lib/systems/ordemAssets";
import { getClanSymbolSrc, getDisciplineSymbolSrc } from "@/lib/v5/wodAssets";

export function CompendiumArtwork({ item, large = false }: { item: CompendiumItem; large?: boolean }) {
  const names = [item.subcategoria, item.nome, ...item.tags].map(value =>
    value.replace(/\s*\(Homebrew\)$/i, "").split(" (")[0].trim()
  );
  const isVampire = item.sistema === "vtm_v5" || item.sistema === "vtm_v20";
  let symbol: string | null | undefined;
  if (isVampire && item.categoria === "Clã") {
    symbol = names.map(getClanSymbolSrc).find(Boolean);
  } else if (isVampire && (item.categoria === "Disciplina" || item.categoria.startsWith("Ritual"))) {
    symbol = names.map(name => getDisciplineSymbolSrc(name.replace(/^Rituais de /i, ""))).find(Boolean);
  }

  const element = item.sistema === "ordem_paranormal"
    ? [item.subcategoria.split(" — ").at(-1), ...item.tags, item.nome]
        .map(getOrdemElementTone).find(Boolean)
    : null;
  const customImage = /^(https?:\/\/|\/(?!\/))/i.test(item.imagemUrl) ? item.imagemUrl : null;
  if (!customImage && !element && !symbol) {
    return <CompendiumEmblem item={item} system={item.sistema} size={large ? "lg" : "sm"} />;
  }

  const blood = element?.label === "Sangue" || symbol?.endsWith("/blood-sorcery.webp");
  return (
    <span className={`relative isolate inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/15 bg-zinc-950 text-zinc-100 ${large ? "h-20 w-20" : "h-11 w-11"}`}>
      {blood && (
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-cover bg-center opacity-75"
          style={{ backgroundImage: `url("${ORDEM_OVERLAYS.bloodMist}")` }} />
      )}
      {customImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={customImage} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : element ? (
        <OrdemElementSymbol element={element.label} size={large ? "lg" : "md"} />
      ) : (
        <WodSymbol src={symbol} className={large ? "h-14 w-14" : "h-8 w-8"} />
      )}
    </span>
  );
}
