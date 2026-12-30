"use client";

import { BookMarked, Dices, ExternalLink, StickyNote, UserCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { subscribeCampaignCharacters } from "@/lib/firebase/characterSubscriptions";
import type { CampaignSystem } from "@/lib/systems/types";
import { cn } from "@/lib/utils";
import type { CharacterData } from "@/lib/v5/types";
import type { WikiMentionTarget } from "@/lib/wiki/mentions";

type CompanionTab = "context" | "sheet" | "notes";

interface JournalCompanionRailProps {
  campaignId: string;
  system?: CampaignSystem;
  userUid: string;
  isStoryteller: boolean;
  currentPageKey?: string;
  currentPageTitle?: string;
  currentPageBody?: string;
  mentionTargets?: WikiMentionTarget[];
}

export function JournalCompanionRail({
  campaignId,
  system,
  userUid,
  isStoryteller,
  currentPageKey = "default",
  currentPageTitle,
  currentPageBody = "",
  mentionTargets = [],
}: JournalCompanionRailProps) {
  const [activeTab, setActiveTab] = useState<CompanionTab>("context");
  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [pageNote, setPageNote] = useState<string>("");

  const noteStorageKey = `chronicle:journal-notes:${campaignId}:${currentPageKey}`;

  useEffect(() => {
    try {
      setPageNote(localStorage.getItem(noteStorageKey) ?? "");
    } catch {
      setPageNote("");
    }
  }, [noteStorageKey]);

  const handleNoteChange = (value: string) => {
    setPageNote(value);
    try {
      localStorage.setItem(noteStorageKey, value);
    } catch {
      // Ignore storage quota errors
    }
  };

  const citedTargets = useMemo(() => {
    if (!currentPageBody || mentionTargets.length === 0) return [];
    const lower = currentPageBody.toLowerCase();
    const seen = new Set<string>();
    return mentionTargets
      .filter((t) => {
        if (!t.name || seen.has(t.href)) return false;
        if (!lower.includes(t.name.toLowerCase())) return false;
        seen.add(t.href);
        return true;
      })
      .slice(0, 8);
  }, [currentPageBody, mentionTargets]);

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
      aria-label="Painel Contextual do Grimório"
      className="vvd-surface flex min-w-0 flex-col gap-3 rounded-[var(--vvd-radius)] border border-[var(--vvd-border)] bg-[var(--vvd-surface)] p-3.5"
    >
      <div role="tablist" aria-label="Abas do painel lateral" className="grid grid-cols-3 gap-1 rounded-[var(--radius-control)] border border-[var(--vvd-border-subtle)] bg-[var(--bg-base)]/60 p-1">
        {(
          [
            { id: "context", label: "Nesta pág.", icon: BookMarked },
            { id: "sheet", label: "Ficha", icon: UserCheck },
            { id: "notes", label: "Notas", icon: StickyNote },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex min-h-9 items-center justify-center gap-1 rounded-[var(--radius-control)] px-2 text-[11px] font-semibold transition-colors",
                selected
                  ? "bg-[var(--vvd-accent)] text-[var(--vvd-accent-ink)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "context" ? (
        <div className="space-y-3">
          <div className="rounded-[var(--radius-control)] border border-[var(--vvd-border-subtle)] bg-[var(--bg-base)]/60 p-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Entidades citadas
            </p>
            {currentPageTitle ? (
              <p className="mt-0.5 truncate text-xs font-medium text-[var(--text-primary)]">
                {currentPageTitle}
              </p>
            ) : null}
          </div>

          {citedTargets.length === 0 ? (
            <p className="text-xs leading-relaxed text-[var(--text-muted)]">
              Os NPCs, facções e locais citados nesta página aparecem aqui para acesso rápido.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {citedTargets.map((target) => (
                <li key={target.href}>
                  <Link
                    href={target.href}
                    className="flex min-h-10 items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--vvd-border-subtle)] bg-[var(--bg-base)]/50 px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--vvd-accent)]"
                  >
                    <span className="min-w-0 truncate">{target.name}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      {activeTab === "notes" ? (
        <div className="space-y-2">
          <label
            htmlFor={`journal-note-${currentPageKey}`}
            className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
          >
            Notas da página
          </label>
          <textarea
            id={`journal-note-${currentPageKey}`}
            rows={6}
            value={pageNote}
            onChange={(e) => handleNoteChange(e.target.value)}
            placeholder="Anotações rápidas sobre esta página ou cena..."
            className="chronicle-scroll w-full resize-y rounded-[var(--radius-control)] border border-[var(--vvd-border-subtle)] bg-[var(--bg-base)]/70 p-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--vvd-accent)] focus:outline-none"
          />
          <p className="text-[10px] text-[var(--text-muted)]">
            Salvo localmente neste navegador por página.
          </p>
        </div>
      ) : null}

      {activeTab === "sheet" ? (
        <>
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
        </>
      ) : null}
    </aside>
  );
}
