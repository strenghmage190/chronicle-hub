import { useState, type CSSProperties } from "react";
import { galleryFrame } from "@/lib/wiki/galleryMetadata";
import type { EntityGalleryImage, NpcLifeStatus } from "@/lib/v5/types";
import { gallerySrc } from "./wikiMedia";

type Photo = { image: EntityGalleryImage };

export function GalleryPhoto({
  image,
  preview,
}: { preview?: "desktop" | "mobile" } & Photo) {
  const [failed, setFailed] = useState(false);
  const desktop = galleryFrame(image.desktop);
  const mobile = galleryFrame(image.mobile ?? image.desktop);
  const small = preview === "desktop" ? desktop : mobile;
  const large = preview === "mobile" ? mobile : desktop;
  const src = gallerySrc(image.url);
  if (!src || failed)
    return (
      <span className="grid size-full place-content-center p-1 text-xs [overflow-wrap:anywhere]">
        Imagem indisponível{src && !preview && " · Recarregue a galeria"}
      </span>
    );
  return (
    <img
      draggable={false}
      loading="lazy"
      className="size-full object-cover [object-position:var(--small-focus)] [transform-origin:var(--small-focus)] [transform:scale(var(--small-zoom))] md:[object-position:var(--large-focus)] md:[transform-origin:var(--large-focus)] md:[transform:scale(var(--large-zoom))]"
      style={
        {
          "--small-focus": small.x + "% " + small.y + "%",
          "--large-focus": large.x + "% " + large.y + "%",
          "--small-zoom": small.zoom / 100,
          "--large-zoom": large.zoom / 100,
        } as CSSProperties
      }
      alt={image.alt ?? image.caption}
      src={src}
      onError={() => setFailed(true)}
    />
  );
}

export function GalleryDetails({
  image,
  patch,
  npc,
}: Photo & {
  patch: (changes: Partial<EntityGalleryImage>) => void;
  npc?: boolean;
}) {
  const [device, setDevice] = useState<"mobile" | "desktop">("desktop");
  const frame = galleryFrame(image[device] ?? image.desktop);
  return (
    <details className="text-sm">
      <summary className="cursor-pointer py-3 min-h-11">
        Descrição e enquadramento
      </summary>
      <label className="block">
        Texto alternativo
        <input
          className="input-dark min-h-11 w-full"
          maxLength={300}
          value={image.alt ?? ""}
          onChange={(e) => patch({ alt: e.target.value })}
        />
      </label>
      <label className="block mt-2">
        Categoria
        <input
          className="input-dark min-h-11 w-full"
          maxLength={60}
          value={image.category ?? ""}
          onChange={(e) => patch({ category: e.target.value })}
        />
      </label>
      {npc && (
        <label className="block mt-2">
          Usar como retrato quando
          <select
            className="input-dark min-h-11 w-full"
            value={image.portraitFor ?? ""}
            onChange={(e) =>
              patch({
                portraitFor: (e.target.value || undefined) as
                  NpcLifeStatus | undefined,
              })
            }
          >
            <option value="">Nunca</option>
            <option value="alive">Vivo</option>
            <option value="dead">Morto</option>
            <option value="missing">Desaparecido</option>
            <option value="torpor">Incapacitado</option>
          </select>
        </label>
      )}
      <div className="flex flex-wrap justify-between gap-1 py-2">
        {(["desktop", "mobile"] as const).map((key) => (
          <button
            key={key}
            className="min-h-11 px-1 aria-pressed:underline"
            type="button"
            aria-pressed={device === key}
            onClick={() => setDevice(key)}
          >
            {key === "mobile" ? "Celular" : "Computador"}
          </button>
        ))}
      </div>
      <div className="aspect-video overflow-hidden">
        <GalleryPhoto image={image} preview={device} />
      </div>
      {(["x", "y", "zoom"] as const).map((key) => (
        <label key={key} className="block">
          {{ x: "Horizontal", y: "Vertical", zoom: "Zoom" }[key]} · {frame[key]}
          %
          <input
            type="range"
            className="block min-h-11 w-full accent-[var(--accent)]"
            min={key === "zoom" ? 100 : 0}
            max={key === "zoom" ? 200 : 100}
            value={frame[key]}
            onChange={(e) =>
              patch({ [device]: { ...frame, [key]: e.target.valueAsNumber } })
            }
          />
        </label>
      ))}
      <button
        type="button"
        className="min-h-11 underline"
        onClick={() => patch({ [device]: undefined })}
      >
        {device === "mobile"
          ? "Usar corte do computador"
          : "Restaurar enquadramento"}
      </button>
    </details>
  );
}
