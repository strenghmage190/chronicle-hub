import type { CSSProperties } from "react";
import { readableWikiInk, type WikiStyle } from "@/lib/wiki/wikiStyle";

export function wikiPageProps(design: WikiStyle, cover = false) {
  const { finish, palette, texture, color, font, leading, fontSize } = design;
  const paper = palette?.paper;
  const readable = (ink?: string) =>
    paper && ink && finish?.contrast ? readableWikiInk(ink, paper) : ink;
  const ink = readable(palette?.ink);
  const opacity = finish?.opacity;
  const surface = paper ?? "var(--bg-raised)";
  const backgroundColor =
    opacity === undefined
      ? paper
      : `color-mix(in srgb, ${surface} ${opacity}%, transparent)`;
  const marker = color || undefined;
  return {
    "data-wiki-texture": cover
      ? (finish?.headerTexture ?? texture)
      : texture !== "theme"
        ? texture
        : undefined,
    "data-wiki-title": finish?.title ? "" : undefined,
    "data-wiki-subtitle": finish?.subtitle ? "" : undefined,
    "data-wiki-highlight": finish?.highlight ? "" : undefined,
    "data-wiki-border": finish?.border,
    "data-wiki-shadow": finish?.shadow,
    "data-wiki-separator": finish?.separator,
    "data-wiki-table": finish?.table,
    "data-wiki-quote": finish?.quote,
    "data-wiki-document": finish?.document,
    style: {
      "--wiki-intensity": (design.intensity ?? 100) + "%",
      "--wiki-marker": marker,
      "--wiki-title": readable(finish?.title),
      "--wiki-subtitle": readable(finish?.subtitle),
      "--wiki-highlight": readable(finish?.highlight),
      "--wiki-body":
        font === "sans"
          ? "var(--font-inter)"
          : font === "mono"
            ? "var(--font-jetbrains)"
            : font === "display"
              ? "var(--font-display)"
              : undefined,
      "--wiki-leading": leading ? leading / 100 : undefined,
      "--wiki-size": fontSize ? fontSize + "px" : undefined,
      backgroundColor,
      ...(cover &&
        marker &&
        !finish?.border && { borderTop: "4px solid " + marker }),
      ...(!cover &&
        (backgroundColor || finish?.border || finish?.shadow) && {
          padding: "1rem",
        }),
      ...(paper && {
        color: ink,
        "--text-primary": ink,
        "--text-secondary": ink,
        "--text-muted": ink,
        "--bg-surface": paper,
        "--bg-raised": paper,
      }),
    } as CSSProperties,
  };
}
