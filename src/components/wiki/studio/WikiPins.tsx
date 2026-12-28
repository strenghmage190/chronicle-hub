import { useEffect, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import type { Kind } from "./worldData";
type Pin = { kind: Kind; id: string; name: string };
export function useWikiPins(active = true) {
  const { campaign, member, isStoryteller } = useCampaign();
  const key = JSON.stringify(["wiki-pins", campaign.id, member.uid]);
  const [pins, set] = useState<Pin[]>([]),
    [error, fail] = useState(false);
  useEffect(() => {
    if (!active || !isStoryteller) return;
    function read() {
      try {
        const value = JSON.parse(localStorage.getItem(key) ?? "[]");
        set(Array.isArray(value) ? value : []);
      } catch {
        fail(true);
      }
    }
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, [key, active, isStoryteller]);
  function has(row: Pin) {
    return pins.some((p) => p.id === row.id && p.kind === row.kind);
  }
  function toggle(row: Pin) {
    const next = has(row)
      ? pins.filter((p) => p.id !== row.id || p.kind !== row.kind)
      : [...pins, row];
    try {
      localStorage.setItem(key, JSON.stringify(next));
      set(next);
    } catch {
      fail(true);
    }
  }
  return { pins, has, toggle, error, isStoryteller, campaign };
}

export function WikiPins({ item }: { item?: Pin }) {
  const { pins, has, toggle, error, isStoryteller, campaign } = useWikiPins();
  if (!isStoryteller) return null;
  if (error) return <p role="alert">Favoritos locais indisponíveis.</p>;
  if (item)
    return (
      <button
        type="button"
        className="world-shortcut"
        aria-pressed={has(item)}
        onClick={() => toggle(item)}
      >
        {has(item) ? "Desafixar do Escudo" : "Fixar no Escudo neste navegador"}
      </button>
    );
  return pins.length ? (
    <nav aria-label="Wiki fixada" className="flex flex-wrap gap-3">
      {pins.map((p) => (
        <span className="flex items-center gap-2" key={p.kind + p.id}>
          <a
            className="world-shortcut"
            href={
              "/c/" +
              campaign.id +
              "/" +
              p.kind +
              "s?selected=" +
              encodeURIComponent(p.id)
            }
          >
            {p.name}
          </a>
          <button
            type="button"
            aria-label={"Desafixar " + p.name}
            onClick={() => toggle(p)}
          >
            ×
          </button>
        </span>
      ))}
    </nav>
  ) : null;
}
