import { getOrdemElementSymbolSrc } from "@/lib/systems/ordemAssets";
import { cn } from "@/lib/utils";

export type OrdemKnownElement =
  | "Sangue"
  | "Morte"
  | "Conhecimento"
  | "Energia"
  | "Medo";

export const ORDEM_ELEMENT_TONES: Record<
  OrdemKnownElement,
  {
    color: string;
    border: string;
    bg: string;
    badge: string;
    label: string;
  }
> = {
  Sangue: {
    color: "#ef4444",
    border: "border-red-500/40",
    bg: "bg-red-950/35",
    badge: "border-red-500/40 bg-red-950/50 text-red-200",
    label: "Sangue",
  },
  Morte: {
    color: "#e4e4e7",
    border: "border-zinc-500/40",
    bg: "bg-zinc-900/60",
    badge: "border-zinc-500/40 bg-zinc-800/70 text-zinc-200",
    label: "Morte",
  },
  Conhecimento: {
    color: "#eab308",
    border: "border-amber-500/40",
    bg: "bg-amber-950/35",
    badge: "border-amber-500/40 bg-amber-950/50 text-amber-200",
    label: "Conhecimento",
  },
  Energia: {
    color: "#a855f7",
    border: "border-purple-500/40",
    bg: "bg-purple-950/35",
    badge: "border-purple-500/40 bg-purple-950/50 text-purple-200",
    label: "Energia",
  },
  Medo: {
    color: "#f8fafc",
    border: "border-slate-300/40",
    bg: "bg-slate-800/45",
    badge: "border-slate-300/40 bg-slate-800/60 text-slate-100",
    label: "Medo",
  },
};

const SIZE_CLASSES = {
  sm: "h-5 w-5",
  md: "h-7 w-7",
  lg: "h-9 w-9",
} as const;

function normalizeElementKey(element?: string | null): OrdemKnownElement | null {
  if (!element) return null;
  const norm = element
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
  if (norm === "sangue") return "Sangue";
  if (norm === "morte") return "Morte";
  if (norm === "conhecimento") return "Conhecimento";
  if (norm === "energia") return "Energia";
  if (norm === "medo") return "Medo";
  return null;
}

export function getOrdemElementTone(element?: string | null) {
  const key = normalizeElementKey(element);
  return key ? ORDEM_ELEMENT_TONES[key] : null;
}

export function OrdemElementSymbol({
  element,
  size = "sm",
  className,
}: {
  element?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const src = getOrdemElementSymbolSrc(element);
  if (!src) return null;

  const key = normalizeElementKey(element);
  const contrastClass =
    key === "Morte"
      ? "brightness-150 contrast-125 drop-shadow-[0_0_5px_rgba(244,244,245,0.55)] print:brightness-100 print:drop-shadow-none"
      : key === "Medo"
        ? "drop-shadow-[0_0_5px_rgba(248,250,252,0.45)] print:invert print:drop-shadow-none"
        : key === "Sangue"
          ? "drop-shadow-[0_0_5px_rgba(239,68,68,0.45)]"
          : key === "Conhecimento"
            ? "drop-shadow-[0_0_5px_rgba(234,179,8,0.45)]"
            : key === "Energia"
              ? "drop-shadow-[0_0_5px_rgba(168,85,247,0.5)]"
              : "";

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={key ?? element ?? ""}
      title={key ?? element ?? undefined}
      draggable={false}
      className={cn(
        "shrink-0 select-none object-contain",
        SIZE_CLASSES[size],
        contrastClass,
        className
      )}
    />
  );
}
