"use client";

import { Check, MessageSquareLock, Trash2 } from "lucide-react";
import { deletePlayerWhisper, markPlayerWhisperRead } from "@/lib/firebase/live";
import { cn } from "@/lib/utils";
import type { CampaignPlayerWhisper } from "@/lib/v5/types";

interface PlayerWhispersPanelProps {
  campaignId: string;
  whispers: CampaignPlayerWhisper[];
}

export function PlayerWhispersPanel({ campaignId, whispers }: PlayerWhispersPanelProps) {
  if (whispers.length === 0) {
    return (
      <div className="surface-glass rounded-xl p-4 text-center text-xs text-[var(--text-muted)]">
        <MessageSquareLock className="mx-auto mb-2 h-5 w-5 opacity-60" />
        Nenhum bilhete secreto enviado pelos jogadores ainda.
      </div>
    );
  }

  return (
    <div className="surface-glass space-y-2 rounded-xl p-3">
      {whispers.map((w) => (
        <article
          key={w.id}
          className={cn(
            "rounded-xl border p-2.5 text-xs transition",
            w.readByGm
              ? "border-[var(--border)] bg-black/20 opacity-80"
              : "border-amber-500/45 bg-amber-500/10"
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <strong className="text-[var(--text-primary)]">
              {w.characterName ? `${w.characterName} (${w.senderName})` : w.senderName}
            </strong>
            <div className="flex items-center gap-1">
              {!w.readByGm ? (
                <button
                  type="button"
                  onClick={() => void markPlayerWhisperRead(campaignId, w.id, true)}
                  className="rounded-md border border-amber-500/40 bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200 hover:bg-amber-500/30"
                  title="Marcar como lido"
                >
                  <Check className="inline h-3 w-3" /> Lido
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => void deletePlayerWhisper(campaignId, w.id)}
                className="rounded p-1 text-[var(--text-muted)] hover:bg-white/5 hover:text-rose-300"
                title="Apagar bilhete"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <p className="mt-1 whitespace-pre-wrap text-[var(--text-secondary)]">{w.message}</p>
        </article>
      ))}
    </div>
  );
}
