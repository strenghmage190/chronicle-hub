import type { ReactNode } from "react";
import { isPortraitSrc, type TarotCard } from "@/lib/systems/beyondersAssets";

interface Props {
  portrait: string;
  characterName: string;
  characterConcept: string;
  tarot?: TarotCard | null;
  medal?: string | null;
  pathwayName: string;
  HP: number;
  PE: number;
  humanity: string;
  children?: ReactNode;
}
export function LiveCardSummary({
  portrait,
  characterName,
  characterConcept,
  tarot,
  medal,
  pathwayName,
  HP,
  PE,
  humanity,
  children,
}: Props) {
  return (
    <>
      <p className="ritual-inscription mb-1 mt-1 text-xs uppercase tracking-[0.22em] text-amber-200">
        Carta viva
      </p>
      <div className="relative mx-auto h-[120px] w-[108px]">
        {isPortraitSrc(portrait) ? (
          <img
            src={portrait}
            alt="Retrato"
            className="size-full rounded-t-full border border-amber-200/40 object-cover"
          />
        ) : (
          <span className="grid size-full place-items-center rounded-t-full border border-amber-200/40 font-display text-4xl">
            {characterName.trim().slice(0, 1) || "◇"}
          </span>
        )}
        {tarot && (
          <img
            src={tarot.src}
            alt={tarot.name}
            className="absolute -right-6 bottom-0 h-[72px] rotate-6 rounded border border-amber-300/50"
          />
        )}
      </div>
      <h2 className="mt-1 break-words font-display text-xl">
        {characterName || "Personagem sem nome"}
      </h2>
      <p className="mt-1 break-words text-sm text-slate-300">
        {characterConcept}
      </p>
      <div className="my-1 flex flex-wrap items-center justify-center gap-3 [&_[role=img]]:size-9">
        {medal && (
          <img
            className="size-12 object-contain"
            src={medal}
            alt={pathwayName}
          />
        )}
        {children}
      </div>
      <dl className="border-y border-amber-200/20 py-1">
        {[
          ["Vitalidade", HP],
          ["Espiritualidade", PE],
          ["Humanidade", humanity],
        ].map(([label, val]) => (
          <div key={label} className="flex justify-between text-sm">
            <dt>{label}</dt>
            <dd className="tabular-nums text-amber-200">{val}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
