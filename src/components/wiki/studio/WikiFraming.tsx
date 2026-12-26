import { useState, type PointerEvent } from "react";
import { wikiStyle, type WikiStyle } from "@/lib/wiki/wikiStyle";
import { npcPortrait } from "./wikiMedia";
import type { Article, Kind } from "./worldData";
import { EntityCoverHeader } from "./EntityCoverHeader";

export function WikiFraming({
  article,
  kind,
  value,
  change,
  preview = false,
}: {
  article: Article;
  kind: Kind;
  preview?: boolean;
  value: WikiStyle;
  change: (s: WikiStyle) => void;
}) {
  const avatar =
    kind === "npc"
      ? (npcPortrait(article)?.url ?? article.avatarUrl)
      : kind === "location"
        ? article.imageUrl
        : article.crestUrl;
  const [portrait, setPortrait] = useState(!article.coverUrl);
  const [before, setBefore] = useState(false);
  const isPortrait = avatar && (!article.coverUrl || portrait);
  const image = isPortrait ? avatar : article.coverUrl;
  const keys = isPortrait
    ? (["portraitX", "portraitY", "portraitZoom"] as const)
    : (["x", "y", "zoom"] as const);
  const [x, y, zoom] = keys;
  function adjust(patch: Partial<WikiStyle>) {
    setBefore(false);
    change(wikiStyle({ ...value, ...patch }));
  }
  function focus(e: PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width && rect.height)
      adjust({
        [x]: ((e.clientX - rect.left) / rect.width) * 100,
        [y]: ((e.clientY - rect.top) / rect.height) * 100,
      });
  }
  return (
    <div className="min-w-0 space-y-2">
      {(preview || image) && (
        <EntityCoverHeader
          kind={kind}
          compact={kind === "npc"}
          subtitle={
            kind === "npc" ? article.quote : (article.motto ?? article.district)
          }
          dead={article.status === "dead"}
          avatarFallback={article.name}
          design={before ? { ...value, [x]: 50, [y]: 50, [zoom]: 100 } : value}
          title={article.name}
          coverUrl={article.coverUrl}
          avatarUrl={avatar}
          canEdit={false}
          editMode={false}
          onToggleEditMode={() => {}}
        />
      )}
      {!preview && image && (
        <fieldset className="min-w-0 space-y-2">
          <legend className="studio-heading">Enquadramento</legend>
          <div className="flex flex-wrap gap-2">
            {article.coverUrl && (
              <button
                type="button"
                className="world-shortcut min-h-11"
                aria-pressed={!isPortrait}
                onClick={() => {
                  setPortrait(false);
                  setBefore(false);
                }}
              >
                Capa
              </button>
            )}
            {avatar && (
              <button
                type="button"
                className="world-shortcut min-h-11"
                aria-pressed={!!isPortrait}
                onClick={() => {
                  setPortrait(true);
                  setBefore(false);
                }}
              >
                Retrato
              </button>
            )}
            <button
              type="button"
              className="min-h-11 underline"
              onClick={() => setBefore(!before)}
            >
              {before ? "Ver depois" : "Ver antes"}
            </button>
          </div>
          <p className="text-sm" role="status">
            {isPortrait ? "Retrato" : "Capa"} ·{" "}
            {before ? "Antes do recorte" : "Com recorte"}. Toque na imagem ou
            arraste o ponto de foco.
          </p>
          <div
            className="relative mx-auto w-fit max-w-full cursor-crosshair touch-none select-none"
            onPointerDown={(e) => {
              if (e.button !== 0 || !e.isPrimary) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              focus(e);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) focus(e);
            }}
          >
            <img
              src={image}
              className="block max-h-40 max-w-full"
              draggable={false}
              alt="Imagem original"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white ring-2 ring-black"
              style={{ left: value[x] + "%", top: value[y] + "%" }}
            />
          </div>
          {keys.map((k, i) => {
            const label = ["Horizontal", "Vertical", "Zoom"][i];
            return (
              <div key={k} className="flex items-center gap-1 text-sm">
                <span className="flex-1">{label}</span>
                <button
                  type="button"
                  className="size-11"
                  aria-label={"Reduzir " + label}
                  disabled={value[k] <= (i === 2 ? 100 : 0)}
                  onClick={() => adjust({ [k]: value[k] - 5 })}
                >
                  −
                </button>
                <output className="font-mono-num">{value[k]}%</output>
                <button
                  type="button"
                  className="size-11"
                  aria-label={"Aumentar " + label}
                  disabled={value[k] >= (i === 2 ? 200 : 100)}
                  onClick={() => adjust({ [k]: value[k] + 5 })}
                >
                  +
                </button>
              </div>
            );
          })}
        </fieldset>
      )}
    </div>
  );
}
