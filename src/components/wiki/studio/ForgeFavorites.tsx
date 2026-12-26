"use client";

import { useState } from "react";
import { useOptionalCampaign } from "@/components/providers/CampaignProvider";
import type { NpcEnemyStatblock } from "@/lib/v5/types";
import type { Draft, Lock } from "@/lib/wiki/npcDraft";

// Private templates never go to browser storage. Scope each collection by
// account, campaign and game, and keep it only until this page is reloaded.
function favorites<T>() {
  const entries = new Map<string, { name: string; value: T }[]>();
  return function ForgeFavorites({
    name,
    value,
    apply,
  }: {
    name: string;
    value: T;
    apply: (value: T) => void;
  }) {
    const ctx = useOptionalCampaign();
    const [, refresh] = useState(0);
    if (!ctx?.isStoryteller) return null;
    const key = JSON.stringify([
      ctx.member.uid,
      ctx.campaign.id,
      ctx.campaign.system,
    ]);
    const list = entries.get(key) ?? [];
    function update(next: typeof list) {
      entries.set(key, next);
      refresh((i) => i + 1);
    }
    const button =
      "btn-ghost-glass min-h-11 rounded-[var(--radius-control)] px-3 text-sm";
    return (
      <details className="min-w-0 border-y border-[var(--border)] text-sm">
        <summary className="min-h-11 cursor-pointer content-center font-medium">
          Modelos favoritos ({list.length}/12)
        </summary>
        <p className="mb-2 text-[var(--text-secondary)]">
          Disponíveis até recarregar a página. Uma variante começa oculta.
        </p>
        <button
          type="button"
          className={button}
          disabled={!name.trim() || list.length >= 12}
          onClick={() => update([...list, { name: name.trim(), value }])}
        >
          Guardar modelo atual
        </button>
        <ul className="my-2 divide-y divide-[var(--border)]">
          {list.map((item, i) => (
            <li className="flex flex-wrap items-center gap-1 py-1" key={i}>
              <span className="min-w-0 flex-1 basis-32 [overflow-wrap:anywhere]">
                {item.name}
              </span>
              <button
                type="button"
                className={button}
                onClick={() => apply(item.value)}
              >
                Criar variante
              </button>
              <button
                type="button"
                className={button}
                aria-label={"Remover modelo " + item.name}
                onClick={() => update(list.filter((_, j) => i !== j))}
              >
                Remover
              </button>
            </li>
          ))}
        </ul>
      </details>
    );
  };
}

export const EnemyFavorites = favorites<{
  name: string;
  block: NpcEnemyStatblock;
  clan: string;
  image: string | null;
}>();
export const NpcFavorites = favorites<{
  draft: Omit<Draft, "secret">;
  locks: Lock[];
  manual: boolean;
  includeStats: boolean;
  factionId: string;
  locationId: string;
}>();
