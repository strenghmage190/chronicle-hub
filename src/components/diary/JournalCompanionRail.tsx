"use client";

import { Dices, ExternalLink, UserCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { subscribeCampaignCharacters } from "@/lib/firebase/characters";
import type { CampaignSystem } from "@/lib/systems/types";
import type { CharacterData } from "@/lib/v5/types";

interface JournalCompanionRailProps {
  campaignId: string;
  system?: CampaignSystem;
  userUid: string;
  isStoryteller: boolean;
}

export function JournalCompanionRail({
  campaignId,
  system,
  userUid,
  isStoryteller,
}: JournalCompanionRailProps) {
  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");

  useEffect(() => {
    const unsub = subscribeCampaignCharacters(campaignId, (rows) => {
      setCharacters(rows);
    });
    return () => unsub();
  }, [campaignId]);

  const accessible = useMemo(() => {
    if (isStoryteller) return characters;
    return characters.filter((c) => !c.isPrivate || c.userId === userUid);
  }, [characters, isStoryteller, userUid]);

  const activeChar = useMemo(() => {
    if (selectedId) {
      const match = accessible.find((c) => c.id === selectedId);
      if (match) return match;
    }
    return accessible.find((c) => c.userId === userUid) ?? accessible[0] ?? null;
  }, [accessible, selectedId, userUid]);

  const handleQuickRoll = () => {
    if (!activeChar) return;
    if (system === "vtm_v5") {
      requestDiceRoll({
        label: `Teste rápido · ${activeChar.name}`,
        characterId: activeChar.id,
        characterName: activeChar.name,
        v5Pool: 4,
        v5Hunger: activeChar.hunger ?? 1,
        v5Difficulty: 2,
      });
      return;
    }
    if (system === "ordem_paranormal") {
      requestDiceRoll({
        label: `Teste rápido · ${activeChar.name}`,
        characterId: activeChar.id,
        characterName: activeChar.name,
        ordemAttr: 2,
        ordemBonus: 0,
      });
      return;
    }
    requestDiceRoll({
      label: `Teste rápido · ${activeChar.name}`,
      characterId: activeChar.id,
      characterName: activeChar.name,
      genCount: 1,
      genSides: system === "etmos" ? 6 : 10,
    });
  };

  return (
    <aside
      aria-label="Mini-Ficha Lateral"
      className="vvd-surface flex flex-col gap-3 rounded-[var(--vvd-radius)] border border-[var(--vvd-border)] bg-[var(--vvd-surface)] p-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
          <UserCheck className="h-4 w-4 text-[var(--vvd-accent)]" />
          Ficha Lateral
        </span>
        {accessible.length > 1 ? (
          <select
            aria-label="Selecionar personagem"
            value={activeChar?.id ?? ""}
            onChange={(e) => setSelectedId(e.target.value)}
            className="max-w-[140px] rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-[11px] text-[var(--text-primary)]"
          >
            {accessible.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      {!activeChar ? (
        <p className="text-xs text-[var(--text-muted)]">
          Nenhum personagem ativo disponível para consulta rápida.
        </p>
      ) : (
        <div className="space-y-3">
          <div className="rounded-[var(--radius-control)] border border-[var(--vvd-border-subtle)] bg-[var(--bg-base)]/70 p-2.5">
            <p className="truncate text-sm font-bold text-[var(--text-primary)]">
              {activeChar.name}
            </p>
            <p className="truncate text-[11px] text-[var(--text-muted)]">
              {activeChar.clan || activeChar.concept || "Personagem da Crônica"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-[var(--radius-control)] border border-[var(--vvd-border-subtle)] bg-[var(--bg-base)]/50 px-2.5 py-2">
              <span className="block text-[10px] uppercase text-[var(--text-muted)]">Vitalidade</span>
              <span className="font-semibold text-[var(--text-primary)]">
                {Math.max(
                  0,
                  (activeChar.healthMax ?? 3) -
                    (activeChar.healthSuperficial ?? 0) -
                    (activeChar.healthAggravated ?? 0)
                )}
                /{activeChar.healthMax ?? 3}
              </span>
            </div>
            <div className="rounded-[var(--radius-control)] border border-[var(--vvd-border-subtle)] bg-[var(--bg-base)]/50 px-2.5 py-2">
              <span className="block text-[10px] uppercase text-[var(--text-muted)]">Vontade</span>
              <span className="font-semibold text-[var(--text-primary)]">
                {Math.max(
                  0,
                  (activeChar.willpowerMax ?? 5) -
                    (activeChar.willpowerSuperficial ?? 0) -
                    (activeChar.willpowerAggravated ?? 0)
                )}
                /{activeChar.willpowerMax ?? 5}
              </span>
            </div>
          </div>

          {system === "vtm_v5" ? (
            <div className="flex items-center justify-between rounded-[var(--radius-control)] border border-[var(--vvd-border-subtle)] bg-[var(--bg-base)]/50 px-2.5 py-1.5 text-xs">
              <span className="text-[var(--text-muted)]">Fome / Humanidade</span>
              <span className="font-semibold text-[var(--text-primary)]">
                {activeChar.hunger ?? 1} · {activeChar.humanity ?? 7}
              </span>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleQuickRoll}
              className="btn-accent inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs font-semibold"
            >
              <Dices className="h-3.5 w-3.5" />
              Rolar Rápido
            </button>
            <Link
              href={`/c/${campaignId}/characters/${activeChar.id}`}
              className="btn-ghost-glass inline-flex min-h-10 items-center justify-center gap-1 rounded-[var(--radius-control)] px-2.5 text-xs font-medium"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Ficha
            </Link>
          </div>
        </div>
      )}
    </aside>
  );
}
