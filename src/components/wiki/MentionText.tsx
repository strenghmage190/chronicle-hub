"use client";

import { Building2, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { parseMentionSegments, type WikiMentionTarget } from "@/lib/wiki/mentions";
import { cn } from "@/lib/utils";

const TYPE_STYLE: Record<
  WikiMentionTarget["type"],
  { chipClass: string; Icon: typeof Users }
> = {
  npc: {
    chipClass:
      "border-violet-600/50 bg-violet-950/50 text-violet-200 hover:border-violet-400",
    Icon: Users,
  },
  faction: {
    chipClass:
      "border-amber-600/50 bg-amber-950/50 text-amber-200 hover:border-amber-400",
    Icon: Building2,
  },
  location: {
    chipClass:
      "border-cyan-600/50 bg-cyan-950/50 text-cyan-200 hover:border-cyan-400",
    Icon: MapPin,
  },
};

export function MentionText({
  text,
  targets,
  emptyFallback = "Sem descrição.",
  className,
}: {
  text: string;
  targets: WikiMentionTarget[];
  emptyFallback?: string;
  className?: string;
}) {
  if (!text.trim()) {
    return <p className={cn("text-sm text-[var(--text-muted)]", className)}>{emptyFallback}</p>;
  }

  const segments = parseMentionSegments(text, targets);

  return (
    <p
      className={cn(
        "whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]",
        className
      )}
    >
      {segments.map((seg, idx) => {
        if (seg.kind === "text") {
          return <span key={idx}>{seg.value}</span>;
        }
        const meta = TYPE_STYLE[seg.target.type];
        const Icon = meta.Icon;
        return (
          <Link
            key={`${seg.target.id}-${idx}`}
            href={seg.target.href}
            title={seg.target.subtitle || seg.target.name}
            className={cn(
              "mx-0.5 inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs font-medium align-baseline transition",
              meta.chipClass
            )}
          >
            <Icon className="h-3 w-3 shrink-0" />
            {seg.target.name}
          </Link>
        );
      })}
    </p>
  );
}
