"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { BookOpen, Crosshair, LockKeyhole, MessageSquare } from "lucide-react";
import type { CharacterData, DiceLogEntry } from "@/lib/v5/types";
import type { CampaignSystem } from "@/lib/systems/types";
import { linkedRollCharacter } from "@/lib/dice/rollHistory";
import { seals } from "../dice/rollSeals";
import "./roll-bridge.css";

type Target = { id: string };
type Commands = {
  locate: () => void;
  whisper: (uid: string) => void;
  notes: (pc: CharacterData) => void;
  authors: Record<string, string>;
  masked: boolean;
};

const Bridge = createContext<
  | (Commands & {
      focus: (target: Target) => void;
      report: (entry?: DiceLogEntry) => void;
    })
  | null
>(null);
const Marker = createContext<{ last?: DiceLogEntry; target?: Target }>({});

export function RollBridge({ children, ...commands }: Commands & { children: ReactNode }) {
  const [last, report] = useState<DiceLogEntry>();
  const [target, focus] = useState<Target>();
  useEffect(() => {
    if (!target) return;
    const timeout = window.setTimeout(() => focus(undefined), 2500);
    return () => window.clearTimeout(timeout);
  }, [target]);
  return (
    <Bridge.Provider value={{ ...commands, focus, report }}>
      <Marker.Provider value={{ last, target }}>{children}</Marker.Provider>
    </Bridge.Provider>
  );
}

export function useShieldRollFeed(entry?: DiceLogEntry) {
  const commands = useContext(Bridge);
  const report = commands?.report;
  useEffect(() => {
    report?.(entry && !entry.isSecret ? entry : undefined);
  }, [entry, report]);
  return commands?.authors;
}

export function useRollTarget() {
  return useContext(Marker).target;
}

export function RollBeacon({
  pc,
  system,
  onLocate,
}: {
  pc: CharacterData;
  system: CampaignSystem;
  onLocate?: () => void;
}) {
  const { last, target } = useContext(Marker);
  const selected = target?.id === pc.id;
  const latest = last && linkedRollCharacter(last, [pc]);
  const ref = useRef<HTMLSpanElement>(null);
  const handled = useRef<Target | undefined>(undefined);
  useEffect(() => {
    if (!selected || handled.current === target) return;
    if (onLocate) {
      onLocate();
      return;
    }
    handled.current = target;
    const card = ref.current?.closest("article");
    if (!card) return;
    card.focus({ preventScroll: true });
    card.scrollIntoView({ block: "start", behavior: "instant" });
  }, [selected, target, onLocate]);
  if (!selected && !latest) return null;
  return (
    <span ref={ref} className="roll-beacon" data-system={system} data-located={selected || undefined}>
      <svg
        key={latest && last ? last.id : "focus"}
        viewBox="0 0 32 32"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        aria-hidden
      >
        <path d={seals[system]} />
      </svg>
      {latest ? "Última rolagem pública" : "Minificha selecionada"}
    </span>
  );
}

export function RollShortcuts({
  entry,
  characters,
  openRoster,
}: {
  entry: DiceLogEntry;
  characters: CharacterData[];
  openRoster?: () => void;
}) {
  const commands = useContext(Bridge);
  const pc = linkedRollCharacter(entry, characters);
  if (!commands || !pc) return null;
  return (
    <div className="roll-shortcuts" role="group" aria-label="Ações da minificha">
      <button
        type="button"
        onClick={() => {
          commands.locate();
          openRoster?.();
          commands.focus({ id: pc.id });
        }}
      >
        <Crosshair size={16} aria-hidden />
        Minificha
      </button>
      {!commands.masked && (
        <>
          <Link
            prefetch={false}
            href={`/c/${pc.campaignId}/characters/${pc.id}`}
            title="Abrir ficha completa"
            aria-label="Abrir ficha completa"
          >
            <BookOpen size={16} />
          </Link>
          {pc.userId && Object.hasOwn(commands.authors, pc.userId) && (
            <button
              type="button"
              title="Sussurrar ao jogador"
              aria-label="Sussurrar ao jogador"
              onClick={() => commands.whisper(pc.userId)}
            >
              <MessageSquare size={16} />
            </button>
          )}
          <button
            type="button"
            title="Segredos do Mestre"
            aria-label="Segredos do Mestre"
            onClick={() => commands.notes(pc)}
          >
            <LockKeyhole size={16} />
          </button>
        </>
      )}
    </div>
  );
}
