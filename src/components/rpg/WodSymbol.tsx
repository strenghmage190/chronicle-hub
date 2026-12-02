import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

interface WodSymbolProps {
  src: string | null | undefined;
  alt?: string;
  className?: string;
  title?: string;
  mode?: "mask" | "image";
}

/**
 * Renders an official World of Darkness symbol.
 * Uses `<img>` for full-color discipline badges (so inner white emblems remain visible)
 * and CSS mask-image for monochrome clan/bloodline/faction silhouettes.
 */
export function WodSymbol({ src, alt, className, title, mode }: WodSymbolProps) {
  if (!src) return null;

  const resolvedMode = mode ?? (src.includes("/images/wod/disciplines/") ? "image" : "mask");

  if (resolvedMode === "image") {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={src}
        alt={alt ?? ""}
        aria-hidden={!alt}
        title={title ?? alt}
        className={cn("inline-block shrink-0 select-none object-contain", className)}
      />
    );
  }

  const maskStyle: CSSProperties = {
    backgroundColor: "currentColor",
    WebkitMaskImage: `url("${src}")`,
    maskImage: `url("${src}")`,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
    WebkitMaskSize: "contain",
    maskSize: "contain",
  };

  return (
    <span
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={!alt}
      title={title ?? alt}
      style={maskStyle}
      className={cn("inline-block shrink-0 select-none", className)}
    />
  );
}
