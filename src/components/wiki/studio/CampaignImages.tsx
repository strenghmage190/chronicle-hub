import { useContext, useState } from "react";
import { wikiSearchKey } from "@/lib/wiki/mentions";
import { WorldContext } from "./worldData";
import { campaignImages } from "./wikiMedia";

export function CampaignImages({ choose }: { choose: (url: string) => void }) {
  const world = useContext(WorldContext);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  if (!world) return null;
  const search = wikiSearchKey(query);
  const matches = open
    ? campaignImages(world.articles).filter(({ name }) =>
        wikiSearchKey(name).includes(search),
      )
    : [];
  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="min-h-11 cursor-pointer py-3 text-sm">
        Biblioteca pública da campanha
      </summary>
      {open && (
        <>
          <input
            type="search"
            className="input-dark min-h-11 w-full"
            aria-label="Buscar imagens por registro"
            placeholder="Buscar por registro"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="chronicle-scroll mt-2 grid max-h-60 grid-cols-[repeat(auto-fill,minmax(min(100%,105px),1fr))] gap-2 overflow-y-auto">
            {matches.map(({ url, name }, i) => (
              <button
                type="button"
                key={url}
                aria-label={`Usar imagem ${i + 1} de ${name}`}
                className="min-w-0 text-xs hover:bg-[var(--accent-soft)]"
                onClick={() => {
                  choose(url);
                  setOpen(false);
                }}
              >
                <img
                  src={url}
                  loading="lazy"
                  alt=""
                  className="aspect-video w-full object-cover"
                />
                <span className="block truncate">{name}</span>
              </button>
            ))}
          </div>
          {!matches.length && (
            <p className="text-sm">Nenhuma imagem pública encontrada.</p>
          )}
        </>
      )}
    </details>
  );
}
