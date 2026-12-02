import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

interface WodSymbolProps {
  src: string | null | undefined;
  alt?: string;
  className?: string;
  title?: string;
}

/**
 * Renders an official World of Darkness symbol using CSS mask-image so it
 * inherits `currentColor` cleanly on dark backgrounds regardless of source PNG color.
 */
export function WodSymbol({ src, alt, className, title }: WodSymbolProps) {
  if (!src) return null;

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
